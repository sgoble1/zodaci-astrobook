import { chartReady } from './chartReady';

export const STARTER_CHAPTERS = ['Your Big Three: Sun, Moon and Rising', 'Love and Relationships', 'Work, Purpose and Calling', 'Mind and Communication', 'Drive, Energy and Conflict', 'Growth, Challenges and Life Lessons', 'Sex & Attraction'];
export const STARTER_EVENT = 'astrobook-starters-updated';

/**
 * Whether the automatic first-pages queue may ask for anything: a signed-in paid member whose saved chart has usable
 * placements and who has not stopped writing. An unknown birth time still qualifies; an empty chart never does.
 */
export function starterQueueMayStart(s: { userId?: string | null; tier?: string | null; profile: unknown }): boolean {
  if (!s.userId || !s.tier || s.tier === 'free') return false;
  if ((s.profile as { generation_cancelled?: boolean } | null)?.generation_cancelled) return false;
  return chartReady(s.profile);
}
