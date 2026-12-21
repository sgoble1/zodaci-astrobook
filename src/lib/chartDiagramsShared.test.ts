import { describe, expect, it } from 'vitest';
import { computeChart } from './astro';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { demoPartner } from '@/content/demoSession';
import { periodsForChart } from './retrogrades';
import { interAspects } from './synastry';
import { loShu } from './loshu';
import { dirsFor, kuaNumber } from './kua';
import { chartTimeline, comparisonGrid, retrogradeTimeline, traditionView } from './chartDiagrams';
import { lunarCalendar } from './lunarCalendar';
import { solarReturn } from './solarReturn';
import { annualProfection } from './profections';
import { upcomingEvents } from './transitOverlay';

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

describe('timeline beyond retrogrades', () => {
  const t = chartTimeline(chart, FROM, 365);
  const end = FROM.getTime() + 365 * 86_400_000;
  it('keeps the retrograde bars unchanged', () => {
    expect(t.rows).toEqual(retrogradeTimeline(periodsForChart(chart, FROM, 365), FROM, 365).rows);
  });
  it('marks every New and Full Moon the ephemeris gives in the window, with house and natal contacts for a timed chart', () => {
    const want = lunarCalendar(FROM, 14, chart).filter(d => d.date.getTime() < end && (d.phase === 'New Moon' || d.phase === 'Full Moon'));
    const moons = t.marks.filter(m => m.kind === 'new-moon' || m.kind === 'full-moon');
    expect(moons.map(m => m.date.getTime())).toEqual(want.map(d => d.date.getTime()));
    expect(moons.length).toBeGreaterThanOrEqual(24); expect(moons.length).toBeLessThanOrEqual(26);
    for (const [i, m] of moons.entries()) { expect(m.text).toContain(want[i].sign); expect(m.text).toContain(`house ${want[i].house}`); expect(m.at).toBeGreaterThanOrEqual(0); expect(m.at).toBeLessThanOrEqual(100); }
    expect(moons.some(m => /within 3° of natal/.test(m.text))).toBe(want.some(d => d.contacts.length > 0));
  });
  it('marks the solar return at the calculated instant and the profection year at the birthday', () => {
    const sr = solarReturn(chart, 2027, { lat: chart.input.lat, lon: chart.input.lon, tz: chart.input.tz, placeLabel: '' });
    const mark = t.marks.filter(m => m.kind === 'solar-return');
    expect(mark.length).toBe(1);
    expect(mark[0].date.getTime()).toBe(sr.instant.getTime());
    expect(mark[0].text).toContain(`${sr.instant.toISOString().slice(11, 16)} UTC`);
    const pro = t.marks.filter(m => m.kind === 'profection');
    expect(pro.length).toBe(1);
    expect(pro[0].date.toISOString().slice(0, 10)).toBe('2027-05-03');
    const p = annualProfection(chart, 40)!;
    expect(pro[0].text).toContain(`age 40, house ${p.house}, ${p.sign}`);
    expect(pro[0].text).toContain(p.lord!.name);
  });
  it('marks each calculated slow-planet transit to a personal point on its closest day', () => {
    const want = upcomingEvents(chart, FROM, 365).filter(e => e.kind === 'exact' && e.date.getTime() < end);
    const got = t.marks.filter(m => m.kind === 'transit');
    expect(got.length).toBe(want.length); expect(got.length).toBeGreaterThan(0);
    for (const e of want) expect(got.some(m => m.date.getTime() === e.date.getTime() && m.text.includes(e.title))).toBe(true);
    const u = chartTimeline(untimed, FROM, 365).marks.filter(m => m.kind === 'transit');
    expect(u.length).toBeGreaterThan(0);
    expect(u.some(m => /natal (Moon|Ascendant|Midheaven)/.test(m.text))).toBe(false);
  });
  it('lists marks in date order', () => {
    expect([...t.marks].sort((a, b) => a.date.getTime() - b.date.getTime())).toEqual(t.marks);
  });
  it('without a birth time: no houses, no profection year, solar return to the day only, and it says so', () => {
    const u = chartTimeline(untimed, FROM, 365);
    expect(u.marks.some(m => m.kind === 'profection')).toBe(false);
    expect(u.marks.some(m => /house/.test(m.text))).toBe(false);
    const sr = u.marks.find(m => m.kind === 'solar-return')!;
    expect(sr.text).not.toMatch(/UTC/); expect(sr.text).toMatch(/about/);
    expect(u.notes.length).toBe(1); expect(t.notes).toEqual([]);
  });
  it('a short window that misses the birthday carries no year marks', () => {
    const s = chartTimeline(chart, FROM, 30);
    expect(s.marks.some(m => m.kind === 'solar-return' || m.kind === 'profection')).toBe(false);
    expect(s.marks.every(m => m.date.getTime() < FROM.getTime() + 30 * 86_400_000)).toBe(true);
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
