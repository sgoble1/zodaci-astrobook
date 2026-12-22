// Handler tests: real function code, real draft database, mocked AI providers (no paid calls).
import { assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { cleanup, insert, LOCAL, makeUser, patch, remove, rows, setChart } from '../_shared/testing/local.ts';
import { postJson, provider } from '../_shared/testing/harness.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); try { await fn(); } finally { await cleanup(); } } });
const count = async (table: string, q: string) => ((await rows(table, `${q}&select=id`)).body as unknown[]).length;
const spend = (id: string, n: number, feature = 'oracle') => insert('ai_usage', Array.from({ length: n }, () => ({ user_id: id, feature })));
const chapter = (topic = 'Scorpio depth at work') => ({ kind: 'chapter', topic, environment: 'sandbox' });

t('C01 signed-out, empty and free requests never reach a provider', async () => {
  assertEquals((await postJson('creator-studio', null, chapter())).status, 401);
  const free = await makeUser();
  assertEquals((await postJson('creator-studio', free.token, { kind: 'chapter', topic: '', environment: 'sandbox' })).status, 400);
  assertEquals((await postJson('creator-studio', free.token, 'not json')).status, 400);
  assertEquals((await postJson('creator-studio', free.token, chapter())).status, 403);
  assertEquals((await postJson('creator-studio', free.token, { kind: 'starter', topic: 'Love and Relationships', environment: 'sandbox' })).status, 403);
  assertEquals(provider.count(), 0);
});
t('C01 an exhausted paid member gets 402 and no provider call for chapters and episodes', async () => {
  const u = await makeUser({ plan: 'full' }); await spend(u.id, 59);
  const ch = await postJson('creator-studio', u.token, chapter());
  assertEquals([ch.status, /used this month's 60 AI credits/.test(ch.body.error)], [402, true]);
  assertEquals((await postJson('creator-studio', u.token, { kind: 'podcast', topic: 'Moon rhythms', environment: 'sandbox' })).status, 402);
  assertEquals(provider.count(), 0);
  assertEquals(await count('generated_pages', `owner_id=eq.${u.id}`), 0);
});
t('C01 a chapter is charged once (2 credits) against the saved page; a retry replays it without a second provider call', async () => {
  const u = await makeUser({ plan: 'full' });
  const first = await postJson('creator-studio', u.token, chapter(), { 'Idempotency-Key': 'chapter-retry-0001' });
  assertEquals([first.status, first.body.saved], [200, true]);
  const again = await postJson('creator-studio', u.token, chapter(), { 'Idempotency-Key': 'chapter-retry-0001' });
  assertEquals([again.status, again.body.id, again.body.replay], [200, first.body.id, true]);
  assertEquals(provider.count('/responses'), 1);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.creator-chapter`), 1);
  assertEquals(await count('generated_pages', `owner_id=eq.${u.id}&status=eq.ready`), 1);
  const adm = (await rows('ai_admissions', `user_id=eq.${u.id}&select=status,cost,provider_state,provider_calls,artifact_ref`)).body;
  assertEquals(adm, [{ status: 'settled', cost: 2, provider_state: 'completed', provider_calls: 1, artifact_ref: first.body.id }]);
});
t('C01 two identical requests at once write one chapter and charge once', async () => {
  const u = await makeUser({ plan: 'full' });
  const out = await Promise.all([0, 1, 2].map(() => postJson('creator-studio', u.token, chapter('Venus and trust'))));
  assertEquals(out.map(o => o.status).sort(), [200, 409, 409]);
  assertEquals(provider.count('/responses'), 1);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 1);
});
t('C01 with 3 credits left, three different chapters at once: one is written, two are refused before any provider call', async () => {
  const u = await makeUser({ plan: 'full' }); await spend(u.id, 57);
  const out = await Promise.all(['Mars and effort', 'Moon and rest', 'Sun and purpose'].map(tp => postJson('creator-studio', u.token, chapter(tp))));
  assertEquals(out.map(o => o.status).sort(), [200, 402, 402]);
  assertEquals(provider.count('/responses'), 1);
});
t('C05 provider failure, empty output and a failed save charge nothing and a retry then succeeds', async () => {
  const u = await makeUser({ plan: 'full' }); const key = { 'Idempotency-Key': 'chapter-fail-0001' };
  provider.mode = 'error500';
  assertEquals((await postJson('creator-studio', u.token, chapter(), key)).status >= 500, true);
  provider.mode = 'empty';
  assertEquals((await postJson('creator-studio', u.token, chapter(), key)).status, 502);
  provider.mode = 'ok';
  provider.failBackend = (url, m) => m === 'POST' && (url.includes('/rest/v1/generated_pages') || url.includes('/rpc/save_written_page'));
  assertEquals((await postJson('creator-studio', u.token, chapter(), key)).status, 500);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0);
  assertEquals(await count('generated_pages', `owner_id=eq.${u.id}`), 0);
  provider.failBackend = null;
  const ok = await postJson('creator-studio', u.token, chapter(), key);
  assertEquals(ok.status, 200);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 1);
  const adm = (await rows('ai_admissions', `user_id=eq.${u.id}&select=status,attempts,provider_attempts`)).body[0];
  assertEquals(adm, { status: 'settled', attempts: 4, provider_attempts: 4 });
});
t('C05 if the charge cannot be recorded, the saved chapter is removed again (no free or orphaned output)', async () => {
  const u = await makeUser({ plan: 'full' });
  provider.failBackend = (url) => url.includes('/rpc/settle_ai_request');
  const r = await postJson('creator-studio', u.token, chapter());
  assertEquals(r.status, 500);
  assertEquals(await count('generated_pages', `owner_id=eq.${u.id}`), 0);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0);
});
t('C08 a chart saved again while the chapter is being written is not published or charged', async () => {
  const u = await makeUser({ plan: 'full' });
  provider.beforeProvider = () => setChart(u.id, new Date(Date.now() + 5000).toISOString());
  const r = await postJson('creator-studio', u.token, chapter());
  assertEquals([r.status, /birth details changed/.test(r.body.error)], [409, true]);
  assertEquals(await count('generated_pages', `owner_id=eq.${u.id}`), 0);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0);
});
t('C08 a plan cancelled, or a personal note switched off, during writing stops the save', async () => {
  const u = await makeUser({ plan: 'full' });
  provider.beforeProvider = async () => { await remove('plan_grants', `user_id=eq.${u.id}`); };
  assertEquals((await postJson('creator-studio', u.token, chapter())).status, 409);
  const v = await makeUser({ plan: 'full' });
  await insert('personal_context', { owner_id: v.id, title: 'Work depth', body: 'I prefer depth at work and long projects.', use_in_generation: true });
  provider.beforeProvider = async () => { await patch('personal_context', `owner_id=eq.${v.id}`, { use_in_generation: false }); };
  const r = await postJson('creator-studio', v.token, chapter());
  assertEquals([r.status, /switched off/.test(r.body.error)], [409, true]);
  assertEquals(await count('generated_pages', `owner_id=eq.${v.id}`), 0);
  assertEquals(await count('ai_usage', `user_id=eq.${v.id}`), 0);
});
t('C08 an episode checks the chart again before the voice is recorded and before saving', async () => {
  const u = await makeUser({ plan: 'creator' });
  let n = 0; provider.beforeProvider = async () => { if (n++ === 0) await setChart(u.id, new Date(Date.now() + 5000).toISOString()); };
  const r = await postJson('creator-studio', u.token, { kind: 'podcast', topic: 'Moon rhythms', duration: 'short', environment: 'sandbox' });
  assertEquals(r.status, 409);
  assertEquals([provider.count('/responses'), provider.count('/audio/speech')], [1, 0]);
  assertEquals(await count('library_items', `owner_id=eq.${u.id}`), 0);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0);
});
t('C05 an episode is charged once (5 credits) against the saved episode; a failed upload leaves nothing behind', async () => {
  const u = await makeUser({ plan: 'creator' }); const body = { kind: 'podcast', topic: 'Moon rhythms', duration: 'short', environment: 'sandbox' };
  provider.failBackend = (url, m) => m === 'POST' && url.includes('/storage/v1/object/');
  assertEquals((await postJson('creator-studio', u.token, body, { 'Idempotency-Key': 'episode-0001' })).status, 500);
  assertEquals(await count('library_items', `owner_id=eq.${u.id}`), 0);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0);
  provider.failBackend = null;
  const ok = await postJson('creator-studio', u.token, body, { 'Idempotency-Key': 'episode-0001' });
  assertEquals(ok.status, 200);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.creator-podcast`), 1);
  const adm = (await rows('ai_admissions', `user_id=eq.${u.id}&select=status,cost,artifact_ref`)).body[0];
  assertEquals(adm, { status: 'settled', cost: 5, artifact_ref: ok.body.id });
});
t('C07 only opted-in, relevant notes and chapters reach the model, within the size budget', async () => {
  const u = await makeUser({ plan: 'full' });
  await insert('personal_context', [
    { owner_id: u.id, title: 'Work depth', body: 'OPTED-RELEVANT I prefer depth at work.', use_in_generation: true },
    { owner_id: u.id, title: 'Holiday', body: 'OPTED-IRRELEVANT beach trip notes.', use_in_generation: true },
    { owner_id: u.id, title: 'Work secret', body: 'NOT-OPTED work depth diary.', use_in_generation: false },
  ]);
  await insert('generated_pages', [
    { owner_id: u.id, page_key: 'k1', title: 'Scorpio at work', content: 'CHAPTER-RELEVANT ' + 'x'.repeat(9000), status: 'ready' },
    { owner_id: u.id, page_key: 'k2', title: 'Gardening', content: 'CHAPTER-IRRELEVANT roses', status: 'ready' },
    { owner_id: u.id, page_key: 'k3', title: 'Draft about work', content: 'CHAPTER-NOT-READY work', status: 'writing' },
  ]);
  assertEquals((await postJson('creator-studio', u.token, chapter('Scorpio depth at work'))).status, 200);
  const sent = provider.calls[0].body;
  assertEquals(['OPTED-RELEVANT', 'CHAPTER-RELEVANT', '[Context 1]', '[Chapter 1]'].map(s => sent.includes(s)), [true, true, true, true]);
  assertEquals(['OPTED-IRRELEVANT', 'NOT-OPTED', 'CHAPTER-IRRELEVANT', 'CHAPTER-NOT-READY'].map(s => sent.includes(s)), [false, false, false, false]);
  assertEquals((sent.match(/x/g) ?? []).length < 3100, true);
});
t('C01 starter chapters stay included: written without a credit charge even when credits are used up, once only', async () => {
  const u = await makeUser({ plan: 'full' }); await spend(u.id, 60);
  const body = { kind: 'starter', topic: 'Love and Relationships', environment: 'sandbox' };
  const r = await postJson('creator-studio', u.token, body);
  assertEquals([r.status, r.body.saved], [200, true]);
  const again = await postJson('creator-studio', u.token, body);
  assertEquals(again.status, 200);
  assertEquals(provider.count('/responses'), 1);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.starter-chapter`), 0);
  assertEquals((await rows('ai_admissions', `user_id=eq.${u.id}&select=mode,status,cost`)).body, [{ mode: 'included', status: 'settled', cost: 0 }]);
});
