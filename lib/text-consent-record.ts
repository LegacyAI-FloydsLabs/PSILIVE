/**
 * The permanent record of each yes to appointment texts.
 *
 * It is kept in two places: a table in this website's own database, where rows
 * can only be added, and the Stripe checkout the yes was given on, which is
 * outside that database. Either one can be lost without losing the record:
 * `scripts/text-consent-records.ts` compares them and puts back what is missing.
 */
import { isIP } from 'node:net';
import type Stripe from 'stripe';
import type { PrismaClient } from '@prisma/client';
import { prisma } from './db';
import { errorForLog } from './google-calendar';
import { parseTextConsentRecord } from './text-consent';

/** The visitor's internet address. The hosting sets the first header itself, so a visitor cannot choose it. */
export function visitorAddress(headers: Headers): string {
  const address = headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || '';
  return isIP(address) ? address : 'unknown';
}

// The same columns as TextConsentRecord in prisma/schema.prisma, plus the rule Prisma cannot describe.
const SET_UP = [
  `CREATE TABLE IF NOT EXISTS "TextConsentRecord" ("id" BIGSERIAL PRIMARY KEY, "checkoutId" TEXT NOT NULL, "phone" TEXT NOT NULL, "ip" TEXT NOT NULL, "wording" TEXT NOT NULL, "agreedAt" TIMESTAMPTZ(3) NOT NULL, "recordedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "TextConsentRecord_checkoutId_key" ON "TextConsentRecord"("checkoutId")`,
  `CREATE OR REPLACE FUNCTION text_consent_add_only() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Text consent records can only be added to.'; END $$`,
  `CREATE OR REPLACE TRIGGER text_consent_add_only BEFORE UPDATE OR DELETE OR TRUNCATE ON "TextConsentRecord" FOR EACH STATEMENT EXECUTE FUNCTION text_consent_add_only()`,
];

async function ensureTable(db: PrismaClient): Promise<void> {
  const [{ ready }] = await db.$queryRaw<{ ready: boolean }[]>`SELECT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'text_consent_add_only' AND tgrelid = to_regclass('"TextConsentRecord"')) AS ready`;
  if (ready) return;
  await db.$transaction(async (transaction) => {
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('psi-text-consent-table'))`;
    for (const statement of SET_UP) await transaction.$executeRawUnsafe(statement);
  });
}

/** Adds the yes on this checkout, if there is one. The same checkout twice is one row. */
async function addRecord(db: PrismaClient, session: Pick<Stripe.Checkout.Session, 'id' | 'metadata'>): Promise<boolean> {
  const kept = session.metadata?.textConsent === 'yes' ? parseTextConsentRecord(session.metadata.textConsentRecord) : null;
  if (!kept) return false;
  const { count } = await db.textConsentRecord.createMany({
    data: [{ checkoutId: session.id, phone: session.metadata!.customerPhone || '', ip: kept.ip, wording: kept.wording, agreedAt: kept.at }],
    skipDuplicates: true,
  });
  return count === 1;
}

/** Called once the checkout exists, so the copy on Stripe is already safe. Never a reason to refuse a booking. */
export async function keepTextConsent(checkoutId: string, metadata: Record<string, string>): Promise<void> {
  if (metadata.textConsent !== 'yes') return;
  try {
    await ensureTable(prisma);
    await addRecord(prisma, { id: checkoutId, metadata });
  } catch (error) {
    console.error(`Text consent for ${checkoutId} is on Stripe but not in the database yet:`, errorForLog(error));
  }
}

/** Compares the two copies. With `restore`, adds to the database every yes that only Stripe has. */
export async function compareTextConsent(db: PrismaClient, stripe: Stripe, restore: boolean): Promise<{ onStripe: number; inDatabase: number; missing: string[]; added: number }> {
  if (restore) await ensureTable(db);
  const [{ present }] = await db.$queryRaw<{ present: boolean }[]>`SELECT to_regclass('"TextConsentRecord"') IS NOT NULL AS present`;
  const known = new Set(present ? (await db.textConsentRecord.findMany({ select: { checkoutId: true } })).map((row) => row.checkoutId) : []);
  const result = { onStripe: 0, inDatabase: known.size, missing: [] as string[], added: 0 };
  for await (const session of stripe.checkout.sessions.list({ limit: 100 })) {
    if (session.metadata?.textConsent !== 'yes') continue;
    result.onStripe++;
    if (known.has(session.id)) continue;
    result.missing.push(session.id);
    if (restore && await addRecord(db, session)) result.added++;
  }
  return result;
}
