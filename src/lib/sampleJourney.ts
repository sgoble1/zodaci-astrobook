import { SAMPLE_EDITION, type EditionPage } from '@/content/sampleEdition';
import { SAMPLE_ISSUE, type AstroComicShowcase, type ShowcasePage } from '@/content/sampleComic';

/** Chart points a printed placement line names, in the keys the sample chapters use for `drawsOn`. */
const NAMED: [RegExp, string, string][] = [
  [/\b(Rising|Ascendant)\b/, 'asc', 'Ascendant'], [/\bSun\b/, 'sun', 'Sun'], [/\bMoon\b/, 'moon', 'Moon'], [/\bMercury\b/, 'mercury', 'Mercury'],
  [/\bVenus\b/, 'venus', 'Venus'], [/\bMars\b/, 'mars', 'Mars'], [/\bJupiter\b/, 'jupiter', 'Jupiter'], [/\bSaturn\b/, 'saturn', 'Saturn'],
  [/\bUranus\b/, 'uranus', 'Uranus'], [/\bNeptune\b/, 'neptune', 'Neptune'], [/\bPluto\b/, 'pluto', 'Pluto'], [/\bChiron\b/, 'chiron', 'Chiron'],
  [/\bNorth Node\b/, 'northNode', 'North Node'], [/\bMidheaven\b/, 'mc', 'Midheaven'],
];
export const placementPoints = (placement: string): string[] => NAMED.filter(([re]) => re.test(placement)).map(([, key]) => key);
export const pointName = (key: string): string => NAMED.find(([, k]) => k === key)?.[2] ?? key;

export interface ComicMatch { page: ShowcasePage; shared: string[]; by: 'title' | 'points' }

/**
 * The drawn sample-comic page that tells the same part of the fictional reader's chart as a sample chapter: the page
 * with the same title, otherwise the page whose printed placement names the most of the chapter's chart points
 * (earliest page on a tie). Null when no drawn page shares a point; nothing is guessed.
 */
export function comicPageFor(chapter: EditionPage, issue: AstroComicShowcase = SAMPLE_ISSUE): ComicMatch | null {
  const shared = (p: ShowcasePage) => placementPoints(p.placement).filter(k => chapter.drawsOn.includes(k));
  const titled = issue.pages.find(p => p.actTitle === chapter.title);
  if (titled) return { page: titled, shared: shared(titled), by: 'title' };
  let best: ComicMatch | null = null;
  for (const p of issue.pages) { const s = shared(p); if (s.length > (best?.shared.length ?? 0)) best = { page: p, shared: s, by: 'points' }; }
  return best;
}

/** Address of the matching comic page for sample chapter `index`, carrying the chapter it came from. */
export const comicLinkFor = (index: number) => `/astrocomic?from=demo&chapter=${index}#from-chapter`;
/** Address that returns to the same sample chapter. */
export const chapterLinkFor = (index: number) => `/demo?tab=edition${index ? `&chapter=${index}` : ''}#demo-chapter`;

export interface SampleJourney { index: number; chapter: EditionPage; match: ComicMatch | null; back: string }

/** Reads the chapter a visitor came from out of the address. Anything but a whole, in-range chapter number is ignored. */
export function journeyFromParams(params: URLSearchParams): SampleJourney | null {
  if (params.get('from') !== 'demo') return null;
  const raw = params.get('chapter') ?? '';
  if (!/^\d{1,2}$/.test(raw)) return null;
  const index = Number(raw); const chapter = SAMPLE_EDITION.pages[index];
  if (!chapter) return null;
  return { index, chapter, match: comicPageFor(chapter), back: chapterLinkFor(index) };
}
