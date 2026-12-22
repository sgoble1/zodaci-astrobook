import { passageBlock, SOURCES_CHANGED, sourcesStillCurrent, verifiedSources } from "../_shared/source-text.ts";
import { aprilOnlyPassages } from "../_shared/april-only.ts";
import { sourceTruthRules } from "../_shared/source-scope.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { createResponsesCall, gatewayError } from "../_shared/responses.ts";
import { SAFETY, SITE_PAGES } from "../_shared/april-profile.ts";
import { counselorContext } from "../_shared/member-profile.ts";
import { admitAi, beginProvider, endedAs, releaseAi, requestKey, settleAi, settled, usageTracker } from "../_shared/ai-admission.ts";

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Body = z.object({
  tool: z.enum(["prompt", "checkin", "reframe"]),
  module: z.string().max(120).default(""),
  question: z.string().max(2000).default(""),
  answer: z.string().trim().min(1).max(8000),
  chartNote: z.string().max(1500).default(""),
  passages: z.array(z.object({ n: z.number(), source: z.string(), loc: z.string(), text: z.string(), href: z.string().startsWith('/').max(300).optional() })).max(10).default([]),
});

const SHAPE: Record<string, string> = {
  prompt: `Use exactly these sections:
## What I hear
(2–3 sentences reflecting the answer back with insight, naming the feeling and the need underneath.)
## What your chart adds
(Connect the answer to 1–3 specific placements or aspects; cite passages like [n] when used.)
## A pattern worth noticing
(One psychological lens — CBT, ACT, IFS, attachment, shadow work etc. — and what it suggests.)
## Go deeper
(Two follow-up questions that invite deeper thought.)
## Try this
(One small, concrete experiment for the next few days.)
## Explore next
(2–3 links to related site pages with one line each on why.)`,
  checkin: `Use exactly these sections:
## Today's reading
(Reflect the mood, energy and body notes in 2–3 sentences, naming which part of the chart is most active in how it is described.)
## Care for today
(Three short, practical suggestions matched to the chart and today's state — one for the body, one for the mind, one for connection.)
## One question to carry
(A single question for the day.)
## Explore next
(1–2 links to related site pages.)`,
  reframe: `Use exactly these sections:
## What happened inside
(Briefly map the situation → thought → feeling → urge, and which placements tend to amplify it.)
## Thinking traps
(Name any cognitive distortions present, kindly.)
## A balanced thought
(Offer 1–2 balanced alternative thoughts in the person's own voice, building on theirs.)
## Next right action
(One concrete action, plus an opposite-action or grounding skill if emotions are high.)
## Explore next
(1–2 links to related site pages.)`,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // Frees the credit hold if anything below fails before the result is delivered.
  let undo: ((reason: string, provider?: "failed" | "interrupted") => Promise<void>) | null = null;
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: "Please sign in to get feedback." }, 401);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: "Please write an answer first." }, 400);
    const { tool, module, question, answer, chartNote } = parsed.data;
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI is not configured." }, 500);

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const c0 = await counselorContext(sb, admin, u.user.id, u.user.email ?? "");
    if (!c0.ok) return json({ error: c0.error }, 400);
    // Source passages are checked with the caller's own permissions and re-read from the server's copy before any hold.
    const src = await verifiedSources(sb, parsed.data.passages, 10);
    if (!src.ok) return json({ error: src.error }, src.status);
    // Workbook feedback is an April-only page: the browser's rule is enforced here on the server's own copy.
    const passages = aprilOnlyPassages(src.passages);
    const adm = await admitAi(admin, { userId: u.user.id, feature: "workbook-feedback", key: await requestKey(req, null), snapshot: src.snapshot });
    if (!adm.ok) return json({ error: adm.error }, adm.status);
    undo = async (reason, provider) => { undo = null; await releaseAi(admin, adm.id, reason, provider); };
    const instructions = `You are the guide inside this person's personal workbook: a perceptive, warm, quietly all-seeing therapist-astrologer who knows their chart completely. You combine evidence-based psychology (CBT, ACT, DBT, IFS, attachment, positive psychology, narrative and somatic work, Jungian shadow work) with their chart and source documents. Speak to them as "you". Lead with validation, then be specific and practical. Be honest, kind and never generic.

${c0.context}

Write Markdown. ${SHAPE[tool]}
Keep it under about 380 words. Never invent placements, dates or facts; cite passages like [n] only when you use them.
${sourceTruthRules(src.scope)}

${SITE_PAGES}

${SAFETY}`;
    const ctx = passageBlock(passages, 1500);
    const content = `Workbook area: ${module || tool}\n${question ? `Question: ${question}\n` : ""}${chartNote ? `Chart note shown with this question: ${chartNote}\n` : ""}\nTheir answer:\n${answer}\n\nSource passages:\n${ctx || "(none)"}`;

    await beginProvider(admin, adm.id);
    const call = createResponsesCall(req, { apiKey, track: usageTracker(admin, adm.id), instructions, effort: "low" }, [{ role: "user", content }]);
    const text = await call.result.text;
    if (!text.trim()) { await undo?.("empty output", "failed"); return json({ error: "The feedback came back empty. You were not charged. Please try again." }, 502); }
    if (!(await sourcesStillCurrent(sb, src.scope))) { await undo?.("source access changed"); return json({ error: SOURCES_CHANGED }, 409); }
    const done = await settleAi(admin, adm.id, "returned-text"); undo = null;
    if (!settled(done)) return json({ error: "The feedback could not be finalised. You were not charged. Please try again." }, 500);
    const runId = call.runIdFetch.getRunId();
    return new Response(JSON.stringify({ feedback: text }), { headers: { ...corsHeaders, "Content-Type": "application/json", ...(runId ? { "X-Lovable-AIG-Run-ID": runId } : {}) } });
  } catch (e) {
    await undo?.(req.signal.aborted ? "cancelled" : "error", endedAs(req, e));
    if (req.signal.aborted) return new Response(null, { status: 499, headers: corsHeaders });
    const { status, message } = gatewayError(e);
    return json({ error: message }, status);
  }
});
