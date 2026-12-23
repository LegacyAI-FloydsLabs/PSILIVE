/**
 * The one complete email staff get for each paid booking. Pure text building:
 * no database, Stripe, calendar or mail calls, so every case can be checked.
 * Everything a client typed is escaped here, in one place, when it is printed.
 */
import type { BookingConfirmationResult, BookingReviewCause, CalendarEntryView } from './booking-confirmation';
import { HOW_HEARD_OPTIONS, OCCUPANCY_OPTIONS, accessVerificationCopy } from './booking-answers';
import { getAddOnOption, SERVICE_OPTIONS } from './checkout-pricing';

const TIME_ZONE = 'America/Indiana/Indianapolis';
const NOT_GIVEN = 'Not given';
const UPDATE_NOTE = 'This is an update to the earlier email about this booking, which said that the calendar could not be reached.';

export interface PaidBookingEmailData {
  /** Booking page, or a payment link that never shows the booking page. */
  source: 'booking-page' | 'payment-link';
  client: { name: string; phone: string; email: string };
  job: {
    serviceType: string;
    accessMethod: string;
    addOns: string[];
    address: string;
    cleanoutLocation: string;
    occupancy: string;
    propertyAccess: string;
    directions: string;
    buyersAgent: string;
    listingAgent: string;
    referrerName: string;
    howHeardAboutUs: string;
  };
  /** False only when neither the website nor Stripe kept the separate answers. */
  answersKept: boolean;
  /** Printed when the separate answers were not kept, so nothing is lost. */
  combinedNotes: string;
  agreements: { accessVerified: boolean; terms: string; newsletter: string };
  appointment: { start?: string; end?: string; display?: string; date?: string };
  payment: {
    currency: string;
    totalCents: number;
    subtotalCents: number;
    discountCents: number;
    refundedCents: number;
    nothingDue: boolean;
    promoCode: string;
    method: string;
    paidAt?: Date;
    paymentReference: string;
    checkoutReference: string;
    stripeLink?: string;
    items: string[];
    billingAddress: string;
  };
  calendar: {
    /** Null when the calendar could not be reached. */
    result: BookingConfirmationResult | null;
    unreachableReason?: string;
    /** The calendar was dealt with on an earlier try, and only reading it back failed now. */
    handledEarlier?: boolean;
    entry?: CalendarEntryView | null;
    inTheWay?: CalendarEntryView[];
  };
  /** Staff were already told that the calendar could not be reached. This email says how that ended. */
  followsEarlierEmail?: boolean;
  bookedAt: Date;
  websiteRecord: string;
  /** Set only for a test message; printed above everything else. */
  testNotice?: string;
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const oneLine = (value: string, limit = 90): string => {
  const clean = value.replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim();
  return clean.length > limit ? `${clean.slice(0, limit - 3).trimEnd()}...` : clean;
};

function money(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
}

const formatWith = (options: Intl.DateTimeFormatOptions) => (value: string | Date) =>
  new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...options }).format(new Date(value));
const longDay = formatWith({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const shortDay = formatWith({ weekday: 'short', month: 'short', day: 'numeric' });
const clock = formatWith({ hour: 'numeric', minute: '2-digit' });
const stamp = (value: Date) => `${shortDay(value)}, ${formatWith({ year: 'numeric' })(value)} at ${clock(value)}`;
const span = (start: string, end?: string) => (end ? `${clock(start)} to ${clock(end)}` : clock(start));
const isTime = (value?: string): value is string => Boolean(value && Number.isFinite(Date.parse(value)));

const REVIEW_REASONS: Record<BookingReviewCause, string> = {
  refund_pending: 'A refund for this payment is in progress, so the time was not reserved.',
  entry_removed: 'The entry made for this booking was deleted from the calendar, so the website did not put it back.',
  other_calendar: 'This booking is linked to a different calendar than the one the website uses now.',
  details_missing: 'The client email or the property address is missing.',
  linked_twice: 'More than one calendar entry is linked to this payment.',
  linked_elsewhere: 'The calendar entry for this time is linked to another payment.',
  matched_twice: 'More than one calendar entry matches this client, property and time.',
  other_time: 'The calendar already has an entry for this client and property at a different time.',
  time_not_offered: 'The time chosen is not one of the five daily inspection times.',
};

interface CalendarWording { good: boolean; status: string; lines: string[]; nextStep?: string }

function calendarWording(data: PaidBookingEmailData): CalendarWording {
  const { result, unreachableReason, entry } = data.calendar;
  if (data.source === 'payment-link' && result?.reason === 'no_appointment') {
    return {
      good: false, status: 'No appointment',
      lines: ['This client paid through a payment link. The link does not ask for a date, a property address or any booking details.'],
      nextStep: 'Contact the client for the property and a time, then add it to the calendar.',
    };
  }
  if (!result && data.calendar.handledEarlier) {
    return {
      good: false, status: 'Check the calendar',
      lines: ['The website dealt with the calendar on an earlier try, but could not read it back just now. The payment is not affected.'],
      nextStep: 'Look at the calendar for this time before you add anything.',
    };
  }
  if (!result) {
    return {
      good: false, status: 'Not on the calendar yet',
      lines: [`${unreachableReason || 'The website could not reach the calendar.'} The payment is not affected.`],
      nextStep: 'The website keeps trying on its own for up to three days, and sends an update when it gets an answer. If the inspection is soon, look at the calendar now and add the booking by hand if it is missing.',
    };
  }
  switch (result.reason) {
    case 'confirmed': {
      const start = entry?.start || result.appointment?.date;
      const booked = data.appointment.start;
      const moved = isTime(start) && isTime(booked) && Date.parse(start) !== Date.parse(booked);
      return {
        good: true, status: 'On the calendar',
        lines: moved ? [`The client chose ${shortDay(booked)} at ${clock(booked)}. The calendar entry is at the time shown here.`] : [],
      };
    }
    case 'no_appointment':
      return { good: false, status: 'No appointment', lines: ['The booking has no date or time.'], nextStep: 'Contact the client to set a time, then add it to the calendar.' };
    case 'conflict':
      return { good: false, status: 'Not on the calendar', lines: ['Something else is already in that time.'], nextStep: 'Open that entry. If it is not this same booking, contact the client for another time.' };
    case 'refunded':
      return { good: false, status: 'Not on the calendar', lines: ['The payment was refunded, so the time was not reserved.'], nextStep: 'Nothing is needed unless the client still wants an inspection.' };
    case 'cancelled':
      return { good: false, status: 'Not on the calendar', lines: ['This appointment was cancelled.'], nextStep: 'Contact the client if they still want an inspection.' };
    case 'expired':
      return { good: false, status: 'Not on the calendar', lines: ['The time the client chose had already passed when the payment was confirmed.'], nextStep: 'Contact the client for a new time.' };
    default:
      return {
        good: false, status: 'Not on the calendar',
        lines: [result.reviewCause ? REVIEW_REASONS[result.reviewCause] : 'The website could not place this booking by itself.'],
        nextStep: 'Check the calendar, then confirm the time with the client.',
      };
  }
}

function paymentWording(data: PaidBookingEmailData): { good: boolean; status: string; note?: string } {
  const { payment } = data;
  const total = money(payment.totalCents, payment.currency);
  if (payment.nothingDue) return { good: true, status: 'Nothing to pay', note: 'A discount brought the total to zero. Stripe completed the booking with no charge.' };
  if (payment.refundedCents >= payment.totalCents && payment.totalCents > 0) return { good: false, status: `${total} paid, then refunded in full` };
  if (payment.refundedCents > 0) return { good: false, status: `${total} paid, ${money(payment.refundedCents, payment.currency)} of it refunded` };
  return { good: true, status: `${total} paid`, note: 'Confirmed by Stripe.' };
}

const labelFrom = (options: { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label || value;

const ENTRY_POINTS: Record<string, string> = {
  cleanout: 'Cleanout',
  'toilet-pull': 'Toilet pull and reset',
  'roof-vent': 'Roof vent',
};

/** A cell is plain text, or text with a link the reader can tap. */
interface Row { label: string; value: string; href?: string; linkText?: string }

function phoneHref(phone: string): string | undefined {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `tel:+1${digits}`;
  return digits.length > 10 && digits.length <= 15 ? `tel:+${digits}` : undefined;
}
const emailHref = (email: string) => (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email) ? `mailto:${encodeURIComponent(email).replace('%40', '@')}` : undefined);
const mapHref = (address: string) => (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : undefined);
const calendarHref = (link?: string) => (link && /^https:\/\/(www\.google\.com\/calendar|calendar\.google\.com)\//.test(link) ? link : undefined);

function sameClient(title: string, name: string): boolean {
  const plain = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return plain(name).length > 2 && plain(title).includes(plain(name));
}

export function getPaidBookingEmail(data: PaidBookingEmailData): { subject: string; htmlContent: string; textContent: string } {
  const calendar = calendarWording(data);
  const payment = paymentWording(data);
  const fromLink = data.source === 'payment-link';
  const name = data.client.name || 'Name not given';
  // A booked time comes from the calendar. The time chosen at checkout is used only when the calendar gave none.
  const booked = calendar.good ? data.calendar.entry?.start || data.calendar.result?.appointment?.date : undefined;
  const start = booked || data.appointment.start;
  const sameAsChosen = isTime(start) && isTime(data.appointment.start) && Date.parse(start) === Date.parse(data.appointment.start);
  const end = (calendar.good && data.calendar.entry?.end) || (sameAsChosen ? data.appointment.end : undefined);
  const when = isTime(start) ? `${longDay(start)}, ${span(start, isTime(end) ? end : undefined)}` : '';
  const refunded = data.payment.refundedCents >= data.payment.totalCents && data.payment.totalCents > 0;

  const opening = refunded ? 'Refunded booking'
    : fromLink ? 'Paid by link, no appointment'
      : calendar.good ? (data.followsEarlierEmail ? 'Now on the calendar, paid booking' : 'Paid booking')
        : !data.calendar.result && data.calendar.handledEarlier ? 'Paid booking, check the calendar'
          : 'Paid booking, NOT on the calendar';
  const subject = [
    `${opening}: ${oneLine(name, 60)}`,
    isTime(start) ? `${shortDay(start)} at ${clock(start)}` : money(data.payment.totalCents, data.payment.currency),
    oneLine(data.job.address, 80),
  ].filter(Boolean).join(', ');

  const answer = (value: string): string => value.trim() || (data.answersKept ? NOT_GIVEN : 'Not saved separately. See the notes at the end.');
  const service = SERVICE_OPTIONS.find((option) => option.value === data.job.serviceType);
  const addOns = data.job.addOns.map((id) => {
    const option = getAddOnOption(id);
    return option ? `${option.label} (${money(option.amountCents, 'usd')})` : id;
  });

  const clientRows: Row[] = [
    { label: 'Name', value: data.client.name || NOT_GIVEN },
    { label: 'Phone', value: data.client.phone || NOT_GIVEN, href: phoneHref(data.client.phone) },
    { label: 'Email', value: data.client.email || NOT_GIVEN, href: emailHref(data.client.email) },
    ...(fromLink ? [] : [
      { label: "Buyer's agent", value: answer(data.job.buyersAgent) },
      { label: 'Listing agent', value: answer(data.job.listingAgent) },
      { label: 'Referred by', value: answer(data.job.referrerName) },
      { label: 'How they heard of us', value: answer(labelFrom(HOW_HEARD_OPTIONS, data.job.howHeardAboutUs)) },
    ]),
  ];
  const jobRows: Row[] = fromLink ? [
    { label: 'Paid for', value: data.payment.items.join('\n') || 'Not named on the payment link' },
    { label: 'Billing address', value: data.payment.billingAddress ? `${data.payment.billingAddress}\n(From the card. It may not be the property.)` : NOT_GIVEN },
  ] : [
    { label: 'Address', value: data.job.address || NOT_GIVEN, href: mapHref(data.job.address) },
    { label: 'Service', value: service ? `${service.label} (${money(service.amountCents, 'usd')})` : data.job.serviceType || NOT_GIVEN },
    { label: 'Entry point', value: ENTRY_POINTS[data.job.accessMethod] || data.job.accessMethod || NOT_GIVEN },
    { label: 'Add-ons', value: addOns.join('\n') || 'None chosen' },
    { label: 'Cleanout location', value: answer(data.job.cleanoutLocation) },
    { label: 'Occupied or vacant', value: answer(labelFrom(OCCUPANCY_OPTIONS, data.job.occupancy)) },
    { label: 'How to get in', value: answer(data.job.propertyAccess) },
    { label: 'Directions', value: answer(data.job.directions) },
  ];
  const { currency } = data.payment;
  const paymentRows: Row[] = [
    { label: 'Total', value: money(data.payment.totalCents, currency) },
    ...(fromLink ? [] : [{
      label: 'Discount',
      value: data.payment.discountCents > 0
        ? `${money(data.payment.discountCents, currency)} off ${money(data.payment.subtotalCents, currency)}${data.payment.promoCode ? ` with code ${data.payment.promoCode}` : ''}`
        : 'None',
    }]),
    ...(data.payment.refundedCents > 0 ? [{ label: 'Refunded', value: money(data.payment.refundedCents, currency) }] : []),
    { label: data.payment.nothingDue ? 'Completed' : 'Paid', value: stamp(data.payment.paidAt || data.bookedAt) },
    ...(data.payment.nothingDue ? [] : [{ label: 'Paid with', value: data.payment.method || 'Not reported by Stripe' }]),
    {
      label: 'Payment reference', value: data.payment.paymentReference || 'None, because nothing was charged',
      href: data.payment.stripeLink, linkText: data.payment.stripeLink ? 'Open in Stripe' : undefined,
    },
  ];
  const agreementRows: Row[] = fromLink ? [] : [
    { label: 'Access check', value: data.agreements.accessVerified ? `Ticked: "${accessVerificationCopy(data.job.serviceType)}"` : 'Not recorded' },
    { label: 'Terms of service', value: data.agreements.terms === 'yes' ? 'Agreed' : 'Not recorded' },
    { label: 'Newsletter', value: data.agreements.newsletter === 'yes' ? 'Yes, wants emails' : data.agreements.newsletter === 'no' ? 'No' : 'Not recorded' },
  ];
  const recordRows: Row[] = [
    { label: fromLink ? 'Checkout opened' : 'Sent from booking page', value: stamp(data.bookedAt) },
    { label: 'Checkout reference', value: data.payment.checkoutReference },
    { label: 'Website record', value: data.websiteRecord },
  ];
  const inTheWay = (data.calendar.inTheWay || []).map((item) => ({
    title: oneLine(item.title, 120),
    when: isTime(item.start) ? `${shortDay(item.start)}, ${span(item.start, isTime(item.end) ? item.end : undefined)}` : 'All day',
    href: calendarHref(item.link),
    note: sameClient(item.title, data.client.name) ? "It has this client's name, so it may be this same booking added by another tool or person." : '',
  }));

  const sections: { title: string; rows: Row[] }[] = [
    { title: 'Client', rows: clientRows },
    { title: fromLink ? 'What was paid for' : 'Job', rows: jobRows },
    { title: 'Payment', rows: paymentRows },
    ...(agreementRows.length ? [{ title: 'Agreed on the booking page', rows: agreementRows }] : []),
    ...(!data.answersKept && data.combinedNotes ? [{ title: 'Booking notes as saved', rows: [{ label: 'Notes', value: data.combinedNotes }] }] : []),
    { title: 'Records', rows: recordRows },
  ];
  const entryHref = calendar.good ? calendarHref(data.calendar.entry?.link) : undefined;
  const preview = `${payment.status}. ${calendar.status}${calendar.good && when ? `: ${when}` : ''}.`;

  // --- plain text ---
  const text = [
    ...(data.testNotice ? [data.testNotice.toUpperCase(), ''] : []),
    ...(data.followsEarlierEmail ? [UPDATE_NOTE, ''] : []),
    name, data.job.address, '',
    `CALENDAR: ${calendar.status}`, when && !calendar.good ? `Time the client chose: ${when}` : when, ...calendar.lines,
    ...inTheWay.flatMap((item) => [`In that time: ${item.title}, ${item.when}`, item.note, item.href || '']),
    calendar.nextStep ? `Next step: ${calendar.nextStep}` : '',
    entryHref ? `Open the calendar entry: ${entryHref}` : '', '',
    `PAYMENT: ${payment.status}`, payment.note || '',
    ...sections.flatMap((section) => ['', section.title.toUpperCase(), ...section.rows.flatMap((row) => [`${row.label}: ${row.value}`, ...(row.linkText && row.href ? [`${row.linkText}: ${row.href}`] : [])])]),
  ].filter((line, index, all) => line !== '' || (index > 0 && all[index - 1] !== '')).join('\n').trim();

  // --- HTML: tables and inline styles, because mail apps ignore most other layout ---
  const ink = '#1f2937', quiet = '#4b5563', line = '#d1d5db', navy = '#0c4a6e', link = '#075985', good = '#047857', warn = '#a64512';
  const font = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
  const multiline = (value: string) => escapeHtml(value).replace(/\r\n|\r|\n/g, '<br>');
  const anchor = (href: string, label: string, style = '') => `<a href="${escapeHtml(href)}" style="color:${link};text-decoration:underline;${style}">${label}</a>`;
  const cell = (row: Row) => {
    if (row.linkText && row.href) return `${multiline(row.value)}<br>${anchor(row.href, escapeHtml(row.linkText))}`;
    if (row.href) return anchor(row.href, multiline(row.value));
    return row.value === NOT_GIVEN ? `<span style="color:${quiet};">${NOT_GIVEN}</span>` : multiline(row.value);
  };
  const button = (href: string, label: string) => `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 10px 10px 0;padding:12px 18px;background:${navy};color:#ffffff;font-size:16px;line-height:20px;font-weight:600;text-decoration:none;">${label}</a>`;
  const statusLine = (label: string, wording: { good: boolean; status: string }) => `<div style="font-size:14px;line-height:20px;color:${quiet};">${label}</div>
            <div style="font-size:20px;line-height:28px;font-weight:700;color:${wording.good ? good : warn};">${escapeHtml(wording.status)}</div>`;
  const paragraph = (value: string, style = '') => `<div style="margin-top:6px;font-size:16px;line-height:24px;color:${ink};${style}">${value}</div>`;
  const buttons = [
    entryHref ? button(entryHref, 'Open calendar entry') : '',
    phoneHref(data.client.phone) ? button(phoneHref(data.client.phone)!, 'Call client') : '',
    mapHref(data.job.address) ? button(mapHref(data.job.address)!, 'Get directions') : '',
  ].join('');

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(subject)}</title>
<style>
  @media (max-width: 520px) {
    .k, .v { display: block !important; width: auto !important; }
    .k { padding-bottom: 0 !important; border-bottom: 0 !important; }
    .v { padding-top: 2px !important; }
    .pad { padding-left: 18px !important; padding-right: 18px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;${font}color:${ink};">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;max-width:680px;text-align:left;">
      ${data.testNotice ? `<tr><td class="pad" style="padding:14px 28px;background:#fef3c7;color:#78350f;font-size:16px;line-height:24px;font-weight:700;">${escapeHtml(data.testNotice)}</td></tr>` : ''}
      <tr><td class="pad" style="padding:22px 28px;background:${navy};color:#ffffff;">
        <div style="font-size:14px;line-height:20px;">Precision Sewer Inspections</div>
        <h1 style="margin:4px 0 0;font-size:26px;line-height:32px;font-weight:700;color:#ffffff;overflow-wrap:anywhere;">${escapeHtml(name)}</h1>
        ${data.job.address ? `<div style="margin-top:4px;font-size:16px;line-height:24px;overflow-wrap:anywhere;">${escapeHtml(data.job.address)}</div>` : ''}
      </td></tr>
      <tr><td class="pad" style="padding:22px 28px 16px;border-bottom:1px solid ${line};">
        ${data.followsEarlierEmail ? paragraph(escapeHtml(UPDATE_NOTE), 'margin:0 0 14px;') : ''}
        ${statusLine('Calendar', calendar)}
        ${when && !calendar.good ? paragraph('Time the client chose:', `color:${quiet};`) : ''}
        ${when ? `<div style="margin-top:2px;font-size:20px;line-height:28px;font-weight:700;color:${ink};">${isTime(start) ? `${escapeHtml(longDay(start))}<br>${escapeHtml(span(start, isTime(end) ? end : undefined))}` : ''}</div>` : ''}
        ${!when && data.appointment.display ? paragraph(escapeHtml(`${data.appointment.date || ''} ${data.appointment.display}`.trim())) : ''}
        ${calendar.lines.map((value) => paragraph(escapeHtml(value))).join('')}
        ${inTheWay.map((item) => paragraph(`In that time: ${item.href ? anchor(item.href, escapeHtml(item.title)) : escapeHtml(item.title)}, ${escapeHtml(item.when)}${item.note ? `<br>${escapeHtml(item.note)}` : ''}`, 'overflow-wrap:anywhere;')).join('')}
        ${calendar.nextStep ? paragraph(`<strong>Next step:</strong> ${escapeHtml(calendar.nextStep)}`) : ''}
      </td></tr>
      <tr><td class="pad" style="padding:16px 28px 20px;border-bottom:1px solid ${line};">
        ${statusLine('Payment', payment)}
        ${payment.note ? paragraph(escapeHtml(payment.note)) : ''}
      </td></tr>
      ${buttons ? `<tr><td class="pad" style="padding:20px 28px 10px;">${buttons}</td></tr>` : ''}
      ${sections.map((section) => `<tr><td class="pad" style="padding:20px 28px 4px;">
        <h2 style="margin:0 0 6px;font-size:18px;line-height:26px;font-weight:700;color:${navy};">${escapeHtml(section.title)}</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;table-layout:fixed;">
          ${section.rows.map((row) => `<tr>
            <td class="k" width="32%" valign="top" style="padding:9px 12px 9px 0;border-bottom:1px solid #e5e7eb;font-size:15px;line-height:22px;color:${quiet};">${escapeHtml(row.label)}</td>
            <td class="v" valign="top" style="padding:9px 0;border-bottom:1px solid #e5e7eb;font-size:16px;line-height:24px;color:${ink};overflow-wrap:anywhere;word-break:break-word;">${cell(row)}</td>
          </tr>`).join('\n          ')}
        </table>
      </td></tr>`).join('\n      ')}
      <tr><td class="pad" style="padding:18px 28px 28px;font-size:14px;line-height:21px;color:${quiet};">Sent by precisionsewerinspections.com when a booking is paid. All times are Indianapolis time. To reach the client, use the phone or email above.</td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

  return { subject, htmlContent, textContent: text };
}
