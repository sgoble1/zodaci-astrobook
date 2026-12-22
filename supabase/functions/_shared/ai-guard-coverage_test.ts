// Every backend function that can reach an AI service holds credits and budget first (admitAi) and never writes a
// usage row itself. Reads the source only: no database, account or network.
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';

const root = new URL('../', import.meta.url);
const PROVIDER = /createResponsesCall\(|plainResponseStream\(|plainResponse\(|speakAll\(|\/images\/generations|\/audio\/speech|GATEWAY_URL|ai\.gateway\.lovable\.dev/;
const sources: Record<string, string> = {};
for await (const d of Deno.readDir(root)) {
  if (!d.isDirectory || d.name.startsWith('_')) continue;
  try { sources[d.name] = await Deno.readTextFile(new URL(`${d.name}/index.ts`, root)); } catch { /* no entrypoint */ }
}
const ai = Object.entries(sources).filter(([, src]) => PROVIDER.test(src)).map(([name]) => name).sort();

Deno.test('the list of functions that can reach an AI service is the known one', () => {
  assertEquals(ai, ['ask-sources', 'book-cover', 'chart-portrait', 'comic-art', 'context-extract', 'creator-studio', 'dream-reading', 'edition-correct', 'generate-page', 'make-podcast', 'observatory-consult', 'photo-character', 'social-counselor', 'therapy-chat', 'topic-readings', 'workbook-feedback']);
});
for (const name of ai) Deno.test(`${name}: holds credits and budget before its first AI call and never records usage itself`, () => {
  const src = sources[name];
  const admit = src.indexOf('admitAi('); const first = src.slice(src.indexOf('Deno.serve')).search(PROVIDER) + src.indexOf('Deno.serve');
  assert(admit > 0, 'no admission');
  assert(admit < first, 'an AI call appears before the admission');
  assert(!/from\(['"]ai_usage['"]\)\s*\.insert/.test(src), 'writes ai_usage directly');
});
