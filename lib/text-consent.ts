/**
 * The optional "text me about my appointment" box on the booking page: its exact
 * words, their version, and what is kept when a client ticks it. The page, the
 * checkout route and the texting terms page all read this file, so the words a
 * client sees are the words that are kept. No server-only imports.
 *
 * Nothing here sends a text. The website only records the answer.
 */

export const TEXTING_TERMS_PATH = '/texting-terms';

/**
 * False until the phone carriers approve the company and the owner turns texts
 * on. While it is false the page says that texts have not started, so nobody
 * waits for one. Set it to true in the release that follows the first real text.
 */
export const TEXTS_HAVE_STARTED: boolean = false;
export const TEXTS_NOT_STARTED_NOTE = 'Texts have not started yet. Until they do, we will email or call you.';

export const TEXT_CONSENT_WORDING =
  'Yes, text me about my appointment. I agree to receive appointment and service texts from Precision Sewer Inspections at the number above. Message frequency varies. Message and data rates may apply. Reply STOP to stop or HELP for help. Agreeing is optional and is not a condition of booking or buying anything.';

/**
 * The first 16 characters of the SHA-256 of the words above. The page sends it
 * back, so a page left open while the words change can never record a yes to
 * words the client did not see. Change it whenever the words change;
 * `scripts/text-consent-check.ts` fails when the two disagree.
 */
export const TEXT_CONSENT_VERSION = '92e7de9ddacf33c7';

/** Shown under the English words, never instead of them: the English words are what is kept. */
export const TEXT_CONSENT_SPANISH =
  'Traducción: Sí, envíenme mensajes de texto sobre mi cita. Acepto recibir mensajes de texto sobre citas y servicios de Precision Sewer Inspections en el número indicado arriba. La frecuencia de los mensajes varía. Pueden aplicarse tarifas de mensajes y datos. Responda STOP para dejar de recibirlos o HELP para obtener ayuda. Aceptar es opcional y no es una condición para reservar ni comprar nada.';

export interface TextConsent {
  /** "not-recorded" means the page did not ask, or showed older words. It is never a yes. */
  answer: 'yes' | 'no' | 'not-recorded';
  /** Only for a yes: when, from which internet address, and the exact words, for example "2026-12-24T20:00:00.000Z | 203.0.113.7 | Yes, text me ...". */
  record: string;
}

export function readTextConsent(ticked: unknown, version: unknown, at: Date, ip: string): TextConsent {
  if (ticked === false) return { answer: 'no', record: '' };
  if (ticked !== true || version !== TEXT_CONSENT_VERSION) return { answer: 'not-recorded', record: '' };
  return { answer: 'yes', record: `${at.toISOString()} | ${ip} | ${TEXT_CONSENT_WORDING}` };
}

/** The three parts of a kept yes, or null when the line is not one this website wrote. */
export function parseTextConsentRecord(record: string | undefined): { at: Date; ip: string; wording: string } | null {
  const [, time, ip, wording] = /^(\S+) \| (\S+) \| (.+)$/.exec(record || '') || [];
  const at = new Date(time || '');
  return wording && !Number.isNaN(at.getTime()) ? { at, ip, wording } : null;
}
