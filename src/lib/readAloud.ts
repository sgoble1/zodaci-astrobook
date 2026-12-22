/**
 * Read-aloud preparation. Speech is made by the visitor's own browser with a voice installed on their device; text
 * is never sent to a speech service and no credits are used.
 */
export type VoiceLike = { name: string; lang: string; localService: boolean };

/** Markdown reduced to the words a person would read out, one sentence-ending per block. */
export function spokenText(md: string): string {
  const out: string[] = [];
  let fence = false;
  for (const raw of md.split('\n')) {
    if (/^\s{0,3}(`{3,}|~{3,})/.test(raw)) { fence = !fence; continue; }
    if (fence) continue;
    let line = raw.trim();
    if (!line || /^\|?\s*:?-{2,}/.test(line) || /^([-*_]\s*){3,}$/.test(line)) continue;
    if (line.startsWith('|')) line = line.replace(/^\||\|$/g, '').split('|').map(c => c.trim()).filter(Boolean).join(', ');
    line = line.replace(/^#{1,6}\s+/, '').replace(/^>\s?/, '').replace(/^([-*+]|\d+[.)])\s+/, '')
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim();
    if (!line) continue;
    out.push(/[.!?…:]$/.test(line) ? line : `${line}.`);
  }
  return out.join(' ');
}

/** Pieces short enough for a browser voice to speak reliably, broken at sentence ends, else at spaces. */
export function speechChunks(text: string, max = 220): string[] {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?…]+[.!?…]+["”’)]*|[^.!?…]+$/g) ?? [];
  const chunks: string[] = [];
  let current = '';
  const push = () => { if (current) chunks.push(current); current = ''; };
  for (const s of sentences.map(x => x.trim()).filter(Boolean)) {
    if (s.length > max) {
      push();
      for (const word of s.split(' ')) {
        if (current && current.length + 1 + word.length > max) push();
        current = current ? `${current} ${word}` : word;
      }
      push();
    } else if (current && current.length + 1 + s.length > max) { push(); current = s; }
    else current = current ? `${current} ${s}` : s;
  }
  push();
  return chunks;
}

/** One spoken part per second-level heading; anything before the first heading is read under the reading's title. */
export function speechSections(md: string, title: string): { title: string; text: string }[] {
  const parts: { title: string; lines: string[] }[] = [{ title, lines: [] }];
  let fence = false;
  for (const line of md.split('\n')) {
    if (/^\s{0,3}(`{3,}|~{3,})/.test(line)) fence = !fence;
    const h = !fence && line.match(/^ {0,3}##\s+(.+?)\s*#*$/);
    // The heading is the part's title (spoken once by the player), so it is not repeated in the text.
    if (h) parts.push({ title: h[1].replace(/[*_`]/g, '').trim(), lines: [] }); else parts[parts.length - 1].lines.push(line);
  }
  return parts.map(p => ({ title: p.title, text: spokenText(p.lines.join('\n')) })).filter(p => p.text);
}

/** A voice that runs on the device itself in the wanted language; network voices are never used. */
export function localVoice<T extends VoiceLike>(voices: T[], lang = 'en'): T | null {
  const local = voices.filter(v => v.localService && v.lang.toLowerCase().startsWith(lang.toLowerCase()));
  return local[0] ?? null;
}

/** The open pages of a book as read-aloud parts: one part per page that has text. */
export function spreadParts(faces: { heading: string; lines: string[] }[]): { title: string; text: string }[] {
  return faces.filter(f => f.lines.some(l => l.trim())).map(f => ({ title: f.heading, text: f.lines.map(l => l.trim()).filter(Boolean).join(' ') }));
}
