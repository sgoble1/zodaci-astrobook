import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Member search lists destinations by name. It must never pull private edition text into the browser to search it.
const src = readFileSync('src/components/common/MemberSearch.tsx', 'utf8');
describe('member search', () => {
  it('does not load private edition content', () => {
    expect(src).not.toMatch(/protectedContent|privateEditionLoader|loadProtected|protected-content|private-edition/);
  });
  it('builds its list from the navigation registry', () => {
    expect(src).toContain("from '@/content/memberNav'");
  });
});
