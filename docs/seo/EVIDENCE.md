# Evidence

Host `vm` (cloud container, probed with `hostname`), date 2026-12-16, all rows. Rows after the first R9 row were added on the release branch of `LegacyAI-FloydsLabs/PSILIVE`.

R1 | `node scripts/seo-snapshot.mjs capture https://precisionsewerinspections.com baseline-2026-12-16.json` | "Saved 33 pages and 3 files"; all 33 status 200 (superseded on 2026-12-17 by `baseline-2026-12-17.json`) | PASS
R1 | Vercel deployment list for `precision_sewer_inspection_website` | production = `dpl_AAwMFmmXARcTxLtmC6s2o7meha6z`, repo `precision-sewer-inspection`, sha `06a2a7c` | PASS
R2 | `seo-snapshot.mjs bots https://precisionsewerinspections.com` | 15 of 15 "ok": GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, bingbot | PASS
R2 | Second live capture compared with the first | "Regressions (0)", "Additions (0)" | PASS
R3 | `npm run build` on untouched `06a2a7c` | exit 0 | PASS
R3 | `npm run build` on changed tree | exit 0 on second run; first run stopped on Next.js security notice | PASS
R3 | `npx eslint` on 12 changed files | exit 0 | PASS
R3 | `seo-snapshot.mjs compare local-base.json local-cand.json` | "Pages compared: 33", "Additions (16)", "Regressions (0)" | PASS (local)
R3 | Changed build vs live (container, no database) | 19 pages identical; 13 city pages and /areas differed for lack of a database; settled by the Preview and production rows below | PASS
R3 | `node scripts/check-secrets.mjs --staged origin/main` | "PASS: 15 changed file snapshot(s) scanned", tree `b069b7e692e2536a7d38bd6e49c415b8385d2065` | PASS
R4 | Local server with both env vars set | `google-site-verification` and `msvalidate.01` tags render; unset, 0 tags | PASS (local)
R4 | Production release | PR #33 merged by `CaptainPhantasy` 2026-12-16 2:40 PM as `9be8dd25eccb1ea758ef31dadd1b197285cb2d0c`; deployment `dpl_JCoTh3U7zXYKrFu4Jgkx7Zj7tCck` READY, production, Git source `LegacyAI-FloydsLabs/PSILIVE` `main` | PASS
R5 | Bing Places (2026-12-20, owner's signed-in browser) | listing "Precision Sewer Inspections" imported from the Google Business Profile; Bing page states "Your verification is done, and now we're publishing your listing", status Pending publish, ETA 7 to 12 days | OPEN until published
R6 | Reddit | no PSI mention found; needs owner account | OPEN
R7 | Listing research | 5 listings found, 4 with conflicts (LEDGER section 5) | OPEN
R8 | This file and LEDGER.md | present | PASS
R9 | LEDGER section 6 | 8 items | PASS
R3 | `git am production-06a2a7c-search-visibility.patch` on `06a2a7c` in this repository; `git rev-parse HEAD^{tree}` | `b069b7e692e2536a7d38bd6e49c415b8385d2065`, the tree the patch was prepared from | PASS
R3 | `npx eslint` on the 5 code files changed after the patch; `npm run typecheck` | both exit 0 | PASS
R3 | `next build --webpack` with the isolated test configuration | compiled, TypeScript finished, 38 of 38 pages generated, exit 0. Needed `NODE_OPTIONS=--max-old-space-size=8192` (type check ran out of memory at the default heap) and a second run (first run stopped on the Next.js security notice) | PASS
R3 | `seo-snapshot.mjs compare` baseline vs Preview `dpl_8odnDWf5rU1HpAkAm4dLxvraxWu4` (head `df5a475`, Git source `LegacyAI-FloydsLabs/PSILIVE`) | "Pages compared: 33", "Additions (16)", "Regressions (0)", PASS | PASS
R10 | `grep` for the old repository name in tracked files | only `docs/psi-idc-vercel-preview-2026-10-19.md`, a dated record; `scripts/verify-preview.mjs` holds `LegacyAI-FloydsLabs/PSILIVE`; `AGENTS.md` held no repository name, so one statement naming this repository was added | PASS
R10 | `gh api repos/LegacyAI-FloydsLabs/PSILIVE` | `full_name` `LegacyAI-FloydsLabs/PSILIVE`, default branch `main`, not archived | PASS
R10 | `node --test scripts/verify-preview.test.mjs` | 7 pass, 0 fail | PASS
R11 | Isolated database and Mailpit (`npm run test:setup`, `npm run test:dev`), variable set to a fictional `example.test` address, POST `/api/contact` with `source` `video-review` | HTTP 200; 4 captured messages: 2 admin, 1 customer confirmation, 1 "Second-Opinion Video Review Request from Test Visitor" | PASS
R11 | Same, `source` `website` | HTTP 200; 3 captured messages, no second-opinion message | PASS
R11 | Same, `source` `video-review`, variable unset | HTTP 200; 3 captured messages; server log has 1 line "SECOND_OPINION_NOTIFY_EMAIL is unset or invalid" | PASS
R11 | Review of the diff for email addresses | none added to source; `.env.example` holds the variable name with an empty value | PASS
R11 | Delivery from Vercel to the real staff address | not tested: the variable is not set in Vercel yet and sending live notifications is outside this verification | OPEN until owner sets it
R3 | `node scripts/verify-preview.mjs 33` on head `df5a475` | `ok: true`, no problems: GitGuardian Security Checks success, Vercel Preview Comments success, Vercel status success | PASS
R3 | `seo-snapshot.mjs capture https://precisionsewerinspections.com` then `compare` with the baseline, after release | "Pages compared: 33", "Additions (16)", "Regressions (0)", PASS | PASS
R4 | Live HTML of the home page | `data-dpl-id="dpl_JCoTh3U7zXYKrFu4Jgkx7Zj7tCck"` | PASS
R4 | `curl` of the IndexNow key file on the live domain; `seo-snapshot.mjs bots` on production | 200; 15 of 15 ok | PASS
R4 | Vercel runtime errors, 30 minutes after release | one group, the `pg` SSL-mode warning first seen 2026-10-25; nothing new | PASS
R4 | Ownership tags on the live home page (2026-12-20) | `msvalidate.01` renders after `BING_SITE_VERIFICATION` was set and production redeployed (`dpl_7GSNG1uCsSWrsB3emf2tm466TnSo`); Bing Webmaster Tools accepted it ("Site addition successful") and `sitemap.xml` shows Submitted, Processing; compare against the baseline PASS, 0 regressions. `GOOGLE_SITE_VERIFICATION` is not set | Bing PASS; Google tag OPEN
R4 | IndexNow submission | not sent: outside service, host not reachable from the cloud environment | OPEN
R11 | Vercel environment variable names for the project | `SECOND_OPINION_NOTIFY_EMAIL` not present among 66 keys | OPEN until owner sets it
R3 | Codex review on PR #33 | code review completed, no findings; security review still "running" at merge, never reported | NOT VERIFIED
R3 | `seo-snapshot.mjs compare` baseline vs Preview of PR #35 (`dpl_AmUcNpgkb6SirKQVutDH6JJbLFtd`, head `fb86f12`), then vs production after merge (`dpl_3Vf7frGVQhBt6fik88f9Ttkekm9q`, `90578c6`) | "Pages compared: 33", "Additions (29)", "Regressions (0)", PASS both times | PASS
R3 | `node scripts/verify-preview.mjs 35` on head `fb86f12`; `node scripts/verify-preview.mjs 34` on head `22a8e4f` | `ok: true`, no problems, both | PASS
R4 | Production after PR #35: `curl` of `/admin/login`, `/booking/success`; seven page types; both removed portrait URLs | `noindex, nofollow` on both; one `BreadcrumbList` on each of the seven; 404 for both portraits | PASS
R4 | Vercel fetch of `https://nextjsspace-peach.vercel.app/services` (2026-12-17); Vercel project domain list | 308 to `https://precisionsewerinspections.com/services`; `www.` and `precisionsewerinspection.com` set to redirect 308 | PASS
R3 | `node scripts/verify-preview.mjs 36` on head `89421b9` | `ok: true`, no problems | PASS
R3 | `seo-snapshot.mjs compare` old baseline vs production after PR #36 (`dpl_F1XZi65CT1ghahVUeVfjBKSg2sq2`, `4ce731a`) | 2 flags, both `/about` (text and h2 headings: the new team section); every other page unchanged | PASS (intended change)
R1 | Production capture after PR #36 saved as `baseline-2026-12-17.json`, replacing the 2026-12-16 baseline; compared with itself | "Saved 33 pages and 3 files"; PASS | PASS
R4 | Production after PR #36: `/about`, team and hero image URLs, `git log origin/main -- public/images/team/dave.webp` | "Meet the Team" present, "Lead Inspector" only, no mention of Dave; `ryan.webp`, `douglas.webp`, `tech_hero.jpg` 200, `dave.webp` 404; 0 commits in `main` history | PASS
R11 | Local site on the isolated database and Mailpit, variable set to two valid addresses and one invalid entry; POST `/api/contact` with `source` `video-review` (2026-12-17) | HTTP 200; 5 captured messages: 2 admin, 1 customer, 2 staff copies each with Reply-To the customer's address; no Cc or Bcc on any; customer message has no Reply-To; server log "has 1 invalid entry; skipped" | PASS
R11 | Same, `source` `website` | 3 captured messages, none with Reply-To | PASS
R4 | `node scripts/indexnow-submit.mjs` from the cloud session after the owner allowed `api.indexnow.org` (2026-12-17) | "Submitting 33 URLs"; "IndexNow responded 202 Accepted" | PASS
R11 | Labelled TEST second-opinion request on the live site, 2026-12-20 9:30 PM EST; then a search of the owner's inbox | HTTP 200 with a record id; staff copy and customer confirmation both present in the owner's inbox. The second staff inbox is not readable from here | PASS for one address; second address unconfirmed
R5 | Bing Places and Bing Webmaster Tools through the owner's signed-in browser on Mac-mini.local, 2026-12-20 | Site verified, sitemap submitted; listing imported, "publishing in 7 to 12 days" | OPEN until Published
R12 | Google Drive read of both packages (agnostic 0.5.0, branded 0.3.3), 2026-12-20 | Operating rules, change packet, change log, PSI lane, fence and tracked searches read; applied as listed in `docs/marketing/README.md` | PASS
R12 | Analytics query, PSI property, 2026-11-23 to 2026-12-20 against the prior 28 days (host `vm`) | 183 sessions (121); Google organic 36 (21); all key events 0 | PASS (data pulled)
R12 | Google Business Profile read signed in, read-only, on Mac-mini.local (probed with `hostname`), 2026-12-20 | Verified; description 750 characters, cut off, name without the final S; open 24 hours; 5.0 from 15 reviews; 1,319 views and 40 interactions July to December | PASS (data pulled; nothing changed)
R12 | Character counts of the drafts (host `vm`) | Description 741; posts 388 and 241; titles 68 to 72 | PASS
R12 | Owner approval of packets | P-1 and P-2 approved 2026-12-20; P-3 and P-4 approved 2026-12-23 ("I approve P3 and P4. Post them."); P-6 and P-7 not approved | OPEN for P-6 and P-7
R12 | P-1 applied on the Google Business Profile, Mac-mini.local (probed with `hostname`), 2026-12-20 11:08 PM EST; field read back | Editor counter "741/750" before saving; after saving "Your edit is pending", then the description field showed the new text alone | PASS
R12 | P-2 applied the same way, 11:10 PM EST; field read back | CURRENT the `www` address, PENDING the tagged canonical address, "Your edit is pending. It usually takes up to 10 minutes to be reviewed." | Superseded by the next row
R12 | Fresh load of the profile editor, 2026-12-20 11:16 PM EST | Description field: the new 741-character text; website field: the tagged canonical address; no pending notice on either | PASS
R12 | Owner statement of hours, 2026-12-20 | 24/7 by phone and online booking; scheduled slots unchanged; other times arranged by phone | PASS (fact received; packet P-5)
R12 | Hours branch: `npx eslint` on the changed files, `npx tsc --noEmit`, `npm run build` with placeholder service settings (host `vm`), 2026-12-20 | eslint exit 0; tsc exit 0; build exit 0 | PASS
R12 | Local serve of that build, Chromium at 393x852, 820x1180 and 1440x900, home closing section and `/contact` (host `vm`) | "Call or Book Online 24/7" present on both pages at all three sizes; one line on tablet and desktop, two lines on the phone home section; JSON-LD holds `openingHoursSpecification` Monday to Sunday 00:00 to 23:59 | PASS
R12 | Website images viewed in the repository, 2026-12-21 (owner instruction: website or profile images, not Drive job photos) | `public/images/tech_hero.jpg` for P-3 and `public/og-image.png` for P-4 | PASS (chosen); posted and scheduled on 2026-12-23, see the rows dated that day
R12 | PR #44 merged by the owner; Vercel production list and live read at 393 px (host `vm`), 2026-12-20 11:55 PM EST | `main` `b1eb467`; `dpl_Hriy8f4LqYem653tyZFDTe551ATn` READY; "Call or Book Online 24/7" on `/` and `/contact`, old line gone; home JSON-LD holds `OpeningHoursSpecification`; phone number on one line | PASS
R3 | `seo-snapshot.mjs compare` `baseline-2026-12-17.json` vs production after PR #46 (`dpl_6LRQEzbZ82fry5dTS6qPgz7PUboz`, `f39296d`), run on host `Mac-mini.local`, 2026-12-21 12:43 AM EST | FAIL as expected: 40 changed JSON-LD blocks, all gaining `OpeningHoursSpecification` (PR #44); `/contact` text (PR #44 availability line); `/` text, h2 and four new links to `/videos` (PR #46); sitemap (PR #46). No block, page or link removed | PASS (all changes intended)
R1 | Production capture after PR #42 (`dpl_3Gdofo7YiHQKL1iRQjdZtaH5jpr2`, `5960a32`; live `/api/version` read before and after the capture) from the live sitemap, captured 2026-12-21 12:52 AM EST on host `Mac-mini.local`, saved as `baseline-2026-12-21.json` (SHA-256 `229beb49…2a22`, checked after transfer), replacing `baseline-2026-12-17.json`; compared with itself | "Saved 37 pages and 3 files"; PASS | PASS
R12 | P-3 published through the analytics connector's publishing tool after its checks passed, 2026-12-23 12:09 PM EST; then Google's own posts list read on host `inference` (probed with `hostname`) through the owner's `google-auth` tool, 1:50 PM EST | State `LIVE`, created 17:09 UTC, the approved 388-character text, `BOOK` button to `/contact` with `utm_campaign=gbp-post-2026-12-home-buyers`, one photo; the only other post is the one from 2026-10-16 | PASS
R12 | Five Google services switched on for the owner's Google access project (owner instruction 2026-12-23), then one read of PSI's profile through each, host `inference`, 1:49 PM EST | Each switch-on reported "finished successfully"; accounts, posts, reviews (15), performance, verification and photos each answered HTTP 200 | PASS
R12 | New posting command `gbp-post` in the owner's `google-auth` tool: its self-test against a stand-in for Google, host `inference`, 2026-12-23 | 13 of 13 passed: wrong or ambiguous business name sends nothing, dry run sends nothing, ten kinds of bad post refused, schedule time reaches Google as the same instant, remove deletes one post, the access token is never printed | PASS
R12 | P-4 scheduled with `gbp-post` for 2026-12-28 9:00 AM Eastern after a dry run showed the exact request, host `inference`, 2026-12-23 1:56 PM EST; Google's posts list read again at 1:57 PM | State `SCHEDULED`, scheduled time 2026-12-28 14:00 UTC, the approved 241-character text, `LEARN_MORE` button to `/video-review` with `utm_campaign=gbp-post-2026-12-second-opinion`, one photo | PASS (scheduled); OPEN until Google reports it live on 2026-12-28
R12 | The earlier copy of P-4 in the analytics connector cancelled, then its schedule list read, 2026-12-23 1:57 PM EST | Status `cancelled`; no other scheduled post for the profile | PASS (one copy of P-4 exists)
R12 | Search Console read through `google-auth`, host `inference`, 2026-12-23 2:08 PM EST | Domain property for `precisionsewerinspections.com` listed with owner permission; 2026-11-23 to 2026-12-20: 30 clicks, 6,270 impressions, average position 31.4 | PASS (connected; the audit's F-7 checks are not yet run)
