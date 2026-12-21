# SSOT: Precision Sewer Inspections website

Single source of truth for this repository. Every fact carries how and when it was checked.

## At the start of every session

1. Read this file, then `AGENTS.md`.
2. Verify each fact below against the code and the live systems (code review, `git log`, `gh api`, Vercel). Do not trust a row because it is written here.
3. Correct what has changed in place and delete what is no longer true. Do not keep stale rows.
4. Add one changelog line per edit with date and time in US Eastern, Indianapolis (America/Indiana/Indianapolis, daylight saving observed).

## This repository is production

| Fact | How it was checked | When |
| --- | --- | --- |
| `LegacyAI-FloydsLabs/PSILIVE` is the production repository for precisionsewerinspections.com. It was transferred from `CaptainPhantasy/precision-sewer-inspection` | Owner statement; `gh api repos/LegacyAI-FloydsLabs/PSILIVE` returned that full name, default branch `main`, not archived | 2026-12-16 |
| `main` is `78b870c` (PR #40, records only). Before it: `70028db` (PR #39, Next.js 16.5.2), `54964b2` (PR #38), `8203244` (PR #37), `4ce731a` (PR #36), `90578c6` (PR #35), `4825716` (PR #34), `9be8dd2` (PR #33) | `git fetch origin main`; Vercel deployment metadata | 2026-12-21 |
| Vercel project `precision_sewer_inspection_website` (`prj_HvUzcLi3bDmonZy06CxMPpXBqycB`), team `legacy-floydslabs`, Node 24.x, serves the site | Vercel project lookup | 2026-12-16 |
| Live production deployment: `dpl_E1gw5iQz9p6RVZcBTmiwJTjF9NFb`, built from `78b870c` (PR #40). Rollback target before it: `dpl_7GSNG1uCsSWrsB3emf2tm466TnSo` (`70028db` redeployed so the Bing ownership tag renders), then `dpl_F5MxwHsgpfRdfd3MtMJxArymovtk` (same commit, no Bing tag), then `dpl_448dAGKXkT52MzdMvPDYJ1pdjzsi` (`8203244`) | Vercel deployment lookup: READY, target production, Git source `main` `78b870c`, aliases include the three domains; live HTML carries `data-dpl-id` of that deployment; `seo-snapshot.mjs compare` against `docs/seo/baseline-2026-12-17.json` PASS, 0 regressions (a first capture saw `/areas` cities in fallback order once; three later reads and a second capture matched the baseline) | 2026-12-21 |
| Domains: `precisionsewerinspections.com` (canonical). `www.` and the singular `precisionsewerinspection.com` redirect to it with a 308 in Vercel's domain settings. `nextjsspace-peach.vercel.app` and the two `precisionsewerinspectionwebsite-…-legacy-floydslabs.vercel.app` production aliases are redirected with a 308 by `proxy.ts` (API routes excluded) | Vercel project domain list; Vercel fetch of `nextjsspace-peach.vercel.app/services` returned 308 to the canonical URL | 2026-12-17 |
| `CaptainPhantasy/PSILIVE` is a different, archived repository (older Next.js 14 content). It is not deployed. Its branch `legacyai/eager-cerf-pwiews` holds the original `docs/seo-2026-12/` release kit | Owner statement; read-only clone at `797abf3` | 2026-12-16 |

## Rules that follow from that

- `main` deploys to production. Work on a branch, open a pull request to `main`, verify the Vercel Preview, and wait for owner approval before merging. See `AGENTS.md`.
- `scripts/verify-preview.mjs <PR-number>` checks this repository. Always pass the pull request number.
- Before any release that touches public pages, run `node scripts/seo-snapshot.mjs compare docs/seo/baseline-2026-12-17.json <capture>`; it must print PASS, or flag only the pages the release intends to change. After a release that changes existing page text, re-capture the baseline from production.

## Stack (from `package.json` and `.nvmrc`, 2026-12-16)

Next.js 16.4.3 (App Router, webpack build), React 19, Prisma 7 with PostgreSQL, Tailwind 4, nodemailer over SMTP, Stripe, Node 24.22.1. Local test environment: `docs/TEST_ENVIRONMENT.md`.

## Configuration added on 2026-12-16 (names only; values live in Vercel)

| Variable | Effect when set | When unset |
| --- | --- | --- |
| `SECOND_OPINION_NOTIFY_EMAIL` | Each second-opinion request (`source` `video-review` in `app/api/contact/route.ts`) sends one extra staff message to each address in this value (one address, or several separated by commas). Each address gets its own message; the customer is never a recipient and never sees them. Reply on a staff copy goes to the customer | Request succeeds; regular admin and customer messages still go out; server log records that the copy was skipped |
| `GOOGLE_SITE_VERIFICATION` | Renders the Search Console ownership tag | No tag |
| `BING_SITE_VERIFICATION` | Renders the Bing Webmaster Tools ownership tag | No tag |

State in Vercel (key names listed through the Vercel project): `SECOND_OPINION_NOTIFY_EMAIL` set on 2026-12-17 (Production, two staff addresses, value not stored here); `BING_SITE_VERIFICATION` set on 2026-12-20 (Production) with the code Bing Webmaster Tools issued; `GOOGLE_SITE_VERIFICATION` not set, so no Google tag renders.

No email address for the staff copy is stored in source. Regular admin recipients are the `ADMIN_EMAILS` list in `lib/notifications.ts` (pre-existing).

## Search-visibility release

Requirements, ledger, evidence and handoff: `docs/seo/`. Baseline: `docs/seo/baseline-2026-12-17.json` (33 pages, robots.txt, llms.txt, sitemap), captured from production after PR #36.

| Release | What went live | When |
| --- | --- | --- |
| PR #33 | 16 structured-data additions, ownership-tag support, IndexNow key, second-opinion staff copy | 2026-12-16 |
| PR #35 | Breadcrumbs on seven page types, `noindex` on admin, technician and booking-success pages, duplicate-host redirect, real share-image size, 12 images recompressed, two unused AI-generated portraits removed from `public/` | 2026-12-16 |
| PR #36 | Owner-supplied hero photo of Ryan (`public/images/tech_hero.jpg`) and a two-person "Meet the Team" section on `/about` (`components/team-section.tsx`) | 2026-12-17 |
| Branch `claude/search-pack-2026-12-21` (draft PR, not released) | Google Search pack: titles and descriptions shortened, `/pricing` and the home-buying guide aimed at two tracked searches, Realtors line in `llms.txt`, link from `/realtors` to the buyer guide. Record, owner questions and look-again date: `docs/seo/LEDGER.md` section 8 | Prepared 2026-12-21 |

## Owner decisions on people and partners (2026-12-16 and 2026-12-17)

- Images of people must show the correct name "Precision Sewer Inspections". The two earlier portraits were removed because the people were not real staff and the shirts lacked the final S; originals are in `_quarantine/2026-12-16-image-originals/` and must not be restored.
- The team images in PR #36 were supplied by the owner, whose note describes them as AI-assisted likenesses of the named people. The owner merged them.
- No single plumbing partner is named or pictured on the site, and no reciprocal links to individual partner sites are added: PSI has more than one plumbing partner and does not show favoritism.
- Ryan's title on `/about` is "Lead Inspector" in both the existing section and the team card.

## Known issues (not addressed here)

- Next.js 16.4.3 prints a known-security-vulnerability notice and recommends an upgrade (seen in `next build` and `next dev` on 2026-12-16). It needs its own reviewed dependency release.
- In this cloud container (Node 22) `next build` ran out of memory in its type-check step at the default heap size; it passed with `NODE_OPTIONS=--max-old-space-size=8192`. Vercel builds on Node 24.
- `npm audit` on 2026-12-16 reported 22 findings (1 critical, 4 high, 16 moderate, 1 low). The seven Next.js ones are moderate and fixed in 16.5.2; the critical and high ones are in other packages and have not been triaged.
- The Codex security review on PR #33 never reported a result before the merge. On PRs #35 and #36 it showed "completed" with no findings value, and neither review covered the last commit of its pull request.
- `scripts/verify-preview.mjs` still defaults to pull request 13 when no number is given.
- `docs/psi-idc-vercel-preview-2026-10-19.md` is a dated record and keeps the repository names of its day.

## Changelog (US Eastern, Indianapolis)

- 2026-12-20 10:55 PM EST: Recorded `main` at `78b870c` (PR #40) and live deployment `dpl_E1gw5iQz9p6RVZcBTmiwJTjF9NFb`; added the Google Search pack branch to the release table (LEDGER section 8).
- 2026-12-20 9:25 PM EST: Bing set-up completed through the owner's signed-in browser. Bing Webmaster Tools: `https://precisionsewerinspections.com/` added and verified by the `msvalidate.01` tag (`BING_SITE_VERIFICATION` set in Vercel, production redeployed as `dpl_7GSNG1uCsSWrsB3emf2tm466TnSo`), `sitemap.xml` submitted. Bing Places: listing imported from the Google Business Profile, Bing reports verification done and publishing in 7 to 12 days. Recorded `main` at `70028db` and the releases of PR #38 and PR #39.
- 2026-12-17 9:25 AM EST: `SECOND_OPINION_NOTIFY_EMAIL` now accepts several comma-separated addresses, one private message each, with Reply-To set to the customer (owner instruction: copies to two staff Gmail addresses that the customer does not see unless staff reply from them). IndexNow submission sent: 33 URLs, response 202.
- 2026-12-17 8:45 AM EST: Recorded the releases of PR #35 and PR #36: `main` at `4ce731a`, production deployment `dpl_F1XZi65CT1ghahVUeVfjBKSg2sq2`, new rollback target, corrected domain row (duplicate hosts now redirect), release table, owner decisions on people and partners, baseline replaced by `baseline-2026-12-17.json`.
- 2026-12-16 3:05 PM EST: Recorded the release of PR #33: `main` at `9be8dd2`, production deployment `dpl_JCoTh3U7zXYKrFu4Jgkx7Zj7tCck`, new rollback target, the three variables unset in Vercel, audit findings and the unreported Codex security review.
- 2026-12-16 1:40 PM EST: File created. Repository recorded as production; old repository name replaced in `scripts/verify-preview.mjs` and stated in `AGENTS.md`; `SECOND_OPINION_NOTIFY_EMAIL` added; search-visibility documents copied to `docs/seo/`.
