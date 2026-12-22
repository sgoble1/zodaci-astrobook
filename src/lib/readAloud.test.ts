import { describe, expect, it } from 'vitest';
import { localVoice, speechChunks, speechSections, spokenText } from './readAloud';

describe('read-aloud text preparation', () => {
  it('speaks the words, not the markdown', () => {
    expect(spokenText('## The **Sun** in _Taurus_\n\n- steady [see houses](/houses)\n- `12°28′`\n\n| a | b |\n|---|---|\n| 1 | 2 |')).toBe('The Sun in Taurus. steady see houses. 12°28′. a, b. 1, 2.');
  });
  it('breaks long text at sentence ends and never in the middle of a word', () => {
    const text = Array.from({ length: 12 }, (_, i) => `Sentence number ${i + 1} describes one calculated placement in plain words.`).join(' ');
    const chunks = speechChunks(text, 160);
    expect(chunks.length).toBeGreaterThan(3);
    for (const c of chunks) { expect(c.length).toBeLessThanOrEqual(160); expect(c.endsWith('.')).toBe(true); }
    expect(chunks.join(' ')).toBe(text);
  });
  it('splits one over-long sentence at spaces', () => {
    const long = Array.from({ length: 80 }, () => 'placement').join(' ');
    const chunks = speechChunks(long, 100);
    expect(chunks.every(c => c.length <= 100 && !c.startsWith(' ') && c.split(' ').every(w => w === 'placement'))).toBe(true);
    expect(chunks.join(' ')).toBe(long);
  });
  it('gives one part per heading, with text before the first heading as an opening part', () => {
    const parts = speechSections('Opening words.\n\n## First\nOne.\n\n### Detail\nMore.\n\n## Second\nTwo.', 'My chapter');
    expect(parts.map(p => p.title)).toEqual(['My chapter', 'First', 'Second']);
    // The heading is the part's title, read once by the player, so the text must not start with it again.
    expect(parts[1].text).toBe('One. Detail. More.');
    for (const p of parts.slice(1)) expect(p.text.startsWith(p.title)).toBe(false);
    expect(speechSections('', 'Empty')).toEqual([]);
  });
  it('uses only a voice that runs on this device, preferring the page language', () => {
    const v = (name: string, lang: string, localService: boolean) => ({ name, lang, localService });
    expect(localVoice([v('Cloud', 'en-US', false)], 'en')).toBeNull();
    expect(localVoice([v('Cloud', 'en-US', false), v('Deutsch', 'de-DE', true), v('Device English', 'en-GB', true)], 'en')?.name).toBe('Device English');
    expect(localVoice([v('Deutsch', 'de-DE', true)], 'en')).toBeNull();
  });
});

import { spreadParts } from './readAloud';
describe('read-aloud for the open pages of a book', () => {
  it('speaks only the pages that are open, heading then text, and skips empty pages', () => {
    expect(spreadParts([{ heading: 'Your Moon', lines: ['First line.', 'Reflection: What steadies you?'] }, { heading: 'Plate I', lines: [] }])).toEqual([{ title: 'Your Moon', text: 'First line. Reflection: What steadies you?' }]);
    expect(spreadParts([])).toEqual([]);
  });
});
