/**
 * Compare the two copies of the texting record: this website's database and Stripe.
 *
 *   npx tsx scripts/text-consent-records.ts            look only, changes nothing
 *   npx tsx scripts/text-consent-records.ts --restore  add to the database what only Stripe has
 *
 * Needs DATABASE_URL and STRIPE_SECRET_KEY. A read-only Stripe key is enough.
 * Prints counts and checkout ids, never a phone number.
 */
import Stripe from 'stripe';
import { createPrismaClient } from '../lib/prisma-client';
import { compareTextConsent } from '../lib/text-consent-record';

async function main() {
  const restore = process.argv.includes('--restore');
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is required.');
  const db = createPrismaClient();
  try {
    const { onStripe, inDatabase, missing, added } = await compareTextConsent(db, new Stripe(process.env.STRIPE_SECRET_KEY), restore);
    console.log(`Yeses on Stripe: ${onStripe}. In the database${restore ? ' before this' : ''}: ${inDatabase}. Missing from the database: ${missing.length}.`);
    if (missing.length) console.log(restore ? `Added: ${added}.` : `Run again with --restore to add them:\n${missing.join('\n')}`);
  } finally { await db.$disconnect(); }
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
