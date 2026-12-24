/** The texts box: its words, their version and what counts as a yes. No database or network. Run: npx tsx scripts/text-consent-check.ts */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TEXT_CONSENT_VERSION, TEXT_CONSENT_WORDING, parseTextConsentRecord, readTextConsent } from '../lib/text-consent';

const at = new Date('2026-12-24T20:00:00.000Z');
const ip = '2001:0db8:85a3:0000:0000:8a2e:0370:7334';
assert.equal(TEXT_CONSENT_VERSION, createHash('sha256').update(TEXT_CONSENT_WORDING).digest('hex').slice(0, 16), 'the words changed: change TEXT_CONSENT_VERSION too');
for (const part of ['Precision Sewer Inspections', 'Message frequency varies', 'Message and data rates may apply', 'Reply STOP', 'HELP', 'not a condition']) assert.ok(TEXT_CONSENT_WORDING.includes(part), part);
const yes = readTextConsent(true, TEXT_CONSENT_VERSION, at, ip);
assert.deepEqual(yes, { answer: 'yes', record: `2026-12-24T20:00:00.000Z | ${ip} | ${TEXT_CONSENT_WORDING}` });
assert.ok(yes.record.length <= 500, 'must fit one Stripe field');
assert.deepEqual(readTextConsent(false, TEXT_CONSENT_VERSION, at, ip), { answer: 'no', record: '' });
for (const [ticked, version] of [[true, 'older'], [true, undefined], [undefined, TEXT_CONSENT_VERSION], ['true', TEXT_CONSENT_VERSION], [1, TEXT_CONSENT_VERSION], [null, null]]) {
  assert.deepEqual(readTextConsent(ticked, version, at, ip), { answer: 'not-recorded', record: '' });
}
assert.deepEqual(parseTextConsentRecord(yes.record), { at, ip, wording: TEXT_CONSENT_WORDING });
for (const line of [undefined, '', 'yes', `2026-12-24T20:00:00.000Z | ${TEXT_CONSENT_WORDING}`, `never | ${ip} | words`]) assert.equal(parseTextConsentRecord(line), null, line);
console.log('text-consent-check: PASS');
