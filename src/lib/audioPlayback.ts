export type AudioBookmark = { seconds: number; label: string };
export const PLAYBACK_SPEEDS = [1, 1.25, 1.5] as const;
export function clampSeek(seconds: number, duration: number) { return Number.isFinite(seconds) && Number.isFinite(duration) ? Math.max(0, Math.min(seconds, duration)) : 0; }
export function tapeCounter(seconds: number) { const n = Math.max(0, Math.floor(seconds || 0)); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; }
export function addAudioBookmark(items: AudioBookmark[], seconds: number, duration: number): AudioBookmark[] {
  const time = Math.floor(clampSeek(seconds, duration));
  return items.some(b => b.seconds === time) ? items : [...items, { seconds: time, label: `Bookmark ${tapeCounter(time)}` }].sort((a, b) => a.seconds - b.seconds).slice(0, 100);
}
export function storedJson<T>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; } }/** Listening positions are kept per account on this device. Positions saved before accounts were kept apart go to the first account that signs in, once. */
export function loadPositions(uid: string | undefined): Record<string, number> {
  if (!uid) return {};
  const key = `pod:pos:${uid}`;
  try {
    if (localStorage.getItem(key) === null) {
      const legacy = storedJson<Record<string, number>>('pod:pos', {});
      localStorage.removeItem('pod:pos');
      if (Object.keys(legacy).length) localStorage.setItem(key, JSON.stringify(legacy));
      return legacy;
    }
  } catch { return {}; }
  return storedJson(key, {});
}
export const loadQueue = (uid: string | undefined): string[] => (uid ? storedJson<string[]>(`pod:queue:${uid}`, []) : []);
