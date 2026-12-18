/* eslint-disable @typescript-eslint/no-explicit-any */
// Closes the tests left open in the C01–C26 audit: a finished comic-art stream, topic-reading failure and stop paths,
// and the edition-correct full-rewrite path. Draft backend, fictional fixtures and mocked providers only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { cleanup, getObject, insert, LOCAL, makeUser, objectExists, patch, putObject, remove, removeObject, rows } from './testing/local.ts';
import { post, postJson, provider } from './testing/harness.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); try { await fn(); } finally { await cleanup(); } } });
const count = async (table: string, q: string) => ((await rows(table, `${q}&select=id`)).body as unknown[]).length;
const admissions = async (id: string, cols = 'status,provider_state') => (await rows('ai_admissions', `user_id=eq.${id}&select=${cols}&order=created_at`)).body as any[];
const until = async (fn: () => Promise<boolean>, ms = 20000) => { for (let i = 0; i < ms / 100; i++) { if (await fn()) return; await new Promise(r => setTimeout(r, 100)); } throw new Error('did not settle in time'); };
const read = async (res: Response) => { try { return await res.text(); } catch { return '!interrupted'; } };

// ---------- C04: comic-art ----------
t('C04 comic-art: a finished panel (streamed or plain) is settled once against that panel; cut-off, abandoned and failed requests are provider spend only', async () => {
  const adminUser = await makeUser({ admin: true }); const reader = await makeUser({ plan: 'full' });
  const sub = (await insert('comic_subscriptions', { user_id: reader.id, plan: 'single', status: 'active', environment: 'sandbox' })).body[0];
  try {
    const issue = (await insert('comic_issues', { user_id: reader.id, subscription_id: sub.id, issue_month: '2026-01-01', title: 'Fixture issue', script: { pages: [{ n: 1, panels: [{}, {}] }] } })).body[0];
    const body = (panel: number, extra: Record<string, unknown> = {}) => ({ action: 'generate', issueId: issue.id, page: 1, panel, prompt: 'A quiet observatory at dusk with brass instruments.', width: 1024, height: 1024, ...extra });
    assertEquals((await postJson('comic-art', adminUser.token, body(2))).status, 404);          // panel not in the script
    assertEquals((await postJson('comic-art', reader.token, body(0))).status, 403);            // the issue's own reader cannot start artwork
    assertEquals(provider.count(), 0);
    const done = await post('comic-art', adminUser.token, body(0));
    assertEquals(done.status, 200); assert((await read(done)).includes('image_generation.completed'));
    await until(async () => (await admissions(adminUser.id)).length === 1 && (await admissions(adminUser.id))[0].status === 'settled');
    const plainRes = await post('comic-art', adminUser.token, body(1, { stream: false }));
    assert((await read(plainRes)).includes('b64_json'));
    await until(async () => (await admissions(adminUser.id)).filter(a => a.status === 'settled').length === 2);
    provider.mode = 'truncate';
    await read(await post('comic-art', adminUser.token, body(0)));
    provider.mode = 'ok';
    const abandoned = await post('comic-art', adminUser.token, body(0)); await abandoned.body!.cancel();
    provider.mode = 'error500';
    assertEquals((await postJson('comic-art', adminUser.token, body(0))).status, 500);
    await until(async () => (await admissions(adminUser.id)).filter(a => a.status !== 'reserved').length === 5);
    assertEquals(await admissions(adminUser.id, 'feature,status,provider_state,artifact_ref'), [
      { feature: 'comic-art', status: 'settled', provider_state: 'completed', artifact_ref: `${issue.id}:1:0` },
      { feature: 'comic-art', status: 'settled', provider_state: 'completed', artifact_ref: `${issue.id}:1:1` },
      { feature: 'comic-art', status: 'released', provider_state: 'interrupted', artifact_ref: null },
      { feature: 'comic-art', status: 'released', provider_state: 'interrupted', artifact_ref: null },
      { feature: 'comic-art', status: 'released', provider_state: 'failed', artifact_ref: null },
    ]);
    assertEquals(provider.count('/images/'), 5);
    assertEquals(await count('ai_usage', `user_id=eq.${adminUser.id}&feature=eq.comic-art`), 2); // one usage row per finished panel
    assertEquals(await count('ai_usage', `user_id=eq.${reader.id}`), 0);                          // never billed to the reader
  } finally { await remove('comic_subscriptions', `id=eq.${sub.id}`); }
});

// ---------- C26: topic-readings failure and stop paths ----------
const PRIOR = 'An earlier saved reading that must survive a failed rewrite. '.repeat(8);
const page = async (id: string) => (await rows('generated_pages', `owner_id=eq.${id}&page_key=eq.topic-big-three&select=status,content`)).body[0] as { status: string; content: string } | undefined;
t('C26 topic-readings: a failed, too-short or stopped rewrite keeps the earlier reading, releases the hold and records provider use without a saved result', async () => {
  // Last column: what happens to the earlier reading. A provider or quality failure leaves it exactly as it was; when the
  // member stops writing or changes their birth details, the database keeps its text but no longer shows it as ready.
  const cases: [string, () => void, (id: string) => Promise<unknown> | void, string[], string][] = [
    ['provider failure', () => { provider.mode = 'error500'; }, () => {}, ['failed'], 'ready'],
    ['too short', () => { provider.text = 'Too short to be a reading.'; }, () => {}, ['failed'], 'ready'],
    ['writing stopped by the member', () => { provider.text = 'This reading describes a steady way of meeting the day. '.repeat(12); }, id => patch('profiles', `id=eq.${id}`, { generation_cancelled: true }), ['failed', 'interrupted'], 'failed'],
    ['birth details changed', () => { provider.text = 'This reading describes a steady way of meeting the day. '.repeat(12); }, id => patch('profiles', `id=eq.${id}`, { onboarded_at: new Date(Date.now() + 60_000).toISOString() }), ['failed', 'interrupted'], 'failed'],
  ];
  for (const [what, setup, during, states, kept] of cases) {
    provider.reset(); setup();
    const u = await makeUser({ plan: 'full' });
    await insert('generated_pages', { owner_id: u.id, page_key: 'topic-big-three', section: 'Topic Reading', title: 'Your Big Three', content: PRIOR, status: 'ready' });
    let fired = false; provider.beforeProvider = async () => { if (!fired) { fired = true; await during(u.id); } };
    const r = await postJson('topic-readings', u.token, { slug: 'big-three', regenerate: true });
    assertEquals(r.status, 202, what);
    await until(async () => (await admissions(u.id)).length === 1 && (await admissions(u.id))[0].status !== 'reserved' && (await page(u.id))?.status !== 'writing');
    const adm = await admissions(u.id, 'feature,mode,status,provider_state,artifact_ref');
    assertEquals([adm.length, adm[0].feature, adm[0].mode, adm[0].status, adm[0].artifact_ref], [1, 'topic-reading', 'included', 'released', null], what);
    assert(states.includes(adm[0].provider_state), `${what}: ${adm[0].provider_state}`);
    assertEquals(await page(u.id), { status: kept, content: PRIOR }, what);
    // KNOWN ISSUE (audit, finding F1): claiming a reading job writes one 'topic-reading' usage row up front and a failed
    // job does not take it back, so the failed attempt still counts as one credit and one of the day's readings.
    // This pins today's behaviour so a fix has to change it on purpose; nothing else may be recorded.
    assertEquals((await rows('ai_usage', `user_id=eq.${u.id}&select=feature`)).body, [{ feature: 'topic-reading' }], what);
    assert(provider.count() >= 1, what);
  }
});
t('C26 topic-readings: a first reading that fails is marked failed (never shown as ready), and the retry writes it', async () => {
  provider.mode = 'error500';
  const u = await makeUser({ plan: 'full' });
  assertEquals((await postJson('topic-readings', u.token, { slug: 'big-three' })).status, 202);
  await until(async () => (await admissions(u.id))[0]?.status === 'released' && (await page(u.id))?.status === 'failed');
  assertEquals(await count('generated_pages', `owner_id=eq.${u.id}&status=eq.ready`), 0);
  provider.mode = 'ok'; provider.text = 'This reading describes a steady way of meeting the day. '.repeat(12);
  const again = await postJson('topic-readings', u.token, { slug: 'big-three', regenerate: true });
  assertEquals(again.status, 202);
  await until(async () => (await page(u.id))?.status === 'ready');
  await until(async () => (await admissions(u.id)).some(a => a.status === 'settled'));
  assertEquals((await admissions(u.id)).map(a => a.status), ['released', 'settled']);
});

// ---------- C26: edition-correct full rewrite ----------
const CHAPTER = 'Opening.\n\nYour Sun in Leo sits in the 2nd house and colours everything.\n\nClosing.';
const REWRITE = 'Opening.\n\nYour Sun in Aries sits in the 9th house and colours everything.\n\nClosing.';
// Runs only against a fixture edition this test creates; when an edition already exists it is reported as ignored, never as passed.
const editionFree = LOCAL && !(await objectExists('private-content', 'shane/edition.json')) && ((await rows('official_editions', 'edition=eq.shane&select=edition')).body as unknown[]).length === 0;
Deno.test({ name: 'C26 edition-correct rewrite: a dry run saves nothing; an incomplete or failed rewrite keeps the original; a real save backs the original up first', ignore: !editionFree, sanitizeOps: false, sanitizeResources: false, fn: async () => {
  provider.reset();
  assertEquals(await putObject('private-content', 'shane/edition.json', JSON.stringify({ 'sm-01.md': CHAPTER, 'sm-02.md': 'Untouched chapter.' })), 200);
  const owner = await makeUser(); const outsider = await makeUser({ plan: 'full' }); const adminUser = await makeUser({ admin: true });
  await insert('official_editions', { edition: 'shane', display_name: 'Fixture owner', owner_emails: [owner.email] });
  const stored = async () => JSON.parse((await getObject('private-content', 'shane/edition.json'))!);
  try {
    const body = { id: 'sm-01.md' };
    for (const u of [outsider, adminUser]) assertEquals((await postJson('edition-correct', u.token, body)).status, 403); // a plan or the admin role is not ownership
    assertEquals((await postJson('edition-correct', owner.token, { id: 'index.json' })).status, 404);
    assertEquals((await postJson('edition-correct', owner.token, { id: 'sm-99.md' })).status, 404);
    assertEquals(provider.count(), 0);

    provider.text = REWRITE;
    const dry = await postJson('edition-correct', owner.token, { ...body, dryRun: true });
    assertEquals([dry.status, dry.body.text, dry.body.saved], [200, REWRITE, undefined]);
    assertEquals((await stored())['sm-01.md'], CHAPTER);
    assertEquals(await objectExists('private-content', 'shane/edition.original.json'), false);

    provider.text = 'Opening.';
    const short = await postJson('edition-correct', owner.token, body);
    assertEquals([short.status, short.body.error], [422, 'Rewrite looked incomplete; original kept.']);
    for (const mode of ['empty', 'error500'] as const) {
      provider.mode = mode;
      const failed = await postJson('edition-correct', owner.token, body);
      assert(failed.status >= 500 && failed.body.saved === undefined, mode);
      const patchFailed = await postJson('edition-correct', owner.token, { ...body, action: 'patch' });
      assert(patchFailed.status >= 500 && patchFailed.body.applied === undefined, mode);
    }
    assertEquals((await postJson('edition-correct', owner.token, { ...body, action: 'save', text: 'Opening.' })).status, 422);
    assertEquals(await stored(), { 'sm-01.md': CHAPTER, 'sm-02.md': 'Untouched chapter.' });
    assertEquals(await objectExists('private-content', 'shane/edition.original.json'), false);

    provider.mode = 'ok'; provider.text = REWRITE;
    const saved = await postJson('edition-correct', owner.token, body);
    assertEquals([saved.status, saved.body.saved, saved.body.before, saved.body.after], [200, true, CHAPTER.length, REWRITE.length]);
    assertEquals(await stored(), { 'sm-01.md': REWRITE, 'sm-02.md': 'Untouched chapter.' });
    assertEquals(JSON.parse((await getObject('private-content', 'shane/edition.original.json'))!)['sm-01.md'], CHAPTER); // one-time backup of the original

    const adm = await admissions(owner.id, 'feature,mode,status,provider_state,artifact_ref');
    assertEquals(adm.map(a => [a.feature, a.mode, a.status, a.provider_state]), [
      ['edition-correct', 'included', 'settled', 'completed'], ['edition-correct', 'included', 'settled', 'completed'],
      ...Array.from({ length: 4 }, () => ['edition-correct', 'included', 'released', 'failed']), ['edition-correct', 'included', 'settled', 'completed'],
    ]);
    assertEquals(adm[6].artifact_ref, 'sm-01.md:rewrite');
    assertEquals(await count('ai_usage', `user_id=eq.${owner.id}`), 0); // privileged correction is recorded, never charged

    await patch('ai_budgets', 'feature=eq.edition-correct', { enabled: false });
    try { const before = provider.count(); assertEquals((await postJson('edition-correct', owner.token, body)).status, 503); assertEquals(provider.count(), before); }
    finally { await patch('ai_budgets', 'feature=eq.edition-correct', { enabled: true }); }
  } finally {
    await remove('official_editions', 'edition=eq.shane');
    await removeObject('private-content', 'shane/edition.json'); await removeObject('private-content', 'shane/edition.original.json');
    await cleanup();
    assertEquals(await objectExists('private-content', 'shane/edition.json'), false); // the fixture never outlives the test
  }
} });
