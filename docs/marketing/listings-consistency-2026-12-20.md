# Listings consistency: Precision Sewer Inspections, 2026-12-20

State: Draft complete. Nothing on any listing was changed.

The package's listings rule: every public listing shows the same name, phone, website and hours as the Google Business Profile, and a hidden address stays hidden everywhere.

## The correct record

Anchored on the verified Google Business Profile, read signed in on 2026-12-20 (PROBED), and the live site.

| Field | Correct value |
| --- | --- |
| Name | Precision Sewer Inspections |
| Phone | (317) 620-3858 |
| Website | https://precisionsewerinspections.com/ (no `www`) |
| Address | Hidden. Service-area business: Boone, Marion, Morgan, Shelby, Hancock, Johnson, Hamilton and Hendricks counties |
| Hours | The profile says open 24 hours, seven days. Not confirmed by the owner (change packet P-5) |
| Category | Home inspector (profile); sewer camera inspection in plain words |
| What it does | Sewer camera inspections only. PSI does not perform repairs; cleaning and repair are quoted separately through the sister company, only on request |

## Listing by listing

| Listing | Last read | What it shows | Against the record | Action | Who |
| --- | --- | --- | --- | --- | --- |
| Google Business Profile | 2026-12-20, signed in (PROBED) | Name, phone, service area correct; website on `www`; description cut off and name misspelled | Website and description differ | Packets P-1 and P-2 | Assistant, after approval |
| Bing Places | 2026-12-20 (PROBED: imported from Google, publishing in 7 to 12 days) | A copy of the Google profile | Carries the same description (INFERRED) | Re-sync after P-1; check Published about 2027-01-01 | Assistant |
| BBB | 2026-12-16, page read | Precision Sewer Inspection LLC (the legal name), Indianapolis, accredited | Legal name is correct for BBB | None | None |
| Yelp | 2026-12-20, search snippet only | Description begins "Precision Sewer Inspection provides", the same text as the Google profile | Name misspelled in the description | Replace the description with the P-1 text once approved | Owner sign-in |
| Nextdoor | 2026-12-16, page and snippet | A street address; hours midnight to 11:45 PM | Address should be hidden; hours differ | Packet P-7 | Owner sign-in |
| MapQuest | 2026-12-16, page read | Unclaimed; open 24 hours; "no upselling" | Hours match the profile; description is not PSI's wording | Claim, then use the P-1 text | Owner sign-in |
| Yahoo Local | 2026-12-16, page read | Unverified; open 24 hours; website on `www` | Hours match the profile; website differs | Claim, set the website without `www` | Owner sign-in |
| Bizapedia and similar company-record sites | 2026-12-20, search result only | The registered office address from the state's public record | A public record, not a listing PSI controls | None. Noted so it is not mistaken for a leak | None |
| Apple Maps, Facebook, LinkedIn, Angi, Thumbtack, Yellow Pages | 2026-12-16 | Not found | No listing | Creating one is a new account: the owner's decision, not proposed here | Owner |

## Correction to the earlier record

`docs/seo/LEDGER.md` section 5 (2026-12-16) said to "correct hours" on MapQuest and Yahoo, written before the Google profile could be read. The profile itself says open 24 hours, so those two agree with it. The open question is whether 24 hours is right at all (P-5). The LEDGER rows were corrected in place on 2026-12-20.

## Order of work

1. P-5: the owner states the hours. Every listing then gets one value.
2. P-1 applied on Google; Bing re-synced.
3. Nextdoor address (P-7), because it is the only listing that shows what the business hides.
4. Yelp, MapQuest and Yahoo descriptions and website, each as its own packet at the time, with the page re-read first.

```
specialist: search-listings
state: Draft complete
deliverable: docs/marketing/listings-consistency-2026-12-20.md
evidence: Google and Bing PROBED 2026-12-20; Yelp snippet 2026-12-20; others read 2026-12-16 and not re-read
blocker: MISSING_ACCESS for Yelp, Nextdoor, MapQuest and Yahoo (owner sign-ins); MISSING_FACT hours
next: after the owner answers P-5 and approves P-1, re-read each listing and write its packet
```
