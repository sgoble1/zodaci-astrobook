import { describe, expect, it } from 'vitest';
import { computeChart } from './astro';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { chartCheckRows, formatArc, MATCH_DEG, CLOSE_DEG } from './editionCheck';

// A founder edition quotes its own placements; the page compares them with the calculated chart. Fictional chart here.
const chart = computeChart(SAMPLE_READER_INPUT);
const sun = chart.bodies.find(b => b.key === 'sun')!.lon;
const p = (key: string, lon: number) => ({ key, label: key, volume: 'Volume I', lon });

describe('edition text against the calculated chart', () => {
  it('matches within 6 minutes of arc, is close within a degree and differs beyond that', () => {
    const rows = chartCheckRows([p('sun', sun + 0.05), p('sun', sun - 0.5), p('sun', sun + 3), p('asc', chart.asc!), p('mc', chart.mc! + 2)], chart);
    expect(rows.map(r => r.status)).toEqual(['match', 'close', 'differs', 'match', 'differs']);
    expect(rows[2].diff).toBeCloseTo(3, 5);
    expect(rows[2].diffText).toBe('3°00′');
    expect([MATCH_DEG, CLOSE_DEG]).toEqual([0.1, 1]);
  });
  it('measures the short way round the zodiac', () => {
    const moved = { ...chart, bodies: chart.bodies.map(b => b.key === 'sun' ? { ...b, lon: 359.98 } : b) };
    expect(chartCheckRows([p('sun', 0.02)], moved)[0].status).toBe('match');
  });
  it('reports a quoted point the chart does not have as missing instead of inventing a position', () => {
    const untimed = { ...chart, asc: null, mc: null };
    const rows = chartCheckRows([p('asc', 40), p('vulcan', 10)], untimed);
    expect(rows.map(r => [r.status, r.calculated, r.diff])).toEqual([['missing', '—', null], ['missing', '—', null]]);
  });
  it('never changes the quoted value', () => {
    const q = p('sun', sun + 3);
    expect(chartCheckRows([q], chart)[0].lon).toBe(q.lon);
  });
  it('writes small arcs in minutes and rounds 60 minutes up', () => {
    expect(formatArc(0.05)).toBe('3′'); expect(formatArc(1.5)).toBe('1°30′'); expect(formatArc(1.9999)).toBe('2°00′');
  });
});
