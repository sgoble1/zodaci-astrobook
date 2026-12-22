// Test-only helpers. They talk to the draft's own disposable backend and refuse to run anywhere else.
// deno-lint-ignore-file no-explicit-any
export const URL_ = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
export const ANON = Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const draft = Deno.env.get('LOVABLE_DRAFT_ID') ?? Deno.env.get('__LOVABLE_DRAFT_ID') ?? '';
/** True only for an isolated draft backend on this machine: never a hosted or production database. */
export const LOCAL = !!draft && !!SERVICE && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(URL_);
export const realFetch = globalThis.fetch.bind(globalThis);

const svc = { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, 'Content-Type': 'application/json' };
async function call(path: string, init: RequestInit & { headers?: Record<string, string> } = {}) {
  if (!LOCAL) throw new Error('local draft backend required');
  const res = await realFetch(`${URL_}${path}`, { ...init, headers: { ...svc, ...(init.headers ?? {}) } });
  const text = await res.text();
  let body: any = null; try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { status: res.status, body };
}
export const rpc = (name: string, args: Record<string, unknown>) => call(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(args) });
export const rpcAs = async (token: string | null, name: string, args: Record<string, unknown>) => {
  const res = await realFetch(`${URL_}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(args) });
  const text = await res.text(); let body: any = null; try { body = JSON.parse(text); } catch { body = text; }
  return { status: res.status, body };
};
export const rows = (table: string, query: string) => call(`/rest/v1/${table}?${query}`);
export const insert = async (table: string, row: unknown) => {
  const r = await call(`/rest/v1/${table}`, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(row) });
  if (r.status >= 300) throw new Error(`fixture insert ${table} ${r.status} ${JSON.stringify(r.body).slice(0, 200)}`);
  return r;
};
export const patch = (table: string, query: string, row: unknown) => call(`/rest/v1/${table}?${query}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(row) });
export const remove = (table: string, query: string) => call(`/rest/v1/${table}?${query}`, { method: 'DELETE' });

/** A new draft starts without the daily-limit reference rows the app's database has, so every AI feature answers "paused". These are the same values the migrations set; existing rows are left alone. */
let budgetsReady = false;
async function ensureBudgets() {
  if (budgetsReady) return; budgetsReady = true;
  await call('/rest/v1/ai_budgets?on_conflict=feature', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify([
    { feature: '*', user_daily_cap: 50, unlimited_daily_cap: 200, global_daily_cap: 2000 }, { feature: 'book-cover-request', user_daily_cap: 9, unlimited_daily_cap: 9, global_daily_cap: 500 },
    { feature: 'comic-art', user_daily_cap: 200, unlimited_daily_cap: 200, global_daily_cap: 400 }, { feature: 'topic-reading', user_daily_cap: 50, unlimited_daily_cap: 200, global_daily_cap: 20000 },
    { feature: 'edition-correct', user_daily_cap: 300, unlimited_daily_cap: 300, global_daily_cap: 300 },
  ]) });
}
export type Fixture = { id: string; email: string; token: string };
const made: Fixture[] = [];
/** Creates a disposable signed-in account in the draft. No email is sent. */
export async function makeUser(opts: { plan?: 'full' | 'creator'; admin?: boolean; chart?: boolean } = {}): Promise<Fixture> {
  await ensureBudgets();
  const email = `fixture-${crypto.randomUUID()}@example.com`; const password = `Fx!${crypto.randomUUID()}`;
  const created = await call('/auth/v1/admin/users', { method: 'POST', body: JSON.stringify({ email, password, email_confirm: true }) });
  if (created.status >= 300) throw new Error(`fixture user ${created.status}`);
  const id = created.body.id as string;
  const signed = await realFetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const token = (await signed.json()).access_token as string;
  if (!token) throw new Error('fixture sign-in failed');
  const u = { id, email, token }; made.push(u);
  const must = (r: { status: number; body: unknown }, what: string) => { if (r.status >= 300) throw new Error(`fixture ${what} ${r.status} ${JSON.stringify(r.body).slice(0, 160)}`); };
  if (opts.plan) must(await insert('plan_grants', { user_id: id, tier: opts.plan, reason: 'admin', note: 'test fixture', expires_at: new Date(Date.now() + 86_400_000).toISOString() }), 'plan');
  if (opts.admin) must(await insert('user_roles', { user_id: id, role: 'admin' }), 'role');
  if (opts.chart !== false) await setChart(id);
  return u;
}
export const CHART = {
  bodies: [
    { key: 'sun', name: 'Sun', sign: 'Scorpio', deg: 12, min: 4, lon: 222.07, house: 10, retro: false },
    { key: 'moon', name: 'Moon', sign: 'Pisces', deg: 3, min: 40, lon: 333.67, house: 2, retro: false },
    { key: 'venus', name: 'Venus', sign: 'Libra', deg: 20, min: 1, lon: 200.02, house: 9, retro: false },
    { key: 'mars', name: 'Mars', sign: 'Capricorn', deg: 8, min: 15, lon: 278.25, house: 12, retro: false },
    { key: 'mercury', name: 'Mercury', sign: 'Scorpio', deg: 25, min: 30, lon: 235.5, house: 10, retro: false },
    { key: 'jupiter', name: 'Jupiter', sign: 'Capricorn', deg: 3, min: 10, lon: 273.17, house: 12, retro: false },
    { key: 'saturn', name: 'Saturn', sign: 'Scorpio', deg: 17, min: 45, lon: 227.75, house: 10, retro: false },
    { key: 'uranus', name: 'Uranus', sign: 'Sagittarius', deg: 12, min: 20, lon: 252.33, house: 11, retro: false },
    { key: 'neptune', name: 'Neptune', sign: 'Sagittarius', deg: 29, min: 5, lon: 269.08, house: 12, retro: false },
    { key: 'pluto', name: 'Pluto', sign: 'Scorpio', deg: 2, min: 50, lon: 212.83, house: 10, retro: false },
  ],
  asc: 280.5, mc: 215.2, aspects: [{ a: 'Sun', b: 'Moon', type: 'trine', orb: 8.4, applying: false }], elements: { water: 2, air: 1, earth: 1 },
};
export async function setChart(id: string, onboarded = new Date().toISOString()) {
  const row = { id, display_name: 'Fixture Reader', birth_date: '1984-11-04', birth_time: '09:15', place_label: 'Example Town', lat: 40, lon: -75, tz: 'America/New_York', house_system: 'placidus', chart: CHART, onboarded_at: onboarded, generation_cancelled: false };
  const r = await call('/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify(row) });
  if (r.status >= 300) throw new Error(`fixture profile ${r.status} ${JSON.stringify(r.body).slice(0, 200)}`);
}
/** Removes every fixture account and the rows these tests wrote for it. */
export async function cleanup() {
  for (const u of made.splice(0)) {
    for (const [t, col] of [['ai_provider_usage', 'user_id'], ['written_text_records', 'owner_id'], ['reading_versions', 'owner_id'], ['ai_admissions', 'user_id'], ['ai_usage', 'user_id'], ['credit_ledger', 'user_id'], ['plan_grants', 'user_id'], ['user_roles', 'user_id'], ['personal_context', 'owner_id'], ['generated_pages', 'owner_id'], ['topic_reading_jobs', 'owner_id'], ['library_items', 'owner_id'], ['dream_entries', 'user_id'], ['therapy_messages', 'owner_id'], ['therapy_sessions', 'owner_id'], ['social_messages', 'owner_id'], ['social_sessions', 'owner_id'], ['edition_shares', 'recipient_email'], ['edition_access', 'email'], ['profiles', 'id']] as const) {
      await remove(t, `${col}=eq.${encodeURIComponent(col.endsWith('email') ? u.email : u.id)}`).catch(() => null);
    }
    for (const folder of ['creation', 'podcast']) {
      const names = await storedFiles(u.id, folder).catch(() => [] as string[]);
      if (names.length) await call('/storage/v1/object/library', { method: 'DELETE', body: JSON.stringify({ prefixes: names.map(n => `${u.id}/${folder}/${n}`) }) }).catch(() => null);
    }
    await call(`/auth/v1/admin/users/${u.id}`, { method: 'DELETE' }).catch(() => null);
  }
}
export const admit = (userId: string, feature: string, key: string, extra: Record<string, unknown> = {}) =>
  rpc('admit_ai_request', { _user_id: userId, _feature: feature, _key: key, ...extra }).then(r => ({ status: r.status, row: Array.isArray(r.body) ? r.body[0] : null, body: r.body }));

/** Removes files this fixture account saved in the draft's private library storage. */
export async function storedFiles(userId: string, folder: string) {
  const r = await call('/storage/v1/object/list/library', { method: 'POST', body: JSON.stringify({ prefix: `${userId}/${folder}`, limit: 100 }) });
  return Array.isArray(r.body) ? r.body.map((o: any) => o.name as string) : [];
}
export async function putObject(bucket: string, path: string, body: string, contentType = 'application/json') {
  if (!LOCAL) throw new Error('local draft backend required');
  const res = await realFetch(`${URL_}/storage/v1/object/${bucket}/${path}`, { method: 'POST', headers: { apikey: svc.apikey, Authorization: svc.Authorization, 'Content-Type': contentType, 'x-upsert': 'true' }, body });
  await res.text(); return res.status;
}
export async function objectExists(bucket: string, path: string) {
  const res = await realFetch(`${URL_}/storage/v1/object/${bucket}/${path}`, { method: 'HEAD', headers: { apikey: svc.apikey, Authorization: svc.Authorization } });
  await res.body?.cancel(); return res.ok;
}
/** Deletes one stored object. Sent without a JSON content type: the storage service rejects an empty JSON body. */
export async function removeObject(bucket: string, path: string) {
  if (!LOCAL) throw new Error('local draft backend required');
  const res = await realFetch(`${URL_}/storage/v1/object/${bucket}/${path}`, { method: 'DELETE', headers: { apikey: svc.apikey, Authorization: svc.Authorization } });
  await res.text(); return res.status;
}
export async function getObject(bucket: string, path: string) {
  if (!LOCAL) throw new Error('local draft backend required');
  const res = await realFetch(`${URL_}/storage/v1/object/${bucket}/${path}`, { headers: { apikey: svc.apikey, Authorization: svc.Authorization } });
  const text = await res.text(); return res.ok ? text : null;
}
