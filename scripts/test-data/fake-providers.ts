/**
 * Made-up Stripe and Google Calendar servers for the booking checks. They keep
 * state in memory, enforce the Stripe metadata limits, and can be told to fail.
 * Nothing here can reach a real account.
 */
import { createHmac, randomBytes } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export interface FakeProviders {
  sessions: Map<string, Json>;
  events: Map<string, Json>;
  /** Counts of calendar entries created, including ones later removed. */
  inserts: number;
  calendarDown: boolean;
  calendarDelayMs: number;
  stripeDown: boolean;
  /** Fail this many metadata writes, then recover. */
  failMetadataWrites: number;
  webhookUrl: string;
  webhookSecret: string;
  deliveries: { type: string; status: number }[];
  pay(id: string, options?: { deliver?: boolean; success?: boolean }): Json;
  deliver(type: string, id: string): Promise<number>;
  signed(type: string, id: string): { body: string; signature: string };
  close(): Promise<void>;
}

const readBody = async (request: IncomingMessage) => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
};

/** Stripe's form encoding: a[b][0][c]=d */
function parseForm(body: string): Json {
  const root: Json = {};
  for (const [name, value] of new URLSearchParams(body)) {
    const path = name.replace(/\]/g, '').split('[');
    let target = root;
    path.forEach((key, index) => {
      if (index === path.length - 1) target[key] = value;
      else target = target[key] ??= {};
    });
  }
  return root;
}

function checkMetadata(metadata: Json): string | null {
  if (Object.keys(metadata).length > 50) return `Metadata has ${Object.keys(metadata).length} keys; the limit is 50.`;
  for (const [key, value] of Object.entries(metadata)) {
    if (key.length > 40) return `Metadata key ${key} is over 40 characters.`;
    if ([...String(value)].length > 500) return `Metadata value for ${key} is over 500 characters.`;
  }
  return null;
}

export async function startFakeProviders(port: number): Promise<FakeProviders> {
  const intents = new Map<string, string>();
  const fake: FakeProviders = {
    sessions: new Map(), events: new Map(), inserts: 0,
    calendarDown: false, calendarDelayMs: 0, stripeDown: false, failMetadataWrites: 0,
    webhookUrl: '', webhookSecret: `whsec_${randomBytes(16).toString('hex')}`, deliveries: [],
    pay(id, { deliver = true, success = true } = {}) {
      const session = fake.sessions.get(id)!;
      const now = Math.floor(Date.now() / 1000);
      session.status = 'complete';
      if (session.amount_total === 0) {
        session.payment_status = 'no_payment_required';
      } else {
        const intent = `pi_test_${id.slice(8)}`;
        intents.set(intent, id);
        session.payment_status = success ? 'paid' : 'unpaid';
        session.payment_intent = {
          id: intent, object: 'payment_intent', status: success ? 'succeeded' : 'processing',
          latest_charge: {
            id: `ch_test_${id.slice(8)}`, object: 'charge', created: now, amount: session.amount_total, amount_captured: session.amount_total,
            amount_refunded: 0, refunded: false, refunds: { object: 'list', data: [] },
            payment_method_details: { type: session.payment_method_types?.[0] || 'card' },
          },
        };
      }
      session.customer_details ??= { email: session.customer_email, name: session.metadata.customerName || null, phone: null, address: null };
      if (deliver) {
        void fake.deliver('checkout.session.completed', id);
        if (session.payment_status === 'paid') void fake.deliver('payment_intent.succeeded', id);
      }
      return session;
    },
    signed(type, id) {
      const session = fake.sessions.get(id)!;
      const object = type.startsWith('payment_intent') ? { id: session.payment_intent.id, object: 'payment_intent' } : { ...session, payment_intent: session.payment_intent?.id ?? null };
      const body = JSON.stringify({ id: `evt_${randomBytes(8).toString('hex')}`, object: 'event', type, data: { object } });
      const time = Math.floor(Date.now() / 1000);
      return { body, signature: `t=${time},v1=${createHmac('sha256', fake.webhookSecret).update(`${time}.${body}`).digest('hex')}` };
    },
    async deliver(type, id) {
      const { body, signature } = fake.signed(type, id);
      const response = await fetch(fake.webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'stripe-signature': signature }, body });
      await response.text();
      fake.deliveries.push({ type, status: response.status });
      return response.status;
    },
    close: () => new Promise((resolve) => { server.close(() => resolve()); server.closeAllConnections(); }),
  };

  const send = (response: ServerResponse, status: number, body: unknown) => {
    response.writeHead(status, { 'Content-Type': 'application/json', 'request-id': 'req_fake' });
    response.end(JSON.stringify(body));
  };
  const stripeError = (response: ServerResponse, status: number, message: string, code?: string) =>
    send(response, status, { error: { type: status >= 500 ? 'api_error' : 'invalid_request_error', message, code } });
  const view = (session: Json, expanded: boolean) => structuredClone(expanded ? session : { ...session, payment_intent: session.payment_intent?.id ?? null });

  async function stripe(request: IncomingMessage, response: ServerResponse, url: URL) {
    if (fake.stripeDown) return stripeError(response, 500, 'Made-up Stripe outage');
    const body = parseForm(await readBody(request));
    const expanded = [...url.searchParams].some(([key, value]) => key.startsWith('expand') && value.startsWith('payment_intent'));
    const [, , resource, second, third] = url.pathname.split('/');
    if (resource === 'coupons') return send(response, 200, { id: second || 'SAVE10_PERCENT', object: 'coupon', percent_off: 10 });
    if (resource === 'payment_intents') {
      const session = fake.sessions.get(intents.get(second) || '');
      return session ? send(response, 200, session.payment_intent) : stripeError(response, 404, 'No such payment_intent', 'resource_missing');
    }
    if (resource !== 'checkout' || second !== 'sessions') return stripeError(response, 404, `Not faked: ${url.pathname}`);
    if (request.method === 'POST' && !third) {
      const problem = checkMetadata(body.metadata || {}) || checkMetadata(body.payment_intent_data?.metadata || {});
      if (problem) return stripeError(response, 400, problem);
      const id = `cs_test_${randomBytes(12).toString('hex')}`;
      const items = Object.values(body.line_items || {}) as Json[];
      const subtotal = items.reduce((sum, item) => sum + Number(item.price_data.unit_amount) * Number(item.quantity), 0);
      const discount = body.discounts ? Math.round(subtotal * 0.1) : 0;
      const session = {
        id, object: 'checkout.session', status: 'open', payment_status: 'unpaid', mode: 'payment', livemode: false, currency: 'usd',
        created: Math.floor(Date.now() / 1000), amount_subtotal: subtotal, amount_total: subtotal - discount,
        total_details: { amount_discount: discount }, customer_email: body.customer_email || null, customer_details: null,
        metadata: Object.fromEntries(Object.entries(body.metadata || {}).filter(([, value]) => value !== '')), payment_intent: null,
        payment_method_types: ['card'], success_url: body.success_url,
        line_items: { object: 'list', data: items.map((item) => ({ description: item.price_data.product_data.name, quantity: Number(item.quantity) })) },
        url: `http://127.0.0.1:${port}/pay/${id}`,
      };
      fake.sessions.set(id, session);
      return send(response, 200, view(session, false));
    }
    if (request.method === 'GET' && !third) {
      const intent = url.searchParams.get('payment_intent');
      const email = url.searchParams.get('customer_details[email]');
      const data = [...fake.sessions.values()].filter((session) => (intent ? session.payment_intent?.id === intent : !email || session.customer_email === email)).reverse();
      // Newest first and in pages, as Stripe lists them.
      const from = data.findIndex((session) => session.id === url.searchParams.get('starting_after')) + 1;
      const to = from + Number(url.searchParams.get('limit') || 10);
      return send(response, 200, { object: 'list', has_more: to < data.length, url: '/v1/checkout/sessions', data: data.slice(from, to).map((session) => view(session, false)) });
    }
    const session = fake.sessions.get(third);
    if (!session) return stripeError(response, 404, 'No such checkout.session', 'resource_missing');
    if (request.method === 'POST') {
      if (fake.failMetadataWrites > 0) { fake.failMetadataWrites--; return stripeError(response, 400, 'Made-up metadata failure'); }
      const next = { ...session.metadata, ...body.metadata };
      for (const [key, value] of Object.entries(next)) if (value === '') delete next[key];
      const problem = checkMetadata(next);
      if (problem) return stripeError(response, 400, problem);
      session.metadata = next;
    }
    return send(response, 200, view(session, expanded));
  }

  async function google(request: IncomingMessage, response: ServerResponse, url: URL) {
    const body = await readBody(request);
    if (url.pathname === '/token') return send(response, 200, { access_token: 'made-up', token_type: 'Bearer', expires_in: 3600 });
    if (fake.calendarDelayMs) await new Promise((resolve) => setTimeout(resolve, fake.calendarDelayMs));
    if (fake.calendarDown) return send(response, 503, { error: { code: 503, message: 'Made-up calendar outage' } });
    const missing = () => send(response, 404, { error: { code: 404, message: 'Not Found' } });
    if (url.pathname.endsWith('/freeBusy')) {
      const query = JSON.parse(body) as Json;
      const busy = [...fake.events.values()].filter((event) => event.status !== 'cancelled'
        && Date.parse(event.start.dateTime) < Date.parse(query.timeMax) && Date.parse(event.end.dateTime) > Date.parse(query.timeMin));
      return send(response, 200, { calendars: { [query.items[0].id]: { busy: busy.map((event) => ({ start: event.start.dateTime, end: event.end.dateTime })) } } });
    }
    const id = url.pathname.match(/\/events\/([^/]+)$/)?.[1];
    if (id) {
      const event = fake.events.get(id);
      if (!event) return missing();
      if (request.method === 'DELETE') { fake.events.delete(id); response.writeHead(204).end(); return; }
      if (request.method === 'PATCH') Object.assign(event, JSON.parse(body));
      return send(response, 200, event);
    }
    if (request.method === 'POST') {
      const event = JSON.parse(body) as Json;
      event.id ??= randomBytes(10).toString('hex');
      if (fake.events.has(event.id)) return send(response, 409, { error: { code: 409, message: 'Already exists' } });
      if ((event.description || '').length > 8192) return send(response, 400, { error: { code: 400, message: 'Description too long' } });
      fake.inserts++;
      fake.events.set(event.id, { ...event, status: 'confirmed', htmlLink: `https://www.google.com/calendar/event?eid=${Buffer.from(event.id).toString('base64url')}` });
      return send(response, 200, fake.events.get(event.id));
    }
    const privateProperty = url.searchParams.get('privateExtendedProperty');
    const from = url.searchParams.get('timeMin'); const to = url.searchParams.get('timeMax'); const text = url.searchParams.get('q');
    return send(response, 200, { items: [...fake.events.values()].filter((event) => {
      if (privateProperty) { const [key, value] = privateProperty.split('='); return event.extendedProperties?.private?.[key] === value; }
      if (from && Date.parse(event.end.dateTime) <= Date.parse(from)) return false;
      if (to && Date.parse(event.start.dateTime) >= Date.parse(to)) return false;
      return !text || (event.description || '').includes(text);
    }) });
  }

  const server = createServer((request, response) => {
    const url = new URL(request.url || '/', `http://127.0.0.1:${port}`);
    const host = request.headers['x-original-host'];
    const work = async () => {
      if (host === 'api.stripe.com') return stripe(request, response, url);
      if (host) return google(request, response, url);
      const id = url.pathname.match(/^\/pay\/(cs_test_[a-f0-9]+)$/)?.[1];
      const session = id && fake.sessions.get(id);
      if (!session) { response.writeHead(404).end('Not found'); return; }
      if (request.method === 'POST') {
        fake.pay(id);
        response.writeHead(303, { Location: session.success_url.replace('{CHECKOUT_SESSION_ID}', id) }).end();
        return;
      }
      response.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!doctype html><title>Made-up checkout</title><h1>Made-up checkout, no real payment</h1><p>Total $${(session.amount_total / 100).toFixed(2)}</p><form method="post"><button id="pay">Pay</button></form>`);
    };
    work().catch((error) => send(response, 500, { error: { message: String(error) } }));
  });
  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
  return fake;
}
