import { useEffect, useState } from 'react';
import { useAsyncAction, useAsyncData } from '@/hooks/useAsyncData';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import type { CorrectionNote } from '@/lib/provenance';
import { entrySummary, historyRow, isSaved, textChecksum, type HistoryEntry } from '@/lib/correctionHistory';

const when = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * The owner's saved record of comparisons for one archive chapter. Entries are added, never edited or removed, and the
 * chapter text is not stored or changed: only a checksum of it, the chart id and the compared placements.
 */
export default function CorrectionHistory({ area, chapterKey, content, chartId, notes, ownerId }: { area: 'april' | 'shane' | 'zac'; chapterKey: string; content: string; chartId: string; notes: CorrectionNote[]; ownerId: string }) {
  const [checksum, setChecksum] = useState<string | null>(null);
  useEffect(() => { let live = true; setChecksum(null); void textChecksum(content).then(c => { if (live) setChecksum(c); }); return () => { live = false; }; }, [content]);
  const history = useAsyncData(async () => {
    const { data, error } = await supabase.from('archive_correction_notes').select('id,area,chapter_key,source_checksum,chart_snapshot,differs,notes,created_at').eq('owner_id', ownerId).eq('area', area).eq('chapter_key', chapterKey).order('created_at', { ascending: false }).order('id').limit(50);
    if (error) throw error;
    return (data ?? []) as unknown as HistoryEntry[];
  }, `${ownerId}|${area}|${chapterKey}`);
  const save = useAsyncAction(async () => {
    if (!checksum) throw new Error('not ready');
    const { error } = await supabase.from('archive_correction_notes').insert(historyRow({ area, chapterKey, checksum, chartId, notes }) as never);
    if (error && error.code !== '23505') throw error; // 23505: this exact comparison is already recorded
  }, () => { void history.refetch(); });
  const saved = !!checksum && !!history.data && isSaved(history.data, checksum, chartId);
  return <section aria-label="Correction history" className="space-y-2 border-t border-border pt-3">
    <p className="font-medium">Correction history</p>
    {history.isLoading && !history.data && <p role="status" className="text-muted-foreground">Loading your saved comparisons…</p>}
    {history.isError && <div role="alert" className="space-y-2"><p>Your saved comparisons could not be loaded.</p><Button size="sm" variant="outline" onClick={() => void history.refetch()}>Try again</Button></div>}
    {history.data && (history.data.length === 0
      ? <p className="text-muted-foreground">Nothing saved yet. Saving keeps a dated record of this comparison; the chapter itself is never changed.</p>
      : <ol className="divide-y divide-border border-y border-border">{history.data.map(h => <li key={h.id} className="py-2">
          <details><summary className="min-h-11 cursor-pointer content-center">{when(h.created_at)} · {entrySummary(h)} · chart <span className="font-mono text-xs">{h.chart_snapshot}</span>{checksum && h.source_checksum !== checksum ? ' · the chapter text has changed since' : ''}</summary>
            <ul className="mt-1 space-y-1 text-xs">{h.notes.map(n => <li key={n.anchor}><span className="font-medium">{n.original}</span> → {n.computed ?? 'not available'} ({n.status})</li>)}</ul>
          </details>
        </li>)}</ol>)}
    {history.data && (saved
      ? <p className="text-muted-foreground">This comparison is already in your history.</p>
      : <Button size="sm" variant="outline" disabled={!checksum || save.isPending} onClick={() => void save.mutate()}>{save.isPending ? 'Saving…' : 'Save this comparison to my history'}</Button>)}
    {save.isError && <p role="alert" className="text-destructive">The comparison was not saved. Please try again.</p>}
  </section>;
}
