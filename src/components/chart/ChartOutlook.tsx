import { useMemo } from 'react';
import type { ChartResult } from '@/lib/astro';
import { chartTimeline } from '@/lib/chartDiagrams';
import { ChartTimeline } from './ChartTimeline';
import { TraditionDiagrams } from './TraditionDiagrams';

/** The dated track for the next twelve months (retrogrades, Moon phases, solar return, profection year) and the tradition diagrams, for one calculated chart. */
export function ChartOutlook({ chart, from }: { chart: ChartResult; from?: Date }) {
  const timeline = useMemo(() => { const start = from ?? new Date(); return chartTimeline(chart, start, 365); }, [chart, from]);
  return <div className="space-y-8">
    <ChartTimeline timeline={timeline} title="The next twelve months" />
    <TraditionDiagrams chart={chart} />
  </div>;
}
