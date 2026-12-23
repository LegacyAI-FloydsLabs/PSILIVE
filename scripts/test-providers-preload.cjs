/**
 * Loaded with `node --require` by the booking checks. Calls to Stripe and Google
 * go to the made-up providers on this computer, and a call to any other outside
 * address fails, so a check can never touch a real account.
 */
const http = require('node:http');
const https = require('node:https');
const { syncBuiltinESMExports } = require('node:module');

const port = Number(process.env.PSI_FAKE_PROVIDER_PORT || 12111);
const FAKED = new Set(['api.stripe.com', 'www.googleapis.com', 'oauth2.googleapis.com']);

function hostOf(args) {
  const [first, second] = args;
  if (typeof first === 'string' || first instanceof URL) {
    const url = new URL(first);
    return { url, options: typeof second === 'object' && second ? second : {} };
  }
  const options = first || {};
  const host = options.hostname || String(options.host || 'localhost').split(':')[0];
  return { url: new URL(options.path || '/', `https://${host}`), options };
}

const realRequest = http.request;
https.request = function fakeRequest(...args) {
  const { url, options } = hostOf(args);
  if (!FAKED.has(url.hostname)) throw new Error(`Blocked outside call during a check: ${url.hostname}`);
  const callback = args.find((value) => typeof value === 'function');
  const headers = { ...(options.headers && typeof options.headers.entries === 'function' ? Object.fromEntries(options.headers.entries()) : options.headers), 'x-original-host': url.hostname };
  delete headers.host; delete headers.Host;
  const request = realRequest({ host: '127.0.0.1', port, method: options.method || 'GET', path: url.pathname + url.search, headers, timeout: options.timeout }, callback);
  // Stripe's client waits for this TLS event before it writes.
  request.on('socket', (socket) => socket.once('connect', () => socket.emit('secureConnect')));
  return request;
};
https.get = (...args) => { const request = https.request(...args); request.end(); return request; };
syncBuiltinESMExports();

const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  if (['127.0.0.1', 'localhost'].includes(url.hostname)) return realFetch(input, init);
  if (!FAKED.has(url.hostname)) return Promise.reject(new Error(`Blocked outside call during a check: ${url.hostname}`));
  const headers = new Headers((init && init.headers) || (input && input.headers));
  headers.set('x-original-host', url.hostname);
  return realFetch(`http://127.0.0.1:${port}${url.pathname}${url.search}`, { ...init, headers });
};
