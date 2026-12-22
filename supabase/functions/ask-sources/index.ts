import { corsHeaders } from '../_shared/cors.ts';
import { chartReady } from '../_shared/chart-ready.ts';
import { requestDeadline } from '../_shared/request-deadline.ts';
import { plainResponseStream } from '../_shared/plain-response-stream.ts';
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = corsHeaders;

import { admitAi, beginProvider, endedAs, releaseAi, requestKey, settleAi, settled, recordReply } from '../_shared/ai-admission.ts';
import { resolveSourceScope, sourceTruthRules, validPassages } from '../_shared/source-scope.ts';
import { APRIL_ONLY_EMPTY, aprilOnlyPassages } from '../_shared/april-only.ts';
import { passageBlock, resolvePassageText } from '../_shared/source-text.ts';
import { trackStream } from '../_shared/stream-settlement.ts';

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  let undo: ((reason: string, provider?: "failed" | "interrupted") => Promise<void>) | null = null;
  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI is not configured." }, 500);
    const input = await req.json().catch(() => null) as { question?: unknown; passages?: unknown; aprilOnly?: unknown; history?: { role: string; content: string }[] } | null;
    if (input?.aprilOnly !== undefined && typeof input.aprilOnly !== 'boolean') return json({ error: 'The request could not be read.' }, 400);
    const aprilOnly = input?.aprilOnly === true;
    const question = input?.question; const history = input?.history;
    if (typeof question !== 'string' || !question.trim() || question.length > 4000) return json({ error: "Ask a question first." }, 400);
    const list = validPassages(input?.passages);
    if (!list) return json({ error: 'The source passages could not be read. Reopen the source and try again.' }, 400);
    const url = Deno.env.get("SUPABASE_URL")!;
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user } } = token ? await admin.auth.getUser(token) : { data: { user: null } };
    if (!user) return json({ error: "Please sign in to ask questions." }, 401);
    // Source access is decided here with the caller's own permissions. Founder details are only ever given to a
    // reader who may open that whole edition; shared chapters and own uploads get no founder context at all.
    const sb = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const sources = await resolveSourceScope(sb, list);
    if (!sources.ok) return json({ error: sources.error }, sources.status);
    // The wording and labels given to the model are the server's own copy; altered or outdated passages are refused.
    const checked = list.length ? await resolvePassageText(sb, list) : { ok: true as const, passages: [] };
    if (!checked.ok) return json({ error: checked.error }, checked.status);
    // April-only pages (theme overviews) ask for the April-only rule; it is applied here to the server's own copy and only ever removes passages.
    const usable = aprilOnly ? aprilOnlyPassages(checked.passages) : checked.passages;
    if (aprilOnly && list.length && !usable.length) return json({ error: APRIL_ONLY_EMPTY }, 400);
    // Members without source passages get answers grounded in their own saved chart.
    let member: string | null = null;
    if (sources.scope.kind === "chart") {
      const { data: p } = await admin.from("profiles").select("display_name,birth_date,birth_time,place_label,house_system,sex,chart").eq("id", user.id).maybeSingle();
      if (!chartReady(p)) return json({ error: "Save your birth details first so SmartChat can answer from your chart." }, 400);
      // deno-lint-ignore no-explicit-any
      const bodies = (p.chart.bodies ?? []).map((b: any) => `${b.name}: ${b.sign} ${b.deg}°${String(b.min).padStart(2, "0")}′${p.birth_time && b.house ? ` house ${b.house}` : ""}${b.retro ? " retrograde" : ""}`).join("\n");
      // deno-lint-ignore no-explicit-any
      const asp = (p.chart.aspects ?? []).slice(0, 25).map((a: any) => `${a.a} ${a.type} ${a.b} (orb ${Number(a.orb).toFixed(1)}°)`).join("\n");
      member = `Reader: ${p.display_name || "member"}${p.sex ? ` (${p.sex})` : ""}. Born ${p.birth_date}${p.birth_time ? ` ${p.birth_time}` : " (time unknown: never mention houses, Ascendant or Midheaven)"}, ${p.place_label}. House system ${p.house_system}.\nPlacements:\n${bodies}\nAspects:\n${asp}`;
    }
    // Answers stay included in the plan (no credit charge), but every request is admitted against daily limits
    // and recorded, so included use is bounded and its provider cost is visible.
    const adm = await admitAi(admin, { userId: user.id, feature: "ask-sources", mode: "included", key: await requestKey(req, null), ttlSeconds: 300, snapshot: { ...sources.snapshot, verifiedText: list.length > 0 } });
    if (!adm.ok) return json({ error: adm.error }, adm.status);
    undo = async (reason, provider) => { undo = null; await releaseAi(admin, adm.id, reason, provider); };

    const ctx = passageBlock(usable.slice(0, 16), 2200);
    const CITED = `Use ONLY the numbered passages provided. Cite every claim inline with the passage number in square brackets, like [2] or [1][4].
Quote short exact phrases from passages where useful, in quotation marks. If the passages do not contain the answer, say so plainly and do not invent facts.
Write warmly and clearly in short paragraphs or bullet lists, under about 350 words. Do not add a references list at the end.
Earlier conversation turns are context only; citation numbers always refer to the passages given with the latest question.`;
    const instructions = member ? `You are SmartChat, an expert astrologer, psychologist and life coach answering questions about this member's own calculated birth chart.
${member}
${sourceTruthRules(sources.scope)}
Use ONLY these placements; never invent placements, relatives, events or biography. Name the placement behind every claim and explain each technical term in plain everyday words. Offer interpretation for reflection, not prediction. Be warm, specific, practical, under about 400 words. For health, legal or crisis topics, encourage qualified help.`
      : sources.scope.kind === "edition" ? `You answer questions about April's astrological source documents.
${sourceTruthRules(sources.scope, { founderFacts: true })}
${CITED}`
      : `You answer questions about the source passages supplied with the question.
${sourceTruthRules(sources.scope)}
${CITED}`;

    const runId = req.headers.get("X-Lovable-AIG-Run-ID");
    await beginProvider(admin, adm.id);
    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      signal: requestDeadline(90_000, req.signal),
      headers: {
        "Content-Type": "application/json", "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "fetch",
        ...(runId ? { "X-Lovable-AIG-Run-ID": runId } : {}),
      },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        instructions,
        input: [
          ...(Array.isArray(history) ? history.slice(-12).filter(m => m && m.role === "user" && typeof m.content === "string")
            .map(m => ({ role: m.role, content: m.content.slice(0, 4000) })) : []),
          { role: "user", content: member ? question : `Passages for this turn:\n\n${ctx}\n\nQuestion: ${question}` },
        ],
        stream: true, store: false, max_output_tokens: 3000,
        reasoning: { effort: "low", summary: "auto" }, include: ["reasoning.encrypted_content"],
      }),
    });
    if (!upstream.ok || !upstream.body) {
      await upstream.body?.cancel(); await undo?.(`provider ${upstream.status}`, "failed");
      let msg = "The AI could not answer right now.";
      if (upstream.status === 429) msg = "Too many questions at once — please wait a moment and try again.";
      else if (upstream.status === 402) msg = "AI credits have run out. Add credits in Settings → Plans & credits.";
      else if (upstream.status === 403) msg = "AI access is currently unavailable. Please try again later.";
      return json({ error: msg }, upstream.status);
    }

    // A finished answer is recorded as delivered; a cut-off answer is kept as provider spend for reconciliation.
    undo = null;
    const out = trackStream(plainResponseStream(upstream.body, reply => recordReply(admin, adm.id, "openai/gpt-6-astra", reply)), {
      onComplete: async () => { const done = await settleAi(admin, adm.id, "delivered-stream"); if (!settled(done)) console.error("ask-sources settlement", done); },
      onInterrupted: why => releaseAi(admin, adm.id, `stream ${why}`, "interrupted"),
    });
    const h = new Headers({ ...cors, "Content-Type": "text/plain; charset=utf-8" });
    const rid = upstream.headers.get("X-Lovable-AIG-Run-ID"); if (rid) h.set("X-Lovable-AIG-Run-ID", rid);
    return new Response(out, { headers: h });
  } catch (e) {
    await undo?.(req.signal.aborted ? "cancelled" : "error", endedAs(req, e));
    if (req.signal.aborted) return new Response(null, { status: 499, headers: cors });
    console.error("ask-sources failed", e instanceof Error ? e.name : "error");
    return json({ error: "The sources could not answer right now. Please try again." }, 500);
  }
});

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
