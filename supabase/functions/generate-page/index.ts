import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { CHAT_MODEL, createResponsesCall, gatewayError } from '../_shared/responses.ts';
import { profileSnapshotId } from '../_shared/chart-snapshot.ts';
/** Names the writer instructions a page came from. Change it whenever the page instructions change. */
const PAGE_LIBRARY_REVISION = 'pages-2026-12-22';
import { counselorContext } from '../_shared/member-profile.ts';
import { admitAi, beginProvider, endedAs, releaseAi, requestKey, settleAi, settled, usageTracker, recordWrittenText } from "../_shared/ai-admission.ts";
import { passageBlock, SOURCES_CHANGED, sourcesStillCurrent, verifiedSources } from '../_shared/source-text.ts';
import { sourceTruthRules } from '../_shared/source-scope.ts';
import { FENCE_MESSAGE, stillCurrent } from '../_shared/completion-fence.ts';
import { purposeFilter } from '../_shared/context-consent.ts';
import { ATTRIBUTION_RULE, attributionNote, unattributedClaims } from '../_shared/attribution.ts';

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const Body = z.object({
  title: z.string().trim().min(1).max(200),
  brief: z.string().max(6000).default(''),
  // Passages point at sources; the server checks the reader may open them and reads the wording from its own copy.
  passages: z.array(z.object({ n: z.number(), source: z.string(), loc: z.string(), text: z.string(), href: z.string().startsWith('/').max(300).optional() })).max(20).default([]),
});
const FEATURE = 'custom-page';

/** Writes a new reference page from the signed-in person's own chart, plus any private sources they can read. */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  // Frees the credit hold if anything below fails before the result is delivered.
  let undo: ((reason: string, provider?: "failed" | "interrupted") => Promise<void>) | null = null;
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: 'Please sign in to create pages.' }, 401);
    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: 'Please add a page title.' }, 400);
    const { title, brief } = parsed.data;
    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) return json({ error: 'AI is not configured.' }, 500);

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const who = await counselorContext(sb, admin, u.user.id, u.user.email ?? '');
    if (!who.ok) return json({ error: 'Save your birth details first so the page can be written from your chart.' }, 400);
    const src = await verifiedSources(sb, parsed.data.passages, 20);
    if (!src.ok) return json({ error: src.error }, src.status);
    const passages = src.passages;
    const adm = await admitAi(admin, { userId: u.user.id, feature: FEATURE, key: await requestKey(req, null), snapshot: src.snapshot });
    if (!adm.ok) return json({ error: adm.error }, adm.status);
    undo = async (reason, provider) => { undo = null; await releaseAi(admin, adm.id, reason, provider); };
    const { data: notes } = await admin.from('personal_context').select('id,title,body').eq('owner_id', u.user.id).eq('use_in_generation', true).or(purposeFilter('readings')).order('updated_at', { ascending: false }).limit(8);
    const personal = (notes ?? []).map(n => `- ${n.title}: ${String(n.body).slice(0, 600)}`).join('\n');

    const ctx = passageBlock(passages, 2200);
    const instructions = `You write a new reference page for ${who.name}'s private astrology companion, addressed to them as "you".
${who.context}
${personal ? `\nWhat ${who.name} chose to share about their life (context only — it never changes chart facts):\n${personal}\n` : ''}
Write a complete, well-organised page in Markdown: a short introduction, then clear ## sections, and finish with "## Key takeaways".
${passages.length ? 'Ground claims in the numbered source passages where they apply and cite them inline, like [2] or [1][4]; quote short exact phrases where they help. Do not add a references list — the site shows the passages below the page.' + ' ' + sourceTruthRules(src.scope) : 'There are no source passages for this page: work only from the calculated chart above.'}
Name the placement behind every chart claim. ${ATTRIBUTION_RULE} Analyse, calculate and reason step by step where the brief asks for it, showing the working briefly, and answer every question in the brief.
Mark anything that is not from the chart or a passage as "(general astrological knowledge)". Never invent placements, dates, relatives, ancestry or life events. Be warm, accurate and constructive. Do not repeat the page title as a heading.`;

    await beginProvider(admin, adm.id);
    const call = createResponsesCall(req, { apiKey, track: usageTracker(admin, adm.id), instructions, effort: 'low' }, [
      { role: 'user', content: `Page title: ${title}\n\nWhat to research, analyse and answer:\n${brief || '(no extra brief — cover the topic thoroughly)'}${ctx ? `\n\nSource passages:\n\n${ctx}` : ''}` },
    ]);
    const text = (await call.result.text).trim();
    if (!text) { await undo?.('empty output', 'failed'); return json({ error: 'The page came back empty. You were not charged. Please try again.' }, 502); }
    // Nothing is handed over if a source was closed to this reader, or a personal note was switched off, while it was written.
    if (!(await sourcesStillCurrent(sb, src.scope))) { await undo?.('source access changed'); return json({ error: SOURCES_CHANGED }, 409); }
    const fence = await stillCurrent(admin, { userId: u.user.id, needsPaid: false, contextIds: (notes ?? []).map(n => n.id as string), purpose: 'readings' });
    if (!fence.ok) { await undo?.(`stale: ${fence.reason}`); return json({ error: FENCE_MESSAGE[fence.reason] }, 409); }
    // The page text is only handed over once its charge is recorded.
    const done = await settleAi(admin, adm.id, 'returned-text'); undo = null;
    if (!settled(done)) return json({ error: 'The page could not be finalised. You were not charged. Please try again.' }, 500);
    // A fingerprint-only record of what was handed over: the page can later show which chart and writer it came from, and whether it was edited since.
    const { data: born } = await admin.from('profiles').select('birth_date,birth_time,lat,lon,tz,house_system').eq('id', u.user.id).maybeSingle();
    await recordWrittenText(admin, adm.id, text, { chart_snapshot: profileSnapshotId(born), library_revision: PAGE_LIBRARY_REVISION, model: CHAT_MODEL });
    const loose = unattributedClaims(text).length;
    return json({ content: text, quality: attributionNote(loose) || null });
  } catch (e) {
    await undo?.(req.signal.aborted ? 'cancelled' : 'error', endedAs(req, e));
    if (req.signal.aborted) return new Response(null, { status: 499, headers: corsHeaders });
    console.error('generate-page', e);
    const { status, message } = gatewayError(e);
    return json({ error: message }, status);
  }
});
