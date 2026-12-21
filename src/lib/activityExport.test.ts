import { describe, expect, it } from 'vitest';
import { activityCountsCsv } from './activityExport';

describe('activity export (counts only)', () => {
  const csv = activityCountsCsv({
    pages: [['/my-chart', { secs: 320, visits: 4 }]], tools: [['Download fact sheet', 2]], media: [['Episode one', { plays: 3, finished: 1 }]], visits: 5, activeSeconds: 900,
  }, { everyone: false, days: 7 }, new Date('2026-12-21T00:00:00Z'));
  const lines = csv.split('\r\n');
  it('lists totals per page, button and media item', () => {
    expect(lines[0]).toBe('"Kind","Item","Count","Active seconds","Finished"');
    expect(lines).toContain('"Page","/my-chart","4","320",""');
    expect(lines).toContain('"Button or tool","Download fact sheet","2","",""');
    expect(lines).toContain('"Media","Episode one","3","","1"');
  });
  it('names the scope without naming the person', () => {
    expect(lines[1]).toContain('One member · last 7 days');
    expect(csv).not.toMatch(/@|user_id|[0-9a-f]{8}-[0-9a-f]{4}/);
  });
});
