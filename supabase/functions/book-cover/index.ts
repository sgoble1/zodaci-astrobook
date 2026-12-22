import { admitAi, releaseAi, requestKey, settleAi, settled, withProvider, recordReply, watchUsage } from '../_shared/ai-admission.ts';
import { effectiveEntitlement } from '../_shared/entitlement.ts';
import { chartReady } from '../_shared/chart-ready.ts';
import { imageDone, trackStream } from '../_shared/stream-settlement.ts';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { withMysticInk } from '../_shared/mystic-ink.ts';
import { requestDeadline } from '../_shared/request-deadline.ts';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const Body = z.object({ style: z.enum(['Celestial atlas', 'Botanical sky', 'Modern orbit']), stream: z.boolean().default(true) });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  // deno-lint-ignore no-explicit-any
  let dbRef: any = null; let held: string | null = null;
  try {
    const url = Deno.env.get('SUPABASE_URL'); const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'); const key = Deno.env.get('LOVABLE_API_KEY');
    if (!url || !secret || !key) return json({ error: 'Cover generation is not configured.' }, 500);
    const db = createClient(url, secret); dbRef = db;
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) return json({ error: 'Please sign in.' }, 401);
    const { data: { user } } = await db.auth.getUser(token);
    if (!user) return json({ error: 'Please sign in.' }, 401);
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: 'Choose a cover style.' }, 400);
    const { data: pause } = await db.from('ai_access_pauses').select('message').eq('scope', 'workspace').maybeSingle();
    if (pause) return json({ error: pause.message }, 402);
    // Personal AI cover previews are a paid feature so free accounts never burn generation credits.
    const ent = await effectiveEntitlement(db, user.id);
    if (!ent) return json({ error: 'Your plan could not be checked just now. Please try again in a moment.' }, 503);
    if (!ent.paid) return json({ error: 'Personal cover previews are part of Pro. Upgrade to create covers from your chart — or pick one of the free cover designs.' }, 403);
    const { data: p } = await db.from('profiles').select('chart,birth_date,birth_time').eq('id', user.id).maybeSingle();
    if (!chartReady(p)) return json({ error: 'Save your birth details to your account first.' }, 400);
    const chart = p.chart as { bodies?: { name: string; sign: string }[] };
    const facts = (chart.bodies ?? []).filter(b => ['Sun','Moon','Venus','Mars'].includes(b.name)).map(b => `${b.name} in ${b.sign}`).join('; ');
    // Credits and the daily preview limit are held together before the provider is called (9 previews a day).
    const adm = await admitAi(db, { userId: user.id, feature: 'book-cover-request', gateCost: 3, key: await requestKey(req, null), snapshot: { style: parsed.data.style } });
    if (!adm.ok) return json({ error: adm.outcome === 'user_cap' ? 'Daily cover-preview limit reached. Try again tomorrow.' : adm.error }, adm.status);
    held = adm.id;
    // Mystic Ink master prompt first (style guide section 3), then the cover template and the verified placements.
    const prompt = withMysticInk(`Book cover artwork for a personal astrology book, cover treatment: ${parsed.data.style}. A large glowing constellation at the center inside an ornate gold frame, title area left empty in the top third. Symbolically depict only these verified personal placements: ${facts}. No chart wheel with invented positions, no numerical degrees, no people, no invented biography. Portrait composition, print-ready.`);
    const upstream = await withProvider(db, adm.id, () => fetch('https://ai.gateway.lovable.dev/v1/images/generations', {
      signal: requestDeadline(120_000, req.signal),
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai/gpt-image-2.5-sunburst', prompt, size: '1024x1536', quality: 'medium', ...(parsed.data.stream ? { stream: true, partial_images: 1 } : {}) }),
    }));
    if (!upstream.ok || !upstream.body) {
      const body = await upstream.json().catch(() => ({}));
      const message = body.error?.message || body.message || `Cover generation unavailable (${upstream.status}).`;
      if ([402,403].includes(upstream.status)) await db.from('ai_access_pauses').upsert({ scope: 'workspace', message });
      await releaseAi(db, adm.id, `provider ${upstream.status}`, 'failed'); held = null;
      return json({ error: message }, upstream.ok ? 502 : upstream.status);
    }
    // The member is charged only when the whole image arrives; a cut-off stream is recorded as provider spend, not a charge.
    held = null;
    const body = trackStream(watchUsage(upstream.body, usage => recordReply(db, adm.id, 'openai/gpt-image-2.5-sunburst', { usage })), {
      marker: imageDone(parsed.data.stream),
      onComplete: async () => { const done = await settleAi(db, adm.id, 'delivered-stream'); if (!settled(done)) console.error('book-cover settlement', done); },
      onInterrupted: why => releaseAi(db, adm.id, `stream ${why}`, 'interrupted'),
    });
    return new Response(body, { status: upstream.status, headers: { ...corsHeaders, 'Content-Type': upstream.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' } });
  } catch {
    if (held && dbRef) await releaseAi(dbRef, held, req.signal.aborted ? 'cancelled' : 'error');
    return json({ error: 'The cover request could not finish.' }, 500);
  }
});