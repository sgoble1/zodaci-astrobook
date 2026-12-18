// deno-lint-ignore-file no-explicit-any
const COST: Record<string, number> = { "book-cover-request": 3, "creator-chapter": 2, "creator-podcast": 5, "photo-character": 3, "chart-portrait": 3 };
export const creditCost = (feature: string) => COST[feature] ?? 1;

const UNCHECKED = "We couldn't check your AI credits just now. Please try again in a moment.";
const TIERS = new Set(["free", "full", "creator"]);
const count = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

type CreditRow = { tier: string; allowance: number; used: number; unlimited: boolean };

/**
 * Reads exactly one credit_status() row: (tier text, allowance integer, used integer, unlimited boolean).
 * Anything else — no row, several rows, missing or wrong-typed fields, non-finite or negative numbers — is null.
 */
export function creditRow(data: unknown): CreditRow | null {
  let row: unknown = data;
  if (Array.isArray(data)) { if (data.length !== 1) return null; row = data[0]; }
  if (!row || typeof row !== "object" || Array.isArray(row)) return null;
  const { tier, allowance, used, unlimited } = row as Record<string, unknown>;
  if (typeof tier !== "string" || !TIERS.has(tier)) return null;
  if (!count(allowance) || !count(used) || typeof unlimited !== "boolean") return null;
  return { tier, allowance, used, unlimited };
}

/**
 * Returns an error message when this feature must not run, else null. Mirrors credit_status() in the database.
 * Fails closed: AI is only allowed on a verified row that is explicitly unlimited or has enough credits left.
 * This is a pre-check only; it does not reserve credits, so concurrent requests can still pass together.
 */
export async function creditShortfall(admin: any, userId: string, feature: string): Promise<string | null> {
  try {
    if (typeof userId !== "string" || !userId.trim() || typeof feature !== "string" || !feature.trim()) return UNCHECKED;
    const cost = creditCost(feature);
    if (!count(cost) || cost < 1) return UNCHECKED;
    const res = await admin.rpc("credit_status", { _user_id: userId });
    if (!res || typeof res !== "object" || res.error) { console.error("credit_status failed", res?.error?.code ?? "no result"); return UNCHECKED; }
    const s = creditRow(res.data);
    if (!s) { console.error("credit_status returned an unreadable row"); return UNCHECKED; }
    if (s.unlimited === true) return null;
    if (s.used + cost > s.allowance) return `You've used this month's ${s.allowance} AI credits. They refresh on the 1st, or upgrade for more.`;
    return null;
  } catch (e) {
    console.error("credit_status threw", e instanceof Error ? e.name : "unknown");
    return UNCHECKED;
  }
}
