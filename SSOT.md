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
| `main` is `9274f88` (PR #47, documents only: the PR #46 release record, version `1.1.1`). Before it: `af9bc86` (PR #48, documents only: the PR #42 release record), `5960a32` (PR #42: Google Search pack, packet P-8: titles, descriptions, `llms.txt` Realtors line, buyer-guide cost figures). Before it: `f39296d` (PR #46: three inspection video pages with video structured data, site version `1.1.0`, `/api/version`), `2f80f18` (PR #45, documents only: the PR #44 release record and website images for profile posts P-3 and P-4), `b1eb467` (PR #44: 24/7 availability on the contact page, the closing call-to-action and the business schema; hours and photo records), `e8ad146` (PR #43, documents only: P-1 and P-2 applied records), `4e08e08` (PR #41, documents only: `docs/marketing/`), `78b870c` (PR #40, Bing records), `70028db` (PR #39, Next.js 16.5.2), `54964b2` (PR #38), `8203244` (PR #37), `4ce731a` (PR #36), `90578c6` (PR #35), `4825716` (PR #34), `9be8dd2` (PR #33) | `git fetch origin main`; `gh api` on PR #46 (merged by the owner 2026-12-21 12:39 AM EST) and PR #42 (12:44 AM EST) | 2026-12-23 |
| Vercel project `precision_sewer_inspection_website` (`prj_HvUzcLi3bDmonZy06CxMPpXBqycB`), team `legacy-floydslabs`, Node 24.x, serves the site | Vercel project lookup | 2026-12-16 |
| Live production deployment: `dpl_428xR2dDbgcsGxUUHjvZwG7anDyQ`, built from `9274f88` (PR #47, documents only), READY. It is the rollback target for release 1.2.0. Before it: `dpl_6YUgxdPZjKDzBbdVduHDv45oBAxn`, built from `af9bc86` (PR #48, documents only), then `dpl_3Gdofo7YiHQKL1iRQjdZtaH5jpr2` (`5960a32`, PR #42, read back 2026-12-21 12:50 AM EST), then `dpl_6LRQEzbZ82fry5dTS6qPgz7PUboz` (`f39296d`, PR #46, the video pages; this is the state without the P-8 titles), then `dpl_9dGBmuynPyXeF59j8FnEd8sitLgg` (`2f80f18`, PR #45, documents only), then `dpl_Hriy8f4LqYem653tyZFDTe551ATn` (`b1eb467`, PR #44, the first build with the 24/7 availability line), then `dpl_5evC4UW2peLLx5uL2a8iMrLaZiKv` (`e8ad146`, PR #43, documents only), then `dpl_6VH54w5M92REReKTX9jzZCwF1g2u` (`4e08e08`, PR #41, documents only), then `dpl_E1gw5iQz9p6RVZcBTmiwJTjF9NFb` (`78b870c`, PR #40), then `dpl_7GSNG1uCsSWrsB3emf2tm466TnSo` (`70028db`, the first build with the Bing ownership tag), then `dpl_F5MxwHsgpfRdfd3MtMJxArymovtk` (same commit, no Bing tag) | Vercel deployment list, target production: newest READY deployments and their commits. `dpl_6VH54w5M` passed `seo-snapshot.mjs compare` against `docs/seo/baseline-2026-12-17.json` with 0 regressions | 2026-12-23 |
| Domains: `precisionsewerinspections.com` (canonical). `www.` and the singular `precisionsewerinspection.com` redirect to it with a 308 in Vercel's domain settings. `nextjsspace-peach.vercel.app` and the two `precisionsewerinspectionwebsite-…-legacy-floydslabs.vercel.app` production aliases are redirected with a 308 by `proxy.ts` (API routes excluded) | Vercel project domain list; Vercel fetch of `nextjsspace-peach.vercel.app/services` returned 308 to the canonical URL | 2026-12-17 |
| `CaptainPhantasy/PSILIVE` is a different, archived repository (older Next.js 14 content). It is not deployed. Its branch `legacyai/eager-cerf-pwiews` holds the original `docs/seo-2026-12/` release kit | Owner statement; read-only clone at `797abf3` | 2026-12-16 |

## Rules that follow from that

- `main` deploys to production. Work on a branch, open a pull request to `main`, verify the Vercel Preview, and wait for owner approval before merging. See `AGENTS.md`.
- `scripts/verify-preview.mjs <PR-number>` checks this repository. Always pass the pull request number.
- Before any release that touches public pages, run `node scripts/seo-snapshot.mjs compare docs/seo/baseline-2026-12-21.json <capture>`; it must print PASS, or flag only the pages the release intends to change. After a release that changes existing page text, re-capture the baseline from production.

## Stack (from `package.json` and `.nvmrc`, 2026-12-21)

Next.js 16.5.2 (App Router, webpack build), React 19, Prisma 7 with PostgreSQL, Tailwind 4, nodemailer over SMTP, Stripe, Node 24.22.1. Local test environment: `docs/TEST_ENVIRONMENT.md`.

## Configuration (names only; values live in Vercel)

| Variable | Effect when set | When unset |
| --- | --- | --- |
| `SECOND_OPINION_NOTIFY_EMAIL` | Each second-opinion request (`source` `video-review` in `app/api/contact/route.ts`) sends one extra staff message to each address in this value (one address, or several separated by commas). Each address gets its own message; the customer is never a recipient and never sees them. Reply on a staff copy goes to the customer | Request succeeds; regular admin and customer messages still go out; server log records that the copy was skipped |
| `BOOKING_NOTIFY_EMAIL` | Release 1.2.0: each address here (one, or several separated by commas) gets its own copy of the paid-booking email, besides the two company mailboxes | Only the company mailboxes get it |
| `GOOGLE_SITE_VERIFICATION` | Renders the Search Console ownership tag | No tag |
| `BING_SITE_VERIFICATION` | Renders the Bing Webmaster Tools ownership tag | No tag |

State in Vercel (key names listed through the Vercel project): `SECOND_OPINION_NOTIFY_EMAIL` set on 2026-12-17 (Production, two staff addresses, value not stored here); `BING_SITE_VERIFICATION` set on 2026-12-20 (Production) with the code Bing Webmaster Tools issued; `GOOGLE_SITE_VERIFICATION` not set, so no Google tag renders. `BOOKING_NOTIFY_EMAIL` does not exist yet (2026-12-23); it is set when the owner approves release 1.2.0.

No email address for the staff copy is stored in source. Regular admin recipients are the `ADMIN_EMAILS` list in `lib/notifications.ts` (pre-existing).

## Paid bookings (release 1.2.0, PR #49, not live)

`docs/PAID_BOOKING_EMAIL.md` holds the behaviour, the table of booking questions, the evidence and what is not verified.

| Fact | How it was checked | When |
| --- | --- | --- |
| Stripe sends `checkout.session.completed` and `payment_intent.succeeded` for each paid booking to `/api/stripe/webhook`, in the same second; both were delivered for recent payments | Stripe webhook endpoint and event list, read only | 2026-12-23 |
| About half of the last 40 completed checkouts were Stripe payment links, which never show the booking page | Stripe checkout session list, read only | 2026-12-23 |
| In the live version (1.1.1) the calendar entry is made only when the client's browser reaches the thank-you page | Code review of `9274f88` | 2026-12-23 |
| Vercel Previews carry a Google service account, a Stripe key of unknown mode and a database address. Do not run bookings on a Preview | Vercel setting names and targets; no value was read | 2026-12-23 |

## Inspection videos (released in PR #46, 2026-12-21)

| Fact | How it was checked | When |
| --- | --- | --- |
| Three silent 15-second clips in `public/videos/` (`root-intrusion-sewer-camera`, `roots-growing-into-sewer-line`, `sewer-line-before-after-hydro-jetting`), each with a poster image. Source: Google Drive `PSI/Inspection Issues/Root Intrusions/Finished Marketing Videos` (made 2026-11-16). Container metadata removed; files unchanged otherwise | `ffprobe`; frames of the camera footage at four per second and at every scene change were looked at: the only overlay is the camera tilt reading and an icon; no address, name, date or job number | 2026-12-21 |
| Owner instruction 2026-12-21: use any clips that are not from commercial jobs and show no client data. These clips were made 2026-11-16; every commercial job video in Drive is dated 2026-12-10 or later. INFERRED, not proven, that the source job was residential | Drive file dates | 2026-12-21 |
| Watch pages `/videos/<slug>` (one video each, `VideoObject` structured data, written description because the clips are silent), index `/videos`, home page section after "What we find", sitemap entries with video details | Live site read back: `/videos` and the three watch pages return 200 with their own canonical URLs; the jetting page carries `WebPage`, `BreadcrumbList` and `VideoObject` (name, thumbnail, upload date, `PT15S`, content URL, creator); `sitemap.xml` lists `/videos` and the three watch pages | 2026-12-21 |
| Site version `1.1.0` in `package.json`; `GET /api/version` returns the version and short commit. Before PR #46 the site had no version number. Bump the version on every change | Live `GET /api/version` | 2026-12-21 |

## Search-visibility release

Requirements, ledger, evidence and handoff: `docs/seo/`. Baseline: `docs/seo/baseline-2026-12-21.json` (37 pages from the live sitemap, robots.txt, llms.txt, sitemap), captured from production after PR #42 (which followed PR #46). It replaces `baseline-2026-12-17.json`; that file is in git history.

| Release | What went live | When |
| --- | --- | --- |
| PR #33 | 16 structured-data additions, ownership-tag support, IndexNow key, second-opinion staff copy | 2026-12-16 |
| PR #35 | Breadcrumbs on seven page types, `noindex` on admin, technician and booking-success pages, duplicate-host redirect, real share-image size, 12 images recompressed, two unused AI-generated portraits removed from `public/` | 2026-12-16 |
| PR #36 | Owner-supplied hero photo of Ryan (`public/images/tech_hero.jpg`) and a two-person "Meet the Team" section on `/about` (`components/team-section.tsx`) | 2026-12-17 |
| PR #42 (`5960a32`) | Google Search pack: titles and descriptions shortened, `/pricing` and the home-buying guide aimed at two tracked searches, Realtors line in `llms.txt`, link from `/realtors` to the buyer guide. Packet P-8 in `docs/marketing/change-packets-2026-12-21.md`. Merged by the owner ahead of the 2027-01-13 hold date | Released 2026-12-21 |

## Owner decisions on people and partners (2026-12-16 and 2026-12-17)

- Images of people must show the correct name "Precision Sewer Inspections". The two earlier portraits were removed because the people were not real staff and the shirts lacked the final S; originals are in `_quarantine/2026-12-16-image-originals/` and must not be restored.
- The team images in PR #36 were supplied by the owner, whose note describes them as AI-assisted likenesses of the named people. The owner merged them.
- No single plumbing partner is named or pictured on the site, and no reciprocal links to individual partner sites are added: PSI has more than one plumbing partner and does not show favoritism.
- Ryan's title on `/about` is "Lead Inspector" in both the existing section and the team card.

## Marketing records

`docs/marketing/` holds the application of the owner's two Google Search visibility packages (Google Drive, read 2026-12-20) to PSI: the business profile, a search health audit with twelve ranked findings, seven change packets, review request wording, listing consistency and a running change log. Start at `docs/marketing/README.md`. Rule carried from the packages: nothing reaches the Google Business Profile, a listing or a page without the owner's approval of the exact before and after. On 2026-12-20 the owner approved packets P-1 (profile description) and P-2 (profile website link) and both were applied; `docs/marketing/CHANGE-LOG.md` has the rows. On 2026-12-23 the owner approved the two profile posts: P-3 is live, and P-4 is held by Google for 2026-12-28 9:00 AM Eastern. P-6 and P-7 are not approved. Posts are now published with the owner's own Google access tool (`google-auth` and its `gbp-post` command, on the owner's server, outside this repository), not the analytics connector. The same tool reads Search Console and the Business Profile for PSI; `docs/marketing/BUSINESS-PROFILE.md` has the connection table.

## Known issues (not addressed here)

- In this cloud container (Node 22) `next build` ran out of memory in its type-check step at the default heap size; it passed with `NODE_OPTIONS=--max-old-space-size=8192`. Vercel builds on Node 24.
- `npm audit` after PR #39 (2026-12-17): 0 critical, 3 high (prisma, `@prisma/config`, `effect`); the only offered fix is a breaking downgrade.
- The Codex security review on PR #33 never reported a result before the merge. On PRs #35 and #36 it showed "completed" with no findings value, and neither review covered the last commit of its pull request.
- `scripts/verify-preview.mjs` still defaults to pull request 13 when no number is given.
- `docs/psi-idc-vercel-preview-2026-10-19.md` is a dated record and keeps the repository names of its day.

## Changelog (US Eastern, Indianapolis)

- 2026-12-23 2:10 PM EST: Documents only. Owner approved profile posts P-3 and P-4 ("I approve P3 and P4. Post them."). P-3 was published at 12:09 PM EST and Google reports it live. P-4 is held by Google for 2026-12-28 9:00 AM Eastern, scheduled with the new `gbp-post` command in the owner's `google-auth` tool; the copy in the analytics connector was cancelled so one copy exists. On the owner's instruction five Google Business Profile services were switched on for that tool. Corrected in place: Search Console and Business Profile API access were recorded as missing and both answer for PSI (Search Console: 30 clicks, 6,270 impressions, average position 31.4 for 2026-11-23 to 2026-12-20). Records: `docs/marketing/` (packets, change log, connection table, audit F-7), `docs/seo/EVIDENCE.md`, `docs/seo/HANDOFF.md`. No site code changed. The `main`, deployment and paid-bookings rows above were not touched by this entry; they belong to the release record for PR #49.
- 2026-12-23 1:07 PM EST: Version `1.2.0` on branch `claude/psi-complete-booking-email` (owner instruction: one email with the total booking information, payment confirmation and calendar confirmation for both owners; the company mailboxes get the same one; agent questions stay optional). The webhook now records the payment, adds the calendar entry and sends the email itself, and asks Stripe to call again when anything is unfinished. ZIP became required, the server checks phone and ZIP, and every answer, the terms tick and the newsletter tick are stored with the payment. Faults corrected on the way: an answer cut through the middle of an emoji, or a long cleanout answer, stopped the client from paying; a client name containing an address could redirect their receipt; calendar errors wrote access instructions to the server log. Added `test:booking` (28 situations) and `test:browser`. Two review findings on PR #49 fixed with tests: a moved appointment's new time is used even if the calendar cannot be read back, and answers saved before payment are used even if the payment record cannot be written. One test email reached the owner's Gmail at 1:00 PM. Corrected the `main` and live-deployment rows. Not released.
- 2026-12-21 1:30 AM EST: PR #46 released (owner merge 12:39 AM, production `dpl_6LRQEzbZ82fry5dTS6qPgz7PUboz`); live site read back (version endpoint `1.1.0` / `f39296d`, `/videos`, the three watch pages, `VideoObject` data, sitemap). Recorded `main` at `af9bc86` (PR #48) and its production build `dpl_6YUgxdPZjKDzBbdVduHDv45oBAxn`. Corrected the stack row (Next.js 16.5.2 since PR #39) and the inspection-video rows in place. Compared the old baseline with production after PR #46: the only differences were the PR #44 opening hours (structured data on every page and the `/contact` availability line) and the PR #46 additions (home page video section and links, sitemap); nothing removed. Re-captured the baseline from production after PR #42 as `baseline-2026-12-21.json` at 12:52 AM EST (captured on the Mac mini, which can reach the live site). Version bumped to `1.1.1` for this record change.
- 2026-12-21 12:55 AM EST: PR #42 (packet P-8) released by owner merge at 12:44 AM EST, ahead of its 2027-01-13 hold date: `main` `5960a32`, production `dpl_3Gdofo7YiHQKL1iRQjdZtaH5jpr2` READY. Live read-back: all 37 sitemap pages return 200 with one H1 each, the fifteen P-8 titles are live, home and city titles unchanged, `llms.txt` has the Realtors line, the buyer guide links its cost source. PR #46's build `dpl_6LRQEzbZ` reached READY and is the first rollback target. Records that said "held" corrected in place; the 2027-01-13 look-again rows now note that titles changed on 2026-12-21. Packet P-6 (home and city titles) stays held.
- 2026-12-21 12:45 AM EST: Merged PR #46 (inspection video pages, site version 1.1.0) into the Google Search pack branch. Recorded `main` at `f39296d`; its production build `dpl_6LRQEzbZ82fry5dTS6qPgz7PUboz` was BUILDING at 12:40 AM EST, so `dpl_9dGBmuyn` stays the live row until it is READY. Kept the PR #44 release line at 11:50 PM EST (main again carried it as 12:05 AM, a time that had not yet come when PR #45 recorded it at 11:52 PM).
- 2026-12-21 12:28 AM EST: Added the inspection videos on branch `claude/psi-inspection-videos` (PR #46) (owner instruction: add video to make the site stronger than Sewer Scope's in Google and Bing; clips chosen by the assistant under the owner's rule of no commercial jobs and no client data). Added the site version `1.1.0` and `/api/version`. Not released.
- 2026-12-20 11:55 PM EST: Merged PR #45 (the PR #44 release record; website images for P-3 and P-4) into the Google Search pack branch. Recorded `main` at `2f80f18` and live deployment `dpl_9dGBmuynPyXeF59j8FnEd8sitLgg` (the PR #45 build), with `dpl_Hriy8f4L` as the first rollback target. Put this evening's log lines back in newest-first order and corrected the PR #44 release line from 12:05 AM to 11:50 PM EST: its deployment was created at 11:42 PM and the PR #45 commit that records it is dated 11:52 PM.
- 2026-12-20 11:50 PM EST: PR #44 released (owner merge): `main` `b1eb467`, production `dpl_Hriy8f4LqYem653tyZFDTe551ATn`; live site read back with the new availability line. Owner instruction: images for the profile posts come from the website or the Google Business Profile, not Drive job photos; packets P-3 and P-4 corrected in place.
- 2026-12-20 11:45 PM EST: Merged PR #44 (24/7 availability) into the Google Search pack branch. Its contact-page change (the availability line) and P-8's contact description change merged without overlap. P-8 stays held until 2027-01-13.
- 2026-12-20 11:35 PM EST: Owner stated the hours (24/7 by phone and online booking; scheduled slots unchanged; other times arranged by phone). Site availability line and business structured data changed on a branch for a pull request; packet P-5 and the listings record updated. Corrected the `main` and live-deployment rows to `e8ad146` and `dpl_5evC4UW2peLLx5uL2a8iMrLaZiKv` (the PR #43 merge built a new production deployment).
- 2026-12-20 11:35 PM EST: Merged PR #43 (P-1 and P-2 applied) into the Google Search pack branch. Recorded `main` at `e8ad146` and live deployment `dpl_5evC4UW2peLLx5uL2a8iMrLaZiKv` (the PR #43 build, documents only). P-8 stays held until 2027-01-13.
- 2026-12-20 11:20 PM EST: Merged PR #41 into the Google Search pack branch. Recorded `main` at `4e08e08` and live deployment `dpl_6VH54w5M92REReKTX9jzZCwF1g2u` (the PR #41 merge built it), and added the branch to the release table; its title and description changes are packet P-8 in `docs/marketing/change-packets-2026-12-21.md`, held until 2027-01-13 like P-6.
- 2026-12-20 11:15 PM EST: The owner merged PR #41 (`main` at `4e08e08`) and approved packets P-1 and P-2. Both were applied on the Google Business Profile through the owner's signed-in browser: Google accepted both (read back on a fresh load at 11:16 PM EST). Live deployment row corrected to the PR #41 build. Corrected the Search Console instruction to a URL-prefix property (Codex review finding on PR #41).
- 2026-12-20 10:50 PM EST: Added `docs/marketing/` (owner instruction: apply the Google Drive marketing packages to PSI). Corrected the `main` and live-deployment rows to `78b870c` and `dpl_E1gw5iQz9p6RVZcBTmiwJTjF9NFb` (the PR #40 merge built a new production deployment). Recorded the labelled live test of the second-opinion email (2026-12-20 9:30 PM EST, HTTP 200, staff copy and customer confirmation seen in the owner's inbox). Corrected the hours advice in `docs/seo/LEDGER.md` section 5 in place. Removed two known-issue lines that PR #39 resolved.
- 2026-12-20 9:25 PM EST: Bing set-up completed through the owner's signed-in browser. Bing Webmaster Tools: `https://precisionsewerinspections.com/` added and verified by the `msvalidate.01` tag (`BING_SITE_VERIFICATION` set in Vercel, production redeployed as `dpl_7GSNG1uCsSWrsB3emf2tm466TnSo`), `sitemap.xml` submitted. Bing Places: listing imported from the Google Business Profile, Bing reports verification done and publishing in 7 to 12 days. Recorded `main` at `70028db` and the releases of PR #38 and PR #39.
- 2026-12-17 9:25 AM EST: `SECOND_OPINION_NOTIFY_EMAIL` now accepts several comma-separated addresses, one private message each, with Reply-To set to the customer (owner instruction: copies to two staff Gmail addresses that the customer does not see unless staff reply from them). IndexNow submission sent: 33 URLs, response 202.
- 2026-12-17 8:45 AM EST: Recorded the releases of PR #35 and PR #36: `main` at `4ce731a`, production deployment `dpl_F1XZi65CT1ghahVUeVfjBKSg2sq2`, new rollback target, corrected domain row (duplicate hosts now redirect), release table, owner decisions on people and partners, baseline replaced by `baseline-2026-12-17.json`.
- 2026-12-16 3:05 PM EST: Recorded the release of PR #33: `main` at `9be8dd2`, production deployment `dpl_JCoTh3U7zXYKrFu4Jgkx7Zj7tCck`, new rollback target, the three variables unset in Vercel, audit findings and the unreported Codex security review.
- 2026-12-16 1:40 PM EST: File created. Repository recorded as production; old repository name replaced in `scripts/verify-preview.mjs` and stated in `AGENTS.md`; `SECOND_OPINION_NOTIFY_EMAIL` added; search-visibility documents copied to `docs/seo/`.
