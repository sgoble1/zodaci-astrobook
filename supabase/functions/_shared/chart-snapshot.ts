/**
 * The chart id saved with a generated reading. It must give exactly the id the app shows (chartSnapshotId in
 * src/lib/chartFacts.ts): the birth date, time, coordinates, time zone, house system and node method, hashed, plus the
 * calculation version. Names and place wording are not part of it. src/lib/chartSnapshot.test.ts keeps the two in step.
 */
export const CHART_CALC_VERSION = '2026.12-a';

type BirthProfile = { birth_date?: string | null; birth_time?: string | null; lat?: number | string | null; lon?: number | string | null; tz?: string | null; house_system?: string | null };

export function profileSnapshotId(p: BirthProfile | null | undefined): string | null {
  const lat = Number(p?.lat), lon = Number(p?.lon);
  if (!p?.birth_date || !p.tz || p.lat == null || p.lon == null || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const time = p.birth_time ? String(p.birth_time).slice(0, 5) : '';
  const text = `${[p.birth_date, time, lat.toFixed(4), lon.toFixed(4), p.tz, p.house_system || 'placidus'].join('|')}|mean`;
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return `c${(h >>> 0).toString(16).padStart(8, '0')}-${CHART_CALC_VERSION}`;
}
