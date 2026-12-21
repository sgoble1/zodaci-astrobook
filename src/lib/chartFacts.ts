/**
 * Chart fact register (plan items 05 · 02A/02B). One place that states, for every value a page may print about a
 * chart, how it was calculated, from which source, with which version, what it depends on and how certain it is.
 * Every longitude is printed through fmtLon, so the wheel, a chapter and an export cannot disagree by a minute.
 * Nothing here adds a calculation: it reads computeChart and describes it.
 */
import { computeChart, fmtLon, type ChartInput, type ChartResult } from './astro';
import { birthFingerprint } from './birthFingerprint';

/** Bump when a calculation method changes, so saved results can be recognised as made by an older method. */
export const CALC_VERSION = '2026.12-a';

export type FactCertainty = 'calculated' | 'provisional' | 'unavailable';
export type FactInput = 'date' | 'time' | 'place';
export interface ChartFact {
  id: string; label: string; value: string;
  method: string; source: string; version: string;
  dependsOn: FactInput[]; certainty: FactCertainty; note?: string;
}

const ENGINE = 'Astronomy Engine (VSOP87 planets, ELP-based Moon)';
const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
const SOURCE: Record<string, [method: string, source: string]> = {
  northNode: ['Longitude of the Moon’s ascending node for the stated instant (mean or true, as chosen)', 'Lunar node series in lunarNodes.ts'],
  southNode: ['The point opposite the North Node, 180° away', 'Lunar node series in lunarNodes.ts'],
  chiron: ['Interpolated from a table of daily positions for 1940–2060', 'NASA JPL Horizons table'],
  lilith: ['Mean lunar apogee: the mean perigee plus 180°', 'Meeus, Astronomical Algorithms, ch. 47'],
  fortune: ['Day birth: Ascendant + Moon − Sun. Night birth: Ascendant + Sun − Moon', 'Calculated Ascendant, Sun and Moon'],
  vertex: ['Western crossing of the ecliptic and the prime vertical', 'Sidereal time and birth latitude'],
};
const NEEDS_TIME = new Set(['fortune', 'vertex']);

/** Short id for the exact calculation inputs. The name and the place wording are not part of it. */
export function chartSnapshotId(input: ChartInput): string {
  const text = `${birthFingerprint({ ...input, time: input.time ? input.time.slice(0, 5) : null, lat: Number(input.lat), lon: Number(input.lon), houseSystem: input.houseSystem ?? 'placidus' })}|${input.nodeMode ?? 'mean'}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return `c${(h >>> 0).toString(16).padStart(8, '0')}-${CALC_VERSION}`;
}

/** Signs the Moon can be in during a civil day whose birth time is unknown. */
function moonSignsThatDay(input: ChartInput): string[] {
  const at = (time: string) => computeChart({ ...input, time }).bodies.find(b => b.key === 'moon')!.sign;
  return [...new Set([at('00:00'), at('12:00'), at('23:59')])];
}

export function chartFacts(chart: ChartResult): ChartFact[] {
  const timed = !!chart.input.time;
  const version = CALC_VERSION;
  // A clock time inside a daylight-saving change leaves the minute of birth uncertain by an hour.
  const clock = chart.flags.find(f => f.topic === 'Clock time');
  const timeCertainty: FactCertainty = clock ? 'provisional' : 'calculated';
  const facts: ChartFact[] = [{
    id: 'instant', label: 'Moment used', version, dependsOn: timed ? ['date', 'time', 'place'] : ['date', 'place'],
    value: `${chart.utc.toISOString().slice(0, 16).replace('T', ' ')} UTC${timed ? '' : ' (local noon, because no birth time was given)'}`,
    method: 'Local clock time converted with the historical time-zone and daylight-saving rule for the birthplace',
    source: 'IANA time-zone database', certainty: timed ? timeCertainty : 'provisional', note: clock?.note,
  }];
  for (const b of chart.bodies) {
    const [method, source] = SOURCE[b.key] ?? ['Apparent geocentric ecliptic longitude for the stated instant, tropical zodiac', ENGINE];
    const dependsOn: FactInput[] = NEEDS_TIME.has(b.key) ? ['date', 'time', 'place'] : timed ? ['date', 'time', 'place'] : ['date', 'place'];
    if (b.key === 'moon' && !timed) {
      const signs = moonSignsThatDay(chart.input);
      facts.push({ id: b.key, label: b.name, version, dependsOn, method, source, certainty: 'provisional',
        value: signs.length > 1 ? `${signs.join(' or ')} — the Moon changed sign that day` : `${signs[0]} — degree not stated without a birth time`,
        note: 'The Moon moves about 13° a day, so only what holds for the whole day is shown.' });
      continue;
    }
    const place = fmtLon(b.lon).text;
    facts.push({ id: b.key, label: b.name, version, dependsOn, method, source, certainty: 'calculated',
      value: `${place}${b.house != null ? `, ${ordinal(b.house)} house` : ''}${b.retro && !['northNode', 'southNode'].includes(b.key) ? ', retrograde' : ''}${timed ? '' : ' (noon position)'}`,
      note: timed ? b.note : 'Calculated for local noon; without a birth time it can differ by up to about half a day of motion.' });
  }
  for (const [id, label, lon] of [['asc', 'Ascendant', chart.asc], ['mc', 'Midheaven', chart.mc]] as const) {
    facts.push(lon == null
      ? { id, label, version, dependsOn: ['date', 'time', 'place'], certainty: 'unavailable', value: 'Not calculated without a birth time', method: 'Needs the minute of birth: this point moves about one degree every four minutes', source: 'Sidereal time and birth latitude' }
      : { id, label, version, dependsOn: ['date', 'time', 'place'], certainty: timeCertainty, value: fmtLon(lon).text, method: 'From Greenwich apparent sidereal time, birth longitude and latitude', source: 'Sidereal time and birth latitude', note: clock?.note });
  }
  const system = chart.input.houseSystem ?? 'placidus';
  const fallback = chart.flags.find(f => f.topic === 'Houses');
  facts.push(chart.cusps
    ? { id: 'houses', label: 'House system', version, dependsOn: ['date', 'time', 'place'], certainty: timeCertainty, value: fallback ? 'Porphyry (Placidus has no solution at this latitude and moment)' : system[0].toUpperCase() + system.slice(1), method: 'Twelve cusps from the Ascendant, Midheaven, sidereal time and latitude', source: 'Sidereal time and birth latitude', note: fallback?.note ?? clock?.note }
    : { id: 'houses', label: 'House system', version, dependsOn: ['date', 'time', 'place'], certainty: 'unavailable', value: 'Not calculated without a birth time', method: 'Needs the minute of birth; no cusps are estimated', source: 'Sidereal time and birth latitude' });
  for (const a of chart.aspects) facts.push({
    id: `aspect:${a.a}|${a.type}|${a.b}`, label: `${a.a} ${a.type.toLowerCase()} ${a.b}`, version, dependsOn: timed ? ['date', 'time', 'place'] : ['date', 'place'], certainty: timed ? 'calculated' : 'provisional',
    value: `${a.orb.toFixed(2)}° from exact, ${a.direction === 'undetermined' ? 'direction not determined' : a.direction}`,
    method: 'Separation of the two longitudes against the exact angle; direction from each body’s motion over ten minutes', source: ENGINE,
  });
  return facts;
}

export const factFor = (facts: ChartFact[], id: string) => facts.find(f => f.id === id);

export interface FeatureFact {
  id: string; label: string; tradition: string;
  /** File under src/ that calculates it, and the page that shows it. Both null when not built. */
  module: string | null; display: string | null;
  method: string; needs: FactInput[]; status: 'implemented' | 'not-implemented';
}
const F = (id: string, label: string, tradition: string, module: string, display: string, needs: FactInput[], method: string): FeatureFact => ({ id, label, tradition, module, display, needs, method, status: 'implemented' });
const missing = (id: string, label: string, tradition: string, needs: FactInput[], method: string): FeatureFact => ({ id, label, tradition, module: null, display: null, needs, method, status: 'not-implemented' });
const DTP: FactInput[] = ['date', 'time', 'place'], DP: FactInput[] = ['date', 'place'], D: FactInput[] = ['date'];

/** Feature-to-fact map (02B): each calculated output, where it is calculated, where it is shown and what it needs. */
export const FEATURE_FACTS: FeatureFact[] = [
  F('placements', 'Planet and point positions', 'Western', 'lib/astro.ts', '/planets', DP, 'Geocentric ecliptic longitudes in the tropical zodiac; a birth time sharpens the Moon'),
  F('angles', 'Ascendant and Midheaven', 'Western', 'lib/astro.ts', '/my-chart', DTP, 'From apparent sidereal time and birthplace; not shown without a birth time'),
  F('houses', 'Houses', 'Western', 'lib/astro.ts', '/houses', DTP, 'Placidus by default; Porphyry, Whole Sign and Equal selectable; Porphyry near the poles'),
  F('aspects', 'Aspects and orbs', 'Western', 'lib/astro.ts', '/aspects', DP, 'Angular separation against each exact angle, with wider orbs for the Sun and Moon'),
  F('aspect-direction', 'Applying or separating', 'Western', 'lib/astro.ts', '/aspects', DP, 'Whether the gap closes or opens over ten minutes; undetermined for angles and untimed Moon'),
  F('retrograde-natal', 'Retrograde at birth', 'Western', 'lib/astro.ts', '/planets', DP, 'Sign of the longitude change across one day centred on the birth moment'),
  F('nodes', 'Lunar nodes', 'Western', 'lib/lunarNodes.ts', '/chart-dynamics', DP, 'Mean or true ascending node, shown side by side with the difference'),
  F('chiron', 'Chiron', 'Western', 'lib/chiron.ts', '/planets', DP, 'Interpolated from a NASA JPL Horizons table covering 1940–2060; left out beyond it'),
  F('lots', 'Part of Fortune', 'Hellenistic', 'lib/astro.ts', '/planets', DTP, 'Only the Lot of Fortune, with the day and night formulas; other lots are not calculated'),
  F('rulers', 'Sign rulers', 'Western', 'lib/signRulers.ts', '/results', DP, 'Traditional and modern rulership table applied to calculated signs'),
  F('patterns', 'Chart patterns', 'Western', 'lib/chartPatterns.ts', '/findings', DP, 'Pattern detection from calculated aspects with fixed, published orbs'),
  F('elements-modes', 'Elements and modes', 'Western', 'lib/resultsEngine.ts', '/chart-elements', DP, 'Counts of calculated placements by element and mode; no personality score'),
  F('shapes', 'Jones chart shapes', 'Western', 'lib/jonesShapes.ts', '/chart-dynamics', DP, 'Classification of the spread of planetary longitudes around the wheel'),
  F('speeds', 'Planetary speeds', 'Western', 'lib/planetaryDynamics.ts', '/chart-dynamics', DP, 'Daily motion of each planet at the birth moment against its average'),
  F('fixed-stars', 'Fixed-star contacts', 'Western', 'components/chart/ChartWheel.tsx', '/star-map', DP, 'Star longitudes read from the Compendium and compared with chart points'),
  F('profections', 'Annual profection', 'Hellenistic', 'lib/profections.ts', '/profection', DTP, 'One house per year of age counted from the Ascendant sign'),
  F('transits', 'Transits to the chart', 'Western', 'lib/transitOverlay.ts', '/transits', DP, 'Current planetary longitudes compared with the birth positions'),
  F('retrogrades', 'Retrograde periods', 'Western', 'lib/retrogrades.ts', '/retrogrades', D, 'Station dates and shadow ranges found from the planets’ calculated motion'),
  F('solar-return', 'Solar return', 'Western', 'lib/solarReturn.ts', '/solar-return', DTP, 'The instant each year when the Sun returns to its birth longitude'),
  F('progressions', 'Secondary progressions', 'Western', 'lib/progressions.ts', '/progressions', DP, 'A day for a year for the ten planets and the Moon phase; progressed angles and houses are not calculated'),
  missing('progressed-angles', 'Progressed angles and houses', 'Western', DTP, 'Not calculated: the result depends on a convention (solar arc, Naibod or daily houses) that is not chosen for the reader'),
  F('life-cycles', 'Life cycles', 'Western', 'lib/lifeCycles.ts', '/timeline', DP, 'Dates when slow planets first return to or aspect their birth positions'),
  F('ephemeris', 'Daily ephemeris', 'Western', 'lib/ephemeris.ts', '/ephemeris', D, 'Monthly table of planetary longitudes, stated in UTC'),
  F('moon-calendar', 'Moon calendar', 'Western', 'lib/lunarCalendar.ts', '/moon-calendar', D, 'Lunar phases and sign changes from the calculated Sun–Moon angle'),
  F('sky-now', 'Sky today', 'Western', 'lib/skyNow.ts', '/forecast', D, 'Current positions for the public bulletin; no personal chart involved'),
  F('synastry', 'Relationship comparison', 'Western', 'lib/synastry.ts', '/relationships', DP, 'Aspects between two calculated charts, house overlays and a midpoint composite'),
  F('bazi', 'Ba Zi four pillars', 'Chinese', 'lib/bazi.ts', '/bazi', DTP, 'Sexagenary pillars with solar-term boundaries; the hour pillar needs a birth time'),
  F('chinese', 'Chinese year sign', 'Chinese', 'lib/otherSystems.ts', '/chinese', D, 'Year animal and element with the solar new-year boundary'),
  F('jyotish', 'Jyotish positions', 'Vedic', 'lib/systemFacts.ts', '/other-systems', DP, 'Sidereal longitudes from the calculated positions using the Lahiri ayanamsa'),
  F('maya', 'Maya day sign', 'Maya', 'lib/otherSystems.ts', '/other-systems', D, 'Tzolk’in day count from the birth date'),
  F('tibetan', 'Tibetan year', 'Tibetan', 'lib/otherSystems.ts', '/other-systems', D, 'Year animal and element by the Tibetan calendar year'),
  F('nine-star-ki', 'Nine Star Ki', 'Japanese', 'lib/systemFacts.ts', '/other-systems', D, 'Year star from the birth year with the early-February boundary'),
  F('celtic', 'Celtic tree sign', 'Celtic', 'lib/otherSystems.ts', '/other-systems', D, 'Tree month from the birth date in the modern tree calendar'),
  F('tarot', 'Tarot birth cards', 'Tarot', 'lib/otherSystems.ts', '/other-systems', D, 'Birth cards reduced from the digits of the birth date'),
  F('numerology', 'Numerology', 'Chaldean and Pythagorean', 'lib/numerologyCross.ts', '/numerology', D, 'Number reductions of the birth date and, when given, the name'),
  F('lo-shu', 'Lo Shu square', 'Chinese', 'lib/loshu.ts', '/bazi', D, 'Digits of the birth date placed on the nine-cell square'),
  F('kua', 'Kua number', 'Feng Shui', 'lib/kua.ts', '/feng-shui', D, 'Kua from birth year and sex, with the solar-year boundary; source differences shown'),
  F('bagua', 'Bagua directions', 'Feng Shui', 'lib/kua.ts', '/feng-shui/bagua', D, 'Favourable and unfavourable directions that follow from the Kua group'),
  F('flying-stars', 'Flying Stars', 'Feng Shui', 'content/fengshui.ts', '/feng-shui/flying-stars', D, 'Annual and monthly star charts flown from the period and centre star'),
  missing('midpoints', 'Midpoint trees', 'Western', DP, 'Not calculated for a single chart; only the two-chart composite uses midpoints'),
  missing('other-lots', 'Other Hermetic lots', 'Hellenistic', DTP, 'Only the Lot of Fortune is calculated; Spirit and the others are not'),
];

const cell = (s: string) => /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
/** The register as a spreadsheet file. The first line carries the chart id, so a printed proof can be matched to its chart. */
export function factsCsv(facts: ChartFact[], snapshot: string): string {
  return [`Zodaci chart fact sheet,${snapshot}`, 'Value,Reads,Certainty,How it was calculated,Source,Method version',
    ...facts.map(f => [f.label, f.value, f.certainty, f.method, f.source, f.version].map(cell).join(','))].join('\n');
}
