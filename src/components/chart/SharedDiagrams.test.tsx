import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { computeChart } from '@/lib/astro';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { demoPartner } from '@/content/demoSession';
import { periodsForChart } from '@/lib/retrogrades';
import { comparisonGrid, retrogradeTimeline } from '@/lib/chartDiagrams';
import { ChartTimeline } from './ChartTimeline';
import { ChartComparison } from './ChartComparison';
import { TraditionDiagrams } from './TraditionDiagrams';

const chart = computeChart(SAMPLE_READER_INPUT);
const FROM = new Date(Date.UTC(2027, 0, 1));

describe('shared diagrams have a readable equivalent', () => {
  it('timeline: one bar and one list line per period, and a plain message when empty', () => {
    const t = retrogradeTimeline(periodsForChart(chart, FROM, 365), FROM, 365);
    const out = renderToStaticMarkup(<ChartTimeline timeline={t} title="Retrogrades ahead" />);
    expect(out.match(/data-bar/g)!.length).toBe(t.rows.length);
    expect(out.match(/<li /g)!.length).toBe(t.rows.length);
    expect(out).toContain(t.rows[0].text);
    expect(renderToStaticMarkup(<ChartTimeline timeline={retrogradeTimeline([], FROM, 30)} title="Retrogrades ahead" />)).toContain('No periods fall in this window.');
  });
  it('comparison: a labelled table whose filled squares equal the distinct contacts, plus the full list', () => {
    const other = demoPartner('signature').chart;
    const g = comparisonGrid(chart, other, 'Rosalind', 'Partner');
    const out = renderToStaticMarkup(<ChartComparison a={chart} b={other} aLabel="Rosalind" bLabel="Partner" />);
    const distinct = new Set(g.rows.flatMap(r => g.cols.filter(c => g.cell(r.key, c.key)).map(c => `${r.key}|${c.key}`))).size;
    expect(out.match(/data-contact=/g)!.length).toBe(distinct);
    expect(out).toContain('<caption');
    expect(out.match(/scope="row"/g)!.length).toBe(g.rows.length);
    expect(out).toContain('Nothing here is a score.');
    expect(out.match(/<li /g)!.length).toBe(g.count);
  });
  it('traditions: pillars table, nine Lo Shu squares, and the Kua compass only with birth sex', () => {
    const none = renderToStaticMarkup(<TraditionDiagrams chart={chart} />);
    expect(none.match(/data-count=/g)!.length).toBe(9);
    expect(none).toContain(chart.bazi[0].stem);
    expect(none).toContain('depends on birth sex');
    expect(none).not.toContain('data-dir=');
    const withSex = renderToStaticMarkup(<TraditionDiagrams chart={computeChart({ ...SAMPLE_READER_INPUT, sex: 'female' })} />);
    expect(withSex.match(/data-dir=/g)!.length).toBe(8);
    expect(withSex.match(/data-good="yes"/g)!.length).toBe(4);
    expect(withSex).toContain('supportive');
  });
});
