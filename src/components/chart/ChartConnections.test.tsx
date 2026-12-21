import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { computeChart } from '@/lib/astro';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { connectionAtlas } from '@/lib/chartDiagrams';
import { ChartConnections } from './ChartConnections';

const chart = computeChart(SAMPLE_READER_INPUT);
const html = (url: string, c = chart) => renderToStaticMarkup(<MemoryRouter initialEntries={[url]}><ChartConnections chart={c} /></MemoryRouter>);

describe('chart connections', () => {
  it('lists every calculated aspect in words beside the drawing', () => {
    const out = html('/demo?tab=placements');
    for (const l of connectionAtlas(chart).links) expect(out).toContain(l.text.replace(/’/g, '’'));
    expect(out).toContain('role="img"');
    expect(out).toContain('Element and mode balance');
    expect(out).toContain('Ruler network');
  });
  it('reads its filters from the address and shows only matching connections', () => {
    const out = html('/demo?tab=placements&aspect=Square&point=Moon');
    const want = connectionAtlas(chart, { type: 'Square', point: 'Moon' }).links;
    const other = connectionAtlas(chart).links.filter(l => !want.some(w => w.text === l.text));
    for (const l of want) expect(out).toContain(l.text);
    for (const l of other) expect(out).not.toContain(l.text);
  });
  it('ignores an unknown filter and says when nothing matches', () => {
    expect(html('/demo?aspect=Quincunx&point=Nobody')).toContain(`${chart.aspects.length} of ${chart.aspects.length} connections`);
  });
  it('names a planet left out of the count when there is no birth time', () => {
    const untimed = computeChart({ ...SAMPLE_READER_INPUT, time: null });
    expect(html('/x', untimed)).toMatch(/not a score/);
  });
});
