# Requirements: PSI search and AI visibility, 2026-12-16

Outcome: after this work, the owner can release a verified set of search and AI-visibility improvements to precisionsewerinspections.com with proof that nothing AI or search engines already read has changed. Failure looks like any existing title, copy, schema, robots.txt or llms.txt entry changing, or a claim the business has not made.

R1 | Pull live production and record a baseline | `seo-snapshot.mjs capture` of 33 pages plus robots, llms, sitemap. Assumes the sitemap lists every public page.
R2 | Identify what works and must be left alone | LEDGER section 2, each row probed. Assumes no analytics access, so causes are inferred.
R3 | No regression | `seo-snapshot.mjs compare` prints PASS for untouched vs changed build, then Preview vs baseline, then production vs baseline.
R4 | On-site Google, Bing and AI enhancements are live in production | Production capture shows the 16 new JSON-LD blocks and the IndexNow key file returns 200. Assumes the owner approves the release.
R5 | Bing Maps entry exists | Bing Places listing URL. Owner sign-in required.
R6 | Reddit visibility | At least one disclosed owner reply live. Owner account required.
R7 | Backlinks and citations consistent | Each listing in LEDGER section 5 matches the fact sheet.
R8 | Ledger with verification receipts | LEDGER.md and EVIDENCE.md exist with a row per requirement.
R9 | Insurances recommended | LEDGER section 6.
R10 | Repository references name the production repository | `scripts/verify-preview.mjs` holds `LegacyAI-FloydsLabs/PSILIVE`; no tracked tool or instruction file names the old repository as current; `SSOT.md` states this repository is production. Added 2026-12-16 on owner instruction.
R11 | Second-opinion requests send a separate staff copy to `SECOND_OPINION_NOTIFY_EMAIL` | A `video-review` submission against the isolated database and Mailpit produces one extra staff message per configured address, each with Reply-To set to the customer; the customer message carries no staff address; a non-second-opinion submission produces none; no email address is added to source. Added 2026-12-16 on owner instruction; changed 2026-12-17 from one address to several on owner instruction.
R12 | The owner's two Google Search visibility packages are applied to PSI | `docs/marketing/` holds the filled business profile, a health audit built from probed Analytics and Google Business Profile data, change packets with exact before and after, review request wording, listing consistency and a change log; no profile, listing or page is changed without the owner's approval of the exact packet. Assumes "update the marketing" means the marketing records and drafts, because the packages themselves forbid live changes without approval. Added 2026-12-20 on owner instruction.
