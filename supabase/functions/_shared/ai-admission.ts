// deno-lint-ignore-file no-explicit-any
// Atomic admission for every AI request: hold credits and budget first, call the provider, then charge once
// against the saved result (settle) or free the hold (release). Provider spend is tracked separately from the charge.
import { creditCost } from "./credits.ts";

export const UNCHECKED = "We couldn't check your AI credits just now. Please try again in a moment.";
const OUTCOMES = new Set(["admitted", "replay", "in_progress", "exhausted", "user_cap", "global_cap", "disabled", "invalid"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const whole = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

export type Admission =
  | { ok: true; id: string; cost: number }
  | { ok: false; outcome: string; status: number; error: string; replay?: string | null };
export type AdmitOptions = { userId: string; feature: string; key: string; mode?: "credits" | "included"; gateCost?: number; snapshot?: Record<string, unknown>; ttlSeconds?: number };

const deny = (outcome: string, status: number, error: string): Admission => ({ ok: false, outcome, status, error });

/** Reads exactly one admit_ai_request row; anything else is unreadable and therefore denied. */
export function admissionRow(data: unknown, cost: number): Admission {
  if (!Array.isArray(data) || data.length !== 1) return deny("invalid", 402, UNCHECKED);
  const r = data[0];
  if (!r || typeof r !== "object" || Array.isArray(r)) return deny("invalid", 402, UNCHECKED);
  const { admission_id, outcome, artifact_ref, allowance } = r as Record<string, unknown>;
  if (typeof outcome !== "string" || !OUTCOMES.has(outcome)) return deny("invalid", 402, UNCHECKED);
  if (outcome === "admitted") {
    if (typeof admission_id !== "string" || !UUID.test(admission_id) || !whole((r as any).cost)) return deny("invalid", 402, UNCHECKED);
    return { ok: true, id: admission_id, cost: (r as any).cost };
  }
  if (outcome === "replay") {
    if (typeof admission_id !== "string" || !UUID.test(admission_id)) return deny("invalid", 402, UNCHECKED);
    return { ok: false, outcome, status: 200, error: "This request was already completed.", replay: typeof artifact_ref === "string" && artifact_ref ? artifact_ref : null };
  }
  if (outcome === "in_progress") return deny(outcome, 409, "This request is already being worked on. Check back shortly.");
  if (outcome === "exhausted") return whole(allowance)
    ? deny(outcome, 402, `You've used this month's ${allowance} AI credits. They refresh on the 1st, or upgrade for more.`)
    : deny(outcome, 402, `You don't have the ${cost} AI credit${cost === 1 ? "" : "s"} this needs right now.`);
  if (outcome === "user_cap") return deny(outcome, 429, "You've reached today's limit for this feature. Please try again tomorrow.");
  if (outcome === "global_cap") return deny(outcome, 429, "This feature has reached today's capacity. Please try again tomorrow.");
  if (outcome === "disabled") return deny(outcome, 503, "This feature is paused right now. Please try again later.");
  return deny("invalid", 402, UNCHECKED);
}

/** Holds credits and budget for one request. Fails closed: any error, exception or unreadable answer denies. */
export async function admitAi(admin: any, o: AdmitOptions): Promise<Admission> {
  try {
    if (typeof o.userId !== "string" || !UUID.test(o.userId) || typeof o.feature !== "string" || !o.feature.trim() || typeof o.key !== "string" || !o.key.trim() || o.key.length > 200) return deny("invalid", 402, UNCHECKED);
    const gate = o.gateCost ?? creditCost(o.feature);
    if (!whole(gate) || gate < 1) return deny("invalid", 402, UNCHECKED);
    const res = await admin.rpc("admit_ai_request", { _user_id: o.userId, _feature: o.feature, _key: o.key, _mode: o.mode ?? "credits", _gate_cost: gate, _snapshot: o.snapshot ?? {}, _ttl_seconds: o.ttlSeconds ?? 900 });
    if (!res || typeof res !== "object" || res.error) { console.error("admit_ai_request failed", res?.error?.code ?? "no result"); return deny("invalid", 402, UNCHECKED); }
    return admissionRow(res.data, gate);
  } catch (e) {
    console.error("admit_ai_request threw", e instanceof Error ? e.name : "unknown");
    return deny("invalid", 402, UNCHECKED);
  }
}

async function call(admin: any, fn: string, args: Record<string, unknown>): Promise<unknown> {
  try {
    const res = await admin.rpc(fn, args);
    if (!res || res.error) { console.error(`${fn} failed`, res?.error?.code ?? "no result"); return undefined; }
    return res.data;
  } catch (e) { console.error(`${fn} threw`, e instanceof Error ? e.name : "unknown"); return undefined; }
}

/** Records that a provider call is about to be made. Returns false when the hold is gone, so the caller must not spend. */
export const providerStarted = async (admin: any, id: string) => (await call(admin, "mark_ai_provider", { _admission_id: id, _state: "started" })) === true;
export const providerEnded = async (admin: any, id: string, state: "completed" | "failed" | "interrupted") => { await call(admin, "mark_ai_provider", { _admission_id: id, _state: state }); };

export type Settlement = "settled" | "already_settled" | "released" | "missing" | "error";
/** Charges once against the saved result. Retries a failed write once; never throws. Only "settled"/"already_settled" mean charged. */
export async function settleAi(admin: any, id: string, artifact: string | null = null): Promise<Settlement> {
  for (let i = 0; i < 2; i++) {
    const out = await call(admin, "settle_ai_request", { _admission_id: id, _artifact_ref: artifact });
    if (out === "settled" || out === "already_settled" || out === "released" || out === "missing") return out;
  }
  return "error";
}
export const settled = (s: Settlement) => s === "settled" || s === "already_settled";
/** Frees the hold without charging. Safe to call more than once. */
export async function releaseAi(admin: any, id: string, reason: string, provider?: "failed" | "interrupted") {
  if (provider) await providerEnded(admin, id, provider);
  await call(admin, "release_ai_request", { _admission_id: id, _reason: reason });
}

/** Runs one provider call under an admission: refuses to spend without a live hold and records failure or interruption. */
export async function withProvider<T>(admin: any, id: string, run: () => Promise<T>): Promise<T> {
  if (!(await providerStarted(admin, id))) throw Object.assign(new Error("admission no longer held"), { statusCode: 409 });
  try { return await run(); }
  catch (e) { await providerEnded(admin, id, e instanceof Error && (e.name === "AbortError" || e.name === "TimeoutError") ? "interrupted" : "failed"); throw e; }
}

const HEADER_KEY = /^[A-Za-z0-9_.:-]{8,120}$/;
/**
 * Stable key for retries. A valid Idempotency-Key header wins; otherwise the key is derived from the request's own
 * meaning within a ten-minute window, so a double click or network retry reuses the first request. Pass null for
 * conversational turns, where each send is a new request.
 */
export async function requestKey(req: Request, parts: (string | number | boolean | null | undefined)[] | null, now = Date.now()): Promise<string> {
  const header = req.headers.get("Idempotency-Key");
  if (header && HEADER_KEY.test(header)) return `h:${header}`;
  if (!parts) return `r:${crypto.randomUUID()}`;
  const text = JSON.stringify([...parts.map(p => p ?? ""), Math.floor(now / 600_000)]);
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return `d:${[...new Uint8Array(hash)].slice(0, 20).map(b => b.toString(16).padStart(2, "0")).join("")}`;
}

/** Call immediately before a provider request is created. Throws when the hold is gone, so nothing is spent without one. */
export async function beginProvider(admin: any, id: string) {
  if (!(await providerStarted(admin, id))) throw Object.assign(new Error("admission no longer held"), { statusCode: 409 });
}
/** How a failed request ended, for the provider record: the caller went away, or the provider/handler failed. */
export const endedAs = (req: Request, e?: unknown): "failed" | "interrupted" => req.signal.aborted || (e instanceof Error && (e.name === "AbortError" || e.name === "TimeoutError")) ? "interrupted" : "failed";

/** The token counts an AI service reported for one answer. Anything missing or not a whole number stays unknown (null); nothing is estimated. */
export function reportedUsage(u: unknown): { input: number | null; output: number | null; total: number | null } {
  const o = (u && typeof u === "object" ? u : {}) as Record<string, unknown>;
  const n = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : null;
  return { input: n(o.inputTokens), output: n(o.outputTokens), total: n(o.totalTokens) };
}
/** Saves what the service reported for one answer against its admission. Best effort and never throws: a missing report leaves the call listed as "not reported". No cost is stored unless a service reports one. */
export async function recordUsage(admin: any, id: string, model: string, usage: unknown) {
  const u = reportedUsage(usage);
  if (u.input === null && u.output === null && u.total === null) return;
  await call(admin, "record_ai_provider_usage", { _admission_id: id, _model: model, _input: u.input, _output: u.output, _total: u.total, _cost: null });
}
/** For createResponsesCall({ track }): reports usage for this admission when the answer completes. */
export const usageTracker = (admin: any, id: string) => (model: string, usage: unknown) => recordUsage(admin, id, model, usage);
