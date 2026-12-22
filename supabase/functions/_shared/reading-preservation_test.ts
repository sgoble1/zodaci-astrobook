// F2 and version history: a reading that was written successfully stays exactly as it was (words, shown-as-ready,
// save date, chart id) until a replacement has really finished, and every finished reading is kept as a version
// nobody can change. Draft backend, fictional fixtures and mocked providers only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { ANON, cleanup, insert, LOCAL, makeUser, patch, realFetch, remove, rows, rpc, URL_ } from './testing/local.ts';
import { postJson, provider } from './testing/harness.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); try { await fn(); } finally { await cleanup(); } } });
const until = async (fn: () => Promise<boolean>, ms = 20000) => { for (let i = 0; i < ms / 100; i++) { if (await fn()) return; await new Promise(r => setTimeout(r, 100)); } throw new Error('did not settle in time'); };
const admissions = async (id: string) => (await rows('ai_admissions', `user_id=eq.${id}&select=status,provider_state&order=created_at`)).body as any[];
const PRIOR = 'An earlier saved reading that must survive a stopped rewrite. '.repeat(8);
const NEW = 'This reading describes a steady way of meeting the day. '.repeat(12);
const SNAP = 'chart-fixture-old';
const page = async (id: string) => (await rows('generated_pages', `owner_id=eq.${id}&page_key=eq.topic-big-three&select=status,content,updated_at,chart_snapshot`)).body[0] as any;
const job = async (id: string) => (await rows('topic_reading_jobs', `owner_id=eq.${id}&page_key=eq.topic-big-three&select=status`)).body[0] as any;
const versions = async (id: string) => (await rows('reading_versions', `owner_id=eq.${id}&page_key=eq.topic-big-three&select=*&order=version_no`)).body as any[];
const seed = (id: string, status = 'ready') => insert('generated_pages', { owner_id: id, page_key: 'topic-big-three', section: 'Topic Reading', title: 'Your Big Three', content: PRIOR, status, chart_snapshot: SNAP, updated_at: '2026-01-05T10:00:00+00:00' });
const asMember = async (token: string, path: string, init: RequestInit = {}) => { const r = await realFetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) } }); const text = await r.text(); let body: any = null; try { body = JSON.parse(text); } catch { body = text; } return { status: r.status, body }; };

t('F2: while a rewrite runs, and after it is stopped, fails or the birth details change, the earlier reading is untouched and still shown as ready', async () => {
  const cases: [string, () => void, (id: string) => Promise<unknown> | void][] = [
    ['provider failure', () => { provider.mode = 'error500'; }, () => {}],
    ['too short', () => { provider.text = 'Too short to be a reading.'; }, () => {}],
    ['writing stopped by the member', () => { provider.text = NEW; }, id => patch('profiles', `id=eq.${id}`, { generation_cancelled: true })],
    ['birth details changed', () => { provider.text = NEW; }, id => patch('profiles', `id=eq.${id}`, { onboarded_at: new Date(Date.now() + 60_000).toISOString() })],
  ];
  for (const status of ['ready', 'preview', 'hidden']) for (const [what, setup, during] of cases) {
    provider.reset(); setup();
    const u = await makeUser({ plan: 'full' });
    await seed(u.id, status);
    const before = await page(u.id);
    let midway: any = null; let fired = false;
    provider.beforeProvider = async () => { if (!fired) { fired = true; midway = await page(u.id); await during(u.id); } };
    assertEquals((await postJson('topic-readings', u.token, { slug: 'big-three', regenerate: true })).status, 202, what);
    await until(async () => (await admissions(u.id)).length === 1 && (await admissions(u.id))[0].status !== 'reserved' && (await job(u.id))?.status !== 'running');
    assertEquals(midway, before, `${status} / ${what}: changed while the rewrite was running`);
    assertEquals(await page(u.id), before, `${status} / ${what}: changed after the rewrite ended`);
    assertEquals((await job(u.id)).status, 'failed', what);
    assertEquals((await admissions(u.id))[0].status, 'released', what);
    assertEquals((await versions(u.id)).length, 1, what);
    await cleanup();
  }
});

t('F2: a reading left half-way by an interrupted writer keeps its words when the next attempt fails too', async () => {
  provider.mode = 'error500';
  const u = await makeUser({ plan: 'full' });
  await insert('generated_pages', { owner_id: u.id, page_key: 'topic-big-three', section: 'Topic Reading', title: 'Your Big Three', content: PRIOR, status: 'writing' });
  assertEquals((await postJson('topic-readings', u.token, { slug: 'big-three', regenerate: true })).status, 202);
  await until(async () => (await job(u.id))?.status === 'failed');
  assertEquals((await page(u.id)).content, PRIOR);
});

t('F2: the database rule itself keeps an earlier reading, whichever writer calls it (the older writer marked the page as writing first)', async () => {
  const u = await makeUser({ plan: 'full' });
  await seed(u.id);
  const before = await page(u.id);
  const claim = async () => (await rpc('claim_topic_reading_job', { p_owner_id: u.id, p_page_key: 'topic-big-three', p_regenerate: true })).body[0];
  const onboarded = (await rows('profiles', `id=eq.${u.id}&select=onboarded_at`)).body[0].onboarded_at;
  const finish = (token: string, content: string, status: string) => rpc('finish_topic_reading_job', { p_owner_id: u.id, p_page_key: 'topic-big-three', p_token: token, p_content: content, p_status: status, p_birth_saved_at: onboarded });
  // the older writer: page set to "writing" with the earlier words, then the member stops
  let c = await claim();
  await patch('generated_pages', `owner_id=eq.${u.id}&page_key=eq.topic-big-three`, { status: 'writing', updated_at: new Date().toISOString() });
  await patch('profiles', `id=eq.${u.id}`, { generation_cancelled: true });
  assertEquals((await finish(c.job_id, NEW, 'ready')).body, false);
  assertEquals(await page(u.id), before);
  await patch('profiles', `id=eq.${u.id}`, { generation_cancelled: false });
  // a failure reported with no words never blanks the earlier reading
  await patch('topic_reading_jobs', `owner_id=eq.${u.id}`, { updated_at: '2026-01-01T00:00:00+00:00' });
  c = await claim();
  await patch('generated_pages', `owner_id=eq.${u.id}&page_key=eq.topic-big-three`, { status: 'writing', updated_at: new Date().toISOString() });
  await finish(c.job_id, '', 'failed');
  assertEquals(await page(u.id), before);
  // a finished replacement does replace it
  await patch('topic_reading_jobs', `owner_id=eq.${u.id}`, { updated_at: '2026-01-01T00:00:00+00:00' });
  c = await claim();
  assertEquals((await finish(c.job_id, NEW, 'ready')).body, true);
  const after = await page(u.id);
  assertEquals([after.status, after.content], ['ready', NEW]);
  assert(after.updated_at !== before.updated_at);
});

t('versions: each finished reading is kept with the chart, voice and writer it came from; nobody can change or remove one, and only its owner can read it', async () => {
  provider.text = NEW;
  const u = await makeUser({ plan: 'full' }); const other = await makeUser({ plan: 'full' });
  await patch('profiles', `id=eq.${u.id}`, { reading_tone: 'educational' });
  await seed(u.id);
  assertEquals((await postJson('topic-readings', u.token, { slug: 'big-three', regenerate: true })).status, 202);
  await until(async () => (await job(u.id))?.status === 'succeeded');
  const now = await page(u.id);
  assert(now.content.includes(NEW.trim()) && now.status === 'ready');
  const v = await versions(u.id);
  assertEquals(v.map(x => x.version_no), [1, 2]);
  assertEquals([v[0].content, v[0].status, v[0].chart_snapshot], [PRIOR, 'ready', SNAP]);
  assertEquals(v[1].content, now.content);
  assertEquals(v[1].tone, 'educational');
  assert(v[1].chart_snapshot && v[1].chart_snapshot === now.chart_snapshot && v[1].chart_snapshot !== SNAP);
  assert(typeof v[1].model === 'string' && v[1].model.length > 0);
  assert(typeof v[1].library_revision === 'string' && v[1].library_revision.length > 0);
  assert(/^[0-9a-f]{64}$/.test(v[1].content_sha256));
  // owner reads both; cannot change or remove either; cannot add one
  const mine = await asMember(u.token, `reading_versions?page_key=eq.topic-big-three&select=version_no`);
  assertEquals(mine.body.length, 2);
  assert((await asMember(u.token, `reading_versions?id=eq.${v[0].id}`, { method: 'PATCH', body: JSON.stringify({ content: 'changed' }) })).status >= 400);
  assert((await asMember(u.token, `reading_versions?id=eq.${v[0].id}`, { method: 'DELETE' })).status >= 400);
  assertEquals((await versions(u.id)).length, 2);
  assert((await asMember(u.token, 'reading_versions', { method: 'POST', body: JSON.stringify({ owner_id: u.id, page_key: 'topic-big-three', version_no: 9, content: 'forged', status: 'ready' }) })).status >= 400);
  // even the server's own key cannot rewrite history
  assert((await patch('reading_versions', `id=eq.${v[0].id}`, { content: 'changed' })).status >= 400);
  assertEquals((await versions(u.id))[0].content, PRIOR);
  // another member sees nothing
  assertEquals((await asMember(other.token, `reading_versions?owner_id=eq.${u.id}&select=id`)).body, []);
  // a reading an admin has hidden is not readable through its history either
  await patch('generated_pages', `owner_id=eq.${u.id}&page_key=eq.topic-big-three`, { status: 'hidden' });
  assertEquals((await asMember(u.token, `reading_versions?page_key=eq.topic-big-three&select=id`)).body, []);
  assertEquals((await versions(u.id)).length, 2); // hiding adds no version
  await remove('reading_versions', `owner_id=eq.${u.id}`);
});
