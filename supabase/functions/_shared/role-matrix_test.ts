// Role parity with fictional accounts only: signed-out, free member, paid member and admin are each tried against every
// admin report and admin action, the founder-only checks, and the private tables added in this pass.
// No founder account or founder content is used; the draft's own data is read, and only fixture rows are written.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { ANON, cleanup, LOCAL, makeUser, realFetch, rows, rpcAs, URL_ } from './testing/local.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { try { await fn(); } finally { await cleanup(); } } });
const rest = async (token: string | null, path: string, init: RequestInit = {}) => { const r = await realFetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: ANON, ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) } }); const text = await r.text(); let body: any = null; try { body = JSON.parse(text); } catch { body = text; } return { status: r.status, body }; };
const empty = (b: unknown) => b === null || b === false || b === '' || (Array.isArray(b) && b.length === 0);
const NIL = '00000000-0000-0000-0000-000000000000';

/** Reports an admin can read. Each must answer an admin and give nothing to anyone else. */
const READS: [string, Record<string, unknown>][] = [
  ['admin_ai_admission_exceptions', {}], ['admin_ai_budget_overview', {}], ['admin_ai_pauses', {}], ['admin_ai_usage_report', { _days: 7 }], ['admin_april_events', { _limit: 5, _kind: null }],
  ['admin_april_overview', {}], ['admin_april_usage', {}], ['admin_comic_dream_dates', { _user_ids: [] }], ['admin_comic_manifest', {}], ['admin_credit_usage', {}], ['admin_growth_monthly', { _months: 3 }],
  ['admin_growth_stats', { _days: 7 }], ['admin_integration_diagnostics', {}], ['admin_list_admins', {}], ['admin_member_emails', { _ids: [] }], ['admin_member_plans', { _ids: [] }],
  ['admin_newsletter_audience', { _segment: 'all' }], ['admin_payment_issues', {}], ['admin_search', { _q: 'fixture' }], ['admin_signup_retention', {}], ['admin_upgrade_funnel', { _days: 7 }],
];
/** Actions that change something. Only refusal is tried, with arguments that could do no harm even if accepted. */
const ACTIONS: [string, Record<string, unknown>][] = [
  ['admin_grant', { _user_id: NIL, _kind: 'credits', _tier: null, _days: 0, _credits: 0, _note: 'role matrix test' }],
  ['admin_set_admin', { _email: 'nobody-role-matrix@example.com', _grant: false, _note: 'role matrix test' }],
  ['admin_set_ai_budget', { _feature: 'role-matrix-nonexistent', _enabled: true, _user_daily_cap: 1, _unlimited_daily_cap: 1, _global_daily_cap: 1 }],
  ['admin_clear_ai_pause', { _scope: 'role-matrix-nonexistent' }],
];

t('the list of admin reports and actions tried here is the complete list in the database', async () => {
  // Every function whose name starts admin_ must be in one of the two lists above, so a new one cannot be added untested.
  const spec = await (await realFetch(`${URL_}/rest/v1/`, { headers: { apikey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` } })).json();
  const inDb = Object.keys(spec.paths ?? {}).filter(p => p.startsWith('/rpc/admin_')).map(p => p.slice(5)).sort();
  assertEquals(inDb, [...READS, ...ACTIONS].map(([n]) => n).sort());
});

t('admin reports and actions: signed-out visitors, free members and paid members get nothing from any of them; an admin can read every report', async () => {
  const free = await makeUser(); const paid = await makeUser({ plan: 'creator' }); const adminUser = await makeUser({ admin: true });
  const budgets = JSON.stringify((await rows('ai_budgets', 'select=*&order=feature')).body);
  const roles = JSON.stringify((await rows('user_roles', 'select=user_id,role&order=user_id')).body);
  for (const [who, token] of [['signed-out', null], ['free', free.token], ['paid', paid.token]] as const) {
    for (const [fn, args] of [...READS, ...ACTIONS]) {
      const r = await rpcAs(token, fn, args);
      assert(r.status >= 400 || empty(r.body), `${who} got an answer from ${fn}: ${r.status} ${JSON.stringify(r.body).slice(0, 120)}`);
    }
  }
  assertEquals(JSON.stringify((await rows('ai_budgets', 'select=*&order=feature')).body), budgets, 'no refused action changed a daily limit');
  assertEquals(JSON.stringify((await rows('user_roles', 'select=user_id,role&order=user_id')).body), roles, 'no refused action changed a role');
  for (const [fn, args] of READS) { const r = await rpcAs(adminUser.token, fn, args); assertEquals(r.status, 200, `admin could not read ${fn}: ${JSON.stringify(r.body).slice(0, 160)}`); }
});

t('founder-only checks: a plan or the admin role is not ownership, and nobody without a grant opens an edition, the investor view or the developer board', async () => {
  const free = await makeUser(); const paid = await makeUser({ plan: 'creator' }); const adminUser = await makeUser({ admin: true });
  const ask = async (token: string | null, fn: string, args: Record<string, unknown> = {}) => (await rpcAs(token, fn, args));
  for (const [who, token] of [['signed-out', null], ['free', free.token], ['paid', paid.token], ['admin', adminUser.token]] as const) {
    for (const edition of ['april', 'shane', 'zac']) {
      for (const [fn, args] of [['owns_official_edition', { _edition: edition }], ['can_open_edition', { _edition: edition }], ['can_open_chapter', { _area: edition, _chapter: 'any-chapter' }]] as const) {
        const r = await ask(token, fn, args);
        assert(r.status >= 400 || r.body === false, `${who} ${fn}(${edition}) -> ${r.status} ${JSON.stringify(r.body)}`);
      }
    }
    // The investor view is open to admins by its existing rule; everyone else needs to be on the investor list.
    for (const fn of ['can_read_shane_edition', 'can_read_zac_edition', ...(who === 'admin' ? [] : ['can_view_investors'])]) { const r = await ask(token, fn); assert(r.status >= 400 || empty(r.body), `${who} ${fn} -> ${JSON.stringify(r.body)}`); }
  }
  for (const [who, token] of [['signed-out', null], ['free', free.token], ['paid', paid.token]] as const) { const r = await ask(token, 'is_developer'); assert(r.status >= 400 || r.body === false, `${who} is_developer -> ${JSON.stringify(r.body)}`); }
  // has_role answers about the asking account only in practice: a member asking about the admin learns nothing they could use to act
  assertEquals((await ask(paid.token, 'has_role', { _user_id: paid.id, _role: 'admin' })).body, false);
  assertEquals((await ask(adminUser.token, 'has_role', { _user_id: adminUser.id, _role: 'admin' })).body, true);
  // plans: the paid check follows the plan, never the role
  assertEquals([(await ask(free.token, 'has_paid_plan', { _user_id: free.id })).body, (await ask(paid.token, 'has_paid_plan', { _user_id: paid.id })).body], [false, true]);
});

t('private tables added in this pass: each member reaches only their own rows, signed-out visitors reach none, and records cannot be altered', async () => {
  const a = await makeUser(); const b = await makeUser(); const adminUser = await makeUser({ admin: true });
  // sky watchlist: own row only
  assertEquals((await rest(a.token, 'sky_watchlists', { method: 'POST', body: JSON.stringify({ kinds: ['new-moon', 'personal'] }) })).status, 201);
  assertEquals((await rest(a.token, 'sky_watchlists?select=kinds')).body, [{ kinds: ['new-moon', 'personal'] }]);
  for (const other of [b.token, adminUser.token]) {
    assertEquals((await rest(other, 'sky_watchlists?select=kinds')).body, []);
    assertEquals((await rest(other, `sky_watchlists?owner_id=eq.${a.id}`, { method: 'PATCH', body: JSON.stringify({ kinds: [] }) })).body, []);
    assertEquals((await rest(other, `sky_watchlists?owner_id=eq.${a.id}`, { method: 'DELETE' })).body, []);
    assert((await rest(other, 'sky_watchlists', { method: 'POST', body: JSON.stringify({ owner_id: a.id, kinds: ['station'] }) })).status >= 400);
  }
  assert((await rest(null, 'sky_watchlists?select=kinds')).status >= 400);
  assert((await rest(a.token, `sky_watchlists?owner_id=eq.${a.id}`, { method: 'PATCH', body: JSON.stringify({ kinds: ['made-up'] }) })).status >= 400, 'unknown kinds are refused by the database');
  assertEquals((await rows('sky_watchlists', `owner_id=eq.${a.id}&select=kinds`)).body, [{ kinds: ['new-moon', 'personal'] }]);
  assertEquals((await rest(a.token, `sky_watchlists?owner_id=eq.${a.id}`, { method: 'DELETE' })).status, 200);
  // records: read-only for members, closed to signed-out visitors
  for (const table of ['reading_versions', 'written_text_records', 'ai_provider_usage']) {
    assert((await rest(null, `${table}?select=id&limit=1`)).status >= 400, `${table} open to signed-out visitors`);
    for (const method of ['POST', 'PATCH', 'DELETE']) assert((await rest(a.token, method === 'POST' ? table : `${table}?id=eq.${NIL}`, { method, body: method === 'DELETE' ? undefined : JSON.stringify({ model: 'x' }) })).status >= 400, `${table} ${method} allowed for a member`);
    assertEquals((await rest(a.token, `${table}?select=id&limit=5`)).body, [], `${table}: a new member sees no rows`);
  }
  // Admins already read every member's readings to support them (existing rule on readings); reading history follows that same rule and adds nothing more: writing records stay owner-only.
  assertEquals((await rest(adminUser.token, 'reading_versions?select=id&limit=5')).status, 200);
  assertEquals((await rest(adminUser.token, 'written_text_records?select=id&limit=5')).body, []);
});
