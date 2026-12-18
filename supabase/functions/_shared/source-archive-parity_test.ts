/* eslint-disable @typescript-eslint/no-explicit-any, no-useless-escape */
// Every passage the reader pages can produce from the real source archive must be recognised by the server lookup,
// otherwise genuine citations would be refused. Offline: reads the bundled archive, prints counts only, never text.
// The two splitters below mirror src/lib/corpus.ts (chunk) and src/components/common/SummarisePanel.tsx (toPassages).
import { assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { resolvePassageText, sourceDocs } from './source-text.ts';

function chunk(text: string, max = 180): string[] {
  const paras = text.split(/\n{2,}|\n(?=[A-Z•\-])/).map(p => p.trim()).filter(Boolean);
  const out: string[] = []; let cur = '';
  for (const p of paras) { if ((cur + ' ' + p).split(/\s+/).length > max && cur) { out.push(cur); cur = p; } else cur = cur ? cur + '\n' + p : p; }
  if (cur) out.push(cur); return out;
}
function toPassages(text: string): string[] {
  const out: string[] = []; let buf = '';
  const flush = () => { if (buf.trim()) out.push(buf.trim()); buf = ''; };
  text.split(/\n\s*\n/).forEach(par => {
    if (par.match(/^#{2,6} (.+)/) || par.match(/<!-- page (\d+) -->/)) { flush(); return; }
    buf += par.replace(/[*>#\\]/g, '') + '\n'; if (buf.length > 900) flush();
  });
  flush(); return out;
}
Deno.test({ name: 'archive parity: every page-produced passage of the real archive is found by the server lookup', sanitizeOps: false, sanitizeResources: false, fn: async () => {
  // deno-lint-ignore no-explicit-any
  const sb = {} as any; let total = 0; const refused: string[] = [];
  const check = async (href: string, texts: string[]) => {
    for (const text of texts) { total++; const r = await resolvePassageText(sb, [{ n: 1, source: '', loc: '', text, href }]); if (!r.ok) refused.push(href); }
  };
  const chapters = JSON.parse((await sourceDocs.file('masterbook', 'index.json'))!) as { id: string }[];
  for (const e of chapters) {
    const md = await sourceDocs.file('masterbook', `${e.id}.md`);
    if (md === null) { refused.push(`missing ${e.id}`); continue; }
    const texts = toPassages(md);
    if (!/^(c|v2|cmp)-/.test(e.id)) md.split(/\n(?=### )/).forEach(blk => chunk(blk.replace(/[*>#\\]/g, '')).forEach(t => texts.push(t, t.slice(0, 1400))));
    await check(`/masterbook/${e.id}`, texts);
  }
  const docs = JSON.parse((await sourceDocs.file('library', 'index.json'))!) as { id: string }[];
  for (const d of docs) {
    const units = JSON.parse((await sourceDocs.file('library', `${d.id}.json`))!) as { text: string }[];
    for (let ui = 0; ui < units.length; ui++) await check(`/sources/read/${d.id}#u${ui}`, chunk(units[ui].text));
  }
  console.log(`archive parity: ${chapters.length} chapters, ${docs.length} documents, ${total} passages, ${refused.length} refused`);
  assertEquals([...new Set(refused)], []);
  assertEquals(total > 5000, true);
} });
