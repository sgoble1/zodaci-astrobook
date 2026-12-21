import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { localVoice, speechChunks } from '@/lib/readAloud';

type State = 'idle' | 'playing' | 'paused';

/**
 * Reads a page aloud one part at a time with a voice installed on this device. The control only appears when the
 * browser has such a voice, so the text is never sent to a speech service. No credits are used.
 */
export function ReadAloud({ parts, className = '' }: { parts: { title: string; text: string }[]; className?: string }) {
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [state, setState] = useState<State>('idle');
  const [index, setIndex] = useState(0);
  const run = useRef(0);
  const key = useMemo(() => parts.map(p => `${p.title}:${p.text.length}`).join('|'), [parts]);

  useEffect(() => {
    if (!synth) return;
    const pick = () => setVoice(localVoice(synth.getVoices(), (document.documentElement.lang || 'en').slice(0, 2)));
    pick();
    synth.addEventListener?.('voiceschanged', pick);
    return () => synth.removeEventListener?.('voiceschanged', pick);
  }, [synth]);
  // Stop when the text changes or the reader leaves the page.
  useEffect(() => { const counter = run; setState('idle'); setIndex(0); return () => { counter.current++; synth?.cancel(); }; }, [key, synth]);

  if (!synth || !voice || !parts.length) return null;
  const speak = (i: number) => {
    const id = ++run.current;
    synth.cancel();
    const chunks = speechChunks(`${parts[i].title}. ${parts[i].text}`);
    setIndex(i); setState('playing');
    chunks.forEach((text, n) => {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = voice.lang;
      u.onerror = () => { if (run.current === id) setState('idle'); };
      if (n === chunks.length - 1) u.onend = () => { if (run.current !== id) return; if (i + 1 < parts.length) speak(i + 1); else { setState('idle'); setIndex(0); } };
      synth.speak(u);
    });
  };
  const stop = () => { run.current++; synth.cancel(); setState('idle'); };
  const toggle = () => { if (state === 'idle') speak(index); else if (state === 'playing') { synth.pause(); setState('paused'); } else { synth.resume(); setState('playing'); } };
  const many = parts.length > 1;
  return (
    <div role="group" aria-label="Read aloud" className={`flex flex-wrap items-center gap-2 border-y border-border py-2 text-sm ${className}`}>
      <Volume2 className="h-4 w-4 text-primary" aria-hidden />
      <Button type="button" size="sm" variant="outline" onClick={toggle}>{state === 'playing' ? <><Pause className="mr-1 h-4 w-4" aria-hidden />Pause</> : <><Play className="mr-1 h-4 w-4" aria-hidden />{state === 'paused' ? 'Resume' : 'Listen'}</>}</Button>
      {many && <Button type="button" size="sm" variant="ghost" aria-label="Previous part" disabled={index === 0} onClick={() => (state === 'idle' ? setIndex(index - 1) : speak(index - 1))}><SkipBack className="h-4 w-4" aria-hidden /></Button>}
      {many && <Button type="button" size="sm" variant="ghost" aria-label="Next part" disabled={index >= parts.length - 1} onClick={() => (state === 'idle' ? setIndex(index + 1) : speak(index + 1))}><SkipForward className="h-4 w-4" aria-hidden /></Button>}
      {state !== 'idle' && <Button type="button" size="sm" variant="ghost" onClick={stop}><Square className="mr-1 h-4 w-4" aria-hidden />Stop</Button>}
      <p aria-live="polite" className="min-w-0 flex-1 truncate text-muted-foreground">{many ? `Part ${index + 1} of ${parts.length}: ` : ''}{parts[index].title}</p>
      <p className="w-full text-xs text-muted-foreground">Spoken by a voice on this device ({voice.name}). Nothing is sent anywhere and no credits are used.</p>
    </div>
  );
}
