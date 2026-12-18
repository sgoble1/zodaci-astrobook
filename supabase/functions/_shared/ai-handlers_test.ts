// Handler tests for every AI-calling function: real function code and the draft's own database, with AI providers
// replaced by a counting mock. Nothing here can reach a paid provider, an email service, a printer or a payment system.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { cleanup, insert, LOCAL, makeUser, objectExists, patch, putObject, remove, removeObject, rows, setChart, storedFiles } from './testing/local.ts';
import { post, postJson, provider } from './testing/harness.ts';
import { passage, fixtureSources } from './testing/sources.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); fixtureSources(); try { await fn(); } finally { await cleanup(); } } });
const count = async (table: string, q: string) => ((await rows(table, `${q}&select=id`)).body as unknown[]).length;
const spend = (id: string, n: number, feature = 'oracle') => insert('ai_usage', Array.from({ length: n }, () => ({ user_id: id, feature })));
const admissions = async (id: string, cols = 'feature,mode,status,provider_state') => (await rows('ai_admissions', `user_id=eq.${id}&select=${cols}&order=created_at`)).body as any[];
const settle = async (fn: () => Promise<boolean>) => { for (let i = 0; i < 60; i++) { if (await fn()) return; await new Promise(r => setTimeout(r, 50)); } throw new Error('did not settle in time'); };
// A passage of the fictional first chapter; null = a passage that names no source at all.
const P = (href: string | null = '/masterbook/mb-01') => passage(href);
const openApril = (u: { email: string }) => insert('edition_shares', { edition: 'april', scope: 'edition', recipient_email: u.email });
const read = async (res: Response) => { try { return await res.text(); } catch { return '!interrupted'; } };

// ---------- C03 / C06: ask-sources ----------
t('C03 ask-sources: Free, paid and founder members are answered from their own chart, uncharged but recorded and capped', async () => {
  const free = await makeUser(); const paid = await makeUser({ plan: 'full' }); const founder = await makeUser();
  await insert('edition_access', { email: founder.email, edition: 'zac' });
  for (const u of [free, paid, founder]) {
    const res = await post('ask-sources', u.token, { question: 'What does my Moon ask of me?' });
    assertEquals(res.status, 200); assert((await read(res)).includes('Scorpio'));
    await settle(async () => (await admissions(u.id))[0]?.status === 'settled');
    assertEquals(await admissions(u.id), [{ feature: 'ask-sources', mode: 'included', status: 'settled', provider_state: 'completed' }]);
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0); // included use stays uncharged
  }
  assertEquals(provider.count('/responses'), 3);
  assert(!provider.calls.some(c => c.body.includes('1990') || c.body.includes('Geneva'))); // no founder context for chart answers
});
t('C03 ask-sources: a member with no credits left is still answered (included), but the daily limit stops provider calls', async () => {
  const u = await makeUser({ plan: 'full' }); await spend(u.id, 60);
  assertEquals((await post('ask-sources', u.token, { question: 'Tell me about my Sun.' })).status, 200);
  await insert('ai_budgets', { feature: 'ask-sources', user_daily_cap: 1, unlimited_daily_cap: 1, global_daily_cap: 1000 });
  try {
    const out = await Promise.all([0, 1, 2].map(() => postJson('ask-sources', u.token, { question: 'And my Moon?' })));
    assertEquals(out.map(o => o.status), [429, 429, 429]);
    assertEquals(provider.count('/responses'), 1);
  } finally { await remove('ai_budgets', 'feature=eq.ask-sources'); }
});
t('C03 ask-sources: signed-out, empty, malformed and chart-less requests make no provider call', async () => {
  const u = await makeUser({ chart: false });
  assertEquals((await postJson('ask-sources', null, { question: 'Hello?' })).status, 401);
  assertEquals((await postJson('ask-sources', u.token, { question: '' })).status, 400);
  assertEquals((await postJson('ask-sources', u.token, { question: 'x'.repeat(4001) })).status, 400);
  assertEquals((await postJson('ask-sources', u.token, { question: 'Hello?', passages: [{ n: 1 }] })).status, 400);
  assertEquals((await postJson('ask-sources', u.token, 'nonsense')).status, 400);
  assertEquals((await postJson('ask-sources', u.token, { question: 'Hello?' })).status, 400);
  assertEquals(provider.count(), 0);
  assertEquals(await count('ai_admissions', `user_id=eq.${u.id}`), 0);
});
t('C06 ask-sources: source passages from a reader without access are refused before any provider call — no founder details leak', async () => {
  const stranger = await makeUser({ plan: 'creator' });
  for (const passages of [P(null), P('/masterbook/mb-01'), P('/sources/read/doc1#u0'), P('/masterbook/u/11111111-1111-4111-8111-111111111111')]) {
    const r = await postJson('ask-sources', stranger.token, { question: 'Summarise this.', passages });
    assertEquals([r.status, r.body.error], [403, "You don't have access to those sources."]);
  }
  assertEquals(provider.count(), 0);
});
t('C06 ask-sources: whole-edition access gets founder context; a shared chapter gets only that chapter and no founder details', async () => {
  const owner = await makeUser(); await openApril(owner);
  assertEquals((await post('ask-sources', owner.token, { question: 'Summarise this.', passages: P() })).status, 200);
  assert(provider.calls[0].body.includes('1990') && provider.calls[0].body.includes('CHART TRUTH'));
  const guest = await makeUser();
  await insert('edition_shares', { edition: 'april', scope: 'chapter', area: 'masterbook', chapter_id: 'mb-01', chapter_title: 'Opening', recipient_email: guest.email });
  assertEquals((await post('ask-sources', guest.token, { question: 'Summarise this.', passages: P('/masterbook/mb-01') })).status, 200);
  assert(!provider.calls[1].body.includes('1990') && !provider.calls[1].body.includes('Geneva'));
  assertEquals((await postJson('ask-sources', guest.token, { question: 'Summarise this.', passages: P('/masterbook/mb-02') })).status, 403);
  assertEquals(provider.count(), 2);
  const zacOwner = await makeUser(); await insert('edition_access', { email: zacOwner.email, edition: 'zac' });
  assertEquals((await postJson('ask-sources', zacOwner.token, { question: 'Summarise this.', passages: P() })).status, 403); // another founder's edition opens nothing here
  const adminUser = await makeUser({ admin: true });
  assertEquals((await postJson('ask-sources', adminUser.token, { question: 'Summarise this.', passages: P() })).status, 403); // admin alone opens no edition
  assertEquals(provider.count(), 2);
});
t('C04 ask-sources: provider failure and a cut-off answer are recorded as provider spend and never as a delivered result', async () => {
  const u = await makeUser();
  provider.mode = 'error500';
  assertEquals((await postJson('ask-sources', u.token, { question: 'Tell me about my Sun.' })).status, 500);
  provider.mode = 'truncate';
  const res = await post('ask-sources', u.token, { question: 'Tell me about my Sun.' });
  assert((await read(res)).endsWith('!interrupted'));
  await settle(async () => (await admissions(u.id)).every(a => a.status === 'released'));
  assertEquals((await admissions(u.id, 'status,provider_state')), [{ status: 'released', provider_state: 'failed' }, { status: 'released', provider_state: 'interrupted' }]);
});

// ---------- C06 / C08: make-podcast ----------
const episode = (extra: Record<string, unknown> = {}) => ({ topic: 'Emotional rhythm', duration: 'short', passages: P(), ...extra });
t('C06 make-podcast: client-chosen passages are refused without access; Free members and empty requests never reach a provider', async () => {
  const paid = await makeUser({ plan: 'creator' }); const free = await makeUser();
  assertEquals((await postJson('make-podcast', null, episode())).status, 401);
  assertEquals((await postJson('make-podcast', free.token, episode())).status, 403);
  assertEquals((await postJson('make-podcast', paid.token, { topic: '' })).status, 400);
  assertEquals((await postJson('make-podcast', paid.token, episode({ passages: [] }))).status, 400);
  assertEquals((await postJson('make-podcast', paid.token, episode())).status, 403);
  assertEquals(provider.count(), 0);
  assertEquals(await count('ai_admissions', `user_id=eq.${paid.id}`), 0);
});
t('C02 make-podcast: an edition owner out of credits is refused; with credits the episode is charged once and a retry replays it', async () => {
  const u = await makeUser({ plan: 'full' }); await openApril(u);
  await spend(u.id, 56);
  assertEquals((await postJson('make-podcast', u.token, episode())).status, 402);
  assertEquals(provider.count(), 0);
  await remove('ai_usage', `user_id=eq.${u.id}`);
  const key = { 'Idempotency-Key': 'podcast-0001-abc' };
  const ok = await postJson('make-podcast', u.token, episode(), key);
  assertEquals(ok.status, 200);
  const again = await postJson('make-podcast', u.token, episode(), key);
  assertEquals([again.status, again.body.id, again.body.replay], [200, ok.body.id, true]);
  assertEquals([provider.count('/responses'), provider.count('/audio/speech')], [1, 1]);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.creator-podcast`), 1);
  assert(!provider.calls[0].body.includes('1990')); // the episode speaks from the listener's chart, not founder birth details
});
t('C08 make-podcast: revoked source access, a changed chart or a cancelled plan during production stops the save and the charge', async () => {
  const cases: [string, (u: { id: string; email: string }) => Promise<unknown>][] = [
    ['access', u => remove('edition_shares', `recipient_email=eq.${encodeURIComponent(u.email)}`)],
    ['chart', u => setChart(u.id, new Date(Date.now() + 5000).toISOString())],
  ];
  for (const [what, change] of cases) {
    provider.reset();
    const u = await makeUser({ plan: 'full' }); await openApril(u);
    let n = 0; provider.beforeProvider = async () => { if (n++ === 0) await change(u); };
    const r = await postJson('make-podcast', u.token, episode({ topic: `Rhythm ${what}` }));
    assertEquals(r.status, 409, what);
    assertEquals(provider.count('/audio/speech'), 0, what);
    assertEquals(await count('library_items', `owner_id=eq.${u.id}`), 0, what);
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0, what);
    assertEquals((await storedFiles(u.id, 'podcast')).length, 0, what);
  }
  provider.reset();
  const v = await makeUser({ plan: 'full' }); await openApril(v);
  let m = 0; provider.beforeProvider = async () => { if (m++ === 0) await remove('plan_grants', `user_id=eq.${v.id}`); };
  assertEquals((await postJson('make-podcast', v.token, episode({ topic: 'Rhythm plan' }))).status, 409);
  assertEquals(await count('ai_usage', `user_id=eq.${v.id}`), 0);
});
t('C05 make-podcast: a failed cover upload or failed listing leaves no audio file, no episode and no charge', async () => {
  const u = await makeUser({ plan: 'full' }); await openApril(u);
  provider.failBackend = (url, m) => m === 'POST' && url.includes('/storage/v1/object/') && url.includes('cover.svg');
  assertEquals((await postJson('make-podcast', u.token, episode({ topic: 'One' }))).status, 500);
  provider.failBackend = (url, m) => m === 'POST' && url.includes('/rest/v1/library_items');
  assertEquals((await postJson('make-podcast', u.token, episode({ topic: 'Two' }))).status, 500);
  provider.failBackend = (url) => url.includes('/rpc/settle_ai_request');
  assertEquals((await postJson('make-podcast', u.token, episode({ topic: 'Three' }))).status, 500);
  provider.failBackend = null;
  assertEquals((await storedFiles(u.id, 'podcast')).length, 0);
  assertEquals(await count('library_items', `owner_id=eq.${u.id}`), 0);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0);
});

// ---------- C02 / C05: chart-portrait and photo-character ----------
const photoForm = (consent = 'yes') => { const f = new FormData(); f.append('image', new File([new Uint8Array([137, 80, 78, 71])], 'me.png', { type: 'image/png' })); f.append('consent', consent); return f; };
const formJson = async (name: string, token: string | null, form: FormData) => { const res = await post(name, token, form); const text = await res.text(); let b: any; try { b = JSON.parse(text); } catch { b = text; } return { status: res.status, body: b }; };
for (const [fn, feature, body] of [['chart-portrait', 'chart-portrait', () => ({})], ['photo-character', 'photo-character', () => photoForm()]] as const) {
  const call = (token: string | null) => fn === 'photo-character' ? formJson(fn, token, body() as FormData) : postJson(fn, token, body());
  t(`C02 ${fn}: 3 credits are needed; with 5 left, five requests at once produce exactly one image and one charge`, async () => {
    const u = await makeUser({ plan: 'full' }); await spend(u.id, 55);
    const out = await Promise.all([0, 1, 2, 3, 4].map(() => call(u.token)));
    assertEquals(out.map(o => o.status).sort(), [200, 402, 402, 402, 402]);
    assertEquals(provider.count('/images/'), 1);
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.${feature}`), 1);
    assertEquals(await count('library_items', `owner_id=eq.${u.id}`), 1);
    assertEquals((await storedFiles(u.id, 'creation')).length, 1);
  });
  t(`C05 ${fn}: signed-out, Free, provider failure, empty output, failed storage, failed listing and failed charge all leave nothing saved and nothing charged; a retry then works`, async () => {
    assertEquals((await call(null)).status, 401);
    const free = await makeUser(); assertEquals((await call(free.token)).status, 403);
    assertEquals(provider.count(), 0);
    const u = await makeUser({ plan: 'full' });
    provider.mode = 'error500'; assertEquals((await call(u.token)).status, 502);
    provider.mode = 'empty'; assertEquals((await call(u.token)).status, 502);
    provider.mode = 'ok';
    provider.failBackend = (url, m) => m === 'POST' && url.includes('/storage/v1/object/'); assertEquals((await call(u.token)).status, 500);
    provider.failBackend = (url, m) => m === 'POST' && url.includes('/rest/v1/library_items'); assertEquals((await call(u.token)).status, 500);
    provider.failBackend = (url) => url.includes('/rpc/settle_ai_request'); assertEquals((await call(u.token)).status, 500);
    provider.failBackend = null;
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 0);
    assertEquals(await count('library_items', `owner_id=eq.${u.id}`), 0);
    assertEquals((await storedFiles(u.id, 'creation')).length, 0);
    const ok = await call(u.token);
    assertEquals(ok.status, 200);
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 1);
    const adm = (await admissions(u.id, 'status,artifact_ref')).filter(a => a.status === 'settled');
    assertEquals(adm, [{ status: 'settled', artifact_ref: ok.body.id }]);
  });
}
t('photo-character: a photo without consent, or of the wrong type, is refused before any hold or provider call', async () => {
  const u = await makeUser({ plan: 'full' });
  assertEquals((await formJson('photo-character', u.token, photoForm('no'))).status, 400);
  const bad = new FormData(); bad.append('image', new File(['x'], 'a.txt', { type: 'text/plain' })); bad.append('consent', 'yes');
  assertEquals((await formJson('photo-character', u.token, bad)).status, 400);
  assertEquals([provider.count(), await count('ai_admissions', `user_id=eq.${u.id}`)], [0, 0]);
});

// ---------- C04: book-cover and comic-art ----------
t('C04 book-cover: charged only when the whole image stream arrives; a cut-off or abandoned stream is provider spend without a charge', async () => {
  const u = await makeUser({ plan: 'full' }); const body = { style: 'Modern orbit' };
  const done = await post('book-cover', u.token, body);
  assert((await read(done)).includes('image_generation.completed'));
  await settle(async () => (await count('ai_usage', `user_id=eq.${u.id}`)) === 1);
  provider.mode = 'truncate';
  await read(await post('book-cover', u.token, body));
  provider.mode = 'ok';
  const abandoned = await post('book-cover', u.token, body); await abandoned.body!.cancel();
  await settle(async () => (await admissions(u.id)).filter(a => a.status !== 'reserved').length === 3);
  assertEquals((await admissions(u.id, 'status,provider_state')), [{ status: 'settled', provider_state: 'completed' }, { status: 'released', provider_state: 'interrupted' }, { status: 'released', provider_state: 'interrupted' }]);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.book-cover-request`), 1);
});
t('C02 book-cover: Free, exhausted and over-the-daily-limit requests make no provider call; nine previews a day hold under simultaneous clicks', async () => {
  const free = await makeUser(); assertEquals((await postJson('book-cover', free.token, { style: 'Modern orbit' })).status, 403);
  assertEquals((await postJson('book-cover', free.token, { style: 'Nope' })).status, 400);
  const broke = await makeUser({ plan: 'full' }); await spend(broke.id, 58);
  assertEquals((await postJson('book-cover', broke.token, { style: 'Modern orbit' })).status, 402);
  assertEquals(provider.count(), 0);
  const u = await makeUser({ plan: 'creator' });
  const out = await Promise.all(Array.from({ length: 12 }, () => post('book-cover', u.token, { style: 'Botanical sky', stream: false })));
  await Promise.all(out.map(read));
  assertEquals(out.map(o => o.status).sort(), [200, 200, 200, 200, 200, 200, 200, 200, 200, 429, 429, 429]);
  assertEquals(provider.count('/images/'), 9);
  provider.mode = 'error402';
  const v = await makeUser({ plan: 'full' });
  assertEquals((await postJson('book-cover', v.token, { style: 'Modern orbit' })).status, 402);
  assertEquals(await count('ai_usage', `user_id=eq.${v.id}`), 0);
  await remove('ai_access_pauses', 'scope=eq.workspace'); // the simulated provider 402 pauses the workspace; undo for later tests
});
t('C26 comic-art: only a real admin role reaches artwork; members, Free accounts and signed-out callers make no provider call', async () => {
  const body = { action: 'generate', issueId: crypto.randomUUID(), page: 1, panel: 0, prompt: 'A quiet observatory at dusk with brass instruments.', width: 1024, height: 1024 };
  const paid = await makeUser({ plan: 'creator' }); const founder = await makeUser(); await insert('edition_access', { email: founder.email, edition: 'zac' });
  assertEquals((await postJson('comic-art', null, body)).status, 401);
  assertEquals((await postJson('comic-art', paid.token, body)).status, 403);
  assertEquals((await postJson('comic-art', founder.token, body)).status, 403);
  const adminUser = await makeUser({ admin: true });
  assertEquals((await postJson('comic-art', adminUser.token, body)).status, 404); // unknown issue: refused before any hold
  assertEquals((await postJson('comic-art', adminUser.token, { ...body, width: 100 })).status, 400);
  assertEquals([provider.count(), await count('ai_admissions', `user_id=eq.${adminUser.id}`)], [0, 0]);
});

// ---------- remaining metered paths ----------
t('dream-reading: charged once against the saved reading; a repeat replays it; a failed charge restores the earlier reading', async () => {
  const u = await makeUser({ plan: 'full' });
  const d = (await insert('dream_entries', { user_id: u.id, body: 'I walked through a flooded library.', ai_reading: 'EARLIER READING' })).body[0];
  provider.failBackend = (url) => url.includes('/rpc/settle_ai_request');
  assertEquals((await postJson('dream-reading', u.token, { id: d.id })).status, 500);
  assertEquals((await rows('dream_entries', `id=eq.${d.id}&select=ai_reading`)).body[0].ai_reading, 'EARLIER READING');
  provider.failBackend = null; await remove('ai_admissions', `user_id=eq.${u.id}`);
  const ok = await postJson('dream-reading', u.token, { id: d.id });
  assertEquals(ok.status, 200);
  const again = await postJson('dream-reading', u.token, { id: d.id });
  assertEquals([again.status, again.body.replay, again.body.reading], [200, true, ok.body.reading]);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.dream`), 1);
  const other = await makeUser({ plan: 'full' });
  assertEquals((await postJson('dream-reading', other.token, { id: d.id })).status, 404); // another member's dream
  const broke = await makeUser({ plan: 'full' }); await spend(broke.id, 60);
  const bd = (await insert('dream_entries', { user_id: broke.id, body: 'A staircase.' })).body[0];
  assertEquals((await postJson('dream-reading', broke.token, { id: bd.id })).status, 402);
  assertEquals(provider.count('/responses'), 2);
});
for (const [fn, feature, body, field] of [
  ['generate-page', 'custom-page', { title: 'My working rhythm' }, 'content'],
  ['workbook-feedback', 'workbook-feedback', { tool: 'prompt', answer: 'I notice I rush decisions.' }, 'feedback'],
] as const) {
  t(`${fn}: text is handed over only with its charge; exhausted, Free-of-credit and failed requests are not charged`, async () => {
    const u = await makeUser({ plan: 'full' });
    const ok = await postJson(fn, u.token, body);
    assertEquals([ok.status, typeof ok.body[field]], [200, 'string']);
    provider.mode = 'empty'; assertEquals((await postJson(fn, u.token, body)).status, 502);
    provider.mode = 'error500'; assert((await postJson(fn, u.token, body)).status >= 500);
    provider.mode = 'ok'; provider.failBackend = (url) => url.includes('/rpc/settle_ai_request');
    const held = await postJson(fn, u.token, body);
    assertEquals([held.status, held.body[field]], [500, undefined]);
    provider.failBackend = null;
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.${feature}`), 1);
    await spend(u.id, 59); const before = provider.count();
    assertEquals((await postJson(fn, u.token, body)).status, 402);
    assertEquals(provider.count(), before);
    assertEquals((await postJson(fn, null, body)).status, 401);
  });
}
for (const [fn, feature, body] of [
  ['observatory-consult', 'observatory', { question: 'What is today asking of me?' }],
  ['context-extract', 'context-extract', { mime: 'image/png', name: 'note.png', data: 'iVBORw0KGgo=' }],
] as const) {
  t(`${fn}: a finished answer is charged once; Free, exhausted, failed and cut-off requests are not charged`, async () => {
    const free = await makeUser(); assertEquals((await postJson(fn, free.token, body)).status, 403);
    const broke = await makeUser({ plan: 'full' }); await spend(broke.id, 60);
    assertEquals((await postJson(fn, broke.token, body)).status, 402);
    assertEquals(provider.count(), 0);
    const u = await makeUser({ plan: 'full' });
    assert((await read(await post(fn, u.token, body))).length > 10);
    await settle(async () => (await count('ai_usage', `user_id=eq.${u.id}&feature=eq.${feature}`)) === 1);
    provider.mode = 'truncate'; assert((await read(await post(fn, u.token, body))).endsWith('!interrupted'));
    provider.mode = 'error500'; assert((await postJson(fn, u.token, body)).status >= 500);
    await settle(async () => (await admissions(u.id)).every(a => a.status !== 'reserved'));
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}`), 1);
    assertEquals((await admissions(u.id, 'status,provider_state')), [{ status: 'settled', provider_state: 'completed' }, { status: 'released', provider_state: 'interrupted' }, { status: 'released', provider_state: 'failed' }]);
  });
}
for (const [fn, feature, sessions] of [['therapy-chat', 'oracle', 'therapy_sessions'], ['social-counselor', 'social-counselor', 'social_sessions']] as const) {
  t(`${fn}: only a valid turn in the caller's own session holds a credit; a finished reply is charged once; exhausted members make no provider call`, async () => {
    const u = await makeUser({ plan: 'full' });
    const s = (await insert(sessions, { owner_id: u.id })).body[0];
    const turn = (text: string, sessionId = s.id) => ({ sessionId, messages: [{ id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text }] }] });
    assertEquals((await postJson(fn, u.token, { sessionId: s.id, messages: [] })).status, 400);
    assertEquals((await postJson(fn, u.token, turn('hello', crypto.randomUUID()))).status, 404);
    const other = await makeUser({ plan: 'full' });
    assertEquals((await postJson(fn, other.token, turn('hello'))).status, 404); // not their session
    assertEquals([provider.count(), await count('ai_admissions', `user_id=eq.${u.id}`), await count('ai_usage', `user_id=eq.${u.id}`)], [0, 0, 0]);
    const res = await post(fn, u.token, turn('What should I notice today?'));
    assertEquals(res.status, 200); await read(res);
    await settle(async () => (await count('ai_usage', `user_id=eq.${u.id}&feature=eq.${feature}`)) === 1);
    await spend(u.id, 59, 'dream'); const before = provider.count();
    assertEquals((await postJson(fn, u.token, turn('And tomorrow?'))).status, 402);
    assertEquals(provider.count(), before);
    assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.${feature}`), 1);
  });
}
t('C26 topic-readings: each job is admitted against the daily budget, recorded as included use and settled when the reading is saved', async () => {
  provider.text = 'This reading describes a steady way of meeting the day. '.repeat(12);
  const u = await makeUser({ plan: 'full' });
  const r = await postJson('topic-readings', u.token, { slug: 'big-three' });
  assertEquals(r.status, 202);
  await settle(async () => (await admissions(u.id))[0]?.status === 'settled');
  assertEquals(await admissions(u.id), [{ feature: 'topic-reading', mode: 'included', status: 'settled', provider_state: 'completed' }]);
  assertEquals(await count('generated_pages', `owner_id=eq.${u.id}&status=eq.ready`), 1);
  const before = provider.count();
  await insert('ai_budgets', { feature: 'x-probe', user_daily_cap: 0, unlimited_daily_cap: 0, global_daily_cap: 0 }); await remove('ai_budgets', 'feature=eq.x-probe');
  await patch('ai_budgets', 'feature=eq.topic-reading', { enabled: false });
  try {
    const v = await makeUser({ plan: 'full' });
    assertEquals((await postJson('topic-readings', v.token, { slug: 'big-three' })).status, 503);
    assertEquals(provider.count(), before);
    assertEquals(await count('generated_pages', `owner_id=eq.${v.id}`), 0);
  } finally { await patch('ai_budgets', 'feature=eq.topic-reading', { enabled: true }); }
  assertEquals((await postJson('topic-readings', null, { slug: 'big-three' })).status, 401);
});
t('C26 edition-correct: only the edition owner or developer reaches the provider; each call is budgeted and recorded, never charged', async () => {
  const had = await objectExists('private-content', 'shane/edition.json');
  if (!had) assertEquals(await putObject('private-content', 'shane/edition.json', JSON.stringify({ 'sm-01.md': 'Opening.\n\nYour Sun in Leo sits in the 2nd house and colours everything.\n\nClosing.' })), 200);
  try {
    const body = { action: 'patch', id: 'sm-01.md', dryRun: true };
    const paid = await makeUser({ plan: 'creator' }); const zac = await makeUser(); await insert('edition_access', { email: zac.email, edition: 'zac' });
    assertEquals((await postJson('edition-correct', null, body)).status, 403);
    assertEquals((await postJson('edition-correct', paid.token, body)).status, 403);
    assertEquals((await postJson('edition-correct', zac.token, body)).status, 403);   // another founder's edition
    assertEquals(provider.count(), 0);
    const owner = await makeUser();
    const seeded = ((await rows('official_editions', 'edition=eq.shane&select=edition')).body as unknown[]).length === 0;
    if (seeded) await insert('official_editions', { edition: 'shane', display_name: 'Fixture owner', owner_emails: [owner.email] });
    try {
    if (!had && seeded) {
      provider.text = 'NONE';
      const r = await postJson('edition-correct', owner.token, body);
      assertEquals([r.status, r.body.applied], [200, 0]);
      assertEquals(await admissions(owner.id), [{ feature: 'edition-correct', mode: 'included', status: 'settled', provider_state: 'completed' }]);
      assertEquals(await count('ai_usage', `user_id=eq.${owner.id}`), 0);
      await patch('ai_budgets', 'feature=eq.edition-correct', { enabled: false });
      try { assertEquals((await postJson('edition-correct', owner.token, body)).status, 503); assertEquals(provider.count(), 1); }
      finally { await patch('ai_budgets', 'feature=eq.edition-correct', { enabled: true }); }
    }
    } finally { if (seeded) await remove('official_editions', 'edition=eq.shane'); }
  } finally { if (!had) await removeObject('private-content', 'shane/edition.json'); }
});
