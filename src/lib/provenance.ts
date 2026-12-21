/**
 * Provenance (plan item 06 · 02C/02D). States what a passage draws on, whether a saved result was made from the
 * current chart, and how an original archive statement compares with the calculated chart. It never edits a source:
 * correction notes sit beside the original wording.
 */
import { fmtLon, type ChartInput, type ChartResult } from './astro';
import { CALC_VERSION, chartFacts, chartSnapshotId, factFor, type ChartFact } from './chartFacts';

export type ProvenanceKind = 'calculated' | 'tradition' | 'personal' | 'editorial' | 'fiction';
export const PROVENANCE: Record<ProvenanceKind, { label: string; note: string }> = {
  calculated: { label: 'Calculated', note: 'A position, angle or date worked out from the birth details.' },
  tradition: { label: 'Traditional reading', note: 'What astrological tradition says about that position. A reflection, not a fact about a life.' },
  personal: { label: 'Your own notes', note: 'Something the reader chose to share. Used only where they switched it on.' },
  editorial: { label: 'Our wording', note: 'A question or summary written to connect the parts.' },
  fiction: { label: 'Fiction', note: 'An invented person or story used as an example.' },
};

export interface PassageSources { snapshot: string; version: string; points: ChartFact[]; aspects: ChartFact[]; missing: string[] }
/** The calculated facts behind a passage: its named points, and only the aspects between those points. */
export function passageSources(chart: ChartResult, keys: string[]): PassageSources {
  const facts = chartFacts(chart);
  const points: ChartFact[] = []; const missing: string[] = [];
  for (const k of keys) { const f = factFor(facts, k); if (f) points.push(f); else missing.push(k); }
  const names = new Set(points.map(p => p.label));
  const aspects = chart.aspects.filter(a => names.has(a.a) && names.has(a.b)).map(a => factFor(facts, `aspect:${a.a}|${a.type}|${a.b}`)!).filter(Boolean);
  return { snapshot: chartSnapshotId(chart.input), version: CALC_VERSION, points, aspects, missing };
}

/** Which kind of statement each part of a public sample page is. */
export function pageProvenance(_page: { facts: unknown; body: unknown; reflection: unknown }): Record<'facts' | 'body' | 'reflection' | 'reader', ProvenanceKind> {
  return { facts: 'calculated', body: 'tradition', reflection: 'editorial', reader: 'fiction' };
}

export type SnapshotState = 'current' | 'older' | 'unversioned';
/** Compares the chart id saved with a result against today's birth details. Names and place wording never count. */
export function snapshotState(saved: string | null | undefined, current: ChartInput): SnapshotState {
  if (!saved) return 'unversioned';
  return saved === chartSnapshotId(current) ? 'current' : 'older';
}

export interface ArchiveClaim { anchor: string; text: string; kind?: 'placement' | 'biography'; point?: string; sign?: string; degree?: number; house?: number }
export interface CorrectionNote {
  anchor: string; original: string; computed: string | null;
  status: 'agrees' | 'differs' | 'unresolved' | 'unsupported'; note: string; version: string;
}
/**
 * One note per archive statement. 'differs' means the calculated chart says otherwise and the chart is what pages use;
 * 'unresolved' means it cannot be checked (no such point, or no birth time); 'unsupported' means it is a statement
 * about a life, which no chart can confirm. The claims are read only.
 */
export function reconcileArchive(claims: readonly ArchiveClaim[], chart: ChartResult): CorrectionNote[] {
  return claims.map(c => {
    const base = { anchor: c.anchor, original: c.text, version: CALC_VERSION };
    if (c.kind === 'biography' || !c.point) return { ...base, computed: null, status: 'unsupported' as const, note: 'A statement about a life. The chart cannot confirm or deny it, so it is kept as the author wrote it and never repeated as fact.' };
    const body = chart.bodies.find(b => b.key === c.point);
    const lon = c.point === 'asc' ? chart.asc : c.point === 'mc' ? chart.mc : body?.lon;
    if (lon == null) return { ...base, computed: null, status: 'unresolved' as const, note: c.point === 'asc' || c.point === 'mc' ? 'Needs a birth time to check.' : 'This point is not one the chart calculates.' };
    const at = fmtLon(lon);
    const computed = `${at.text}${body?.house != null ? `, house ${body.house}` : ''}`;
    if (c.house != null && body?.house == null) return { ...base, computed, status: 'unresolved' as const, note: 'Houses need a birth time, so this cannot be checked.' };
    const differs = (c.sign != null && c.sign !== at.sign) || (c.degree != null && Math.abs(c.degree - at.deg) >= 1) || (c.house != null && c.house !== body?.house);
    return differs
      ? { ...base, computed, status: 'differs' as const, note: 'The calculated chart differs. Pages use the calculated value; the original wording stays as written.' }
      : { ...base, computed, status: 'agrees' as const, note: 'Matches the calculated chart.' };
  });
}

const WRITTEN_POINT: Record<string, string> = { sun: 'sun', moon: 'moon', mercury: 'mercury', venus: 'venus', mars: 'mars', jupiter: 'jupiter', saturn: 'saturn', uranus: 'uranus', neptune: 'neptune', pluto: 'pluto', chiron: 'chiron', 'north node': 'northNode', 'south node': 'southNode', ascendant: 'asc', rising: 'asc', midheaven: 'mc', mc: 'mc', lilith: 'lilith', 'part of fortune': 'fortune' };
/** "Moon in Capricorn" as written in a chapter (see readingInsights) becomes a claim that can be checked; the wording is kept. */
export function claimsFromPlacements(written: readonly string[]): ArchiveClaim[] {
  return written.flatMap((text, i) => {
    const m = /^(.+?) in (\w+)$/.exec(text.trim());
    const point = m && WRITTEN_POINT[m[1].toLowerCase()];
    return m && point ? [{ anchor: `placement-${i + 1}`, text, kind: 'placement' as const, point, sign: m[2] }] : [];
  });
}
