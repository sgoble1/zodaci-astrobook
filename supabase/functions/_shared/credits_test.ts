// deno-lint-ignore-file no-explicit-any
import { assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { creditCost, creditShortfall } from './credits.ts';

const USER = '00000000-0000-4000-8000-000000000001';
const row = (over: Record<string, unknown> = {}) => ({ tier: 'full', allowance: 60, used: 10, unlimited: false, ...over });
const client = (result: unknown) => {
  const calls: unknown[] = [];
  return { calls, rpc: (name: string, args: unknown) => { calls.push([name, args]); return typeof result === 'function' ? (result as any)() : Promise.resolve(result); } };
};
/** Mirrors every consumer: check, return 402 on a message, only then call the provider. */
async function guarded(result: unknown, feature = 'oracle', userId: any = USER) {
  let provider = 0;
  const short = await creditShortfall(client(result), userId, feature);
  if (!short) provider += 1;
  return { short, provider };
}

const DENIED: [string, unknown][] = [
  ['null data', { data: null, error: null }],
  ['undefined data', { data: undefined, error: null }],
  ['empty rows', { data: [], error: null }],
  ['empty object', { data: {}, error: null }],
  ['two rows (ambiguous)', { data: [row(), row({ unlimited: true })], error: null }],
  ['row is null', { data: [null], error: null }],
  ['string data', { data: 'ok', error: null }],
  ['number data', { data: 1, error: null }],
  ['boolean data', { data: true, error: null }],
  ['nested array', { data: [[row()]], error: null }],
  ['missing unlimited', { data: [{ tier: 'full', allowance: 60, used: 0 }], error: null }],
  ['missing allowance', { data: [{ tier: 'full', used: 0, unlimited: false }], error: null }],
  ['missing used', { data: [{ tier: 'full', allowance: 60, unlimited: false }], error: null }],
  ['missing tier', { data: [{ allowance: 60, used: 0, unlimited: false }], error: null }],
  ['unknown tier', { data: [row({ tier: 'vip' })], error: null }],
  ['unlimited as string', { data: [row({ unlimited: 'true' })], error: null }],
  ['unlimited as number', { data: [row({ unlimited: 1 })], error: null }],
  ['unlimited null', { data: [row({ unlimited: null })], error: null }],
  ['allowance string', { data: [row({ allowance: '60' })], error: null }],
  ['used string', { data: [row({ used: '0' })], error: null }],
  ['allowance null', { data: [row({ allowance: null })], error: null }],
  ['used null', { data: [row({ used: null })], error: null }],
  ['allowance NaN', { data: [row({ allowance: NaN })], error: null }],
  ['used NaN', { data: [row({ used: NaN })], error: null }],
  ['allowance Infinity', { data: [row({ allowance: Infinity })], error: null }],
  ['used -Infinity', { data: [row({ used: -Infinity })], error: null }],
  ['allowance negative', { data: [row({ allowance: -1 })], error: null }],
  ['used negative', { data: [row({ used: -5 })], error: null }],
  ['allowance fractional', { data: [row({ allowance: 60.5 })], error: null }],
  ['used fractional', { data: [row({ used: 0.5 })], error: null }],
  ['unlimited with malformed numbers', { data: [row({ unlimited: true, used: NaN })], error: null }],
  ['unlimited with unknown tier', { data: [row({ unlimited: true, tier: '' })], error: null }],
  ['rpc error', { data: null, error: { message: 'boom' } }],
  ['rpc error with usable data', { data: [row({ unlimited: true })], error: { message: 'boom' } }],
  ['no result object', undefined],
  ['null result object', null],
  ['rpc rejects', () => Promise.reject(new Error('network'))],
  ['rpc throws synchronously', () => { throw new Error('sync'); }],
  ['used over allowance', { data: [row({ used: 61 })], error: null }],
  ['one credit short', { data: [row({ used: 58 })], error: null }],
];

for (const [name, result] of DENIED) {
  Deno.test(`denied, zero provider calls: ${name}`, async () => {
    const feature = name === 'one credit short' ? 'book-cover-request' : 'oracle';
    const { short, provider } = await guarded(result, feature);
    assertEquals(typeof short, 'string');
    assertEquals((short as string).length > 0, true);
    assertEquals(provider, 0);
  });
}

Deno.test('denied: missing user id never reaches the database or provider', async () => {
  for (const id of ['', '   ', null, undefined, 42]) {
    const c = client({ data: [row({ unlimited: true })], error: null });
    assertEquals(typeof await creditShortfall(c, id as any, 'oracle'), 'string');
    assertEquals(c.calls.length, 0);
  }
});
Deno.test('denied: missing feature or client', async () => {
  assertEquals(typeof await creditShortfall(client({ data: [row()], error: null }), USER, ''), 'string');
  assertEquals(typeof await creditShortfall(null, USER, 'oracle'), 'string');
  assertEquals(typeof await creditShortfall({}, USER, 'oracle'), 'string');
});
Deno.test('checking failures do not leak details or claim the allowance is used up', async () => {
  const msg = await creditShortfall(client({ data: null, error: { message: 'relation secret_table' } }), USER, 'oracle');
  assertEquals(msg, "We couldn't check your AI credits just now. Please try again in a moment.");
  assertEquals(await creditShortfall(client({ data: [], error: null }), USER, 'oracle'), msg);
});

Deno.test('allowed: explicit authorized unlimited row', async () => {
  for (const tier of ['free', 'full', 'creator']) {
    assertEquals((await guarded({ data: [row({ tier, unlimited: true, allowance: 5, used: 900 })], error: null })).provider, 1);
  }
});
Deno.test('allowed: included credits remain, for each plan tier', async () => {
  assertEquals((await guarded({ data: [row({ tier: 'free', allowance: 5, used: 0 })], error: null })).short, null);
  assertEquals((await guarded({ data: [row({ tier: 'full', allowance: 60, used: 59 })], error: null })).short, null);
  assertEquals((await guarded({ data: [row({ tier: 'creator', allowance: 150, used: 100 })], error: null })).short, null);
});
Deno.test('allowed: a single row returned as an object, as the client does with .single()', async () => {
  assertEquals((await guarded({ data: row(), error: null })).short, null);
});
Deno.test('exact balance: the last credits can be spent, one more cannot', async () => {
  assertEquals(creditCost('book-cover-request'), 3);
  assertEquals((await guarded({ data: [row({ allowance: 60, used: 57 })], error: null }, 'book-cover-request')).short, null);
  assertEquals((await guarded({ data: [row({ allowance: 60, used: 59 })], error: null }, 'oracle')).short, null);
  const over = await guarded({ data: [row({ allowance: 60, used: 60 })], error: null }, 'oracle');
  assertEquals(over.short, "You've used this month's 60 AI credits. They refresh on the 1st, or upgrade for more.");
  assertEquals(over.provider, 0);
});
Deno.test('asks the database for exactly the requested member', async () => {
  const c = client({ data: [row()], error: null });
  await creditShortfall(c, USER, 'oracle');
  assertEquals(c.calls, [['credit_status', { _user_id: USER }]]);
});

// Inventory guard (the behaviour itself is proved by the handler tests against the real database):
// every function that can reach an AI provider must hold an admission first, and none may write usage rows itself.
Deno.test('inventory: every AI-calling function admits before its first provider call and never writes usage directly', async () => {
  const root = new URL('../', import.meta.url);
  const PROVIDER = ['ai.gateway.lovable.dev', 'GATEWAY_URL', 'createResponsesCall(', 'streamText(', 'speakAll('];
  const admitted: string[] = [];
  for await (const entry of Deno.readDir(root)) {
    if (!entry.isDirectory || entry.name.startsWith('_')) continue;
    let src: string;
    try { src = await Deno.readTextFile(new URL(`${entry.name}/index.ts`, root)); } catch { continue; }
    const body = src.slice(src.indexOf('Deno.serve('));
    const first = Math.min(...PROVIDER.map(m => body.indexOf(m)).filter(i => i >= 0));
    if (!Number.isFinite(first)) { assertEquals(src.includes('admitAi('), false, `${entry.name} admits but calls no provider`); continue; }
    admitted.push(entry.name);
    const admit = body.indexOf('admitAi(');
    assertEquals(admit >= 0 && admit < first, true, `${entry.name}: provider call without a prior admission`);
    assertEquals(/from\(['"]ai_usage['"]\)\.insert/.test(src), false, `${entry.name}: usage is written only by settlement`);
    assertEquals(src.includes('creditShortfall('), false, `${entry.name}: uses the old non-atomic pre-check`);
  }
  assertEquals(admitted.sort(), ['ask-sources', 'book-cover', 'chart-portrait', 'comic-art', 'context-extract', 'creator-studio', 'dream-reading', 'edition-correct', 'generate-page', 'make-podcast', 'observatory-consult', 'photo-character', 'social-counselor', 'therapy-chat', 'topic-readings', 'workbook-feedback']);
});
