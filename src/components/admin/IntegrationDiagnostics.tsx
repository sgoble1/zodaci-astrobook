import { Link } from 'react-router-dom';
import { useAsyncData } from '@/hooks/useAsyncData';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { diagnose, type DiagnosticRow } from '@/lib/integrationDiagnostics';

const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const MARK = { ok: 'No failures', attention: 'Needs a look', none: 'Nothing recorded' } as const;

/** Admin: what this app's own records show for email, payment and shop notices, printing and gift links over 30 days. Counts only. */
export function IntegrationDiagnostics() {
  const data = useAsyncData(async () => {
    const { data, error } = await supabase.rpc('admin_integration_diagnostics');
    if (error) throw error;
    return (data ?? []) as DiagnosticRow[];
  }, 'integration-diagnostics');
  return <section aria-labelledby="diag-h" className="space-y-3">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h3 id="diag-h" className="text-lg">Connections: last 30 days</h3><p className="text-sm text-muted-foreground">Counts from this app's own records. They show what was attempted here, not that an outside service delivered it.</p></div>
      <Button size="sm" variant="outline" className="min-h-11" disabled={data.isLoading} onClick={() => void data.refetch()}>{data.isLoading ? 'Checking…' : 'Check again'}</Button>
    </div>
    {data.isLoading && !data.data && <p role="status" className="text-sm text-muted-foreground">Checking connections…</p>}
    {data.isError && <p role="alert" className="text-sm text-destructive">The connection records could not be read. Use “Check again”.</p>}
    {data.data && <ul className="divide-y divide-border border-y border-border">{diagnose(data.data).map(d => <li key={d.id} className="grid gap-1 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-4">
      <div className="min-w-0"><p className="font-medium">{d.label}</p><p>{d.summary}</p><p className="text-muted-foreground">{d.next}{d.lastAt ? ` Latest record ${when(d.lastAt)}.` : ''}</p></div>
      <div className="flex items-center gap-3"><span className={`font-label text-xs tracking-[0.12em] ${d.state === 'attention' ? 'text-destructive' : 'text-muted-foreground'}`}>{MARK[d.state]}</span>{d.tab && <Link to={`/admin?tab=${d.tab}`} className="inline-flex min-h-11 items-center underline">Open</Link>}</div>
    </li>)}</ul>}
  </section>;
}
