# C01–C08, C22, C26 · Credit controls and source ownership — 13 Dec 2026 (updated 18 Dec; see C06-source-authority-2026-12-18.md)

Draft only. Not deployed. Providers were mocked in every test; no paid AI call, payment, email or print was made.
Work stopped when workspace credits ran out; see "Not finished".

## What changed
- Database (additive, 0101–0103): `ai_budgets` (per-feature daily limits and on/off switch), `ai_admissions` (one row per AI
  request: credit hold, provider activity, saved result), and server-only steps `admit_ai_request`, `mark_ai_provider`,
  `settle_ai_request`, `release_ai_request`, `effective_entitlement`, plus admin-only `admin_ai_admission_exceptions`.
- Shared code: `_shared/ai-admission.ts`, `entitlement.ts`, `source-scope.ts`, `source-selection.ts`,
  `stream-settlement.ts`, `completion-fence.ts`; `chat-guard.hasFullAccess` now uses the one entitlement resolver.
- All 16 AI-calling functions now hold an admission before their first provider call and no longer write usage rows
  themselves: ask-sources, book-cover, chart-portrait, comic-art, context-extract, creator-studio, dream-reading,
  edition-correct, generate-page, make-podcast, observatory-consult, photo-character, social-counselor, therapy-chat,
  topic-readings, workbook-feedback.
- Pages: Ask, Topic and the summary panel now send the signed-in reader's session (they sent the public key before, which
  the function rejects) and chapter links with passages; the podcast maker handles a replayed episode.

## Item status
| Item | Status | Evidence |
|---|---|---|
| C01 creator-studio admission | implemented, tested | creator-studio/index.test.ts (13 tests) |
| C02 atomic reservation, unlimited cap | implemented, tested | ai-admission_db_test.ts (17 real-database tests) |
| C03 ask-sources bounded, included, recorded | implemented, tested (Free, paid, founder) | ai-handlers_test.ts |
| C04 provider spend vs charge on streams | implemented, tested for book-cover, text streams and comic-art (finished, cut-off, abandoned, failed) | ai-handlers_test.ts, ai-outstanding_test.ts |
| C05 settlement tied to saved result, compensation | implemented, tested with simulated storage/database/charge failures | handlers + creator-studio tests |
| C06 server-checked source scope and server-owned text | implemented for all six passage-taking functions, tested (forged, outdated, foreign, revoked) | source-authority_test.ts, source-archive-parity_test.ts, ai-handlers_test.ts |
| C07 scoped retrieval and budgets | implemented in creator-studio, tested; per-purpose consent NOT built (needs a product decision and a setting) | creator-studio test |
| C08 completion fence | implemented for creator-studio, make-podcast, generate-page, workbook-feedback and the two chats (sources), tested | tests above, source-authority_test.ts |
| C22 one entitlement resolver | implemented, tested (founder ≠ admin ≠ other edition) | db test, rules test |
| C26 full AI inventory under admission | implemented; behaviour tested per function with real sign-in and roles, including topic-readings failure/stop and edition-correct rewrite | ai-handlers_test.ts, ai-outstanding_test.ts + inventory guard |

## Last measured results
- `_shared` rule tests + credits tests: 61 passed. Database tests: 17 passed. creator-studio: 13 passed.
- Handler tests: 39 passed (with rule tests) before two final small edits (test cleanup of stored files; removal of one
  empty assertion). The full function suite and the app's Vitest, build and lint were NOT re-run after those edits or after
  the page changes. Treat them as unverified until re-run.
- Two older tests (admin-stripe-overview, create-checkout "only accepts POST") fail with 401 instead of 405. They are
  unrelated to this work. Note: those two files call the hosted project's functions with signed-out requests; they were
  run once here by accident (rejected, nothing changed). Run only the new test files in a draft.

## Decisions that need the owner
1. Daily limits in `ai_budgets` are starting values chosen here (default 50 per member, 200 for admin/shared-space, 2,000
   site-wide; readings 20,000 site-wide). Existing 9/day cover and 200/day comic limits are kept.
2. Sky Portrait and photo character need 3 credits to start but are recorded as 1 credit of use (existing database price).
3. A stopped or cut-off chat or stream is no longer charged (it still counts toward daily limits).
4. Source answers stay uncharged for every signed-in member, Free included.
5. `credit_base` ignores past-due subscriptions while plan access includes them (existing inconsistency, unchanged).

## Not finished (as of 18 Dec)
- Closed on 18 Dec: full regression re-run, comic-art finished-stream test, topic-readings failure/abort test,
  edition-correct rewrite test, server-side passage text and source checks on the other four functions,
  functions AGENTS.md rules. Numbers and details: docs/audit/C06-source-authority-2026-12-18.md.
- Still open: per-purpose consent for personal notes; an admin screen for budgets and the reconciliation list;
  findings F1–F6 in the 18 Dec record; deployment (needs approval).
