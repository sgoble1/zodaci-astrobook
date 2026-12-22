import { describe, expect, it } from 'vitest';
import { diagnose, type DiagnosticRow } from './integrationDiagnostics';

const r = (integration: string, state: string, total: number, last_at = '2026-12-20T10:00:00Z'): DiagnosticRow => ({ integration, state, total, last_at });
describe('admin integration diagnostics', () => {
  it('lists every integration, and says plainly when nothing has been recorded rather than calling it healthy', () => {
    const out = diagnose([]);
    expect(out.map(x => x.id)).toEqual(['email', 'payments', 'shop', 'book-printing', 'comic-printing', 'gifts']);
    for (const x of out) { expect(x.state).toBe('none'); expect(x.summary).toMatch(/Nothing recorded in the last 30 days/); }
  });
  it('flags failures and names how many, without hiding the successes', () => {
    const email = diagnose([r('email', 'sent', 12), r('email', 'failed', 2), r('email', 'processing', 1)]).find(x => x.id === 'email')!;
    expect(email.state).toBe('attention');
    expect(email.summary).toBe('12 sent · 2 failed · 1 in progress');
    expect(email.next).toMatch(/failed/i);
  });
  it('reads a clean record as working', () => {
    const pay = diagnose([r('payments', 'processed', 40)]).find(x => x.id === 'payments')!;
    expect([pay.state, pay.summary]).toEqual(['ok', '40 processed']);
  });
  it('keeps test-mode printing apart from real printing and never calls a test job a printed book', () => {
    const p = diagnose([r('book-printing', 'sandbox:CREATED', 3), r('book-printing', 'sandbox:FAILED', 1)]).find(x => x.id === 'book-printing')!;
    expect(p.summary).toBe('Test mode: 3 created, 1 failed');
    expect(p.state).toBe('attention');
    expect(p.next).toMatch(/test mode/i);
  });
  it('reports the newest record time across states', () => {
    const shop = diagnose([r('shop', 'processed', 1, '2026-12-01T00:00:00Z'), r('shop', 'failed', 1, '2026-12-21T00:00:00Z')]).find(x => x.id === 'shop')!;
    expect(shop.lastAt).toBe('2026-12-21T00:00:00Z');
  });
  it('ignores rows it does not understand instead of guessing', () => {
    expect(diagnose([r('mystery', 'ok', 5)]).every(x => x.state === 'none')).toBe(true);
  });
});
