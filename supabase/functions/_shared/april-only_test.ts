// F3: the April-only rule (no Shane, relationship or family-lineage material on April's own pages) runs on the server
// with the same rule the browser uses. It only ever removes passages; it never opens anything. Fictional text only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { APRIL_ONLY_EMPTY, aprilOnlyPassages, outsideAprilOnly } from './april-only.ts';
import { cleanup, insert, LOCAL, makeUser } from './testing/local.ts';
import { post, postJson, provider } from './testing/harness.ts';
import { fixtureSources, reviseDoc, RHYTHM } from './testing/sources.ts';

const p = (text: string, source = 'Masterbook', loc = 'Part I') => ({ n: 1, source, loc, text });
Deno.test('the rule matches the browser rule exactly', async () => {
  const app = await Deno.readTextFile(new URL('../../../src/lib/corpus.ts', import.meta.url));
  const shane = app.match(/export const SHANE_RE = (\/.*\/i);/)?.[1];
  const server = await Deno.readTextFile(new URL('./april-only.ts', import.meta.url));
  assert(shane && server.includes(`export const SHANE_RE = ${shane};`), 'the two copies of the rule differ');
  assert(app.includes("!SHANE_RE.test(p.text + ' ' + p.source + ' ' + p.loc) && !/relationship/i.test(p.source)"));
});
Deno.test('passages about Shane, synastry, lineage or from a relationship document are removed; everything else is kept in order', () => {
  for (const bad of [p('Shane appears here.'), p('Their synastry shows a pull.'), p('A composite chart is drawn.'), p('An ancestral pattern.'), p('The family lineage is long.'), p('Plain text', 'Relationship Notes'), p('Plain text', 'Masterbook', 'Shane · Venus')]) assert(outsideAprilOnly(bad), JSON.stringify(bad));
  for (const ok of [p('The Moon keeps a steady rhythm.'), p('Relationship to work is steady.'), p('Plain', 'Masterbook', 'Relationships')]) assert(!outsideAprilOnly(ok), JSON.stringify(ok));
  const list = [{ ...p('One.'), n: 1 }, { ...p('Shane.'), n: 2 }, { ...p('Three.'), n: 3 }];
  assertEquals(aprilOnlyPassages(list).map(x => x.n), [1, 3]);
});

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); fixtureSources(); try { await fn(); } finally { await cleanup(); } } });
const SHANE_TEXT = 'A second chapter about Shane and the synastry between two charts.';
const ask = (href: string, text: string, n = 1) => ({ n, source: 'x', loc: 'y', text, href });
const sent = () => provider.calls.map(c => c.body).join('\n');
const openApril = (u: { email: string }) => insert('edition_shares', { edition: 'april', scope: 'edition', recipient_email: u.email });

t('workbook feedback and episodes: a passage outside the rule never reaches the writer even when the browser sends it; allowed passages still do', async () => {
  reviseDoc('masterbook', 'mb-02.md', `### Tides\n\n${SHANE_TEXT}`);
  const u = await makeUser({ plan: 'full' }); await openApril(u);
  const both = [ask('/masterbook/mb-01', RHYTHM, 1), ask('/masterbook/mb-02', SHANE_TEXT, 2)];
  const fb = await postJson('workbook-feedback', u.token, { tool: 'prompt', answer: 'I kept a steady routine this week and it helped me.', passages: both });
  assertEquals(fb.status, 200, JSON.stringify(fb.body));
  assert(sent().includes(RHYTHM)); assert(!sent().includes('synastry between two charts'));
  provider.reset();
  // only excluded passages: refused before any hold or provider call
  const none = await postJson('make-podcast', u.token, { topic: 'Rhythm', passages: [ask('/masterbook/mb-02', SHANE_TEXT, 1)] });
  assertEquals([none.status, none.body.error], [400, APRIL_ONLY_EMPTY]);
  assertEquals(provider.count(), 0);
});

t('source answers: the rule applies when the page asks for it, and the open question page keeps what the reader is authorised for', async () => {
  reviseDoc('masterbook', 'mb-02.md', `### Tides\n\n${SHANE_TEXT}`);
  const u = await makeUser({ plan: 'full' }); await openApril(u);
  const both = [ask('/masterbook/mb-01', RHYTHM, 1), ask('/masterbook/mb-02', SHANE_TEXT, 2)];
  const theme = await post('ask-sources', u.token, { question: 'Summarise this theme.', passages: both, aprilOnly: true });
  await theme.text();
  assertEquals(theme.status, 200);
  assert(sent().includes(RHYTHM)); assert(!sent().includes('synastry between two charts'));
  provider.reset();
  const open = await post('ask-sources', u.token, { question: 'What do the sources say?', passages: both });
  await open.text();
  assertEquals(open.status, 200);
  assert(sent().includes('synastry between two charts')); // unchanged: the open question page is not an April-only page
  provider.reset();
  const bad = await postJson('ask-sources', u.token, { question: 'Summarise.', passages: both, aprilOnly: 'yes' });
  assertEquals(bad.status, 400);
});
