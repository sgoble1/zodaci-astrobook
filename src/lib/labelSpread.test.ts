import { describe, expect, it } from 'vitest';
import { labelTiers, spreadAngles } from './labelSpread';

const sep = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const minSep = (xs: number[]) => Math.min(...xs.flatMap((a, i) => xs.slice(i + 1).map(b => sep(a, b))));
describe('chart labels do not sit on top of each other', () => {
  it('leaves well-spaced positions exactly where they are', () => {
    expect(spreadAngles([10, 100, 200, 300], 11)).toEqual([10, 100, 200, 300]);
    expect(spreadAngles([], 11)).toEqual([]); expect(spreadAngles([359.5], 11)).toEqual([359.5]);
  });
  it('opens a cluster evenly around its own middle, keeping the order', () => {
    expect(spreadAngles([10, 11, 12], 10)).toEqual([1, 11, 21]);
    expect(spreadAngles([12, 10, 11], 10)).toEqual([21, 1, 11]); // answers come back in the order given
  });
  it('handles a cluster that straddles 0°', () => {
    const out = spreadAngles([358, 1], 10);
    expect(out[0]).toBeCloseTo(354.5); expect(out[1]).toBeCloseTo(4.5);
  });
  it('merges neighbouring clusters that would collide after opening', () => {
    const out = spreadAngles([100, 101, 109, 110], 8);
    expect(minSep(out)).toBeGreaterThanOrEqual(8 - 1e-9);
    expect([...out].sort((a, b) => a - b)).toEqual(out);
  });
  it('always reaches the asked separation when it fits, for many arrangements', () => {
    let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let t = 0; t < 300; t++) {
      const n = 2 + Math.floor(rnd() * 12); const lons = Array.from({ length: n }, () => rnd() < 0.5 ? 40 + rnd() * 25 : rnd() * 360);
      const out = spreadAngles(lons, 11);
      expect(minSep(out), JSON.stringify(lons)).toBeGreaterThanOrEqual(11 - 1e-6);
      for (const v of out) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(360); }
    }
  });
  it('shares the circle evenly when there is not room for the asked separation', () => {
    expect(minSep(spreadAngles(Array.from({ length: 40 }, (_, i) => i), 11))).toBeCloseTo(9);
  });
  it('gives close names different rows and reuses the first row once there is room, including across 0°', () => {
    expect(labelTiers([10, 12, 14, 60], 8)).toEqual([0, 1, 2, 0]);
    expect(labelTiers([14, 10, 12], 8)).toEqual([2, 0, 1]);
    const wrap = labelTiers([2, 358], 8);
    expect(wrap[0]).not.toBe(wrap[1]);
  });
});
