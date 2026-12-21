// A member's saved mean/true node choice: own row only, two valid values, default mean, saved chart untouched. Fictional accounts only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { ANON, cleanup, LOCAL, makeUser, realFetch, rows, URL_ } from './testing/local.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { try { await fn(); } finally { await cleanup(); } } });
const patchAs = async (token: string, id: string, body: unknown) => {
  const res = await realFetch(`${URL_}/rest/v1/profiles?id=eq.${id}`, { method: 'PATCH', headers: { apikey: ANON, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(body) });
  const text = await res.text(); let json: any = null; try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, body: json };
};
const saved = async (id: string) => ((await rows('profiles', `id=eq.${id}&select=node_mode,chart,birth_date,updated_at`)).body as any[])[0];

t('node preference: starts on mean, and a member changes only their own', async () => {
  const a = await makeUser(), b = await makeUser();
  assertEquals((await saved(a.id)).node_mode, 'mean');
  const before = await saved(a.id);
  const own = await patchAs(a.token, a.id, { node_mode: 'true' });
  assertEquals(own.status, 200); assertEquals(own.body.length, 1); assertEquals(own.body[0].node_mode, 'true');
  const other = await patchAs(a.token, b.id, { node_mode: 'true' });
  assertEquals(Array.isArray(other.body) ? other.body.length : 0, 0, 'another member’s row must not change');
  assertEquals((await saved(b.id)).node_mode, 'mean');
  const after = await saved(a.id);
  assertEquals(JSON.stringify(after.chart), JSON.stringify(before.chart), 'the saved chart is not rewritten');
  assertEquals(after.birth_date, before.birth_date);
});

t('node preference: only mean or true can be saved, and a signed-out caller changes nothing', async () => {
  const a = await makeUser();
  const bad = await patchAs(a.token, a.id, { node_mode: 'osculating' });
  assert(bad.status >= 400, 'an unknown method must be refused');
  assertEquals((await saved(a.id)).node_mode, 'mean');
  const anon = await realFetch(`${URL_}/rest/v1/profiles?id=eq.${a.id}`, { method: 'PATCH', headers: { apikey: ANON, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify({ node_mode: 'true' }) });
  const body = await anon.json().catch(() => []);
  assertEquals(Array.isArray(body) ? body.length : 0, 0);
  assertEquals((await saved(a.id)).node_mode, 'mean');
});
