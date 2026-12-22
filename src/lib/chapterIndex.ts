/**
 * The member's own chapter index ("Living Masterbook", provisional name): says, for each saved chapter, whether it was
 * written from the birth details and calculation method in use today. It only compares ids and reads the chapter's own
 * wording: nothing is rewritten, nothing is charged, and no request is sent. Whether to rewrite stays the member's choice.
 */
import type { ChartResult } from './astro';
import { claimsFromPlacements, reconcileArchive, type CorrectionNote } from './provenance';
import { readingFacts } from './readingInsights';

export type ChapterState = 'current' | 'details' | 'method' | 'both' | 'unrecorded' | 'no-chart';
/** A chart id is "c" + a fingerprint of the birth details + "-" + the calculation version. */
export function parseChartId(id: string | null | undefined): { details: string; method: string } | null {
  const m = /^c([0-9a-f]{8})-(.+)$/.exec(id ?? '');
  return m ? { details: m[1], method: m[2] } : null;
}
export function chapterState(saved: string | null | undefined, current: string | null | undefined): ChapterState {
  const now = parseChartId(current); if (!now) return 'no-chart';
  const then = parseChartId(saved); if (!then) return 'unrecorded';
  const details = then.details !== now.details; const method = then.method !== now.method;
  return details && method ? 'both' : details ? 'details' : method ? 'method' : 'current';
}
export const CHAPTER_STATE: Record<ChapterState, { label: string; note: string }> = {
  current: { label: 'Current chart', note: 'Written from the birth details and calculation method you have today.' },
  details: { label: 'Earlier birth details', note: 'Your saved birth date, time, place, time zone or house system has changed since this was written. The chapter is kept as it was; you decide whether to write it again.' },
  method: { label: 'Earlier calculation method', note: 'The birth details are the same, but the calculation method has been updated since this was written. Most chapters are unaffected; the check below shows whether any written placement differs.' },
  both: { label: 'Earlier details and method', note: 'Both your saved birth details and the calculation method have changed since this was written. The chapter is kept as it was.' },
  unrecorded: { label: 'No chart record', note: 'This chapter was saved before chart records were kept, so it cannot be said which birth details it was written from. The check below compares its written placements with your chart today.' },
  'no-chart': { label: 'Chart not available', note: 'Your birth details are not available on this page right now, so chapters cannot be compared with them.' },
};
export const needsLook = (s: ChapterState) => s === 'details' || s === 'method' || s === 'both';

export type IndexEntry<T> = T & { number: number; state: ChapterState };
/** Numbers chapters in the order they were first written (1 = oldest), whatever order they are shown in. */
export function chapterIndex<T extends { id: string; created_at: string; chart_snapshot?: string | null }>(chapters: readonly T[], currentChart: string | null): IndexEntry<T>[] {
  const order = [...chapters].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  const number = new Map(order.map((c, i) => [c.id, i + 1]));
  return chapters.map(c => ({ ...c, number: number.get(c.id)!, state: chapterState(c.chart_snapshot, currentChart) }));
}
export function indexSummary(entries: readonly { state: ChapterState }[]): string {
  const n = (s: ChapterState[]) => entries.filter(e => s.includes(e.state)).length;
  const total = entries.length; if (!total) return '';
  if (n(['no-chart']) === total) return CHAPTER_STATE['no-chart'].note;
  const parts = [`${n(['current'])} of ${total} written from your current chart`];
  const older = n(['details', 'method', 'both']); if (older) parts.push(`${older} from earlier details or an earlier method`);
  const none = n(['unrecorded']); if (none) parts.push(`${none} without a chart record`);
  return `${parts.join(' · ')}.`;
}

export type WrittenCheck = { compared: number; differs: CorrectionNote[]; unresolved: number };
/**
 * Compares the placements a chapter writes out ("Moon in Capricorn") with the chart calculated today. This reads the
 * chapter's wording only; it says nothing about interpretation and finds nothing in a chapter that names no placements.
 */
export function writtenCheck(content: string, chart: ChartResult): WrittenCheck {
  const notes = reconcileArchive(claimsFromPlacements(readingFacts(content, 60).placements), chart);
  return { compared: notes.filter(n => n.status === 'agrees' || n.status === 'differs').length, differs: notes.filter(n => n.status === 'differs'), unresolved: notes.filter(n => n.status === 'unresolved').length };
}
export function writtenCheckSummary(c: WrittenCheck): string {
  if (!c.compared && !c.unresolved) return 'This chapter writes out no placements that can be compared.';
  const base = c.compared ? `${c.compared} written ${c.compared === 1 ? 'placement' : 'placements'} compared with your chart today: ${c.differs.length ? `${c.differs.length} ${c.differs.length === 1 ? 'differs' : 'differ'}` : 'all match'}.` : 'No written placement could be compared.';
  return c.unresolved ? `${base} ${c.unresolved} could not be checked (they need a birth time, or name a point the chart does not calculate).` : base;
}
