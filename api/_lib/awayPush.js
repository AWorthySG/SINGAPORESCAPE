// Web Push for a completed away activity. Keep subscriptions separate from
// game saves. They expire with the login that enabled them, even after a sync.
import { createCipheriv, createECDH, createPrivateKey, ECDH, hkdfSync, randomBytes, sign } from 'node:crypto';
import { HttpError } from './http.js';
import { keys } from './store.js';

const b64 = (bytes) => bytes.toString('base64url');
const derive = (key, salt, info, length) => Buffer.from(hkdfSync('sha256', key, salt, info, length));
const pushKey = (username) => 'awa:push:' + username;
const deviceKey = (username, device) => pushKey(username) + ':' + device;

// Use distinct key material from account signatures. Rotation of the account
// secret also signs everyone out and requires fresh notification consent.
function applicationKey(secret) {
  const curve = createECDH('prime256v1');
  for (let i = 0; ; i++) {
    const raw = derive(secret, 'A-Worthy Adventure', 'Web Push VAPID v1/' + i, 32);
    try { curve.setPrivateKey(raw); }
    catch { continue; } // A uniform 256-bit integer can exceed the P-256 order.
    return { raw, point: curve.getPublicKey() };
  }
}

// Only known push services, with HTTPS, standard ports and no redirects.
// Enforce this both on enrolment and immediately before the outbound request.
function parseSubscription(subscription) {
  try {
    const { endpoint, keys: { p256dh, auth } } = subscription;
    if (typeof endpoint !== 'string' || endpoint.length > 2048) throw new Error();
    const url = new URL(endpoint);
    const host = url.hostname;
    const path = url.pathname;
    const known = (host === 'fcm.googleapis.com' && /^\/(?:fcm\/send|wp)\/.+/.test(path))
      || (host === 'updates.push.services.mozilla.com' && /^\/wpush\/v[12]\/.+/.test(path))
      || (host === 'web.push.apple.com' && path.length > 1)
      || (/^[a-z0-9-]+\.notify\.windows\.com$/.test(host) && path.startsWith('/w/'));
    if (!known || url.protocol !== 'https:' || url.port || url.hash || url.username || url.password) throw new Error();
    if (typeof p256dh !== 'string' || !/^[\w-]{87}$/.test(p256dh)
        || typeof auth !== 'string' || !/^[\w-]{22}$/.test(auth)) throw new Error();
    const point = Buffer.from(p256dh, 'base64url');
    if (point[0] !== 4) throw new Error();
    ECDH.convertKey(point, 'prime256v1'); // Validate the point on the curve.
    return { endpoint: url.href, keys: { p256dh, auth } };
  } catch {
    throw new HttpError(400, 'This browser’s notification service is unsupported.', 'bad_subscription');
  }
}

// The router has already authenticated user. The current device pointer keeps
// a late sign-out from deleting a newer device's subscription.
export async function pushSettings(deps, user, body) {
  const { store, secret } = deps;
  const { username, ver, expiresAt } = user;
  const { op, device } = body;
  if (op === 'key') return { publicKey: b64(applicationKey(secret).point) };
  if (typeof device !== 'string' || !/^[a-f0-9]{32}$/.test(device)) {
    throw new HttpError(400, 'Invalid notification settings.');
  }
  const key = deviceKey(username, device);
  if (op === 'disable') {
    await store.take(key);
    return { enabled: false };
  }
  if (op === 'status' || op === 'filter') {
    const [active, raw] = await store.mget([pushKey(username), key]);
    const saved = raw && JSON.parse(raw);
    const enabled = !!saved && active === device && saved.expiresAt > deps.now() && saved.ver === ver;
    if (op === 'filter') {
      if (!enabled || !['all', 'attention', 'finished'].includes(body.filter)) {
        throw new HttpError(400, 'Enable alerts on this device first.');
      }
      saved.filter = body.filter;
      await store.setEx(key, JSON.stringify(saved), Math.max(1, Math.ceil((saved.expiresAt - deps.now()) / 1000)));
    }
    return { enabled, filter: saved?.filter || 'all' };
  }
  if (op !== 'enable') throw new HttpError(400, 'Unknown notification setting.');
  if (await store.incr(keys.limit('push', username), 3600) > 12) {
    throw new HttpError(429, 'Please wait before enabling alerts again.');
  }
  const subscription = parseSubscription(body.subscription);
  const ttl = Math.ceil((expiresAt - deps.now()) / 1000);
  if (!(ttl > 0)) throw new HttpError(401, 'Please log in again.');
  const previous = await store.get(pushKey(username));
  await store.setEx(key, JSON.stringify({ subscription, expiresAt, ver }), ttl);
  await store.setEx(pushKey(username), device, ttl);
  if (previous && previous !== device) await store.take(deviceKey(username, previous));
  return { enabled: true };
}

// RFC 8292 VAPID. Audience is the push service origin, never the full URL.
function authorization(secret, audience, now) {
  const { raw, point } = applicationKey(secret);
  const key = createPrivateKey({ format: 'jwk', key: {
    kty: 'EC', crv: 'P-256', x: b64(point.subarray(1, 33)), y: b64(point.subarray(33)), d: b64(raw),
  } });
  const encode = (obj) => b64(Buffer.from(JSON.stringify(obj)));
  const data = encode({ typ: 'JWT', alg: 'ES256' }) + '.' + encode({
    aud: audience, exp: Math.floor(now / 1000) + 3600, sub: 'https://adventure.a-worthy.com/',
  });
  const signature = sign('sha256', Buffer.from(data), { key, dsaEncoding: 'ieee-p1363' });
  return 'vapid t=' + data + '.' + b64(signature) + ', k=' + b64(point);
}

// RFC 8291 + RFC 8188, one short final record with a fresh ephemeral key.
function encrypt(keys, payload) {
  const recipient = Buffer.from(keys.p256dh, 'base64url');
  const sender = createECDH('prime256v1');
  const point = sender.generateKeys();
  const info = Buffer.concat([Buffer.from('WebPush: info\0'), recipient, point]);
  const ikm = derive(sender.computeSecret(recipient), Buffer.from(keys.auth, 'base64url'), info, 32);
  const salt = randomBytes(16);
  const key = derive(ikm, salt, 'Content-Encoding: aes128gcm\0', 16);
  const nonce = derive(ikm, salt, 'Content-Encoding: nonce\0', 12);
  const cipher = createCipheriv('aes-128-gcm', key, nonce);
  return Buffer.concat([
    salt, Buffer.from([0, 0, 16, 0, point.length]), point, // record size 4096
    cipher.update(Buffer.from(JSON.stringify(payload) + '\x02')), cipher.final(), cipher.getAuthTag(),
  ]);
}

// Only called after a final checkpoint has committed. Delivery is best effort.
// Never log endpoints, send account data or let a push failure affect progress.
export async function notifyAway(deps, username, { reason } = {}) {
  try {
    if (!['full', 'supplies', 'complete', 'death', 'interrupted', 'limit', 'unavailable'].includes(reason)) return;
    const { store, secret } = deps;
    const device = await store.get(pushKey(username));
    if (!device) return;
    const key = deviceKey(username, device);
    const [raw, account] = await store.mget([key, keys.user(username)]);
    if (!raw || !account) return;
    const saved = JSON.parse(raw);
    if (saved.expiresAt <= deps.now() || saved.ver !== JSON.parse(account).ver) return;
    const finished = reason === 'complete' || reason === 'limit';
    if ((saved.filter === 'attention' && finished) || (saved.filter === 'finished' && !finished)) return;
    const subscription = parseSubscription(saved.subscription);
    if (await store.incr(keys.limit('awayAlert', username), 60) > 1) return;
    const response = await fetch(subscription.endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3000),
      headers: {
        Authorization: authorization(secret, new URL(subscription.endpoint).origin, deps.now()),
        'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream',
        TTL: String(Math.min(600, Math.max(0, Math.floor((saved.expiresAt - deps.now()) / 1000)))),
        Topic: 'away-progress',
      },
      body: encrypt(subscription.keys, { reason }),
    });
    if (response.status === 410 || response.status === 404) await store.take(key);
  } catch { /* Offline or expired push service. The save remains authoritative. */ }
}
