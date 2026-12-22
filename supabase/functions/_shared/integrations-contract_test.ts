// Contract, refusal and retry checks for the print, shop and payment connections, against scripted stand-ins.
// No request leaves this machine: every outside address is answered by the script below or refused.
// Keys used here are made-up test strings set for the length of a test and removed afterwards.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals, assertRejects } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { LOCAL, realFetch, remove, rows, URL_ } from './testing/local.ts';
import { handler } from './testing/harness.ts';
import { lulu, luluConfigured, luluEnv, LuluError, luluShippingLevel, verifyLuluSignature } from './lulu.ts';
import { shopifyAdmin, shopifyConfigured } from './shopify-admin.ts';
import { SHOP } from './shopify-sync-rules.ts';
import { DEFAULT_SHIPPING_LEVEL } from './lulu-rules.ts';
import { verifyWebhook } from './stripe.ts';

type Step = { match: (url: string, init?: RequestInit) => boolean; reply: () => Response };
const net = { calls: [] as { url: string; method: string; headers: Record<string, string>; body: string }[], script: [] as Step[] };
const reply = (status: number, body: unknown, text = false) => () => new Response(text ? String(body) : JSON.stringify(body), { status, headers: { 'Content-Type': text ? 'text/plain' : 'application/json' } });
const scripted = ((input: any, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (LOCAL && url.startsWith(URL_ + '/')) return realFetch(input, init);
  net.calls.push({ url, method: (init?.method ?? 'GET').toUpperCase(), headers: Object.fromEntries(new Headers(init?.headers).entries()), body: typeof init?.body === 'string' ? init.body : init?.body instanceof URLSearchParams ? init.body.toString() : '' });
  const i = net.script.findIndex(s => s.match(url, init));
  if (i < 0) return Promise.reject(new Error(`blocked outbound request in tests: ${new URL(url).host}`));
  return Promise.resolve(net.script.splice(i, 1)[0].reply());
}) as typeof fetch;
const ENV = ['LULU_CLIENT_KEY', 'LULU_CLIENT_SECRET', 'LULU_ENVIRONMENT', 'LULU_SHIPPING_LEVEL', 'SHOPIFY_ADMIN_CLIENT_ID', 'SHOPIFY_ADMIN_CLIENT_SECRET', 'SHOPIFY_ORDER_LINK_SECRET', 'SHOPIFY_DIGITAL_VARIANT_IDS', 'PAYMENTS_SANDBOX_WEBHOOK_SECRET', 'PAYMENTS_LIVE_WEBHOOK_SECRET'];
/** Runs one case with the scripted network and the given made-up settings, then puts everything back. */
async function withNet(env: Record<string, string>, fn: () => Promise<void>) {
  const before = globalThis.fetch; const saved = Object.fromEntries(ENV.map(k => [k, Deno.env.get(k)]));
  for (const k of ENV) Deno.env.delete(k); for (const [k, v] of Object.entries(env)) Deno.env.set(k, v);
  net.calls = []; net.script = []; globalThis.fetch = scripted;
  try { await fn(); } finally { globalThis.fetch = before; for (const k of ENV) { if (saved[k] === undefined) Deno.env.delete(k); else Deno.env.set(k, saved[k]!); } }
}
const pure = (name: string, fn: () => Promise<void>) => Deno.test({ name, sanitizeOps: false, sanitizeResources: false, fn });
const local = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn });
const on = (part: string) => (url: string) => url.includes(part);
const hmac = async (secret: string, data: string | Uint8Array, out: 'hex' | 'b64') => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, typeof data === 'string' ? new TextEncoder().encode(data) : data));
  return out === 'hex' ? [...mac].map(b => b.toString(16).padStart(2, '0')).join('') : btoa(String.fromCharCode(...mac));
};
const LULU = { LULU_CLIENT_KEY: 'test-key', LULU_CLIENT_SECRET: 'test-secret' };

// ---------- Printing (Lulu) ----------
pure('printing: the test environment is the default, and only the exact word switches to live printing', async () => {
  await withNet({}, async () => { assertEquals([luluEnv(), luluConfigured(), luluShippingLevel()], ['sandbox', false, DEFAULT_SHIPPING_LEVEL]); });
  for (const v of ['Production ', 'production']) await withNet({ LULU_ENVIRONMENT: v }, async () => { assertEquals(luluEnv(), 'production'); });
  for (const v of ['prod', 'live', 'true', '1', 'production-eu', '']) await withNet({ LULU_ENVIRONMENT: v }, async () => { assertEquals(luluEnv(), 'sandbox'); });
  await withNet({ ...LULU, LULU_SHIPPING_LEVEL: 'teleport' }, async () => { assertEquals([luluConfigured(), luluShippingLevel()], [true, DEFAULT_SHIPPING_LEVEL]); });
});
pure('printing: without keys nothing is sent and the answer says the connection is not set up', async () => {
  await withNet({}, async () => {
    const e = await assertRejects(() => lulu('/print-jobs/', {}, 'sandbox'), LuluError) as LuluError;
    assertEquals([e.status, net.calls.length], [503, 0]);
  });
});
pure('printing: signs in once to the test address, reuses the sign-in, and never touches the live address', async () => {
  await withNet(LULU, async () => {
    net.script = [{ match: on('/openid-connect/token'), reply: reply(200, { access_token: 'tok-1', expires_in: 3600 }) }, { match: on('/print-jobs/1'), reply: reply(200, { id: 1 }) }, { match: on('/print-jobs/2'), reply: reply(200, { id: 2 }) }];
    assertEquals(await lulu('/print-jobs/1', {}, 'sandbox'), { id: 1 }); assertEquals(await lulu('/print-jobs/2', {}, 'sandbox'), { id: 2 });
    assertEquals(net.calls.map(c => new URL(c.url).pathname), ['/auth/realms/glasstree/protocol/openid-connect/token', '/print-jobs/1', '/print-jobs/2']);
    assert(net.calls.every(c => new URL(c.url).host === 'api.sandbox.lulu.com'));
    assertEquals(net.calls[0].headers.authorization, `Basic ${btoa('test-key:test-secret')}`);
    assertEquals(net.calls[1].headers.authorization, 'Bearer tok-1');
  });
});
pure('printing: wrong keys, an outage and a refused order each give a clear, different answer; nothing is retried blindly', async () => {
  await withNet({ LULU_CLIENT_KEY: 'bad', LULU_CLIENT_SECRET: 'bad' }, async () => {
    net.script = [{ match: on('/token'), reply: reply(401, { error: 'invalid_client' }) }];
    const e = await assertRejects(() => lulu('/print-jobs/', {}, 'production'), LuluError) as LuluError;
    assertEquals(e.status, 401); assert(e.message.includes('rejected the client key'));
    net.script = [{ match: on('/token'), reply: reply(503, 'down', true) }];
    assertEquals((await assertRejects(() => lulu('/print-jobs/', {}, 'production'), LuluError) as LuluError).status, 502);
    net.script = [{ match: on('/token'), reply: reply(200, { nothing: true }) }];
    assertEquals((await assertRejects(() => lulu('/print-jobs/', {}, 'production'), LuluError) as LuluError).status, 502);
    assertEquals(net.calls.length, 3);
  });
  await withNet({ LULU_CLIENT_KEY: 'k2', LULU_CLIENT_SECRET: 's2', LULU_ENVIRONMENT: 'sandbox' }, async () => {
    net.script = [{ match: on('/token'), reply: reply(200, { access_token: 'tok-2', expires_in: 3600 }) }, { match: on('/print-jobs/'), reply: reply(400, { shipping_address: { detail: 'postcode is not valid' } }) },
      { match: on('/print-jobs/'), reply: reply(500, '<html>oops</html>', true) }];
    // a different environment than the cached sign-in above forces a new sign-in
    const refused = await assertRejects(() => lulu('/print-jobs/', { method: 'POST', body: { x: 1 } }, 'production'), LuluError) as LuluError;
    assertEquals(refused.status, 400); assert(refused.message.includes('postcode is not valid'), refused.message);
    const down = await assertRejects(() => lulu('/print-jobs/', { method: 'POST', body: { x: 1 } }, 'production'), LuluError) as LuluError;
    assertEquals(down.status, 502); assert(!down.message.includes('<html>'), down.message);
    assertEquals(net.calls.filter(c => c.method === 'POST' && c.url.endsWith('/print-jobs/')).length, 2, 'one request per call: an order is never sent twice by itself');
  });
});
pure('printing: a sign-in the printer no longer accepts is renewed once, then the request is sent again; a second refusal is reported', async () => {
  await withNet({ LULU_CLIENT_KEY: 'k3', LULU_CLIENT_SECRET: 's3' }, async () => {
    net.script = [{ match: on('/token'), reply: reply(200, { access_token: 'old', expires_in: 3600 }) }, { match: on('/print-jobs/9'), reply: reply(401, { detail: 'token expired' }) },
      { match: on('/token'), reply: reply(200, { access_token: 'new', expires_in: 3600 }) }, { match: on('/print-jobs/9'), reply: reply(200, { id: 9 }) }];
    assertEquals(await lulu('/print-jobs/9', {}, 'sandbox'), { id: 9 });
    assertEquals(net.calls.map(c => c.headers.authorization?.split(' ')[0]), ['Basic', 'Bearer', 'Basic', 'Bearer']);
    assertEquals(net.calls[3].headers.authorization, 'Bearer new');
    net.script = [{ match: on('/print-jobs/9'), reply: reply(401, {}) }, { match: on('/token'), reply: reply(200, { access_token: 'newer', expires_in: 3600 }) }, { match: on('/print-jobs/9'), reply: reply(401, {}) }];
    assertEquals((await assertRejects(() => lulu('/print-jobs/9', {}, 'sandbox'), LuluError) as LuluError).status, 401);
    assertEquals(net.script.length, 0, 'renewed exactly once');
  });
});
pure('printing notices: only a body signed with the secret is accepted, in either spelling; a changed body, a missing signature or a missing secret is refused', async () => {
  const body = JSON.stringify({ topic: 'PRINT_JOB_STATUS_CHANGED', data: { id: 123 } });
  await withNet(LULU, async () => {
    assertEquals(await verifyLuluSignature(body, await hmac('test-secret', body, 'hex')), true);
    assertEquals(await verifyLuluSignature(body, (await hmac('test-secret', body, 'hex')).toUpperCase()), true);
    assertEquals(await verifyLuluSignature(body, await hmac('test-secret', body, 'b64')), true);
    for (const bad of [null, '', 'abc', await hmac('other-secret', body, 'hex'), await hmac('test-secret', body + ' ', 'hex')]) assertEquals(await verifyLuluSignature(body, bad), false);
  });
  await withNet({}, async () => { assertEquals(await verifyLuluSignature(body, await hmac('test-secret', body, 'hex')), false); });
});

// ---------- Shop (Shopify admin) ----------
pure('shop: without the app keys nothing is sent', async () => {
  await withNet({}, async () => { assertEquals(shopifyConfigured(), false); await assertRejects(() => shopifyAdmin('query', {}), Error, 'credentials missing'); assertEquals(net.calls.length, 0); });
});
pure('shop: authorises with the store, asks once, renews once on a refused sign-in, and reports refusals instead of returning partial data', async () => {
  await withNet({ SHOPIFY_ADMIN_CLIENT_ID: 'id', SHOPIFY_ADMIN_CLIENT_SECRET: 'sec' }, async () => {
    const token = (t: string) => ({ match: on('/admin/oauth/access_token'), reply: reply(200, { access_token: t, expires_in: 3600 }) });
    const gql = (status: number, body: unknown) => ({ match: on('/graphql.json'), reply: reply(status, body) });
    net.script = [{ match: on('/admin/oauth/access_token'), reply: reply(502, 'bad gateway', true) }];
    await assertRejects(() => shopifyAdmin('q', {}), Error, 'authorization unavailable (502)');
    net.script = [token('t1'), gql(200, { data: { order: { id: 'gid://shopify/Order/1' } } })];
    assertEquals(await shopifyAdmin('q', { id: 1 }), { order: { id: 'gid://shopify/Order/1' } });
    assert(net.calls.every(c => new URL(c.url).host === SHOP));
    assertEquals(net.calls.at(-1)!.headers['x-shopify-access-token'], 't1');
    net.script = [gql(401, {}), token('t2'), gql(200, { data: { ok: true } })];
    assertEquals(await shopifyAdmin('q', {}), { ok: true });
    assertEquals(net.calls.at(-1)!.headers['x-shopify-access-token'], 't2');
    net.script = [gql(401, {}), token('t3'), gql(401, {})];
    await assertRejects(() => shopifyAdmin('q', {}), Error, 'request unavailable (401)');
    net.script = [gql(200, { errors: [{ message: 'access denied' }], data: { order: { id: 'partial' } } })];
    await assertRejects(() => shopifyAdmin('q', {}), Error, 'rejected the order request');
    net.script = [gql(500, 'x')];
    await assertRejects(() => shopifyAdmin('q', {}), Error, 'request unavailable (500)');
  });
});

// ---------- Payments (signed notices) ----------
const stripeSigned = async (secret: string, body: string, at = Math.floor(Date.now() / 1000)) => new Request('http://test.local/payments-webhook?env=sandbox', { method: 'POST', headers: { 'stripe-signature': `t=${at},v1=${await hmac(secret, `${at}.${body}`, 'hex')}` }, body });
const evt = (id: string, type = 'zodaci.test.ping') => JSON.stringify({ id, type, created: Math.floor(Date.now() / 1000), data: { object: { id: 'obj_test' } } });
pure('payment notices: accepted only when signed with the right secret, recent and well-formed', async () => {
  await withNet({ PAYMENTS_SANDBOX_WEBHOOK_SECRET: 'whsec_test', PAYMENTS_LIVE_WEBHOOK_SECRET: 'whsec_live_test' }, async () => {
    const body = evt('evt_test1');
    assertEquals((await verifyWebhook(await stripeSigned('whsec_test', body), 'sandbox')).id, 'evt_test1');
    await assertRejects(() => stripeSigned('whsec_other', body).then(r => verifyWebhook(r, 'sandbox')), Error, 'Invalid webhook signature');
    // a notice signed for the test environment is not accepted as a live one
    await assertRejects(() => stripeSigned('whsec_test', body).then(r => verifyWebhook(r, 'live')), Error, 'Invalid webhook signature');
    await assertRejects(() => stripeSigned('whsec_test', body, Math.floor(Date.now() / 1000) - 301).then(r => verifyWebhook(r, 'sandbox')), Error, 'too old');
    await assertRejects(() => verifyWebhook(new Request('http://t/', { method: 'POST', body }), 'sandbox'), Error, 'Missing signature');
    await assertRejects(() => verifyWebhook(new Request('http://t/', { method: 'POST', headers: { 'stripe-signature': 'nonsense' }, body }), 'sandbox'), Error, 'Invalid signature format');
    for (const bad of [JSON.stringify({ id: 'not-an-event', type: 'x', created: 1, data: { object: {} } }), JSON.stringify({ id: 'evt_ok1', type: 'x', created: 1, data: {} }), JSON.stringify({ id: 'evt_ok1', created: 1, data: { object: {} } })])
      await assertRejects(() => stripeSigned('whsec_test', bad).then(r => verifyWebhook(r, 'sandbox')));
  });
  await withNet({}, async () => { await assertRejects(() => stripeSigned('whsec_test', evt('evt_test1')).then(r => verifyWebhook(r, 'sandbox')), Error, 'not configured'); });
});

local('payment notices end to end: unsigned is refused without a record; a signed notice is recorded once; the same notice again is acknowledged and not processed twice', async () => {
  const h = await handler('payments-webhook'); const id = `evt_test${crypto.randomUUID().replace(/-/g, '')}`;
  await withNet({ PAYMENTS_SANDBOX_WEBHOOK_SECRET: 'whsec_test' }, async () => {
    try {
      assertEquals((await h(new Request('http://test.local/payments-webhook?env=sandbox', { method: 'GET' }))).status, 405);
      const odd = await h(new Request('http://test.local/payments-webhook?env=staging', { method: 'POST', body: evt(id) }));
      assertEquals([odd.status, (await odd.json()).ignored], [200, 'invalid env']);
      assertEquals((await h(new Request('http://test.local/payments-webhook?env=sandbox', { method: 'POST', body: evt(id) }))).status, 400);
      assertEquals((await h(await stripeSigned('whsec_wrong', evt(id)))).status, 400);
      assertEquals((await rows('payment_webhook_events', `event_id=eq.${id}&select=status`)).body, []);
      const first = await h(await stripeSigned('whsec_test', evt(id)));
      assertEquals([first.status, await first.json()], [200, { received: true }]);
      assertEquals((await rows('payment_webhook_events', `event_id=eq.${id}&select=status,attempts,environment,event_type`)).body, [{ status: 'processed', attempts: 1, environment: 'sandbox', event_type: 'zodaci.test.ping' }]);
      const again = await h(await stripeSigned('whsec_test', evt(id)));
      assertEquals([again.status, await again.json()], [200, { received: true, duplicate: true }]);
      assertEquals((await rows('payment_webhook_events', `event_id=eq.${id}&select=attempts`)).body, [{ attempts: 1 }]);
      assertEquals(net.calls.length, 0, 'no outside request for an event that needs none');
    } finally { await remove('payment_webhook_events', `event_id=eq.${id}`); }
  });
});

local('printing notices end to end: unsigned, oversized and unknown notices change nothing', async () => {
  const h = await handler('lulu-webhook');
  const post = async (body: string, sig: string | null) => h(new Request('http://test.local/lulu-webhook', { method: 'POST', headers: sig ? { 'Lulu-HMAC-SHA256': sig } : {}, body }));
  const count = async () => (await rows('lulu_print_jobs', 'select=id,status,updated_at&order=id')).body;
  await withNet(LULU, async () => {
    const before = JSON.stringify(await count());
    const body = JSON.stringify({ topic: 'PRINT_JOB_STATUS_CHANGED', data: { id: 987654321, status: { name: 'SHIPPED' } } });
    assertEquals((await h(new Request('http://test.local/lulu-webhook', { method: 'GET' }))).status, 405);
    assertEquals((await post(body, null)).status, 401);
    assertEquals((await post(body, await hmac('wrong', body, 'hex'))).status, 401);
    assertEquals((await post('x'.repeat(512_001), 'abc')).status, 413);
    const unknown = await post(body, await hmac('test-secret', body, 'hex'));
    assertEquals([unknown.status, await unknown.text()], [200, 'unknown job']);
    const other = JSON.stringify({ topic: 'SOMETHING_ELSE', data: { id: 1 } });
    assertEquals(await (await post(other, await hmac('test-secret', other, 'hex'))).text(), 'ignored');
    const broken = '{not json';
    assertEquals((await post(broken, await hmac('test-secret', broken, 'hex'))).status, 500);
    assertEquals(JSON.stringify(await count()), before);
    assertEquals(net.calls.length, 0);
  });
  await withNet({}, async () => { const b = '{}'; assertEquals((await post(b, await hmac('test-secret', b, 'hex'))).status, 401); });
});

local('shop notices end to end: refused when not set up, unsigned or from another store; a real-shaped notice is applied once, a failed attempt can be retried, a replay is not applied twice, and a reused delivery id with other contents is refused', async () => {
  const h = await handler('shopify-order-webhook');
  const SH = { SHOPIFY_ADMIN_CLIENT_ID: 'id', SHOPIFY_ADMIN_CLIENT_SECRET: 'shop-secret' };
  const orderNo = String(900000000000 + Math.floor(Math.random() * 1e9)); const gid = `gid://shopify/Order/${orderNo}`;
  const delivery = `test-${crypto.randomUUID()}`; const second = `test-${crypto.randomUUID()}`;
  const send = async (body: string, o: { sig?: string; shop?: string; topic?: string; delivery?: string } = {}) => h(new Request('http://test.local/shopify-order-webhook', { method: 'POST', headers: { 'X-Shopify-Hmac-Sha256': o.sig ?? await hmac('shop-secret', body, 'b64'), 'X-Shopify-Shop-Domain': o.shop ?? SHOP, 'X-Shopify-Topic': o.topic ?? 'orders/paid', 'X-Shopify-Webhook-Id': o.delivery ?? delivery }, body }));
  const body = JSON.stringify({ id: Number(orderNo) });
  const order = (updatedAt: string, status = 'PAID') => ({ data: { order: { id: gid, updatedAt, test: true, cancelledAt: null, displayFinancialStatus: status, displayFulfillmentStatus: 'UNFULFILLED', customAttributes: [], lineItems: { pageInfo: { hasNextPage: false }, nodes: [{ id: 'gid://shopify/LineItem/1', quantity: 1, variant: { id: 'gid://shopify/ProductVariant/1' } }] }, fulfillments: [] } } });
  const token = { match: on('/admin/oauth/access_token'), reply: reply(200, { access_token: 'shop-tok', expires_in: 3600 }) };
  const synced = async () => (await rows('shopify_order_sync', `shopify_order_id=eq.${encodeURIComponent(gid)}&select=financial_status,test,owner_id,provider_updated_at`)).body as any[];
  const eventState = async (d: string) => (await rows('shopify_webhook_events', `delivery_id=eq.${d}&select=state`)).body[0]?.state;
  try {
    await withNet({}, async () => { assertEquals((await send(body)).status, 503); assertEquals(net.calls.length, 0); });
    await withNet(SH, async () => {
      assertEquals((await send(body, { sig: await hmac('other', body, 'b64') })).status, 401);
      assertEquals((await send(body, { sig: 'not base64 !!' })).status, 401);
      assertEquals((await send(body, { shop: 'someone-else.myshopify.com' })).status, 400);
      assertEquals((await send(body, { topic: 'products/update' })).status, 400);
      assertEquals((await send(body, { delivery: 'short' })).status, 400);
      const noId = JSON.stringify({ id: 'abc' }); assertEquals((await send(noId)).status, 400);
      assertEquals([await eventState(delivery), net.calls.length], [undefined, 0]);
      // first attempt: the store cannot be reached -> answered 503 so the store retries; marked failed, nothing applied
      net.script = [{ match: on('/admin/oauth/access_token'), reply: reply(503, 'down', true) }];
      assertEquals((await send(body)).status, 503);
      assertEquals([await eventState(delivery), (await synced()).length], ['failed', 0]);
      // the store's retry of the same delivery now succeeds and is applied once
      net.script = [token, { match: on('/graphql.json'), reply: reply(200, order('2027-01-02T00:00:00Z')) }];
      const ok = await send(body); assertEquals([ok.status, await ok.json()], [200, { ok: true }]);
      assertEquals(await synced(), [{ financial_status: 'PAID', test: true, owner_id: null, provider_updated_at: (await synced())[0].provider_updated_at }]);
      assertEquals(await eventState(delivery), 'done');
      // replay of a finished delivery: acknowledged, the store is not asked again
      const calls = net.calls.length;
      const dup = await send(body); assertEquals([dup.status, await dup.json()], [200, { ok: true, duplicate: true }]); assertEquals(net.calls.length, calls);
      // the same delivery id carrying different contents is refused
      assertEquals((await send(JSON.stringify({ id: Number(orderNo), tampered: true }))).status, 409);
      // an older version of the order arriving later does not overwrite the newer one
      net.script = [{ match: on('/graphql.json'), reply: reply(200, order('2027-01-01T00:00:00Z', 'REFUNDED')) }];
      const stale = await send(body, { delivery: second }); assertEquals([stale.status, await stale.json()], [200, { ok: true, stale: true }]);
      assertEquals((await synced())[0].financial_status, 'PAID');
      assert(net.calls.every(c => new URL(c.url).host === SHOP));
    });
  } finally {
    await remove('shopify_webhook_events', `delivery_id=in.(${delivery},${second})`);
    await remove('shopify_order_sync', `shopify_order_id=eq.${encodeURIComponent(gid)}`);
  }
});
