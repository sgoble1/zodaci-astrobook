import { ACADEMY, ALL_LESSONS, type Lesson } from '@/content/academy';
import { isFinished } from './readingProgress';

/** Academy lessons are kept in the member's own reading history under this address. */
export const lessonPath = (slug: string) => `/academy/${slug}`;

/** Slugs of current lessons the member has finished, from their own saved reading rows. */
export function completedLessons(rows: { path: string; progress: number }[]): Set<string> {
  const known = new Set(ALL_LESSONS.map(l => l.slug));
  const done = new Set<string>();
  for (const r of rows) {
    const m = r.path.split('#')[0].match(/^\/academy\/([\w-]+)$/);
    if (m && known.has(m[1]) && isFinished(r.progress)) done.add(m[1]);
  }
  return done;
}

export type AcademyProgress = { total: number; done: number; percent: number; byPath: { slug: string; title: string; done: number; total: number }[]; next: Lesson | null };

/** Counts of finished lessons overall and per path, and the first unfinished lesson in teaching order. */
export function academyProgress(done: Set<string>): AcademyProgress {
  const total = ALL_LESSONS.length, count = ALL_LESSONS.filter(l => done.has(l.slug)).length;
  return {
    total, done: count, percent: total ? Math.round((count / total) * 100) : 0,
    byPath: ACADEMY.map(p => ({ slug: p.slug, title: p.title, total: p.lessons.length, done: p.lessons.filter(l => done.has(l.slug)).length })),
    next: ALL_LESSONS.find(l => !done.has(l.slug)) ?? null,
  };
}
