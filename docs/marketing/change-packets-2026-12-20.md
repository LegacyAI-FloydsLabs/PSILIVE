# Change packets: Precision Sewer Inspections, 2026-12-20

Drafts for the findings in `search-health-audit-2026-12-20.md`. The State column says which packets are live. Each packet is one change, shown as exact before and after. A packet is applied only after the owner approves that exact text, then read back and logged in `CHANGE-LOG.md`.

Google rules relied on are from the packages' `shared/GOOGLE-FACTS.md` (each checked 2026-12-18): no additions to the business name; post types Update, Offer and Event; no phone number in post text (use the button); links to the business's own site; no review or rating markup on the business's own pages. Every fact in the "after" text is on the live site today.

| Packet | Finding | Surface | State |
| --- | --- | --- | --- |
| P-1 | F-1 | Google Business Profile, description | Applied 2026-12-20; Google accepted it (read back) |
| P-2 | F-6 | Google Business Profile, website link | Applied 2026-12-20; Google accepted it (read back) |
| P-3 | F-10 | Google Business Profile, post (home buyers) | Approved and published 2026-12-23; Google reports it live (read back) |
| P-4 | F-10 | Google Business Profile, post (second opinion) | Approved 2026-12-23; published by Google 2026-12-28 9:00 AM Eastern; Google reports it live (read back) |
| P-5 | F-2 | Hours on the profile and the site | Verified: profile already correct; site released in PR #44 |
| P-6 | F-4, F-5 | Site titles | Draft complete, held until 2027-01-13 |
| P-7 | F-3 | Nextdoor listing, address and hours | Draft complete, needs the owner's sign-in |

## P-1: profile description

```
company: Precision Sewer Inspections
surface: gbp-profile
target: the verified PSI profile (Business Profile Manager, signed in)
access_route: supervised browser on Mac-mini.local
field_changes:
 - field: description
   before: Precision Sewer Inspection provides professional sewer camera inspections and sewer scope inspections for homeowners, home buyers, and real estate professionals throughout Indianapolis and surrounding counties. Our sewer line inspections help identify root intrusion, cracked or collapsed pipes, blockages, and other hidden sewer problems before they become costly repairs. Because we specialize strictly in sewer inspections and do not perform repairs, our inspections are unbiased and focused on clearly explaining the true condition of the sewer line. Many inspections confirm sewer systems are functioning properly, giving buyers and homeowners confidence in the condition of their sewer line. We proudly serve Marion, Hamilton, Hendricks, Johnso
   after: Precision Sewer Inspections provides sewer camera inspections (sewer scopes) for home buyers, sellers, homeowners, real estate agents, property managers and contractors in Indianapolis and Central Indiana. A standard sewer scope with cleanout access is $159 and includes HD video, written findings in plain language, delivery within one business day and a phone consultation. We record what is visible in the accessible line and explain the limits of every inspection. PSI does not perform repairs. Optional cleaning and repair are quoted separately through our sister company, Indiana Drain Company, only if you ask. InterNACHI member, fully insured. Serving Marion, Hamilton, Hendricks, Johnson, Hancock, Boone, Morgan and Shelby counties.
evidence: audit F-1. The before text was read from the profile on 2026-12-20 and is 750 characters, ending mid-word; the after text is 741.
approval: owner, 2026-12-20 (exact text approved in the session)
write_status: applied 2026-12-20 11:08 PM EST through the signed-in browser on Mac-mini.local
read_back_verified: yes. Google first showed the edit as pending review, then showed the new text as the description (11:10 PM EST)
measure_to_watch: profile interactions per month (baseline: 4 to 13, July to December 2026)
look_again_on: 28 days after applying
rollback: restore the before text
state: Verified
```

Pre-flight: name spelled with the final S; no phone, link or offer in the text; every fact is on the live site (price and inclusions on `/pricing`, sister company on `/inspection-and-service`, InterNACHI and insurance on the home page); nothing from another brand except the published PSI/IDC relationship; the eight counties are the profile's own service area. This states facts for Google's Ask feature (price, what is included, delivery time, who does repairs). It does not control what that feature says.

Difference to note: the current text calls the inspections "unbiased". The draft drops the word and states the relationship with Indiana Drain Company instead, as the site does.

## P-2: profile website link

```
company: Precision Sewer Inspections
surface: gbp-profile
field_changes:
 - field: website
   before: https://www.precisionsewerinspections.com/
   after: https://precisionsewerinspections.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp-profile
evidence: audit F-6. The www address answers with a 308 redirect; visits from the profile arrive in Analytics as plain google / organic.
approval: owner, 2026-12-20 (exact address approved in the session)
write_status: applied 2026-12-20 11:10 PM EST through the signed-in browser on Mac-mini.local
read_back_verified: yes. Google first showed the edit as pending review; a fresh load of the profile at 11:16 PM EST showed the new address alone in the website field
measure_to_watch: Analytics sessions with campaign gbp-profile (baseline: not measurable today)
look_again_on: 28 days after applying
rollback: restore the before address
state: Verified
```

Pre-flight: the after address returns 200 on the canonical host; the page's canonical tag still points to the bare home page, so the tag adds no duplicate page. The profile's "Appointments" link shows `precisionsewerinspections.com`; its full address was not read, so it is not changed in this packet.

## P-3: post for home buyers

```
surface: gbp-post
type: Update
text: Buying a home in Central Indiana? A sewer scope shows the condition of the accessible sewer line before you close. Precision Sewer Inspections records HD video, writes up the findings in plain language and delivers them within one business day. A standard scope with cleanout access is $159. We tell you what we saw and what we could not see. Book online and choose your appointment time.
button: Book
link: https://precisionsewerinspections.com/contact?utm_source=google&utm_medium=organic&utm_campaign=gbp-post-2026-12-home-buyers
media: the website's home page photo, `public/images/tech_hero.jpg` (owner instruction 2026-12-21: use images from the website or the Google Business Profile, not the Drive job photos)
proposed_time: UNKNOWN. The profile has too few interactions per day to derive a best time; any weekday morning
approval: owner, 2026-12-23 ("I approve P3 and P4. Post them.")
published: 2026-12-23 12:09 PM EST, through the analytics connector's publishing tool
read_back: 2026-12-23 1:50 PM EST, from Google's posts list: live, with this text, the Book button, this link and one photo
measure_to_watch: sessions with this campaign tag; profile interactions in the following 7 days
look_again_on: 2026-12-30
state: Applied
```

388 characters. No phone number in the text. Facts: `/pricing`, `/contact`.

## P-4: post for the free second opinion

```
surface: gbp-post
type: Update
text: Already have sewer camera video from another company? Send it to Precision Sewer Inspections for a free second opinion. We explain what is visible in the footage and what the footage cannot show. No inspection or repair purchase is required.
button: Learn more
link: https://precisionsewerinspections.com/video-review?utm_source=google&utm_medium=organic&utm_campaign=gbp-post-2026-12-second-opinion
media: the company logo from the website, `public/og-image.png` (owner instruction 2026-12-21, as above)
proposed_time: one week after P-3
approval: owner, 2026-12-23 ("I approve P3 and P4. Post them.")
scheduled_for: 2026-12-28 9:00 AM Eastern. Brought forward from one week after P-3 so it did not depend on the analytics connector's trial, which ends 2026-12-29
scheduled_through: the owner's own Google access tool (`gbp-post`), 2026-12-23 1:56 PM EST. Google holds the post until its time; the earlier copy in the analytics connector was cancelled the same minute, so one copy exists
read_back: 2026-12-23 1:57 PM EST, from Google's posts list: scheduled for 2026-12-28 14:00 UTC, with this text, the Learn more button, this link and one photo
measure_to_watch: sessions with this campaign tag; second-opinion requests in the following 7 days
published: 2026-12-28 9:00 AM Eastern, by Google at the scheduled time
read_back_live: 2026-12-28 9:25 AM EST, from Google's posts list: live, one copy, with this text, the Learn more button, this link and one photo
look_again_on: 2027-01-04
state: Applied
```

241 characters. Facts: `/video-review`. Two posts a week apart, not a batch.

## P-5: hours

Fact received from the owner on 2026-12-20: calls are answered and returned at any hour, the website takes bookings at any hour, scheduled appointments keep the set time slots shown in the booking form, and emergency or other arrangements are made by phone at any time.

The Google Business Profile already says open 24 hours on all seven days, which matches. Nothing changes on the profile.

```
company: Precision Sewer Inspections
surface: website
target: home page closing section, /contact, business structured data on every page
field_changes:
 - field: availability line (home closing section and /contact)
   before: Available 7 Days a Week
   after: Call or Book Online 24/7
 - field: Spanish availability line
   before: Disponible los 7 Días de la Semana
   after: Llame o Reserve en Línea 24/7
 - field: business structured data, openingHoursSpecification
   before: absent
   after: Monday to Sunday, 00:00 to 23:59
 - field: scheduled appointment slots
   before: five daily slots, 7:00 AM to 7:30 PM
   after: unchanged
evidence: audit F-2; owner statements 2026-12-20
approval: owner, by merging PR #44 on 2026-12-20
write_status: released 2026-12-20 11:45 PM EST, production deployment `dpl_Hriy8f4LqYem653tyZFDTe551ATn`
read_back_verified: yes. Live home page and /contact show the new line; home page JSON-LD holds the opening hours (2026-12-20 11:55 PM EST)
measure_to_watch: none; this is a consistency fix
look_again_on: 28 days after release
rollback: revert the commit
state: Verified
```

## P-6: site titles (held)

Before and after for the pages whose main search is a tracked "sewer scope" search. The descriptions, headings and page text stay as they are.

| Page | Before | After |
| --- | --- | --- |
| `/` | Indianapolis Sewer Camera Inspections \| Precision Sewer Inspections | Sewer Scope Inspection in Indianapolis \| Precision Sewer Inspections |
| `/realtors` | Sewer Camera Inspections for Real Estate Transactions \| Precision Sewer Inspections | Sewer Scope for Home Buyers and Realtors \| Precision Sewer Inspections |
| `/sewer-inspection/{city}` (13 pages) | Sewer Camera Inspection in {City}, IN \| Precision Sewer Inspections | Sewer Scope Inspection in {City}, IN \| Precision Sewer Inspections |

```
surface: site-metadata
evidence: audit F-4 and F-5. "sewer scope inspection" is the only search term the profile reports at 15 or more; "sewer scope Indianapolis" is the first tracked search; no title or main heading on these pages contains "sewer scope".
approval: pending
measure_to_watch: Search Console clicks and impressions for queries containing "sewer scope", per page
look_again_on: 28 days after release
rollback: revert the pull request
state: Draft complete, not scheduled
```

Why it is held, not opened as a pull request now:

1. `docs/seo/LEDGER.md` section 6 set a four-week hold on titles and copy after the 2026-12-16 release so its effect can be read. The hold ends 2027-01-13.
2. The package requires a query record before a title is rewritten. The profile's search terms are a small sample; Search Console is the proper record and had not been read when this was drafted (it became readable on 2026-12-23; see F-7 and the connection table).
3. Moving the city titles off "sewer camera inspection" settles the contested phrase in PSI's favour on the transaction term. That is the owner's decision under the branded package's fence rule (F-5).

When released it goes through `AGENTS.md`: pull request to `main`, Preview, `seo-snapshot.mjs compare` flagging only these fifteen titles, `verify-preview.mjs`, the owner's merge, then a new baseline.

## P-7: Nextdoor street address

```
company: Precision Sewer Inspections
surface: listing (Nextdoor business page)
access_route: the owner signs in to Nextdoor; no route from here
field_changes:
 - field: address
   before: a street address is shown (read 2026-12-16; not re-read)
   after: no street address; service area only, as on the Google profile
 - field: hours
   before: midnight to 11:45 PM
   after: open 24 hours, seven days (P-5)
evidence: audit F-3; listings-consistency-2026-12-20.md
approval: pending
write_status: not-attempted
measure_to_watch: none; this is a consistency and privacy fix
look_again_on: 28 days after applying (re-read the page)
state: Draft complete
blocker: MISSING_ACCESS: Nextdoor sign-in is the owner's
```

## Follow-on, no separate approval needed: Bing Places

Bing Places imported the listing from the Google profile on 2026-12-20, so it carries the P-1 "before" text (INFERRED from the import; the Bing description field was not read). After P-1 is applied and read back, Bing Places is re-synced from Google and its field read back. It changes nothing that P-1 did not already approve.

## Receipt

```
specialists: search-profile-and-reviews, search-content-and-pages, search-listings
state: Draft complete
deliverable: docs/marketing/change-packets-2026-12-20.md
evidence: before values PROBED 2026-12-20 (profile, signed in; live site); P-7 before read 2026-12-16; Bing text INFERRED
blocker: P-7 MISSING_ACCESS (Nextdoor sign-in)
next: re-sync Bing Places; look at P-3 again on 2026-12-30 and P-4 on 2027-01-04
```
