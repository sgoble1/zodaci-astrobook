# Deployment manifest — draft 5, 22 Dec 2026

Nothing in this list has been deployed. It is the order to follow if the owner approves putting this draft live.
Baseline: ef26cebd (the nine functions released on 22 Dec). Record of the work: `final-completion-2026-12-22.md`.

## 1. Database changes (applied automatically when the draft is accepted, before the code is merged)
| Migration | What it adds | Changes existing rows? |
|---|---|---|
| 0108 `reading_versions_and_preserved_readings` | Reading history table and its trigger; safer claim and finish steps for readings; `complete_topic_reading_job` | Yes: adds one history entry for each existing finished reading. No reading is changed. |
| 0109 `ai_usage_reports_pen_names_document_checks` | Reported usage table and admin report; pen-name columns and rule; document-check records | No |
| 0110 `admin_integration_diagnostics` | Admin connections report; document-check records made explicitly unchangeable | No |
| 0111 `usage_report_per_call_and_writing_records` | Admin usage report counts unreported calls per answer; fingerprint-only writing records; server-only save for a new chapter with its origin | No |
| 0112 `read_only_records_for_members` | Removes change permissions members never needed on usage, reading-history and writing records; signed-out visitors get none | No |
| 0113 `sky_watchlists` | Each member's own choice of sky dates to follow | No |

Order matters: the database changes must be in place before the functions below are deployed (creator-studio and generate-page call database functions added in 0111 and would fail to save without them). The reverse is safe:
the functions released on 22 Dec keep working against the new database (the older finish step is kept and now also
restores an earlier reading; tested in `reading-preservation_test.ts`, "whichever writer calls it").

## 2. Backend functions changed since ef26cebd (deploy after step 1)
| Function | Change | Shared files it needs |
|---|---|---|
| topic-readings | Leaves an earlier finished reading untouched during a rewrite; saves words, chart id and provenance in one step; reports usage | ai-admission, responses |
| ask-sources | Applies the April-only rule when the page asks for it | april-only |
| make-podcast | Always applies the April-only rule; reports usage | april-only, ai-admission, responses |
| workbook-feedback | Always applies the April-only rule; reports usage | april-only, ai-admission, responses |
| creator-studio | Reports usage; a saved chapter records chart, writer revision and model (needs 0111) | ai-admission, responses, chart-snapshot |
| generate-page | Reports usage; keeps a fingerprint-only record of the page handed over (needs 0111) | ai-admission, responses, chart-snapshot |
| therapy-chat, social-counselor | Report usage only | ai-admission, responses |
| ask-sources, observatory-consult, context-extract | Second pass: report the usage sent with a streamed answer | ai-admission, plain-response-stream |
| dream-reading, chart-portrait, photo-character | Second pass: report the usage sent with the answer | ai-admission |
| book-cover, comic-art | Second pass: report the usage sent with a picture (the picture stream is passed through unchanged) | ai-admission |
| edition-correct | Second pass: reports usage | ai-admission |
| lulu-print, lulu-webhook | Second pass: shared printer adapter renews a refused sign-in once and no longer echoes raw error pages. Behaviour with working keys is unchanged | lulu |

Functions that import `_shared/responses.ts` or `_shared/ai-admission.ts` but are not listed did not change behaviour;
redeploying them is harmless but not required.

## 3. Still waiting from before this draft
The earlier credit-control deployment (roadmap C02) for the AI functions not released on 22 Dec:
ask-sources, book-cover, comic-art, context-extract, dream-reading, edition-correct, photo-character, social-counselor,
therapy-chat, workbook-feedback (and speech parts used by make-podcast). Deploying the functions in section 2 covers
ask-sources, social-counselor, therapy-chat and workbook-feedback.

## 4. After deploying, checks that are safe to run
- Each function answers 401 to an invalid sign-in (no AI call, no charge).
- Admin › AI spending shows the report (empty until a real AI answer arrives).
- Admin › Launch shows the connections view.
No paid generation, purchase, email or print is needed for these checks, and none should be run without separate approval.

## 5. What members will notice
- A rewrite no longer hides or relabels the reading they already have; "Earlier versions" appears under a reading once it has more than one.
- Community: an optional pen name.
- Birth wheel, return chart and star map: symbols and names moved apart where they overlapped.
- Ba Zi support figures can change slightly for charts with a 巳 (Snake) branch, because the hidden-stem order was corrected.
