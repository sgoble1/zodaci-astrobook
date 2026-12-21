import { describe, expect, it } from 'vitest';
import { computeChart, fmtLon, type ChartInput } from './astro';
import { chartFacts, chartSnapshotId, factsCsv } from './chartFacts';
import { PROVENANCE, passageSources, pageProvenance, snapshotState, reconcileArchive, type ArchiveClaim } from './provenance';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { SAMPLE_EDITION } from '@/content/sampleEdition';

const chart = computeChart(SAMPLE_READER_INPUT);
const untimed = computeChart({ ...SAMPLE_READER_INPUT, time: null } as ChartInput);
const sun = fmtLon(chart.bodies.find(b => b.key === 'sun')!.lon).text;

describe('what a passage draws on (06 · 02C)', () => {
  it('resolves every listed point of every sample page to a calculated fact', () => {
    for (const page of SAMPLE_EDITION.pages) {
      const s = passageSources(chart, page.drawsOn);
      expect(s.missing).toEqual([]);
      expect(s.points.map(p => p.id)).toEqual(page.drawsOn);
      expect(s.snapshot).toBe(chartSnapshotId(chart.input));
    }
  });
  it('wheel, chapter and export print the same Sun minute', () => {
    const s = passageSources(chart, SAMPLE_EDITION.pages[0].drawsOn);
    expect(s.points.find(p => p.id === 'sun')!.value.startsWith(sun)).toBe(true);
    expect(SAMPLE_EDITION.pages[0].facts.some(f => f.value.includes(sun))).toBe(true);
    const csv = factsCsv(chartFacts(chart), chartSnapshotId(chart.input));
    expect(csv.split('\n').find(l => l.startsWith('Sun,'))).toContain(sun);
    expect(csv.split('\n')[0]).toContain(chartSnapshotId(chart.input));
  });
  it('lists only aspects between the points the passage names', () => {
    const s = passageSources(chart, ['moon', 'venus', 'jupiter']);
    expect(s.aspects.length).toBeGreaterThan(0);
    for (const a of s.aspects) expect(/Moon|Venus|Jupiter/.test(a.label)).toBe(true);
    expect(s.aspects.some(a => /Mercury|Neptune/.test(a.label))).toBe(false);
  });
  it('reports a point the chart cannot calculate instead of inventing it', () => {
    const s = passageSources(untimed, ['sun', 'asc', 'nonsense']);
    expect(s.points.find(p => p.id === 'asc')!.certainty).toBe('unavailable');
    expect(s.missing).toEqual(['nonsense']);
  });
  it('labels the four parts of a sample page differently', () => {
    const parts = pageProvenance(SAMPLE_EDITION.pages[0]);
    expect(parts.facts).toBe('calculated');
    expect(parts.body).toBe('tradition');
    expect(parts.reflection).toBe('editorial');
    expect(parts.reader).toBe('fiction');
    expect(new Set(Object.values(PROVENANCE).map(p => p.label)).size).toBe(5);
  });
});

describe('older results after a birth edit (06 · 02C)', () => {
  const id = chartSnapshotId(chart.input);
  it('same inputs are current; any changed input is older; no saved id is unversioned', () => {
    expect(snapshotState(id, chart.input)).toBe('current');
    expect(snapshotState(id, { ...chart.input, time: '06:43' })).toBe('older');
    expect(snapshotState(id, { ...chart.input, time: null } as ChartInput)).toBe('older');
    expect(snapshotState(id, { ...chart.input, houseSystem: 'whole' } as ChartInput)).toBe('older');
    expect(snapshotState(null, chart.input)).toBe('unversioned');
    expect(snapshotState('', chart.input)).toBe('unversioned');
  });
  it('a renamed place or person does not make a result older', () => {
    expect(snapshotState(id, { ...chart.input, name: 'Someone else', place: 'Elsewhere' } as ChartInput)).toBe('current');
  });
});

describe('archive correction notes (06 · 02D)', () => {
  const moon = chart.bodies.find(b => b.key === 'moon')!;
  const claims: ArchiveClaim[] = Object.freeze([
    { anchor: 'ch-1#p3', text: `Moon in ${moon.sign}`, point: 'moon', sign: moon.sign },
    { anchor: 'ch-2#p1', text: 'Moon in Aries', point: 'moon', sign: 'Aries' },
    { anchor: 'ch-2#p4', text: `Sun in the 3rd house`, point: 'sun', house: 3 },
    { anchor: 'ch-3#p2', text: 'She was raised by her grandmother', kind: 'biography' },
    { anchor: 'ch-4#p1', text: 'Vulcan in Leo', point: 'vulcan', sign: 'Leo' },
  ].map(c => Object.freeze(c))) as ArchiveClaim[];
  const before = JSON.stringify(claims);
  const notes = reconcileArchive(claims, chart);
  it('keeps the original wording untouched and returns one note per claim', () => {
    expect(JSON.stringify(claims)).toBe(before);
    expect(notes.map(n => n.original)).toEqual(claims.map(c => c.text));
    expect(notes.map(n => n.anchor)).toEqual(claims.map(c => c.anchor));
  });
  it('agrees, differs, cannot be checked, and is not a chart statement', () => {
    expect(notes.map(n => n.status)).toEqual(['agrees', 'differs', 'differs', 'unsupported', 'unresolved']);
    expect(notes[1].computed).toContain(fmtLon(moon.lon).text);
    expect(notes[3].computed).toBeNull();
  });
  it('a house claim cannot be checked without a birth time', () => {
    const [n] = reconcileArchive([{ anchor: 'a', text: 'Sun in the 12th house', point: 'sun', house: 12 }], untimed);
    expect(n.status).toBe('unresolved');
  });
  it('a degree off by a full degree differs; the same degree agrees', () => {
    const s = chart.bodies.find(b => b.key === 'sun')!;
    expect(reconcileArchive([{ anchor: 'a', text: 'x', point: 'sun', sign: s.sign, degree: s.deg }], chart)[0].status).toBe('agrees');
    expect(reconcileArchive([{ anchor: 'a', text: 'x', point: 'sun', sign: s.sign, degree: s.deg + 2 }], chart)[0].status).toBe('differs');
  });
});
