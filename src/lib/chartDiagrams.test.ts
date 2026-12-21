import { describe, expect, it } from 'vitest';
import { computeChart } from './astro';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { balance, connectionAtlas, rulerNetwork, ASPECT_TYPES } from './chartDiagrams';

const chart = computeChart(SAMPLE_READER_INPUT);
const untimed = computeChart({ ...SAMPLE_READER_INPUT, time: null });

describe('element and mode balance (12 · 05B)', () => {
  it('counts the ten planets once each, from their calculated signs', () => {
    const b = balance(chart);
    expect(b.elements.map(e => e.name)).toEqual(['Fire', 'Earth', 'Air', 'Water']);
    expect(b.modes.map(m => m.name)).toEqual(['Cardinal', 'Fixed', 'Mutable']);
    expect(b.elements.reduce((n, e) => n + e.count, 0)).toBe(10);
    expect(b.modes.reduce((n, m) => n + m.count, 0)).toBe(10);
    const sun = chart.bodies.find(x => x.key === 'sun')!;
    expect(sun.sign).toBe('Taurus');
    expect(b.elements.find(e => e.name === 'Earth')!.points).toContain('Sun');
    expect(b.modes.find(m => m.name === 'Fixed')!.points).toContain('Sun');
    for (const row of [...b.elements, ...b.modes]) expect(row.count).toBe(row.points.length);
  });
  it('leaves the Moon out when its sign is not settled without a birth time', () => {
    const b = balance(untimed);
    const total = b.elements.reduce((n, e) => n + e.count, 0);
    expect(total === 10 || (total === 9 && b.left.includes('Moon'))).toBe(true);
    expect(b.elements.reduce((n, e) => n + e.count, 0) + b.left.length).toBe(10);
  });
});

describe('ruler network (12 · 05B)', () => {
  it('names the traditional ruler of each planet’s sign and follows it to the end', () => {
    const net = rulerNetwork(chart);
    expect(net.rows).toHaveLength(10);
    const sun = net.rows.find(r => r.key === 'sun')!;
    expect(sun.ruler).toBe('venus');
    expect(sun.chain[0]).toBe('Sun');
    expect(sun.chain[1]).toBe('Venus');
    for (const r of net.rows) {
      expect(['own sign', 'mutual', 'loop']).toContain(r.ends);
      expect(new Set(r.chain).size).toBe(r.chain.length);
    }
    for (const f of net.finals) expect(net.rows.find(r => r.name === f)!.ownSign).toBe(true);
  });
});

describe('connection atlas (12 · 05B)', () => {
  it('lists exactly the calculated aspects, with orb and direction', () => {
    const all = connectionAtlas(chart);
    expect(all.links).toHaveLength(chart.aspects.length);
    const first = all.links[0];
    expect(first.text).toMatch(/^.+ (conjunction|opposition|trine|square|sextile) .+, orb \d+°\d{2}′, (applying|separating|direction not determined)$/);
    expect(first.text).not.toContain('60′');
  });
  it('filters by aspect type and by point, and keeps only points that are linked', () => {
    for (const t of ASPECT_TYPES) expect(connectionAtlas(chart, { type: t }).links.every(l => l.type === t)).toBe(true);
    const moon = connectionAtlas(chart, { point: 'Moon' });
    expect(moon.links.length).toBeGreaterThan(0);
    expect(moon.links.every(l => l.a === 'Moon' || l.b === 'Moon')).toBe(true);
    expect(moon.nodes.every(n => moon.links.some(l => l.a === n.name || l.b === n.name))).toBe(true);
    expect(connectionAtlas(chart, { point: 'Nobody' }).links).toEqual([]);
  });
});
