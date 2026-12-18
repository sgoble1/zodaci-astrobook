// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { admissionRow, admitAi, requestKey, settleAi, UNCHECKED, withProvider } from './ai-admission.ts';
import { entitlementRow, effectiveEntitlement, hasPaidAccess } from './entitlement.ts';
import { classifyPassages, decideScope, sourceTruthRules, validPassages } from './source-scope.ts';
import { knowledgeBlock, LIMITS, selectSources } from './source-selection.ts';
import { imageDone, trackStream } from './stream-settlement.ts';

const ID = '00000000-0000-4000-8000-000000000001';
const client = (result: unknown) => { const calls: any[] = []; return { calls, rpc: (n: string, a: unknown) => { calls.push([n, a]); return typeof result === 'function' ? (result as any)(n) : Promise.resolve(result); } }; };

Deno.test('admission fails closed on every unreadable answer', async () => {
  const bad: unknown[] = [{ data: null, error: null }, { data: [], error: null }, { data: {}, error: null }, { data: [{}, {}], error: null }, { data: [null], error: null },
    { data: [{ outcome: 'admitted' }], error: null }, { data: [{ outcome: 'admitted', admission_id: 'x', cost: 1 }], error: null }, { data: [{ outcome: 'admitted', admission_id: ID, cost: -1 }], error: null },
    { data: [{ outcome: 'admitted', admission_id: ID, cost: NaN }], error: null }, { data: [{ outcome: 'approved', admission_id: ID, cost: 1 }], error: null }, { data: [{ outcome: 'admitted', admission_id: ID, cost: '1' }], error: null },
    { data: [{ outcome: 'admitted', admission_id: ID, cost: 1 }], error: { code: 'X' } }, undefined, null, () => Promise.reject(new Error('net')), () => { throw new Error('sync'); }];
  for (const r of bad) {
    const a = await admitAi(client(r), { userId: ID, feature: 'oracle', key: 'k' });
    assertEquals([a.ok, (a as any).status, (a as any).error], [false, 402, UNCHECKED], JSON.stringify(r));
  }
  for (const o of [{ userId: '', feature: 'oracle', key: 'k' }, { userId: 'not-a-uuid', feature: 'oracle', key: 'k' }, { userId: ID, feature: ' ', key: 'k' }, { userId: ID, feature: 'oracle', key: '' }, { userId: ID, feature: 'oracle', key: 'k', gateCost: 0 }, { userId: ID, feature: 'oracle', key: 'k', gateCost: 1.5 }]) {
    const c = client({ data: [{ outcome: 'admitted', admission_id: ID, cost: 1 }], error: null });
    assertEquals((await admitAi(c, o as any)).ok, false); assertEquals(c.calls.length, 0);
  }
});
Deno.test('admission outcomes map to the right refusals', () => {
  assertEquals(admissionRow([{ outcome: 'admitted', admission_id: ID, cost: 3 }], 3), { ok: true, id: ID, cost: 3 });
  const st = (o: Record<string, unknown>) => { const a = admissionRow([o], 2) as any; return [a.ok, a.status, a.outcome]; };
  assertEquals(st({ outcome: 'exhausted', allowance: 60 }), [false, 402, 'exhausted']);
  assertEquals((admissionRow([{ outcome: 'exhausted', allowance: 60 }], 2) as any).error, "You've used this month's 60 AI credits. They refresh on the 1st, or upgrade for more.");
  assertEquals(st({ outcome: 'user_cap' }), [false, 429, 'user_cap']);
  assertEquals(st({ outcome: 'global_cap' }), [false, 429, 'global_cap']);
  assertEquals(st({ outcome: 'disabled' }), [false, 503, 'disabled']);
  assertEquals(st({ outcome: 'in_progress', admission_id: ID }), [false, 409, 'in_progress']);
  assertEquals((admissionRow([{ outcome: 'replay', admission_id: ID, artifact_ref: 'page-1' }], 2) as any).replay, 'page-1');
  assertEquals(st({ outcome: 'invalid' }), [false, 402, 'invalid']);
});
Deno.test('admission passes the gate cost and defaults to credit mode', async () => {
  const c = client({ data: [{ outcome: 'admitted', admission_id: ID, cost: 3 }], error: null });
  await admitAi(c, { userId: ID, feature: 'chart-portrait', key: 'k' });
  assertEquals(c.calls[0][1], { _user_id: ID, _feature: 'chart-portrait', _key: 'k', _mode: 'credits', _gate_cost: 3, _snapshot: {}, _ttl_seconds: 900 });
});
Deno.test('settlement retries once, never throws, and only reports charged when the database says so', async () => {
  let n = 0;
  assertEquals(await settleAi(client(() => (++n === 1 ? Promise.reject(new Error('x')) : Promise.resolve({ data: 'settled', error: null }))), ID, 'a'), 'settled');
  assertEquals(await settleAi(client({ data: null, error: { code: 'X' } }), ID, 'a'), 'error');
  assertEquals(await settleAi(client({ data: 'released', error: null }), ID, 'a'), 'released');
  assertEquals(await settleAi(client({ data: true, error: null }), ID, 'a'), 'error');
});
Deno.test('no provider call is made once the hold is gone', async () => {
  let spent = 0;
  let threw = false;
  try { await withProvider(client({ data: false, error: null }), ID, async () => { spent++; }); } catch { threw = true; }
  assertEquals([threw, spent], [true, 0]);
  const c = client({ data: true, error: null });
  try { await withProvider(c, ID, () => Promise.reject(Object.assign(new Error('gone'), { name: 'AbortError' }))); } catch { /* expected */ }
  assertEquals(c.calls.map((x: any) => x[1]._state), ['started', 'interrupted']);
});
Deno.test('request keys: header wins, derived keys are stable in a window, conversational turns are unique', async () => {
  const req = (h?: string) => new Request('http://t', { headers: h ? { 'Idempotency-Key': h } : {} });
  assertEquals(await requestKey(req('client-key-123'), ['a']), 'h:client-key-123');
  const a = await requestKey(req(), ['f', 'topic', null], 1_000_000); const b = await requestKey(req(), ['f', 'topic', undefined], 1_050_000);
  assertEquals(a, b); assert(a.startsWith('d:'));
  assert(a !== await requestKey(req(), ['f', 'other', null], 1_000_000));
  assert(a !== await requestKey(req(), ['f', 'topic', null], 1_000_000 + 600_000));
  assert((await requestKey(req('bad key!'), ['f'], 1)).startsWith('d:'));
  assert(await requestKey(req(), null) !== await requestKey(req(), null));
});

const ent = (o: Record<string, unknown> = {}) => [{ tier: 'free', paid: false, is_admin: false, shared_space: false, unlimited: false, editions: [], ...o }];
Deno.test('entitlement fails closed and never lets edition ownership imply admin or paid', async () => {
  for (const bad of [null, [], {}, [ent()[0], ent()[0]], ent({ tier: 'vip' }), ent({ paid: 'true' }), ent({ editions: null }), ent({ editions: [1] }), ent({ paid: true }), ent({ is_admin: true }), ent({ unlimited: true }), ent({ tier: 'full' })]) assertEquals(entitlementRow(bad), null, JSON.stringify(bad));
  const founder = entitlementRow(ent({ editions: ['zac'] }))!;
  assertEquals([founder.paid, founder.isAdmin, founder.unlimited, founder.editions], [false, false, false, ['zac']]);
  const adminOnly = entitlementRow(ent({ is_admin: true, paid: true, unlimited: true }))!;
  assertEquals([adminOnly.isAdmin, adminOnly.editions], [true, []]);
  assertEquals(hasPaidAccess(null), false);
  assertEquals(await effectiveEntitlement(client({ data: null, error: { code: 'X' } }), ID), null);
  assertEquals(await effectiveEntitlement(client(() => Promise.reject(new Error('x'))), ID), null);
  assertEquals((await effectiveEntitlement(client({ data: ent({ tier: 'creator', paid: true }), error: null }), ID))?.tier, 'creator');
});

const P = (href?: string, n = 1) => ({ n, source: 'Masterbook', loc: 'Part I', text: 'Passage text', ...(href ? { href } : {}) });
const UP = '11111111-1111-4111-8111-111111111111';
Deno.test('source scope: whole-edition access, shared chapters and own uploads are separated; everything else is refused', () => {
  const none = { edition: false, sharedChapters: [], ownedUploads: [] };
  assertEquals(decideScope(none, []), { kind: 'chart' });
  assertEquals(decideScope({ ...none, edition: true }, [P()])?.kind, 'edition');
  assertEquals(decideScope(none, [P()]), null);                                   // unverifiable passage
  assertEquals(decideScope(none, [P('/masterbook/mb-01')]), null);                // chapter not shared with this reader
  assertEquals(decideScope({ ...none, sharedChapters: ['mb-01'] }, [P('/masterbook/mb-01#x')])?.kind, 'shared-chapters');
  assertEquals(decideScope({ ...none, sharedChapters: ['mb-01'] }, [P('/masterbook/mb-01'), P('/masterbook/mb-02', 2)]), null);
  assertEquals(decideScope({ ...none, sharedChapters: ['mb-01'] }, [P('/sources/read/doc1#u0')]), null); // library needs the whole edition
  assertEquals(decideScope({ ...none, ownedUploads: [UP] }, [P(`/masterbook/u/${UP}#s0`)])?.kind, 'own-uploads');
  assertEquals(decideScope(none, [P(`/masterbook/u/${UP}#s0`)]), null);           // someone else's upload
  assertEquals(decideScope({ edition: false, sharedChapters: ['mb-01'], ownedUploads: [UP] }, [P('/masterbook/mb-01'), P(`/masterbook/u/${UP}`, 2)]), null);
  assertEquals(classifyPassages([P('/masterbook/u/x')]).other, 1);
});
Deno.test('source scope: founder birth details reach the model only for whole-edition access, and only when asked for', () => {
  const edition: any = { kind: 'edition', edition: 'april', passages: [P()] };
  assert(sourceTruthRules(edition, { founderFacts: true }).includes('1990'));
  assert(!sourceTruthRules(edition).includes('1990'));
  for (const scope of [{ kind: 'shared-chapters', edition: 'april', passages: [P()] }, { kind: 'own-uploads', passages: [P()] }, { kind: 'chart' }] as const) {
    const t = sourceTruthRules(scope as any, { founderFacts: true });
    assert(!t.includes('1990') && !t.includes('Geneva'), scope.kind);
  }
  assert(sourceTruthRules({ kind: 'shared-chapters', edition: 'april', passages: [P()] } as any).includes('CHART TRUTH'));
});
Deno.test('passage validation refuses malformed and oversized lists', () => {
  assertEquals(validPassages(undefined), []);
  for (const bad of ['x', {}, [null], [{ n: 1, source: 's', loc: 'l' }], [{ n: 1.5, source: 's', loc: 'l', text: 't' }], [{ n: 1, source: 's', loc: 'l', text: ' ' }], [{ n: 1, source: 's', loc: 'l', text: 't', href: 'https://x' }], Array.from({ length: 41 }, () => P())]) assertEquals(validPassages(bad), null, JSON.stringify(bad).slice(0, 60));
});

Deno.test('source selection: opt-in, relevance and budgets', () => {
  const notes = [
    { id: 'a', title: 'Work', body: 'career depth ' + 'n'.repeat(2000), use_in_generation: true },
    { id: 'b', title: 'Trip', body: 'beach', use_in_generation: true },
    { id: 'c', title: 'Career secret', body: 'career', use_in_generation: false },
    { id: 'd', title: 'Career', body: 'career', use_in_generation: undefined },
  ];
  const chapters = Array.from({ length: 6 }, (_, i) => ({ id: `ch${i}`, title: `Career chapter ${i}`, content: 'c'.repeat(9000) })).concat([{ id: 'x', title: 'Gardening', content: 'roses' }]);
  const s = selectSources('Career and depth', notes, chapters);
  assertEquals(s.contexts.map(c => c.id), ['a']);
  assertEquals(s.contexts[0].text.length, LIMITS.contextChars);
  assertEquals(s.chapters.length, LIMITS.chapters);
  assert(s.chapters.every(c => c.text.length <= LIMITS.chapterChars));
  assert(s.chars <= LIMITS.totalChars);
  assert(knowledgeBlock(s).includes('[Context 1]') && knowledgeBlock(s).includes('[Chapter 3]'));
  const none = selectSources('zzz qqq', notes, chapters);
  assertEquals([none.contexts.length, none.chapters.length, none.chars], [0, 0, 0]);
  assert(knowledgeBlock(none).includes('(none relevant to this topic)'));
  assertEquals(selectSources('', notes, chapters).chars, 0);
});

const bytes = (s: string) => new TextEncoder().encode(s);
const source = (chunks: string[], fail = false) => { let i = 0; return new ReadableStream<Uint8Array>({ pull(c) { if (i < chunks.length) c.enqueue(bytes(chunks[i++])); else if (fail) c.error(new Error('cut')); else c.close(); } }, { highWaterMark: 0 }); };
async function drain(s: ReadableStream<Uint8Array>) { const r = s.getReader(); let out = ''; try { for (;;) { const { done, value } = await r.read(); if (done) break; out += new TextDecoder().decode(value); } } catch { out += '!'; } return out; }
Deno.test('stream settlement: charged only for a finished stream, exactly once', async () => {
  const log: string[] = []; const end = (marker?: string[]) => ({ marker, onComplete: () => { log.push('complete'); }, onInterrupted: (w: string) => { log.push(w); } });
  assertEquals(await drain(trackStream(source(['a', 'b']), end())), 'ab');
  assertEquals(await drain(trackStream(source(['a'], true), end())), 'a!');
  assertEquals(await drain(trackStream(source(['event: image_generation.partial_image\n', 'data: {"b64_json":"AA"}\n']), end(imageDone(true)))), 'event: image_generation.partial_image\ndata: {"b64_json":"AA"}\n');
  await drain(trackStream(source(['event: image_gener', 'ation.completed\ndata: {"b64', '_json":"AAA"}\n']), end(imageDone(true))));
  await drain(trackStream(source(['{"data":[{"b64_json":"AAA"}]}']), end(imageDone(false))));
  await drain(trackStream(source(['{"data":[]}']), end(imageDone(false))));
  const cancelled = trackStream(source(['a', 'b']), end()); const r = cancelled.getReader(); await r.read(); await r.cancel(); await r.cancel();
  assertEquals(log, ['complete', 'error', 'incomplete', 'complete', 'complete', 'incomplete', 'cancelled']);
});
