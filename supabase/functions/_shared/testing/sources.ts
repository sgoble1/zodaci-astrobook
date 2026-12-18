// Test-only: fictional source documents that stand in for the private archive. No real founder text is used in tests.
import { sourceDocs } from '../source-text.ts';

export const FIXTURE_DOCS: Record<string, Record<string, string>> = {
  masterbook: {
    'index.json': JSON.stringify([{ id: 'mb-01', label: 'Part I', title: 'Opening' }, { id: 'mb-02', label: 'Part II', title: 'Tides' }]),
    'mb-01.md': '### Rhythm\n\nThe chart describes a **steady** emotional rhythm.\n\nIt returns each evening, quietly.',
    'mb-02.md': '### Tides\n\nA second chapter about tides and patience.',
  },
  library: {
    'index.json': JSON.stringify([{ id: 'd-fixture', fileName: 'Fixture_Guide.pdf', units: 2, words: 10 }]),
    'd-fixture.json': JSON.stringify([{ loc: 'Page 1', text: 'A page about lighthouse keeping.' }, { loc: 'Page 2', text: 'A page about harbour bells.' }]),
  },
};
let docs = structuredClone(FIXTURE_DOCS);
export const sourceLoads = { count: 0, fail: false };
/** Points the server-side source lookup at the fictional documents and restores them to their original wording. */
export function fixtureSources() {
  docs = structuredClone(FIXTURE_DOCS); sourceLoads.count = 0; sourceLoads.fail = false;
  sourceDocs.file = (area, file) => { sourceLoads.count++; if (sourceLoads.fail) return Promise.reject(new Error('archive offline')); return Promise.resolve(docs[area]?.[file] ?? null); };
}
/** Simulates the source being revised after the reader's page loaded it. */
export const reviseDoc = (area: string, file: string, text: string) => { docs[area][file] = text; };
export const RHYTHM = 'The chart describes a steady emotional rhythm.';
export const passage = (href: string | null = '/masterbook/mb-01', text = RHYTHM, extra: Record<string, unknown> = {}) =>
  [{ n: 1, source: 'Masterbook', loc: 'Part I · Opening', text, ...(href ? { href } : {}), ...extra }];
