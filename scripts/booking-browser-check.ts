/**
 * Books an inspection the way a client does: the real booking page in a real
 * browser, on a phone and on a desktop, with every question answered, through a
 * made-up checkout, to the thank-you page and the staff email in local Mailpit.
 * One client closes the browser right after paying.
 * Run after `npm run test:build`: npm run test:browser
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import chromium from '@sparticuz/chromium';
import puppeteer, { type Browser, type Page } from 'puppeteer-core';
import { startFakeProviders } from './test-data/fake-providers';
import { assertTestDatabase } from './test-data/guard';
import { measureLabels } from './test-data/label-contrast';
import { TEXT_CONSENT_WORDING } from '../lib/text-consent';
import { createPrismaClient } from '../lib/prisma-client';

const SITE = 'http://localhost:3001';
const fingerprint = (value: string) => createHash('sha256').update(value.trim().toLowerCase()).digest('hex').slice(0, 10);
interface Mail { MessageID: string; ID: string; Subject: string }

async function main() {
  const prisma = createPrismaClient(assertTestDatabase());
  const pictures = process.env.BOOKING_CHECK_PICTURES;
  if (pictures) mkdirSync(pictures, { recursive: true });
  const fake = await startFakeProviders(Number(process.env.PSI_FAKE_PROVIDER_PORT));
  fake.webhookUrl = `${SITE}/api/stripe/webhook`;
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
  const site = spawn(process.execPath, [join('node_modules', 'next', 'dist', 'bin', 'next'), 'start', '--hostname', '127.0.0.1', '--port', '3001'], {
    env: {
      ...process.env, NEXT_TELEMETRY_DISABLED: '1', STRIPE_SECRET_KEY: 'sk_test_made_up', STRIPE_WEBHOOK_SECRET: fake.webhookSecret,
      GOOGLE_CALENDAR_ID: 'made-up-calendar', GOOGLE_SERVICE_ACCOUNT_EMAIL: 'made-up@example.test', GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: privateKey,
      BOOKING_NOTIFY_EMAIL: 'private-one@example.test,private-two@example.test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  site.stdout.on('data', (chunk) => { log += chunk; }); site.stderr.on('data', (chunk) => { log += chunk; });
  let browser: Browser | undefined;
  try {
    for (let attempt = 0; ; attempt++) {
      if (await fetch(`${SITE}/api/version`).then((response) => response.ok, () => false)) break;
      if (attempt > 60) throw new Error(`The site did not start:\n${log}`);
      await delay(500);
    }
    // Chromium's own defaults, not the package's serverless switches: those turn web security off, so
    // the page would not send its address. This browser can reach this computer only.
    browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1'], headless: 'shell' });

    const faint: string[] = [];
    let labels = 0;
    /** Every label on this form can be read, in the light and the dark look; pictures of both when asked. */
    const readable = async (page: Page, where: string) => {
      const result = await measureLabels(page, async (look) => {
        if (!pictures) return;
        const forms = await page.$$('form:has(label)');
        await forms[forms.length - 1].screenshot({ path: join(pictures, `Labels-${where.replace(/[^a-z0-9]+/gi, '-')}-${look}.png`) as `${string}.png` });
      });
      labels += result.count;
      if (!result.count) faint.push(`${where}: no labels found`);
      faint.push(...result.faint.map((item) => `${where}, ${item.look}: "${item.label}" ${item.contrast}`));
    };

    const book = async (label: string, width: number, height: number, thankYou: boolean, texts: boolean) => {
      const context = await browser!.createBrowserContext();
      const page = await context.newPage();
      page.setDefaultTimeout(20_000);
      await page.setViewport({ width, height, isMobile: width < 700, hasTouch: width < 700 });
      const picture = async (name: string) => { if (pictures) await page.screenshot({ path: join(pictures, `${label}-${name}.png`) as `${string}.png`, fullPage: true }); };
      const says = (text: string) => page.waitForFunction((wanted: string) => document.body.innerText.toLowerCase().includes(wanted.toLowerCase()), {}, text).catch(async () => {
        throw new Error(`"${text}" never appeared at ${page.url()}:\n${await page.evaluate(() => document.body.innerText.slice(0, 1500))}\n${log.slice(-2000)}`);
      });
      const press = async (text: string) => {
        const button = await page.waitForSelector(`::-p-xpath(//form//button[contains(normalize-space(.), ${JSON.stringify(text)})])`);
        await button!.evaluate((element) => (element as HTMLElement).click());
      };
      const fill = async (id: string, value: string) => { await page.waitForSelector(`#${id}`); await page.locator(`#${id}`).fill(value); };
      const tick = (selector: string) => page.$eval(selector, (element) => (element as HTMLInputElement).click());

      await page.goto(`${SITE}/contact`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#serviceType');
      await delay(500); // let the page become interactive
      await press('CONTINUE'); await says('Please select occupancy status');
      await page.select('#serviceType', 'sewer-inspection-roof');
      await page.select('#occupancy', 'occupied');
      await fill('propertyAccess', `Side door, code 0000 (${label})`);
      await fill('cleanoutLocation', 'Unknown');
      await fill('referrerName', 'Sam Referrer');
      await fill('buyersAgent', 'Pat Buyer 317-555-0111');
      await fill('listingAgent', 'Lee Lister 317-555-0122');
      await page.select('#howHeardAboutUs', 'nextdoor');
      await fill('promoCode', 'SAVE10');
      await tick('input[name="accessVerified"]');
      await picture('1-job');
      await readable(page, `${label} booking 1-job`);
      await press('CONTINUE');
      const slot = await page.waitForSelector('::-p-xpath(//form//button[not(@disabled) and (contains(., "AM -") or contains(., "PM -"))])');
      const time = await slot!.evaluate((element) => { (element as HTMLElement).click(); return element.textContent!.trim(); });
      await delay(200);
      await press('CONTINUE');
      await fill('firstName', 'Casey'); await fill('lastName', label);
      await fill('phone', '(317) 555-0142'); await fill('email', `casey-${label}@example.test`);
      // The texts box: empty at first, never needed to go on, its words exactly the ones kept, its links working.
      const texted = () => page.$eval('#textConsent', (element) => (element as HTMLInputElement).checked);
      assert.equal(await texted(), false, 'the texts box starts empty');
      assert.equal(await page.$eval('#textConsent', (element) => (element as HTMLInputElement).required), false);
      assert.ok((await page.$eval('label:has(#textConsent)', (element) => element.textContent!)).includes(TEXT_CONSENT_WORDING));
      const links = await page.$$eval('div:has(> label #textConsent) a', (items) => items.map((item) => (item as HTMLAnchorElement).href));
      assert.deepEqual(links, [`${SITE}/texting-terms`, `${SITE}/privacy#texts`]);
      if (texts) await tick('#textConsent');
      if (pictures) await (await page.$('div:has(> label #textConsent)'))!.screenshot({ path: join(pictures, `${label}-2-texts-box.png`) as `${string}.png` });
      await picture('2-details');
      await readable(page, `${label} booking 2-details`);
      await fill('streetAddress', '200 Browser Lane'); await fill('city', 'Zionsville');
      await fill('directions', 'Blue house past the bridge');
      await press('CONTINUE');
      await says('Please enter the 5-digit ZIP code of the property');
      await picture('2-zip-needed');
      await fill('zipCode', '46077');
      await press('CONTINUE');
      await says('Review & Confirm');
      await says(texts ? 'Appointment texts: Yes, to this number' : 'Appointment texts: No');
      await tick('input[name="agreeToTerms"]'); await tick('input[name="subscribeNewsletter"]');
      await page.evaluate(() => { [...document.querySelectorAll('form label')].find((item) => item.textContent?.includes('Crawl Space Access'))!.querySelector('input')!.click(); });
      await picture('3-review');
      await readable(page, `${label} booking 3-review`);
      await press('CONFIRM BOOKING');
      await page.waitForSelector('#pay');
      const id = page.url().split('/pay/')[1];
      assert.equal(fake.sessions.get(id)!.metadata.textConsent, texts ? 'yes' : 'no');
      assert.equal(Boolean(fake.sessions.get(id)!.metadata.textConsentRecord?.endsWith(TEXT_CONSENT_WORDING)), texts);
      const kept = await prisma.textConsentRecord.findMany({ where: { checkoutId: id } });
      assert.deepEqual(kept.map((row) => [row.phone, row.wording]), texts ? [['(317) 555-0142', TEXT_CONSENT_WORDING]] : [], 'the permanent record');
      if (thankYou) {
        await page.click('#pay');
        await says('Appointment confirmed');
        await picture('4-thank-you');
      } else {
        await context.close();
        fake.pay(id);
      }
      await check(id, label, time);
      if (thankYou) await context.close();
    };

    /** A yes is not brought back by reloading, Spanish keeps the English words, and both linked pages say what they must. */
    const textsPages = async () => {
      const context = await browser!.createBrowserContext();
      const page = await context.newPage();
      page.setDefaultTimeout(20_000);
      const draft = (value: unknown) => page.evaluate((saved: string) => sessionStorage.setItem('psiBookingDraft', saved), JSON.stringify(value));
      await page.goto(`${SITE}/contact`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#serviceType');
      await delay(500);
      await draft({ textConsent: true, agreeToTerms: true, firstName: 'Casey' });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#serviceType');
      await delay(500);
      const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem('psiBookingDraft')!));
      assert.equal(saved.firstName, 'Casey'); assert.equal(saved.textConsent, false, 'a reload never brings a yes back');
      for (const [width, height, name] of [[393, 852, 'phone'], [820, 1180, 'tablet'], [1440, 900, 'desktop']] as const) {
        await page.setViewport({ width, height });
        for (const path of ['/texting-terms', '/privacy#texts']) {
          await page.goto(`${SITE}${path}`, { waitUntil: 'domcontentloaded' });
          const text = (await page.evaluate(() => document.querySelector('main')!.textContent!)).replace(/\s+/g, ' ');
          for (const part of ['Reply STOP', 'We do not sell or share your mobile number', ...(path === '/texting-terms' ? [TEXT_CONSENT_WORDING, 'Reply HELP', 'Message and data rates may apply', 'Message frequency varies'] : [])]) assert.ok(text.includes(part), `${path} is missing "${part}"`);
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${path} scrolls sideways at ${width}`);
          if (pictures) await page.screenshot({ path: join(pictures, `Terms-${name}${path.replace(/[^a-z]+/g, '-')}.png`) as `${string}.png`, fullPage: true });
        }
      }
      await context.close();
      console.log('ok    texts: a reload never restores a yes; the texting terms and privacy pages read right at three sizes');
    };

    /** The other forms a visitor can fill in. Nothing is typed or sent. */
    const otherForms = async () => {
      const context = await browser!.createBrowserContext();
      const page = await context.newPage();
      page.setDefaultTimeout(20_000);
      for (const [width, height, name] of [[393, 852, 'phone'], [820, 1180, 'tablet'], [1440, 900, 'desktop']] as const) {
        await page.setViewport({ width, height });
        for (const path of ['/locating', '/video-review', '/realtors']) {
          await page.goto(`${SITE}${path}`, { waitUntil: 'domcontentloaded' });
          await page.waitForSelector('form label');
          await delay(500);
          await readable(page, `${name} ${path.slice(1)}`);
        }
      }
      await context.close();
    };

    const check = async (id: string, label: string, time: string) => {
      let mine: Mail[] = [];
      for (let attempt = 0; attempt < 40; attempt++) {
        const listed = await (await fetch('http://127.0.0.1:11225/api/v1/messages?limit=100')).json() as { messages: Mail[] };
        mine = listed.messages.filter((mail) => mail.MessageID.startsWith(`psi-booking.${fingerprint(id)}.`));
        if (mine.length >= 5 && fake.deliveries.length % 2 === 0) break;
        await delay(250);
      }
      await delay(500);
      assert.equal(mine.length, 5, `four staff copies and one receipt, got ${mine.length}\n${log.slice(-3000)}`);
      const staff = mine.find((mail) => !mail.MessageID.includes('.receipt@'))!;
      const { Text } = await (await fetch(`http://127.0.0.1:11225/api/v1/message/${staff.ID}`)).json() as { Text: string };
      const clock = time.split(' - ')[0];
      for (const part of [
        `Casey ${label}`, 'CALENDAR: On the calendar', `, ${clock} to `, 'PAYMENT: $215.10 paid', 'Phone: (317) 555-0142', `Email: casey-${label}@example.test`,
        "Buyer's agent: Pat Buyer 317-555-0111", 'Listing agent: Lee Lister 317-555-0122', 'Referred by: Sam Referrer', 'How they heard of us: Nextdoor',
        'Address: 200 Browser Lane, Zionsville, Indiana 46077', 'Entry point: Roof vent', 'Add-ons: Crawl Space Access ($30.00)', 'Cleanout location: Unknown',
        'Occupied or vacant: Occupied', `How to get in: Side door, code 0000 (${label})`, 'Directions: Blue house past the bridge', '$23.90 off $239.00 with code SAVE10',
        'Ticked: "I confirm roof vent access', 'Terms of service: Agreed', 'Newsletter: Yes',
      ]) assert.ok(Text.includes(part), `the email is missing "${part}"\n${Text}`);
      assert.equal([...fake.events.values()].filter((event) => event.extendedProperties?.private?.psiCheckoutSession === id).length, 1);
      console.log(`ok    ${label}: booked through the page at ${time}, one calendar entry, one complete email per address`);
    };

    await book('Phone', 393, 852, true, true);
    await book('Desktop', 1440, 900, true, false);
    await book('Closedbrowser', 820, 1180, false, true);
    await textsPages();
    await otherForms();
    assert.deepEqual(faint, [], `labels too faint to read:\n${faint.join('\n')}`);
    console.log(`ok    labels: ${labels} label texts readable, light and dark, on the booking, locating, video review and realtor forms`);
    assert.ok(fake.deliveries.every((item) => item.status === 200), JSON.stringify(fake.deliveries));
    console.log('booking-browser-check: PASS');
  } finally {
    await browser?.close();
    site.kill();
    await fake.close();
  }
}

main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
