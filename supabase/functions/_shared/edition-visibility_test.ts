// Official edition visibility and private workbook isolation, with synthetic owners only. No founder data is read:
// the draft's edition list starts empty and this file adds and removes its own fictional rows.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { ANON, cleanup, insert, LOCAL, makeUser, realFetch, remove, rows, rpcAs, URL_ } from './testing/local.ts';
import { postJson, provider } from './testing/harness.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); try { await fn(); } finally { await cleanup(); } } });
const asUser = async (token: string, path: string, init: RequestInit = {}) => {
  const res = await realFetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) } });
  const text = await res.text(); let body: any = null; try { body = JSON.parse(text); } catch { body = text; }
  return { status: res.status, body };
};
const mine = async (token: string | null) => { const r = await rpcAs(token, 'my_official_editions', {}); return { status: r.status, list: (Array.isArray(r.body) ? r.body : []) as any[] }; };
const names = (l: any[]) => l.map(r => r.edition);

/** Three fictional editions: one owned by `a`, one by the admin `s`, one granted to `z` the way admins grant Zac's. */
async function editions(a: string, s: string, z: string) {
  const had = (await rows('official_editions', 'select=edition')).body as any[];
  if (had.length) throw new Error('this test needs the draft’s empty edition list; it never touches existing editions');
  await insert('official_editions', [
    { edition: 'april', display_name: 'Fixture First', owner_emails: [a], sort_order: 1 },
    { edition: 'shane', display_name: 'Fixture Second', owner_emails: [s], sort_order: 2 },
    { edition: 'zac', display_name: 'Fixture Third', owner_emails: [], sort_order: 3 },
  ]);
  await insert('edition_access', { email: z, edition: 'zac' });
}
const clear = async (z: string) => { await remove('edition_access', `email=eq.${encodeURIComponent(z)}`); await remove('official_editions', 'display_name=like.Fixture*'); };

t('official editions: each owner sees only their own, the admin sees all three, everyone else sees none', async () => {
  const a = await makeUser(); const s = await makeUser({ admin: true }); const z = await makeUser(); const stranger = await makeUser();
  await editions(a.email, s.email, z.email);
  try {
    const forA = await mine(a.token), forZ = await mine(z.token), forS = await mine(s.token);
    assertEquals(names(forA.list), ['april']); assertEquals(forA.list[0].is_own, true);
    assertEquals(names(forZ.list), ['zac']); assertEquals(forZ.list[0].is_own, true);
    assertEquals(names(forS.list), ['april', 'shane', 'zac']);
    assertEquals(forS.list.map(r => r.is_own), [false, true, false]); // admin view of the others is never "own"
    assertEquals(names((await mine(stranger.token)).list), []);
    assertEquals(names((await mine(null)).list), []);
    // the birth details shown with an edition are that edition owner's saved ones, and only inside the visible list
    assertEquals(forA.list[0].birth.date, '1984-11-04');
    assertEquals(forA.list.some(r => r.edition !== 'april'), false);
    for (const [who, edition, want] of [[a, 'zac', false], [a, 'shane', false], [z, 'april', false], [z, 'zac', true], [stranger, 'zac', false], [s, 'april', false]] as const)
      assertEquals((await rpcAs(who.token, 'can_open_edition', { _edition: edition })).body, want, `${edition}`);
  } finally { await clear(z.email); }
});

t('private workbook: the stations open only for the edition they belong to, and saved answers are readable by their owner only', async () => {
  const a = await makeUser(); const s = await makeUser({ admin: true }); const z = await makeUser(); const stranger = await makeUser();
  await editions(a.email, s.email, z.email);
  try {
    const open = (token: string | null, file: string) => postJson('protected-content', token, { area: 'zac', file });
    assertEquals((await open(null, 'workbook.json')).status, 401);
    for (const who of [stranger, a]) {
      const r = await open(who.token, 'workbook.json');
      assertEquals([r.status, r.body.code], [403, 'NO_ACCESS']);
      assertEquals(r.body.content, undefined);
      assertEquals((await open(who.token, 'index.json')).status, 403);
    }
    // the owner passes the access check; this draft stores no founder files, so "not found" is the expected answer
    const own = await open(z.token, 'workbook.json');
    assert(own.status === 200 || own.status === 404, `owner got ${own.status}`);

    const answer = { kind: 'zac-workbook', module: 'station-1', prompt_key: 'fixture-q1', question: 'Fixture question', answer: 'PRIVATE-FIXTURE-ANSWER', data: { done: true } };
    const saved = await asUser(z.token, 'workbook_entries', { method: 'POST', body: JSON.stringify(answer) });
    assertEquals(saved.status, 201);
    const id = saved.body[0].id;
    assertEquals(saved.body[0].owner_id, z.id);
    for (const who of [stranger, a]) {
      assertEquals((await asUser(who.token, `workbook_entries?id=eq.${id}&select=id,answer`)).body, []);
      assertEquals((await asUser(who.token, 'workbook_entries?kind=eq.zac-workbook&select=id')).body, []);
      const forged = await asUser(who.token, 'workbook_entries', { method: 'POST', body: JSON.stringify({ ...answer, owner_id: z.id, prompt_key: 'forged' }) });
      assert(forged.status >= 400, `forged insert ${forged.status}`);
      const edited = await asUser(who.token, `workbook_entries?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ answer: 'changed' }) });
      assert(edited.status >= 400 || (Array.isArray(edited.body) && edited.body.length === 0));
      const gone = await asUser(who.token, `workbook_entries?id=eq.${id}`, { method: 'DELETE' });
      assert(gone.status >= 400 || (Array.isArray(gone.body) && gone.body.length === 0));
    }
    assertEquals(((await rows('workbook_entries', `id=eq.${id}&select=answer`)).body as any[])[0].answer, 'PRIVATE-FIXTURE-ANSWER');
    assertEquals(((await asUser(z.token, `workbook_entries?id=eq.${id}&select=answer`)).body as any[])[0].answer, 'PRIVATE-FIXTURE-ANSWER');
  } finally { await remove('workbook_entries', `owner_id=eq.${z.id}`); await clear(z.email); }
});
