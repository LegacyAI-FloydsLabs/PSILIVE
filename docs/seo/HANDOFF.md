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

## Remaining work
- R4: `GOOGLE_SITE_VERIFICATION` only, once a Search Console code exists. (IndexNow sent 2026-12-17; Bing tag live and Bing Webmaster Tools verified 2026-12-20.)
- R11: a labelled test on 2026-12-20 delivered the staff copy to the owner's inbox; the second address's delivery is for its holder to confirm. The test record can be deleted in the admin.
- R12: P-1 and P-2 were approved and applied on 2026-12-20 and both were accepted by Google (read back on a fresh load). Packets P-3 to P-7 in `docs/marketing/change-packets-2026-12-20.md` wait for the owner. Bing Places still to be re-synced after P-1. Look-again dates are in `docs/marketing/CHANGE-LOG.md` (first: 2027-01-01).
- R5: confirm the Bing Places listing shows as Published (imported and verified 2026-12-20; Bing gives 7 to 12 days). R6 Reddit, R7 listing corrections.
- Three high `npm audit` findings remain (prisma, `@prisma/config`, `effect`); the only offered fix is a breaking downgrade. (Next.js 16.5.2 released in PR #39.)

## Blockers
- EXTERNAL_AUTHORITY: a Search Console verification code for `GOOGLE_SITE_VERIFICATION` (R4).
- EXTERNAL_AUTHORITY: owner sign-ins for the other listings and Reddit (R6, R7).

- EXTERNAL_AUTHORITY: connect Search Console (audit F-7).

## Next action
Owner: approve the two posts with the chosen website images (P-3, P-4), connect Search Console. Assistant: re-sync Bing Places; check Bing Places for Published about 2027-01-01 and Bing Webmaster Tools coverage after 2026-12-27.

## What could not be verified
- Why AI assistants recommend the site (no referral or citation data reachable).
- Whether Bing indexes the site (Bing Webmaster Tools is now verified; data takes days to appear).
- Apple Maps and Indiana Secretary of State records. (The Google Business Profile was read on 2026-12-20.)
- Delivery of the staff copy to the second staff address (the first was seen on 2026-12-20).
- Search rankings, queries and click-through (no Search Console). The split of profile interactions by type and the profile's services list (the panels did not open).
- The Codex security review result for PR #33 (never reported), and for the final commits of PRs #35 and #36.
- Each pictured person's permission (owner's responsibility; the owner merged PR #36).
- Fleet room briefing on `inference` (not reachable from this cloud container).

Completion decision: NOT COMPLETE. R1, R2, R3, R8, R9, R10 pass (R1 and R3 re-run after PRs #35 and #36). R4 passes for the release itself with the ownership tags open; the IndexNow submission was sent 2026-12-17. R11 passes in test and is open for live delivery. R5 to R7 are open.
