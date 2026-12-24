# Business profile: Precision Sewer Inspections

Filled 2026-12-20 from the agnostic package's `shared/BUSINESS-PROFILE.md`. Sources: the live site (read 2026-12-20), the repository source that renders it, and the Google Business Profile read in the owner's signed-in browser on Mac-mini.local (2026-12-20). A line marked UNKNOWN has no published source.

## The business

- Name exactly as customers see it: Precision Sewer Inspections (final S). Registered name on the BBB profile: Precision Sewer Inspection LLC.
- Website address: https://precisionsewerinspections.com (no `www`; `www` redirects with a 308).
- What it sells:
  - Sewer camera inspection (sewer scope) with HD video and written findings: $159 with cleanout access, $209 with roof vent access, $224 with toilet pull access
  - Add-ons at published prices: same-day report $39, crawl space access $30, cleanout cap replacement $50, additional cleanout inspection $129
  - Commercial and multi-unit inspections (custom quote); brokerage and investor volume packages
  - Pre- and post-lining camera documentation for contractors
  - Private utility and sewer line locating
  - Free second opinion on existing sewer camera video
- What it does not do: repairs. Optional cleaning, maintenance and qualifying repairs are quoted separately through the sister company, Indiana Drain Company (shared ownership, disclosed on the site).
- Where it serves customers: Central Indiana. Thirteen city pages: Indianapolis, Carmel, Fishers, Noblesville, Greenwood, Avon, Plainfield, Brownsburg, Zionsville, Geist, Westfield, Franklin, Greenfield. Google Business Profile service area: Boone, Marion, Morgan, Shelby, Hancock, Johnson, Hamilton and Hendricks counties.
- Is the street address shown to the public? No. Service-area business; the profile reads "No location; deliveries and home services only". The site and its structured data show the locality only.
- Phone customers should call: (317) 620-3858. The same number is published on indianadraincompany.com, so a call cannot be attributed to one brand by number alone.
- Other ways customers make contact: online booking with payment at `/contact`; booking@precisionsewerinspections.com; the second-opinion form at `/video-review`.
- Hours: open 24 hours, seven days (owner, 2026-12-20). Calls are answered and returned at any hour and the website takes bookings at any hour. Scheduled appointments use the set time slots in the booking form; emergency or other arrangements are made by phone at any time. The Google Business Profile shows "Open 24 hours" every day.

## People and approval

- Owner who approves every change: the owner, who merges every pull request.
- Who else the team may contact: no one.
- Who does hands-on work: Ryan, Lead Inspector (named on the site).

## Search goals

- Tracked searches (branded package, PSI list): sewer scope Indianapolis; sewer inspection in each of the 13 markets; sewer scope before buying house; camera sewer inspection cost.
- Lane (branded package): transaction-side sewer scope and camera inspection for buyers, sellers and realtors. Inspection only.
- Fence (branded package): PSI owns transaction intent; Indiana Drain Company owns symptom intent (clogged drain, main line, hydro jetting, trenchless). "Sewer camera inspection {city}" with no transaction or symptom context is contested and is the owner's call. Water heater, repipe, sump pump, fixture, gas line and generic "plumber near me" belong to Simple Man Plumbing.
- Firewall (branded package): no copy, phone, offer, keyword target or review reply moves between brands without the owner's approval of that exact connection. The published PSI/IDC referral stays.
- Competitors the owner watches: UNKNOWN.
- What a lead is: a paid online booking, a phone call, or a second-opinion request.
- Where outcomes are recorded: bookings and contact submissions in the site's admin; Analytics key events `booking_start`, `booking_confirmed`, `payment_confirmed`, `phone_click`, `video_review_request` (in the site since 2026-12-15).

## Voice and claims

- Voice: plain and factual; states what was seen and what could not be seen ("we do not describe an unseen section as clear").
- Facts that may be stated publicly (each is on the live site): InterNACHI Member; Fully Insured; published prices above; HD video; written findings; one-business-day delivery; phone consultation; BBB accredited (profile linked in structured data).
- Must never be claimed or mentioned: any rating or review count in markup; a street address; any individual plumbing partner (owner decision 2026-12-17); any claim about a section of pipe that was not seen; another brand's services as PSI's own.

## Connections (probed 2026-12-20; the Search Console, Business Profile API and rank tracking rows probed again 2026-12-23)

| Source | State | Evidence | Next step |
| --- | --- | --- | --- |
| Search Console property | Connected | Probed 2026-12-23 through the owner's own Google access tool (`google-auth`, on the owner's server): a Domain property for `precisionsewerinspections.com` exists with owner permission, and a query for 2026-11-23 to 2026-12-20 returned 30 clicks, 6,270 impressions and an average position of 31.4. The 2026-12-20 entry said "Missing" because only the analytics connector was checked. A Domain property is verified by DNS, so `GOOGLE_SITE_VERIFICATION` is not needed | Assistant: run the query-based checks the audit could not (F-7) |
| Google Business Profile (manager access) | Connected | Profile read signed in: verified; fields, reviews, performance and review link returned | None |
| Business Profile API access for a data tool | Connected | Probed 2026-12-23 through `google-auth`: Google's posts, reviews, performance, verification and account services each answered for PSI's profile (15 reviews, 2 live posts and 1 scheduled post listed). The owner asked Google for API access that morning and the services answered the same afternoon; Google's written reply had not arrived. Posts are published and scheduled with the tool's `gbp-post` command, so the analytics connector is no longer needed for them | None. The exact text, image, button and link of each post still need the owner's approval first |
| Analytics property | Connected | The PSI property returned sessions for 2026-11-23 to 2026-12-20; the live site loads tag `G-7SQJSKFHXC` and sent a `phone_click` hit in a blocked test | None |
| Bing Webmaster Tools | Connected | Site verified 2026-12-20, sitemap submitted | Read index coverage after 2026-12-27 |
| Rank tracking for the tracked list | Missing | None configured. Search Console now returns average position (31.4 across the site for 2026-11-23 to 2026-12-20), but no per-query list has been set up | Assistant: read position per tracked query from Search Console |

## Settings the owner has chosen

- Review and report schedule: none set. The package's default look-again dates are used in `CHANGE-LOG.md`.
- Alerts: none set.
- When approved changes apply: site changes on the owner's merge; profile changes when the owner approves the exact packet.
