/**
 * What happens after Stripe says a checkout is complete: record the payment, put
 * the booking on the calendar, send staff the one complete email, and send the
 * client the receipt. Every step is safe to repeat. Progress is kept in one
 * Stripe metadata field on the checkout, so no database change is needed, and
 * anything unfinished makes the webhook ask Stripe to call again (Stripe keeps
 * trying for up to three days).
 */
import { createHash } from 'node:crypto';
import type Stripe from 'stripe';
import type { ContactSubmission } from '@prisma/client';
import { stripe } from './stripe';
import { prisma } from './db';
import {
  confirmPaidBooking, isSettledCheckout, readCalendarEntry, readEntriesDuring,
  type BookingConfirmationResult, type CalendarEntryView,
} from './booking-confirmation';
import { errorForLog, getBookingEndTime } from './google-calendar';
import { answerFromMetadata, answersFromMetadata, hasStoredAnswers, type BookingAnswerKey } from './booking-answers';
import { getPaidBookingEmail, type PaidBookingEmailData } from './booking-email';
import { getBookingNotifyEmails, getPaymentReceiptEmail, sendNotificationEmail } from './notifications';

const STATE_KEY = 'psiEmailState';
const RECEIPT_KEY = 'receipt';
/** A send marked as started longer ago than this belongs to a request that died: hosting stops requests at five minutes. */
const ABANDONED_SEND_SECONDS = 6 * 60;
const STRIPE_READ = { timeout: 10_000, maxNetworkRetries: 2 };
const STRIPE_WRITE = { timeout: 10_000, maxNetworkRetries: 3 };
/** Pauses between calendar tries inside one request; a new try starts only in the first 45 seconds. */
const CALENDAR_RETRY_PAUSES_MS = [2_000, 5_000];
const LAST_CALENDAR_START_MS = 45_000;

/** p = waiting, s<time> = sending started, d<time> = sent, x = address permanently refused. */
type MailMark = string;
/**
 * open = not on the calendar yet; told = staff have been emailed that it is not there yet;
 * update = settled after that, so staff get one update; done = settled before staff were emailed.
 */
const CALENDAR_STEPS = ['open', 'told', 'update', 'done'] as const;
interface NoticeState { calendar: typeof CALENDAR_STEPS[number]; mail: Record<string, MailMark> }

export type PaidCheckoutOutcome =
  | { status: 'done' }
  | { status: 'skipped'; reason: 'not-settled' | 'handled-before' }
  | { status: 'retry'; waitingOn: string[] };

const seconds = () => Math.floor(Date.now() / 1000);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Addresses are not written to Stripe; a short fingerprint is enough to tell them apart. */
const fingerprint = (value: string) => createHash('sha256').update(value.trim().toLowerCase()).digest('hex').slice(0, 10);

function parseState(value: string | undefined): NoticeState | null {
  const [version, calendar, ...marks] = (value || '').split('|');
  if (version !== 'v1') return null;
  return {
    calendar: CALENDAR_STEPS.find((step) => calendar === `cal=${step}`) || 'open',
    mail: Object.fromEntries(marks.filter(Boolean).map((mark) => mark.split('=') as [string, string])),
  };
}

function formatState(state: NoticeState): string {
  return ['v1', `cal=${state.calendar}`, ...Object.entries(state.mail).map(([key, mark]) => `${key}=${mark}`)].join('|');
}

async function saveState(sessionId: string, state: NoticeState): Promise<void> {
  await stripe.checkout.sessions.update(sessionId, { metadata: { [STATE_KEY]: formatState(state) } }, STRIPE_WRITE);
}

/** One request at a time per checkout, across every server, however many notices Stripe sends. */
async function withCheckoutLock<T>(sessionId: string, operation: () => Promise<T>): Promise<T> {
  return prisma.$transaction(async (transaction) => {
    await transaction.$executeRaw`SET LOCAL lock_timeout = '20000ms'`;
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('psi-booking-notice'), hashtext(${sessionId}))`;
    return operation();
  }, { maxWait: 10_000, timeout: 240_000 });
}

function chargeOf(session: Stripe.Checkout.Session): Stripe.Charge | null {
  const intent = session.payment_intent;
  if (!intent || typeof intent === 'string') return null;
  return intent.latest_charge && typeof intent.latest_charge !== 'string' ? intent.latest_charge : null;
}

function paidAt(session: Stripe.Checkout.Session): Date | undefined {
  const charge = chargeOf(session);
  return charge?.created ? new Date(charge.created * 1000) : undefined;
}

/** Mark the saved booking paid, or write the whole record when the booking page could not save it. */
async function recordPayment(session: Stripe.Checkout.Session, existing: ContactSubmission | null): Promise<ContactSubmission> {
  if (existing?.paidAt) return existing;
  const metadata = session.metadata || {};
  const payment = {
    status: 'paid',
    stripeSessionId: session.id,
    amountPaid: (session.amount_total || 0) / 100,
    paidAt: paidAt(session) || new Date(),
  };
  if (existing) return prisma.contactSubmission.update({ where: { id: existing.id }, data: payment });
  const answers = answersFromMetadata(metadata);
  return prisma.contactSubmission.create({
    data: {
      ...payment,
      name: metadata.customerName || session.customer_details?.name || 'Online Booking',
      email: session.customer_email || session.customer_details?.email || '',
      phone: metadata.customerPhone || session.customer_details?.phone || '',
      serviceType: metadata.serviceType || 'paid-booking',
      source: 'stripe-booking',
      message: metadata.message || '',
      propertyAddress: metadata.propertyAddress || null,
      ...Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, value || null])),
      appointmentDate: metadata.appointmentDate || null,
      appointmentTime: metadata.appointmentDisplay || null,
      promoCode: metadata.promoCode || null,
    },
  });
}

/** Say in plain words what could not be reached; the details stay in the server log. */
function unreachableReason(error: unknown): string {
  const failure = error as { type?: string; code?: unknown; status?: unknown; message?: string; response?: { status?: number } };
  const status = failure?.response?.status ?? failure?.status ?? failure?.code;
  if (typeof failure?.type === 'string' && failure.type.startsWith('Stripe')) return 'Stripe did not answer when the website checked the booking.';
  if (Number(status) === 401 || Number(status) === 403) return 'Google Calendar refused the website\'s sign-in.';
  if (/GOOGLE_CALENDAR_ID/.test(failure?.message || '')) return 'This copy of the website has no calendar set up.';
  if (/lock timeout|Transaction|database/i.test(failure?.message || '')) return 'The website was busy with another booking.';
  return 'Google Calendar did not answer.';
}

async function addToCalendar(sessionId: string, startedAt: number): Promise<{ result: BookingConfirmationResult | null; unreachableReason?: string }> {
  for (let attempt = 0; ; attempt++) {
    try {
      return { result: await confirmPaidBooking(sessionId) };
    } catch (error) {
      console.error(`Calendar step failed for ${sessionId} (try ${attempt + 1}):`, errorForLog(error));
      // A booking whose own details are wrong will not improve by trying again.
      if ((error as { status?: number }).status === 400) {
        return { result: { success: true, calendarBooked: false, reason: 'review', reviewCause: 'time_not_offered', message: 'The appointment time needs review.' } };
      }
      const wait = CALENDAR_RETRY_PAUSES_MS[attempt];
      if (wait === undefined || Date.now() - startedAt + wait > LAST_CALENDAR_START_MS) return { result: null, unreachableReason: unreachableReason(error) };
      await pause(wait);
    }
  }
}

const METHOD_NAMES: Record<string, string> = {
  card: 'Card', klarna: 'Klarna', link: 'Link', affirm: 'Affirm', cashapp: 'Cash App', amazon_pay: 'Amazon Pay', crypto: 'Crypto', us_bank_account: 'Bank account',
};

function formatAddress(address: Stripe.Address | null | undefined): string {
  if (!address) return '';
  return [address.line1, address.line2, address.city, [address.state, address.postal_code].filter(Boolean).join(' ')].filter(Boolean).join(', ');
}

export function buildPaidBookingEmailData(
  session: Stripe.Checkout.Session,
  submission: ContactSubmission | null,
  calendar: PaidBookingEmailData['calendar'],
  followsEarlierEmail = false,
): PaidBookingEmailData {
  const metadata = session.metadata || {};
  const charge = chargeOf(session);
  const intent = session.payment_intent;
  const paymentReference = typeof intent === 'string' ? intent : intent?.id || '';
  const answer = (key: BookingAnswerKey) => answerFromMetadata(metadata, key) || submission?.[key] || '';
  const start = metadata.appointmentStart && Number.isFinite(Date.parse(metadata.appointmentStart)) ? new Date(metadata.appointmentStart).toISOString() : undefined;
  const savedName = submission?.name === 'Online Booking' ? '' : submission?.name;
  const method = charge?.payment_method_details?.type || '';
  return {
    source: metadata.accessVerified || metadata.submissionId || metadata.appointmentStart ? 'booking-page' : 'payment-link',
    client: {
      name: metadata.customerName || savedName || session.customer_details?.name || '',
      phone: metadata.customerPhone || submission?.phone || session.customer_details?.phone || '',
      email: session.customer_email || session.customer_details?.email || submission?.email || '',
    },
    job: {
      serviceType: metadata.serviceType || submission?.serviceType || '',
      accessMethod: metadata.accessMethod || '',
      addOns: (metadata.addOns || '').split(',').map((id) => id.trim()).filter(Boolean),
      address: metadata.propertyAddress || submission?.propertyAddress || '',
      cleanoutLocation: answer('cleanoutLocation') || metadata.sewerAccessMethod || '',
      occupancy: answer('occupancy'),
      propertyAccess: answer('propertyAccess'),
      directions: answer('directions'),
      buyersAgent: answer('buyersAgent'),
      listingAgent: answer('listingAgent'),
      referrerName: answer('referrerName'),
      howHeardAboutUs: answer('howHeardAboutUs'),
    },
    answersKept: hasStoredAnswers(metadata) || Boolean(submission?.propertyAccess),
    combinedNotes: metadata.message || submission?.message || '',
    agreements: {
      accessVerified: metadata.accessVerified === 'true',
      terms: metadata.termsAccepted || '',
      newsletter: metadata.newsletterOptIn || '',
    },
    appointment: { start, end: start && getBookingEndTime(start), display: metadata.appointmentDisplay || undefined, date: metadata.appointmentDate || undefined },
    payment: {
      currency: session.currency || 'usd',
      totalCents: session.amount_total || 0,
      subtotalCents: session.amount_subtotal ?? session.amount_total ?? 0,
      discountCents: session.total_details?.amount_discount || 0,
      refundedCents: charge?.amount_refunded || 0,
      nothingDue: session.payment_status === 'no_payment_required' || !session.amount_total,
      promoCode: metadata.promoCode || '',
      method: METHOD_NAMES[method] || method.replace(/_/g, ' '),
      paidAt: paidAt(session),
      paymentReference,
      checkoutReference: session.id,
      stripeLink: paymentReference ? `https://dashboard.stripe.com/${session.livemode ? '' : 'test/'}payments/${paymentReference}` : undefined,
      items: (session.line_items?.data || []).map((item) => `${item.description || 'Item'}${(item.quantity || 1) > 1 ? ` x ${item.quantity}` : ''}`),
      billingAddress: formatAddress(session.customer_details?.address),
    },
    calendar,
    followsEarlierEmail,
    bookedAt: new Date(session.created * 1000),
    websiteRecord: submission?.id || 'Not saved yet. The website will try again.',
  };
}

/** Read back what is on the calendar. The email still goes out if this look-up fails. */
async function describeCalendar(
  session: Stripe.Checkout.Session,
  outcome: { result: BookingConfirmationResult | null; unreachableReason?: string },
): Promise<PaidBookingEmailData['calendar']> {
  let entry: CalendarEntryView | null = null;
  let inTheWay: CalendarEntryView[] = [];
  try {
    if (outcome.result?.eventId) entry = await readCalendarEntry(outcome.result.eventId);
    if (outcome.result?.reason === 'conflict' && session.metadata?.appointmentStart) inTheWay = await readEntriesDuring(session.metadata.appointmentStart);
  } catch (error) {
    console.error(`Could not read calendar details for the email (${session.id}):`, errorForLog(error));
  }
  return { ...outcome, entry, inTheWay };
}

interface Outgoing { key: string; to: string; toName?: string; subject: string; htmlContent: string; textContent?: string }

function receiptFor(session: Stripe.Checkout.Session, submission: ContactSubmission | null, to: string): Outgoing {
  // The client's receipt keeps the wording and values it had before the complete staff email existed.
  const metadata = session.metadata || {};
  const customerName = metadata.customerName || 'Online Booking';
  const discount = session.total_details?.amount_discount ? session.total_details.amount_discount / 100 : 0;
  const receipt = getPaymentReceiptEmail({
    customerName,
    amount: session.amount_total ? session.amount_total / 100 : 0,
    propertyAddress: metadata.propertyAddress || 'Not provided',
    accessMethod: metadata.accessMethod || metadata.sewerAccessMethod || 'Not specified',
    appointmentDisplay: metadata.appointmentDisplay || undefined,
    appointmentDate: metadata.appointmentDate || submission?.appointmentDate || undefined,
    promoCode: metadata.promoCode || undefined,
    discountAmount: discount || undefined,
  });
  return { key: RECEIPT_KEY, to, toName: customerName, ...receipt };
}

/** Notices for the same checkout that reach the same server share one run instead of each holding a database connection. */
const running = new Map<string, Promise<PaidCheckoutOutcome>>();

export async function processPaidCheckout(sessionId: string): Promise<PaidCheckoutOutcome> {
  const current = running.get(sessionId);
  if (current) {
    const shared = await current;
    // That run may have read the checkout just before it was paid, and this notice may be the last one.
    const readTooEarly = shared.status === 'skipped' && shared.reason === 'not-settled';
    return readTooEarly ? processPaidCheckout(sessionId) : shared;
  }
  const work = handlePaidCheckout(sessionId).finally(() => running.delete(sessionId));
  running.set(sessionId, work);
  return work;
}

async function handlePaidCheckout(sessionId: string): Promise<PaidCheckoutOutcome> {
  return withCheckoutLock(sessionId, async () => {
    const startedAt = Date.now();
    // Read the checkout from Stripe rather than trusting the notice: it is current, and it cannot be made up.
    const session = await stripe.checkout.sessions.retrieve(
      sessionId, { expand: ['line_items', 'payment_intent.latest_charge.refunds'] }, STRIPE_READ,
    );
    // Slower payment methods complete the checkout first and pay later; Stripe sends another notice then.
    if (!isSettledCheckout(session)) return { status: 'skipped', reason: 'not-settled' };

    const existing = await prisma.contactSubmission.findFirst({ where: { stripeSessionId: session.id } });
    const { emails, invalid } = getBookingNotifyEmails();
    if (invalid) console.error(`BOOKING_NOTIFY_EMAIL has ${invalid} entry that is not a valid address; it was skipped.`);
    const customerEmail = session.customer_email || session.customer_details?.email || '';

    let state = parseState(session.metadata?.[STATE_KEY]);
    if (!state) {
      // Paid with no progress field: an earlier version of the website already sent its emails.
      if (existing?.status === 'paid') return { status: 'skipped', reason: 'handled-before' };
      state = {
        calendar: 'open',
        mail: Object.fromEntries([...emails.map(fingerprint), ...(customerEmail ? [RECEIPT_KEY] : [])].map((key) => [key, 'p'])),
      };
      await saveState(session.id, state);
    }

    const waitingOn = new Set<string>();
    // Saved before payment, so it holds the answers even when the payment itself cannot be written down.
    const savedId = session.metadata?.submissionId;
    let submission = existing || (savedId ? await prisma.contactSubmission.findUnique({ where: { id: savedId } }) : null);
    try {
      submission = await recordPayment(session, submission);
    } catch (error) {
      console.error(`Could not save the payment record for ${session.id}:`, error);
      waitingOn.add('record');
    }

    // The addresses chosen when the booking was first handled are the ones it goes to.
    const due = (key: string) => {
      const mark = state!.mail[key];
      if (!mark || mark === 'x' || mark.startsWith('d')) return false;
      if (mark.startsWith('s') && seconds() - Number(mark.slice(1)) < ABANDONED_SEND_SECONDS) {
        waitingOn.add('email already being sent');
        return false;
      }
      return true;
    };
    const staffKeys = emails.map(fingerprint);
    const wasUnsettled = state.calendar === 'open' || state.calendar === 'told';
    let calendar: (Awaited<ReturnType<typeof addToCalendar>> & { handledEarlier?: boolean }) | undefined;
    if (wasUnsettled || emails.some((email) => due(fingerprint(email)))) {
      calendar = await addToCalendar(session.id, startedAt);
      if (!wasUnsettled) calendar.handledEarlier = true;
      else if (!calendar.result) waitingOn.add('calendar');
      else if (state.calendar === 'open') state.calendar = 'done';
      else {
        // Staff were told that it was not on the calendar yet. Everyone who can be reached gets one update.
        state.calendar = 'update';
        for (const key of staffKeys) if (state.mail[key] && state.mail[key] !== 'x') state.mail[key] = 'p';
      }
    }
    const staffDue = emails.filter((email) => due(fingerprint(email)));
    const receiptDue = Boolean(customerEmail) && due(RECEIPT_KEY);

    const outgoing: Outgoing[] = [];
    if (staffDue.length && calendar) {
      const email = getPaidBookingEmail(buildPaidBookingEmailData(session, submission, await describeCalendar(session, calendar), state.calendar === 'update'));
      outgoing.push(...staffDue.map((to) => ({ key: fingerprint(to), to, ...email })));
    }
    if (receiptDue) outgoing.push(receiptFor(session, submission, customerEmail));

    if (outgoing.length) {
      // Write down that sending has started before anything leaves. If this write fails, nothing is sent.
      const refused: string[] = [];
      const startMark = `s${seconds()}`;
      for (const message of outgoing) state.mail[message.key] = startMark;
      await saveState(session.id, state);
      await Promise.all(outgoing.map(async (message) => {
        const result = await sendNotificationEmail({
          recipientEmail: message.to,
          recipientName: message.toName,
          subject: message.subject,
          htmlContent: message.htmlContent,
          textContent: message.textContent,
          messageId: `<psi-booking.${fingerprint(session.id)}.${message.key}${state!.calendar === 'update' && message.key !== RECEIPT_KEY ? '.update' : ''}@precisionsewerinspections.com>`,
        });
        state!.mail[message.key] = result.success ? `d${seconds()}` : 'p';
        if (result.recipientRefused) refused.push(message.key);
      }));
      const staffReached = staffKeys.some((key) => state!.mail[key]?.startsWith('d'));
      for (const key of refused) {
        // One closed mailbox must not make every booking fail at Stripe for days. Staff mail is given up only when a colleague got it.
        if (key !== RECEIPT_KEY && !staffReached) continue;
        state.mail[key] = 'x';
        console.error(`GIVEN UP: the mail server permanently refused the ${key === RECEIPT_KEY ? 'client receipt' : `staff address with fingerprint ${key}`} for ${session.id}.`);
      }
      if (outgoing.some((message) => state!.mail[message.key] === 'p')) waitingOn.add('email');
      if (state.calendar === 'open' && staffReached) state.calendar = 'told';
      for (let attempt = 0; ; attempt++) {
        try { await saveState(session.id, state); break; } catch (error) {
          console.error(`Could not record the sent emails for ${session.id}:`, error);
          if (attempt === 2) break;
          await pause(3_000);
        }
      }
    } else if (calendar) {
      await saveState(session.id, state);
    }

    return waitingOn.size ? { status: 'retry', waitingOn: [...waitingOn] } : { status: 'done' };
  });
}
