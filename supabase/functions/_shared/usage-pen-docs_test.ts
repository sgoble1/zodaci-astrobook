// Reported AI usage (only what the service reported), optional pen names and founder document-check records.
// Draft backend, fictional fixtures and mocked providers only.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { ANON, cleanup, insert, LOCAL, makeUser, patch, realFetch, remove, rows, rpcAs, URL_ } from './testing/local.ts';
import { postJson, provider } from './testing/harness.ts';
import { CHAT_MODEL } from './responses.ts';
import { reportedUsage } from './ai-admission.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { provider.reset(); try { await fn(); } finally { await cleanup(); } } });
const until = async (fn: () => Promise<boolean>, ms = 20000) => { for (let i = 0; i < ms / 100; i++) { if (await fn()) return; await new Promise(r => setTimeout(r, 100)); } throw new Error('did not settle in time'); };
const asMember = async (token: string, path: string, init: RequestInit = {}) => { const r = await realFetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) } }); const text = await r.text(); let body: any = null; try { body = JSON.parse(text); } catch { body = text; } return { status: r.status, body }; };
const usage = async (id: string) => (await rows('ai_provider_usage', `user_id=eq.${id}&select=feature,model,input_tokens,output_tokens,total_tokens,cost_usd&order=created_at`)).body as any[];
const job = async (id: string) => (await rows('topic_reading_jobs', `owner_id=eq.${id}&select=status`)).body[0] as any;

Deno.test('only figures the service reported are kept; anything missing or malformed stays unknown', () => {
  assertEquals(reportedUsage({ inputTokens: 10, outputTokens: 20, totalTokens: 30 }), { input: 10, output: 20, total: 30 });
  assertEquals(reportedUsage({ inputTokens: 10 }), { input: 10, output: null, total: null });
  for (const bad of [undefined, null, 'x', {}, { inputTokens: -1, outputTokens: 1.5, totalTokens: NaN }, { inputTokens: '10' }]) assertEquals(reportedUsage(bad), { input: null, output: null, total: null });
});

t('a finished reading records the model and the token counts the service reported, with no cost invented; a failed call records nothing', async () => {
  provider.text = 'This reading describes a steady way of meeting the day. '.repeat(12);
  const ok = await makeUser({ plan: 'full' }); const bad = await makeUser({ plan: 'full' }); const adminUser = await makeUser({ admin: true });
  assertEquals((await postJson('topic-readings', ok.token, { slug: 'big-three' })).status, 202);
  await until(async () => (await job(ok.id))?.status === 'succeeded' && (await usage(ok.id)).length > 0);
  assertEquals((await usage(ok.id))[0], { feature: 'topic-reading', model: CHAT_MODEL, input_tokens: 10, output_tokens: 20, total_tokens: 30, cost_usd: null });
  provider.mode = 'error500';
  assertEquals((await postJson('topic-readings', bad.token, { slug: 'big-three' })).status, 202);
  await until(async () => (await job(bad.id))?.status === 'failed');
  assertEquals(await usage(bad.id), []);
  // admin report: reported rows carry sums; calls without a report are listed as such with empty sums, never zero
  const rep = await rpcAs(adminUser.token, 'admin_ai_usage_report', { _days: 1 });
  assertEquals(rep.status, 200);
  const mine = (rep.body as any[]).filter(r => r.feature === 'topic-reading');
  const reported = mine.find(r => r.model === CHAT_MODEL); const unknown = mine.find(r => r.model === null);
  assert(reported && reported.calls >= 1 && reported.calls_with_tokens >= 1 && reported.input_tokens >= 10 && reported.calls_with_cost === 0 && reported.cost_usd === null, JSON.stringify(mine));
  assert(unknown && unknown.calls >= 1 && unknown.input_tokens === null && unknown.output_tokens === null && unknown.cost_usd === null, JSON.stringify(mine));
  // members: no report, no rows, no way to write one
  assert((await rpcAs(ok.token, 'admin_ai_usage_report', { _days: 1 })).status >= 400);
  assertEquals((await asMember(ok.token, 'ai_provider_usage?select=id')).body, []);
  assert((await rpcAs(ok.token, 'record_ai_provider_usage', { _admission_id: crypto.randomUUID(), _model: 'x', _input: 1, _output: 1, _total: 2, _cost: 0 })).status >= 400);
  await remove('ai_provider_usage', `user_id=in.(${ok.id},${bad.id})`);
});

const post = (u: { id: string; token: string }, name: string) => asMember(u.token, 'community_posts', { method: 'POST', body: JSON.stringify({ author_id: u.id, author_name: name, title: 'A fixture question', body: 'A fixture question long enough to be accepted here.' }) });
t('pen names: off by default, private, unique, never staff-like; when on, posts and replies are signed with it whatever the browser sends', async () => {
  const u = await makeUser(); const other = await makeUser();
  const pen = `Quiet Comet ${crypto.randomUUID().slice(0, 6)}`;
  assertEquals((await rows('profiles', `id=eq.${u.id}&select=pen_name,pen_name_enabled`)).body[0], { pen_name: null, pen_name_enabled: false });
  try {
    assertEquals((await asMember(u.token, `profiles?id=eq.${u.id}`, { method: 'PATCH', body: JSON.stringify({ pen_name: pen }) })).status, 200);
    const typed = await post(u, 'Typed Name');
    assertEquals(typed.body[0].author_name, 'Typed Name');           // saved but not switched on: nothing changes
    await asMember(u.token, `profiles?id=eq.${u.id}`, { method: 'PATCH', body: JSON.stringify({ pen_name_enabled: true }) });
    const signed = await post(u, 'Typed Name');
    assertEquals(signed.body[0].author_name, pen);
    const reply = await asMember(u.token, 'community_replies', { method: 'POST', body: JSON.stringify({ post_id: signed.body[0].id, author_id: u.id, author_name: 'Someone Else', body: 'A fixture reply long enough to be accepted.' }) });
    assertEquals(reply.body[0].author_name, pen);
    // taken (any letter case), staff-like, malformed, or switched on without a name: refused
    assert((await asMember(other.token, `profiles?id=eq.${other.id}`, { method: 'PATCH', body: JSON.stringify({ pen_name: pen.toUpperCase() }) })).status >= 400);
    for (const bad of ['Zodaci Team', 'site admin', 'x', '<b>bold</b>', 'a'.repeat(40)]) assert((await asMember(other.token, `profiles?id=eq.${other.id}`, { method: 'PATCH', body: JSON.stringify({ pen_name: bad }) })).status >= 400, bad);
    assert((await asMember(other.token, `profiles?id=eq.${other.id}`, { method: 'PATCH', body: JSON.stringify({ pen_name_enabled: true }) })).status >= 400);
    // another member cannot read the profile behind a pen name, and the post row carries no chart information
    assertEquals((await asMember(other.token, `profiles?id=eq.${u.id}&select=pen_name,chart,birth_date`)).body, []);
    assertEquals(Object.keys(signed.body[0]).sort(), ['author_id', 'author_name', 'body', 'category', 'created_at', 'id', 'title']);
  } finally { await remove('community_posts', `author_id=eq.${u.id}`); }
});

const H = 'a'.repeat(64);
const check = (id: string, area = 'zac') => ({ owner_id: id, area, chapter_key: 'zc-01', file_name: 'fixture.txt', file_bytes: 120, file_sha256: H, chapter_sha256: H.replace('a', 'b'), paragraphs_same: 3, paragraphs_changed: 1, paragraphs_only_document: 0, paragraphs_only_saved: 2 });
t('document checks: only the owner of that edition can add one, only they can read it, and nobody can change or remove it', async () => {
  const owner = await makeUser(); const member = await makeUser();
  await insert('edition_access', { edition: 'zac', email: owner.email });
  try {
    assert((await asMember(member.token, 'edition_document_checks', { method: 'POST', body: JSON.stringify(check(member.id)) })).status >= 400);
    assert((await asMember(owner.token, 'edition_document_checks', { method: 'POST', body: JSON.stringify(check(owner.id, 'april')) })).status >= 400); // another edition
    assert((await asMember(owner.token, 'edition_document_checks', { method: 'POST', body: JSON.stringify({ ...check(owner.id), owner_id: member.id }) })).status >= 400);
    const made = await asMember(owner.token, 'edition_document_checks', { method: 'POST', body: JSON.stringify(check(owner.id)) });
    assertEquals(made.status, 201, JSON.stringify(made.body));
    const id = made.body[0].id;
    // an attempt to change or remove it is refused or changes nothing; the record is read back unchanged below
    const changed = await asMember(owner.token, `edition_document_checks?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ paragraphs_same: 99 }) });
    assert(changed.status >= 400 || (Array.isArray(changed.body) && changed.body.length === 0), JSON.stringify(changed));
    const removed = await asMember(owner.token, `edition_document_checks?id=eq.${id}`, { method: 'DELETE' });
    assert(removed.status >= 400 || (Array.isArray(removed.body) && removed.body.length === 0), JSON.stringify(removed));
    assertEquals((await asMember(member.token, 'edition_document_checks?select=id')).body, []);
    assertEquals((await asMember(owner.token, 'edition_document_checks?select=paragraphs_same')).body, [{ paragraphs_same: 3 }]);
  } finally { await remove('edition_document_checks', `owner_id=eq.${owner.id}`); await remove('edition_access', `email=eq.${encodeURIComponent(owner.email)}`); }
});

t('connection diagnostics: admins get counts and times only; members are refused', async () => {
  const adminUser = await makeUser({ admin: true }); const member = await makeUser();
  const key = `fixture-${crypto.randomUUID()}`;
  await insert('app_email_deliveries', [{ delivery_key: `${key}-a`, template: 'fixture', status: 'sent', completed_at: new Date().toISOString(), last_code: null }, { delivery_key: `${key}-b`, template: 'fixture', status: 'failed', completed_at: new Date().toISOString(), last_code: 'mock' }]);
  try {
    assert((await rpcAs(member.token, 'admin_integration_diagnostics', {})).status >= 400);
    assert((await rpcAs(null, 'admin_integration_diagnostics', {})).status >= 400);
    const r = await rpcAs(adminUser.token, 'admin_integration_diagnostics', {});
    assertEquals(r.status, 200);
    const email = (r.body as any[]).filter(x => x.integration === 'email');
    assert(email.find(x => x.state === 'sent')?.total >= 1 && email.find(x => x.state === 'failed')?.total >= 1, JSON.stringify(email));
    for (const row of r.body as any[]) assertEquals(Object.keys(row).sort(), ['integration', 'last_at', 'state', 'total']);
  } finally { await remove('app_email_deliveries', `delivery_key=like.${key}*`); }
});
