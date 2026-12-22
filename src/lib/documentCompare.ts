/**
 * Compares a document the edition's owner chooses with one saved chapter, paragraph by paragraph. Everything runs on
 * the owner's device: the document is never uploaded and the chapter is never changed. Only fingerprints and counts
 * are offered for the saved record.
 */
export type CompareRow = { kind: 'same' | 'changed' | 'only-document' | 'only-saved'; document?: string; saved?: string };
export type Comparison = { same: number; changed: number; onlyDocument: number; onlySaved: number; rows: CompareRow[] };

const plain = (s: string) => s.replace(/^\s{0,3}#{1,6}\s+/gm, '').replace(/^\s{0,3}>\s?/gm, '').replace(/[*_`\\]/g, '').replace(/\s+/g, ' ').trim();
export const paragraphsOf = (text: string): string[] => text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(plain).filter(Boolean);
const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
/** Share of words two paragraphs have in common (0 to 1). */
function likeness(a: string, b: string): number {
  const x = words(a); const y = words(b); if (!x.size || !y.size) return 0;
  let both = 0; for (const w of x) if (y.has(w)) both++;
  return both / (x.size + y.size - both);
}

export function compareDocuments(documentText: string, savedText: string): Comparison {
  const d = paragraphsOf(documentText); const s = paragraphsOf(savedText);
  // Longest run of identical paragraphs in the same order anchors the comparison.
  const n = d.length; const m = s.length;
  const table = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) table[i][j] = d[i] === s[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const rows: CompareRow[] = [];
  const between = (dd: string[], ss: string[]) => {
    // Unmatched stretches: pair reworded paragraphs in order, then list what only one side has.
    let j = 0; const leftover: string[] = [];
    for (const para of dd) {
      let hit = -1;
      for (let k = j; k < ss.length; k++) if (likeness(para, ss[k]) >= 0.5) { hit = k; break; }
      if (hit < 0) { rows.push({ kind: 'only-document', document: para }); continue; }
      for (; j < hit; j++) leftover.push(ss[j]);
      rows.push({ kind: 'changed', document: para, saved: ss[hit] }); j = hit + 1;
    }
    for (; j < ss.length; j++) leftover.push(ss[j]);
    for (const para of leftover) rows.push({ kind: 'only-saved', saved: para });
  };
  let i = 0; let j = 0; let di = 0; let sj = 0;
  while (i < n && j < m) {
    if (d[i] === s[j]) { between(d.slice(di, i), s.slice(sj, j)); rows.push({ kind: 'same', document: d[i], saved: s[j] }); i++; j++; di = i; sj = j; }
    else if (table[i + 1][j] >= table[i][j + 1]) i++; else j++;
  }
  between(d.slice(di), s.slice(sj));
  const count = (k: CompareRow['kind']) => rows.filter(r => r.kind === k).length;
  return { same: count('same'), changed: count('changed'), onlyDocument: count('only-document'), onlySaved: count('only-saved'), rows };
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** The record that may be saved: file name, sizes, fingerprints and counts. Never any wording. */
export async function checkRow(v: { area: 'april' | 'shane' | 'zac'; chapterKey: string; fileName: string; fileBytes: number; document: string; saved: string }) {
  const c = compareDocuments(v.document, v.saved);
  return {
    area: v.area, chapter_key: v.chapterKey, file_name: v.fileName.slice(0, 200) || 'document', file_bytes: v.fileBytes,
    file_sha256: await sha256Hex(v.document), chapter_sha256: await sha256Hex(v.saved),
    paragraphs_same: c.same, paragraphs_changed: c.changed, paragraphs_only_document: c.onlyDocument, paragraphs_only_saved: c.onlySaved,
  };
}
export const MAX_DOCUMENT_BYTES = 2_000_000;
