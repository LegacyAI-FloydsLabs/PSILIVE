import { NextRequest, NextResponse } from 'next/server';
import { stripe, STRIPE_PRODUCTS } from '@/lib/stripe';
import { prisma } from '@/lib/db';
import { getBookingEndTime, isOfferedSlotStart, isSameDayOrPast } from '@/lib/google-calendar';
import { BOOKING_ANSWER_KEYS, BOOKING_ANSWER_NAMES, answerLimit, answersToMetadata, composeBookingNotes, firstStripePart, isValidBookingPhone, isValidZip, withoutBrokenCharacters, type BookingAnswers } from '@/lib/booking-answers';
import { readTextConsent } from '@/lib/text-consent';
import { keepTextConsent, visitorAddress } from '@/lib/text-consent-record';
import { ADD_ON_OPTIONS, AddOnId, PROMO_CODE, PROMO_PERCENT, STRIPE_PROMO_COUPON_ID, calculateCheckoutPricing, getAccessMethodForServiceType, getServiceTypeForAccessMethod, normalizeAddOns, isPromoCodeValid } from '@/lib/checkout-pricing';

type RawCheckoutBody = Record<string, unknown>;

const isString = (value: unknown): value is string => typeof value === 'string';
const sanitizeString = (value: unknown): string =>
  isString(value) ? withoutBrokenCharacters(value).trim() : '';
const isValidEmail = (value: string): boolean =>
  !!value && /[^\s@]+@[^\s@]+\.[^\s@]+/.test(value);

const isAllowedServiceType = (value: string): value is 'sewer-inspection' | 'sewer-inspection-toilet' | 'sewer-inspection-roof' => {
  return value === 'sewer-inspection' || value === 'sewer-inspection-toilet' || value === 'sewer-inspection-roof';
};

const isAllowedAccessMethod = (value: string): value is 'cleanout' | 'toilet-pull' | 'roof-vent' => {
  return value === 'cleanout' || value === 'toilet-pull' || value === 'roof-vent';
};

const badRequest = (message: string) => NextResponse.json({ error: message }, { status: 400 });

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RawCheckoutBody;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return badRequest('Invalid checkout payload');
    }

    const rawServiceType = sanitizeString(body.serviceType);
    const rawAccessMethod = sanitizeString(body.accessMethod);
    const hasServiceType = rawServiceType.length > 0;
    const hasAccessMethod = rawAccessMethod.length > 0;

    if (!hasServiceType && !hasAccessMethod) {
      return badRequest('Missing service context');
    }

    if (hasServiceType && !isAllowedServiceType(rawServiceType)) {
      return badRequest('Invalid serviceType');
    }

    if (hasAccessMethod && !isAllowedAccessMethod(rawAccessMethod)) {
      return badRequest('Invalid accessMethod');
    }

    const effectiveServiceType = hasServiceType
      ? rawServiceType
      : getServiceTypeForAccessMethod(rawAccessMethod);
    const effectiveAccessMethod = getAccessMethodForServiceType(effectiveServiceType);

    const accessVerified = body.accessVerified === true;
    if (!accessVerified) {
      return badRequest('accessVerified must be true');
    }

    const {
      customerEmail,
      customerName,
      customerPhone,
      propertyAddress,
      sewerAccessMethod,
      addOns = [],
      promoCode,
      // Calendar booking info
      appointmentStart,
      appointmentDisplay,
      appointmentDate,
      // Structured form fields
      occupancy,
      propertyAccess,
      cleanoutLocation,
      referrerName,
      buyersAgent,
      listingAgent,
      howHeardAboutUs,
      directions,
      propertyCity,
      propertyState,
      propertyZip,
      // Ticks on the review step
      agreeToTerms,
      subscribeNewsletter,
      // Optional tick beside the phone number
      textConsent,
      textConsentVersion,
    } = body;

    const normalizedCustomerEmail = sanitizeString(customerEmail);
    const normalizedCustomerName = sanitizeString(customerName);
    const normalizedCustomerPhone = sanitizeString(customerPhone);
    const normalizedPropertyAddress = sanitizeString(propertyAddress);
    const normalizedOccupancy = sanitizeString(occupancy);
    const normalizedPropertyAccess = sanitizeString(propertyAccess);
    const normalizedCleanoutLocation = sanitizeString(cleanoutLocation);
    const normalizedReferrerName = sanitizeString(referrerName);
    const normalizedBuyersAgent = sanitizeString(buyersAgent);
    const normalizedListingAgent = sanitizeString(listingAgent);
    const normalizedHowHeardAboutUs = sanitizeString(howHeardAboutUs);
    const normalizedDirections = sanitizeString(directions);
    const normalizedPropertyCity = sanitizeString(propertyCity);
    const normalizedPropertyState = sanitizeString(propertyState);
    const normalizedPropertyZip = sanitizeString(propertyZip);
    const normalizedAppointmentStart = sanitizeString(appointmentStart);
    const normalizedAppointmentDisplay = sanitizeString(appointmentDisplay);
    const normalizedAppointmentDate = sanitizeString(appointmentDate);
    const normalizedSewerAccessMethod = sanitizeString(sewerAccessMethod);

    if (!normalizedCustomerName) {
      return badRequest('customerName is required');
    }
    if (!isValidEmail(normalizedCustomerEmail)) {
      return badRequest('Valid customerEmail is required');
    }
    // The page asks for a phone number and ZIP too; the server is the check that cannot be skipped.
    if (!isValidBookingPhone(normalizedCustomerPhone)) {
      return badRequest('Please enter a phone number we can call, with the area code.');
    }
    if (!normalizedPropertyAddress) {
      return badRequest('propertyAddress is required');
    }
    if (normalizedCustomerName.length > 200 || normalizedCustomerPhone.length > 60 || normalizedPropertyAddress.length > 400) {
      return badRequest('The name, phone number or address is too long. Please shorten it.');
    }
    if (!normalizedOccupancy) {
      return badRequest('occupancy is required');
    }
    if (!normalizedPropertyAccess) {
      return badRequest('propertyAccess is required');
    }
    if (!normalizedCleanoutLocation) {
      return badRequest('cleanoutLocation is required');
    }
    if (!normalizedAppointmentStart || !normalizedAppointmentDisplay || !normalizedAppointmentDate) {
      return badRequest('appointment details are required');
    }
    const appointmentStartDate = new Date(normalizedAppointmentStart);
    if (!isOfferedSlotStart(appointmentStartDate)) {
      return badRequest('Please choose one of the appointment times shown.');
    }
    if (isSameDayOrPast(appointmentStartDate)) {
      return badRequest('Online booking starts tomorrow. Please choose another day or call us.');
    }
    // The server sets the full inspection window; the browser's end time is not used.
    const normalizedAppointmentStartIso = appointmentStartDate.toISOString();
    const normalizedAppointmentEnd = getBookingEndTime(normalizedAppointmentStartIso);
    if (!normalizedPropertyCity) {
      return badRequest('propertyCity is required');
    }
    if (!isValidZip(normalizedPropertyZip)) {
      return badRequest('Please enter the 5-digit ZIP code of the property.');
    }
    // Only an explicit "no" is refused: a page opened before this release does not send the tick.
    if (agreeToTerms === false) {
      return badRequest('Please agree to the terms of service.');
    }

    const answers: BookingAnswers = {
      occupancy: normalizedOccupancy,
      propertyAccess: normalizedPropertyAccess,
      cleanoutLocation: normalizedCleanoutLocation,
      referrerName: normalizedReferrerName,
      buyersAgent: normalizedBuyersAgent,
      listingAgent: normalizedListingAgent,
      howHeardAboutUs: normalizedHowHeardAboutUs,
      directions: normalizedDirections,
      propertyCity: normalizedPropertyCity,
      propertyState: normalizedPropertyState,
      propertyZip: normalizedPropertyZip,
    };
    for (const key of BOOKING_ANSWER_KEYS) {
      if (answers[key].length > answerLimit(key)) {
        return badRequest(`${BOOKING_ANSWER_NAMES[key]}: please keep this to ${answerLimit(key).toLocaleString('en-US')} characters. You have ${answers[key].length.toLocaleString('en-US')}.`);
      }
    }
    const termsAccepted = agreeToTerms === true ? 'yes' : 'not-recorded';
    const newsletterOptIn = subscribeNewsletter === true ? 'yes' : subscribeNewsletter === false ? 'no' : 'not-recorded';

    // Never a reason to refuse a booking: anything but a clear yes to today's words is not a yes.
    const texts = readTextConsent(textConsent, textConsentVersion, new Date(), visitorAddress(request.headers));

    const selectedAddOns = normalizeAddOns(addOns);

    // Build line items based on normalized selections.
    const lineItems: Array<{
      price_data: {
        currency: string;
        product_data: { name: string; description?: string };
        unit_amount: number;
      };
      quantity: number;
    }> = [];

    // Base inspection
    lineItems.push({
      price_data: {
        currency: 'usd',
        product_data: {
          name: STRIPE_PRODUCTS.STANDARD_INSPECTION.name,
          description: STRIPE_PRODUCTS.STANDARD_INSPECTION.description,
        },
        unit_amount: STRIPE_PRODUCTS.STANDARD_INSPECTION.amount,
      },
      quantity: 1,
    });

    // Add access method fees
    if (effectiveAccessMethod === 'roof-vent') {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: STRIPE_PRODUCTS.ROOF_VENT_ACCESS.name,
            description: STRIPE_PRODUCTS.ROOF_VENT_ACCESS.description,
          },
          unit_amount: STRIPE_PRODUCTS.ROOF_VENT_ACCESS.amount,
        },
        quantity: 1,
      });
    } else if (effectiveAccessMethod === 'toilet-pull') {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: STRIPE_PRODUCTS.TOILET_PULL.name,
            description: STRIPE_PRODUCTS.TOILET_PULL.description,
          },
          unit_amount: STRIPE_PRODUCTS.TOILET_PULL.amount,
        },
        quantity: 1,
      });
    }

    // Add-ons
    const addOnProductById: Record<AddOnId, typeof STRIPE_PRODUCTS.SAME_DAY_DELIVERY> = {
      'same-day': STRIPE_PRODUCTS.SAME_DAY_DELIVERY,
      'crawl-space': STRIPE_PRODUCTS.CRAWL_SPACE,
      'cleanout-cap': STRIPE_PRODUCTS.CLEANOUT_CAP,
      'additional-cleanout': STRIPE_PRODUCTS.ADDITIONAL_CLEANOUT,
    };

    for (const addOn of ADD_ON_OPTIONS) {
      if (!selectedAddOns.includes(addOn.id)) continue;
      const product = addOnProductById[addOn.id];
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
            description: product.description,
          },
          unit_amount: product.amount,
        },
        quantity: 1,
      });
    }

    // Apply promo discount if valid. Validate from the promo code only; never trust
    // client-supplied discount amounts as proof a discount should apply.
    const normalizedPromoCode = sanitizeString(promoCode);
    const hasValidPromo = isPromoCodeValid(normalizedPromoCode);
    const checkoutPricing = calculateCheckoutPricing(effectiveServiceType, selectedAddOns, normalizedPromoCode);
    
    // Get origin for redirect URLs
    const origin = request.headers.get('origin') || 'https://precisionsewerinspections.com';
    const stripeCustomerEmail = normalizedCustomerEmail || undefined;
    const messageText = composeBookingNotes(answers);

    // Create or get the SAVE10 coupon for 10% off
    let discounts: Array<{ coupon: string }> = [];

    if (hasValidPromo) {
      try {
        // Try to retrieve existing coupon
        await stripe.coupons.retrieve(STRIPE_PROMO_COUPON_ID);
      } catch {
        // Coupon doesn't exist, create it
        await stripe.coupons.create({
          id: STRIPE_PROMO_COUPON_ID,
          name: '10% Off First Inspection',
          percent_off: PROMO_PERCENT,
          duration: 'once',
        });
      }
      discounts = [{ coupon: STRIPE_PROMO_COUPON_ID }];
    }

    // Save full form data to database BEFORE Stripe redirect
    // This ensures no data is lost even if the customer abandons checkout
    let submissionId = '';
    try {
      const submission = await prisma.contactSubmission.create({
        data: {
          name: normalizedCustomerName,
          email: normalizedCustomerEmail,
          phone: normalizedCustomerPhone || null,
          serviceType: effectiveServiceType,
          source: 'stripe-booking',
          // Text column with no length limit; every answer above is already limited in length.
          message: `${messageText}\nAppointment texts: ${texts.answer}${texts.record && ` (${texts.record})`}\nAccess check ticked: yes\nTerms of service agreed: ${termsAccepted}\nNewsletter: ${newsletterOptIn}`,
          status: 'pending-payment',
          propertyAddress: normalizedPropertyAddress,
          propertyCity: normalizedPropertyCity || null,
          propertyState: normalizedPropertyState || null,
          propertyZip: normalizedPropertyZip || null,
          occupancy: normalizedOccupancy || null,
          propertyAccess: normalizedPropertyAccess || null,
          cleanoutLocation: normalizedCleanoutLocation || null,
          referrerName: normalizedReferrerName || null,
          buyersAgent: normalizedBuyersAgent || null,
          listingAgent: normalizedListingAgent || null,
          howHeardAboutUs: normalizedHowHeardAboutUs || null,
          directions: normalizedDirections || null,
          appointmentDate: normalizedAppointmentDate || null,
          appointmentTime: normalizedAppointmentDisplay || null,
          promoCode: hasValidPromo ? PROMO_CODE : null,
        },
      });
      submissionId = submission.id;
    } catch (dbError) {
      console.error('Error pre-saving booking data:', dbError);
      // Continue with checkout even if pre-save fails
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      discounts: discounts.length > 0 ? discounts : undefined,
      success_url: `${origin}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/contact`,
      customer_email: stripeCustomerEmail,
      metadata: {
        accessVerified: 'true',
        customerName: normalizedCustomerName,
        customerPhone: normalizedCustomerPhone,
        propertyAddress: normalizedPropertyAddress,
        accessMethod: effectiveAccessMethod,
        sewerAccessMethod: firstStripePart(normalizedSewerAccessMethod),
        addOns: selectedAddOns.join(','),
        promoCode: hasValidPromo ? PROMO_CODE : '',
        // Short combined copy, kept for older readers. The complete answers follow in their own fields.
        message: firstStripePart(messageText),
        ...answersToMetadata(answers),
        termsAccepted,
        newsletterOptIn,
        textConsent: texts.answer,
        textConsentRecord: texts.record,
        // Calendar booking info
        appointmentStart: normalizedAppointmentStartIso,
        appointmentEnd: normalizedAppointmentEnd,
        appointmentDisplay: normalizedAppointmentDisplay,
        appointmentDate: normalizedAppointmentDate,
        serviceType: effectiveServiceType,
        submissionId: submissionId || '',
        subtotalCents: String(checkoutPricing.subtotalCents),
        discountCents: String(checkoutPricing.discountCents),
      },
      payment_intent_data: {
        receipt_email: stripeCustomerEmail,
        metadata: {
          accessVerified: 'true',
          customerName: normalizedCustomerName,
          customerPhone: normalizedCustomerPhone,
          propertyAddress: normalizedPropertyAddress,
          promoCode: hasValidPromo ? PROMO_CODE : '',
          addOns: selectedAddOns.join(','),
          appointmentStart: normalizedAppointmentStartIso,
          appointmentEnd: normalizedAppointmentEnd,
          appointmentDisplay: normalizedAppointmentDisplay,
          appointmentDate: normalizedAppointmentDate,
        },
      },
    });

    await keepTextConsent(session.id, session.metadata || {});

    return NextResponse.json({ 
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
