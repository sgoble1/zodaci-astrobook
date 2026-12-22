// Offline tests: the real topic-readings and creator-studio handlers run against a pretend backend held in memory.
// No database, no account, no network and no AI provider is reachable; any unexpected request fails the test.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { CHART_NEED_CODE, chartNeed, chartReady, placementUsable, REQUIRED_BODIES } from './chart-ready.ts';

const SIGN = ['Scorpio', 'Pisces', 'Scorpio', 'Libra', 'Capricorn', 'Capricorn', 'Scorpio', 'Sagittarius', 'Sagittarius', 'Scorpio'];
const bodies = (timed = true) => REQUIRED_BODIES.map((name, i) => ({ key: name.toLowerCase(), name, sign: SIGN[i], deg: 3 + i, min: 4 * i, lon: 200 + i, house: timed ? 1 + i : null, retro: false }));
const timedChart = () => ({ bodies: bodies(), asc: 280.5, mc: 215.2, aspects: [], cusps: [], elements: {}, flags: [] });
/** What the app saves when the birth time is unknown: placements without houses, no Ascendant or Midheaven. */
const untimedChart = () => ({ bodies: bodies(false), asc: null, mc: null, aspects: [], cusps: null, elements: {}, flags: [] });
const UID = '11111111-2222-4333-8444-555555555555';
const profileRow = (chart: unknown, extra: Record<string, unknown> = {}) => ({ id: UID, display_name: 'Fixture Reader', birth_date: '1984-11-04', birth_time: '09:15', place_label: 'Example Town', lat: 40, lon: -75, tz: 'America/New_York', house_system: 'placidus', chart, onboarded_at: '2026-01-01T00:00:00Z', generation_cancelled: false, reading_tone: 'oracle', ...extra });

Deno.test('a chart is usable only with the ten planets, each with a sign, whole degrees and minutes', () => {
  assertEquals(chartNeed(profileRow(timedChart())), null);
  assertEquals(chartNeed(profileRow(untimedChart(), { birth_time: null })), null, 'an unknown birth time is still a usable chart');
  assertEquals(chartNeed(null), 'birth');
  assertEquals(chartNeed(profileRow(timedChart(), { birth_date: null })), 'birth');
  assertEquals(chartNeed(profileRow(timedChart(), { birth_date: 'soon' })), 'birth');
  for (const empty of [null, undefined, '', 'chart', 0, []]) assertEquals(chartNeed(profileRow(empty)), 'chart');
  for (const hollow of [{}, { bodies: null }, { bodies: [] }, { bodies: 'Sun' }, { aspects: [] }]) assertEquals(chartNeed(profileRow(hollow)), 'placements');
  for (const name of REQUIRED_BODIES) assertEquals(chartNeed(profileRow({ bodies: bodies().filter(b => b.name !== name) })), 'placements', `${name} missing`);
  const damaged = (change: Record<string, unknown>) => ({ bodies: bodies().map(b => b.name === 'Saturn' ? { ...b, ...change } : b) });
  for (const change of [{ sign: '' }, { sign: 'Ophiuchus' }, { deg: null }, { deg: '12' }, { deg: 30 }, { min: 60 }, { min: -1 }, { deg: 4.5 }, { name: ' ' }]) assertEquals(chartReady(profileRow(damaged(change))), false, JSON.stringify(change));
  assert(!placementUsable(null) && !placementUsable([]) && !placementUsable('Sun in Leo'));
  // Extra points (nodes, Chiron) and a chart stored and read back as JSON stay usable.
  const more = { ...timedChart(), bodies: [...bodies(), { key: 'chiron', name: 'Chiron', sign: 'Taurus', deg: 1, min: 2, lon: 31 }] };
  assertEquals(chartNeed(JSON.parse(JSON.stringify(profileRow(more)))), null);
});

// ---------- handlers against an in-memory backend ----------
type State = { profile: unknown; pages: any[]; calls: string[]; unexpected: string[] };
const BACKEND = 'http://backend.test';
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
function pretendBackend(s: State) {
  return (input: any, init?: RequestInit): Promise<Response> => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    const method = (init?.method ?? (typeof input === 'object' && 'method' in input ? input.method : 'GET')).toUpperCase();
    const headers = new Headers(init?.headers ?? (typeof input === 'object' && 'headers' in input ? input.headers : undefined));
    const name = `${method} ${url.host === 'backend.test' ? '' : url.host}${url.pathname}`;
    s.calls.push(name);
    const many = (rows: any[]) => headers.get('Accept')?.includes('vnd.pgrst.object') ? (rows.length === 1 ? reply(rows[0]) : reply({ code: 'PGRST116', details: 'The result contains 0 rows', message: 'no rows' }, 406)) : reply(rows);
    if (url.origin !== BACKEND) { s.unexpected.push(name); return Promise.resolve(reply({ error: 'blocked' }, 500)); }
    if (method === 'GET' && url.pathname === '/auth/v1/user') return Promise.resolve(reply({ id: UID, aud: 'authenticated', role: 'authenticated', email: 'fixture-reader@example.com' }));
    if (method === 'POST' && url.pathname.startsWith('/rest/v1/rpc/')) {
      const fn = url.pathname.split('/').pop();
      if (fn === 'effective_entitlement') return Promise.resolve(reply([{ tier: 'full', paid: true, is_admin: false, shared_space: false, unlimited: false, editions: [] }]));
      if (fn === 'has_paid_plan') return Promise.resolve(reply(true));
      if (fn === 'has_role' || fn === 'is_shared_space_user_id') return Promise.resolve(reply(false));
      if (fn === 'plan_tier') return Promise.resolve(reply('full'));
      // The admission is the first step that can hold credits or count against a daily budget: answered as "not admitted".
      if (fn === 'admit_ai_request') return Promise.resolve(reply([]));
    }
    if (method === 'GET' && url.pathname === '/rest/v1/profiles') return Promise.resolve(many(s.profile ? [s.profile] : []));
    if (method === 'GET' && url.pathname === '/rest/v1/generated_pages') return Promise.resolve(many(s.pages));
    if (method === 'GET' && ['/rest/v1/ai_access_pauses', '/rest/v1/personal_context'].includes(url.pathname)) return Promise.resolve(many([]));
    s.unexpected.push(name);
    return Promise.resolve(reply({ message: 'not part of this test' }, 500));
  };
}
const handlers = new Map<string, (req: Request) => Promise<Response>>();
async function run(fn: 'topic-readings' | 'creator-studio', body: unknown, s: Pick<State, 'profile'> & { pages?: any[] }) {
  const state: State = { profile: s.profile, pages: s.pages ?? [], calls: [], unexpected: [] };
  const keep = { fetch: globalThis.fetch, serve: Deno.serve, env: ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'LOVABLE_API_KEY'].map(k => [k, Deno.env.get(k)] as const) };
  Deno.env.set('SUPABASE_URL', BACKEND); Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'pretend-key'); Deno.env.set('LOVABLE_API_KEY', 'pretend-key');
  globalThis.fetch = pretendBackend(state) as typeof fetch;
  try {
    if (!handlers.has(fn)) {
      let captured: any = null;
      (Deno as any).serve = (a: any, b?: any) => { captured = typeof a === 'function' ? a : b; return { finished: Promise.resolve(), shutdown: async () => {}, ref() {}, unref() {} }; };
      await import(`../${fn}/index.ts`);
      handlers.set(fn, captured);
    }
    const res = await handlers.get(fn)!(new Request(`http://test.local/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer pretend-session' }, body: JSON.stringify(body) }));
    return { status: res.status, body: await res.json().catch(() => null), ...state };
  } finally {
    globalThis.fetch = keep.fetch; (Deno as any).serve = keep.serve;
    for (const [k, v] of keep.env) { if (v === undefined) Deno.env.delete(k); else Deno.env.set(k, v); }
  }
}
const spends = (calls: string[]) => calls.filter(c => /admit_ai_request|claim_topic_reading_job|finish_topic_reading_job|settle_ai|release_ai|ai_usage|gateway|PATCH|DELETE|POST \/rest\/v1\/(?!rpc\/(effective_entitlement|has_paid_plan|has_role|is_shared_space_user_id|plan_tier)$)/.test(c));
const offline = { sanitizeOps: false, sanitizeResources: false };
const UNUSABLE: [string, unknown][] = [['an empty chart', {}], ['no placements', { bodies: [] }], ['half a chart', { bodies: bodies().slice(0, 4) }], ['a placement without a sign', { bodies: bodies().map(b => b.name === 'Moon' ? { ...b, sign: null } : b) }]];

for (const [label, chart] of UNUSABLE) {
  Deno.test({ name: `topic-readings: ${label} is refused before any admission, job, provider call or saved page`, ...offline, fn: async () => {
    for (const body of [{ slug: 'big-three' }, { slug: 'love', chain: true, lane: 0, lanes: 2 }, { slug: 'core-emotions', regenerate: true }]) {
      const r = await run('topic-readings', body, { profile: profileRow(chart) });
      assertEquals([r.status, r.body?.code], [400, CHART_NEED_CODE]);
      assert(/save your birth details again/i.test(r.body.error));
      assertEquals(spends(r.calls), []);
      assertEquals(r.unexpected, []);
    }
  } });
  Deno.test({ name: `creator-studio: ${label} is refused for first pages, custom chapters and episodes before any hold or provider call`, ...offline, fn: async () => {
    for (const body of [{ kind: 'starter', topic: 'Love and Relationships', environment: 'sandbox' }, { kind: 'chapter', topic: 'Scorpio depth at work', environment: 'sandbox' }, { kind: 'podcast', topic: 'Moon rhythms', duration: 'short', environment: 'sandbox' }]) {
      const r = await run('creator-studio', body, { profile: profileRow(chart) });
      assertEquals([r.status, r.body?.code], [400, CHART_NEED_CODE]);
      assertEquals(spends(r.calls), []);
      assertEquals(r.unexpected, []);
    }
  } });
}

Deno.test({ name: 'a usable chart, timed or with an unknown birth time, passes the check and reaches the admission step', ...offline, fn: async () => {
  for (const profile of [profileRow(timedChart()), profileRow(untimedChart(), { birth_time: null })]) {
    const topic = await run('topic-readings', { slug: 'big-three' }, { profile });
    assert(topic.calls.includes('POST /rest/v1/rpc/admit_ai_request'), 'topic reading reached admission');
    assert(topic.body?.code !== CHART_NEED_CODE);
    const starter = await run('creator-studio', { kind: 'starter', topic: 'Love and Relationships', environment: 'sandbox' }, { profile });
    assert(starter.calls.includes('POST /rest/v1/rpc/admit_ai_request'), 'first page reached admission');
    assert(starter.body?.code !== CHART_NEED_CODE);
    // Not admitted by the pretend backend, so nothing further may happen.
    for (const r of [topic, starter]) { assertEquals(spends(r.calls), ['POST /rest/v1/rpc/admit_ai_request']); assertEquals(r.unexpected, []); }
  }
} });

Deno.test({ name: 'a reading or first page already saved still opens when the chart later becomes unusable, and nothing is rewritten', ...offline, fn: async () => {
  const saved = { id: 'page-1', status: 'ready', updated_at: '2026-06-01T00:00:00Z', content: 'An earlier reading.' };
  const topic = await run('topic-readings', { slug: 'big-three' }, { profile: profileRow({}), pages: [saved] });
  assertEquals([topic.status, topic.body], [200, { id: 'page-1', status: 'ready' }]);
  const starter = await run('creator-studio', { kind: 'starter', topic: 'Love and Relationships', environment: 'sandbox' }, { profile: profileRow({}), pages: [saved] });
  assertEquals([starter.status, starter.body], [200, { id: 'page-1' }]);
  for (const r of [topic, starter]) { assertEquals(spends(r.calls), []); assertEquals(r.unexpected, []); }
} });

Deno.test('every function that writes from a saved chart checks it before its first admission', async () => {
  const read = (p: string) => Deno.readTextFile(new URL(p, import.meta.url));
  for (const fn of ['topic-readings', 'creator-studio', 'ask-sources', 'book-cover']) {
    const src = await read(`../${fn}/index.ts`);
    const check = src.search(/chartNeed\(|chartReady\(/), admit = src.indexOf('await admitAi(');
    assert(check > 0 && admit > check, `${fn} checks the chart before admitAi`);
  }
  assert((await read('./member-profile.ts')).includes('if (!chartReady(p)) return { ok: false'), 'counselors, episodes and custom pages share the check');
  const fixture = await read('./testing/local.ts');
  for (const name of REQUIRED_BODIES) assert(fixture.includes(`name: '${name}'`), `test chart has ${name}`);
});
