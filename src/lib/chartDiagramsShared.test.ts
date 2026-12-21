import { describe, expect, it } from 'vitest';
import { computeChart } from './astro';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { demoPartner } from '@/content/demoSession';
import { periodsForChart } from './retrogrades';
import { interAspects } from './synastry';
import { loShu } from './loshu';
import { dirsFor, kuaNumber } from './kua';
import { comparisonGrid, retrogradeTimeline, traditionView } from './chartDiagrams';

const chart = computeChart(SAMPLE_READER_INPUT);
const untimed = computeChart({ ...SAMPLE_READER_INPUT, time: null });
const FROM = new Date(Date.UTC(2027, 0, 1));

describe('shared timeline (12 · 05B)', () => {
  const periods = periodsForChart(chart, FROM, 365);
  const t = retrogradeTimeline(periods, FROM, 365);
  it('places every calculated period on the track in date order, with the same dates it prints', () => {
    expect(t.rows.length).toBe(periods.length);
    expect(t.rows.length).toBeGreaterThan(3);
    for (const r of t.rows) {
      expect(r.from).toBeGreaterThanOrEqual(0); expect(r.to).toBeLessThanOrEqual(100); expect(r.to).toBeGreaterThanOrEqual(r.from);
      const p = periods.find(x => x.key === r.key && x.start.getTime() === r.start.getTime())!;
      expect(r.text).toContain(p.name);
      expect(r.text).toContain(String(p.start.getUTCFullYear()));
      expect(r.startsBefore).toBe(p.start.getTime() < FROM.getTime());
    }
    expect([...t.rows].sort((a, b) => a.start.getTime() - b.start.getTime())).toEqual(t.rows);
    expect(t.months.length).toBe(12);
  });
  it('names houses only for a timed chart', () => {
    expect(t.rows.some(r => /house/.test(r.text))).toBe(true);
    const u = retrogradeTimeline(periodsForChart(untimed, FROM, 365), FROM, 365);
    expect(u.rows.some(r => /house/.test(r.text))).toBe(false);
  });
  it('an empty window gives an empty, well-formed timeline', () => {
    expect(retrogradeTimeline([], FROM, 30).rows).toEqual([]);
  });
});

describe('shared comparison (12 · 05B)', () => {
  const other = demoPartner('signature').chart;
  const g = comparisonGrid(chart, other, 'Rosalind', 'Partner');
  const ia = interAspects(chart, other, 'Rosalind', 'Partner');
  it('holds exactly the calculated contacts between the two charts, one cell each, with no score', () => {
    expect(g.count).toBe(ia.length);
    expect(g.list.length).toBe(ia.length);
    for (const a of ia) {
      const cell = g.cell(a.aKey, a.bKey)!;
      expect(cell.type).toBe(a.type);
      expect(cell.text).toContain(a.aName);
    }
    expect(g.rows.map(r => r.key)).toContain('sun');
    expect(g.cols.map(r => r.key)).toContain('moon');
    expect(JSON.stringify(g)).not.toMatch(/score|percent|compatib/i);
  });
  it('leaves angles out and flags the Moon when a birth time is missing', () => {
    const u = comparisonGrid(untimed, other, 'Rosalind', 'Partner');
    expect(u.rows.map(r => r.key)).not.toContain('asc');
    expect(u.notes.join(' ')).toMatch(/Rosalind.*birth time/);
    expect(g.notes).toEqual([]);
  });
});

describe('tradition diagrams (12 · 05B)', () => {
  it('shows the calculated pillars, the Lo Shu square from the birth date and Kua directions only when birth sex is given', () => {
    const v = traditionView(chart, 'female');
    expect(v.pillars.map(p => p.stem)).toEqual(chart.bazi.map(p => p.stem));
    expect(v.pillars.map(p => p.label)).toEqual(chart.bazi.map(p => p.label));
    const ls = loShu(SAMPLE_READER_INPUT.date);
    expect(v.loShu.map(c => c.n)).toEqual([4, 9, 2, 3, 5, 7, 8, 1, 6]);
    for (const c of v.loShu) expect(c.count).toBe(ls.counts[c.n]);
    const k = kuaNumber(SAMPLE_READER_INPUT.date, 'female')!;
    expect(v.kua!.kua).toBe(k.kua);
    expect(v.kua!.directions.map(d => d.dir).sort()).toEqual(dirsFor(k.kua).map(d => d.dir).sort());
    expect(v.kua!.directions.filter(d => d.good).length).toBe(4);
    expect(v.kua!.text).toContain(`Kua ${k.kua}`);
  });
  it('gives no Kua number without birth sex and says why', () => {
    const v = traditionView(chart, 'unspecified');
    expect(v.kua).toBeNull();
    expect(v.kuaMissing).toMatch(/birth sex/i);
  });
});
