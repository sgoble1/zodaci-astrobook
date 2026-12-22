// @vitest-environment jsdom
// Playback end to end with a fixture episode: no audio file, no network and no voice. The audio element is jsdom's;
// its play/pause/load are stubbed and the browser's media events are fired by hand.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import type { LibraryItem } from '@/hooks/useLibrary';

const session = vi.hoisted(() => ({ uid: 'member-a' as string | null }));
vi.mock('@/hooks/useLibrary', () => ({ useSession: () => (session.uid ? { user: { id: session.uid } } : null) }));
import { PlayerProvider, usePlayer } from './PlayerContext';

const ep = (id: string, title = `Episode ${id}`) => ({ id, title, url: `blob:fixture-${id}`, kind: 'podcast' } as unknown as LibraryItem);
const A = ep('a'), B = ep('b'), C = ep('c');
let api: ReturnType<typeof usePlayer>;
function Probe() { api = usePlayer(); return <output data-testid="state">{JSON.stringify({ current: api.current?.id ?? null, playing: api.playing, elapsed: api.elapsed, duration: api.duration, queue: api.queue, error: api.error, buffering: api.buffering, bookmarks: api.bookmarks.map(b => b.seconds), pos: api.positions })}</output>; }
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root; let host: HTMLDivElement;
const tree = () => <MemoryRouter><PlayerProvider><Probe /></PlayerProvider></MemoryRouter>;
const fire = (el: Element, type: string) => act(() => { el.dispatchEvent(new Event(type, { bubbles: type === 'click' })); });
const fireEvent = { play: (el: Element) => fire(el, 'play'), pause: (el: Element) => fire(el, 'pause'), ended: (el: Element) => fire(el, 'ended'), error: (el: Element) => fire(el, 'error'), loadedMetadata: (el: Element) => fire(el, 'loadedmetadata'), timeUpdate: (el: Element) => fire(el, 'timeupdate'), click: (el: Element) => fire(el, 'click') };
const labelled = (name: string) => document.querySelector(`[aria-label="${name}"]`);
const button = (name: string) => labelled(name) ?? [...document.querySelectorAll('button')].find(b => b.textContent === name) ?? null;
const alertBox = () => document.querySelector('[role=alert]');
const state = () => JSON.parse(document.querySelector('[data-testid=state]')!.textContent!);
const audio = () => document.querySelector('audio') as HTMLAudioElement | null;
const mount = () => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); act(() => root.render(tree())); return { rerender: () => act(() => root.render(tree())) }; };
/** What a browser does when a file's details arrive. */
const loaded = (duration: number) => { const el = audio()!; Object.defineProperty(el, 'duration', { configurable: true, value: duration }); fireEvent.loadedMetadata(el); };
const at = (t: number) => { const el = audio()!; el.currentTime = t; fireEvent.timeUpdate(el); };

let play: ReturnType<typeof vi.fn>, pause: ReturnType<typeof vi.fn>, load: ReturnType<typeof vi.fn>;
beforeEach(() => {
  localStorage.clear(); session.uid = 'member-a';
  play = vi.fn(function (this: HTMLAudioElement) { Object.defineProperty(this, 'paused', { configurable: true, value: false }); this.dispatchEvent(new Event('play')); return Promise.resolve(); });
  pause = vi.fn(function (this: HTMLAudioElement) { Object.defineProperty(this, 'paused', { configurable: true, value: true }); this.dispatchEvent(new Event('pause')); });
  load = vi.fn();
  Object.assign(HTMLMediaElement.prototype, { play, pause, load });
});
afterEach(() => { act(() => root.unmount()); host.remove(); vi.restoreAllMocks(); });

describe('podcast player with a fixture episode', () => {
  it('starts: one audio element with the private link, shown as playing once the browser reports it', () => {
    mount(); expect(audio()).toBeNull(); expect(labelled('Podcast player')).toBeNull();
    act(() => api.play(A));
    expect(document.querySelectorAll('audio')).toHaveLength(1);
    expect(audio()!.getAttribute('src')).toBe('blob:fixture-a');
    expect(state()).toMatchObject({ current: 'a', playing: false, buffering: true });
    loaded(120); fireEvent.play(audio()!);
    expect(state()).toMatchObject({ playing: true, buffering: false, duration: 120, error: '' });
    expect(button('Pause')).toBeTruthy();
  });

  it('pauses and resumes from the button, and remembers where it stopped', () => {
    mount(); act(() => api.play(A)); loaded(120); fireEvent.play(audio()!);
    Object.defineProperty(audio()!, 'paused', { configurable: true, value: false });
    at(42);
    fireEvent.click(button('Pause')!);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(state()).toMatchObject({ playing: false, elapsed: 42 });
    expect(state().pos.a).toBe(42);
    fireEvent.click(button('Play')!);
    expect(play).toHaveBeenCalledTimes(1); expect(state().playing).toBe(true);
  });

  it('seeks inside the episode only: before the start goes to 0, past the end goes to the end', () => {
    mount(); act(() => api.play(A)); loaded(120);
    act(() => api.seek(30)); expect([audio()!.currentTime, state().elapsed]).toEqual([30, 30]);
    act(() => api.seek(-15)); expect(audio()!.currentTime).toBe(0);
    act(() => api.seek(999)); expect(audio()!.currentTime).toBe(120);
    act(() => api.seek(Number.NaN)); expect(audio()!.currentTime).toBe(0);
  });

  it('switches episode: a fresh audio element, counters back to zero, the new episode leaves the queue', () => {
    mount(); act(() => { api.setCatalog([A, B, C]); api.setQueue(() => ['b', 'c']); });
    act(() => api.play(A)); loaded(120); at(50);
    const first = audio();
    act(() => api.play(B));
    expect(audio()).not.toBe(first); expect(document.querySelectorAll('audio')).toHaveLength(1);
    expect(audio()!.getAttribute('src')).toBe('blob:fixture-b');
    expect(state()).toMatchObject({ current: 'b', elapsed: 0, duration: 0, queue: ['c'], buffering: true });
  });

  it('comes back to an episode where it was left, but starts again when it was left within five seconds of the end', () => {
    mount(); act(() => api.play(A)); loaded(120); at(60); fireEvent.pause(audio()!);
    act(() => api.play(B)); loaded(90); at(88); fireEvent.pause(audio()!);
    act(() => api.play(A)); loaded(120); expect(audio()!.currentTime).toBe(60);
    act(() => api.play(B)); loaded(90); expect(audio()!.currentTime).toBe(0);
  });

  it('ends: goes to the next queued episode, and stops when nothing is queued', () => {
    mount(); act(() => { api.setCatalog([A, B]); api.setQueue(() => ['b']); });
    act(() => api.play(A)); loaded(120); fireEvent.play(audio()!); at(119);
    fireEvent.ended(audio()!);
    expect(state()).toMatchObject({ current: 'b', queue: [] }); expect(state().pos.a).toBe(0);
    loaded(90); fireEvent.play(audio()!); fireEvent.ended(audio()!);
    expect(state()).toMatchObject({ current: 'b', playing: false });
  });

  it('resets: closing the player removes the audio element and keeps the position', () => {
    mount(); act(() => api.play(A)); loaded(120); fireEvent.play(audio()!); at(33);
    fireEvent.click(button('Close player')!);
    expect(audio()).toBeNull(); expect(state()).toMatchObject({ current: null, playing: false }); expect(state().pos.a).toBe(33);
  });

  it('a file that cannot load shows a message with Retry, and Retry asks the browser to load again', () => {
    mount(); act(() => api.play(A)); fireEvent.error(audio()!);
    expect(alertBox()!.textContent).toContain('Audio could not load');
    expect(state()).toMatchObject({ playing: false, buffering: false });
    fireEvent.click(button('Retry')!);
    expect(load).toHaveBeenCalledTimes(1); expect(state()).toMatchObject({ error: '', buffering: true });
    loaded(120); fireEvent.play(audio()!); expect(alertBox()).toBeNull();
  });

  it('a refused play (blocked autoplay) shows a message instead of failing silently', async () => {
    play.mockImplementation(() => Promise.reject(new Error('NotAllowedError')));
    mount(); act(() => api.play(A)); loaded(120);
    Object.defineProperty(audio()!, 'paused', { configurable: true, value: true });
    await act(async () => { api.toggle(); await Promise.resolve(); });
    expect(state().error).toContain('Audio could not play');
  });

  it('another account on the same device gets none of the first account\'s episode, queue, positions or bookmarks', () => {
    const view = mount(); act(() => { api.setCatalog([A, B]); api.setQueue(() => ['b']); });
    act(() => api.play(A)); loaded(120); at(40); act(() => api.bookmark()); fireEvent.pause(audio()!);
    expect(state()).toMatchObject({ bookmarks: [40], queue: ['b'] }); expect(state().pos.a).toBe(40);
    session.uid = 'member-b';
    view.rerender();
    expect(audio()).toBeNull();
    expect(state()).toMatchObject({ current: null, playing: false, queue: [], bookmarks: [], pos: {}, elapsed: 0 });
    // the second account's own listening is kept apart
    act(() => api.play(A)); loaded(120); expect(audio()!.currentTime).toBe(0); at(10); fireEvent.pause(audio()!);
    session.uid = 'member-a';
    view.rerender();
    expect(state().pos).toEqual({ a: 40 });
    act(() => api.play(A)); loaded(120); expect(audio()!.currentTime).toBe(40); expect(state().bookmarks).toEqual([40]);
    // signed out: nothing is shown or kept
    session.uid = null;
    view.rerender();
    expect(state()).toMatchObject({ current: null, pos: {}, queue: [], bookmarks: [] });
  });

  it('positions saved before accounts were kept apart go to the first account that signs in, once', () => {
    localStorage.setItem('pod:pos', JSON.stringify({ a: 75 }));
    const view = mount(); expect(state().pos).toEqual({ a: 75 }); expect(localStorage.getItem('pod:pos')).toBeNull();
    session.uid = 'member-b'; view.rerender();
    expect(state().pos).toEqual({});
  });
});
