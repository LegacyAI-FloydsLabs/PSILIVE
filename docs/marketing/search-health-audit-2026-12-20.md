# Search health audit: Precision Sewer Inspections, 2026-12-20

Request run (agnostic package, "the main request"): how is PSI doing in Google, and what should be fixed first. Chain: setup, data puller, health audit, then drafts for the top findings (`change-packets-2026-12-20.md`).

Labels: PROBED (checked directly, with how and when), INFERRED (from what), UNKNOWN (what would establish it).

## Bottom line

The foundations are sound: the Google Business Profile is verified, every recent review is answered, the phone and booking path match the site, and the site's structured data follows Google's rules. Visibility is small: 38 organic search visits in the last 28 days and 40 profile interactions in six months. The first things to fix are on the Google Business Profile, not the site: the description is cut off mid-word and misspells the company name, the hours need the owner's confirmation, and the website link cannot be measured. Search Console is not connected, so every question about rankings and searches is UNKNOWN until it is.

## 1. Analytics, last 28 complete days

PROBED: Google Analytics, PSI property, 2026-11-23 to 2026-12-20 against 2026-10-26 to 2026-11-22, timezone America/Indiana/Indianapolis, pulled 2026-12-20 about 10:15 PM EST.

| Source / medium | Sessions | Prior 28 days | Engaged sessions | Prior |
| --- | --- | --- | --- | --- |
| (direct) / (none) | 122 | 87 | 21 | 14 |
| google / organic | 36 | 21 | 24 | 10 |
| facebook.com / referral | 6 | 1 | 2 | 0 |
| bing / organic | 2 | 0 | 2 | 0 |
| chatgpt.com / ai-assistant | 0 | 3 | 0 | 1 |
| All sources | 183 | 121 | | |

Organic search landing pages, same window: `/` 31, `/contact` 3, `/resources` 1, `/sewer-inspection/brownsburg-in` 1, not set 2. Twelve of the thirteen city pages received no organic search visit.

Key events `booking_start`, `booking_confirmed`, `payment_confirmed`, `phone_click`, `video_review_request`: 0 in every month from 2026-06 to 2026-12. PROBED: the site has sent these events only since 2026-12-15 (`git log lib/inspection-events.ts`), and on 2026-12-20 the live home page sent a `phone_click` hit to `G-7SQJSKFHXC` when a phone link was tapped in a test browser (the hit was blocked before it reached Google, so no test data was recorded). Zero for the six days since is not evidence of a fault.

Plausibility flag: direct visits engage at 17 percent (21 of 122) against 67 percent for Google organic (24 of 36). INFERRED: part of the direct traffic is not customers (monitoring, previews, staff, automated visits). Do not read 122 as demand.

Monthly sessions, all sources (PROBED, same pull): June 251, July 150, August 136, September 91, October 176, November 106, December 1 to 20: 144.

## 2. Google Business Profile

PROBED 2026-12-20 about 10:30 PM EST, signed in as a profile manager in the owner's browser on Mac-mini.local; nothing was changed.

| Field | Value shown |
| --- | --- |
| Status | Verified |
| Name | Precision Sewer Inspections |
| Category | Home inspector (primary; no additional category) |
| Description | 750 characters, ending "We proudly serve Marion, Hamilton, Hendricks, Johnso"; opens "Precision Sewer Inspection provides" |
| Phone | (317) 620-3858, also set as the texting number |
| Website | `https://www.precisionsewerinspections.com/` |
| Location | No location; deliveries and home services only |
| Service area | Boone, Marion, Morgan, Shelby, Hancock, Johnson, Hamilton, Hendricks counties |
| Hours | Open 24 hours, all seven days; online service hours the same; no special hours |
| Attributes | Appointment required; offers online estimates; languages English, Mandarin, Spanish; identifies as disabled-owned |
| Opening date | March 1, 2026 |
| Social profiles | None |
| Reviews | 5.0 from 15; the ten newest all have an owner reply; newest review about four weeks old |
| Last post | 2026-10-16 (contractor lining documentation) |
| Photos | Google's notice: last added 72 days ago |

Performance, July to December 2026 (December partial), as the profile reports it: 40 interactions (July 5, August 6, September 13, October 7, November 4, December 5). 1,319 people viewed the profile: Google Maps desktop 726 (51 percent), Google Search mobile 367, Google Search desktop 228, Google Maps mobile 98. Search terms: "sewer scope inspection" 18; "independent inspection", "main drain camera inspection", "precision scope septic indianapolis" and one long local query each under 15. The split of interactions into calls, website clicks and bookings was not read: UNKNOWN.

## 3. Scorecard

| Area | Result | Evidence |
| --- | --- | --- |
| Profile verified and managed | PASS | Section 2 |
| Name follows Google's rule | PASS | Real-world name, nothing added |
| Address hidden consistently | PASS | Profile has no location; site and structured data show locality only |
| Phone, website, booking link work | PASS | Phone matches the site; website link reaches the site through one redirect; a live second-opinion request returned 200 on 2026-12-20 |
| Hours | WARN | Profile says open 24 hours; the site states none |
| Description and services | FAIL | Description cut off and misspells the name; services list not read (UNKNOWN) |
| Reviews answered | PASS | Ten newest all answered |
| Posts and photos | WARN | Last post 65 days ago; last photos 72 days ago |
| Structured data follows Google's rules | PASS | One business identity, no rating markup, questions match visible text (`docs/seo/LEDGER.md` section 2, re-read on the live home page 2026-12-20) |
| Analytics present | PASS | Tag live; sessions recorded |
| Lead tracking | UNKNOWN | Events exist since 2026-12-15 only; first real event not yet seen |
| Search Console | FAIL | Not connected |
| Rankings, queries, click-through, AI answers | UNKNOWN | Need Search Console |
| Listings outside Google | WARN | `listings-consistency-2026-12-20.md` |

## 4. Findings in rank order

| Rank | ID | Severity | Area | Finding | Evidence | Fix owner | Reason for this rank | State |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | F-1 | High | Profile | The description is cut off mid-word at 750 characters and spells the company name without the final S. The same text was imported to Bing Places on 2026-12-20 and appears on Yelp | Section 2 (PROBED); Yelp snippet in Google results 2026-12-20 | Profile and reviews | Seen by every profile viewer (1,319 in six months); fix is one field and is drafted | Planned |
| 2 | F-2 | High | Profile and site | Hours disagree: the profile says open 24 hours every day, the site says "Available 7 Days a Week" and states no hours. Google's Ask feature and other listings repeat the profile's hours | Section 2; live home page | Owner (one fact), then profile and reviews, and content and pages | Same reach as F-1; ranked second because the fix waits on a fact only the owner has | Planned |
| 3 | F-3 | High | Listings | Nextdoor shows a street address for a business that hides its address everywhere else | Read 2026-12-16 (`docs/seo/LEDGER.md` section 5); not re-read | Listings; the owner signs in | High by the listing rules (address); smaller audience than the profile | Planned |
| 4 | F-4 | Medium | Search | "Sewer scope" is the profile's top search term and the first tracked search, and it is in no title or main heading of the home page, services, pricing or the thirteen city pages, which all say "sewer camera inspection" | Profile search terms (section 2); `docs/seo/baseline-2026-12-17.json` titles and headings | Content and pages | The only search term the profile reports at 15 or more (18 in six months) | Planned |
| 5 | F-5 | Medium | Search, brand lanes | The thirteen city titles sit on "Sewer camera inspection {city}", the phrase the branded package marks as contested between PSI and Indiana Drain Company. The Brownsburg and Greenfield pages open on symptoms ("a blockage that keeps returning", "start with the symptoms"), which the fence gives to IDC | Branded package fence rule; `lib/local-inspection-content.ts` | Owner decides; content and pages drafts | Touches thirteen pages; one of them is the only city page with an organic visit | Planned |
| 6 | F-6 | Medium | Profile | The profile's website link uses `www.` (one redirect) and has no campaign tag, so visits from the profile cannot be separated from other Google visits in Analytics | Section 2; 36 Google organic sessions in section 1 | Profile and reviews | Affects how every later profile change is measured; one field | Planned |
| 7 | F-7 | Medium | Search | Search Console had not been read for this audit, so rankings, queries, click-through, pages stuck on page two and AI-answer visibility were not checked. Corrected 2026-12-23: a property exists and returns data through the owner's own Google access tool; only the analytics connector lacked it. The checks themselves are still to be run | `BUSINESS-PROFILE.md` connection table | Owner (one sign-in step) | Blocks the weekly review and half of this audit; size cannot be measured, so it sits below the measured findings | Planned |
| 8 | F-8 | Medium | Profile | The profile surfaces for almost no searches: one term at 15 or more in six months. The only category is "Home inspector". Whether Google offers a closer category is UNKNOWN | Section 2 | Owner chooses the category; profile and reviews applies | Cause not established; INFERRED link between category and low discovery | Planned |
| 9 | F-9 | Medium | Tracking | Leads have been measurable only since 2026-12-15 and no real lead event has been seen yet, so visits cannot be tied to leads | Section 1 | No fix; look again 2027-01-12 | Unmeasured; resolves itself with the first real booking or call | Planned |
| 10 | F-10 | Low | Profile | No post since 2026-10-16 and no new photos for 72 days | Section 2 | Profile and reviews; the owner supplies photos | Upside, not a fault; two posts are drafted | Planned |
| 11 | F-11 | Low | Profile | No social profiles are linked on the profile, and the site's structured data links only the BBB profile | Section 2; `lib/schema/business.ts` | Owner confirms which profiles are PSI's | Needs facts not on hand | Planned |
| 12 | F-12 | Low | Pages | Each city page gives decision guidance but no fact that is true of that city only, and eight page titles run 78 to 91 characters with the brand suffix. Morgan and Shelby counties are in the service area with no page | `lib/local-inspection-content.ts`; baseline titles | Content and pages, after the owner supplies local facts | The package blocks padding: a location page needs three sentences that would be wrong on any other location page | Planned |

## 5. What is healthy (leave alone)

Verified profile with the correct name; hidden address handled the same way on the profile, the site and the structured data; one phone number everywhere; all recent reviews answered in a calm, specific voice; reviews quoted on the site are real profile reviews; no rating markup; question-and-answer markup matches visible text; published prices; the booking and second-opinion paths work; Bing Webmaster Tools and Bing Places set up on 2026-12-20.

## 6. Data gaps

Search Console (all query, ranking and AI-answer data). The split of profile interactions by type. The profile's services list. Whether the profile's Mandarin and Spanish attributes match what the business offers. Any record of jobs booked by source. Listings were last read on 2026-12-16.

## 7. Monitors (Planned; none is running)

| ID | Type | Scope | Condition | Frequency | Alert to | State |
| --- | --- | --- | --- | --- | --- | --- |
| M-1 | Field check | Google Business Profile | Name, phone, website and hours differ from `BUSINESS-PROFILE.md` | Monthly | Owner | Planned |
| M-2 | Link check | The 33 sitemap pages | Anything but a clean load, or a redirect to another site | Weekly | Owner | Planned |
| M-3 | Threshold | Google organic sessions | Week against prior week down more than 50 percent, minimum 10 sessions | Weekly | Owner | Planned |

## 8. How this was worked out

1. Read both packages in Google Drive and filled the business profile from the live site.
2. Probed each data source: Analytics returned data; the Business Profile source in the analytics connector holds another business only; no Search Console source exists.
3. Pulled 28 days of sessions by source and by landing page, and seven months of key events. The zeros led to a check of when the events were added (2026-12-15) and a blocked live test of the phone event, which ruled out a broken tag on the sending side.
4. Read the profile signed in: fields, ten newest reviews, six-month performance, review link.
5. Compared the profile with the site and with the package's Google facts (dated 2026-12-18): name rule, service-area rule, review rules, structured data rules. This produced F-1, F-2, F-6 and the PASS rows.
6. Compared titles and headings in the recorded baseline with the tracked searches and the profile's search terms (F-4), and the city page text with the branded package's fence (F-5).
7. Ranked by severity, then by measured reach, then by the smaller fix.

Not done: no rank check from a results page, no competitor gap table and no page classification, because each needs Search Console or a rank source.

```
specialist: search-health-audit
state: Draft complete
deliverable: docs/marketing/search-health-audit-2026-12-20.md
evidence: sections 1 and 2 PROBED 2026-12-20; F-3 PROBED 2026-12-16; causes in F-8 and the direct-traffic flag INFERRED; rankings, queries and lead counts UNKNOWN
blocker: MISSING_ACCESS: Search Console for the query-based checks; cleared by the owner's sign-in step in BUSINESS-PROFILE.md
next: profile-and-reviews for F-1, F-6, F-10; owner for F-2, F-5, F-7, F-8; content-and-pages for F-4
```
