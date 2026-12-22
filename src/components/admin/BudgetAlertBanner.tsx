import { Link } from 'react-router-dom';
import { useAsyncData } from '@/hooks/useAsyncData';
import { supabase } from '@/integrations/supabase/client';
import { budgetAlerts, type BudgetRow } from '@/lib/aiBudgets';

/** Admin-only notice, on every admin tab, when an AI daily limit is reached, close, or a feature is switched off. Shows nothing when all is well or the figures cannot be read. */
export function BudgetAlertBanner() {
  const budgets = useAsyncData(async () => {
    const { data, error } = await supabase.rpc('admin_ai_budget_overview');
    if (error) throw error;
    return (data ?? []) as BudgetRow[];
  }, 'budget-alerts');
  const alerts = budgets.data ? budgetAlerts(budgets.data) : [];
  if (!alerts.length) return null;
  const urgent = alerts.some(a => a.level === 'full');
  return <aside role={urgent ? 'alert' : 'status'} aria-label="AI limit alerts" className={`space-y-1 border-l-4 p-4 text-sm ${urgent ? 'border-destructive' : 'border-accent'} bg-card`}>
    <p className="font-medium">{alerts.length === 1 ? 'One AI limit needs a look' : `${alerts.length} AI limits need a look`}</p>
    <ul className="list-disc space-y-0.5 pl-5">{alerts.map(a => <li key={a.feature}>{a.message}</li>)}</ul>
    <p><Link to="/admin?tab=ai" className="inline-flex min-h-11 items-center underline">Open AI spending and limits</Link></p>
  </aside>;
}
