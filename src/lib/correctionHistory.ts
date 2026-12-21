/**
 * Saved correction history for an archive chapter. An entry records one comparison between the placements a chapter
 * writes out and the owner's calculated chart. The chapter is identified by a checksum of its text; its wording is never
 * stored here beyond the short placements quoted in the notes, and the chapter itself is never changed.
 */
import type { CorrectionNote } from './provenance';

export async function textChecksum(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

export type HistoryNote = Pick<CorrectionNote, 'anchor' | 'original' | 'computed' | 'status'>;
export type HistoryEntry = { id: string; area: string; chapter_key: string; source_checksum: string; chart_snapshot: string; differs: number; notes: HistoryNote[]; created_at: string };

export function historyRow(v: { area: 'april' | 'shane' | 'zac'; chapterKey: string; checksum: string; chartId: string; notes: CorrectionNote[] }) {
  return {
    area: v.area, chapter_key: v.chapterKey, source_checksum: v.checksum, chart_snapshot: v.chartId,
    differs: v.notes.filter(n => n.status === 'differs').length,
    notes: v.notes.map(n => ({ anchor: n.anchor, original: n.original, computed: n.computed, status: n.status })),
  };
}

export const isSaved = (history: { source_checksum: string; chart_snapshot: string }[], checksum: string, chartId: string) =>
  history.some(h => h.source_checksum === checksum && h.chart_snapshot === chartId);

export function entrySummary(e: { differs: number; notes: unknown[] }): string {
  const n = e.notes.length;
  if (!n) return 'No placements to compare';
  if (!e.differs) return `The ${n} ${n === 1 ? 'placement' : 'placements'} matched`;
  return `${e.differs} of ${n} placements differed`;
}
