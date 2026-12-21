/* eslint-disable @typescript-eslint/no-explicit-any */
// Purpose-specific consent for personal notes, chart ids on saved pieces, the owner's correction history and the admin
// daily-limit steps. Mocked providers and the draft's own disposable backend only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { ANON, cleanup, insert, LOCAL, makeUser, patch, realFetch, remove, rows, rpcAs, URL_ } from './testing/local.ts';
import { postJson, provider } from './testing/harness.ts';
import { allowsPurpose, PURPOSES, purposeFilter } from './context-consent.ts';
import { profileSnapshotId } from './chart-snapshot.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); try { await fn(); } finally { await cleanup(); } } });
const count = async (table: string, q: string) => ((await rows(table, `${q}&select=id`)).body as unknown[]).length;
const until = async (fn: () => Promise<boolean>, ms = 8000) => { for (let i = 0; i < ms / 50; i++) { if (await fn()) return; await new Promise(r => setTimeout(r, 50)); } throw new Error('did not settle in time'); };
const note = (owner: string, title: string, body: string, purposes: string[] | null, on = true) => insert('personal_context', { owner_id: owner, title, body, use_in_generation: on, purposes }).then(r => r.body[0]);
const asUser = async (token: string, path: string, init: RequestInit = {}) => {
  const res = await realFetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) } });
  const text = await res.text(); let body: any = null; try { body = JSON.parse(text); } catch { body = text; }
  return { status: res.status, body };
};

// ---------- pure rules ----------
Deno.test('a note is used only when it is switched on and allowed for that use; a note saved before purposes existed keeps every use', () => {
  assertEquals([...PURPOSES], ['readings', 'consult', 'audio', 'studio']);
  assertEquals(allowsPurpose({ use_in_generation: true, purposes: null }, 'audio'), true);
  assertEquals(allowsPurpose({ use_in_generation: true }, 'consult'), true);
  assertEquals(allowsPurpose({ use_in_generation: true, purposes: ['readings'] }, 'readings'), true);
  assertEquals(allowsPurpose({ use_in_generation: true, purposes: ['readings'] }, 'audio'), false);
  assertEquals(allowsPurpose({ use_in_generation: true, purposes: [] }, 'readings'), false);
  assertEquals(allowsPurpose({ use_in_generation: false, purposes: ['readings'] }, 'readings'), false);
  assertEquals(allowsPurpose({ use_in_generation: null, purposes: null }, 'readings'), false);
  assertEquals(allowsPurpose({ use_in_generation: true, purposes: 'readings' as any }, 'readings'), false);
  assertEquals(purposeFilter('studio'), 'purposes.is.null,purposes.cs.{studio}');
});

// ---------- handlers ----------
t('generate-page: only notes allowed for written readings reach the model; narrowing a note to another use while the page is written stops the save and the charge', async () => {
  const u = await makeUser({ plan: 'full' });
  const kept = await note(u.id, 'Work', 'I changed jobs last spring.', ['readings']);
  await note(u.id, 'Voice only', 'AUDIO-ONLY-NOTE', ['audio']);
  await note(u.id, 'Older', 'LEGACY-ALL-USES-NOTE', null);
  await note(u.id, 'None', 'NO-USE-NOTE', []);
  const ok = await postJson('generate-page', u.token, { title: 'My working rhythm' });
  assertEquals(ok.status, 200);
  const sent = provider.calls[0].body;
  assertEquals([sent.includes('changed jobs'), sent.includes('LEGACY-ALL-USES-NOTE'), sent.includes('AUDIO-ONLY-NOTE'), sent.includes('NO-USE-NOTE')], [true, true, false, false]);
  provider.beforeProvider = async () => { await patch('personal_context', `id=eq.${kept.id}`, { purposes: ['audio'] }); };
  const r = await postJson('generate-page', u.token, { title: 'My working rhythm, again' });
  assertEquals([r.status, r.body.content, /switched off/.test(r.body.error)], [409, undefined, true]);
  assertEquals(await count('ai_usage', `user_id=eq.${u.id}&feature=eq.custom-page`), 1);
});
t('creator-studio: a chapter uses Cosmic Studio notes, an episode uses audio notes, and neither sees the other', async () => {
  const u = await makeUser({ plan: 'creator' });
  await note(u.id, 'Work depth studio', 'STUDIO-NOTE about depth at work.', ['studio']);
  await note(u.id, 'Work depth audio', 'AUDIO-NOTE about depth at work.', ['audio']);
  const ch = await postJson('creator-studio', u.token, { kind: 'chapter', topic: 'Scorpio depth at work', environment: 'sandbox' });
  assertEquals(ch.status, 200);
  const first = provider.calls.map(c => c.body).join('\n');
  assertEquals([first.includes('STUDIO-NOTE'), first.includes('AUDIO-NOTE')], [true, false]);
  provider.reset();
  const ep = await postJson('creator-studio', u.token, { kind: 'podcast', topic: 'Scorpio depth at work', duration: 'short', environment: 'sandbox' });
  assertEquals(ep.status, 200);
  const second = provider.calls.map(c => c.body).join('\n');
  assertEquals([second.includes('STUDIO-NOTE'), second.includes('AUDIO-NOTE')], [false, true]);
  // The saved episode remembers the birth details it was made from.
  const profile = (await rows('profiles', `id=eq.${u.id}&select=birth_date,birth_time,lat,lon,tz,house_system`)).body[0];
  const saved = (await rows('library_items', `id=eq.${ep.body.id}&select=chart_snapshot`)).body[0];
  assert(profileSnapshotId(profile));
  assertEquals(saved.chart_snapshot, profileSnapshotId(profile));
});
t('creator-studio: an episode whose audio note is narrowed before saving is not saved or charged', async () => {
  const u = await makeUser({ plan: 'creator' });
  const n = await note(u.id, 'Work depth audio', 'AUDIO-NOTE about depth at work.', ['audio']);
  provider.beforeProvider = async () => { await patch('personal_context', `id=eq.${n.id}`, { purposes: ['studio'] }); };
  const r = await postJson('creator-studio', u.token, { kind: 'podcast', topic: 'Scorpio depth at work', duration: 'short', environment: 'sandbox' });
  assertEquals(r.status, 409);
  assertEquals([await count('library_items', `owner_id=eq.${u.id}`), await count('ai_usage', `user_id=eq.${u.id}`)], [0, 0]);
});
const PRIOR = 'An earlier saved reading that must survive. '.repeat(10);
const page = async (id: string) => (await rows('generated_pages', `owner_id=eq.${id}&page_key=eq.topic-big-three&select=status,content`)).body[0] as { status: string; content: string } | undefined;
t('topic-readings: notes for other uses are not sent, and a note withdrawn from readings while the reading is written keeps the earlier reading and releases the hold', async () => {
  provider.text = 'This reading describes a steady way of meeting the day. '.repeat(12);
  const u = await makeUser({ plan: 'full' });
  const n = await note(u.id, 'Mornings', 'READINGS-NOTE about slow mornings.', ['readings']);
  await note(u.id, 'Voice', 'AUDIO-ONLY-NOTE', ['audio']);
  await insert('generated_pages', { owner_id: u.id, page_key: 'topic-big-three', section: 'Topic Reading', title: 'Your Big Three', content: PRIOR, status: 'ready' });
  let fired = false; provider.beforeProvider = async () => { if (!fired) { fired = true; await patch('personal_context', `id=eq.${n.id}`, { purposes: ['consult'] }); } };
  assertEquals((await postJson('topic-readings', u.token, { slug: 'big-three', regenerate: true })).status, 202);
  const adm = async () => (await rows('ai_admissions', `user_id=eq.${u.id}&select=status,artifact_ref,release_reason`)).body as any[];
  await until(async () => (await adm()).length === 1 && (await adm())[0].status !== 'reserved' && (await page(u.id))?.status !== 'writing');
  const sent = provider.calls.map(c => c.body).join('\n');
  assertEquals([sent.includes('READINGS-NOTE'), sent.includes('AUDIO-ONLY-NOTE')], [true, false]);
  assertEquals([(await adm())[0].status, (await adm())[0].artifact_ref], ['released', null]);
  assertEquals(await page(u.id), { status: 'ready', content: PRIOR });
});

// ---------- correction history ----------
const entry = (area = 'zac') => ({ area, chapter_key: 'zc-01', source_checksum: 'f'.repeat(16), chart_snapshot: 'c0123abcd-2026.12-a', differs: 1, notes: [{ anchor: 'Moon', original: 'Moon in Capricorn', computed: 'Moon in Aquarius', status: 'differs' }] });
t('correction history: only the edition owner can add an entry, entries cannot be changed or removed, and no one else can read them', async () => {
  const owner = await makeUser(); const other = await makeUser();
  await insert('edition_access', { email: owner.email, edition: 'zac' });
  try {
    assertEquals((await asUser(other.token, 'archive_correction_notes', { method: 'POST', body: JSON.stringify(entry()) })).status, 403);
    assertEquals((await asUser(owner.token, 'archive_correction_notes', { method: 'POST', body: JSON.stringify(entry('april')) })).status, 403);
    assertEquals((await asUser(owner.token, 'archive_correction_notes', { method: 'POST', body: JSON.stringify({ ...entry(), owner_id: other.id }) })).status, 403);
    const made = await asUser(owner.token, 'archive_correction_notes', { method: 'POST', body: JSON.stringify(entry()) });
    assertEquals(made.status, 201);
    assertEquals((await asUser(owner.token, 'archive_correction_notes', { method: 'POST', body: JSON.stringify(entry()) })).status, 409); // same chapter text and chart: one entry
    const id = made.body[0].id;
    const changed = await asUser(owner.token, `archive_correction_notes?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ differs: 0 }) });
    assert(changed.status >= 400 || (Array.isArray(changed.body) && changed.body.length === 0));
    const removed = await asUser(owner.token, `archive_correction_notes?id=eq.${id}`, { method: 'DELETE' });
    assert(removed.status >= 400 || (Array.isArray(removed.body) && removed.body.length === 0));
    assertEquals(((await rows('archive_correction_notes', `id=eq.${id}&select=differs`)).body as any[])[0].differs, 1);
    assertEquals((await asUser(other.token, 'archive_correction_notes?select=id')).body, []);
    assertEquals(((await asUser(owner.token, 'archive_correction_notes?select=id')).body as any[]).length, 1);
  } finally { await remove('archive_correction_notes', `owner_id=eq.${owner.id}`); await remove('edition_access', `email=eq.${encodeURIComponent(owner.email)}`); }
});

// ---------- admin daily limits ----------
t('daily limits: members and signed-out callers are refused; an admin reads the list with use and can change an existing row within the rules', async () => {
  const member = await makeUser(); const admin = await makeUser({ admin: true });
  assert((await rpcAs(null, 'admin_ai_budget_overview', {})).status >= 400);
  assert((await rpcAs(member.token, 'admin_ai_budget_overview', {})).status >= 400);
  const set = (token: string | null, f: string, e: boolean, a: number, b: number, c: number) => rpcAs(token, 'admin_set_ai_budget', { _feature: f, _enabled: e, _user_daily_cap: a, _unlimited_daily_cap: b, _global_daily_cap: c });
  assert((await set(member.token, 'x-limit-probe', false, 0, 0, 0)).status >= 400);
  await insert('ai_budgets', { feature: 'x-limit-probe', user_daily_cap: 3, unlimited_daily_cap: 4, global_daily_cap: 10 });
  try {
    await insert('ai_admissions', { user_id: member.id, feature: 'x-limit-probe', idempotency_key: 'probe-1', mode: 'included', cost: 0, status: 'settled', attempts: 2, expires_at: new Date(Date.now() + 60_000).toISOString() });
    const list = await rpcAs(admin.token, 'admin_ai_budget_overview', {});
    assertEquals(list.status, 200);
    const row = (list.body as any[]).find(r => r.feature === 'x-limit-probe');
    assertEquals([row.enabled, row.user_daily_cap, row.unlimited_daily_cap, row.global_daily_cap, row.used_24h, row.members_24h], [true, 3, 4, 10, 2, 1]);
    assertEquals((list.body as any[])[0].feature, '*');
    for (const bad of [[-1, 4, 10], [3, 4, 2], [3, 11, 10]] as number[][]) assert((await set(admin.token, 'x-limit-probe', true, bad[0], bad[1], bad[2])).status >= 400, String(bad));
    assert((await set(admin.token, 'x-no-such-feature', true, 1, 1, 1)).status >= 400);
    assertEquals(((await rows('ai_budgets', 'feature=eq.x-limit-probe&select=user_daily_cap,enabled')).body as any[])[0], { user_daily_cap: 3, enabled: true });
    assert((await set(admin.token, 'x-limit-probe', false, 5, 6, 12)).status < 300);
    assertEquals(((await rows('ai_budgets', 'feature=eq.x-limit-probe&select=enabled,user_daily_cap,unlimited_daily_cap,global_daily_cap')).body as any[])[0], { enabled: false, user_daily_cap: 5, unlimited_daily_cap: 6, global_daily_cap: 12 });
  } finally { await remove('ai_admissions', 'feature=eq.x-limit-probe'); await remove('ai_budgets', 'feature=eq.x-limit-probe'); }
});
