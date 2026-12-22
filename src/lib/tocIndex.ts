/** Groups a table of contents by part and filters it by a search phrase. One pass over the entries, whatever their number. */
export type TocEntry = { id: string; label?: string; title: string; part?: string; words?: number; sections?: string[] };
export function groupToc<T extends TocEntry>(entries: readonly T[], query: string): [string, T[]][] {
  const needle = query.trim().toLowerCase();
  const map = new Map<string, T[]>();
  for (const e of entries) {
    if (needle && !`${e.title} ${e.label ?? ''} ${(e.sections ?? []).join(' ')}`.toLowerCase().includes(needle)) continue;
    const k = e.part ?? 'Other';
    const list = map.get(k); if (list) list.push(e); else map.set(k, [e]);
  }
  return [...map.entries()];
}
export const tocCount = (groups: readonly [string, readonly unknown[]][]) => groups.reduce((n, [, l]) => n + l.length, 0);
