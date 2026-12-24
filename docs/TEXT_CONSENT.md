# The texts box on the booking page (release 1.3.0)

Written 2026-12-24 (America/Indiana/Indianapolis).

## What it does

On the "Your Details" step, under the phone number, a client can tick an optional box to get texts about the appointment. It starts empty. Booking and paying work the same with or without it. The website keeps the answer. **It does not send texts**; nothing on the website does yet, and the page says so (`TEXTS_HAVE_STARTED` in `lib/text-consent.ts`).

Why now: the phone carriers approve a company for texting only when they can open the page where its customers agree.

## Where the answer is kept

Every booking keeps the answer (`yes`, `no` or `not-recorded`) on its Stripe checkout (`textConsent`) and in the booking record's text. A **yes** is also kept as a permanent record, in two places that do not depend on each other:

| Place | What |
| --- | --- |
| This website's database, table `TextConsentRecord` | Phone number, internet address (IP), exact words, the time, and the checkout it was given on. Rows can only be added: the database itself refuses a change, a deletion or an emptying |
| The Stripe checkout, `textConsentRecord` | The time, the internet address and the exact words, next to the phone number |

- The website makes the table, and the rule that locks it, the first time someone agrees. No database step is needed at release.
- The Stripe copy is written first. If the database cannot be reached, the booking goes ahead and the yes is on Stripe until it is put back.
- The internet address is read the way `app/api/leads/capture/route.ts` reads it. Vercel sets that header, so a visitor cannot choose it. If none is there, the record says `unknown`.
- Stripe advises against personal details in these fields. This website already keeps the name, phone and address there, and the internet address joins them because the outside copy would otherwise be incomplete.

### Compare the two copies, or rebuild the database

```
npx tsx scripts/text-consent-records.ts             looks only, changes nothing
npx tsx scripts/text-consent-records.ts --restore   adds to the database every yes that only Stripe has
```

It needs `DATABASE_URL` and `STRIPE_SECRET_KEY` (a read-only key is enough), and never prints a phone number. `npm run test:booking` deletes the whole table on made-up bookings, rebuilds it from the Stripe copy, and checks that every row came back the same.

### Not covered

- STOP and START arrive at the texting number, not at this website. The system that sends the texts keeps those.
- How long Stripe keeps a checkout was not found in its documentation.
- A client's request to delete their data does not reach this table by itself. Someone with database access would have to unlock it on purpose.

## Rules

- Only a tick on the current words is a yes. A page left open from before the words changed, or any other value, is `not-recorded`, never a yes, and never a reason to refuse a booking.
- The words are in one place, `lib/text-consent.ts`, with a version made from them. `scripts/text-consent-check.ts` fails if they no longer match.
- Reloading the page empties the box. A yes is never restored from a saved draft.
- In Spanish the English words stay, with a Spanish translation under them, because the English words are the ones kept.
- The words, `/texting-terms`, and the "Text Messages" part of `/privacy` are what the carriers read. Change them together.

## Undo

In Vercel, put the previous production deployment back, or revert the pull request. Answers already kept stay where they are: 1.2.1 does not know the table exists. A booking page left open from 1.3.0 still works on 1.2.1, because the older checkout ignores the extra answer. Do not run `prisma db push` from 1.2.1 against the live database afterwards: it would offer to remove the table.

## Not done here

- Sending texts. This website never sends one and never passes the answer on. Whatever system sends them later reads the answer from the company's own Stripe checkouts, on its own side.
- Setting `TEXTS_HAVE_STARTED` to true. That belongs to the release after the first real text.
