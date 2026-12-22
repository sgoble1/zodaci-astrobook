import { describe, expect, it } from 'vitest';
import { chapterIndex, chapterState, indexSummary, needsLook, parseChartId, writtenCheck, writtenCheckSummary } from './chapterIndex';
import { computeChart } from './astro';
import { chartSnapshotId, CALC_VERSION } from './chartFacts';

// A fictional reader: no real person.
const INPUT = { date: '1984-11-04', time: '09:15', lat: 40, lon: -75, tz: 'America/New_York', houseSystem: 'placidus' as const };
const NOW = chartSnapshotId(INPUT as never);

describe('chapter index: which chart a chapter was written from', () => {
  it('reads a chart id into its two parts and refuses anything else', () => {
    expect(parseChartId(NOW)).toEqual({ details: NOW.slice(1, 9), method: CALC_VERSION });
    for (const bad of [null, undefined, '', 'abc', 'c123-x', 'x12345678-2026']) expect(parseChartId(bad)).toBeNull();
  });
  it('tells apart: same chart, changed birth details, changed method, both, no record, and no chart to compare with', () => {
    const moved = chartSnapshotId({ ...INPUT, time: '09:45' } as never);
    const oldMethod = `c${NOW.slice(1, 9)}-2025.01-z`; const bothOld = `c${moved.slice(1, 9)}-2025.01-z`;
    expect([NOW, moved, oldMethod, bothOld, null, 'garbage'].map(s => chapterState(s, NOW))).toEqual(['current', 'details', 'method', 'both', 'unrecorded', 'unrecorded']);
    expect([NOW, null].map(s => chapterState(s, null))).toEqual(['no-chart', 'no-chart']);
    expect(['current', 'details', 'method', 'both', 'unrecorded', 'no-chart'].map(s => needsLook(s as never))).toEqual([false, true, true, true, false, false]);
  });
  it('a name or place wording change is not a chart change; a time, place or house-system change is', () => {
    expect(chapterState(chartSnapshotId({ ...INPUT, name: 'Someone Else', place: 'Other wording' } as never), NOW)).toBe('current');
    for (const change of [{ time: '09:16' }, { lat: 40.01 }, { tz: 'America/Chicago' }, { houseSystem: 'whole' }, { date: '1984-11-05' }, { time: null }]) expect(chapterState(chartSnapshotId({ ...INPUT, ...change } as never), NOW)).toBe('details');
  });
  it('numbers chapters by when they were first written, whatever order they are listed in, and does not renumber on rewrite', () => {
    const list = [{ id: 'c', created_at: '2026-03-01T00:00:00Z', chart_snapshot: NOW }, { id: 'a', created_at: '2026-01-01T00:00:00Z', chart_snapshot: null }, { id: 'b', created_at: '2026-02-01T00:00:00Z', chart_snapshot: 'c00000000-old' }];
    const idx = chapterIndex(list, NOW);
    expect(idx.map(e => [e.id, e.number, e.state])).toEqual([['c', 3, 'current'], ['a', 1, 'unrecorded'], ['b', 2, 'both']]);
    expect(chapterIndex([...list].reverse(), NOW).find(e => e.id === 'b')!.number).toBe(2);
    expect(indexSummary(idx)).toBe('1 of 3 written from your current chart · 1 from earlier details or an earlier method · 1 without a chart record.');
    expect(indexSummary([])).toBe('');
    expect(indexSummary(chapterIndex(list, null))).toContain('not available');
  });
  it('checks only placements the chapter itself writes out, against the chart calculated today', () => {
    const chart = computeChart(INPUT as never);
    const sun = chart.bodies.find(b => b.key === 'sun')!.sign; const moon = chart.bodies.find(b => b.key === 'moon')!.sign;
    const wrong = moon === 'Aries' ? 'Taurus' : 'Aries';
    const ok = writtenCheck(`Your Sun in ${sun} asks for depth. Your Moon in ${moon} steadies it.`, chart);
    expect([ok.compared, ok.differs.length]).toEqual([2, 0]);
    expect(writtenCheckSummary(ok)).toBe('2 written placements compared with your chart today: all match.');
    const off = writtenCheck(`Your Sun in ${sun} asks for depth. Your Moon in ${wrong} steadies it.`, chart);
    expect([off.compared, off.differs.length, off.differs[0].original]).toEqual([2, 1, `Moon in ${wrong}`]);
    expect(writtenCheckSummary(off)).toBe('2 written placements compared with your chart today: 1 differs.');
    expect(writtenCheckSummary(writtenCheck('A chapter about patience with no placements named.', chart))).toBe('This chapter writes out no placements that can be compared.');
  });
  it('without a birth time, a written Ascendant is reported as not checkable rather than wrong', () => {
    const untimed = computeChart({ ...INPUT, time: null } as never);
    const c = writtenCheck('Your Ascendant in Leo greets the room.', untimed);
    expect([c.compared, c.differs.length, c.unresolved]).toEqual([0, 0, 1]);
    expect(writtenCheckSummary(c)).toContain('could not be checked');
  });
});
