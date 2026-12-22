import { describe, expect, it } from 'vitest';
import { compareDocuments, paragraphsOf, sha256Hex, checkRow } from './documentCompare';

const SAVED = '## Opening\n\nThe first fictional paragraph stays the same.\n\nThe second paragraph speaks of a steady harbour light.\n\nA paragraph only the saved chapter has.';
const DOC = 'Opening\n\nThe first fictional   paragraph stays the **same**.\n\nThe second paragraph speaks of a steady harbour lamp.\n\nA brand new closing thought about lighthouse keepers.';
describe('founder document check', () => {
  it('reads paragraphs as plain words, ignoring formatting marks and spacing', () => {
    expect(paragraphsOf('## Title\r\n\r\nSome  *bold*\ntext.\n\n\n> Quote')).toEqual(['Title', 'Some bold text.', 'Quote']);
  });
  it('counts what is the same, what was reworded, and what only one side has, in order', () => {
    const r = compareDocuments(DOC, SAVED);
    expect([r.same, r.changed, r.onlyDocument, r.onlySaved]).toEqual([2, 1, 1, 1]);
    expect(r.rows.map(x => x.kind)).toEqual(['same', 'same', 'changed', 'only-document', 'only-saved']);
    expect(r.rows[2]).toMatchObject({ document: 'The second paragraph speaks of a steady harbour lamp.', saved: 'The second paragraph speaks of a steady harbour light.' });
  });
  it('reports identical text as fully the same and an unrelated file as nothing in common', () => {
    expect(compareDocuments(SAVED, SAVED)).toMatchObject({ same: 4, changed: 0, onlyDocument: 0, onlySaved: 0 });
    expect(compareDocuments('Entirely different words here.', SAVED)).toMatchObject({ same: 0, changed: 0, onlyDocument: 1, onlySaved: 4 });
    expect(compareDocuments('', SAVED)).toMatchObject({ same: 0, onlyDocument: 0, onlySaved: 4 });
  });
  it('fingerprints text without keeping it, and the saved record holds counts and fingerprints only', async () => {
    const h = await sha256Hex('abc');
    expect(h).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    const row = await checkRow({ area: 'zac', chapterKey: 'zc-01', fileName: 'notes.txt', fileBytes: 12, document: DOC, saved: SAVED });
    expect(Object.keys(row).sort()).toEqual(['area', 'chapter_key', 'chapter_sha256', 'file_bytes', 'file_name', 'file_sha256', 'paragraphs_changed', 'paragraphs_only_document', 'paragraphs_only_saved', 'paragraphs_same']);
    expect(JSON.stringify(row)).not.toContain('harbour');
    expect(row).toMatchObject({ paragraphs_same: 2, paragraphs_changed: 1, paragraphs_only_document: 1, paragraphs_only_saved: 1 });
  });
});
