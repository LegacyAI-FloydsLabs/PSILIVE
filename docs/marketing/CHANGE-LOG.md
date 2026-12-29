# Change log: Precision Sewer Inspections

One row per change that went live, newest first. A change is added when it is applied and read back. "Look again" is 28 days after the change (7 for a profile post). On that date the measure is read again and the result written in the last column; the row is never rewritten.

Times are US Eastern (Indianapolis). Analytics numbers are sessions from the site's Analytics property; the baseline window is 2026-11-23 to 2026-12-20 unless stated.

| Applied | Surface | Change | Record | Measure to watch | Baseline | Look again | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-28 | Google Business Profile | Post for the free second opinion published (packet P-4): the 241-character text, Learn more button to `/video-review` with `utm_campaign=gbp-post-2026-12-second-opinion`, the company logo from the website. Scheduled on 2026-12-23 and published by Google at 9:00 AM Eastern. Google reports it live, one copy | Owner approval 2026-12-23 | Analytics sessions with campaign `gbp-post-2026-12-second-opinion`; second-opinion requests in the following 7 days | Not measurable before | 2027-01-04 | |
| 2026-12-23 | Google Business Profile | Post for home buyers published (packet P-3): the 388-character text, Book button to `/contact` with `utm_campaign=gbp-post-2026-12-home-buyers`, the website's home page photo. Google reports it live | Owner approval 2026-12-23 | Analytics sessions with campaign `gbp-post-2026-12-home-buyers`; profile interactions in the following 7 days | Not measurable before; 4 to 13 interactions a month (July to December 2026) | 2026-12-30 | |
| 2026-12-21 | Website | Packet P-8: fifteen titles shortened or retargeted (`/pricing` to "Sewer Camera Inspection Cost", the buyer guide to "Sewer Scope Before Buying a House", `/realtors` to P-6's text), descriptions trimmed, link from `/realtors` to the buyer guide, Realtors line in `llms.txt`, sourced repair-cost figures in two guides. Released ahead of the 2027-01-13 hold date | Owner merge of PR #42, 2026-12-21 | Google organic sessions landing on `/pricing` and the buyer guide; Search Console position for the two tracked searches once connected | Not yet read per page | 2027-01-18 | |
| 2026-12-20 | Website | Availability line changed to "Call or Book Online 24/7" on the home page and `/contact`; business structured data gains opening hours, all days 00:00 to 23:59 (packet P-5, PR #44) | Owner merge 2026-12-20 | None; consistency fix | Site stated no hours | 2027-01-17 | |
| 2026-12-20 | Google Business Profile | Website link changed from the `www` address to the canonical address with `utm_campaign=gbp-profile` (packet P-2). Accepted by Google | Owner approval 2026-12-20 | Analytics sessions with campaign `gbp-profile` | Not measurable before | 2027-01-17 | |
| 2026-12-20 | Google Business Profile | Description replaced: correct name, price, inclusions, PSI/IDC relationship, eight counties (packet P-1). Accepted by Google | Owner approval 2026-12-20 | Profile interactions per month | 4 to 13 (July to December 2026) | 2027-01-17 | |
| 2026-12-20 | Bing Places | Listing imported from the Google Business Profile; Bing reports verified, publishing in 7 to 12 days | PR #40 | Listing shows as Published | Not published | 2027-01-01 | |
| 2026-12-20 | Bing Webmaster Tools | Site added and verified; sitemap submitted | PR #40 | Pages indexed by Bing; Bing organic sessions | Index count not yet reported; 2 sessions | 2027-01-17 (first look after 2026-12-27) | |
| 2026-12-17 | Site | Next.js 16.5.2 and audit fixes | PR #39 | No search measure; guard: `seo-snapshot.mjs compare` | 0 regressions | None | Closed: PASS at release |
| 2026-12-17 | Site | Team photos: new hero image and About team section | PR #36 | Google organic sessions landing on `/about` | 0 | 2027-01-14 | |
| 2026-12-16 | Site | Search visibility batch 2: breadcrumbs, noindex on utility pages, duplicate hosts redirected, lighter images | PR #35 | Google organic sessions, all pages | 36 (21 in the 28 days before) | 2027-01-13 | |
| 2026-12-16 | Site | Search visibility batch 1: 16 structured data blocks, IndexNow key, staff copy of second-opinion requests | PR #33 | Google organic sessions; sessions from AI assistants (chatgpt.com and others) | 36; 0 (3 in the 28 days before) | 2027-01-13 | |
| 2026-12-15 | Site | Analytics events for booking start, phone click, second-opinion request, booking and payment confirmed | PR #32 | First real event of each kind | 0 of each | 2027-01-12 | |

## Reading the baseline honestly

The baseline window ends four days after the two search batches, so it is mostly "before". Google organic sessions were already rising (21 to 36) before those releases could have had an effect; a further rise by 2027-01-13 is not proof the batches caused it. Packet P-8 changed fifteen titles on 2026-12-21, inside that window, so the 2027-01-12 to 2027-01-14 looks cannot separate the batches from the title changes; read them together. Search Console, once connected, gives impressions and position per page, which is the measure these rows need.

## Waiting to be applied (not rows yet)

Packets P-6 and P-7 in `change-packets-2026-12-20.md` (P-3, P-4, P-5 and P-8 have rows above). Each becomes a row here on the day it is applied and read back.
