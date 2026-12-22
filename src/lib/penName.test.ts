import { describe, expect, it } from 'vitest';
import { penNameProblem } from './penName';
describe('pen names (private, off by default)', () => {
  it('accepts 3 to 30 letters, numbers, spaces, dots, dashes and underscores', () => {
    for (const ok of ['Quiet Comet', 'night_owl.7', 'A-b', 'Stargazer 1957']) expect(penNameProblem(ok), ok).toBeNull();
  });
  it('refuses names that are too short, too long, start or end with a symbol, or use other characters', () => {
    for (const bad of ['', 'ab', ' abc', 'abc ', '-abc', '<b>bold</b>', 'a'.repeat(31), 'emoji ✦ name']) expect(penNameProblem(bad), bad).not.toBeNull();
  });
  it('refuses names that could pass for the site or its staff, in any letter case', () => {
    for (const bad of ['Zodaci Team', 'site ADMIN', 'Official Reader', 'support desk', 'Staff member', 'the moderator']) expect(penNameProblem(bad), bad).toMatch(/staff/i);
  });
});
