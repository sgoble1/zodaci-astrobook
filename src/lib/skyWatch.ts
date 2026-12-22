/**
 * Sky watchlist (provisional name): the member picks kinds of calculated sky dates to follow, sees them as one private
 * list, and can save them as a calendar file made on their own device. It reuses the app's existing dated-event
 * calculations (skyEvents for the shared sky, upcomingEvents for contacts with the member's chart) and adds none.
 * Dates are sampled once a day in UTC, so each entry is a day, not a clock time. Nothing is sent or notified.
 */
import type { ChartResult } from './astro';
import { skyEvents } from './skyToday';
import { upcomingEvents } from './transitOverlay';

export const WATCH_KINDS = [
  { id: 'new-moon', label: 'New Moons', personal: false },
  { id: 'full-moon', label: 'Full Moons', personal: false },
  { id: 'ingress', label: 'Planets changing sign', personal: false },
  { id: 'station', label: 'Planets turning retrograde or direct', personal: false },
  { id: 'personal', label: 'Exact contacts with my birth chart', personal: true },
] as const;
export type WatchKind = typeof WATCH_KINDS[number]['id'];
export const isWatchKind = (v: unknown): v is WatchKind => WATCH_KINDS.some(k => k.id === v);
export const cleanKinds = (v: unknown): WatchKind[] => Array.isArray(v) ? WATCH_KINDS.map(k => k.id).filter(id => v.includes(id)) : [];
export const WATCH_DAYS = 90;
export const WATCH_NOTE = 'These are calculated positions of the sky on those days, sampled once a day in UTC, so a date can differ by a day where you live. They are for reflection: they do not predict events.';

export type WatchEvent = { day: string; kind: WatchKind; title: string; detail: string };
const dayOf = (d: Date) => d.toISOString().slice(0, 10);
/** The chosen kinds for the next `days` days, oldest first. Personal contacts are included only when a chart is given. */
export function watchEvents(kinds: readonly WatchKind[], chart: ChartResult | null, from = new Date(), days = WATCH_DAYS): WatchEvent[] {
  const want = new Set(kinds); const out: WatchEvent[] = [];
  if (['new-moon', 'full-moon', 'ingress', 'station'].some(k => want.has(k as WatchKind)))
    for (const e of skyEvents(from, days)) if (want.has(e.kind)) out.push({ day: dayOf(e.date), kind: e.kind, title: e.title, detail: e.detail });
  if (want.has('personal') && chart)
    for (const e of upcomingEvents(chart, from, days)) if (e.kind === 'exact') out.push({ day: dayOf(e.date), kind: 'personal', title: e.title, detail: e.detail });
  const seen = new Set<string>();
  return out.filter(e => { const k = `${e.day}|${e.kind}|${e.title}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => a.day.localeCompare(b.day) || a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title));
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
/** Lines longer than 75 bytes are folded, as calendar programs require. */
function fold(line: string): string {
  const enc = new TextEncoder(); if (enc.encode(line).length <= 75) return line;
  const parts: string[] = []; let cur = '';
  for (const ch of line) { if (enc.encode(cur + ch).length > (parts.length ? 74 : 75)) { parts.push(cur); cur = ch; } else cur += ch; }
  parts.push(cur); return parts.join('\r\n ');
}
const nextDay = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
function uid(e: WatchEvent): string { let h = 0x811c9dc5; for (const c of `${e.day}|${e.kind}|${e.title}`) { h ^= c.codePointAt(0)!; h = Math.imul(h, 0x01000193); } return `${e.day}-${(h >>> 0).toString(16).padStart(8, '0')}@zodaci-sky-watch`; }
/** An iCalendar file of all-day entries. It holds only what is on the list: no name, birth details or account id. */
export function toIcs(events: readonly WatchEvent[], madeAt = new Date()): string {
  const stamp = madeAt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zodaci//Sky watchlist//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Zodaci sky watchlist'];
  for (const e of events) lines.push('BEGIN:VEVENT', `UID:${uid(e)}`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${e.day.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${nextDay(e.day).replace(/-/g, '')}`,
    `SUMMARY:${esc(e.title)}`, `DESCRIPTION:${esc(`${e.detail}\n\nCalculated sky position (day sampled in UTC). For reflection, not a prediction.`)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
