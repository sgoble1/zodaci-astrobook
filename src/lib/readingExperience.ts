export type ReadingVisit = { path: string; title: string; section: string; progress: number };
export function readingStatus(status?: string): 'ready' | 'preview' | 'failed' | 'writing' | 'not-created' {
  if (status === 'preview') return 'preview';
  if (status === 'ready' || status === 'published' || status === 'complete' || status === 'completed') return 'ready';
  if (status === 'failed' || status === 'error') return 'failed';
  if (status === 'generating' || status === 'writing' || status === 'queued') return 'writing';
  return 'not-created';
}
export function readingIsOlder(readingDate: string, birthSavedAt: string | null): boolean {
  return !!birthSavedAt && Date.parse(readingDate) < Date.parse(birthSavedAt);
}
/**
 * A reading saved with its chart id is compared by that id, so tidying a name or place never marks it older and a
 * real birth change always does. Readings saved before chart ids existed fall back to the save date.
 */
export function readingStaleness(row: { updated_at: string; chart_snapshot?: string | null }, birthSavedAt: string | null, currentSnapshot: string | null): 'current' | 'older' {
  if (row.chart_snapshot && currentSnapshot) return row.chart_snapshot === currentSnapshot ? 'current' : 'older';
  return readingIsOlder(row.updated_at, birthSavedAt) ? 'older' : 'current';
}
export const readingVisitKey = (userId: string) => `zodaci-reading-visit:${userId}`;
type Standing = { status: string; updated_at: string };
/**
 * Where a rewrite stands. The earlier reading is left exactly as it was until a new one is saved, so "nothing changed
 * yet" is told apart from "stopped or failed" by the writing job, compared with how it stood before the rewrite began.
 */
export function rewriteOutcome(before: Standing | undefined, now: Standing | undefined, jobBefore: Standing | null, job: Standing | null): 'done' | 'kept' | 'failed' | 'waiting' {
  if (now && ['ready', 'hidden'].includes(now.status) && now.updated_at !== before?.updated_at) return 'done';
  if (now?.status === 'failed') return before ? 'kept' : 'failed';
  if (job?.status === 'failed' && job.updated_at !== jobBefore?.updated_at) return before ? 'kept' : 'failed';
  return 'waiting';
}

export type ReadingVersion = { id: string; version_no: number; created_at: string; chart_snapshot: string | null; tone: string | null; origin: string; content_sha256: string };
/** Versions other than the one on the page, newest first. */
export const earlierVersions = <T extends { version_no: number }>(all: T[]): T[] => [...all].sort((a, b) => b.version_no - a.version_no).slice(1);
const TONE_LABEL: Record<string, string> = { oracle: 'Oracle voice', educational: 'Educational voice', professional: 'Professional voice' };
/** One line for a saved version. Only recorded facts appear: a missing voice or chart id is left out, never guessed. */
export function versionLabel(v: ReadingVersion, currentSnapshot: string | null): string {
  const parts = [`Version ${v.version_no}`, new Date(v.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })];
  if (v.tone && TONE_LABEL[v.tone]) parts.push(TONE_LABEL[v.tone]);
  if (v.chart_snapshot && currentSnapshot) parts.push(v.chart_snapshot === currentSnapshot ? 'your current chart' : 'an earlier chart');
  else if (!v.chart_snapshot && v.origin === 'backfill') parts.push('saved before history was kept');
  return parts.join(' · ');
}
