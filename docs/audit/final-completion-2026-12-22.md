# Final completion audit — draft 5, 22 Dec 2026

Baseline ef26cebd. Draft only: nothing deployed, published, merged, accepted, charged, emailed, purchased or printed.
No paid AI call was made (providers mocked in every backend test; every backend function blocked in the browser check).
Backend tests reached only this draft's own data on 127.0.0.1:8001 with fictional fixtures, removed afterwards.
Prices, credits, tier rules, daily limits and the approved no-refund policy (F1) are unchanged.

## Counts
| | Before | After |
|---|---|---|
| Roadmap: done | 535 | 551 |
| Roadmap: open | 51 | 15 (one consolidated list, O1–O15) |
| Roadmap: partly done | 16 | 0 |
| Roadmap: older lines now pointing at an open item | 0 | 64 |
| App tests | 205 files / 1,604 | 211 files / 1,648, all passing |
| Backend tests (hosted two excluded) | 170 | 212 passed, 0 failed, 0 skipped, 24 files |
| Database changes | 0107 | 0108, 0109, 0110 |

Arithmetic: 51 + 16 = 67 earlier open or partial lines; 3 completed, 64 mapped. 535 + 3 + 13 new done lines = 551.

## Checks run
| Check | Result |
|---|---|
| App tests (`vitest run`) | 211 files, 1,648 passed |
| Backend tests, 24 files | 212 passed. In the full run one test failed because rows left by earlier runs of my own new test skewed a report; the leftovers were removed, the test helper now cleans them, and the file passed twice afterwards (5 of 5). |
| Hosted tests (`admin-stripe-overview`, `create-checkout`) | Not run, by instruction: they call the hosted project. |
| Type check | Passes (automatic build entries "build OK" after each change; one error found and fixed during the pass). |
| Build | "build OK" in the automatic build log. A separate production build command was not run. |
| Lint | 0 errors, 110 warnings (unchanged; the long-standing development-only hints). |
| Migration consistency (`drizzle-kit check`) | "Everything's fine". |
| Browser, 1280 and 393, one disposable free member, all backend functions blocked first | Tour (arrow keys, per account), earlier versions panel, star map by keyboard, pen name (staff-like name refused, saved, "Posting as"), birth wheel, no sideways scroll, no page errors. 0 function calls were attempted and 0 AI requests recorded for that member. |
| Not run | Admin screens in a browser (usage report, alert banner, connections view): covered by unit and database tests only. Read-aloud with a real voice (the test browser has none). Any paid, founder, checkout, email or print flow. Deno type check. |

## Items, in the order worked
| Item | Status | Evidence | Where |
|---|---|---|---|
| F2 preserve a finished reading | Implemented, verified | `reading-preservation_test.ts`: 12 combinations (ready, preview, hidden × provider failure, too short, stopped, birth details changed) unchanged during and after; interrupted-writer case; the database rule with the already-released writer. Tests written first and failed before the change. | 0108, `topic-readings`, `readingExperience.rewriteOutcome`, `MyTopicReading`, `useOnDemandReading` |
| F3 April-only on the server | Implemented, verified | `april-only_test.ts` (4): same rule as the browser, byte for byte; excluded passage never reaches the writer; only-excluded request refused before any hold; the open question page unchanged | `_shared/april-only.ts`, make-podcast, workbook-feedback, ask-sources, `Topic.tsx` |
| F1 no refund | Unchanged | Existing test still pins one usage row per attempt | — |
| Reading history with provenance | Implemented, verified | Version test: two versions, chart id, voice, writer revision, model, fingerprint; owner cannot change, remove or add; server key cannot rewrite; another member sees nothing; hidden reading not readable; screen test (3) | 0108 `reading_versions`, `ReadingVersions.tsx` |
| Provenance on other writers | Partial | Custom chapters and pages are versioned by the same trigger but record no voice or model | — |
| Chart validation, frozen orders | Verified, unchanged | `chart-ready_test.ts`, `book-order-pdf/retrieval_test.ts` pass in the full run | — |
| Admin model and token figures | Implemented, verified | Reported figures only; failed call records nothing; report lists unreported calls with empty sums; members refused | 0109, `ai-admission.ts`, `responses.ts`, 7 functions, `AiUsageReport.tsx` |
| Usage for answers not made through the shared writer | Partial | ask-sources, observatory-consult, context-extract, images and speech still show as "not reported" | — |
| Dollar cost | Blocked | The AI service returns no cost with an answer; stays "not reported" | Needs a provider figure |
| Budget alerts in the app | Implemented, unit tested | `aiBudgets.test.ts` | `BudgetAlertBanner.tsx` |
| Credit-check coverage | Implemented, verified | `ai-guard-coverage_test.ts` (17 functions) | — |
| Deployment manifest | Written, nothing deployed | `deployment-manifest-2026-12-22.md` | — |
| Ba Zi weighted assessment | Verified, one correction | Independent library (lunar_python 1.5.0): 12 branches and 8 charts; 巳 middle and residual stems were swapped; version seasonal-2. Seasonal multipliers remain a disclosed convention: no independent authority exists for one verdict, so none is claimed | `bazi.ts`, `baziStrength.test.ts` |
| Asteroids | Blocked | The ephemeris in use has no asteroid data and the reference library needs separate asteroid files | O10 |
| Founder document comparison | Implemented, verified with fixtures | `documentCompare.test.ts` (4), screen test (2: no upload, counts only), database test (owner of that edition only, unchangeable). Plain text and Markdown only | 0109, `DocumentCompare.tsx` |
| Living AstroBooks, Event system, Intelligence Layer, Portraits | Blocked | No written description exists in the project (searched) | O13 |
| Read-aloud in the book reader | Implemented | Unit test for what is spoken; not heard with a real voice | `OpenBook.tsx` |
| First-use tour | Implemented, verified | Unit tests (4), browser | `welcomeTour.ts`, `WelcomeTour.tsx` |
| Keyboard and label collisions | Implemented, verified | `labelSpread.test.ts` (7, incl. 300 generated arrangements), browser screenshots | `ChartWheel`, `SolarReturnOverlay`, `MemberStarMap` |
| Pen names | Implemented, verified | Database test, unit test (3), browser | 0109, `PenNameSettings.tsx`, `Community.tsx` |
| Famous Charts, bylines | Blocked | No sourced records or real names supplied | O10 |
| Podcast player | Unchanged | Existing `audioPlayback.test.ts` passes; no new fixture test added | — |
| Shopify, Lulu, Stripe, email, LecompteBase | Partial | New: admin connections view and its admin-only report (tests 6 + 1). Existing signature, replay, lease and refusal tests pass. No new adapter was written; each remaining gap needs a credential or an outside step | 0110, O4–O9 |
| Roadmap 709/710, Part 30, R7, artwork, corrections, lessons, media, licensing, launch, staging recovery | Reviewed and mapped | Each line points to O1–O15 with the exact input needed | `roadmap.md` |

## Findings
- 巳 hidden stems were in the wrong middle/residual order; support figures for charts with that branch change slightly.
- A reading stuck as "writing" could have its words blanked by a second failed attempt. Fixed with F2.
- The launch checklist said email had no sender domain; corrected to what is true (set up, delivery unproven).
- A new draft starts with no daily-limit rows, so every AI feature answers "paused". Tests add the same values the migrations set; these rows now exist in this draft, which is why the browser check blocked every function.

## To know before accepting
- Accepting applies 0108–0110 to the app's data. 0108 adds one history entry per existing finished reading; no reading is altered.
- Functions are not deployed by accepting. Until they are, the live writer keeps working and already benefits from the safer database rule.

## Required inputs
See the open list O1–O15 at the top of `roadmap.md`: each names the credential, account, decision or material that closes it.

---

# Second pass (same day, after 39324f50)

Draft 5 only. Nothing deployed, published, merged, accepted, charged, emailed, purchased or printed. No paid AI call:
every backend test uses a scripted stand-in for the AI, printing, shop and payment services and refuses any other
outside address; both browser runs blocked every backend function before the first page opened (0 AI holds recorded for
the browser accounts, no outside address requested). All accounts and rows were fictional and were removed afterwards
(0 fixture accounts and 0 usage rows left after each full backend run). Prices, credits, tiers, limits, access rules and
the no-refund policy are unchanged.

## Corrections to the first-pass record above
- The first pass said no written description existed for Living AstroBooks, the Intelligence Layer, the Event system,
  Portraits, the "overnight list", "explainer" and "uncertainty helper". That was wrong: they are described in the
  archived plans of 4, 12 and 14 Nov (`.lovable/plan/`). The locally buildable parts are now built (below).
- The first pass counted 24 backend test files; one file name was listed twice by the runner's file pattern and removed
  before running, so the count was right, but the list is now printed in the log for each run.

## Checks, with the commands used
| Check | Command | Result |
|---|---|---|
| Backend suite, run 1 | `/tmp/w/deno-all.sh` = for each of 27 test files: `NO_COLOR=1 DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-env --allow-read --allow-sys=hostname,osRelease --allow-net=127.0.0.1:8001 <file>` | 235 passed, 0 failed, 0 skipped, 27 of 27 files ok; 0 fixture accounts and 0 usage rows left |
| Backend suite, run 2 (straight after, same data) | same | 235 passed, 0 failed, 0 skipped, 27 of 27 files ok; 0 left over |
| Excluded backend files | `admin-stripe-overview/index_test.ts`, `create-checkout/index_test.ts` | Not run: they call the hosted project and a payment service |
| App tests | `bunx vitest run --maxWorkers=2` | 219 files, 1,702 passed, 0 failed |
| Type check | automatic build entry after the last change (05:35 UTC) | "build OK"; three type errors found and fixed during the pass |
| Production build | `bunx vite build --outDir /tmp/w/dist` | Built in 22.9 s, exit 0 (only the long-standing large-chunk notice) |
| Lint | `bunx eslint .` | 0 errors, 110 warnings (unchanged development-only hints) |
| Migration consistency | `bunx drizzle-kit check` | "Everything's fine" (0108–0113 recorded) |
| Browser, member, 1280 and 393 | `/tmp/browser/pass2/check.py member` | My Chart checks (keyboard), watchlist saved to the account and found again, calendar file downloaded (11 dates, no birth details in it), chapter index and comparison; every visible control has a name, one main heading, no sideways scroll, no page errors; 0 backend functions attempted |
| Browser, admin, 1280 and 393 | `/tmp/browser/pass2/check.py admin` | Usage report row (2 calls, 150 in, 45 out, cost "Not reported"), period buttons by keyboard, connections view "Check again" with no error; same accessibility smoke; the page tried `admin-stripe-overview` and `lulu-print` 4 times and all were blocked |
| Not run | | Deno type check (tests run with `--no-check`); a real screen reader; a real device voice; any founder, paid, checkout, email or print flow |

The one failure in the first pass's full run (usage report) came from two causes, both fixed: the report subtracted all
reported figures for a feature from all calls, so figures left by removed accounts hid unreported calls (0111 counts per
answer), and the test helper did not remove its own figures. A new test adds twenty stray figures and shows the count
does not move.

## Items
| # | Item | Status | Evidence | Commit |
|---|---|---|---|---|
| 1 | Usage-report test isolation; suite twice | Implemented, verified | `usage-all-writers_test.ts` "figures left behind…"; two full runs above | 1a8a91b6 |
| 2a | Usage for source answers, Observatory, transcription | Implemented, verified with a scripted service | figures, zeros, named model, partial report | 1a8a91b6 |
| 2b | Usage for dream readings and pictures (plain reply) | Implemented, verified | dream reading with nothing reported saves nothing and is listed as unreported; Sky Portrait figures | 1a8a91b6 |
| 2c | Usage for streamed pictures (covers, comic panels) and corrections | Implemented; unit-verified only | `watchUsage`/`usageInTail` tests (split blocks, 300 KB of picture data, failing report). No handler-level assertion that a cover or panel run stores a row | 1a8a91b6 |
| 2d | Speech | Not possible | The speech answer is audio only and carries no figures; it stays "not reported" (tested) | — |
| 2e | Dollar cost | Blocked | No service reply carries a cost; nothing is estimated (tested: cost empty in every report row) | — |
| 2f | Whether real services send these figures | Unverified | Shapes follow the scripted stand-in; a real answer was not requested. If a service sends none, the call shows as "not reported" | — |
| 2g | Chapter and page origin | Implemented, verified | chapter version carries chart, revision, model; page record holds fingerprint only; owner-only; unchangeable. The "unchanged since written" line on a created page is unit-tested only, not opened in a browser | 1a8a91b6, c8dc423b |
| 3a | Podcast playback fixture | Implemented, verified | `PlayerContext.test.tsx` (11). Defect found and fixed: positions and queue shared between accounts on a device | c7885fed |
| 3b | Admin visual and accessibility smoke | Verified in a browser | above | — |
| 4 | Document check: PDF and Word | Implemented, verified with generated files | `documentText.test.ts` (10): real .docx and .pdf made with python-docx, reportlab, pypdf; password, scan, cut-off, mislabelled, oversized, zip without main text. Defect found and fixed before release: a cut-off Word file took 12 s to refuse | c7885fed |
| 4b | Older .doc, .rtf, .odt, .pages; scanned PDFs; a founder's real file | Not supported / not tried | No reader for those formats in the project; scanned pages hold no text | — |
| 5a | Chapter index (Living Masterbook, first part) | Implemented, verified | `chapterIndex.test.ts` (6), browser | 08a82102 |
| 5b | Automatic refresh of affected chapters | Not built | Each rewrite costs a credit; needs AI go-ahead and the owner's choice (O13a) | — |
| 5c | What a reading rests on | Implemented, unit-verified | `topicFindings.test.ts` (7). Not opened in a browser. The topic-to-point table is Zodaci's own selection of common conventions and is labelled as such | 22b4e4e2 |
| 5d | Shared AI summary per member | Not built | Needs AI credits (O13b) | — |
| 5e | House systems compared; birth-time check | Implemented, verified | `chartCertainty.test.ts` (7: each reported change re-derived), browser | 08a82102 |
| 5f | Sky watchlist and calendar file | Implemented, verified | `skyWatch.test.ts` (7), role test (own row only), browser download | 22b4e4e2 |
| 5g | Event system | Not built | Needs the owner's list of recordable actions (O13c) | — |
| 6 | Print, shop and payment connections | Verified with scripted services; one adapter fix | `integrations-contract_test.ts` (12): keys missing, wrong keys, outage, refused order, sign-in renewal, signatures, replay, reused delivery id, older update not overwriting newer | 22b4e4e2 |
| 6b | Email, LecompteBase, gift claim, checkout | Unchanged | Existing tests pass in the full runs; no new contract test was written for them | — |
| 7a | Role parity | Implemented, verified | `role-matrix_test.ts` (4): 25 admin functions × signed-out, free, paid; the test fails if a new admin function is not listed | a4166e52 |
| 7b | 382-chapter performance | Verified with a synthetic edition in a simulated page | `MasterbookContents.test.tsx` (4). A real phone was not timed | a4166e52 |

## What accepting this draft would apply
Migrations 0108–0113. Only 0108 touches existing rows (adds one history entry per finished reading). Functions are not
deployed by accepting; `creator-studio` and `generate-page` in this draft need 0111 in place first (see the manifest).

## Still needed from outside (unchanged unless noted)
O1–O12 and O15 as listed in `roadmap.md`. O13 is rewritten (four named remainders). O14 gains: read-aloud with a real
voice, and a founder's own Word or PDF file through the document check.

Roadmap after this pass: 563 done, 15 open, 64 older lines pointing to an open item, 0 partly done.
