/**
 * Whether a saved profile holds a chart a reading can be written from. Checked before any AI admission, charge or
 * provider call: an empty or damaged chart must stop the request, never reach a model that then answers
 * "your placements are missing" and has that saved as a finished reading.
 * An unknown birth time is a valid chart (no houses or angles are required). This copy serves the app; supabase/functions/_shared/chart-ready.ts is the server copy
 * and chartReady.test.ts keeps the two in step.
 */
export const REQUIRED_BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as const;
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

export type ChartNeed = 'birth' | 'chart' | 'placements';
export const CHART_NEED_CODE = 'chart_incomplete';
export const CHART_NEED_MESSAGE: Record<ChartNeed, string> = {
  birth: 'Save your birth details first.',
  chart: 'Your saved chart could not be read. Open My Chart, save your birth details again, then retry.',
  placements: 'Your saved chart is missing planet positions, so nothing was written. Open My Chart, save your birth details again, then retry.',
};

const whole = (v: unknown, max: number) => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;
/** One placement as the calculator saves it: a name, one of the twelve signs, and whole degrees and minutes. */
export function placementUsable(b: unknown): boolean {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return false;
  const { name, sign, deg, min } = b as Record<string, unknown>;
  return typeof name === 'string' && !!name.trim() && typeof sign === 'string' && SIGNS.includes(sign) && whole(deg, 29) && whole(min, 59);
}

/** What is missing before a reading can be written, or null when the chart is usable. */
export function chartNeed(profile: unknown): ChartNeed | null {
  const p = profile && typeof profile === 'object' ? profile as Record<string, unknown> : null;
  if (!p || typeof p.birth_date !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(p.birth_date)) return 'birth';
  const chart = p.chart;
  if (!chart || typeof chart !== 'object' || Array.isArray(chart)) return 'chart';
  const bodies = (chart as Record<string, unknown>).bodies;
  if (!Array.isArray(bodies)) return 'placements';
  const named = new Set(bodies.filter(placementUsable).map(b => (b as { name: string }).name));
  return REQUIRED_BODIES.every(n => named.has(n)) ? null : 'placements';
}
export const chartReady = (profile: unknown): boolean => chartNeed(profile) === null;
