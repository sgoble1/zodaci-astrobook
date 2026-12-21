import { describe, expect, it } from 'vitest';
import { launchChecks, launchReportCsv, PROOFS } from './launchReadiness';

describe('launch checklist export', () => {
  const now = new Date('2026-12-21T12:00:00Z');
  const checks = launchChecks({ payments: { reachable: true, activeSubscriptions: 3 }, lulu: null, admins: 1, maintenance: false });
  const csv = launchReportCsv(checks, { 'test-purchase': { date: '2026-12-01', note: '=order 12' }, 'security-review': { date: '2026-01-01' } }, now);
  const lines = csv.split('\r\n');
  it('has one row per live check and per proof, under a header', () => {
    expect(lines).toHaveLength(1 + checks.length + PROOFS.length);
    expect(lines[0]).toBe('"Section","Item","State","Detail","Date done","Note","Checked at (UTC)"');
  });
  it('states what could not be checked instead of leaving it out', () => {
    expect(lines.find(l => l.includes('AstroBook printing'))).toContain('"Could not check"');
  });
  it('shows a recorded proof with its date, an expired one as needing action, and a missing one as not proven', () => {
    expect(lines.find(l => l.includes('Test purchase completed'))).toContain('"Ready"');
    expect(lines.find(l => l.includes('Test purchase completed'))).toContain('"2026-12-01"');
    expect(lines.find(l => l.includes('Security review run'))).toContain('"Needs action"');
    const sample = lines.find(l => l.includes('Printed sample inspected'))!;
    expect(sample).toContain('"Not proven yet"'); expect(sample).toContain('"","","2026-12-21T12:00:00.000Z"');
  });
  it('never lets a note run as a spreadsheet formula', () => {
    expect(csv).toContain(`"'=order 12"`);
  });
});
