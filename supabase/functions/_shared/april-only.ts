// The April-only rule, on the server. April's own pages (theme overviews, workbook feedback, episodes) leave out
// passages about Shane, relationship documents and unsupported family-lineage claims. The browser applies the same
// rule (src/lib/corpus.ts aprilOnly); april-only_test.ts fails if the two copies differ. This only removes passages
// from what the caller is already allowed to read; it never grants access to anything.
export const SHANE_RE = /\bShane\b|\bGobles?\b|LeComptes?|synastry|composite chart|ancestor|ancestry|ancestral|bloodline|family lineage/i;
type Labelled = { text: string; source: string; loc: string };
export const outsideAprilOnly = (p: Labelled) => SHANE_RE.test(p.text + ' ' + p.source + ' ' + p.loc) || /relationship/i.test(p.source);
export const aprilOnlyPassages = <T extends Labelled>(ps: T[]): T[] => ps.filter(p => !outsideAprilOnly(p));
export const APRIL_ONLY_EMPTY = 'None of those passages belong on this page. Try different words.';
