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
