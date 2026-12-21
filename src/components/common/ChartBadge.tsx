import { CircleDashed } from 'lucide-react';

export const CHART_BADGE_LABEL = 'Needs your chart';
/** Shown beside a menu item whose page is empty until the member saves birth details. The link itself stays open. */
export function ChartBadge({ show, compact, className = '' }: { show: boolean; compact?: boolean; className?: string }) {
  if (!show) return null;
  if (compact) return <CircleDashed className={`h-3 w-3 ${className}`} aria-label={CHART_BADGE_LABEL} data-chart-badge />;
  return <span data-chart-badge className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-1.5 py-0.5 text-[10px] font-normal normal-case tracking-normal text-muted-foreground ${className}`} title="Add your birth details to use this page"><CircleDashed className="h-2.5 w-2.5" aria-hidden="true" />{CHART_BADGE_LABEL}</span>;
}
