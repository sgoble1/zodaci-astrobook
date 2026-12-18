# C02 · Credit pre-check fails closed — 13 Dec 2026

## Defect
`creditShortfall` in `supabase/functions/_shared/credits.ts` returned `null` (allowed) when `credit_status` answered
`null`, `[]` or `{}`, and compared `undefined`/`NaN`/string values in a way that also allowed the request. A thrown or
missing RPC result escaped as an exception. Any of these let an AI call run on an unverified allowance.

## Contract checked
Database function `credit_status(_user_id uuid) RETURNS TABLE(tier text, allowance integer, used integer, unlimited boolean)`
(latest definition in 0074; `credit_base` yields tier `free` | `full` | `creator`). Called through this draft's own API
with the service key it returned exactly one row in an array, e.g. `[{"tier":"free","allowance":5,"used":0,"unlimited":false}]`
for an unknown member and `unlimited: true` for the example admin account. Anonymous calls are refused (401).

## Rule now enforced
Allowed only when exactly one row is present with a known tier, non-negative whole-number `allowance` and `used`, a real
boolean `unlimited`, and either `unlimited === true` or `used + cost <= allowance`. Everything else — missing, empty,
several rows, wrong types, NaN/Infinity, negative or fractional numbers, RPC error (even with data), no result, rejected
or thrown call, blank member id or feature — returns the "couldn't check your credits" message, which every consumer
turns into a 402 before any provider call. Logs carry only an error code/name.

Preserved: explicit unlimited (admin/shared-space accounts), included credits on each tier, and the exact-balance case
(the last credits can be spent; one more is refused with the unchanged "used this month's N credits" message).

## Tests (`supabase/functions/_shared/credits_test.ts`, Deno)
- Before the fix: 49 tests, **37 failed** / 12 passed.
- After the fix: **49 passed** / 0 failed. Whole `_shared` suite: 56 passed.
- 40 denial cases each assert zero mocked provider calls; a source-order test asserts that all 11 consumers return 402
  straight after the check and before any provider request or usage write, and pins the consumer list.

## Consumers inspected (no edits needed)
book-cover, chart-portrait, context-extract, dream-reading, generate-page, make-podcast, observatory-consult,
photo-character, social-counselor, therapy-chat, workbook-feedback. All call the check, return 402 on a message, and
only then reach the provider. The stricter helper needs no consumer change.

## Found, not changed (next batch: C03–C08)
1. **No reservation.** The check reads a balance; usage is written later (some functions write before the provider call,
   some after). Concurrent requests can all pass the same balance. Needs an atomic reserve → settle/release step in the
   database (additive change), with per-request idempotency and release on provider failure.
2. **Cost mismatch.** The helper prices `photo-character` and `chart-portrait` at 3, the database `credit_cost` at 1, so
   the gate is stricter than what is recorded as used. One source of truth is needed.
3. **Usage-write timing differs** across functions (before vs after provider); failed provider calls are charged in some
   and not others.
4. **AI functions outside the shared check:** ask-sources, comic-art, creator-studio, edition-correct, topic-readings use
   their own gates and need the same fail-closed review.
5. **Not deployed.** The fixed helper lives in the draft only; the 11 functions must be redeployed after approval.
