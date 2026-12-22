import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { createResponsesCall, gatewayError } from '../_shared/responses.ts';
import { counselorContext } from '../_shared/member-profile.ts';
import { admitAi, endedAs, releaseAi, requestKey, settleAi, settled, withProvider, usageTracker } from '../_shared/ai-admission.ts';
import { effectiveEntitlement } from '../_shared/entitlement.ts';
import { FENCE_MESSAGE, stillCurrent } from '../_shared/completion-fence.ts';
import { purposeFilter } from '../_shared/context-consent.ts';
import { profileSnapshotId } from '../_shared/chart-snapshot.ts';
import { resolveSourceScope, sourceTruthRules, validPassages } from '../_shared/source-scope.ts';
import { APRIL_ONLY_EMPTY, aprilOnlyPassages } from '../_shared/april-only.ts';
import { speakAll, SPOKEN_STYLE } from '../_shared/speech.ts';
import { passageBlock, resolvePassageText, sourcesStillCurrent } from '../_shared/source-text.ts';

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const Body = z.object({
  topic: z.string().trim().min(2).max(200),
  brief: z.string().max(3000).default(''),
  voice: z.enum(['Kore', 'Aoede', 'Charon', 'Puck']).default('Kore'),
  duration: z.enum(['short', 'standard', 'long']).default('standard'),
  shared: z.boolean().default(false),
  passages: z.array(z.object({ n: z.number(), source: z.string(), loc: z.string(), text: z.string(), href: z.string().startsWith('/').optional() })).max(20).default([]),
});

/** Split at sentence boundaries into chunks of at most `max` characters. */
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

function escapeXml(value: string) { return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char] ?? char)); }

function podcastCover(title: string, owner: string) {
  const safe = escapeXml(title.length > 54 ? `${title.slice(0, 51)}…` : title);
  const spokes = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${600 + Math.cos(a) * 230}" y1="${470 + Math.sin(a) * 230}" x2="${600 + Math.cos(a) * 310}" y2="${470 + Math.sin(a) * 310}" stroke="#d9a441" opacity=".5"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200"><defs><radialGradient id="sky"><stop stop-color="#2b3858"/><stop offset="1" stop-color="#100f1a"/></radialGradient></defs><rect width="1200" height="1200" fill="url(#sky)"/><circle cx="600" cy="470" r="310" fill="none" stroke="#d9a441" stroke-width="5" opacity=".8"/><circle cx="600" cy="470" r="230" fill="none" stroke="#f0dfb4" stroke-width="2" opacity=".55"/>${spokes}<text x="600" y="440" text-anchor="middle" fill="#f0dfb4" font-family="Georgia,serif" font-size="170">☉</text><text x="600" y="555" text-anchor="middle" fill="#d9a441" font-family="Georgia,serif" font-size="42">${escapeXml(owner.toUpperCase())}</text><text x="600" y="890" text-anchor="middle" fill="#fffaf0" font-family="Georgia,serif" font-size="54">${safe}</text><text x="600" y="990" text-anchor="middle" fill="#d9a441" font-family="Arial,sans-serif" font-size="26">A PRIVATE PODCAST</text></svg>`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  let undo: ((reason: string, provider?: 'failed' | 'interrupted') => Promise<void>) | null = null;
  try {
    const auth = req.headers.get('Authorization') ?? '';
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: 'Please sign in to create podcasts.' }, 401);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    // Source-grounded episodes are for paid plans, the shared space and founder-edition owners (one server resolver).
    const ent = await effectiveEntitlement(admin, u.user.id);
    if (!ent) return json({ error: 'Your plan could not be checked just now. Please try again in a moment.' }, 503);
    if (!ent.paid && !ent.editions.length) return json({ error: 'Podcasts are part of Pro and Cosmic.' }, 403);
    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: 'Please give the episode a topic.' }, 400);
    const { topic, brief, voice, duration, shared } = parsed.data;
    const asked = validPassages(parsed.data.passages);
    if (!asked?.length) return json({ error: 'No matching passages were found in the sources. Try different words.' }, 400);
    // The server decides whether this caller may use these sources; the browser's choice of passages is not trusted for access.
    const sources = await resolveSourceScope(sb, asked);
    if (!sources.ok) return json({ error: sources.error }, sources.status);
    // Wording, titles and locations come from the server's own copy of each source, never from the request.
    const checked = await resolvePassageText(sb, asked);
    if (!checked.ok) return json({ error: checked.error }, checked.status);
    // Episodes are April-only pages: the same rule the browser applies is enforced here on the server's own copy.
    const passages = aprilOnlyPassages(checked.passages);
    if (!passages.length) return json({ error: APRIL_ONLY_EMPTY }, 400);
    if (sources.scope.kind !== 'chart') sources.scope.passages = passages;
    const apiKey = Deno.env.get('LOVABLE_API_KEY'); if (!apiKey) return json({ error: 'AI is not configured.' }, 500);
    // Episodes speak to the creator about their own chart: April's verified profile for April, everyone else their saved chart.
    const who = await counselorContext(sb, admin, u.user.id, u.user.email ?? '');
    if (!who.ok) return json({ error: 'Save your birth details first so the episode can speak to your chart.' }, 400);
    const { data: saved } = who.privateEdition ? { data: null } : await admin.from('profiles').select('onboarded_at,birth_date,birth_time,lat,lon,tz,house_system').eq('id', u.user.id).maybeSingle();
    const adm = await admitAi(admin, { userId: u.user.id, feature: 'creator-podcast', key: await requestKey(req, ['make-podcast', u.user.id, topic, brief, voice, duration, passages.map(p => p.text.slice(0, 40)).join('|')]), snapshot: { ...sources.snapshot, verifiedText: true, birthSavedAt: saved?.onboarded_at ?? null, tier: ent.tier } });
    if (!adm.ok) return adm.outcome === 'replay' ? json({ id: adm.replay, replay: true }) : json({ error: adm.error }, adm.status);
    undo = async (reason, provider) => { undo = null; await releaseAi(admin, adm.id, reason, provider); };
    const { data: notes } = await admin.from('personal_context').select('id,title,body').eq('owner_id', u.user.id).eq('use_in_generation', true).or(purposeFilter('audio')).order('updated_at', { ascending: false }).limit(6);
    const personal = (notes ?? []).map(n => `- ${n.title}: ${String(n.body).slice(0, 500)}`).join('\n');
    const fence = { userId: u.user.id, birthSavedAt: who.privateEdition ? undefined : (saved?.onboarded_at ?? null), needsPaid: ent.editions.length === 0, contextIds: (notes ?? []).map(n => n.id as string), purpose: 'audio' as const };
    const checkpoint = async () => {
      const current = await stillCurrent(admin, fence);
      if (!current.ok) return FENCE_MESSAGE[current.reason];
      return (await sourcesStillCurrent(sb, sources.scope)) ? null : 'Access to those sources changed while this was being made, so it was not saved. You were not charged.';
    };

    const durationConfig = {
      short: { words: '220–300', minutes: 'about 2', sections: 2 },
      standard: { words: '450–550', minutes: 'about 4', sections: 3 },
      long: { words: '900–1,100', minutes: 'about 8', sections: 6 },
    }[duration];
    const ctx = passageBlock(passages, 1800);
    const script = await withProvider(admin, adm.id, async () => {
      const call = createResponsesCall(req, { apiKey, track: usageTracker(admin, adm.id), effort: 'low', instructions: `You write spoken podcast episodes for ${who.name} about their own chart.\n${who.context}\n${sourceTruthRules(sources.scope)}\n${personal ? `What ${who.name} chose to share (context only; never overrides chart facts):\n${personal}\n` : ''}Write a single-host script of ${durationConfig.words} words (${durationConfig.minutes} minutes spoken). Speak directly to ${who.name} as "you". Open with a one-line hook, use ${durationConfig.sections} short spoken sections, and end with one practical takeaway. Base every factual claim on the supplied passages; never invent placements or use general astrology knowledge. Naturally name the source when useful (for example, "Your Masterbook describes..."). End each source-grounded paragraph with one or more matching citation numbers like [1] or [2][4]. Plain spoken prose only: no headings, no bullet points, no stage directions, no emoji. ${SPOKEN_STYLE}` },
        [{ role: 'user', content: `Episode topic: ${topic}\n${brief ? `Focus: ${brief}\n` : ''}\nPassages:\n\n${ctx}` }]);
      return (await call.result.text).trim();
    });
    if (!script) { await undo?.('empty output', 'failed'); return json({ error: 'The script came back empty. You were not charged. Please try again.' }, 502); }
    // Checked before paying for the voice and again before saving, so a stale or revoked request is never published.
    const early = await checkpoint();
    if (early) { await undo?.('stale before voice'); return json({ error: early }, 409); }

    const parts = chunk(script);
    // Citations remain in the transcript but are not read aloud.
    const joined = await withProvider(admin, adm.id, () => speakAll(apiKey, parts.map(p => p.replace(/\[\d+\]/g, '')), voice));
    const file = wav(joined);
    const late = await checkpoint();
    if (late) { await undo?.('stale before save'); return json({ error: late }, 409); }

    const name = `${topic.replace(/[^\w]+/g, '_').slice(0, 60)}.wav`;
    const path = `${u.user.id}/podcast/${Date.now()}-${name}`;
    const up = await admin.storage.from('library').upload(path, file, { contentType: 'audio/wav' });
    if (up.error) { await undo?.('storage failed'); return json({ error: 'Could not save the audio. You were not charged.' }, 500); }
    const coverPath = `${u.user.id}/podcast/${Date.now()}-${name.replace(/\.wav$/i, '')}-cover.svg`;
    const cover = new TextEncoder().encode(podcastCover(topic, `${who.name}’s chart`));
    const coverUp = await admin.storage.from('library').upload(coverPath, cover, { contentType: 'image/svg+xml' });
    if (coverUp.error) { await admin.storage.from('library').remove([path]); await undo?.('storage failed'); return json({ error: 'Could not save the episode cover. You were not charged.' }, 500); }
    const citations = passages.map(p => ({ title: p.source, text: p.text, loc: p.loc, href: p.href ?? '', n: p.n }));
    const ins = await admin.from('library_items').insert({ kind: 'podcast', title: topic, description: script.split(/(?<=[.!?])\s/).slice(0, 2).join(' '), category: 'Created episodes', file_path: path, cover_path: coverPath, shared_with_space: shared, file_name: name, mime_type: 'audio/wav', size_bytes: file.length, owner_id: u.user.id, chart_snapshot: profileSnapshotId(saved), sections: [{ title: 'Episode transcript', text: script }, ...citations] }).select('id').single();
    if (ins.error || !ins.data) { await admin.storage.from('library').remove([path, coverPath]); await undo?.('save failed'); return json({ error: 'Could not list the episode. You were not charged.' }, 500); }
    // Charge only against the saved episode; if the charge cannot be recorded, the episode and its files are removed.
    const done = await settleAi(admin, adm.id, ins.data.id); undo = null;
    if (!settled(done)) {
      await admin.from('library_items').delete().eq('id', ins.data.id).eq('owner_id', u.user.id);
      await admin.storage.from('library').remove([path, coverPath]);
      return json({ error: 'The episode could not be finalised. You were not charged. Please try again.' }, 500);
    }
    return json({ id: ins.data.id, script, seconds: Math.round(joined.length / 48000) });
  } catch (e) {
    await undo?.(req.signal.aborted ? 'cancelled' : 'error', endedAs(req, e));
    if (req.signal.aborted) return new Response(null, { status: 499, headers: corsHeaders });
    console.error(e instanceof Error ? e.name : 'error');
    const { status, message } = gatewayError(e);
    return json({ error: message }, status);
  }
});
