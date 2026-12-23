import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import Stripe from 'stripe';
import { processPaidCheckout } from '@/lib/booking-notice';

// Disable body parsing - we need raw body for signature verification
export const runtime = 'nodejs';
// Usually a few seconds. The room is for a calendar or mail server that is slow to answer.
export const maxDuration = 300;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    // Verify webhook signature
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } else {
      // For development without webhook secret
      event = JSON.parse(body) as Stripe.Event;
    }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.error('Webhook signature verification failed:', errorMessage);
    return NextResponse.json(
      { error: `Webhook Error: ${errorMessage}` },
      { status: 400 }
    );
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        return await handlePaidCheckout(event.data.object.id);
      case 'payment_intent.succeeded': {
        // A second chance if the checkout notice is missed, and the notice that a
        // slower payment method has paid. Handling the same checkout twice is safe.
        const sessions = await stripe.checkout.sessions.list({
          payment_intent: event.data.object.id,
          limit: 1,
        });
        const session = sessions.data?.[0];
        if (session) return await handlePaidCheckout(session.id);
        console.log('No checkout session found for payment intent:', event.data.object.id);
        break;
      }
      case 'payment_intent.payment_failed':
        console.log('Payment failed:', event.data.object.id);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    // Stripe calls again after an error, so a short outage delays the work instead of losing it.
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}

async function handlePaidCheckout(sessionId: string) {
  const outcome = await processPaidCheckout(sessionId);
  console.log('Paid checkout handled:', { sessionId, ...outcome });
  if (outcome.status === 'retry') {
    return NextResponse.json({ error: 'Not finished; please send this notice again', waitingOn: outcome.waitingOn }, { status: 503 });
  }
  return NextResponse.json({ received: true });
}
