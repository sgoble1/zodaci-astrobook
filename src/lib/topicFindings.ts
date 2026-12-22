/**
 * "What this reading rests on" (the deterministic part of the planned Intelligence Layer; provisional name).
 * For one reading topic it lists, in separate layers that are never mixed:
 *   1. calculated — positions and aspects from the chart, each with its certainty (provisional or unavailable without a birth time);
 *   2. traditional link — the convention that connects that point or house to the topic. A convention, not a fact about a life;
 *   3. in the text — whether the reading itself names that placement (read from the reading's own wording).
 * It never scores, ranks or predicts, writes no interpretation of its own, and uses no AI.
 */
import type { ChartResult } from './astro';
import { chartFacts, factFor, type ChartFact } from './chartFacts';
import { readingFacts } from './readingInsights';

type Factors = { points: string[]; houses: number[] };
/** Zodaci's selection of commonly used significators per topic. Other astrologers choose differently; this is a convention. */
export const TOPIC_FACTORS: Record<string, Factors> = {
  'big-three': { points: ['sun', 'moon', 'asc'], houses: [] },
  purpose: { points: ['sun', 'northNode', 'mc'], houses: [9, 10] },
  love: { points: ['venus', 'mars', 'moon'], houses: [5, 7] },
  career: { points: ['mc', 'saturn', 'sun'], houses: [6, 10] },
  money: { points: ['venus', 'jupiter'], houses: [2, 8] },
  mind: { points: ['mercury'], houses: [3, 9] },
  health: { points: ['moon', 'mars', 'saturn'], houses: [1, 6] },
  'family-home': { points: ['moon'], houses: [4] },
  obstacles: { points: ['saturn', 'mars'], houses: [6, 12] },
  'shadow-work': { points: ['pluto', 'chiron', 'lilith'], houses: [8, 12] },
  'past-lives': { points: ['southNode', 'saturn'], houses: [12] },
  'spiritual-gifts': { points: ['neptune', 'moon', 'jupiter'], houses: [9, 12] },
  'sex-attraction': { points: ['venus', 'mars', 'pluto'], houses: [5, 8] },
  'core-personality': { points: ['sun', 'asc', 'mars'], houses: [1] },
  'core-emotions': { points: ['moon'], houses: [4] },
  'core-friendship': { points: ['venus', 'jupiter'], houses: [11] },
  'core-creativity': { points: ['sun', 'venus'], houses: [5] },
  'core-work-style': { points: ['mercury', 'saturn'], houses: [6] },
  'core-leadership': { points: ['sun', 'mars', 'saturn'], houses: [10] },
  'core-self-worth': { points: ['sun', 'venus'], houses: [2] },
  'core-resilience': { points: ['saturn', 'mars', 'moon'], houses: [] },
  'core-learning': { points: ['mercury', 'jupiter'], houses: [3, 9] },
  'core-beliefs-travel': { points: ['jupiter'], houses: [9] },
  'core-freedom-change': { points: ['uranus'], houses: [] },
  'core-legacy': { points: ['saturn', 'mc', 'northNode'], houses: [10] },
};
/** What tradition commonly associates with each point and house. One short phrase each; conventions, not findings. */
export const POINT_TRADITION: Record<string, string> = {
  sun: 'identity and direction', moon: 'feeling, need and habit', mercury: 'thinking and speech', venus: 'affection, taste and what is valued',
  mars: 'drive, desire and conflict', jupiter: 'growth, belief and opportunity', saturn: 'limits, duty and long effort', uranus: 'change and independence',
  neptune: 'imagination and the unseen', pluto: 'intensity and deep change', chiron: 'a sore point that teaches', lilith: 'what is refused or kept apart',
  northNode: 'the direction of growth', southNode: 'what is already familiar', asc: 'approach and first impression', mc: 'public role and vocation',
};
export const HOUSE_TRADITION: Record<number, string> = {
  1: 'self and body', 2: 'money and possessions', 3: 'learning, siblings and short journeys', 4: 'home and family', 5: 'pleasure, romance and creativity', 6: 'work routines and health',
  7: 'partnership', 8: 'shared resources and intimacy', 9: 'belief, study and travel', 10: 'career and reputation', 11: 'friends and community', 12: 'retreat and what is hidden',
};

export type PointFinding = { id: string; fact: ChartFact; link: string; inText: boolean | null };
export type HouseFinding = { house: number; link: string; occupants: string[] };
export type TopicFindings = {
  scope: 'chart' | 'none'; timed: boolean;
  points: PointFinding[]; houses: HouseFinding[]; aspects: ChartFact[];
  /** Plain reasons something that would normally be listed is absent. */
  leftOut: string[];
};

const WRITTEN: Record<string, string> = { asc: 'Ascendant', mc: 'Midheaven', northNode: 'North Node', southNode: 'South Node', lilith: 'Lilith' };
export function topicFindings(slug: string, chart: ChartResult, readingText?: string | null): TopicFindings {
  const timed = !!chart.input.time;
  const factors = TOPIC_FACTORS[slug];
  if (!factors) return { scope: 'none', timed, points: [], houses: [], aspects: [], leftOut: ['This reading is not built on a fixed set of birth-chart points, so no list is shown for it.'] };
  const facts = chartFacts(chart); const leftOut: string[] = [];
  const written = readingText ? readingFacts(readingText, 80).placements : null;
  const points: PointFinding[] = [];
  for (const id of factors.points) {
    const fact = factFor(facts, id);
    if (!fact) { leftOut.push(`${WRITTEN[id] ?? id} is not calculated for this chart.`); continue; }
    const body = chart.bodies.find(b => b.key === id);
    const lon = id === 'asc' ? chart.asc : id === 'mc' ? chart.mc : body?.lon;
    const sign = body?.sign ?? (lon != null ? fact.value.match(/[A-Z][a-z]+/)?.[0] : undefined);
    const name = WRITTEN[id] ?? body?.name ?? fact.label;
    points.push({ id, fact, link: POINT_TRADITION[id] ?? '', inText: written && sign && fact.certainty !== 'unavailable' ? written.includes(`${name} in ${sign}`) : null });
  }
  const houses: HouseFinding[] = [];
  if (factors.houses.length) {
    if (!timed) leftOut.push(`Houses need a birth time, so ${factors.houses.map(h => `house ${h}`).join(' and ')} ${factors.houses.length === 1 ? 'is' : 'are'} left out rather than guessed.`);
    else for (const h of factors.houses) houses.push({ house: h, link: HOUSE_TRADITION[h], occupants: chart.bodies.filter(b => b.house === h).map(b => b.name) });
  }
  const names = new Set(points.map(p => chart.bodies.find(b => b.key === p.id)?.name).filter(Boolean) as string[]);
  const aspects = facts.filter(f => f.id.startsWith('aspect:')).filter(f => { const [a, , b] = f.id.slice(7).split('|'); return names.has(a) && names.has(b); });
  if (!timed && points.some(p => p.id === 'moon')) leftOut.push('Without a birth time the Moon’s position is provisional: it moves about 13° in a day.');
  return { scope: 'chart', timed, points, houses, aspects, leftOut };
}
export const FINDINGS_NOTE = 'The positions are calculated. The links to this topic are astrological conventions, chosen by Zodaci from commonly used ones; other astrologers choose differently. Whether any of it fits your life is yours to judge: a chart cannot confirm events or character.';
