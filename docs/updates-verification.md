# Roadmap reconciliation and UPDATES verification — 21 Dec 2026 (draft 4)

Every unchecked roadmap entry was compared with the current code, later decisions and tests. Statuses:
**Done** (verified now), **Superseded** (a later entry replaced it), **Blocked** (needs an account, key, licence or
owner decision), **Open** (still to do, independent). Nothing here was deployed, accepted, charged, emailed, printed
or generated. Checks that were not run are listed as not run.

## Fixed in this pass
| Defect | Fix | Test |
|---|---|---|
| The default button drew dark text on the teal surface (measured 1.89:1; Pricing, Workspaces, comic reader) | The label colour now lives with the button surface, so the Voyager theme's cream label applies | measured pass below |
| Sample plate caption on the demo wheel 4.46:1, its "Plate" word 1.13:1; comic cast tags 4.02:1 | Caption in white with the word inheriting it; tag red deepened 12% | measured pass below |
| Lo Shu grid announced as a table with no rows; a link sat inside the Feng Shui tab list; one link under 24px tall | List semantics; link moved beside the tabs; link given a 44px line | measured pass below |
| Wheel house numbers drew at 5.5px on a phone (6.5px on desktop) and AC/MC at 7.7px | Both labels sized up and fully inked; positions unchanged | browser measurements below |
| Sign-in links on Community, Wonderings, Workspaces, Personal Context, My Chart, the chart fallback and Brand Launch dropped the page | `SignInLink` carries the page, its query and position | `onboardingReturn.test.ts` |
| Signed-out redirect to sign-in dropped the position within the page | The position is kept | browser check 1 |
| "Add birth details" on Moon Calendar, Dream Ledger, book/comic previews returned to My Chart instead of the page | `StartLink` | `onboardingReturn.test.ts` |
| The chosen AstroBook version was lost on refresh and Back | The version lives in the address | `books.test.ts`, browser check 5 |
| A refused request for a Shane/Zac chapter list read the private files before answering (and failed with an error when they could not be read) | Access is decided first; files are read only for allowed callers | `edition-visibility_test.ts` |

## Evidence run in this pass
- App tests 195 files / 1,555 pass; type check passes; preview build OK; lint 0 errors, 110 warnings (unchanged reasons).
- Backend tests (hosted ones excluded, 17 files): 165 passed, 0 failed; new `_shared/edition-visibility_test.ts` (2 tests, fictional owners only).
- Measured accessibility pass (axe-core 4, 12 rules incl. colour contrast, control names, labels, target size) on 26 public and 30 member pages at 393px and 1280px, reduced motion on, welcome tour dismissed: first run 37 findings on 8 pages, after fixes 0 findings on 112 page loads, 0 pages with sideways scroll. Limits: text drawn over photographs or gradients cannot be measured automatically and was not judged; founder pages and admin tabs other than AI spending were not loaded; no screen reader was used.
- Wheel, both looks, example account: at 393px the wheel is 313px (Projector) and 343px (Ink on paper) wide inside the screen, smallest label 8.5px and 9.4px (was 5.5px); at 1280px no overflow. The chosen look survives reload; a planet opens from the keyboard. The paper look fades in over 0.9s and skips the fade with reduced motion.
- Recovery: book version survives refresh, Back and Forward; checkout return without a payment reference says so, also after refresh; Community/Wonderings/Workbook addresses survive the trip to sign-in.
- Not run: any checkout, gift claim or order with a real or test payment; founder accounts.

## Entry by entry
| Roadmap entry (line) | Status | Evidence or blocker |
|---|---|---|
| AA contrast and reflow (30) | Done | Measured pass above; text over pictures measured 22 Dec on all 140 pages (docs/audit/contrast/2026-12-22.md). |
| Copy/metadata/accessibility audit, founder walkthroughs (32) | Blocked | Automated part done; walkthroughs need April's, Shane's and Zac's accounts. |
| Refresh/back/forward recovery (36) | Done except payments | Birth details (18 Dec), book version (now), checkout return and gift claim keep their place in the address. Gift form answers are deliberately not kept across refresh (private birth details). Paid return paths not run. |
| Founder chart walkthroughs and founder edition experience review (42, 125, 152, 198, 476, 505, 526) | Blocked | Needs founder accounts; this draft holds no founder data by design. 526's archive password no longer exists (editions open by account). |
| LecompteBase receipt (131) | Blocked | Receiver returns 401; needs the matching secret from the owner. External call not made. |
| R6 Track B batches 9–42 and 6.2 sweep (145) | Superseded | Roadmap line "Batches 9–42: superseded by the master resource v3 batch plan" and the ticked v3 list (B1–B12, V0, P1, P3–P5, C1–C3). The signed-in sweep was run with the example account (30 pages, both widths); founder accounts remain blocked. |
| R7 Tracks C–D, Stage 4, Wave 7, P3b, comic issues, Shane corrections, content generation (146, 156, 173, 184, 197, 273, 300, 302, 310, 676) | Blocked | Paid generation; needs owner go-ahead. |
| Stage 1.3–1.7, 1b, Stage 2/3 (153–155) | Superseded | Replaced by the Nov 13–23 UX, navigation and Voyager passes (all ticked) and the Dec 18–21 work; founder-specific review is in the blocked walkthroughs. |
| Phone 393px wheel pass (180, 240) | Done | Measurements above; small-label defect fixed. |
| Shane birth confirmation, Zac documents (187, 544) | Done / Blocked | Shane's birth details confirmed 13 Nov (line 187). Zac's documents need the owner's files. |
| External list (188, 428, 447, 456, 477, 496, 506, 528, 639, 649, 652, 655, 664, 708, 716, 720, 738) | Blocked | Lulu keys, printer, email domain, Shopify admin app, licensed Sabian text, asteroid references, testimonials, legal sign-off, approved test purchase. |
| Shane/Zac matching artwork (196) | Blocked | Paid image generation. |
| World Systems start (350), compatibility card (729), /ephemeris and /chinese public or member (706) | Blocked | Owner decisions. Today /ephemeris is public and /chinese is a member page. |
| Signup-first CTA, Community sign-in returns, theme CTAs (361) | Done | Sample-first then signup on both landings (21 Dec); Community links return (fixed now); theme pages use the shared buttons that passed the measured check. |
| Workbook eyebrow, Wonderings link, chapter topic, search leaks, onboarding return, player overlap, chat safe-area (362) | Done | Workbook label present; Wonderings in the navigation registry and its sign-in returns; "Create a chapter about this" ticked 13 Nov; `memberSearchPrivacy.test.ts`; `onboardingReturn.test.ts`. Podcast player: checked with a local test episode; it covered the writing notice, now fixed (third pass). |
| docs/updates-verification.md, tests per rule, 393/1280, build (371, 393) | Done | This file. |
| Official section visibility (386) | Done | `edition-visibility_test.ts`: owner sees only their own, admin sees all three and none as "own", others none. |
| Official AstroComic per founder, Illustrated PDF viewer (387) | Done in code, Blocked for readback | Routes `/official-astrobook/comic/:edition` and `/official-astrobook/illustrated` exist; opening them needs a founder account. |
| Unified Spec (389) | Done | `chartPatterns.test.ts` (Full Moon birth, Yod), `shadowBreakthrough.test.ts`, `openingLetter.test.ts`, reading freshness tests. |
| Print report facts (390) | Done | `printPartners.test.ts` keeps unverified figures labelled. |
| Zac's workbook private, answers to his account (391) | Done | `zacWorkbookPrivacy.test.ts`; `edition-visibility_test.ts` (stations refused to others, answers readable by their owner only). |
| Tests: edition isolation, Zac chart check, visibility, cover list, spec rules (392) | Done | Passwords were replaced by account access (tested above); `editionCheck.test.ts`; `coverRetired.test.ts`; spec tests above. |
| Social share image (527) | Blocked | Needs an owner-provided public image. |
| Step 5 copy, Step 7, T4, Slices 2–30, documents (709, 710, 722, 730, 736, 737, 745–747) | Reconciled item by item (third pass) | See `docs/audit/part30-later-slices-2026-12-21.md`: ten items built and tested, the rest recorded with the account, material, payment or owner decision each one waits on. |
| Consent/chart-id/private-content deployment (806, 822) | Done Dec 22 | Nine approved functions deployed; nine live invalid-token refusals. docs/audit/backend-release-2026-12-22.md. Other C02 AI deployments remain separate. |
| Owner decisions F1–F3 and limits (804, 805) | Partly answered Dec 22 | F1: keep the existing policy, no refunds for failed/stopped readings. F2/F3 and other limit decisions remain open. |
| Staging drill and account walkthroughs (808), concept-image comparison (824) | Blocked | Needs staging, those accounts and the images. |

## Third pass, 21 Dec — later-tier entries
Full record: `docs/audit/part30-later-slices-2026-12-21.md`. App tests 202 files / 1,589; backend 168 passed (18 files);
type check, build and lint (0 errors, 110 warnings) pass. Still open after this pass, each with its dependency:
owner decisions (retrograde calendar tone set, pen-name handle with placement badge, per-member credit reset, investor
page growth figures, lesson address move, keeping earlier reading versions), paid or live-provider work (cost per AI
call, reading refresh on tone/library change, content and artwork, Shane sm-29), outside material (founder documents,
bylines, video lessons, Famous Charts data), and one approved test purchase (gift order walk-through).

## Fourth pass (21 Dec, late): the two partly done items closed
"Needs your chart" badges are on every menu surface, marked from what each page actually shows without birth details,
and the mean/true node choice is saved per member (display only, mean by default; migration 0107). The three checks
left unverified in the third pass (Archive over 300 readings, Growth with subscriptions, read-aloud on a long reading)
were run with made-up records and one defect was fixed (section headings were read twice). One testing mistake caused
five real AI calls (about 0.71 credits) for a throwaway test member; it is recorded with the fix in
`docs/audit/part30-later-slices-2026-12-21.md` under "Follow-up, same day".


## Final completion, second pass (22 Dec)
Backend suite run twice in a row on this draft's data: 235 of 235 passed both times across 27 files, nothing left
behind. App tests 1,702 of 1,702 in 219 files; production build, type check, lint (0 errors) and migration check pass.
Browser checks at 1280 and 393 as a disposable paid member and a disposable admin with every backend function blocked
first. Not run: the two hosted payment tests, a real screen reader, a real device voice, any founder, paid, checkout,
email or print flow. Per-item record: `docs/audit/final-completion-2026-12-22.md`, "Second pass".
