# Handoff, 2026-12-20 10:50 PM (America/Indiana/Indianapolis)

## Owner instructions
Original (2026-12-16): pull live production; improve Google ranking, SEO, GEO, backlinks and AI visibility with no regression; get a Bing Maps entry and Reddit visibility; say what works and must stay, what can be done autonomously with receipts and a ledger, and what insurances help.

Release (2026-12-16): this repository, `LegacyAI-FloydsLabs/PSILIVE`, is production. Apply the prepared patch, name this repository in the tools, add `SSOT.md` and the release documents, send second-opinion requests to a separate staff address from `SECOND_OPINION_NOTIFY_EMAIL` with no address in code, open one pull request, verify, do not merge.

Latest (2026-12-16, after the merge): correct the documents in their own pull request, separate from the Next.js upgrade; do whatever else can be done to improve the site's visibility.

Team photos (2026-12-17): use the owner-supplied images for the hero and an About team section; remove Dave (PSI has more than one plumbing partner and shows no favoritism); make Ryan's title match on the About page.

Marketing packages (2026-12-20): use the new marketing folders in Google Drive; apply the agnostic package and the PSI-applicable parts of the branded one; update PSI's marketing accordingly. Also on 2026-12-20: complete the Bing sign-up for PSI and LegacyAI.space through the owner's browser; test the second-opinion email.

## Permissions
Push branches and open pull requests to `main`. No permission to merge, to change `main` directly, or to change Vercel settings. The owner merges. The owner's signed-in browser on the Mac mini may be used for set-up the owner asks for. Nothing goes onto the Google Business Profile or a listing without the owner's approval of the exact change (the packages' rule).

## Decisions (dated)
- 2026-12-20: hours are 24/7. Calls are answered and returned at any hour and the website takes bookings at any hour; scheduled appointments keep the set slots; emergency or other arrangements are made by phone at any time (owner). Site line becomes "Call or Book Online 24/7" and the business structured data gains opening hours, in a pull request the owner releases by merging.
- 2026-12-21: images for the profile posts come from the website or the Google Business Profile, not the Drive job photos (owner; corrects the reading of the 2026-12-20 instruction).
- 2026-12-16: Only additive changes; business schema, robots.txt, llms.txt, titles and copy untouched.
- 2026-12-16: No new articles and no `sameAs` additions without owner-confirmed facts.
- 2026-12-16: The staff copy is one extra message that reuses the existing admin notification body. An unset or invalid variable never fails the customer's request.
- 2026-12-16: The owner merged PR #33 at 2:40 PM while the Codex security review was still running.
- 2026-12-16: Document corrections, the next visibility batch and the Next.js upgrade each get their own pull request.
- 2026-12-16: The owner merged PR #34 (documents) and PR #35 (visibility batch 2) at 6:15 PM.
- 2026-12-17: The owner merged PR #36 (hero photo and team section) at 8:37 AM. Ryan's card title set to "Lead Inspector" to match the existing section (assistant's reading of "make it match").
- 2026-12-17: No partner is singled out: no reciprocal links to individual partner sites.

- 2026-12-20: The owner merged PR #40 (Bing records) and PR #41 (marketing records), and approved packets P-1 and P-2.
- 2026-12-20: The marketing packages are applied as records and drafts in `docs/marketing/`; their agent prompts are not installed in this repository. Title changes (packet P-6) are held until 2027-01-13 under LEDGER section 6 item 3.
- 2026-12-21: Packet P-8 (PR #42) was merged by the owner ahead of that hold date and is live. Assistant recommendation, open to the owner: keep it released. The hold protected measurement only, the release also corrected unsourced repair-cost figures, and a revert would change the titles a second time. P-6 (home and city titles) stays held.

## Facts (provenance)
`SSOT.md` at the repository root and LEDGER section 1.

## Evidence pointers
`EVIDENCE.md`; `baseline-2026-12-21.json`; PRs #33, #35, #36, #38, #39, #40, #46; `docs/marketing/` (audit, packets, change log).

Posts and the owner's own platform (2026-12-23): "I approve P3 and P4. Post them." Then: stop scripting the browser and use the `google-auth` platform on the owner's server; the analytics connector's trial is ending and the owner is building a platform that does the same work without it; "turn on the posting API in your Google Cloud project and add the posting command to google-auth on inference", and turn on everything else needed at the same time.

## Remaining work
- R12, added 2026-12-23: P-3 is live. P-4 went live on 2026-12-28 at 9:00 AM Eastern (read back 9:25 AM EST; row added to `CHANGE-LOG.md`). Look at P-3 again on 2026-12-30 and P-4 on 2027-01-04. Run the Search Console checks the audit could not (F-7); the property is readable through `google-auth`. That tool's Google sign-in lapses every 7 days. It was renewed on 2026-12-27 at 2:26 PM EST by the assistant, on the owner's instruction, through Chrome on the owner's Mac; the next renewal is due before 2027-01-03 2:26 PM EST.
- R4: closed as not needed, 2026-12-23. Search Console holds a Domain property for the site, verified by DNS, so no `GOOGLE_SITE_VERIFICATION` code is required. (IndexNow sent 2026-12-17; Bing tag live and Bing Webmaster Tools verified 2026-12-20.)
- R11: a labelled test on 2026-12-20 delivered the staff copy to the owner's inbox; the second address's delivery is for its holder to confirm. The test record can be deleted in the admin.
- R12: P-1 and P-2 were approved and applied on 2026-12-20 and both were accepted by Google (read back on a fresh load). P-3 and P-4 were approved on 2026-12-23 (see the line above). Packets P-6 and P-7 in `docs/marketing/change-packets-2026-12-20.md` wait for the owner. Bing Places still to be re-synced after P-1. Look-again dates are in `docs/marketing/CHANGE-LOG.md` (first: 2027-01-01).
- R5: confirm the Bing Places listing shows as Published (imported and verified 2026-12-20; Bing gives 7 to 12 days). R6 Reddit, R7 listing corrections.
- Three high `npm audit` findings remain (prisma, `@prisma/config`, `effect`); the only offered fix is a breaking downgrade. (Next.js 16.5.2 released in PR #39.)

## Blockers
- EXTERNAL_AUTHORITY: owner sign-ins for the other listings and Reddit (R6, R7).

Cleared 2026-12-23: the two Search Console blockers. The property exists and is readable (see `docs/marketing/BUSINESS-PROFILE.md`, connection table).

## Next action
Assistant: renew the `google-auth` sign-in before 2027-01-03 2:26 PM EST; look at P-3 again on 2026-12-30 and P-4 on 2027-01-04; run the Search Console checks (F-7); re-sync Bing Places; check Bing Places for Published about 2027-01-01 and Bing Webmaster Tools coverage after 2026-12-27.

## What could not be verified
- Why AI assistants recommend the site (no referral or citation data reachable).
- Whether Bing indexes the site (Bing Webmaster Tools is now verified; data takes days to appear).
- Apple Maps and Indiana Secretary of State records. (The Google Business Profile was read on 2026-12-20.)
- Delivery of the staff copy to the second staff address (the first was seen on 2026-12-20).
- Search rankings, queries and click-through per page and per query. Search Console became readable on 2026-12-23 and gave site totals only (30 clicks, 6,270 impressions, average position 31.4 for 2026-11-23 to 2026-12-20); the breakdowns have not been read. Google's written answer to the API access request of 2026-12-23 (the services answer; no reply had arrived). (P-4 published on 2026-12-28 as scheduled.) The split of profile interactions by type and the profile's services list (the panels did not open).
- The Codex security review result for PR #33 (never reported), and for the final commits of PRs #35 and #36.
- Each pictured person's permission (owner's responsibility; the owner merged PR #36).
- Fleet room briefing on `inference` (not reachable from this cloud container).

Completion decision: NOT COMPLETE. R1, R2, R3, R8, R9, R10 pass (R1 and R3 re-run after PRs #35 and #36). R4 passes for the release itself with the ownership tags open; the IndexNow submission was sent 2026-12-17. R11 passes in test and is open for live delivery. R5 to R7 are open.
