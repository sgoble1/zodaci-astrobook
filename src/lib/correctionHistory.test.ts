import { describe, expect, it } from 'vitest';
import { textChecksum, historyRow, isSaved, entrySummary } from './correctionHistory';
import type { CorrectionNote } from './provenance';

const notes: CorrectionNote[] = [
  { anchor: 'Moon', original: 'Moon in Capricorn', computed: 'Moon in Aquarius 2°10′', status: 'differs', note: 'The sign differs.', version: '2026.12-a' },
  { anchor: 'Sun', original: 'Sun in Taurus', computed: 'Sun in Taurus 12°28′', status: 'agrees', note: 'Matches.', version: '2026.12-a' },
];

describe('saved correction history (06 · 02D)', () => {
  it('identifies the chapter by a checksum of its text: stable, sensitive to any change, and never the text itself', async () => {
    const a = await textChecksum('The Moon in Capricorn asks for patience.');
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(await textChecksum('The Moon in Capricorn asks for patience.')).toBe(a);
    expect(await textChecksum('The Moon in Capricorn asks for patience. ')).not.toBe(a);
  });
  it('stores the comparison, not the chapter wording beyond the quoted placements', () => {
    const row = historyRow({ area: 'april', chapterKey: 'mb-01', checksum: 'a'.repeat(32), chartId: 'c0123abcd-2026.12-a', notes });
    expect(row).toEqual({ area: 'april', chapter_key: 'mb-01', source_checksum: 'a'.repeat(32), chart_snapshot: 'c0123abcd-2026.12-a', differs: 1,
      notes: notes.map(n => ({ anchor: n.anchor, original: n.original, computed: n.computed, status: n.status })) });
    expect(Object.keys(row)).not.toContain('owner_id');
  });
  it('knows when this exact chapter text and chart were already recorded', () => {
    const saved = [{ source_checksum: 'a'.repeat(32), chart_snapshot: 'c1' }];
    expect(isSaved(saved, 'a'.repeat(32), 'c1')).toBe(true);
    expect(isSaved(saved, 'b'.repeat(32), 'c1')).toBe(false);
    expect(isSaved(saved, 'a'.repeat(32), 'c2')).toBe(false);
  });
  it('summarises an entry in plain words', () => {
    expect(entrySummary({ differs: 1, notes: [{}, {}] })).toBe('1 of 2 placements differed');
    expect(entrySummary({ differs: 0, notes: [{}] })).toBe('The 1 placement matched');
    expect(entrySummary({ differs: 0, notes: [] })).toBe('No placements to compare');
  });
});
