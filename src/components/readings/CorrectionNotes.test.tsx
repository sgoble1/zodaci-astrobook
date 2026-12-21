import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import type { MyBirth } from '@/lib/myBirth';
import CorrectionNotes from './CorrectionNotes';

const birth: MyBirth = { name: 'Rosalind', date: SAMPLE_READER_INPUT.date, time: SAMPLE_READER_INPUT.time, placeLabel: SAMPLE_READER_INPUT.placeLabel, lat: SAMPLE_READER_INPUT.lat, lon: SAMPLE_READER_INPUT.lon, tz: SAMPLE_READER_INPUT.tz, houseSystem: 'placidus' };
const chapter = 'Her Sun in Taurus steadies her. The archive says her Moon in Capricorn keeps score, and her Venus in Aries moves first.';

describe('owner correction notes', () => {
  it('shows each written placement beside the calculated one and marks the ones that differ', () => {
    const out = renderToStaticMarkup(<CorrectionNotes content={chapter} birth={birth} />);
    expect(out).toContain('As written:</span> Moon in Capricorn');
    expect(out).toMatch(/data-status="differs"[^]*?Moon in Capricorn[^]*?Cancer/);
    expect(out).toMatch(/data-status="agrees"[^]*?Sun in Taurus/);
    expect(out).toContain('3 written placements compared with your calculated chart: 1 differs.');
    expect(out).toContain('The chapter stays exactly as written.');
  });
  it('says so when the chapter writes out no placements', () => {
    expect(renderToStaticMarkup(<CorrectionNotes content="A quiet afternoon by the window." birth={birth} />)).toContain('writes out no placements');
  });
});
