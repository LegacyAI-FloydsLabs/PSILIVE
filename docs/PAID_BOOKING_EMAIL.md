# The paid-booking email (release 1.2.0)

One complete staff email for every paid booking. Written 2026-12-23 (America/Indiana/Indianapolis).

## What happens when a client pays

1. Stripe tells the website (`/api/stripe/webhook`). The website reads the checkout back from Stripe and goes on only if Stripe says it is paid.
2. It marks the booking paid in the website's records, or rebuilds the record from Stripe if it was never saved.
3. It adds the booking to the Google Calendar, whether or not the client comes back to the website after paying.
4. It sends each staff address its own copy of one complete email, and the client the same receipt as before.
5. If anything is unfinished, it answers Stripe with an error, and Stripe calls again for up to three days. What was already done is not done twice.

Staff addresses: the two company mailboxes (`ADMIN_EMAILS` in `lib/notifications.ts`) and every address in the Vercel setting `BOOKING_NOTIFY_EMAIL`. No private address is in the source.

When the calendar cannot be reached, the email goes out at once and says so. When the calendar answers later, staff get one update with the same complete information. That is the only case with a second email.

Progress is kept in one Stripe metadata field on the checkout, `psiEmailState`. There is no database change. Addresses are stored there only as short fingerprints.

## Every booking question

"Stripe" means its own field on the payment, so the answer survives even if the website's record was not saved.

| Question on the booking page | Required to pay | Saved in | In the email |
| --- | --- | --- | --- |
| Service type and entry point (cleanout, toilet pull, roof vent) | Yes, always has a choice | Website, Stripe | Service, Entry point |
| Property occupancy status | Yes | Website, Stripe | Occupied or vacant |
| Property access instructions | Yes | Website, Stripe | How to get in |
| Cleanout location ("unknown" is accepted) | Yes | Website, Stripe | Cleanout location |
| Who referred you | No | Website, Stripe | Referred by |
| Buyer's agent | No (owner, 2026-12-23) | Website, Stripe | Buyer's agent |
| Listing agent | No (owner, 2026-12-23) | Website, Stripe | Listing agent |
| How did you hear about us | No | Website, Stripe | How they heard of us |
| Promo code | No | Website, Stripe | Discount |
| Tick: the access method and its charges are right | Yes | Website, Stripe | Access check, with the exact words ticked |
| Date and time | Yes | Website, Stripe, calendar | Calendar |
| First and last name | Yes | Website, Stripe | Name |
| Phone | Yes. New: the server checks it too | Website, Stripe | Phone |
| Email | Yes | Website, Stripe | Email |
| Street, city, state | Yes (city starts as Indianapolis, state as Indiana) | Website, Stripe | Address |
| ZIP code | Yes. New: it was optional | Website, Stripe | Address |
| Directions | No | Website, Stripe | Directions |
| Add-ons (same-day report, crawl space, cap, second cleanout) | No | Stripe; charged as line items | Add-ons |
| Tick: terms of service | Yes. New: the tick is recorded | Website, Stripe | Terms of service |
| Tick: newsletter | No. New: the answer is recorded | Website, Stripe | Newsletter |
| Tick: appointment texts (release 1.3.0) | No | Website, Stripe, and for a yes the permanent record | Not in the email. See `TEXT_CONSENT.md` |

An optional question left blank prints "Not given". Free-text answers may be up to 1,400 characters each.

Payment links in Stripe do not show the booking page, so none of these questions is asked. That email says "Paid by link, no appointment" and gives what Stripe knows: name, email, phone if given, what was paid for, and the card's billing address.

## Requirements and evidence

R1 to R10 were checked 2026-12-23 in the cloud workspace, on a local copy with a local database, a local mail catcher, and made-up Stripe and Google servers. No real client, charge or calendar entry was used.

| R | Requirement | Command or observation | Result |
| --- | --- | --- | --- |
| R1 | Every answer reaches the email, even if the website failed to save the booking | `npm run test:booking` | PASS |
| R2 | One email per address per booking under repeated and simultaneous Stripe notices, on one server and on two | `npm run test:booking` | PASS (20 notices and 5 browsers at once) |
| R3 | The booking reaches the calendar when the client closes the browser after paying | `npm run test:browser` | PASS |
| R4 | Mail, calendar, database or Stripe failing for a while loses nothing | `npm run test:booking` | PASS |
| R5 | The email never says "on the calendar" unless the calendar confirmed it, and never says "missing" when the entry was made | `npm run test:booking` | PASS |
| R6 | A client's name or answers cannot change who gets mail or add code to the email | `npm run test:booking` | PASS |
| R7 | The booking page itself, on a phone, a tablet and a desktop size, with every question answered | `npm run test:browser`; pictures looked at | PASS |
| R8 | The email is readable at phone and desktop width | Samples at 393 and 900 pixels looked at; no sideways scrolling | PASS |
| R9 | Prices, client receipt, calendar rules and page checks unchanged | `checkout-pricing-check`, `test:mail`, `booking-confirmation-check`, `checkout-validation-smoke`, type check, lint, build | PASS |
| R10 | The release can be undone, and put back, without a second email or calendar entry | Both versions run side by side on one database; bookings moved from one to the other in each direction | PASS, with the limit under "Release and undo" |
| R11 | The email arrives in the owner's Gmail through the site's production mail login | One message marked TEST, made-up booking, sent to the owner only on 2026-12-23 at 1:00:58 PM EST from the site's own email code (an older copy of the mail library, 8.0.7); read back in Gmail | PASS |

## Not verified

- A real payment through real Stripe, the real calendar and the production mail server. The first real booking after release is that proof.
- Whether Gmail merges two copies with the same message number. It matters in one narrow case: the server is stopped in the moment between the mail server accepting an email and the website writing that down.

## Known behaviour

- Zapier automation 355418795 can also add a calendar entry for a booking. If its entry is there first, the website does not add its own, and the email says that the time is taken and links the entry. If the website is first, the automation adds a second entry, as it did before this release.
- A booking page left open from before the release can be refused if its ZIP is blank. Reloading the page fixes it.
- `scripts/booking-email-samples.ts <folder>` writes sample emails to look at. It sends nothing.

## Release and undo

Released 2026-12-23: PR #49 merged at 1:37 PM EST. `BOOKING_NOTIFY_EMAIL` was set for Production on the owner's yes, and the site was redeployed so that it reads the setting (live 1:45 PM EST).

To turn off only the private copies: remove `BOOKING_NOTIFY_EMAIL` in Vercel and redeploy production. The company mailboxes keep getting the email.

Full undo: point production back at `dpl_428xR2dDbgcsGxUUHjvZwG7anDyQ` (version 1.1.1). No data has to be changed. First finish any email still waiting: a paid checkout whose `psiEmailState` contains `=p` or `=s` is unfinished, and the earlier version of the website would leave it unsent.
