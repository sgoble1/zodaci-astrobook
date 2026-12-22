import { lazy, Suspense, useMemo } from 'react';
import { computeChart, type ChartInput } from '@/lib/astro';
import { toChartInput, type MyBirth } from '@/lib/myBirth';
import { chartSnapshotId } from '@/lib/chartFacts';
import { readingFacts } from '@/lib/readingInsights';
import { claimsFromPlacements, reconcileArchive, type CorrectionNote } from '@/lib/provenance';

const CorrectionHistory = lazy(() => import('./CorrectionHistory'));
const DocumentCompare = lazy(() => import('./DocumentCompare'));

const LABEL: Record<CorrectionNote['status'], string> = { agrees: 'Matches', differs: 'Differs', unresolved: 'Cannot be checked', unsupported: 'Not a chart statement' };

/**
 * Owner-only correction notes for an archive chapter: each placement the chapter writes out, beside what the owner's
 * calculated chart gives. The chapter's wording is never changed; the notes are worked out on the page, and the owner can save a dated record of them (history, when `history` is given).
 */
export default function CorrectionNotes({ content, birth, input, basis, className = '', history }: { content: string; birth?: MyBirth; /** Birth details of a founder edition, used instead of the viewer's own. */ input?: ChartInput; /** One line saying whose saved details the comparison uses. */ basis?: string; className?: string; history?: { area: 'april' | 'shane' | 'zac'; chapterKey: string; ownerId: string } }) {
  const result = useMemo(() => {
    try {
      const from = input ?? (birth ? toChartInput(birth) : null);
      if (!from) return null;
      const chart = computeChart(from);
      return { notes: reconcileArchive(claimsFromPlacements(readingFacts(content, 40).placements), chart), id: chartSnapshotId(chart.input) };
    } catch { return null; }
  }, [content, birth, input]);
  if (!result) return <aside aria-label="Correction notes" className={`vellum p-4 text-sm ${className}`}><p role="alert">The comparison with your calculated chart could not be worked out. Reload the page to try again.</p></aside>;
  const { notes, id } = result;
  const differs = notes.filter(n => n.status === 'differs');
  return <aside aria-label="Correction notes" className={`vellum space-y-3 p-4 text-sm ${className}`}>
    <div>
      <p className="font-label text-xs tracking-[0.16em] text-primary">Correction notes</p>
      <p className="mt-1 text-muted-foreground">{notes.length === 0 ? 'This chapter writes out no placements to compare.' : `${notes.length} written ${notes.length === 1 ? 'placement' : 'placements'} compared with your calculated chart: ${differs.length} ${differs.length === 1 ? 'differs' : 'differ'}.`} Only you see this. The chapter stays exactly as written.</p>
    </div>
    {notes.length > 0 && <details open={differs.length > 0}>
      <summary className="min-h-11 cursor-pointer content-center font-medium">Open the comparison</summary>
      <ul className="mt-2 divide-y divide-border border-y border-border">{notes.map(n => <li key={n.anchor} data-status={n.status} className="space-y-0.5 py-2">
        <p><span className="font-medium">As written:</span> {n.original}</p>
        <p><span className="font-medium">Calculated:</span> {n.computed ?? 'not available'}</p>
        <p className="text-xs text-muted-foreground"><span className={n.status === 'differs' ? 'font-medium text-foreground' : ''}>{LABEL[n.status]}.</span> {n.note}</p>
      </li>)}</ul>
    </details>}
    {history && notes.length > 0 && <Suspense fallback={null}><CorrectionHistory {...history} content={content} chartId={id} notes={notes} /></Suspense>}
    {history && <Suspense fallback={null}><DocumentCompare {...history} content={content} /></Suspense>}
    <p className="text-[11px] leading-snug text-muted-foreground">Compared with chart <span className="font-mono">{id}</span>. Signs are compared; degrees and houses only where the chapter states them.{basis ? ` ${basis}` : ''}</p>
  </aside>;
}
