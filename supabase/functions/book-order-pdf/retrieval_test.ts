/* eslint-disable @typescript-eslint/no-explicit-any */
// Approved edition retrieval: after payment the reviewed manuscript is frozen once and that exact file is what the buyer
// gets back, whatever happens to the working copy later. Draft backend only; no payment, print or email is made.
// deno-lint-ignore-file no-explicit-any
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { PDFDocument } from 'npm:pdf-lib@1.17.1';
import { cleanup, insert, LOCAL, makeUser, patch, putObject, realFetch, remove, removeObject, rows, URL_ } from '../_shared/testing/local.ts';
import { postJson } from '../_shared/testing/harness.ts';
import { bookPdfPath } from '../_shared/book-delivery-rules.ts';

const t = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !LOCAL, sanitizeOps: false, sanitizeResources: false, fn: async () => { try { await fn(); } finally { await cleanup(); } } });
async function pdf(pages: number, mark: string) { const d = await PDFDocument.create(); for (let i = 0; i < pages; i++) d.addPage([300, 400]).drawText(`${mark} ${i + 1}`, { x: 40, y: 200, size: 14 }); return await d.save(); }
const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((v, i) => v === b[i]);
const get = async (url: string) => new Uint8Array(await (await realFetch(url.startsWith('http') ? url : `${URL_}/storage/v1${url}`)).arrayBuffer());
const stored = async (bucket: string, path: string) => { const { SUPABASE_SERVICE_ROLE_KEY: k } = Deno.env.toObject(); return new Uint8Array(await (await realFetch(`${URL_}/storage/v1/object/${bucket}/${path}`, { headers: { apikey: k, Authorization: `Bearer ${k}` } })).arrayBuffer()); };

t('a paid order returns the frozen approved file, byte for byte, even after the working copy changes; others and unpaid orders get nothing', async () => {
  const buyer = await makeUser(); const stranger = await makeUser();
  const id = crypto.randomUUID(); const manuscript = `${buyer.id}/manuscripts/${id}.pdf`;
  const approved = await pdf(4, 'Approved page');
  assert((await putObject('library', manuscript, approved as any, 'application/pdf')) < 300);
  try {
    await insert('book_orders', { id, user_id: buyer.id, edition: 'standard', status: 'draft', manuscript_path: manuscript, manuscript_pages: 4, chart_snapshot: 'c0123abcd-2026.12-a' });
    assertEquals((await postJson('book-order-pdf', buyer.token, { orderId: id })).status, 409);       // not paid yet
    assertEquals((await postJson('book-order-pdf', null, { orderId: id })).status, 401);
    const paid = await patch('book_orders', `id=eq.${id}`, { status: 'paid', payment_total_cents: 4500 });
    assert(paid.status < 300, JSON.stringify(paid.body).slice(0, 200));
    assertEquals((await postJson('book-order-pdf', stranger.token, { orderId: id })).status, 404);  // someone else's order
    const first = await postJson('book-order-pdf', buyer.token, { orderId: id });
    assertEquals(first.status, 200);
    const a = await get(first.body.url);
    // The reviewed snapshot is the approved manuscript exactly; the delivered file is made from it once.
    assert(same(await stored('book-orders', bookPdfPath(buyer.id, id)), approved));
    assertEquals((await PDFDocument.load(a)).getPageCount(), 4);
    const order = (await rows('book_orders', `id=eq.${id}&select=final_pdf_path,chart_snapshot`)).body[0];
    assertEquals(order, { final_pdf_path: bookPdfPath(buyer.id, id, true), chart_snapshot: 'c0123abcd-2026.12-a' });
    // The working copy is replaced afterwards: the buyer still gets the approved edition.
    assert((await putObject('library', manuscript, (await pdf(6, 'Later draft')) as any, 'application/pdf')) < 300);
    const second = await postJson('book-order-pdf', buyer.token, { orderId: id });
    assertEquals(second.status, 200);
    assert(same(await get(second.body.url), a));
    assert(same(await stored('book-orders', bookPdfPath(buyer.id, id)), approved));
    await patch('book_orders', `id=eq.${id}`, { payment_hold: 'dispute' });
    assertEquals((await postJson('book-order-pdf', buyer.token, { orderId: id })).status, 409);       // held for review
  } finally {
    await remove('book_orders', `id=eq.${id}`);
    for (const [b, p] of [['library', manuscript], ['book-orders', bookPdfPath(buyer.id, id)], ['book-orders', bookPdfPath(buyer.id, id, true)]]) await removeObject(b, p).catch(() => null);
  }
});
