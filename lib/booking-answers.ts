/**
 * The questions on the booking page, in one place: what each is called, which
 * must be answered, how long an answer may be, and how it is stored with the
 * Stripe payment. The booking page, the checkout route, the calendar entry and
 * the staff email all read this file, so a question cannot reach one and be
 * missed by another. No server-only imports: the page uses it in the browser.
 */

/** Longest free-text answer accepted. The page stops typing there; the server refuses more. */
export const ANSWER_LIMIT = 1400;
/** Stripe refuses a metadata value longer than this. */
const STRIPE_VALUE_LIMIT = 500;
/** Moving a cut off a space costs at most this many characters per part. */
const CUT_SLACK = 50;
const MAX_PARTS = 3;

export const OCCUPANCY_OPTIONS = [
  { value: 'occupied', label: 'Occupied' },
  { value: 'vacant', label: 'Vacant' },
  { value: 'tenant-occupied', label: 'Tenant Occupied' },
];

export const HOW_HEARD_OPTIONS = [
  { value: 'google', label: 'Google Search' },
  { value: 'google-maps', label: 'Google Maps' },
  { value: 'referral', label: 'Friend or Family Referral' },
  { value: 'real-estate-agent', label: 'Real Estate Agent' },
  { value: 'home-inspector', label: 'Home Inspector' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'nextdoor', label: 'Nextdoor' },
  { value: 'yelp', label: 'Yelp' },
  { value: 'repeat-customer', label: 'Repeat Customer' },
  { value: 'other', label: 'Other' },
];

export const BOOKING_ANSWER_KEYS = [
  'occupancy', 'propertyAccess', 'cleanoutLocation', 'referrerName', 'buyersAgent',
  'listingAgent', 'howHeardAboutUs', 'directions', 'propertyCity', 'propertyState', 'propertyZip',
] as const;
export type BookingAnswerKey = (typeof BOOKING_ANSWER_KEYS)[number];
export type BookingAnswers = Record<BookingAnswerKey, string>;

/** Plain names used when the server has to ask for a shorter answer. */
export const BOOKING_ANSWER_NAMES: Record<BookingAnswerKey, string> = {
  occupancy: 'Occupancy',
  propertyAccess: 'Property access instructions',
  cleanoutLocation: 'Cleanout location',
  referrerName: 'Who referred you',
  buyersAgent: "Buyer's agent",
  listingAgent: 'Listing agent',
  howHeardAboutUs: 'How you heard about us',
  directions: 'Directions',
  propertyCity: 'City',
  propertyState: 'State',
  propertyZip: 'ZIP code',
};

const SHORT_ANSWERS: readonly BookingAnswerKey[] = ['occupancy', 'howHeardAboutUs', 'propertyCity', 'propertyState', 'propertyZip'];

export function answerLimit(key: BookingAnswerKey): number {
  return SHORT_ANSWERS.includes(key) ? 100 : ANSWER_LIMIT;
}

export function isValidBookingPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidZip(value: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(value);
}

/** The exact statement the client ticks for the access method they chose. */
export function accessVerificationCopy(serviceType: string): string {
  if (serviceType === 'sewer-inspection-toilet') {
    return 'I confirm toilet pull/reset access is needed and approve the +$65 charge, including a new wax ring and supply line.';
  }
  if (serviceType === 'sewer-inspection-roof') {
    return 'I confirm roof vent access is needed and approve the +$50 roof vent access charge.';
  }
  return 'I verified a usable cleanout is accessible. If it is not accessible on-site, I understand alternate access or trip fees may apply.';
}

/** Half an emoji cannot be sent to Stripe and would fail the whole checkout. */
export function withoutBrokenCharacters(value: string): string {
  return value.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '');
}

/** The first part of a value, short enough for one Stripe field and never ending in half an emoji. */
export function firstStripePart(value: string): string {
  return withoutBrokenCharacters(value.slice(0, STRIPE_VALUE_LIMIT));
}

/** Split without losing characters; avoids starting or ending a part on a space or inside an emoji. */
function splitForStripe(value: string): string[] {
  const parts: string[] = [];
  let rest = value;
  while (rest.length > STRIPE_VALUE_LIMIT) {
    let cut = STRIPE_VALUE_LIMIT;
    const clean = (at: number) => !/\s/.test(rest[at - 1]) && !/\s/.test(rest[at]) && !/[\uDC00-\uDFFF]/.test(rest[at]);
    while (cut > STRIPE_VALUE_LIMIT - CUT_SLACK && !clean(cut)) cut--;
    if (!clean(cut)) cut = /[\uDC00-\uDFFF]/.test(rest[STRIPE_VALUE_LIMIT]) ? STRIPE_VALUE_LIMIT - 1 : STRIPE_VALUE_LIMIT;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  parts.push(rest);
  return parts;
}

/** One Stripe field per answer; a long answer continues in `name_2` and `name_3`. */
export function answersToMetadata(answers: BookingAnswers): Record<string, string> {
  const metadata: Record<string, string> = {};
  for (const key of BOOKING_ANSWER_KEYS) {
    const parts = splitForStripe(answers[key]);
    if (parts.length > MAX_PARTS) throw new Error(`${BOOKING_ANSWER_NAMES[key]} is too long to store with the payment.`);
    parts.forEach((part, index) => { metadata[index === 0 ? key : `${key}_${index + 1}`] = part; });
  }
  return metadata;
}

export function answerFromMetadata(metadata: Record<string, string> | null | undefined, key: BookingAnswerKey): string {
  if (!metadata) return '';
  return [metadata[key], metadata[`${key}_2`], metadata[`${key}_3`]].map((part) => part || '').join('');
}

/** Bookings opened before release 1.2.0 did not store each answer with the payment. */
export function hasStoredAnswers(metadata: Record<string, string> | null | undefined): boolean {
  return Boolean(metadata?.propertyAccess && metadata?.cleanoutLocation);
}

/** The combined text kept on the website record and in the calendar entry. */
export function composeBookingNotes(answers: BookingAnswers): string {
  return [
    `Occupancy: ${answers.occupancy}`,
    `Access: ${answers.propertyAccess}`,
    `Cleanout: ${answers.cleanoutLocation}`,
    `Referrer: ${answers.referrerName}`,
    `Buyer's Agent: ${answers.buyersAgent}`,
    `Listing Agent: ${answers.listingAgent}`,
    `How heard: ${answers.howHeardAboutUs}`,
    `Directions: ${answers.directions}`,
  ].join('\n');
}

export function answersFromMetadata(metadata: Record<string, string> | null | undefined): BookingAnswers {
  return Object.fromEntries(BOOKING_ANSWER_KEYS.map((key) => [key, answerFromMetadata(metadata, key)])) as BookingAnswers;
}
