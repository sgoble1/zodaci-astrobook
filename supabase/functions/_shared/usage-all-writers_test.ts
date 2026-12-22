// Reported usage for every writer, and where a written text came from. Only what the (mocked) service actually sent is kept:
// zero is a figure, a missing figure stays unknown, and speech, which reports nothing, stays "not reported".
// Draft backend, fictional fixtures and mocked providers only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { ANON, cleanup, insert, LOCAL, makeUser, realFetch, rows, rpcAs, URL_ } from './testing/local.ts';
import { post, postJson, provider } from './testing/harness.ts';
import { reportedUsage, textFingerprint, usageInTail, watchUsage } from './ai-admission.ts';
import { plainResponseStream } from './plain-response-stream.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); try { await fn(); } finally { await cleanup(); } } });
const until = async (fn: () => Promise<boolean>, ms = 15000) => { for (let i = 0; i < ms / 100; i++) { if (await fn()) return; await new Promise(r => setTimeout(r, 100)); } throw new Error('did not settle in time'); };
const usage = async (id: string) => (await rows('ai_provider_usage', `user_id=eq.${id}&select=feature,model,input_tokens,output_tokens,total_tokens,cost_usd&order=created_at`)).body as any[];
const asMember = async (token: string, path: string, init: RequestInit = {}) => { const r = await realFetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) } }); const text = await r.text(); let body: any = null; try { body = JSON.parse(text); } catch { body = text; } return { status: r.status, body }; };
const bytes = (s: string) => new TextEncoder().encode(s);
const stream = (parts: string[]) => new ReadableStream<Uint8Array>({ start(c) { for (const p of parts) c.enqueue(bytes(p)); c.close(); } });

Deno.test('both spellings of a usage report are read; zero is kept as zero and a missing figure as unknown', () => {
  assertEquals(reportedUsage({ input_tokens: 7, output_tokens: 0, total_tokens: 7 }), { input: 7, output: 0, total: 7 });
  assertEquals(reportedUsage({ inputTokens: 0, outputTokens: 0, totalTokens: 0 }), { input: 0, output: 0, total: 0 });
  assertEquals(reportedUsage({ input_tokens: 5 }), { input: 5, output: null, total: null });
  assertEquals(reportedUsage({ inputTokens: undefined, input_tokens: 4 }), { input: 4, output: null, total: null });
  for (const bad of [null, undefined, 'x', {}, { input_tokens: -1, output_tokens: '3', total_tokens: 1.5 }]) assertEquals(reportedUsage(bad), { input: null, output: null, total: null });
});
Deno.test('a usage block after picture data is found; no block, a broken block and an unfinished block all mean unknown', async () => {
  assertEquals(usageInTail('{"data":[{"b64_json":"AAAA"}],"usage":{"input_tokens":3,"output_tokens":0,"total_tokens":3,"input_tokens_details":{"image_tokens":0}}}'), { input_tokens: 3, output_tokens: 0, total_tokens: 3, input_tokens_details: { image_tokens: 0 } });
  for (const none of ['{"data":[{"b64_json":"AAAA"}]}', '"usage": nothing', '"usage":{"input_tokens":3', '"usage":{bad}']) assertEquals(usageInTail(none), null);
  // passes every byte through unchanged, even when the block is split across chunks or follows megabytes of data
  const big = 'A'.repeat(300_000); const seen: unknown[] = [];
  const body = `{"data":[{"b64_json":"${big}"}],"usa`; const rest = 'ge":{"input_tokens":9,"output_tokens":1,"total_tokens":10}}';
  const out = await new Response(watchUsage(stream([body, rest]), u => { seen.push(u); })).text();
  assertEquals(out, body + rest); assertEquals(seen, [{ input_tokens: 9, output_tokens: 1, total_tokens: 10 }]);
  const silent: unknown[] = []; await new Response(watchUsage(stream(['{"data":[]}']), u => { silent.push(u); })).text(); assertEquals(silent, []);
  // a reporting fault never changes the answer
  assertEquals(await new Response(watchUsage(stream([body, rest]), () => { throw new Error('report failed'); })).text(), body + rest);
});
Deno.test('a streamed answer hands over its closing report once, and a failing report does not change the text', async () => {
  const sse = (usage?: unknown) => stream(['data: {"type":"response.output_text.delta","delta":"Hello"}\n\n', `data: ${JSON.stringify({ type: 'response.completed', response: { model: 'named-model', ...(usage ? { usage } : {}) } })}\n\n`]);
  const got: any[] = [];
  assertEquals(await new Response(plainResponseStream(sse({ input_tokens: 1, output_tokens: 2, total_tokens: 3 }), r => { got.push(r); })).text(), 'Hello');
  assertEquals(got, [{ model: 'named-model', usage: { input_tokens: 1, output_tokens: 2, total_tokens: 3 } }]);
  assertEquals(await new Response(plainResponseStream(sse(), () => { throw new Error('x'); })).text(), 'Hello');
  assertEquals(await new Response(plainResponseStream(sse())).text(), 'Hello');
});

t('source answers, Observatory consults, transcriptions, dream readings and pictures keep what the service reported: figures, zeros, the named model, or nothing', async () => {
  const u = await makeUser({ plan: 'creator' });
  const read = async (r: Response) => { assertEquals(r.status, 200); await r.text(); };
  // 1. ordinary figures, model not named by the service -> the model that was asked for
  await read(await post('ask-sources', u.token, { question: 'What does my Moon ask of me?' }));
  await until(async () => (await usage(u.id)).length === 1);
  assertEquals((await usage(u.id))[0], { feature: 'ask-sources', model: 'mock', input_tokens: 10, output_tokens: 20, total_tokens: 30, cost_usd: null });
  // 2. the service names a model and reports zeros -> both kept exactly
  provider.model = 'named-by-service'; provider.usage = { input_tokens: 0, output_tokens: 0, total_tokens: 0 };
  await read(await post('observatory-consult', u.token, { question: 'What is today asking of me?' }));
  await until(async () => (await usage(u.id)).length === 2);
  assertEquals((await usage(u.id))[1], { feature: 'observatory', model: 'named-by-service', input_tokens: 0, output_tokens: 0, total_tokens: 0, cost_usd: null });
  // 3. only part of a report -> the rest stays unknown, not zero
  provider.model = null; provider.usage = { output_tokens: 44 };
  await read(await post('context-extract', u.token, { mime: 'image/png', name: 'note.png', data: 'iVBORw0KGgo=' }));
  await until(async () => (await usage(u.id)).length === 3);
  assertEquals((await usage(u.id))[2], { feature: 'context-extract', model: 'mock', input_tokens: null, output_tokens: 44, total_tokens: null, cost_usd: null });
  // 4. nothing reported -> nothing saved; the call is listed as not reported
  provider.usage = null;
  const d = (await insert('dream_entries', { user_id: u.id, body: 'I walked through a flooded library.' })).body[0];
  assertEquals((await postJson('dream-reading', u.token, { id: d.id, sky: [] })).status, 200);
  assertEquals((await usage(u.id)).length, 3);
  // 5. a picture reply with a usage block after the picture
  provider.usage = { input_tokens: 50, output_tokens: 4000, total_tokens: 4050 };
  const portrait = await postJson('chart-portrait', u.token, {});
  assertEquals(portrait.status, 200, JSON.stringify(portrait.body));
  await until(async () => (await usage(u.id)).length === 4);
  assertEquals((await usage(u.id))[3], { feature: 'chart-portrait', model: 'openai/gpt-image-2.5-sunburst', input_tokens: 50, output_tokens: 4000, total_tokens: 4050, cost_usd: null });
  // the admin report: this member's dream reading shows as one unreported call with empty sums, whatever other rows exist
  const adminUser = await makeUser({ admin: true });
  const rep = (await rpcAs(adminUser.token, 'admin_ai_usage_report', { _days: 1 })).body as any[];
  const dream = rep.filter(r => r.feature === 'dream');
  assert(dream.some(r => r.model === null && r.calls >= 1 && r.input_tokens === null && r.output_tokens === null && r.cost_usd === null), JSON.stringify(dream));
  const zero = rep.find(r => r.feature === 'observatory' && r.model === 'named-by-service');
  assert(zero && zero.calls_with_tokens >= 1 && Number(zero.input_tokens) === 0 && zero.cost_usd === null && zero.calls_with_cost === 0, JSON.stringify(zero));
  for (const r of rep) assertEquals([r.cost_usd, r.calls_with_cost], [null, 0], 'no cost is ever shown unless a service reported one');
});

t('the report counts unreported calls answer by answer: figures left behind by a removed account cannot hide them', async () => {
  const u = await makeUser({ plan: 'creator' }); const adminUser = await makeUser({ admin: true });
  provider.usage = null;
  const d = (await insert('dream_entries', { user_id: u.id, body: 'A staircase.' })).body[0];
  assertEquals((await postJson('dream-reading', u.token, { id: d.id, sky: [] })).status, 200);
  const before = ((await rpcAs(adminUser.token, 'admin_ai_usage_report', { _days: 1 })).body as any[]).find(r => r.feature === 'dream' && r.model === null)?.calls ?? 0;
  assert(before >= 1);
  // twenty stray figures for the same feature, as an earlier run or a removed account would leave
  const stray = crypto.randomUUID();
  for (let i = 0; i < 20; i++) await insert('ai_provider_usage', { admission_id: stray, user_id: stray, feature: 'dream', model: 'stray', input_tokens: 1, output_tokens: 1, total_tokens: 2 });
  try {
    const after = ((await rpcAs(adminUser.token, 'admin_ai_usage_report', { _days: 1 })).body as any[]).find(r => r.feature === 'dream' && r.model === null)?.calls ?? 0;
    assertEquals(after, before);
  } finally { await (await import('./testing/local.ts')).remove('ai_provider_usage', `user_id=eq.${stray}`); }
});

t('an episode keeps the figures for its script only: speech reports nothing, so it stays listed as not reported', async () => {
  const u = await makeUser({ plan: 'creator' }); const adminUser = await makeUser({ admin: true });
  const ep = await postJson('creator-studio', u.token, { kind: 'podcast', topic: 'Scorpio depth at work', duration: 'short', environment: 'sandbox' });
  assertEquals(ep.status, 200, JSON.stringify(ep.body));
  await until(async () => (await usage(u.id)).length >= 1);
  const mine = await usage(u.id);
  assert(mine.every(r => r.input_tokens === 10 && r.cost_usd === null), JSON.stringify(mine));
  assert(provider.count('/audio/speech') >= 1);
  assertEquals(mine.length, provider.count('/responses'), 'one report per written answer, none for speech');
  const rep = (await rpcAs(adminUser.token, 'admin_ai_usage_report', { _days: 1 })).body as any[];
  const feature = mine[0].feature;
  assert(rep.some(r => r.feature === feature && r.model === null && r.calls >= 1 && r.input_tokens === null), JSON.stringify(rep.filter(r => r.feature === feature)));
});

t('a saved chapter and a written page carry the chart, writer revision and model they came from; the page record holds a fingerprint, never the text', async () => {
  const u = await makeUser({ plan: 'creator' }); const other = await makeUser({ plan: 'creator' });
  provider.text = '## Depth at work\n\nYour Sun in Scorpio in the tenth house asks for depth. '.repeat(30);
  const ch = await postJson('creator-studio', u.token, { kind: 'chapter', topic: 'Scorpio depth at work', environment: 'sandbox' });
  assertEquals(ch.status, 200, JSON.stringify(ch.body));
  const page = (await rows('generated_pages', `owner_id=eq.${u.id}&select=page_key,chart_snapshot,status`)).body[0];
  assert(/^c[0-9a-f]{8}-/.test(page.chart_snapshot ?? ''), JSON.stringify(page));
  const v = (await rows('reading_versions', `owner_id=eq.${u.id}&page_key=eq.${encodeURIComponent(page.page_key)}&select=version_no,chart_snapshot,library_revision,model,tone`)).body as any[];
  assertEquals(v, [{ version_no: 1, chart_snapshot: page.chart_snapshot, library_revision: 'studio-2026-12-22', model: 'openai/gpt-6-astra', tone: null }]);

  provider.text = 'Your Sun in Scorpio in the tenth house asks for depth. This comes from the calculated chart.';
  const made = await postJson('generate-page', u.token, { title: 'My working rhythm' });
  assertEquals(made.status, 200, JSON.stringify(made.body));
  const rec = (await rows('written_text_records', `owner_id=eq.${u.id}&select=*`)).body as any[];
  assertEquals(rec.length, 1);
  assertEquals([rec[0].feature, rec[0].content_sha256, rec[0].chart_snapshot, rec[0].library_revision, rec[0].model], ['custom-page', await textFingerprint(made.body.content), page.chart_snapshot, 'pages-2026-12-22', 'openai/gpt-6-astra']);
  assert(!JSON.stringify(rec[0]).includes('Scorpio'), 'no page text in the record');
  // the owner can read it; nobody else can; nobody can change, remove or add one
  assertEquals((await asMember(u.token, 'written_text_records?select=content_sha256')).body.length, 1);
  assertEquals((await asMember(other.token, 'written_text_records?select=content_sha256')).body, []);
  assert((await asMember(u.token, `written_text_records?id=eq.${rec[0].id}`, { method: 'PATCH', body: JSON.stringify({ model: 'x' }) })).status >= 400);
  assert((await asMember(u.token, `written_text_records?id=eq.${rec[0].id}`, { method: 'DELETE' })).status >= 400);
  assert((await asMember(u.token, 'written_text_records', { method: 'POST', body: JSON.stringify({ admission_id: crypto.randomUUID(), owner_id: u.id, feature: 'x', content_sha256: 'a'.repeat(64) }) })).status >= 400);
  for (const fn of ['record_written_text', 'save_written_page']) assert((await rpcAs(u.token, fn, fn === 'record_written_text' ? { _admission_id: crypto.randomUUID(), _sha256: 'a'.repeat(64), _provenance: {} } : { p_owner_id: u.id, p_page_key: 'x', p_section: 's', p_title: 't', p_content: 'c', p_provenance: {} })).status >= 400);
  // a failed page leaves no record
  provider.mode = 'error500';
  assert((await postJson('generate-page', other.token, { title: 'Another page' })).status >= 400);
  assertEquals((await rows('written_text_records', `owner_id=eq.${other.id}&select=id`)).body, []);
});
