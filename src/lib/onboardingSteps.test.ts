import { describe, expect, it } from 'vitest';
import { birthDateProblem, firstIncompleteStep, resolveStep } from './onboardingSteps';

describe('birth details steps', () => {
  it('opens the first step when the address names none', () => { expect(resolveStep(null, [true, true, true, true, true])).toBe(0); });
  it('opens the requested step once the earlier ones are complete', () => { expect(resolveStep('3', [true, true, true, false, false])).toBe(2); });
  it('never skips past an unfinished step', () => { expect(resolveStep('5', [true, false, true, true, false])).toBe(1); });
  it('ignores nonsense and out-of-range steps', () => {
    expect(resolveStep('abc', [true, true, true, true, true])).toBe(0);
    expect(resolveStep('-4', [true, true, true, true, true])).toBe(0);
    expect(resolveStep('99', [true, true, true, true, true])).toBe(4);
  });
  it('finds the first unfinished step', () => { expect(firstIncompleteStep([true, true, false, false, false])).toBe(2); });
});

describe('birth date check', () => {
  const today = new Date(2026, 11, 18);
  it('accepts a past date and today', () => { expect(birthDateProblem('1993-03-25', today)).toBe(''); expect(birthDateProblem('2026-12-18', today)).toBe(''); });
  it('rejects a future date', () => { expect(birthDateProblem('2026-12-19', today)).toMatch(/future/); });
  it('rejects a day that does not exist', () => { expect(birthDateProblem('2001-02-30', today)).toMatch(/does not exist/); });
  it('rejects years before 1800', () => { expect(birthDateProblem('1750-01-01', today)).toMatch(/1800/); });
});
