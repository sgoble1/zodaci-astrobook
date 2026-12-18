// Real database concurrency and permission tests for AI admission. Runs only against the draft's own backend.
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { admit, cleanup, insert, LOCAL, makeUser, patch, remove, rows, rpc, rpcAs } from './testing/local.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { try { await fn(); } finally { await cleanup(); } } });
const F = () => `test-${crypto.randomUUID().slice(0, 8)}`; // a private feature name per test, so caps never collide
const tally = (list: { row: { outcome: string } | null }[]) => list.reduce((m, r) => { const k = r.row?.outcome ?? 'error'; m[k] = (m[k] ?? 0) + 1; return m; }, {} as Record<string, number>);
const usage = async (id: string) => (await rows('ai_usage', `user_id=eq.${id}&select=id,feature`)).body as { id: string; feature: string }[];

t('20 simultaneous requests on a 5-credit balance: exactly 5 admitted, 15 refused', async () => {
  const u = await makeUser(); const f = F();
  const out = await Promise.all(Array.from({ length: 20 }, (_, i) => admit(u.id, f, `k-${i}-${crypto.randomUUID()}`)));
  assertEquals(tally(out), { admitted: 5, exhausted: 15 });
  assertEquals(out.find(o => o.row?.outcome === 'exhausted')?.row.allowance, 5);
});
t('reservations plus recorded usage never exceed the balance under concurrent settlement', async () => {
  const u = await makeUser(); const f = F();
  const first = await Promise.all(Array.from({ length: 8 }, () => admit(u.id, f, crypto.randomUUID())));
  const held = first.filter(o => o.row?.outcome === 'admitted');
  assertEquals(held.length, 5);
  const settle = await Promise.all(held.flatMap(h => [0, 1, 2].map(() => rpc('settle_ai_request', { _admission_id: h.row.admission_id, _artifact_ref: 'art' }))));
  assertEquals(settle.filter(s => s.body === 'settled').length, 5);
  assertEquals(settle.filter(s => s.body === 'already_settled').length, 10);
  assertEquals((await usage(u.id)).length, 5);
  assertEquals((await admit(u.id, f, crypto.randomUUID())).row.outcome, 'exhausted');
});
t('the same key sent 12 times at once is admitted once; the rest see it in progress', async () => {
  const u = await makeUser(); const f = F(); const key = crypto.randomUUID();
  assertEquals(tally(await Promise.all(Array.from({ length: 12 }, () => admit(u.id, f, key)))), { admitted: 1, in_progress: 11 });
  assertEquals(((await rows('ai_admissions', `user_id=eq.${u.id}&select=id`)).body as unknown[]).length, 1);
});
t('a settled key replays its saved result and never charges again', async () => {
  const u = await makeUser(); const f = F(); const key = crypto.randomUUID();
  const a = await admit(u.id, f, key);
  assertEquals((await rpc('settle_ai_request', { _admission_id: a.row.admission_id, _artifact_ref: 'page-1' })).body, 'settled');
  const again = await admit(u.id, f, key);
  assertEquals([again.row.outcome, again.row.artifact_ref, again.row.admission_id], ['replay', 'page-1', a.row.admission_id]);
  assertEquals((await usage(u.id)).length, 1);
});
t('release frees the credit, charges nothing, and the same key can retry successfully', async () => {
  const u = await makeUser(); const f = F(); const key = crypto.randomUUID();
  const held = await Promise.all(Array.from({ length: 5 }, (_, i) => admit(u.id, f, i === 0 ? key : crypto.randomUUID())));
  assertEquals(tally(held), { admitted: 5 });
  assertEquals((await admit(u.id, f, crypto.randomUUID())).row.outcome, 'exhausted');
  assertEquals((await rpc('release_ai_request', { _admission_id: held[0].row.admission_id, _reason: 'provider failed' })).body, true);
  assertEquals((await rpc('release_ai_request', { _admission_id: held[0].row.admission_id, _reason: 'again' })).body, false);
  assertEquals((await usage(u.id)).length, 0);
  assertEquals((await rpc('settle_ai_request', { _admission_id: held[0].row.admission_id, _artifact_ref: 'x' })).body, 'released');
  const retry = await admit(u.id, f, key);
  assertEquals([retry.row.outcome, retry.row.admission_id], ['admitted', held[0].row.admission_id]);
  assertEquals((await rpc('settle_ai_request', { _admission_id: retry.row.admission_id, _artifact_ref: 'ok' })).body, 'settled');
  assertEquals((await usage(u.id)).length, 1);
});
t('an abandoned reservation expires and stops holding credits', async () => {
  const u = await makeUser(); const f = F();
  const held = await Promise.all(Array.from({ length: 5 }, () => admit(u.id, f, crypto.randomUUID())));
  await patch('ai_admissions', `user_id=eq.${u.id}`, { expires_at: new Date(Date.now() - 1000).toISOString() });
  assertEquals((await admit(u.id, f, crypto.randomUUID())).row.outcome, 'admitted');
  assertEquals((await rpc('settle_ai_request', { _admission_id: held[0].row.admission_id, _artifact_ref: 'late' })).body, 'released');
  const st = (await rows('ai_admissions', `id=eq.${held[0].row.admission_id}&select=status,release_reason`)).body[0];
  assertEquals([st.status, st.release_reason], ['released', 'expired']);
});
t('gate cost: a 3-credit feature needs 3 free credits and holds them', async () => {
  const u = await makeUser(); const f = F();
  assertEquals((await admit(u.id, f, 'a', { _gate_cost: 3 })).row.cost, 3);
  assertEquals((await admit(u.id, f, 'b', { _gate_cost: 3 })).row.outcome, 'exhausted');
  assertEquals((await admit(u.id, f, 'c')).row.outcome, 'admitted');
  assertEquals((await admit(u.id, f, 'd')).row.outcome, 'admitted');
  assertEquals((await admit(u.id, f, 'e')).row.outcome, 'exhausted');
});
t('purchased credits extend the balance exactly', async () => {
  const u = await makeUser(); const f = F();
  await insert('credit_ledger', { user_id: u.id, delta: 2, reason: 'test pack', environment: 'live' });
  assertEquals(tally(await Promise.all(Array.from({ length: 10 }, () => admit(u.id, f, crypto.randomUUID())))), { admitted: 7, exhausted: 3 });
});
t('included usage is admitted without credits, records no charge, and is still capped', async () => {
  const u = await makeUser(); const f = F();
  await insert('ai_budgets', { feature: f, user_daily_cap: 3, unlimited_daily_cap: 3, global_daily_cap: 100 });
  try {
    const out = await Promise.all(Array.from({ length: 9 }, () => admit(u.id, f, crypto.randomUUID(), { _mode: 'included' })));
    assertEquals(tally(out), { admitted: 3, user_cap: 6 });
    for (const o of out.filter(o => o.row.outcome === 'admitted')) await rpc('settle_ai_request', { _admission_id: o.row.admission_id, _artifact_ref: null });
    assertEquals((await usage(u.id)).length, 0);
    assertEquals(tally(await Promise.all(Array.from({ length: 5 }, () => admit(u.id, f, crypto.randomUUID())))), { user_cap: 5 });
  } finally { await remove('ai_budgets', `feature=eq.${f}`); }
});
t('explicit unlimited accounts skip credits but obey their operational cap', async () => {
  const u = await makeUser({ admin: true }); const f = F();
  await insert('ai_budgets', { feature: f, user_daily_cap: 1, unlimited_daily_cap: 4, global_daily_cap: 100 });
  try {
    assertEquals(tally(await Promise.all(Array.from({ length: 12 }, () => admit(u.id, f, crypto.randomUUID())))), { admitted: 4, user_cap: 8 });
  } finally { await remove('ai_budgets', `feature=eq.${f}`); }
});
t('the feature budget holds across different members at once', async () => {
  const f = F(); const users = await Promise.all(Array.from({ length: 4 }, () => makeUser({ chart: false })));
  await insert('ai_budgets', { feature: f, user_daily_cap: 5, unlimited_daily_cap: 5, global_daily_cap: 6 });
  try {
    const out = await Promise.all(users.flatMap(u => Array.from({ length: 4 }, () => admit(u.id, f, crypto.randomUUID()))));
    const tl = tally(out);
    assertEquals(tl.admitted, 6); assertEquals(tl.global_cap, 10);
  } finally { await remove('ai_budgets', `feature=eq.${f}`); }
});
t('provider spend counts against the daily cap even when the customer is not charged', async () => {
  const u = await makeUser(); const f = F();
  await insert('ai_budgets', { feature: f, user_daily_cap: 2, unlimited_daily_cap: 2, global_daily_cap: 100 });
  try {
    for (let i = 0; i < 2; i++) {
      const a = await admit(u.id, f, `k${i}`);
      assertEquals((await rpc('mark_ai_provider', { _admission_id: a.row.admission_id, _state: 'started' })).body, true);
      await rpc('mark_ai_provider', { _admission_id: a.row.admission_id, _state: 'interrupted' });
      await rpc('release_ai_request', { _admission_id: a.row.admission_id, _reason: 'interrupted' });
    }
    assertEquals((await usage(u.id)).length, 0);
    assertEquals((await admit(u.id, f, 'k9')).row.outcome, 'user_cap');
    const ex = (await rpc('admin_ai_admission_exceptions', {})).body as { feature: string; kind: string }[];
    assertEquals(ex.filter(e => e.feature === f).map(e => e.kind), ['provider_spend_not_charged', 'provider_spend_not_charged']);
  } finally { await remove('ai_budgets', `feature=eq.${f}`); }
});
t('a disabled feature admits nobody', async () => {
  const u = await makeUser({ admin: true }); const f = F();
  await insert('ai_budgets', { feature: f, enabled: false, user_daily_cap: 5, unlimited_daily_cap: 5, global_daily_cap: 5 });
  try { assertEquals((await admit(u.id, f, 'k')).row.outcome, 'disabled'); } finally { await remove('ai_budgets', `feature=eq.${f}`); }
});
t('empty and invalid requests are refused without a reservation', async () => {
  const u = await makeUser(); const f = F();
  for (const args of [{ _user_id: u.id, _feature: '', _key: 'k' }, { _user_id: u.id, _feature: f, _key: '' }, { _user_id: u.id, _feature: f, _key: 'x'.repeat(201) },
    { _user_id: u.id, _feature: f, _key: 'k', _mode: 'free' }, { _user_id: u.id, _feature: f, _key: 'k', _gate_cost: 0 }, { _user_id: u.id, _feature: f, _key: 'k', _gate_cost: -3 },
    { _user_id: '00000000-0000-4000-8000-00000000dead', _feature: f, _key: 'k' }]) {
    const r = await rpc('admit_ai_request', args);
    assertEquals(r.body?.[0]?.outcome, 'invalid', JSON.stringify(args));
  }
  assertEquals(((await rows('ai_admissions', `user_id=eq.${u.id}&select=id`)).body as unknown[]).length, 0);
  assertEquals((await rpc('settle_ai_request', { _admission_id: crypto.randomUUID(), _artifact_ref: 'x' })).body, 'missing');
});
t('a plan that ends mid-request cannot be used for the next request (membership change)', async () => {
  const u = await makeUser({ plan: 'full' }); const f = F();
  await insert('ai_usage', Array.from({ length: 20 }, () => ({ user_id: u.id, feature: 'oracle' })));
  assertEquals((await admit(u.id, f, 'paid')).row.outcome, 'admitted');
  await remove('plan_grants', `user_id=eq.${u.id}`);
  assertEquals((await admit(u.id, f, 'after-cancel')).row.outcome, 'exhausted');
});
t('permissions: members and signed-out callers cannot admit, settle, release or read budgets', async () => {
  const u = await makeUser(); const f = F();
  const a = await admit(u.id, f, 'k');
  for (const token of [null, u.token]) {
    for (const [fn, args] of [['admit_ai_request', { _user_id: u.id, _feature: f, _key: 'z' }], ['settle_ai_request', { _admission_id: a.row.admission_id, _artifact_ref: 'x' }],
      ['release_ai_request', { _admission_id: a.row.admission_id, _reason: 'x' }], ['mark_ai_provider', { _admission_id: a.row.admission_id, _state: 'started' }],
      ['effective_entitlement', { _user_id: u.id }], ['admin_ai_admission_exceptions', {}]] as const) {
      const r = await rpcAs(token, fn, args);
      assert(r.status === 401 || r.status === 403 || r.status === 404 || (r.status === 400 && /not allowed/i.test(JSON.stringify(r.body))), `${fn} as ${token ? 'member' : 'signed-out'} → ${r.status}`);
    }
  }
  assertEquals((await rows('ai_admissions', `id=eq.${a.row.admission_id}&select=status,provider_calls`)).body[0], { status: 'reserved', provider_calls: 0 });
});
t('entitlement: founder edition ownership grants neither admin nor another edition; admin grants no edition', async () => {
  const founder = await makeUser({ chart: false }); const adminUser = await makeUser({ admin: true, chart: false }); const paid = await makeUser({ plan: 'creator', chart: false }); const free = await makeUser({ chart: false });
  await insert('edition_access', { email: founder.email, edition: 'zac' });
  const e = async (id: string) => (await rpc('effective_entitlement', { _user_id: id })).body[0];
  assertEquals(await e(founder.id), { tier: 'free', paid: false, is_admin: false, shared_space: false, unlimited: false, editions: ['zac'] });
  assertEquals(await e(adminUser.id), { tier: 'free', paid: true, is_admin: true, shared_space: false, unlimited: true, editions: [] });
  assertEquals(await e(paid.id), { tier: 'creator', paid: true, is_admin: false, shared_space: false, unlimited: false, editions: [] });
  assertEquals(await e(free.id), { tier: 'free', paid: false, is_admin: false, shared_space: false, unlimited: false, editions: [] });
  assertEquals((await rpc('effective_entitlement', { _user_id: '00000000-0000-4000-8000-00000000dead' })).body, []);
});
