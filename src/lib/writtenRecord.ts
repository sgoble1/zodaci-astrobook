/**
 * Says where a written page came from, using the server's fingerprint-only record: when the page's current text has the
 * same fingerprint as a record, it is unchanged since it was written and the record's chart and writer apply to it.
 * No match means it was edited afterwards, or written before records were kept; the two cannot be told apart, and neither is claimed.
 */
import { chapterState, CHAPTER_STATE } from './chapterIndex';

export type WrittenRecord = { content_sha256: string; chart_snapshot: string | null; library_revision: string | null; model: string | null; created_at: string };
export function matchRecord(contentSha: string, records: readonly WrittenRecord[]): WrittenRecord | null {
  return [...records].filter(r => r.content_sha256 === contentSha).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
}
export function writtenLine(record: WrittenRecord | null, currentChart: string | null, day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })): string {
  if (!record) return 'No writing record matches this text. It was edited after it was written, or written before records were kept.';
  const chart = chapterState(record.chart_snapshot, currentChart);
  const from = chart === 'no-chart' ? '' : ` ${CHAPTER_STATE[chart].label}.`;
  return `Unchanged since it was written on ${day(record.created_at)}.${from}`;
}
