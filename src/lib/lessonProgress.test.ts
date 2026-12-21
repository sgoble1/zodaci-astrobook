import { describe, expect, it } from 'vitest';
import { ACADEMY, ALL_LESSONS } from '@/content/academy';
import { academyProgress, completedLessons, lessonPath } from './lessonProgress';

describe('Academy lesson progress', () => {
  const first = ALL_LESSONS[0], second = ALL_LESSONS[1];
  it('a lesson counts as complete only when its saved row is finished', () => {
    const done = completedLessons([{ path: lessonPath(first.slug), progress: 100 }, { path: lessonPath(second.slug), progress: 60 }]);
    expect([...done]).toEqual([first.slug]);
  });
  it('ignores other readings and lessons that no longer exist', () => {
    const done = completedLessons([{ path: '/my-readings/topic/love', progress: 100 }, { path: '/academy/retired-lesson', progress: 100 }, { path: `${lessonPath(first.slug)}#part`, progress: 100 }]);
    expect([...done]).toEqual([first.slug]);
  });
  it('counts by path and overall, and names the next unfinished lesson in order', () => {
    const p = academyProgress(new Set([first.slug]));
    expect(p.total).toBe(ALL_LESSONS.length);
    expect(p.done).toBe(1);
    expect(p.percent).toBe(Math.round(100 / ALL_LESSONS.length));
    expect(p.byPath[0]).toMatchObject({ slug: ACADEMY[0].slug, done: 1, total: ACADEMY[0].lessons.length });
    expect(p.next?.slug).toBe(second.slug);
  });
  it('nothing done is 0% and everything done is 100% with no next lesson', () => {
    expect(academyProgress(new Set()).percent).toBe(0);
    const all = academyProgress(new Set(ALL_LESSONS.map(l => l.slug)));
    expect(all.percent).toBe(100); expect(all.next).toBeNull();
  });
});
