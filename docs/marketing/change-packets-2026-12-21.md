# Change packets: Precision Sewer Inspections, 2026-12-21

Follows `change-packets-2026-12-20.md`. Same packages (agnostic 0.5.0, branded 0.3.3) and the same rules: nothing is live until the owner approves the exact change; each change is read back after release and logged in `CHANGE-LOG.md`.

| Packet | Finding | Surface | State |
| --- | --- | --- | --- |
| P-8 | F-4 (two tracked searches), F-12 (long titles) | Site titles, descriptions, one internal link, `llms.txt` | Released 2026-12-21 12:44 AM EST by owner merge of PR #42 (`5960a32`, production `dpl_3Gdofo7YiHQKL1iRQjdZtaH5jpr2`), ahead of the 2027-01-13 hold date; read back live |

## P-8: site titles and descriptions outside P-6

```
company: Precision Sewer Inspections
surface: site-metadata (plus one internal link and one llms.txt line)
target: precisionsewerinspections.com, pages listed below
how it will be applied: pull request to main (AGENTS.md): Preview, seo-snapshot compare, verify-preview, the owner's merge
evidence: audit F-4 (tracked searches with no page that names them), F-12 (titles of 74 to 91 characters with the brand suffix);
          live titles and descriptions PROBED 2026-12-21 on all 33 sitemap pages
approval: owner merge of PR #42, 2026-12-21 12:44 AM EST (ahead of the 2027-01-13 hold date)
apply result: applied; production dpl_3Gdofo7YiHQKL1iRQjdZtaH5jpr2 on 5960a32, read back PROBED 2026-12-21 12:50 AM EST
              (37 sitemap pages 200, the fifteen titles live, home and city titles unchanged)
measure_to_watch: Search Console clicks and impressions per page (once connected, F-7); Google organic sessions landing on
                  /pricing, /realtors and /resources/home-buying-sewer-inspection (baseline 0 each, 2026-11-23 to 2026-12-20,
                  audit section 1)
look_again_on: 2027-01-18
rollback: revert the pull request
state: Verified
```

How it fits with P-6: P-6 covers the home page, `/realtors` and the thirteen city titles and is held for the owner. P-8 does not touch the home or city titles. For `/realtors` it uses P-6's "after" text exactly, so the two packets agree. P-8 also covers the `/realtors` description and one link, which P-6 leaves alone. If the owner declines P-6's `/realtors` title, P-8 drops that line too.

Tracked searches (branded package) and the page for each:

| Tracked search | Page | After P-8 |
| --- | --- | --- |
| sewer scope before buying house | `/resources/home-buying-sewer-inspection` | Title tag "Sewer Scope Before Buying a House"; linked from `/realtors` |
| camera sewer inspection cost | `/pricing` | Title "Sewer Camera Inspection Cost"; the page shows the $159 standard scope and access charges |
| sewer scope Indianapolis | home page | P-6 |
| sewer inspection [13 markets] | `/sewer-inspection/<city>` | P-6. Each H1 already names the city; 10 to 13 sentences on each page appear on no other city page (PROBED 2026-12-21). F-12's point about city-only facts still stands |

Exact before and after (titles end in " | Precision Sewer Inspections"; lengths include it):

| Page | Field | Before | After |
| --- | --- | --- | --- |
| `/pricing` | title | Sewer Inspection Pricing (54) | Sewer Camera Inspection Cost (58) |
| `/realtors` | title | Sewer Camera Inspections for Real Estate Transactions (83) | Sewer Scope for Home Buyers and Realtors (70), P-6's text |
| `/realtors` | description | Arrange buyer or pre-listing sewer camera inspections in Central Indiana. PSI provides recorded evidence, written findings and explanations for agents and clients. (163) | Arrange buyer or pre-listing sewer scope inspections in Central Indiana. PSI gives agents and clients recorded evidence, written findings and explanations. (155) |
| `/realtors` | body | none | Under the agent FAQ: "Sharing this with a buyer? Read why buyers get a sewer inspection before closing" linking to `/resources/home-buying-sewer-inspection` |
| `/about` | title | About PSI: Independent Sewer Inspection Findings (78, brand named twice) | About Our Independent Inspections (63) |
| `/services` | title | Sewer, Drain and Pump Inspection Services (71) | Sewer, Drain and Pump Inspections (63) |
| `/services` | description | PSI sewer, drain and pump inspections, video reports and separately approved hydro jetting. Optional cleaning, maintenance and qualifying repairs through Indiana Drain Company. (176) | PSI sewer, drain and pump inspections, video reports and separately approved hydro jetting. Cleaning and qualifying repairs through Indiana Drain Company. (154) |
| `/areas` | title | Sewer Inspection Service Areas in Central Indiana (79) | Sewer Inspection Service Areas (60) |
| `/faq` | title | Sewer Camera Inspection Questions and Answers (75) | Sewer Inspection FAQ (50) |
| `/resources` | title | Sewer Camera Inspection Guides and Resources (74) | Sewer Inspection Guides (53) |
| `/locating` | title | Private Utility and Sewer Line Locating (69) | Sewer and Utility Line Locating (61) |
| `/video-review` | title | Free Sewer Camera Video Second Opinion (68) | Free Sewer Video Second Opinion (61) |
| `/video-review` | description | …No inspection or repair purchase is required. (160) | …No inspection or repair purchase needed. (155) |
| `/support` | title | Inspection Reports and Customer Support (69) | Customer Support and Reports (58) |
| `/support` | description | …Contact Precision Sewer Inspections at (317) 620-3858 or booking@precisionsewerinspections.com. (156) | …Contact PSI at (317) 620-3858 or booking@precisionsewerinspections.com. (135) |
| `/contact` | description | …review available appointments and provide property and contact details… (158) | …review open appointments and enter property and contact details… (154) |
| `/contractors/lateral-lining-inspections` | description | …Call PSI at (317) 620-3858 to discuss your project. (156) | …Call PSI at (317) 620-3858 about your project. (151) |
| `/inspection-and-service` | description | Understand how PSI… (156) | Learn how PSI… (151) |
| 5 guides | title tag only (new optional `seoTitle` front matter; the H1, Article headline and `llms.txt` keep the full title) | Buying a Home? Why You Need a Sewer Inspection Before Closing (91) · Why Sewer Inspections Matter: Protecting Your Home Investment (91) · 5 Common Sewer Problems in Central Indiana Homes (78) · What to Expect During a Sewer Scope Inspection (76) · Sewer Line Maintenance: 7 Tips Every Homeowner Should Know (88) | Sewer Scope Before Buying a House (63) · Why Sewer Inspections Matter (58) · Sewer Problems in Central Indiana (63) · What to Expect at a Sewer Scope (61) · Sewer Line Maintenance Tips (57) |
| `why-sewer-inspections-matter` | body link | `https://www.precisionsewerinspections.com` (one extra redirect) | `https://precisionsewerinspections.com` |
| `llms.txt` | Core pages | no `/realtors` line | "Realtors and Home Buyers" line in the page's own words (HD video, written report within one business day) |
| `home-buying-sewer-inspection` | body, repair costs | Unsourced "Central Indiana" ranges (root removal $300-$600, spot repair $1,500-$4,000, lining $4,000-$15,000, replacement $8,000-$25,000+); "$159 ... less than 1% of even the cheapest repair option" (false: $159 is about half of $300); "save you tens of thousands of dollars" | HomeGuide's national figures, linked (snaking $200-$500; repairs $150-$3,800; lining $90-$250 per foot; 40-foot replacement $2,000-$10,000, $50-$250 per foot; read 2026-12-21); "$159 ... less than the cheapest clearing job on the list and a small fraction of a lining or replacement job"; "save you thousands of dollars" |
| `why-sewer-inspections-matter` | body | "property damage costing $10,000 to $25,000 or more in repairs" (unsourced) | "property damage and repairs that cost thousands of dollars" |

Open Graph and Twitter values follow the same text (`lib/page-metadata.ts`). Each page's `WebPage` JSON-LD name follows its title.

Pre-flight: no new fact, price, review, area or address. No new link to Indiana Drain Company, and the existing ones are unchanged. No PSI title or H1 targets drain cleaning, clogged main line, hydro jetting or trenchless. Every description is 155 characters or fewer.

### Checked and left alone (PROBED 2026-12-21, production and code)

- Each of the 33 sitemap pages has one H1 and a self-referencing canonical. `/index` canonicalises to `/`.
- JSON-LD parses on all 33 pages. No `AggregateRating`, `Review` or `streetAddress` appears. Every page below the home page has a `BreadcrumbList`. `WebSite`, `Service`/`Offer` and `areaServed` (13 cities) are present.
- The 33 sitemap URLs each return 200 with no redirect. `robots.txt` allows `*` and the 16 named AI crawlers.
- `http://`, `www.` and the singular domain each reach the canonical host in one 308. `http://www.` takes two hops because Vercel upgrades to HTTPS first; this cannot be changed in code.
- All 43 internal link targets return 200. Every page links to `/contact`, and the only phone link is `tel:3176203858`.
- GA4 `G-7SQJSKFHXC` is in the live bundle (audit section 1).
- FAQPage markup matches the visible text. Nothing claims a rich result.

### Owner questions this packet adds (others are in P-5, P-6 and the audit)

1. `/inspection-and-service` names the brand twice ("PSI Inspections and Indiana Drain Company Services | Precision Sewer Inspections", 80 characters), and the business JSON-LD reuses that name. This is the page that discloses the PSI and IDC relationship, so its wording was left to you.
2. The home H1 "Clear answers. A clearer way forward." names no service or place, and `/inspection-and-service` uses the same H1. May the home H1 name the service, for example "Sewer Scope Inspections in Central Indiana"?
3. Answered in this packet: the buyer guide's repair ranges had no source and one comparison was false, so they now quote HomeGuide's linked national figures (table above). If PSI has its own local repair figures it wants to use, say so.

```
specialist: search-content-and-pages
state: Verified
deliverable: docs/marketing/change-packets-2026-12-21.md; PR #42, merged 2026-12-21
evidence: titles, descriptions, H1s, JSON-LD, links PROBED 2026-12-21 on production; lengths counted from the built pages
blocker: none; released by owner merge ahead of the hold date. Live read-back PROBED 2026-12-21 12:50 AM EST: 37 sitemap pages 200, new titles present
next: look again 2027-01-18; P-6 (home and city titles) stays held; owner questions 1 and 2 remain open
```
