/**
 * Runs made-up bookings through the real checkout route, the real Stripe webhook
 * route, the real database locks and real SMTP delivery to local Mailpit. Stripe
 * and Google are the made-up servers in test-data/fake-providers.ts.
 * Run: npm run test:booking
 */
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { createRequire } from 'node:module';
import { connect, createServer, type Socket } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import type { ContactSubmission } from '@prisma/client';
import nodemailer from 'nodemailer';
import { assertTestDatabase } from './test-data/guard';
import { startFakeProviders } from './test-data/fake-providers';
import { getPaidBookingEmail } from '../lib/booking-email';
import { sample } from './booking-email-samples';
import { TEXT_CONSENT_VERSION, TEXT_CONSENT_WORDING } from '../lib/text-consent';

const PRIVATE_COPIES = 'private-one@example.test, private-two@example.test, not-an-address';
const STAFF = ['Ryan@PrecisionSewerInspections.com', 'Douglas@PrecisionSewerInspections.com', 'private-one@example.test', 'private-two@example.test'];
const fingerprint = (value: string) => createHash('sha256').update(value.trim().toLowerCase()).digest('hex').slice(0, 10);

interface Mail { MessageID: string; ID: string; Subject: string }
interface FullMail extends Mail { HTML: string; Text: string; To: { Address: string }[] }

/** Sits between the website and Mailpit so mail can fail completely or after a set number of messages. */
async function startMailGate(port: number) {
  const gate = { down: false, allow: Infinity };
  const server = createServer((client: Socket) => {
    if (gate.down || gate.allow <= 0) { client.destroy(); return; }
    gate.allow--;
    const upstream = connect(11025, '127.0.0.1');
    client.pipe(upstream).pipe(client);
    client.on('error', () => upstream.destroy()); upstream.on('error', () => client.destroy());
  });
  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
  return { gate, close: () => server.close() };
}

/** A mail server that keeps only who each message was for, and refuses an address, or the sender, when told to. */
async function startRecorder() {
  const state = { port: 0, sent: [] as string[], refuse: {} as Record<string, string>, close: () => {} };
  const server = createServer((socket) => {
    let to = ''; let data = false; let left = '';
    const say = (line: string) => socket.write(`${line}\r\n`);
    socket.on('error', () => {}); say('220 recorder');
    socket.on('data', (chunk) => {
      left += chunk.toString('latin1');
      for (let at = left.indexOf('\r\n'); at >= 0; at = left.indexOf('\r\n')) {
        const line = left.slice(0, at); left = left.slice(at + 2);
        if (data) { if (line === '.') { data = false; state.sent.push(to); say('250 ok'); } continue; }
        if (/^MAIL FROM/i.test(line)) say(state.refuse.sender || '250 ok');
        else if (/^RCPT TO/i.test(line)) { to = line.match(/<(.*)>/)![1].toLowerCase(); say(state.refuse[to] || '250 ok'); }
        else if (/^DATA/i.test(line)) { data = true; say('354 go'); }
        else if (/^QUIT/i.test(line)) { say('221 bye'); socket.end(); } else say('250 ok');
      }
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  state.port = (server.address() as { port: number }).port;
  state.close = () => { server.close(); };
  return state;
}

async function main() {
  assertTestDatabase();
  assert.equal(process.env.PSI_TEST_MODE, 'true');
  const fake = await startFakeProviders(Number(process.env.PSI_FAKE_PROVIDER_PORT));
  const { gate, close: closeGate } = await startMailGate(11026);
  Object.assign(process.env, {
    SMTP_PORT: '11026',
    STRIPE_SECRET_KEY: 'sk_test_made_up', STRIPE_WEBHOOK_SECRET: fake.webhookSecret,
    GOOGLE_CALENDAR_ID: 'made-up-calendar', GOOGLE_SERVICE_ACCOUNT_EMAIL: 'made-up@example.test',
    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } }).privateKey,
    BOOKING_NOTIFY_EMAIL: PRIVATE_COPIES,
  });
  const { NextRequest } = await import('next/server');
  const { prisma } = await import('../lib/db');
  const { POST: checkout } = await import('../app/api/stripe/checkout/route');
  const { POST: webhook } = await import('../app/api/stripe/webhook/route');
  const { POST: confirm } = await import('../app/api/booking/confirm/route');
  const { isOfferedSlotStart } = await import('../lib/google-calendar');
  const { stripe } = await import('../lib/stripe');
  const { compareTextConsent } = await import('../lib/text-consent-record');
  const quiet = process.env.BOOKING_CHECK_VERBOSE !== '1';
  const say = console.log.bind(console);
  if (quiet) { console.log = () => {}; console.error = () => {}; }

  const run = Date.now().toString(36);
  let used = 0;
  function nextSlot() {
    const index = used++;
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Indianapolis' }).format(new Date(Date.now() + (2 + Math.floor(index / 5)) * 86_400_000));
    const time = ['07:00', '09:30', '12:00', '14:30', '17:00'][index % 5];
    const start = ['-04:00', '-05:00'].map((offset) => new Date(`${day}T${time}:00${offset}`)).find((date) => isOfferedSlotStart(date))!;
    return { day, start: start.toISOString() };
  }
  const form = (label: string, changes: Record<string, unknown> = {}) => {
    const slot = nextSlot();
    return {
      customerEmail: `${label}-${run}@example.test`, customerName: `Test ${label}`, customerPhone: '(317) 555-0142',
      propertyAddress: `100 ${label} Street, Carmel, Indiana 46032`, propertyCity: 'Carmel', propertyState: 'Indiana', propertyZip: '46032',
      accessVerified: true, serviceType: 'sewer-inspection', accessMethod: 'cleanout', addOns: [], promoCode: '',
      appointmentStart: slot.start, appointmentDisplay: 'made-up display', appointmentDate: slot.day,
      occupancy: 'vacant', propertyAccess: 'Lockbox 4321', cleanoutLocation: 'Front yard', sewerAccessMethod: 'Front yard',
      referrerName: '', buyersAgent: '', listingAgent: '', howHeardAboutUs: '', directions: '',
      agreeToTerms: true, subscribeNewsletter: false, ...changes,
    };
  };
  const request = (path: string, body: string, headers: Record<string, string> = {}) =>
    new NextRequest(`http://localhost:3001${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', origin: 'http://localhost:3001', ...headers }, body });
  const VISITOR = '203.0.113.7';
  async function open(body: Record<string, unknown>): Promise<string> {
    const response = await checkout(request('/api/stripe/checkout', JSON.stringify(body), { 'x-forwarded-for': `${VISITOR}, 198.51.100.9` }));
    const result = await response.json();
    assert.equal(response.status, 200, JSON.stringify(result));
    return result.sessionId;
  }
  async function notify(type: string, id: string): Promise<number> {
    const { body, signature } = fake.signed(type, id);
    return (await webhook(request('/api/stripe/webhook', body, { 'stripe-signature': signature }))).status;
  }
  const COMPLETED = 'checkout.session.completed'; const SUCCEEDED = 'payment_intent.succeeded';
  const arrive = (id: string) => confirm(request('/api/booking/confirm', JSON.stringify({ sessionId: id })));
  async function mailFor(id: string): Promise<{ staff: FullMail[]; receipts: FullMail[]; keys: string[] }> {
    await delay(150);
    const listed = await (await fetch('http://127.0.0.1:11225/api/v1/messages?limit=500')).json() as { messages: Mail[] };
    const mine = listed.messages.filter((mail) => mail.MessageID.startsWith(`psi-booking.${fingerprint(id)}.`));
    const full = await Promise.all(mine.map(async (mail) => (await fetch(`http://127.0.0.1:11225/api/v1/message/${mail.ID}`)).json() as Promise<FullMail>));
    const keyOf = (mail: Mail) => mail.MessageID.split('@')[0].split('.').slice(2).join('.');
    return { staff: full.filter((mail) => keyOf(mail) !== 'receipt'), receipts: full.filter((mail) => keyOf(mail) === 'receipt'), keys: full.map(keyOf).sort() };
  }
  const everyone = [...STAFF.map(fingerprint), 'receipt'].sort();
  /** Every staff address got exactly one copy and the client exactly one receipt. */
  async function expectOneEach(id: string): Promise<FullMail> {
    const mail = await mailFor(id);
    assert.deepEqual(mail.keys, everyone);
    assert.ok(mail.staff.every((item) => item.Subject === mail.staff[0].Subject && item.Text === mail.staff[0].Text), 'every address gets the same email');
    return mail.staff[0];
  }
  /** Staff were told that the calendar was unreachable, then got exactly one update each. The client still has one receipt. */
  async function expectOneUpdateEach(id: string): Promise<FullMail> {
    const mail = await mailFor(id);
    assert.deepEqual(mail.keys, [...everyone, ...STAFF.map((address) => `${fingerprint(address)}.update`)].sort());
    const updates = mail.staff.filter((item) => item.MessageID.includes('.update@'));
    assert.ok(updates.every((item) => item.Text === updates[0].Text));
    has(updates[0], 'This is an update to the earlier email about this booking');
    return updates[0];
  }
  const entriesFor = (id: string) => [...fake.events.values()].filter((event) => event.extendedProperties?.private?.psiCheckoutSession === id);
  const has = (mail: FullMail, ...parts: string[]) => { for (const part of parts) assert.ok(mail.Text.includes(part), `missing "${part}" in:\n${mail.Text}`); };
  const passed: string[] = [];
  const check = async (name: string, work: () => Promise<void>) => {
    const started = Date.now();
    try { await work(); } catch (error) { say(`FAIL  ${name}`); throw error; }
    passed.push(name); say(`ok    ${name} (${((Date.now() - started) / 1000).toFixed(1)} s)`);
  };

  await check('normal booking: both Stripe notices and the client browser arrive together; one entry, one email each', async () => {
    const id = await open(form('normal'));
    fake.pay(id, { deliver: false });
    const [first, second, browser] = await Promise.all([notify(COMPLETED, id), notify(SUCCEEDED, id), arrive(id)]);
    assert.deepEqual([first, second, browser.status], [200, 200, 200]);
    assert.equal((await browser.json()).reason, 'confirmed');
    assert.equal(entriesFor(id).length, 1);
    const mail = await expectOneEach(id);
    assert.match(mail.Subject, /^\[PSI TEST\] Paid booking: Test normal, \w{3}, \w{3} \d+ at \d+:\d\d [AP]M, 100 normal Street/);
    has(mail, 'CALENDAR: On the calendar', 'PAYMENT: $159.00 paid', 'Confirmed by Stripe.', "Buyer's agent: Not given", 'Directions: Not given', 'Add-ons: None chosen', 'Terms of service: Agreed', 'Newsletter: No', 'Occupied or vacant: Vacant', 'How to get in: Lockbox 4321', 'Open the calendar entry: https://www.google.com/calendar/event?eid=');
    assert.ok(mail.HTML.includes('href="tel:+13175550142"') && mail.HTML.includes('google.com/maps/search'));
    const record = await prisma.contactSubmission.findFirstOrThrow({ where: { stripeSessionId: id } });
    assert.equal(record.status, 'paid'); assert.equal(record.amountPaid, 159);
    assert.match(record.message, /Terms of service agreed: yes\nNewsletter: no$/);
  });

  await check('20 repeated notices and 5 browsers at once; still one entry and one email each', async () => {
    const id = await open(form('burst'));
    fake.pay(id, { deliver: false });
    const results = await Promise.all([...Array.from({ length: 20 }, (_, index) => notify(index % 2 ? COMPLETED : SUCCEEDED, id)), ...Array.from({ length: 5 }, async () => (await arrive(id)).status)]);
    assert.ok(results.every((status) => status === 200), String(results));
    assert.equal(entriesFor(id).length, 1);
    await expectOneEach(id);
  });

  await check('two separate website servers get the two notices at the same moment; the database lets one work', async () => {
    const load = createRequire(__filename);
    const files = [load.resolve('../lib/booking-notice'), load.resolve('../app/api/stripe/webhook/route')];
    const saved = files.map((file) => load.cache[file]);
    files.forEach((file) => { delete load.cache[file]; });
    const { POST: otherServer } = load(files[1]) as { POST: typeof webhook };
    files.forEach((file, index) => { load.cache[file] = saved[index]; });
    assert.notEqual(otherServer, webhook);
    fake.calendarDelayMs = 150;
    const id = await open(form('twoservers'));
    fake.pay(id, { deliver: false });
    const { body, signature } = fake.signed(SUCCEEDED, id);
    const [one, two, browser] = await Promise.all([notify(COMPLETED, id), otherServer(request('/api/stripe/webhook', body, { 'stripe-signature': signature })), arrive(id)]);
    fake.calendarDelayMs = 0;
    assert.deepEqual([one, two.status, browser.status], [200, 200, 200]);
    assert.equal((await browser.json()).reason, 'confirmed');
    assert.equal(entriesFor(id).length, 1);
    await expectOneEach(id);
  });

  const longText = (word: string) => `${word} start. ${`${word} detail with café, piñata and 🏡. `.repeat(60)}`.slice(0, 1370).replace(/[^\w.]+$/, '') + ` ${word} end`;
  await check('every field filled, at full length, with code typed into it: complete, and shown as text', async () => {
    const answers = { propertyAccess: longText('gate'), cleanoutLocation: longText('cleanout'), directions: longText('drive'), buyersAgent: longText('buyer'), listingAgent: longText('seller'), referrerName: '<script>alert(1)</script><img src=x onerror=alert(2)>' };
    const id = await open(form('full', {
      ...answers, sewerAccessMethod: answers.cleanoutLocation, customerName: 'O\'Hara & <b>Sons</b>\r\nBcc: other@example.test', howHeardAboutUs: 'home-inspector', occupancy: 'tenant-occupied',
      serviceType: 'sewer-inspection-toilet', accessMethod: 'toilet-pull', addOns: ['same-day', 'crawl-space', 'cleanout-cap', 'additional-cleanout'], promoCode: 'save10', subscribeNewsletter: true, textConsent: true, textConsentVersion: TEXT_CONSENT_VERSION,
    }));
    const { metadata } = fake.sessions.get(id)!;
    assert.ok(Object.keys(metadata).length <= 46, `room must remain for progress fields: ${Object.keys(metadata).length}`);
    fake.pay(id, { deliver: false });
    assert.equal(await notify(COMPLETED, id), 200);
    const mail = await expectOneEach(id);
    has(mail, ...Object.values(answers), 'How they heard of us: Home Inspector', 'Occupied or vacant: Tenant Occupied', 'Entry point: Toilet pull and reset', 'Same-Day Report Delivery ($39.00)', 'Additional Cleanout Inspection ($129.00)', 'with code SAVE10', 'Newsletter: Yes', 'Ticked: "I confirm toilet pull/reset access');
    assert.ok(!/<script|<img|<b>Sons/i.test(mail.HTML), 'typed code must not become part of the page');
    assert.ok(mail.HTML.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!/[\r\n]/.test(mail.Subject) && mail.To.length === 1);
    assert.equal(entriesFor(id).length, 1);
    assert.ok(Buffer.byteLength(mail.HTML) < 100_000, 'Gmail hides the end of messages over 102 KB');
  });

  await check('the texts box: a yes is kept with its time and exact words, anything else is never a yes, and the booking goes ahead either way', async () => {
    const kept = async (label: string, changes: Record<string, unknown>) => {
      const before = Date.now();
      const id = await open(form(label, changes));
      const { metadata } = fake.sessions.get(id)!;
      fake.pay(id, { deliver: false });
      assert.equal(await notify(COMPLETED, id), 200);
      const mail = await expectOneEach(id);
      assert.ok(!mail.Text.includes('text me about') && !mail.Text.includes('Appointment texts'), 'the staff email is unchanged');
      const { message } = await prisma.contactSubmission.findFirstOrThrow({ where: { stripeSessionId: id } });
      return { metadata, message, before };
    };
    const yes = await kept('textyes', { textConsent: true, textConsentVersion: TEXT_CONSENT_VERSION });
    assert.equal(yes.metadata.textConsent, 'yes');
    const [at, ip, words] = yes.metadata.textConsentRecord.split(' | ');
    assert.equal(words, TEXT_CONSENT_WORDING); assert.equal(ip, VISITOR);
    assert.ok(Date.parse(at) >= yes.before && Date.parse(at) <= Date.now(), at);
    assert.ok(yes.message.includes(`\nAppointment texts: yes (${at} | ${ip} | ${TEXT_CONSENT_WORDING})\n`), yes.message);
    for (const [label, changes, answer] of [
      ['textno', { textConsent: false, textConsentVersion: TEXT_CONSENT_VERSION }, 'no'],
      ['textoldpage', {}, 'not-recorded'],
      ['textoldwords', { textConsent: true, textConsentVersion: '0000000000000000' }, 'not-recorded'],
      ['textnoversion', { textConsent: true }, 'not-recorded'],
      ['textword', { textConsent: 'yes', textConsentVersion: TEXT_CONSENT_VERSION }, 'not-recorded'],
    ] as const) {
      const { metadata, message } = await kept(label, changes);
      assert.equal(metadata.textConsent, answer, label);
      assert.equal(metadata.textConsentRecord, undefined, label);
      assert.ok(message.includes(`\nAppointment texts: ${answer}\n`), message);
    }
  });

  await check('the permanent record: a yes adds one row, nothing can change or remove it, and a lost database is rebuilt from Stripe', async () => {
    const sort = <T extends { checkoutId: string }>(rows: T[]) => rows.map(({ checkoutId, ...row }) => ({ checkoutId, ...row })).sort((a, b) => a.checkoutId.localeCompare(b.checkoutId));
    const rows = async () => sort((await prisma.textConsentRecord.findMany()).map(({ checkoutId, phone, ip, wording, agreedAt }) => ({ checkoutId, phone, ip, wording, agreedAt: agreedAt.toISOString() })));
    const mine = async (id: string) => (await rows()).filter((row) => row.checkoutId === id);
    const ticked = { textConsent: true, textConsentVersion: TEXT_CONSENT_VERSION };
    const id = await open(form('recordyes', ticked));
    const [at] = fake.sessions.get(id)!.metadata.textConsentRecord.split(' | ');
    assert.deepEqual(await mine(id), [{ checkoutId: id, phone: '(317) 555-0142', ip: VISITOR, wording: TEXT_CONSENT_WORDING, agreedAt: at }]);
    for (const answer of [{ ...ticked, textConsent: false }, { textConsent: true }, {}]) assert.deepEqual(await mine(await open(form('recordno', answer))), []);
    for (const change of ['UPDATE "TextConsentRecord" SET phone = \'x\'', 'DELETE FROM "TextConsentRecord"', 'TRUNCATE "TextConsentRecord"']) {
      await assert.rejects(prisma.$executeRawUnsafe(change), /can only be added to/, change);
    }
    // Eight people agree at once while the table does not exist yet, as on the first day.
    await prisma.$executeRawUnsafe('DROP TABLE "TextConsentRecord"');
    const together = await Promise.all(Array.from({ length: 8 }, () => open(form('recordmany', ticked))));
    for (const each of together) assert.equal((await mine(each)).length, 1);
    // The database cannot be written: the booking goes ahead and the yes is still on Stripe.
    const original = prisma.$queryRaw;
    Object.defineProperty(prisma, '$queryRaw', { configurable: true, value: async () => { throw new Error('made-up database outage'); } });
    const unsaved = await open(form('recorddown', ticked));
    Object.defineProperty(prisma, '$queryRaw', { configurable: true, value: original });
    assert.deepEqual(await mine(unsaved), []);
    assert.equal(fake.sessions.get(unsaved)!.metadata.textConsent, 'yes');
    // The whole table is lost. Looking changes nothing; restoring brings back every yes, once, and it is locked again.
    const all = [...fake.sessions.values()].filter((session) => session.metadata.textConsent === 'yes').map((session) => session.id);
    assert.deepEqual(await compareTextConsent(prisma, stripe, true).then(({ missing }) => missing.includes(unsaved)), true);
    const before = await rows();
    assert.deepEqual(before.map((row) => row.checkoutId), [...all].sort((a, b) => a.localeCompare(b)));
    await prisma.$executeRawUnsafe('DROP TABLE "TextConsentRecord"');
    const looked = await compareTextConsent(prisma, stripe, false);
    assert.deepEqual([looked.onStripe, looked.inDatabase, looked.missing.length, looked.added], [all.length, 0, all.length, 0]);
    const restored = await compareTextConsent(prisma, stripe, true);
    assert.equal(restored.added, all.length);
    assert.deepEqual(await rows(), before);
    assert.deepEqual(await compareTextConsent(prisma, stripe, true), { onStripe: all.length, inDatabase: all.length, missing: [], added: 0 });
    await assert.rejects(prisma.$executeRawUnsafe('DELETE FROM "TextConsentRecord"'), /can only be added to/);
  });

  await check('the website failed to save the booking: every answer still reaches the email, and the record is rebuilt', async () => {
    const id = await open(form('unsaved', { buyersAgent: 'Pat Agent 317-555-0111', directions: 'Second drive on the left', howHeardAboutUs: 'google' }));
    await prisma.contactSubmission.delete({ where: { id: fake.sessions.get(id)!.metadata.submissionId } });
    fake.pay(id, { deliver: false });
    assert.equal(await notify(COMPLETED, id), 200);
    has(await expectOneEach(id), "Buyer's agent: Pat Agent 317-555-0111", 'Directions: Second drive on the left', 'How they heard of us: Google Search', 'Cleanout location: Front yard');
    const record = await prisma.contactSubmission.findFirstOrThrow({ where: { stripeSessionId: id } });
    assert.equal(record.buyersAgent, 'Pat Agent 317-555-0111'); assert.equal(record.propertyZip, '46032');
  });

  await check('checkout opened before this release and paid after it', async () => {
    const id = await open(form('older', { listingAgent: 'Lee Lister' }));
    const session = fake.sessions.get(id)!;
    const kept = ['accessVerified', 'customerName', 'customerPhone', 'propertyAddress', 'accessMethod', 'sewerAccessMethod', 'addOns', 'message', 'appointmentStart', 'appointmentDate', 'appointmentDisplay', 'serviceType', 'submissionId'];
    session.metadata = Object.fromEntries(Object.entries(session.metadata).filter(([key]) => kept.includes(key)));
    fake.pay(id, { deliver: false });
    assert.equal(await notify(COMPLETED, id), 200);
    has(await expectOneEach(id), 'Listing agent: Lee Lister', "Buyer's agent: Not given", 'Terms of service: Not recorded');
  });

  await check('checkout opened before this release, and the payment record cannot be written: the saved answers still reach the email', async () => {
    const id = await open(form('olderdown', { directions: 'Past the red barn', buyersAgent: 'Pat Agent' }));
    const session = fake.sessions.get(id)!;
    const kept = ['accessVerified', 'customerName', 'customerPhone', 'propertyAddress', 'accessMethod', 'message', 'appointmentStart', 'appointmentDate', 'appointmentDisplay', 'serviceType', 'submissionId'];
    session.metadata = { ...Object.fromEntries(Object.entries(session.metadata).filter(([key]) => kept.includes(key))), message: 'cut short' };
    fake.pay(id, { deliver: false });
    const table = prisma.contactSubmission; const update = table.update;
    Object.defineProperty(table, 'update', { configurable: true, value: async () => { throw new Error('made-up write failure'); } });
    const first = await notify(COMPLETED, id);
    Object.defineProperty(table, 'update', { configurable: true, value: update });
    assert.equal(first, 503);
    has(await expectOneEach(id), 'Directions: Past the red barn', "Buyer's agent: Pat Agent", 'How to get in: Lockbox 4321');
    assert.equal(await notify(SUCCEEDED, id), 200);
    await expectOneEach(id);
    assert.equal((await prisma.contactSubmission.findFirstOrThrow({ where: { stripeSessionId: id } })).status, 'paid');
  });

  await check('appointment moved on the calendar, and only the read-back fails: the email gives the new time, not the old one', async () => {
    const moved = { ...sample, calendar: { result: { ...sample.calendar.result!, appointment: { date: '2027-01-15T19:30:00.000Z', display: '' } }, entry: null } };
    const { subject, textContent, htmlContent } = getPaidBookingEmail(moved);
    assert.match(subject, /Fri, Jan 15 at 2:30 PM/);
    assert.ok(textContent.includes('Friday, January 15, 2027, 2:30 PM') && htmlContent.includes('Friday, January 15, 2027'));
    assert.ok(!textContent.includes('12:00 PM'), 'the old end time must not appear');
    assert.ok(textContent.includes('The client chose Thu, Jan 14 at 9:30 AM.'));
  });

  await check('payment link: real name from Stripe, says there is no appointment', async () => {
    const id = `cs_test_link${run}`;
    fake.sessions.set(id, {
      id, object: 'checkout.session', status: 'open', payment_status: 'unpaid', mode: 'payment', livemode: false, currency: 'usd', created: Math.floor(Date.now() / 1000),
      amount_subtotal: 30000, amount_total: 30000, total_details: { amount_discount: 0 }, customer_email: null, metadata: {}, payment_intent: null, payment_method_types: ['cashapp'],
      customer_details: { name: 'Made Up Payer', email: `payer-${run}@example.test`, phone: null, address: { line1: '9 Card Street', line2: null, city: 'Fishers', state: 'IN', postal_code: '46038' } },
      line_items: { object: 'list', data: [{ description: 'Commercial camera inspection', quantity: 1 }] },
    });
    fake.pay(id, { deliver: false });
    assert.deepEqual(await Promise.all([notify(COMPLETED, id), notify(SUCCEEDED, id)]), [200, 200]);
    const mail = await expectOneEach(id);
    assert.equal(mail.Subject, '[PSI TEST] Paid by link, no appointment: Made Up Payer, $300.00');
    has(mail, 'CALENDAR: No appointment', 'Paid for: Commercial camera inspection', '9 Card Street, Fishers, IN 46038', 'It may not be the property', 'Paid with: Cash App', 'Phone: Not given');
    assert.equal(entriesFor(id).length, 0);
    assert.equal(await prisma.contactSubmission.count({ where: { stripeSessionId: id } }), 1);
  });

  await check('time already taken by a Zapier-style copy of the same booking: says so and links it', async () => {
    const body = form('Copy');
    const end = new Date(Date.parse(body.appointmentStart) + 9_000_000).toISOString();
    fake.events.set('zapcopy', { id: 'zapcopy', status: 'confirmed', summary: 'Sewer Inspection - Test Copy', description: 'Customer: Test Copy\nPhone: \nAddress: , , 46032', start: { dateTime: body.appointmentStart }, end: { dateTime: end }, htmlLink: 'https://www.google.com/calendar/event?eid=zapcopy' });
    const id = await open(body);
    fake.pay(id, { deliver: false });
    assert.equal(await notify(COMPLETED, id), 200);
    const mail = await expectOneEach(id);
    assert.match(mail.Subject, /Paid booking, NOT on the calendar: Test Copy/);
    has(mail, 'Something else is already in that time.', 'In that time: Sewer Inspection - Test Copy', "It has this client's name", 'eid=zapcopy', 'Time the client chose:');
    assert.equal(entriesFor(id).length, 0);
  });

  await check('two clients pay for the same time at once: one gets it, the other email warns', async () => {
    const one = form('racerone'); const two = form('racertwo', { appointmentStart: one.appointmentStart, appointmentDate: one.appointmentDate });
    const ids = [await open(one), await open(two)];
    ids.forEach((id) => fake.pay(id, { deliver: false }));
    assert.deepEqual(await Promise.all(ids.map((id) => notify(COMPLETED, id))), [200, 200]);
    const mails = await Promise.all(ids.map(expectOneEach));
    assert.equal(ids.flatMap(entriesFor).length, 1);
    assert.deepEqual(mails.map((mail) => mail.Subject.includes('NOT on the calendar')).sort(), [false, true]);
  });

  await check('calendar down: the payment email still goes out with a warning; the entry is added by itself, and one update says so', async () => {
    const id = await open(form('caldown'));
    fake.pay(id, { deliver: false });
    fake.calendarDown = true;
    assert.equal(await notify(COMPLETED, id), 503);
    const mail = await expectOneEach(id);
    assert.match(mail.Subject, /Paid booking, NOT on the calendar/);
    has(mail, 'CALENDAR: Not on the calendar yet', 'Google Calendar did not answer.', 'PAYMENT: $159.00 paid', 'keeps trying on its own');
    assert.equal(await notify(SUCCEEDED, id), 503);
    fake.calendarDown = false;
    await expectOneEach(id);
    gate.allow = 3;
    assert.equal(await notify(COMPLETED, id), 503, 'some updates could not be sent');
    gate.allow = Infinity;
    assert.deepEqual(await Promise.all([notify(COMPLETED, id), notify(SUCCEEDED, id)]), [200, 200]);
    assert.equal(entriesFor(id).length, 1);
    const update = await expectOneUpdateEach(id);
    assert.match(update.Subject, /Now on the calendar, paid booking: Test caldown/);
    has(update, 'CALENDAR: On the calendar', 'How to get in: Lockbox 4321');
    assert.equal(await notify(SUCCEEDED, id), 200);
    await expectOneUpdateEach(id);
  });

  await check('calendar down, and by the time it answers the slot is gone: the update says so and names what is there', async () => {
    const body = form('late');
    const id = await open(body);
    fake.pay(id, { deliver: false });
    fake.calendarDown = true;
    assert.equal(await notify(COMPLETED, id), 503);
    fake.calendarDown = false;
    fake.events.set('late', { id: 'late', status: 'confirmed', summary: 'Phone booking', start: { dateTime: body.appointmentStart }, end: { dateTime: new Date(Date.parse(body.appointmentStart) + 9_000_000).toISOString() } });
    assert.equal(await notify(COMPLETED, id), 200);
    const update = await expectOneUpdateEach(id);
    assert.match(update.Subject, /Paid booking, NOT on the calendar: Test late/);
    has(update, 'In that time: Phone booking');
  });

  await check('entry made but mail was down, then the calendar cannot be read: never says it is missing', async () => {
    const id = await open(form('reread'));
    fake.pay(id, { deliver: false });
    gate.down = true;
    assert.equal(await notify(COMPLETED, id), 503);
    gate.down = false; fake.calendarDown = true;
    assert.equal(await notify(COMPLETED, id), 200);
    fake.calendarDown = false;
    const mail = await expectOneEach(id);
    assert.match(mail.Subject, /Paid booking, check the calendar: Test reread/);
    has(mail, 'CALENDAR: Check the calendar', 'before you add anything');
    assert.ok(!/not on the calendar/i.test(mail.Subject + mail.Text));
    assert.equal(entriesFor(id).length, 1);
  });

  await check('the last notice arrives while an earlier one is still reading an unpaid checkout: nothing is lost', async () => {
    const id = await open(form('early'));
    const early = prisma.$transaction.bind(prisma);
    let letGo = () => {}; const held = new Promise<void>((resolve) => { letGo = resolve; });
    // Hold the first run after it has read the unpaid checkout, before it reports back.
    Object.defineProperty(prisma, '$transaction', { configurable: true, value: async (...parts: Parameters<typeof early>) => { const result = await early(...parts); await held; return result; } });
    const first = notify(COMPLETED, id);
    await delay(400);
    Object.defineProperty(prisma, '$transaction', { configurable: true, value: early });
    fake.pay(id, { deliver: false });
    const second = notify(COMPLETED, id);
    await delay(200); letGo();
    assert.deepEqual(await Promise.all([first, second]), [200, 200]);
    await expectOneEach(id);
    assert.equal(entriesFor(id).length, 1);
  });

  await check('calendar fails for a moment: recovers in the same request and the email says it is booked', async () => {
    const id = await open(form('blip'));
    fake.pay(id, { deliver: false });
    fake.calendarDown = true; setTimeout(() => { fake.calendarDown = false; }, 1_000);
    assert.equal(await notify(COMPLETED, id), 200);
    has(await expectOneEach(id), 'CALENDAR: On the calendar');
  });

  await check('mail server down, then back: nothing is lost and nobody gets two', async () => {
    const id = await open(form('maildown'));
    fake.pay(id, { deliver: false });
    gate.down = true;
    assert.equal(await notify(COMPLETED, id), 503);
    assert.deepEqual((await mailFor(id)).keys, []);
    assert.equal(entriesFor(id).length, 1);
    gate.down = false;
    assert.deepEqual(await Promise.all([notify(COMPLETED, id), notify(SUCCEEDED, id)]), [200, 200]);
    await expectOneEach(id);
  });

  await check('mail fails partway: only the addresses that missed it are sent again', async () => {
    const id = await open(form('partial'));
    fake.pay(id, { deliver: false });
    gate.allow = 2;
    assert.equal(await notify(COMPLETED, id), 503);
    assert.equal((await mailFor(id)).keys.length, 2);
    gate.allow = Infinity;
    assert.equal(await notify(COMPLETED, id), 200);
    await expectOneEach(id);
  });

  await check('database unavailable: Stripe is asked to try again, then everything happens once', async () => {
    const id = await open(form('dbdown'));
    fake.pay(id, { deliver: false });
    const original = prisma.$transaction;
    Object.defineProperty(prisma, '$transaction', { configurable: true, value: async () => { throw new Error('made-up database outage'); } });
    assert.equal(await notify(COMPLETED, id), 500);
    assert.deepEqual((await mailFor(id)).keys, []);
    Object.defineProperty(prisma, '$transaction', { configurable: true, value: original });
    assert.equal(await notify(COMPLETED, id), 200);
    await expectOneEach(id);
    assert.equal(entriesFor(id).length, 1);
  });

  await check('Stripe refuses the "sending started" note: nothing is sent until it can be written', async () => {
    const id = await open(form('nonote'));
    fake.pay(id, { deliver: false });
    fake.failMetadataWrites = 1;
    assert.equal(await notify(COMPLETED, id), 500);
    assert.deepEqual((await mailFor(id)).keys, []);
    assert.equal(await notify(COMPLETED, id), 200);
    await expectOneEach(id);
  });

  await check('server stopped while sending: waits while it may still be running, then sends the same message again', async () => {
    const id = await open(form('stopped'));
    const session = fake.pay(id, { deliver: false });
    const marks = (age: number) => everyone.map((key) => `${key}=s${Math.floor(Date.now() / 1000) - age}`).join('|');
    session.metadata.psiEmailState = `v1|cal=open|${marks(30)}`;
    assert.equal(await notify(COMPLETED, id), 503);
    assert.deepEqual((await mailFor(id)).keys, []);
    session.metadata.psiEmailState = `v1|cal=open|${marks(600)}`;
    assert.equal(await notify(COMPLETED, id), 200);
    await expectOneEach(id);
  });

  await check('booking already emailed by the earlier version of the website: left alone', async () => {
    const id = await open(form('before'));
    fake.pay(id, { deliver: false });
    await prisma.contactSubmission.update({ where: { id: fake.sessions.get(id)!.metadata.submissionId }, data: { status: 'paid', stripeSessionId: id } });
    assert.equal(await notify(SUCCEEDED, id), 200);
    assert.deepEqual((await mailFor(id)).keys, []);
  });

  await check('refunded before it was handled: no entry, and the email says refunded', async () => {
    const id = await open(form('refunded'));
    const session = fake.pay(id, { deliver: false });
    Object.assign(session.payment_intent.latest_charge, { refunded: true, amount_refunded: 15900 });
    assert.equal(await notify(COMPLETED, id), 200);
    const mail = await expectOneEach(id);
    assert.match(mail.Subject, /Refunded booking: Test refunded/);
    has(mail, 'PAYMENT: $159.00 paid, then refunded in full', 'CALENDAR: Not on the calendar', 'Refunded: $159.00');
    assert.equal(entriesFor(id).length, 0);
  });

  await check('checkout complete but not paid yet: silent until Stripe says paid', async () => {
    const id = await open(form('slowpay'));
    fake.pay(id, { deliver: false, success: false });
    assert.equal(await notify(COMPLETED, id), 200);
    assert.deepEqual((await mailFor(id)).keys, []);
    assert.equal((await prisma.contactSubmission.findUniqueOrThrow({ where: { id: fake.sessions.get(id)!.metadata.submissionId } }) as ContactSubmission).status, 'pending-payment');
    fake.pay(id, { deliver: false });
    assert.equal(await notify(SUCCEEDED, id), 200);
    await expectOneEach(id);
  });

  await check('discounted to $0: booked, and the email says nothing was due', async () => {
    const id = await open(form('zero'));
    Object.assign(fake.sessions.get(id)!, { amount_total: 0, total_details: { amount_discount: 15900 } });
    fake.pay(id, { deliver: false });
    assert.equal(await notify(COMPLETED, id), 200);
    has(await expectOneEach(id), 'PAYMENT: Nothing to pay', 'CALENDAR: On the calendar', 'None, because nothing was charged');
    assert.equal(entriesFor(id).length, 1);
    assert.equal((await arrive(id)).status, 200);
  });

  await check('real addressing: a client name never changes where mail goes, and a refused address never blocks the others', async () => {
    // Test mode sends everything to one address, so it is switched off here. Every connection is forced to this recorder.
    const recorder = await startRecorder();
    const original = nodemailer.createTransport;
    nodemailer.createTransport = (() => original({ host: '127.0.0.1', port: recorder.port, secure: false })) as unknown as typeof original;
    process.env.PSI_TEST_MODE = 'false';
    try {
      const names = ['Joe <joe@other.example>', '5" Pipe LLC', 'Pat (agent for Lee', 'Lee, Pat', "O'Hara & Sons", 'José 🏡', 'plain'];
      for (const [index, name] of names.entries()) {
        const id = await open(form(`name${index}`, { customerName: name }));
        fake.pay(id, { deliver: false });
        recorder.sent.length = 0;
        assert.equal(await notify(COMPLETED, id), 200);
        assert.deepEqual([...recorder.sent].sort(), [...STAFF, `name${index}-${run}@example.test`].map((address) => address.toLowerCase()).sort(), name);
      }
      const attempt = async (label: string, refuse: Record<string, string>, expected: number, reached: string[], retry: string[]) => {
        const id = await open(form(label));
        fake.pay(id, { deliver: false });
        const client = `${label}-${run}@example.test`; const address = (who: string) => (who === 'client' ? client : who).toLowerCase();
        recorder.refuse = Object.fromEntries(Object.entries(refuse).map(([who, answer]) => [address(who), answer]));
        recorder.sent.length = 0;
        assert.equal(await notify(COMPLETED, id), expected, label);
        assert.deepEqual([...recorder.sent].sort(), reached.map(address).sort(), label);
        recorder.refuse = {}; recorder.sent.length = 0;
        assert.equal(await notify(COMPLETED, id), 200, label);
        assert.deepEqual([...recorder.sent].sort(), retry.map(address).sort(), `${label}, next try`);
      };
      await attempt('closedstaff', { [STAFF[1]]: '550 5.1.1 no such mailbox' }, 200, [STAFF[0], STAFF[2], STAFF[3], 'client'], []);
      await attempt('closedclient', { client: '550 5.1.1 no such mailbox' }, 200, STAFF, []);
      await attempt('busystaff', { [STAFF[2]]: '451 4.7.1 try later' }, 503, [STAFF[0], STAFF[1], STAFF[3], 'client'], [STAFF[2]]);
      await attempt('allstaffrefused', Object.fromEntries(STAFF.map((who) => [who, '550 5.7.1 refused'])), 503, ['client'], STAFF);
      await attempt('senderblocked', { sender: '550 5.7.1 sending limit reached' }, 503, [], [...STAFF, 'client']);
    } finally {
      process.env.PSI_TEST_MODE = 'true';
      nodemailer.createTransport = original;
      recorder.close();
    }
  });

  await check('notices that are not from Stripe are refused', async () => {
    const id = await open(form('forged'));
    const { body } = fake.signed(COMPLETED, id);
    assert.equal((await webhook(request('/api/stripe/webhook', body))).status, 400);
    assert.equal((await webhook(request('/api/stripe/webhook', body, { 'stripe-signature': 't=1,v1=bad' }))).status, 400);
    assert.deepEqual((await mailFor(id)).keys, []);
  });

  await check('server refuses a missing phone, missing or wrong ZIP, unticked terms and an over-long answer, and says why', async () => {
    const refusal = async (changes: Record<string, unknown>) => {
      const response = await checkout(request('/api/stripe/checkout', JSON.stringify(form('refused', changes))));
      return `${response.status} ${(await response.json()).error}`;
    };
    assert.match(await refusal({ customerPhone: '' }), /^400 Please enter a phone number/);
    assert.match(await refusal({ customerPhone: '555-0142' }), /^400 Please enter a phone number/);
    assert.match(await refusal({ propertyZip: '' }), /^400 Please enter the 5-digit ZIP/);
    assert.match(await refusal({ propertyZip: '4603' }), /^400 Please enter the 5-digit ZIP/);
    assert.match(await refusal({ agreeToTerms: false }), /^400 Please agree to the terms/);
    assert.match(await refusal({ directions: 'x'.repeat(1401) }), /^400 Directions: please keep this to 1,400 characters\. You have 1,401\./);
  });

  await prisma.contactSubmission.deleteMany({ where: { email: { endsWith: `-${run}@example.test` } } });
  await prisma.$disconnect();
  await fake.close(); closeGate();
  say(`booking-email-check: PASS (${passed.length} situations). Every message stayed in local Mailpit; Stripe and Google were made up.`);
}

main().then(() => process.exit(0), (error) => { process.stderr.write(`${error?.stack || error}\n`); process.exit(1); });
