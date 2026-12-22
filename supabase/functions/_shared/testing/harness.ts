// Test-only: loads a real function handler and replaces every AI provider call with a local mock that counts calls.
// Database, sign-in and storage requests go to the draft's own disposable backend; nothing else is reachable.
// deno-lint-ignore-file no-explicit-any
import { ANON, realFetch, URL_ } from './local.ts';

export type Mode = 'ok' | 'error500' | 'error402' | 'empty' | 'truncate';
export const provider = {
  calls: [] as { path: string; body: string }[],
  mode: 'ok' as Mode,
  text: 'Your Sun in Scorpio in the tenth house asks for depth. This comes from the calculated chart.',
  /** Requests to the draft backend matching this are answered with a 500, to simulate storage or database failure. */
  failBackend: null as null | ((url: string, method: string) => boolean),
  beforeProvider: null as null | (() => Promise<void>),
  /** What the mock service reports for an answer: a usage block, or null for a service that reports nothing. */
  usage: { input_tokens: 10, output_tokens: 20, total_tokens: 30 } as null | Record<string, unknown>,
  /** The model name the mock service puts in its answer, or null when it names none. */
  model: null as null | string,
  reset() { this.calls = []; this.mode = 'ok'; this.failBackend = null; this.beforeProvider = null; this.usage = { input_tokens: 10, output_tokens: 20, total_tokens: 30 }; this.model = null; },
  count(path?: string) { return path ? this.calls.filter(c => c.path.includes(path)).length : this.calls.length; },
};

const sse = (events: any[]) => events.map(e => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('');
function responsesStream(text: string, complete: boolean) {
  const base = { id: 'resp_mock', created_at: 1, model: 'mock', object: 'response' };
  const events: any[] = [
    { type: 'response.created', response: { ...base, status: 'in_progress' } },
    { type: 'response.output_item.added', output_index: 0, item: { type: 'message', id: 'msg_mock', role: 'assistant', status: 'in_progress', content: [] } },
    { type: 'response.output_text.delta', item_id: 'msg_mock', output_index: 0, content_index: 0, delta: text },
  ];
  if (complete) events.push(
    { type: 'response.output_item.done', output_index: 0, item: { type: 'message', id: 'msg_mock', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text, annotations: [] }] } },
    { type: 'response.completed', response: { ...base, ...(provider.model ? { model: provider.model } : {}), status: 'completed', incomplete_details: null, ...(provider.usage ? { usage: provider.usage } : {}) } },
  );
  return sse(events);
}
function wavBytes() { const b = new Uint8Array(44 + 480); b.set([82, 73, 70, 70], 0); b.set([87, 65, 86, 69], 8); b.set([100, 97, 116, 97], 36); new DataView(b.buffer).setUint32(40, 480, true); return b; }

async function gateway(url: string, init?: RequestInit): Promise<Response> {
  const path = new URL(url).pathname;
  const body = typeof init?.body === 'string' ? init.body : '';
  if (provider.beforeProvider) await provider.beforeProvider();
  provider.calls.push({ path, body });
  if (provider.mode === 'error500') return new Response(JSON.stringify({ error: { message: 'mock failure' } }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  if (provider.mode === 'error402') return new Response(JSON.stringify({ error: { message: 'mock out of credits' } }), { status: 402, headers: { 'Content-Type': 'application/json' } });
  const text = provider.mode === 'empty' ? '' : provider.text;
  if (path.endsWith('/responses')) {
    const streaming = body.includes('"stream":true');
    if (!streaming) return new Response(JSON.stringify({ ...(provider.model ? { model: provider.model } : {}), output: [{ type: 'message', content: text ? [{ type: 'output_text', text }] : [] }], ...(provider.usage ? { usage: provider.usage } : {}) }), { headers: { 'Content-Type': 'application/json' } });
    return new Response(responsesStream(text, provider.mode !== 'truncate'), { headers: { 'Content-Type': 'text/event-stream' } });
  }
  if (path.includes('/images/')) {
    const streaming = body.includes('"stream":true');
    if (!streaming) return new Response(JSON.stringify({ data: provider.mode === 'empty' ? [] : [{ b64_json: 'iVBORw0KGgo=' }], ...(provider.usage ? { usage: provider.usage } : {}) }), { headers: { 'Content-Type': 'application/json' } });
    const partial = `event: image_generation.partial_image\ndata: {"type":"image_generation.partial_image","b64_json":"AAAA"}\n\n`;
    const final = `event: image_generation.completed\ndata: ${JSON.stringify({ type: 'image_generation.completed', b64_json: 'iVBORw0KGgo=', ...(provider.usage ? { usage: provider.usage } : {}) })}\n\n`;
    return new Response(provider.mode === 'truncate' ? partial : partial + final, { headers: { 'Content-Type': 'text/event-stream' } });
  }
  if (path.endsWith('/audio/speech')) return new Response(wavBytes(), { headers: { 'Content-Type': 'audio/wav' } });
  return new Response('unknown mock route', { status: 404 });
}

let installed = false;
export function installProviders() {
  if (installed) return; installed = true;
  Deno.env.set('LOVABLE_API_KEY', 'mock-key-not-real');
  Deno.env.set('SUPABASE_ANON_KEY', ANON);
  globalThis.fetch = ((input: any, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith('https://ai.gateway.lovable.dev/')) return gateway(url, init ?? (typeof input === 'object' && !(input instanceof URL) ? { body: undefined } : undefined));
    if (url.startsWith(URL_ + '/')) {
      const method = (init?.method ?? (typeof input === 'object' && 'method' in input ? input.method : 'GET')).toUpperCase();
      if (provider.failBackend?.(url, method)) return Promise.resolve(new Response(JSON.stringify({ message: 'simulated backend failure', code: 'XX000' }), { status: 500, headers: { 'Content-Type': 'application/json' } }));
      return realFetch(input, init);
    }
    return Promise.reject(new Error(`blocked outbound request in tests: ${new URL(url).host}`));
  }) as typeof fetch;
}

const handlers = new Map<string, Promise<(req: Request) => Promise<Response>>>();
let loading: Promise<unknown> = Promise.resolve();
/** Imports supabase/functions/<name>/index.ts and returns the handler it passed to Deno.serve. */
export async function handler(name: string) {
  installProviders();
  const have = handlers.get(name); if (have) return have;
  // One import at a time: the handler is captured from the module's own Deno.serve call.
  const next = loading.then(async () => {
    const original = Deno.serve; let captured: any = null;
    (Deno as any).serve = (a: any, b?: any) => { captured = typeof a === 'function' ? a : b; return { finished: Promise.resolve(), shutdown: async () => {}, ref() {}, unref() {}, addr: { hostname: 'test', port: 0, transport: 'tcp' } }; };
    try { await import(`../../${name}/index.ts`); } finally { (Deno as any).serve = original; }
    if (!captured) throw new Error(`no handler for ${name}`);
    return captured as (req: Request) => Promise<Response>;
  });
  loading = next.catch(() => null);
  handlers.set(name, next); return next;
}
export async function post(name: string, token: string | null, body: unknown, headers: Record<string, string> = {}, signal?: AbortSignal) {
  const h = await handler(name);
  const isForm = body instanceof FormData;
  const res = await h(new Request(`http://test.local/${name}`, { method: 'POST', signal, headers: { ...(isForm ? {} : { 'Content-Type': 'application/json' }), apikey: ANON, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, body: isForm ? body : JSON.stringify(body) }));
  return res;
}
export async function postJson(name: string, token: string | null, body: unknown, headers: Record<string, string> = {}) {
  const res = await post(name, token, body, headers);
  const text = await res.text(); let json: any = null; try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, body: json, headers: res.headers };
}
