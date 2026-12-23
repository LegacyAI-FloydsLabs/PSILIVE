/**
 * Made-up bookings for looking at the email, and for the one test message sent to
 * the owner. Usage: tsx scripts/booking-email-samples.ts <folder> writes each
 * sample as HTML and text. It sends nothing.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PaidBookingEmailData } from '../lib/booking-email';
import { getPaidBookingEmail } from '../lib/booking-email';

const start = '2027-01-14T14:30:00.000Z';
const end = '2027-01-14T17:00:00.000Z';

export const sample: PaidBookingEmailData = {
  source: 'booking-page',
  client: { name: 'Jordan Sample', phone: '(317) 555-0142', email: 'jordan.sample@example.com' },
  job: {
    serviceType: 'sewer-inspection-toilet', accessMethod: 'toilet-pull', addOns: ['same-day', 'crawl-space'],
    address: '100 Example Street, Carmel, Indiana 46032', cleanoutLocation: 'Unknown. The seller thinks it is under the back deck.',
    occupancy: 'vacant', propertyAccess: 'Lockbox on the side gate, code 0000.\nPlease lock the gate when you leave.',
    directions: 'Second drive on the left after the church.', buyersAgent: 'Pat Example, (317) 555-0111, pat@example.com', listingAgent: '',
    referrerName: 'Sam Inspector', howHeardAboutUs: 'home-inspector',
  },
  answersKept: true, combinedNotes: '', agreements: { accessVerified: true, terms: 'yes', newsletter: 'no' },
  appointment: { start, end, display: '9:30 AM - 12:00 PM', date: '2027-01-14' },
  payment: {
    currency: 'usd', totalCents: 26370, subtotalCents: 29300, discountCents: 2930, refundedCents: 0, nothingDue: false, promoCode: 'SAVE10',
    method: 'Card', paidAt: new Date('2027-01-11T21:19:00Z'), paymentReference: 'pi_made_up_for_this_test', checkoutReference: 'cs_made_up_for_this_test',
    items: [], billingAddress: '',
  },
  calendar: {
    result: { success: true, calendarBooked: true, reason: 'confirmed', message: '', eventId: 'made-up', appointment: { date: start, display: '' } },
    entry: { title: 'Sewer Inspection - Jordan Sample', start, end, link: 'https://www.google.com/calendar/event?eid=made-up' },
  },
  bookedAt: new Date('2027-01-11T21:17:00Z'), websiteRecord: 'made-up-record',
};

const samples: Record<string, PaidBookingEmailData> = {
  booked: sample,
  'calendar-unreachable': { ...sample, calendar: { result: null, unreachableReason: 'Google Calendar did not answer.' } },
  'time-taken': {
    ...sample,
    job: { ...sample.job, buyersAgent: '', referrerName: '', howHeardAboutUs: '', directions: '' },
    calendar: {
      result: { success: true, calendarBooked: false, reason: 'conflict', message: '' },
      inTheWay: [{ title: 'Sewer Inspection - Jordan Sample', start, end, link: 'https://www.google.com/calendar/event?eid=made-up' }],
    },
  },
  'payment-link': {
    ...sample, source: 'payment-link', client: { name: 'Jordan Sample', phone: '', email: 'jordan.sample@example.com' },
    job: { ...sample.job, address: '', serviceType: '' }, appointment: {},
    payment: { ...sample.payment, totalCents: 30000, subtotalCents: 30000, discountCents: 0, promoCode: '', items: ['Commercial camera inspection'], billingAddress: '9 Card Street, Fishers, IN 46038' },
    calendar: { result: { success: true, calendarBooked: false, reason: 'no_appointment', message: '' } },
  },
};

const folder = process.argv[2];
if (folder && process.argv[1]?.includes('booking-email-samples')) {
  mkdirSync(folder, { recursive: true });
  for (const [name, data] of Object.entries(samples)) {
    const email = getPaidBookingEmail(data);
    writeFileSync(join(folder, `${name}.html`), email.htmlContent);
    writeFileSync(join(folder, `${name}.txt`), `Subject: ${email.subject}\n\n${email.textContent}\n`);
  }
  console.log(`Wrote ${Object.keys(samples).length} samples to ${folder}`);
}
