/**
 * Placement helpers for marks drawn around a circle (planet symbols, star names). They only move where a label is
 * drawn; the true position is never changed, and each chart still draws a line or dot at the real longitude.
 */
const norm = (d: number) => ((d % 360) + 360) % 360;

/**
 * Display angles for marks at the given longitudes so that neighbours are at least `gap` degrees apart. A crowded
 * group opens evenly around its own middle; marks with room stay exactly where they are. Answers keep the input order.
 * When there is no room for the gap at all, the marks share the circle evenly.
 */
export function spreadAngles(lons: number[], gap: number): number[] {
  const n = lons.length;
  if (n < 2) return lons.map(norm);
  const g = Math.min(gap, 360 / n);
  const sorted = lons.map((l, i) => ({ l: norm(l), i })).sort((a, b) => a.l - b.l);
  // Start the walk just after the widest empty arc, so no crowded group is cut in two at 0°.
  let start = 0; let widest = -1;
  for (let k = 0; k < n; k++) { const d = (k === n - 1 ? sorted[0].l + 360 : sorted[k + 1].l) - sorted[k].l; if (d > widest) { widest = d; start = (k + 1) % n; } }
  const seq = Array.from({ length: n }, (_, k) => { const o = sorted[(start + k) % n]; return { i: o.i, l: o.l + (start + k >= n ? 360 : 0) }; });
  // Groups of neighbours that have to move together; each sits centred on the mean of its members.
  const groups: { from: number; to: number; sum: number }[] = [];
  const first = (x: { from: number; to: number; sum: number }) => x.sum / (x.to - x.from + 1) - (x.to - x.from) / 2 * g;
  const last = (x: { from: number; to: number; sum: number }) => first(x) + (x.to - x.from) * g;
  for (let k = 0; k < n; k++) {
    let cur = { from: k, to: k, sum: seq[k].l };
    while (groups.length && last(groups[groups.length - 1]) + g > first(cur) + 1e-9) { const prev = groups.pop()!; cur = { from: prev.from, to: cur.to, sum: prev.sum + cur.sum }; }
    groups.push(cur);
  }
  const out = new Array<number>(n);
  for (const x of groups) for (let k = x.from; k <= x.to; k++) out[seq[k].i] = Math.round(norm(first(x) + (k - x.from) * g) * 1e6) / 1e6;
  return out;
}

/**
 * A row (0, 1, 2 …) for each label so that labels closer than `gap` degrees never share a row. Rows are reused as soon
 * as there is room. Answers keep the input order.
 */
export function labelTiers(lons: number[], gap: number, tiers = 3): number[] {
  const sorted = lons.map((l, i) => ({ l: norm(l), i })).sort((a, b) => a.l - b.l);
  const out = new Array<number>(lons.length).fill(0);
  const near = (a: number, b: number) => { const d = Math.abs(a - b); return Math.min(d, 360 - d) < gap; };
  sorted.forEach((s, k) => {
    const used = new Set<number>();
    for (let j = 0; j < k; j++) if (near(sorted[j].l, s.l)) used.add(out[sorted[j].i]);
    let t = 0; while (used.has(t) && t < tiers - 1) t++;
    out[s.i] = t;
  });
  return out;
}
