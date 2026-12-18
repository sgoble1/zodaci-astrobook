# Batch 3 · Main reconciliation, source authority and outstanding C-tests — 18 Dec 2026

Draft 4 only (resumed from afab9fe5). Not deployed, not accepted into main. Every test used this draft's own
disposable backend, fictional fixtures and mocked providers. No real generation, payment, mail, print, role change,
access bypass or production data operation was made.

## 1. Main reconciliation
- Main's a35c9fb1 was present locally. Its 36-file change from f6e3b0a1 was applied to this draft as a source diff
  (no merge, reset, force or push): 33 files copied as they are in main, 2 new files added
  (src/lib/onboardingSteps.ts and its test), roadmap.md patched hunk by hunk on top of this draft's own entries.
- Not taken: main's copy of src/integrations/supabase/types.ts. That file is platform-generated; main's version is a
  generator reformat (NonNullable<Json>, ComputedFields) and does not contain this draft's 0101–0103 objects. The
  draft's generated types are kept. No app code uses the reformatted names. When the draft is next updated from main
  by the platform, the generated file will be regenerated there.
- Kept untouched: migrations 0101–0103, the draft's roadmap entries, credit controls and all tests.

## 2. Source authority (C06 closed for text; six functions)
Before: the browser chose the passages and also supplied their wording, titles and locations; ask-sources and
make-podcast checked the caller's grants but trusted the text; therapy-chat, social-counselor, workbook-feedback and
generate-page checked nothing about passages.

Now (supabase/functions/_shared/source-text.ts):
- A passage is a pointer to a server-known document: a Masterbook chapter, a source-library document (optionally one
  page) or the reader's own upload (optionally one section). A passage that names no such document is refused.
- Grants are checked first with the caller's own session (whole edition, shared chapter, own upload), as before.
- The wording must then be found word for word in the server's own copy of that document. Altered wording, appended
  instructions, another chapter's text under an allowed link, the wrong page or section, an unknown document and
  wording from before the source was revised are all refused (400) before any credit hold or provider call.
- Titles and locations sent by the browser are discarded; the model and saved citations get the server's labels.
- Uploads are read through the caller's own session and additionally must be owned by the caller or shared to the
  shared space; whole-edition access and the admin role open nobody else's upload.
- Before saving or handing over: make-podcast, workbook-feedback and generate-page re-check grants and wording (409,
  no charge); therapy-chat and social-counselor do not keep or charge a reply whose sources were closed during the
  turn; generate-page also stops when a personal note it used was switched off while the page was written.
- The four newly covered functions now tell the model whose sources these are with the same rules as ask-sources
  (founder birth details only for whole-edition access).
- Requests without passages are unchanged: Free and paid members are still answered from their own chart, and the
  archive is not opened at all.
- The archive moved from protected-content/archive.ts to _shared/source-archive.ts (same bytes) so more than one
  function can read it; protected-content imports it from there and is covered by a test.
- Pages: Companion, Social Integration, Workbook and Create Page now send each passage's link (they stripped it
  before, which the server would now refuse); the chapter summary no longer treats an illustration as source text.
- Real-archive parity: every passage the pages can produce from the real archive is recognised by the server lookup
  (382 chapters, 10 documents, 13,163 passages, 0 refused; counts only, no text printed).

## 3. Outstanding C-tests now written and passing
- comic-art finished stream: streamed and plain finished panels settle once against `issue:page:panel`; cut-off,
  abandoned and failed requests are provider spend only; the issue's reader cannot start artwork.
- topic-readings failure and stop paths: provider failure, too-short output, writing stopped, birth details changed,
  first-reading failure and retry.
- edition-correct rewrite path: dry run saves nothing; incomplete, empty and failed rewrites keep the original; a real
  save backs the original up first; plan or admin role is not ownership; disabled budget makes no provider call.

## 4. Fixes made while testing
- edition-correct: an empty provider answer (the SDK ends a failed stream quietly) was recorded as a finished provider
  call. It is now released as failed and answered with 502; the chapter is unchanged in both cases.
- Test clean-up: the storage delete helper sent an empty JSON body, which the storage service rejects, so an earlier
  run left a 100-byte fixture `shane/edition.json` in this draft's storage. Helper fixed; leftover removed; the
  rewrite test now asserts the fixture is gone and is reported as ignored (not passed) if an edition already exists.
- eslint now ignores `.oj-cache` (the dev server's cache), so lint no longer reads generated bundles.

## 5. Findings recorded, not changed (need the owner)
- F1. `claim_topic_reading_job` writes one `topic-reading` usage row when a reading job is claimed, and a failed or
  stopped job does not take it back. With `credit_cost` defaulting to 1, every reading attempt (including failures)
  counts as one monthly credit and one of the day's 50, although admission records readings as included. Pinned by
  a test so a fix changes it on purpose. Fix needs a small additive database change and a pricing decision.
- F2. When the member stops writing or changes birth details during a rewrite, the earlier reading keeps its text
  but is marked failed (database rule in `finish_topic_reading_job`), so it is no longer shown as ready.
- F3. The Shane/relationship filter for April's pages (`aprilOnly`) still runs only in the browser.
- F4. Per-purpose consent for personal notes is still one switch (`use_in_generation`); revocation is now enforced at
  hand-over in generate-page and make-podcast; creator-studio already did. topic-readings and observatory-consult
  also read opted-in notes at the start and have no re-check of the switch at completion yet.
- F5. A stopped chat reply whose sources were revoked has already been shown on screen; it is only kept out of the
  saved history and not charged.
- F6. Deno type check reports 17 older errors, all in payments-webhook/index.ts (untouched). Files in this batch: 0.

## 6. Results measured on 18 Dec (after the last edit)
| Check | Command | Result |
|---|---|---|
| Function tests, safe set (14 files) | `DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-env --allow-read --allow-sys=hostname,osRelease --allow-net=127.0.0.1:8001,localhost:8001 <files>` | 155 passed, 0 failed, 0 ignored (4m43s; run twice, same result) |
| of which new: source-authority_test.ts | | 18 passed |
| of which new: ai-outstanding_test.ts | | 4 passed |
| of which new: source-archive-parity_test.ts | | 1 passed (2m50s) |
| App tests | `bunx vitest run --maxWorkers=2` | 173 files, 1,424 tests passed |
| App type check | `oj typecheck -b --noEmit` | pass |
| Build | `bunx vite build` | pass (chunk-size warning only) |
| Lint | `bunx eslint .` | fails: 135 errors, 120 warnings (124 errors are in supabase/functions, mostly `any` in Deno code that the app's rules also lint; 11 in src). Files added in this batch: 0 errors. Baseline at f6e3b0a1 was 90 errors with `.oj-cache` not ignored, so the two numbers are not directly comparable. |
| Function type check | `deno check` on all functions | 17 errors, all in payments-webhook/index.ts (untouched); this batch's files: 0 |

Not run, on purpose: `admin-stripe-overview/index_test.ts` and `create-checkout/index_test.ts` (they call the hosted
project). Test destinations were read first; the test process could reach only 127.0.0.1:8001. Dependency downloads
by the test runner are the only other network use.
Not checked: the changed pages in a browser against live functions (functions are not deployed from this draft), and
any founder, shared-space or paid account walkthrough. Tests were written after the code in this batch, not before.
After the run: 0 fixture accounts, 0 fixture files in private storage, no workspace pause left behind.

## 7. Changed files
- New: supabase/functions/_shared/source-text.ts, source-authority_test.ts, ai-outstanding_test.ts,
  source-archive-parity_test.ts, testing/sources.ts; src/lib/onboardingSteps.ts and .test.ts (from main); this record.
- Moved: supabase/functions/protected-content/archive.ts → _shared/source-archive.ts.
- Functions: ask-sources, make-podcast, therapy-chat, social-counselor, workbook-feedback, generate-page,
  edition-correct, protected-content (import only); _shared/testing/local.ts, _shared/ai-handlers_test.ts.
- Pages: Companion, SocialIntegration, CreatePage, lib/workbook.ts, common/SummarisePanel.tsx.
- From main (33 files as in a35c9fb1): see `git diff f6e3b0a1 a35c9fb1 --stat`, minus types.ts.
- Other: eslint.config.js, supabase/functions/AGENTS.md, roadmap.md, docs/audit/C01-C26-credit-controls-2026-12-13.md.
