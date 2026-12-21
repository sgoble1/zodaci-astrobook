/**
 * Admin activity export: counts only. It carries page addresses, button names and media titles with their totals —
 * never a person's name or email, the moment of any single action, or anything a member typed.
 */
export type ActivityCounts = {
  pages: [string, { secs: number; visits: number }][];
  tools: [string, number][];
  media: [string, { plays: number; finished: number }][];
  visits: number; activeSeconds: number;
};

const cell = (v: unknown) => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };

export function activityCountsCsv(c: ActivityCounts, scope: { everyone: boolean; days: number }, now = new Date()): string {
  const rows: unknown[][] = [
    ['Kind', 'Item', 'Count', 'Active seconds', 'Finished'],
    ['Summary', `${scope.everyone ? 'Everyone' : 'One member'} · last ${scope.days} day${scope.days === 1 ? '' : 's'} · exported ${now.toISOString()}`, c.visits, c.activeSeconds, ''],
    ...c.pages.map(([path, v]) => ['Page', path, v.visits, v.secs, '']),
    ...c.tools.map(([label, n]) => ['Button or tool', label, n, '', '']),
    ...c.media.map(([title, m]) => ['Media', title, m.plays, '', m.finished]),
  ];
  return rows.map(r => r.map(cell).join(',')).join('\r\n');
}
