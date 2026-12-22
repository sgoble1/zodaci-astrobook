import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { speakAll, SPOKEN_STYLE } from '../_shared/speech.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { CHAT_MODEL, createResponsesCall, gatewayError } from '../_shared/responses.ts';
/** Names the writer instructions a chapter came from. Change it whenever the chapter instructions change. */
const STUDIO_LIBRARY_REVISION = 'studio-2026-12-22';
import { admitAi, releaseAi, requestKey, settleAi, settled, withProvider, usageTracker } from '../_shared/ai-admission.ts';
import { effectiveEntitlement } from '../_shared/entitlement.ts';
import { FENCE_MESSAGE, stillCurrent } from '../_shared/completion-fence.ts';
import { purposeFilter, type Purpose } from '../_shared/context-consent.ts';
import { profileSnapshotId } from '../_shared/chart-snapshot.ts';
import { CHART_NEED_CODE, CHART_NEED_MESSAGE, chartNeed } from '../_shared/chart-ready.ts';
import { knowledgeBlock, LIMITS, selectSources, topicTerms } from '../_shared/source-selection.ts';

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const Body = z.object({
  kind: z.enum(['chapter', 'podcast', 'starter']),
  topic: z.string().trim().min(2).max(200),
  duration: z.enum(['short', 'standard', 'long']).default('standard'),
  environment: z.enum(['sandbox', 'live']),
  workspaceId: z.string().uuid().nullable().optional(),
});

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const fmt = (lon: number) => { const s = Math.floor(lon / 30); const d = lon - s * 30; return `${SIGNS[s]} ${Math.floor(d)}°${String(Math.round((d % 1) * 60)).padStart(2, '0')}′`; };

// deno-lint-ignore no-explicit-any
function chartFacts(p: any): string {
  const c = p.chart ?? {};
  const lines = (c.bodies ?? []).map((b: any) => `${b.name}: ${b.sign} ${b.deg}°${String(b.min).padStart(2, '0')}′${p.birth_time && b.house ? `, house ${b.house}` : ''}${b.retro ? ', retrograde' : ''}`);
  if (p.birth_time && typeof c.asc === 'number') lines.push(`Ascendant: ${fmt(c.asc)}`);
  if (p.birth_time && typeof c.mc === 'number') lines.push(`Midheaven: ${fmt(c.mc)}`);
  for (const a of c.aspects ?? []) lines.push(`Calculated aspect: ${a.a} ${a.type} ${a.b}; orb ${a.orb} degrees; ${a.direction === 'applying' || a.direction === 'separating' ? a.direction : 'direction not determined'}`);
  if (p.birth_time && Array.isArray(c.cusps)) c.cusps.forEach((lon: number, i: number) => lines.push(`House ${i + 1} cusp: ${fmt(lon)}`));
  for (const flag of c.flags ?? []) lines.push(`Calculation limitation: ${flag.topic}: ${flag.note}`);
  return `Birth: ${p.birth_date}${p.birth_time ? ` at ${p.birth_time}` : ' (time unknown — houses and angles are unreliable, do not use them)'}, ${p.place_label}. House system: ${p.house_system}.\n${lines.join('\n')}`;
}

function chunk(text: string, max = 1400): string[] {
  const parts = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [text];
  const out: string[] = []; let cur = '';
  for (const s of parts) { if ((cur + s).length > max && cur) { out.push(cur.trim()); cur = s; } else cur += s; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function wav(pcm: Uint8Array, rate = 24000): Uint8Array {
  const h = new DataView(new ArrayBuffer(44)); const w = (o: number, s: string) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); h.setUint32(4, 36 + pcm.length, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length); out.set(new Uint8Array(h.buffer)); out.set(pcm, 44); return out;
}

const RULES = 'Use ONLY the placements listed. Never invent placements, aspects, relatives, events or biography. Explain each technical term in everyday words right after using it. Present meanings as reflective interpretation, not prediction. For sex, desire and attraction, focus on consent, boundaries, communication and non-graphic adult reflection. Never infer sexual orientation, libido, sexual history, preferences, trauma or consent from a chart. A Venus/Mars contact is symbolism, not evidence of mutual attraction. Never sexualize minors.';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  // deno-lint-ignore no-explicit-any
  let admin: any = null; let held: string | null = null;
  try {
    const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return json({ error: 'Generation is not configured.' }, 500);
    admin = createClient(url, key);
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return json({ error: 'Please sign in first.' }, 401);
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: 'Please give it a topic.' }, 400);
    const { kind, topic, duration, workspaceId } = parsed.data;
    if(workspaceId){const {data:member}=await admin.from('space_members').select('user_id').eq('space_id',workspaceId).eq('user_id',user.id).maybeSingle();if(!member)return json({error:'You are not a member of that workspace.'},403);}

    const STARTER = ['Your Big Three: Sun, Moon and Rising', 'Love and Relationships', 'Work, Purpose and Calling', 'Mind and Communication', 'Drive, Energy and Conflict', 'Growth, Challenges and Life Lessons', 'Sex & Attraction'];
    if (kind === 'starter' && !STARTER.includes(topic)) return json({ error: 'Unknown chapter.' }, 400);
    // Plan, admin and shared-space status come from one server resolver — never from the browser. Unverifiable means no.
    const ent = await effectiveEntitlement(admin, user.id);
    if (!ent) return json({ error: 'Your plan could not be checked just now. Please try again in a moment.' }, 503);
    if (!ent.paid) return json({ error: kind === 'starter' ? 'Ready-made chapters need Pro.' : 'Studio tools need Pro or Cosmic.' }, 403);

    const { data: profile } = await admin.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (!profile?.birth_date || !profile.chart) return json({ error: 'Save your birth details to your account first.' }, 400);
    if (profile.generation_cancelled) return json({ error: 'Writing was stopped for this chart. Resume to continue.' }, 409);
    const apiKey = Deno.env.get('LOVABLE_API_KEY'); if (!apiKey) return json({ error: 'AI is not configured.' }, 500);
    const { data: paused } = await admin.from('ai_access_pauses').select('message').eq('scope','workspace').maybeSingle();
    if (paused) return json({ error: paused.message }, 402);

    const page_key = kind === 'starter' ? `starter-${STARTER.indexOf(topic)}-${user.id}` : `chapter-${Date.now()}-${user.id}`;
    if (kind === 'starter') {
      const { data: have } = await admin.from('generated_pages').select('id,status,updated_at').eq('owner_id', user.id).eq('page_key', page_key).maybeSingle();
      const stale = !!(have && profile.onboarded_at && Date.parse(have.updated_at) < Date.parse(profile.onboarded_at));
      if (have?.status === 'ready' && !stale) return json({ id: have.id });
    }

    // No hold, charge or provider call without usable placements in the saved chart. A chapter already saved was returned above.
    const need = chartNeed(profile);
    if (need) return json({ error: CHART_NEED_MESSAGE[need], code: CHART_NEED_CODE }, 400);

    // Admission comes before any reading of personal material or any provider call. Starter chapters stay included
    // in the plan (no credit charge); custom chapters and episodes hold their credits here.
    const feature = kind === 'starter' ? 'starter-chapter' : kind === 'chapter' ? 'creator-chapter' : 'creator-podcast';
    const adm = await admitAi(admin, {
      userId: user.id, feature, mode: kind === 'starter' ? 'included' : 'credits',
      key: kind === 'starter' ? `starter:${page_key}:${profile.onboarded_at ?? ''}` : await requestKey(req, [feature, user.id, topic, kind === 'podcast' ? duration : '', workspaceId ?? '', profile.onboarded_at]),
      snapshot: { kind, birthSavedAt: profile.onboarded_at, tier: ent.tier, workspaceId: workspaceId ?? null },
    });
    if (!adm.ok) return adm.outcome === 'replay' ? json({ id: adm.replay, saved: true, replay: true }) : json({ error: adm.error }, adm.status);
    held = adm.id;
    const refuse = async (body: Record<string, unknown>, status: number, reason: string, provider?: 'failed' | 'interrupted') => { await releaseAi(admin, adm.id, reason, provider); held = null; return json(body, status); };

    // Scoped retrieval: opted-in notes only, chapters matched in the database by topic words, text fetched only for the few used.
    // Notes are used only for the purpose their owner allowed: episodes read audio notes, written pieces Cosmic Studio notes.
    const purpose: Purpose = kind === 'podcast' ? 'audio' : 'studio';
    const facts = chartFacts(profile);
    const terms = topicTerms(topic);
    const { data: contexts, error: contextError } = await admin.from('personal_context').select('id,title,body,use_in_generation').eq('owner_id', user.id).eq('use_in_generation', true).or(purposeFilter(purpose)).order('updated_at', { ascending: false }).limit(LIMITS.candidates);
    let chapterRows: { id: string; title: string; content?: string }[] = [];
    let chapterError: unknown = null;
    if (terms.length) {
      const match = terms.flatMap(t => [`title.ilike.%${t}%`, `content.ilike.%${t}%`]).join(',');
      const found = await admin.from('generated_pages').select('id,title').eq('owner_id', user.id).eq('status', 'ready').or(match).order('created_at', { ascending: false }).limit(LIMITS.candidates);
      chapterError = found.error;
      const ids = (found.data ?? []).slice(0, LIMITS.chapters * 2).map((c: { id: string }) => c.id);
      if (!found.error && ids.length) {
        const full = await admin.from('generated_pages').select('id,title,content').eq('owner_id', user.id).eq('status', 'ready').in('id', ids);
        chapterError = full.error; chapterRows = full.data ?? [];
      }
    }
    if (contextError || chapterError) return await refuse({ error: 'Your personal knowledge could not be loaded safely.' }, 500, 'sources unavailable');
    const selected = selectSources(topic, contexts ?? [], chapterRows);
    const knowledge = knowledgeBlock(selected);
    const fence = { userId: user.id, birthSavedAt: profile.onboarded_at as string | null, needsPaid: true, contextIds: selected.contexts.map(c => c.id), workspaceId: workspaceId ?? null, purpose };

    if (kind === 'chapter' || kind === 'starter') {
      let claimToken: string | null = null;
      if (kind === 'starter') {
        const { data: have } = await admin.from('generated_pages').select('updated_at').eq('owner_id', user.id).eq('page_key', page_key).maybeSingle();
        const stale = !!(have && profile.onboarded_at && Date.parse(have.updated_at) < Date.parse(profile.onboarded_at));
        const admission = await admin.rpc('claim_topic_reading_job', { p_owner_id: user.id, p_page_key: page_key, p_regenerate: stale });
        if (admission.error) throw admission.error;
        const reserved = admission.data?.[0];
        if (!reserved?.claimed) return await refuse({ error: reserved?.quota_exceeded ? 'Daily writing limit reached.' : 'This chapter is already being written. Check back shortly.' }, reserved?.quota_exceeded ? 429 : 409, 'job not claimed');
        claimToken = reserved.job_id;
        const pending = await admin.from('generated_pages').upsert({ owner_id: user.id, page_key, section: 'My Masterbook', title: topic, content: '', status: 'writing' }, { onConflict: 'owner_id,page_key' });
        if (pending.error) throw pending.error;
      }
      try {
      const content = await withProvider(admin, adm.id, async () => {
        const call = createResponsesCall(req, { apiKey, track: usageTracker(admin, adm.id), effort: 'low', instructions: `You write one detailed chapter of a personal astrology Masterbook for ${profile.display_name || 'the reader'}, addressed as "you".\nTheir calculated chart:\n${facts}\n${RULES}\n${knowledge}\nWrite 1,000–1,200 dense, specific words in Markdown with 5–6 sections. Include a placement evidence table, interpretation in plain language beside technical detail, interactions among supplied placements, strengths and trade-offs, practical exercises, questions to reflect on, and an evidence/limitations note. Do not pad to reach length. No April source text or biography. If relevant chart facts are missing, explain what is unavailable instead of fabricating it.` },
          [{ role: 'user', content: `Chapter topic: ${topic}` }]);
        return (await call.result.text).trim();
      });
      if (!content) {
        if (claimToken) await admin.rpc('finish_topic_reading_job', { p_owner_id: user.id, p_page_key: page_key, p_token: claimToken, p_content: '', p_status: 'failed', p_birth_saved_at: profile.onboarded_at });
        return await refuse({ error: 'The chapter came back empty. Please try again.' }, 502, 'empty output', 'failed');
      }
      const provenance = { chart_snapshot: profileSnapshotId(profile) ?? '', library_revision: STUDIO_LIBRARY_REVISION, model: CHAT_MODEL };
      // Completion fence: chart, plan and note consent must still be what the request was admitted on.
      const current = await stillCurrent(admin, fence);
      if (!current.ok) {
        if (claimToken) await admin.rpc('finish_topic_reading_job', { p_owner_id: user.id, p_page_key: page_key, p_token: claimToken, p_content: '', p_status: 'failed', p_birth_saved_at: profile.onboarded_at });
        return await refuse({ error: FENCE_MESSAGE[current.reason] }, 409, current.reason);
      }
      if (claimToken) {
        const finished = await admin.rpc('complete_topic_reading_job', { p_owner_id: user.id, p_page_key: page_key, p_token: claimToken, p_content: content, p_status: 'ready', p_birth_saved_at: profile.onboarded_at, p_provenance: provenance });
        if (finished.error || !finished.data) throw finished.error ?? new Error('The chapter changed while writing.');
        claimToken = null;
        const done = await settleAi(admin, adm.id, page_key); held = null;
        if (!settled(done)) console.error('starter settlement', done);
        return json({ saved: true });
      }
      // Saved together with the chart, writer revision and model it came from, so the earlier-versions entry carries them.
      const saved = await admin.rpc('save_written_page', { p_owner_id: user.id, p_page_key: page_key, p_section: 'My Masterbook', p_title: topic, p_content: content, p_provenance: provenance });
      const ins = { error: saved.error, data: saved.data ? { id: saved.data as string } : null };
      if (ins.error || !ins.data) { console.error(ins.error?.code); return await refuse({ error: 'Could not save the chapter. You were not charged.' }, 500, 'save failed'); }
      // Charge only against the saved chapter; if the charge cannot be recorded, the chapter is removed again.
      const done = await settleAi(admin, adm.id, ins.data.id); held = null;
      if (!settled(done)) {
        await admin.from('generated_pages').delete().eq('id', ins.data.id).eq('owner_id', user.id);
        return json({ error: 'The chapter could not be finalised. You were not charged. Please try again.' }, 500);
      }
      return json({ id: ins.data.id, saved: true });
      } catch (e) {
        if (claimToken) await admin.rpc('finish_topic_reading_job', { p_owner_id: user.id, p_page_key: page_key, p_token: claimToken, p_content: '', p_status: 'failed', p_birth_saved_at: profile.onboarded_at });
        throw e;
      }
    }

    const words = { short: '220–300', standard: '450–550', long: '900–1,100' }[duration];
    const script = await withProvider(admin, adm.id, async () => {
      const call = createResponsesCall(req, { apiKey, track: usageTracker(admin, adm.id), effort: 'low', instructions: `You write a spoken single-host podcast episode for ${profile.display_name || 'the listener'} about their own chart, addressed as "you".\nTheir calculated chart:\n${facts}\n${RULES}\n${knowledge}\nWrite ${words} words of plain spoken prose: a one-line hook, short spoken sections, one practical takeaway. No headings, bullets, stage directions or emoji. ${SPOKEN_STYLE}` },
        [{ role: 'user', content: `Episode topic: ${topic}` }]);
      return (await call.result.text).trim();
    });
    if (!script) return await refuse({ error: 'The script came back empty. Please try again.' }, 502, 'empty output', 'failed');
    // The chart may change while the script is written: check before paying for the voice, and again before saving.
    const beforeVoice = await stillCurrent(admin, fence);
    if (!beforeVoice.ok) return await refuse({ error: FENCE_MESSAGE[beforeVoice.reason] }, 409, beforeVoice.reason);
    const joined = await withProvider(admin, adm.id, () => speakAll(apiKey, chunk(script)));
    const file = wav(joined);
    const current = await stillCurrent(admin, fence);
    if (!current.ok) return await refuse({ error: FENCE_MESSAGE[current.reason] }, 409, current.reason);
    const name = `${topic.replace(/[^\w]+/g, '_').slice(0, 60)}.wav`;
    const path = `${user.id}/podcast/${Date.now()}-${name}`;
    const up = await admin.storage.from('library').upload(path, file, { contentType: 'audio/wav' });
    if (up.error) return await refuse({ error: 'Could not save the audio. You were not charged.' }, 500, 'storage failed');
    const ins = await admin.from('library_items').insert({ kind: 'podcast', title: topic, description: script.split(/(?<=[.!?])\s/).slice(0, 2).join(' '), category: 'My episodes', file_path: path, shared_with_space: false, workspace_id: workspaceId ?? null, file_name: name, mime_type: 'audio/wav', size_bytes: file.length, owner_id: user.id, chart_snapshot: profileSnapshotId(profile), sections: [{ title: 'Episode transcript', text: script }] }).select('id').single();
    if (ins.error || !ins.data) { await admin.storage.from('library').remove([path]); return await refuse({ error: 'Could not list the episode. You were not charged. Please try again.' }, 500, 'save failed'); }
    const done = await settleAi(admin, adm.id, ins.data.id); held = null;
    if (!settled(done)) {
      await admin.from('library_items').delete().eq('id', ins.data.id).eq('owner_id', user.id);
      await admin.storage.from('library').remove([path]);
      return json({ error: 'The episode could not be finalised. You were not charged. Please try again.' }, 500);
    }
    return json({ id: ins.data.id, seconds: Math.round(joined.length / 48000) });
  } catch (e) {
    const aborted = req.signal.aborted;
    if (held && admin) await releaseAi(admin, held, aborted ? 'cancelled' : 'error');
    if (aborted) return new Response(null, { status: 499, headers: corsHeaders });
    console.error(e);
    const { status, message } = gatewayError(e);
    if ([402,403].includes(status) && admin) await admin.from('ai_access_pauses').upsert({ scope:'workspace',message });
    return json({ error: message }, status);
  }
});
