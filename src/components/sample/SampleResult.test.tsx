import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { SampleResult, SAMPLE_VIEWS, type SampleView } from './SampleResult';
import { ChartWheel } from '@/components/chart/ChartWheel';
import { SAMPLE_EDITION } from '@/content/sampleEdition';
import { sampleReaderChart } from '@/content/sampleBookLeaves';
import { fmtLon } from '@/lib/astro';

const chart = sampleReaderChart();
const page = SAMPLE_EDITION.pages[0];
const html = (view: SampleView, open = false) => renderToStaticMarkup(<MemoryRouter>
  <SampleResult chart={chart} page={page} paragraphs={page.body.slice(0, 2)} view={view} onView={() => {}} onContinue={() => {}} defaultOpen={open} />
</MemoryRouter>);
const count = (text: string, part: string) => text.split(part).length - 1;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/’/g, '’');

describe('sample result (12 · 05A/05B)', () => {
  it('opens on the illustrated passage, labelled as a fictional sample', () => {
    const out = html('focused');
    expect(out).toContain(`>${page.title}</h2>`);
    expect(out).toContain('Fictional sample');
    expect(out).toContain(`alt="${page.imageAlt}"`);
    expect(out).toContain(esc(page.body[0]));
    expect(out).toContain('Continue this chapter');
  });
  it('“What this draws on” is closed at first and, when open, lists the exact calculated points and marks them on the wheel', () => {
    const closed = html('full');
    expect(closed).toMatch(/aria-expanded="false"[^>]*>[^<]*(<[^>]+>)*What this draws on/);
    expect(count(closed, 'data-highlight="true"')).toBe(0);
    const open = html('full', true);
    expect(open).toMatch(/aria-expanded="true"/);
    const sun = fmtLon(chart.bodies.find(b => b.key === 'sun')!.lon).text;
    expect(open).toContain(sun);
    expect(count(open, 'data-source-point=')).toBe(page.drawsOn.length);
    expect(count(open, 'data-highlight="true"')).toBe(page.drawsOn.length);
    for (const key of page.drawsOn) expect(open).toContain(`data-point="${key}" data-highlight="true"`);
  });
  it('offers Focused view, Full wheel and Positions', () => {
    expect(SAMPLE_VIEWS.map(v => v.label)).toEqual(['Focused view', 'Full wheel', 'Positions']);
    const focused = html('focused');
    for (const v of SAMPLE_VIEWS) expect(focused).toContain(`>${v.label}</button>`);
    expect(count(focused, 'data-dim="true"')).toBeGreaterThan(0);
    expect(count(html('full'), 'data-dim="true"')).toBe(0);
  });
  it('Positions is a table equivalent that marks the rows the passage draws on', () => {
    const out = html('positions');
    expect(out).toContain('<table');
    expect(out).toContain('How each value was calculated');
    expect(out).toMatch(/<th scope="row"[^>]*>Sun<\/th>/);
    expect(count(out, 'data-drawn="true"')).toBe(page.drawsOn.length);
    expect(out).not.toContain('<svg viewBox="0 0 440 440"');
  });
});

describe('chart wheel highlighting (11 · 05D)', () => {
  const wheel = (props: object) => renderToStaticMarkup(<MemoryRouter><ChartWheel r={chart} {...props} /></MemoryRouter>);
  it('changes no geometry: the same marks are drawn with and without a highlight', () => {
    const plain = wheel({}), marked = wheel({ highlight: ['sun', 'asc'], focus: true });
    expect(count(marked, 'role="button"')).toBe(count(plain, 'role="button"'));
    expect(count(marked, 'data-highlight="true"')).toBe(2);
    expect(count(plain, 'data-highlight="true"')).toBe(0);
    expect(count(plain, 'data-dim="true"')).toBe(0);
    const strip = (s: string) => s.replace(/ data-(highlight|dim|point)="[^"]*"/g, '').replace(/ opacity="[^"]*"/g, '').replace(/<circle class="focus-ring"[^>]*><\/circle>/g, '');
    expect(strip(marked)).toBe(strip(plain));
  });
});
