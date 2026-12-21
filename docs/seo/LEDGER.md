# PSI search and AI visibility ledger

Opened 2026-12-16 12:50 PM (America/Indiana/Indianapolis). Updated 2026-12-16 1:30 PM after the production repository moved to `LegacyAI-FloydsLabs/PSILIVE`, and 2026-12-16 3:05 PM after PR #33 was released: sections 1, 3, 4 and 6 corrected in place, section 3a added. Host for every probe: cloud container `vm` (probed with `hostname`), reaching production over HTTPS.

## 1. Where production really comes from (probed)

| Fact | Evidence |
| --- | --- |
| `precisionsewerinspections.com` is Vercel project `precision_sewer_inspection_website`. The live deployment is `dpl_JCoTh3U7zXYKrFu4Jgkx7Zj7tCck`, built from `LegacyAI-FloydsLabs/PSILIVE` `main` at `9be8dd2` (PR #33), ready 2026-12-16 | Vercel deployment lookup, 2026-12-16; live HTML carries `data-dpl-id="dpl_JCoTh3U7zXYKrFu4Jgkx7Zj7tCck"` |
| The production repository is now `LegacyAI-FloydsLabs/PSILIVE` (this repository), `main` at `9be8dd2`, Next.js 16.4.3. The older Next.js 14 content repository is archived as `CaptainPhantasy/PSILIVE` and is not deployed | Owner statement 2026-12-16; `gh api repos/LegacyAI-FloydsLabs/PSILIVE` returned that full name with default branch `main`; `git log` shows `06a2a7c` |
| Previous production deployment, the rollback target: `dpl_AAwMFmmXARcTxLtmC6s2o7meha6z` (commit `06a2a7c`, built while the repository was named `CaptainPhantasy/precision-sewer-inspection`). The one before it: `dpl_3HznAK5PMhdyZeU5vzccnZtvEzJD` (`96a10e3`) | Vercel deployment list |
| `www.` and `precisionsewerinspection.com` (singular) both 308 to the canonical host | Vercel domain list; `curl` on `www` returned 308 |
| `nextjsspace-peach.vercel.app` serves the same site with no redirect | Vercel domain list (canonical tags point to the real domain) |

## 2. Working now: leave alone

Why AI assistants pick this site is **inferred** from what crawlers receive; no AI-referral or citation data was reachable (Vercel Web Analytics returned "not found"; Search Console, Bing Webmaster Tools and GA4 were not accessible). The items below are the probed facts that most plausibly drive it, so none of them is touched.

| Keep exactly as is | Probed state |
| --- | --- |
| `robots.txt` | Allows `*` plus 16 named AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended and others); blocks only `/api/`, `/admin`, `/technician`, `/booking/success`, `/maintenance` |
| `llms.txt` | 10,441 bytes: prices, scope limits, 13 city pages, 5 guides, contractor responsibilities, PSI/IDC disclosure |
| Published prices in plain HTML, schema and llms.txt | $159 / $209 / $224 as `Offer` entries; "from $159" in the homepage description |
| Server-rendered pages with tags in `<head>` for crawlers that do not run JavaScript | GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and bingbot: title, description, canonical inside `<head>` on 15 of 15 requests |
| All 33 sitemap URLs, their titles, descriptions, canonicals and single H1 | 33 of 33 return 200, each with a unique title and self-canonical |
| One business identity in structured data (`HomeAndConstructionBusiness`, Nashville IN locality, no street address, 13 cities as `areaServed`, BBB as `sameAs`) | Present on home, areas, realtors and all 13 city pages |
| Question-and-answer copy with limits stated ("we do not describe an unseen section as clear") and `FAQPage` markup that matches visible text | Home, FAQ, realtors, inspection-and-service, city pages |
| No rating markup, no fake search box, no invented claims | Matches the earlier truth-first passes in the production history |
| Rendering mode (`force-dynamic`), URL structure, redirects | Time to first byte 0.09 to 0.80 s across 33 pages |

## 3. Search-visibility batch (released 2026-12-16)

Prepared as commit `a1b55a0` on top of production `06a2a7c`, tree `b069b7e`, exported as `production-06a2a7c-search-visibility.patch`, and applied with `git am` to branch `legacyai/sleepy-keller-bciqt3` of this repository on 2026-12-16; the resulting tree is the same `b069b7e`. Merged to `main` by the owner as PR #33 (`9be8dd2`) at 2:40 PM and live in production as `dpl_JCoTh3U7zXYKrFu4Jgkx7Zj7tCck`. Production compared with the baseline after release: 0 regressions, 16 additions.

| # | Change | Why | Receipt |
| --- | --- | --- | --- |
| C1 | `WebPage` and `BreadcrumbList` structured data on 8 pages that had none: contact, locating, contractor lining, video review, about, resources, support, privacy | Ties each page to the existing business and site entities; uses the page's own title and description, adds no claim | 16 new JSON-LD blocks, all valid |
| C2 | Optional `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` ownership tags | Lets Search Console and Bing Webmaster Tools be verified without another code change | Unset: 0 tags. Set: both tags render |
| C3 | IndexNow key file `public/6861076b3236436efcecb5e042b48de3.txt` and `scripts/indexnow-submit.mjs` | Bing recrawls changed pages quickly; Bing's index also feeds Copilot and ChatGPT search | Key file served 200 locally |
| C4 | `scripts/seo-snapshot.mjs` and `docs/seo/baseline-2026-12-21.json` | Regression guard: fails if any existing tag, heading, text, link, JSON-LD block, robots.txt, llms.txt or sitemap URL changes | Live vs live: 0 differences |

Verification of the batch:

| Check | Result |
| --- | --- |
| Untouched production build in this container | exit 0 |
| Changed build (`next build --webpack`, includes TypeScript) | exit 0 (first attempt stopped on a Next.js security notice, see section 6) |
| ESLint on every changed file | exit 0 |
| Untouched build vs changed build, 33 pages plus 3 crawler files | 0 regressions, 16 additions |
| Changed build vs live production | 19 pages identical; the 13 city pages and `/areas` differ only because the container has no database, and none of their files were edited |
| Secret scan `node scripts/check-secrets.mjs --staged origin/main` | PASS, tree `b069b7e692e2536a7d38bd6e49c415b8385d2065` |

## 3a. Released with the batch, 2026-12-16

| # | Change | Why | Receipt |
| --- | --- | --- | --- |
| C5 | `scripts/verify-preview.mjs` checks `LegacyAI-FloydsLabs/PSILIVE`; `AGENTS.md` names this repository as production; `SSOT.md` added | The old repository name no longer resolves to the source of production | EVIDENCE R10 |
| C6 | Second-opinion requests (`source` `video-review` in `app/api/contact/route.ts`) send one extra staff message to each address in `SECOND_OPINION_NOTIFY_EMAIL` (comma-separated; one message per address, Reply-To set to the customer, customer never a recipient; changed 2026-12-17). No address is in source. Unset or invalid: the request still succeeds, the regular admin and customer messages still go out, and the server log says the copy was skipped | Owner instructions 2026-12-16 and 2026-12-17 | EVIDENCE R11 |

Neither change touches a page, tag, heading, link, JSON-LD block or crawler file.

## 4. Needs the owner (cannot be done from here)

| # | Item | Why it is yours | What is ready |
| --- | --- | --- | --- |
| O1 | Done 2026-12-16: PR #33 merged by the owner and released | | EVIDENCE R4 |
| O1b | Decide whether to send the IndexNow submission (`node scripts/indexnow-submit.mjs`) | It posts the site's URLs to an outside service; `api.indexnow.org` is not reachable from the cloud environment | Key file is live (200) |
| O1a | Add `SECOND_OPINION_NOTIFY_EMAIL` in Vercel (Project `precision_sewer_inspection_website`, Settings, Environment Variables; Production and Preview) with the staff addresses separated by a comma, and redeploy | The addresses are the owner's to choose and must not be in source | `SSOT.md`, section Configuration |
| O2 | Bing Places listing (Bing Maps) | Done 2026-12-20: imported from the Google Business Profile, verified, publishing (7 to 12 days) | Section 5 |
| O3 | Bing Webmaster Tools | Done 2026-12-20: site verified by meta tag, sitemap submitted | Section 5 |
| O4 | Fix the listings that contradict the site | Each needs the listing owner's login | Section 5 |
| O5 | Reddit | Posting needs a real, disclosed owner account; fake customer posts would break Reddit's rules and FTC endorsement rules | Thread list and reply rules in section 5 |
| O6 | Confirm profile URLs to add to `sameAs` (Google Business Profile, Yelp, Nextdoor) | Only you can confirm which profiles you control | One-line code change once confirmed |

Guard commands for any later release (run from this repository):

```sh
node scripts/seo-snapshot.mjs capture <preview-url> preview.json --paths docs/seo/baseline-2026-12-21.json
node scripts/seo-snapshot.mjs compare docs/seo/baseline-2026-12-21.json preview.json   # must print PASS
node scripts/verify-preview.mjs <PR-number>
# after merge and production deploy:
node scripts/seo-snapshot.mjs capture https://precisionsewerinspections.com after.json
node scripts/seo-snapshot.mjs compare docs/seo/baseline-2026-12-21.json after.json
node scripts/indexnow-submit.mjs
```

## 5. Off-site kit

Facts to use everywhere (from production source and the live site):

- Name: Precision Sewer Inspections (legal: Precision Sewer Inspection LLC)
- Phone: (317) 620-3858. Email: booking@precisionsewerinspections.com
- Website: https://precisionsewerinspections.com (no `www`)
- Service-area business, address hidden; areas: Indianapolis, Carmel, Fishers, Noblesville, Greenwood, Avon, Plainfield, Brownsburg, Zionsville, Geist, Westfield, Franklin, Greenfield
- Category: sewer inspection / sewer camera inspection. Standard scope $159 with cleanout access
- Hours: the Google profile says open 24 hours, seven days (read 2026-12-20). **Owner to confirm once**, then use the same hours everywhere

What exists today (research 2026-12-16; D = read on the page, S = search snippet only):

| Listing | State | Fix |
| --- | --- | --- |
| BBB | Precision Sewer Inspection LLC, Indianapolis 46227, A-, accredited 2026-04-03, 2 reviews (D) | None; already in site schema |
| Yelp | Indianapolis 46227; description says PSI "does not perform repairs" (S) | Update the description to match the site's PSI/IDC disclosure and hydro jetting |
| Nextdoor | Shows a street address, 434 East Elbert Street, and hours midnight to 11:45 PM (D/S) | Decide whether a street address should be public; correct hours |
| MapQuest | Unclaimed, "Open 24 hours", "no upselling" (D) | Claim and correct the description. Its hours match the Google profile (read 2026-12-20) |
| Yahoo Local | Unverified, "Open 24 Hours", links to `www.` (D) | Claim and correct the URL. Its hours match the Google profile (read 2026-12-20) |
| Google Business Profile | Read signed in on 2026-12-20: verified, open 24 hours, service area of eight counties, 5.0 from 15 reviews. Detail in `docs/marketing/search-health-audit-2026-12-20.md` | Change packets in `docs/marketing/change-packets-2026-12-20.md` |
| Bing Places, Apple Maps, Facebook, LinkedIn, Angi, Thumbtack, Yellow Pages, InterNACHI directory page | Not found | Create in the order below |

Not established: whether Bing indexes the site (Bing and DuckDuckGo result pages could not be read). Bing Webmaster Tools answers this.

Order of work:

1. **Bing Places** at bing.com/forbusiness: sign in, choose Google sync to import the verified Google Business Profile so name, phone, category and hours match exactly. This creates the Bing Maps entry.
2. **Bing Webmaster Tools**: Add site, "Import from Google Search Console". Then open AI Performance to see real Copilot and Bing AI citations, the measurement this project currently lacks.
3. **Apple Business Connect**: claim the Apple Maps place card.
4. Correct Yelp, Nextdoor, MapQuest and Yahoo so hours, name and the service description agree with the Google profile and the site. Listing-by-listing state: `docs/marketing/listings-consistency-2026-12-20.md`.
5. Backlinks worth asking for, all real relationships: the InterNACHI member profile, the BBB profile's website link, realtor and home-inspector partners who already refer PSI (a "recommended vendors" link), the MIBOR affiliate directory, local chambers. No paid link packages.

Reddit (no mention of PSI found). Threads where a disclosed, useful answer is on topic:

- r/indianapolis: `1uc1hqb` first-time buyers and inspections (2026-06-21); `1jj658n` old-home inspection; `1oaycj7` drain backing up; `1kseyux` sewer replacement quote
- r/RealEstate `1qc4bkq`; r/FirstTimeHomeBuyer `1tvq5m5`; r/HomeInspections `1wgeknp`, `1vt6f7v`; r/askaplumber `1vs1m36`, `1ug4l3j`; r/RealEstateAdvice `1v1vyfb`

Rules for those replies: post from a named owner account; first line says "I own a sewer inspection company in Indianapolis"; answer the question fully without a link; mention PSI only when asked for a local recommendation; read each subreddit's self-promotion rule first (r/indianapolis enforces one); never post as a customer and never ask anyone to.

## 6. Insurances recommended

1. **Use the guard on every release.** `seo-snapshot.mjs compare` against `baseline-2026-12-21.json` on the Preview before merge and on production after. Re-capture the baseline only after a release you are happy with.
2. **Keep the rollback target written down.** Production before the 2026-12-16 release: `dpl_AAwMFmmXARcTxLtmC6s2o7meha6z` (`06a2a7c`). Vercel instant rollback restores it.
3. **One batch at a time, then wait.** Release this batch alone and leave titles, copy and llms.txt untouched for four weeks so any change in AI or search behaviour can be attributed.
4. **Get measurement before the next batch.** Search Console and Bing Webmaster Tools access (read-only is enough) plus the GA4 referral report for chatgpt.com, perplexity.ai, copilot.microsoft.com, gemini.google.com and claude.ai. Without it "what is special" stays an inference.
5. **Allow this cloud environment to reach** `api.indexnow.org` and the Preview host so submission and Preview diffs can be run here.
6. **Next.js security notice.** The build printed "Your version of Next.js is affected by a known security vulnerability" for 16.4.3 and suggested an upgrade. Not acted on here; it deserves its own reviewed release.
7. **Redirect or noindex `nextjsspace-peach.vercel.app`** in Vercel domain settings so a second copy of the site cannot be indexed.
8. **The production repository is public.** The secret scan passes, but decide whether it should be private.

## 7. Next batch, ready on approval

- Add confirmed profile URLs to `sameAs`.
- One pricing guide built only from the published price table, then others once the owner supplies field facts.
- `noindex` on the admin and technician login pages.

## 8. Google Search pack (PR #42, released 2026-12-21)

Branch `claude/search-pack-2026-12-21`, merged by the owner on 2026-12-21 at 12:44 AM EST. Its site changes are packet P-8 in `docs/marketing/change-packets-2026-12-21.md`, which holds the exact before and after, the checks and the owner questions. It had been planned for no earlier than 2027-01-13 under the four-week title hold in section 6 item 3 (and packet P-6); the owner released it earlier. Look again 28 days after release, on 2027-01-18.
