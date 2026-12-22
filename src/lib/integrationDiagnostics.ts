/**
 * Turns the admin diagnostics counts (last 30 days) into one plain line per integration. It reports what the app's
 * own records show; it never claims a provider is working when nothing has been recorded.
 */
export type DiagnosticRow = { integration: string; state: string; total: number; last_at: string | null };
export type Diagnosis = { id: string; label: string; state: 'ok' | 'attention' | 'none'; summary: string; next: string; lastAt: string | null; tab?: string };

const DEFS: { id: string; label: string; tab?: string; none: string }[] = [
  { id: 'email', label: 'Emails (receipts, gift and shipping notices)', tab: 'newsletter', none: 'No email has been recorded. Sending needs the verified sender domain; nothing here proves delivery.' },
  { id: 'payments', label: 'Payment notices', tab: 'stripe', none: 'No payment notice has arrived. A recorded test purchase is the proof to add to the checklist.' },
  { id: 'shop', label: 'Shop order notices', tab: 'shop', none: 'No shop order notice has arrived. The store-owned shop app has to be installed before orders sync.' },
  { id: 'book-printing', label: 'AstroBook printing', tab: 'orders', none: 'No print job has been created.' },
  { id: 'comic-printing', label: 'AstroComic printing', tab: 'comic', none: 'No comic print job has been created.' },
  { id: 'gifts', label: 'Gift links', tab: 'orders', none: 'No gift link has been created.' },
];
const WORD: Record<string, string> = { sent: 'sent', failed: 'failed', processing: 'in progress', received: 'waiting to be handled', processed: 'processed', claimed: 'claimed', revoked: 'withdrawn', expired: 'expired unclaimed', waiting: 'waiting to be claimed', duplicate: 'repeat deliveries ignored' };
const BAD = /fail|reject|error|cancel/i;

export function diagnose(rows: DiagnosticRow[]): Diagnosis[] {
  return DEFS.map(def => {
    const mine = rows.filter(r => r.integration === def.id && r.total > 0);
    const lastAt = mine.map(r => r.last_at).filter((x): x is string => !!x).sort().at(-1) ?? null;
    if (!mine.length) return { id: def.id, label: def.label, state: 'none', summary: 'Nothing recorded in the last 30 days.', next: def.none, lastAt: null, tab: def.tab };
    const printing = def.id.endsWith('printing');
    let summary: string; let testOnly = false;
    if (printing) {
      const byEnv = new Map<string, string[]>();
      for (const r of mine) { const [env, status = ''] = r.state.split(':'); byEnv.set(env, [...(byEnv.get(env) ?? []), `${r.total} ${status.toLowerCase().replace(/_/g, ' ')}`]); }
      testOnly = [...byEnv.keys()].every(e => e === 'sandbox');
      summary = [...byEnv.entries()].map(([env, parts]) => `${env === 'sandbox' ? 'Test mode' : 'Live'}: ${parts.join(', ')}`).join(' · ');
    } else {
      const order = ['sent', 'processed', 'claimed', 'waiting', 'received', 'failed', 'processing', 'expired', 'revoked'];
      summary = [...mine].sort((a, b) => (order.indexOf(a.state) + 99) % 99 - (order.indexOf(b.state) + 99) % 99).map(r => `${r.total} ${WORD[r.state] ?? r.state}`).join(' · ');
    }
    const failed = mine.filter(r => BAD.test(r.state)).reduce((n, r) => n + r.total, 0);
    const next = failed ? `${failed} failed. Open the tab to see which and retry there.${testOnly ? ' These are test mode jobs; nothing was printed.' : ''}`
      : testOnly ? 'Test mode only: nothing has really been printed yet.' : 'No failures recorded.';
    return { id: def.id, label: def.label, state: failed ? 'attention' : 'ok', summary, next, lastAt, tab: def.tab };
  });
}
