import { describe, it, expect } from 'vitest';
import { tourSteps } from './welcomeTour';
import { MEMBER_DOMAINS, domainFor } from './memberNav';

describe('welcome tour', () => {
  const steps = tourSteps();
  it('names every main section by its menu label', () => {
    const text = steps.map(s => s.body).join(' ');
    for (const d of MEMBER_DOMAINS) expect(text).toContain(d.label);
  });
  it('only links to pages that belong to a menu section', () => {
    for (const s of steps.filter(x => x.to)) expect(domainFor(s.to!)).not.toBeNull();
  });
  it('places SmartChat and the Workbook where the menu puts them', () => {
    const step = steps.find(s => s.title === 'Ask, practise, create')!;
    expect(step.body).toContain(MEMBER_DOMAINS.find(d => d.columns.some(c => c.items.some(i => i.to === '/chat')))!.label);
  });
});

import { forgetTour, markTourSeen, tourKeyStep, tourSeen } from './welcomeTour';
describe('first-use tour is remembered per account', () => {
  const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }; };
  it('shows once per account on a shared device', () => {
    const s = store();
    expect(tourSeen(s, 'a')).toBe(false);
    markTourSeen(s, 'a');
    expect(tourSeen(s, 'a')).toBe(true);
    expect(tourSeen(s, 'b')).toBe(false);
  });
  it('does not show again on a device that finished it before accounts were tracked', () => {
    const s = store(); s.setItem('zodaci-welcome-tour-v1', '1');
    expect(tourSeen(s, 'anyone')).toBe(true);
  });
  it('can be replayed from Instructions', () => {
    const s = store(); s.setItem('zodaci-welcome-tour-v1', '1'); markTourSeen(s, 'a');
    forgetTour(s, 'a');
    expect(tourSeen(s, 'a')).toBe(false);
  });
  it('moves with the arrow keys and stops at both ends', () => {
    expect(tourKeyStep('ArrowRight', 0, 8)).toBe(1);
    expect(tourKeyStep('ArrowRight', 7, 8)).toBe(7);
    expect(tourKeyStep('ArrowLeft', 0, 8)).toBe(0);
    expect(tourKeyStep('Enter', 3, 8)).toBe(3);
  });
});
