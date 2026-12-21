import { ChartFactRegister } from '@/components/chart/ChartFactRegister';
import { ChartConnections } from '@/components/chart/ChartConnections';
import { ChartOutlook } from '@/components/chart/ChartOutlook';
import { PlanetOrb } from '@/components/chart/PlanetOrb';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { fmtLon, SIGN_KEYWORDS, type ChartResult } from '@/lib/astro';
import { placementText, CORE_KEYS } from '@/lib/resultsEngine';
import { dignityOf } from '@/lib/retrogood';
import { TierGate } from '@/components/common/TierGate';
import { HouseExplorer } from '@/components/results/HouseExplorer';
import type { Plan } from '@/content/navigation';

const FREE_KEYS = ['sun', 'moon'];

/** Placements: Free sees Sun, Moon and Rising; Pro and Cosmic see the ten planets, Chiron and the North Node, plus the House Explorer. */
export function PlacementsTab({ chart, timeKnown, plan, loading }: { chart: ChartResult; timeKnown: boolean; plan: Plan; loading: boolean }) {
  const [open, setOpen] = useState<string | null>('sun');
  const all = chart.bodies.filter(b => [...CORE_KEYS, 'chiron', 'northNode'].includes(b.key));
  const free = all.filter(b => FREE_KEYS.includes(b.key));
  const rest = all.filter(b => !FREE_KEYS.includes(b.key));
  const rising = chart.asc != null ? fmtLon(chart.asc) : null;
  const Row = ({ b }: { b: typeof all[number] }) => (
    <li>
      <button type="button" aria-expanded={open === b.key} onClick={() => setOpen(open === b.key ? null : b.key)} className="flex w-full items-center gap-3 p-4 text-left transition-colors duration-500 hover:bg-primary/5 focus-visible:outline focus-visible:outline-2">
        <PlanetOrb planet={b.key} size={32} />
        <span className="flex-1"><span className="font-medium">{b.name} in {b.sign}</span>
          <span className="block text-xs text-muted-foreground">{b.deg}°{String(b.min).padStart(2, '0')}′{b.house && timeKnown ? ` · house ${b.house}` : ''}{b.retro && b.key !== 'northNode' ? ' · retrograde' : ''}</span></span>
        {b.retro && CORE_KEYS.includes(b.key) && <span className="text-xs text-muted-foreground">{dignityOf(b.key, b.sign).replace(/\+/g, ' + ')}</span>}
        <ChevronDown className={`h-4 w-4 transition-transform duration-500 ${open === b.key ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open === b.key && <p className="px-4 pb-4 pl-15 text-sm leading-relaxed sm:pl-[3.75rem]">{placementText(b, timeKnown)}</p>}
    </li>
  );
  return (
    <div className="space-y-8">
      <section aria-labelledby="pl-core">
        <h2 id="pl-core" className="font-display text-2xl">Your core placements</h2>
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">
          {free.map(b => <Row key={b.key} b={b} />)}
          <li className="flex items-center gap-3 p-4"><span className="w-8 text-center text-xl" aria-hidden>AC</span><span><span className="font-medium">Rising {rising ? `in ${rising.sign}` : ''}</span>
            <span className="block text-sm text-muted-foreground">{rising ? `${rising.deg}°${String(rising.min).padStart(2, '0')}′ — how you meet the world: ${SIGN_KEYWORDS[rising.sign]}.` : 'Add your birth time to calculate your Rising sign.'}</span></span></li>
        </ul>
      </section>
      <section aria-labelledby="pl-rest">
        <h2 id="pl-rest" className="font-display text-2xl">Every planet</h2>
        <div className="mt-3"><TierGate plan={plan} loading={loading} need="full" title="Mercury to Pluto, Chiron and your North Node"
          preview={`Your chart: ${rest.slice(0, 3).map(b => `${b.name} in ${b.sign}`).join(', ')} and ${Math.max(rest.length - 3, 0)} more, each explained.`}
          teaser={<ul className="space-y-3">{rest.slice(0, 4).map(b => <li key={b.key} className="text-sm">{b.glyph} {b.name} — interpretation</li>)}</ul>}>
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">{rest.map(b => <Row key={b.key} b={b} />)}</ul>
        </TierGate></div>
      </section>
      <section aria-labelledby="pl-houses">
        <h2 id="pl-houses" className="font-display text-2xl">Your twelve houses</h2>
        <p className="mt-1 text-sm text-muted-foreground">Each house is one area of life. Open one to see which planets live there and where its ruler leads.</p>
        <div className="mt-3"><TierGate plan={plan} loading={loading} need="full" title="House Explorer"><HouseExplorer chart={chart} /></TierGate></div>
      </section>
      <section aria-labelledby="pl-connections">
        <h2 id="pl-connections" className="font-display text-2xl">How this chart connects</h2>
        <p className="mt-1 text-sm text-muted-foreground">Balance, rulers and aspects, drawn from the calculated positions above.</p>
        <div className="mt-4"><TierGate plan={plan} loading={loading} need="full" title="Balance, ruler network and connection atlas"><ChartConnections chart={chart} /></TierGate></div>
      </section>
      <section aria-labelledby="pl-outlook">
        <h2 id="pl-outlook" className="font-display text-2xl">Timeline and other traditions</h2>
        <p className="mt-1 text-sm text-muted-foreground">Dated retrograde periods ahead, and this chart in Ba Zi, Lo Shu and Eight Mansions terms. Each tradition keeps its own method.</p>
        <div className="mt-4"><TierGate plan={plan} loading={loading} need="full" title="Timeline and tradition diagrams"><ChartOutlook chart={chart} /></TierGate></div>
      </section>
      <section aria-labelledby="pl-method">
        <h2 id="pl-method" className="font-display text-2xl">How each value was calculated</h2>
        <p className="mt-1 text-sm text-muted-foreground">The method, source and certainty behind every position on this page{timeKnown ? '' : '. Without a birth time, houses and the Rising sign are not calculated and the Moon is shown only as far as it holds for the whole day'}.</p>
        <details className="mt-3 rounded-lg border border-border bg-card p-4"><summary className="min-h-11 cursor-pointer content-center font-medium">Open the fact sheet</summary><div className="mt-3"><ChartFactRegister chart={chart} /></div></details>
      </section>
    </div>
  );
}
