// Admin growth reports (month-by-month subscribers, sign-up retention) with fictional accounts and subscriptions only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { cleanup, insert, LOCAL, makeUser, remove, rpcAs } from './testing/local.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { try { await fn(); } finally { await remove('billing_subscriptions', 'stripe_subscription_id=like.fixture_growth_*'); await cleanup(); } } });
const monthStart = (back: number) => { const n = new Date(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() - back, 1)); };
const iso = (d: Date) => d.toISOString();
const count = (list: any[], month: Date, price: string) => Number(list.find(r => r.month === iso(month).slice(0, 10) && r.price_id === price)?.active ?? 0);

t('growth reports: only an admin can run them', async () => {
  const member = await makeUser();
  for (const [name, args] of [['admin_growth_monthly', { _months: 3 }], ['admin_signup_retention', {}]] as const) {
    assert((await rpcAs(member.token, name, args)).status >= 400, `${name} must refuse a member`);
    assert((await rpcAs(null, name, args)).status >= 400, `${name} must refuse a signed-out caller`);
  }
});

t('growth reports: a subscription counts in each month it was still running at month end; test-mode ones never count', async () => {
  const admin = await makeUser({ admin: true }); const buyer = await makeUser();
  const before = (await rpcAs(admin.token, 'admin_growth_monthly', { _months: 4 })).body as any[];
  const base = { user_id: buyer.id, stripe_customer_id: 'fixture_customer', product_id: 'fixture_product', cancel_at_period_end: false };
  const midTwoBack = new Date(monthStart(2).getTime() + 5 * 864e5), midOneBack = new Date(monthStart(1).getTime() + 5 * 864e5);
  await insert('billing_subscriptions', [
    // started two months ago, still running
    { ...base, stripe_subscription_id: 'fixture_growth_running', price_id: 'pro_monthly', status: 'active', environment: 'live', created_at: iso(midTwoBack), updated_at: iso(midTwoBack), current_period_end: null },
    // started two months ago, ended during last month
    { ...base, stripe_subscription_id: 'fixture_growth_ended', price_id: 'cosmic_monthly', status: 'canceled', environment: 'live', created_at: iso(midTwoBack), updated_at: iso(midOneBack), current_period_end: iso(midOneBack) },
    // test mode: never counted
    { ...base, stripe_subscription_id: 'fixture_growth_test', price_id: 'pro_monthly', status: 'active', environment: 'sandbox', created_at: iso(midTwoBack), updated_at: iso(midTwoBack), current_period_end: null },
  ]);
  const after = (await rpcAs(admin.token, 'admin_growth_monthly', { _months: 4 })).body as any[];
  const delta = (back: number, price: string) => count(after, monthStart(back), price) - count(before, monthStart(back), price);
  assertEquals([delta(3, 'pro_monthly'), delta(2, 'pro_monthly'), delta(1, 'pro_monthly'), delta(0, 'pro_monthly')], [0, 1, 1, 1]);
  assertEquals([delta(3, 'cosmic_monthly'), delta(2, 'cosmic_monthly'), delta(1, 'cosmic_monthly'), delta(0, 'cosmic_monthly')], [0, 1, 0, 0]);
});

t('growth reports: retention gives the four checkpoints with counts only, and retained never exceeds eligible', async () => {
  const admin = await makeUser({ admin: true });
  const r = await rpcAs(admin.token, 'admin_signup_retention', {});
  assertEquals(r.status, 200);
  const list = r.body as any[];
  assertEquals(list.map(x => x.months), [1, 3, 6, 12]);
  for (const row of list) { assertEquals(Object.keys(row).sort(), ['eligible', 'months', 'retained']); assert(Number(row.retained) <= Number(row.eligible)); }
});
