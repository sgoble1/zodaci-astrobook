import { useMemo } from 'react';
import type { ChartResult } from '@/lib/astro';
import { periodsForChart } from '@/lib/retrogrades';
import { retrogradeTimeline } from '@/lib/chartDiagrams';
import { ChartTimeline } from './ChartTimeline';
import { TraditionDiagrams } from './TraditionDiagrams';

/** The dated retrograde track for the next twelve months and the tradition diagrams, for one calculated chart. */
export function ChartOutlook({ chart, from }: { chart: ChartResult; from?: Date }) {
  const timeline = useMemo(() => { const start = from ?? new Date(); return retrogradeTimeline(periodsForChart(chart, start, 365), start, 365); }, [chart, from]);
  return <div className="space-y-8">
    <ChartTimeline timeline={timeline} title="Retrogrades in the next twelve months" />
    <TraditionDiagrams chart={chart} />
  </div>;
}
