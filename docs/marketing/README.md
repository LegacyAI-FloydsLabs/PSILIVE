# PSI marketing records: Google Search visibility team applied

Opened 2026-12-20 10:45 PM EST (America/Indiana/Indianapolis).

Owner instruction, 2026-12-20: use the new marketing folders in Google Drive, apply the business-agnostic package and the parts of the branded package that apply to PSI, and update PSI's marketing accordingly.

## The two packages (read 2026-12-20 in the owner's Google Drive)

| Package | Drive folder | Version | What it is |
| --- | --- | --- | --- |
| Agnostic | `Google Search Visibility Team / google-search-visibility-team` | 0.5.0 | One orchestrator and eight single-job specialists, with operating rules, a business profile file, a change packet, a change log and dated Google facts |
| Branded | `Legacy Marketing — Google Search Agent Team (branded) / GOOGLE_SEARCH v0.3.3` | 0.3.3 | The same team for the six Legacy Marketing brands, plus the brand lanes, the PSI/IDC fence, the firewall between brands and each brand's tracked searches |

Both packages say of themselves that they are instructions only and had not been run against live data. This folder is the first run for PSI.

## What was applied to PSI, and where it is

| Package part | Applied as | State |
| --- | --- | --- |
| Agnostic `shared/BUSINESS-PROFILE.md` and the setup specialist | `BUSINESS-PROFILE.md`, filled from the live site and the signed-in Google Business Profile, with a probed connection table | Draft complete |
| Agnostic `shared/OPERATING-RULES.md` | Followed in every file here: nothing live without the owner's approval of the exact change, every number with source and dates, PROBED / INFERRED / UNKNOWN labels | In force |
| Data puller, "one real result" | Sections 1 and 2 of the audit: 28 days of Analytics sessions and six months of profile performance | Draft complete |
| Health audit (full audit mode) | `search-health-audit-2026-12-20.md`: scorecard and 12 ranked findings | Draft complete |
| Content and pages, profile and reviews (fixes for findings 1 to 3 and the next ones that are ready) | `change-packets-2026-12-20.md`: seven packets, each with exact before and after; `change-packets-2026-12-21.md`: P-8, site titles and descriptions outside P-6 (PR #42) | P-1, P-2 and P-5 applied 2026-12-20, P-8 released 2026-12-21 (see `CHANGE-LOG.md`); P-3 published 2026-12-23; P-4 approved and scheduled for 2026-12-28; P-6 and P-7 drafted, waiting for approval |
| Profile and reviews, review requests mode | `review-request-wording-2026-12-20.md` | Draft complete |
| Listings | `listings-consistency-2026-12-20.md` | Draft complete |
| Agnostic `shared/CHANGE-LOG.md` and the "Did it work" request | `CHANGE-LOG.md`, seeded with the five changes already live, each with a measure and a look-again date | Running |
| Branded brand lanes, PSI/IDC fence and firewall | Recorded in `BUSINESS-PROFILE.md`; findings 5 and 9 come from them | In force |
| Branded tracked searches for PSI | Recorded in `BUSINESS-PROFILE.md`; finding 4 comes from them | In force |

## What was not applied, and why

| Package part | Reason |
| --- | --- |
| Orchestrator and specialist system prompts, skill installation | They configure an agent harness (FloydBot or the fleet skill loader). Nothing in this repository runs them. The Drive copies stay the source |
| `briefs/DATA-TOOL-BUILD-BRIEF.md` | A build brief for a fleet data tool, not PSI marketing. Until it exists, numbers here come from the Analytics connection and the signed-in profile |
| Weekly review, post performance, campaign impact, AI answers | They need Search Console. It became readable for PSI on 2026-12-23 (see the connection table); none of these has been run yet. The change log gives the weekly review its first dates |
| Reporting (portfolio report, plan pacing, return on visibility, dashboards) | Portfolio-level and dependent on Search Console and a lead record |
| The other five brands | One business per request; nothing here was taken from or written for IDC, Simple Man Plumbing, R&R, LEGACY AI or Floyd's Labs |

## How a change in these files goes live

Site changes: a branch and pull request to `main`, the Vercel Preview, `scripts/seo-snapshot.mjs compare`, `scripts/verify-preview.mjs`, then the owner's merge (`AGENTS.md`). Profile and listing changes: the owner approves the exact packet, it is applied one field at a time through the signed-in browser, read back, and logged in `CHANGE-LOG.md`.
