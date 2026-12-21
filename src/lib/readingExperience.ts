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