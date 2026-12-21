// The account and cloud-save handlers. Each route file (api/auth.js,
// api/save.js) is a one-liner around these, built with what they need passed
// in, so the tests run them against an in-memory store and a fixed clock.
//
//   deps = { store, secret, now }
//     store:  see store.js (null when no database is connected: every call 503s)
//     secret: ACCOUNT_SECRET, the HMAC key for session tokens (missing: 503)
//     now:    () => ms, the clock
import { keys, storeFromEnv } from './store.js';
import { hashSecret, verifySecret, newRecoveryCode, normaliseRecoveryCode, signToken, verifyToken } from './security.js';
import { HttpError, send, sendError, clientIp, checkOrigin, bearer, readJson } from './http.js';

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
export const PASSWORD_MIN = 8;
const PASSWORD_MAX = 200;
export const MAX_SAVE_BYTES = 1.5 * 1024 * 1024;   // a save is ~100 KB; this leaves years of room

// Rate limits: [max requests, window in seconds]. Counted before any password
// work, so a flood can't make the server hash for it.
export const LIMITS = {
  signupIp: [5, 3600],
  loginIp: [30, 900],
  loginUser: [10, 900],
  recoverIp: [10, 3600],
  recoverUser: [5, 3600],
  saveUser: [240, 3600],
  awayUser: [60, 3600],
  arenaUser: [600, 3600],       // ghost ladder
  arenaRoom: [60, 60],          // live room moves and polling every 2.5–4 seconds
  arenaRoomCreate: [12, 300],   // invitation codes
  islandJoin: [24, 60],         // one-use passes, independent of fighting and saves
  exchangeUser: [60, 60],       // character trade preparation and settlement
  marketUser: [40, 60],         // browsing, posting and collecting Pasar orders
  arenaChallenge: [90, 3600],   // duel tickets
};

/** The deployment's dependencies, read from the environment at call time. */
export function envDeps(env = process.env) {
  return { store: storeFromEnv(env), secret: env.ACCOUNT_SECRET || null, now: () => Date.now() };
}

export function ready(deps) {
  if (!deps.store) throw new HttpError(503, 'Account storage is unavailable. Please try signing in again later.', 'no_storage');
  if (!deps.secret || deps.secret.length < 16) throw new HttpError(503, 'Sign-in is unavailable. Please try again later.', 'no_secret');
}

export async function limit(deps, kind, who) {
  const [max, win] = LIMITS[kind];
  const key = keys.limit(kind, who);
  const n = await deps.store.incr(key, win);
  if (n > max) {
    const ttl = await deps.store.ttl(key);
    const retryAfter = ttl > 0 ? ttl : win;
    throw new HttpError(429, `Too many tries. Please wait ${Math.ceil(retryAfter / 60)} minute${retryAfter > 60 ? 's' : ''} and try again.`, 'rate_limited', { retryAfter });
  }
}

const cleanUsername = (u) => String(u ?? '').trim().toLowerCase();

function checkPassword(pw) {
  if (typeof pw !== 'string' || pw.length < PASSWORD_MIN) throw new HttpError(400, `Passwords need at least ${PASSWORD_MIN} characters.`, 'weak_password');
  if (pw.length > PASSWORD_MAX) throw new HttpError(400, 'That password is too long.', 'bad_password');
}

async function loadUser(deps, user) {
  const raw = await deps.store.get(keys.user(user));
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

const publicUser = (u) => ({ username: u.username, email: u.email || null, created: u.created });

/** The signed-in user (the record) from the Authorization header, or a 401. */
export async function requireUser(req, deps) {
  const p = verifyToken(bearer(req), deps.secret, deps.now());
  if (!p) throw new HttpError(401, 'Please log in again.', 'bad_token');
  const u = await loadUser(deps, p.u);
  // A password reset bumps ver, which signs every older session out.
  if (!u || u.ver !== p.v) throw new HttpError(401, 'Please log in again.', 'bad_token');
  return { ...u, expiresAt: p.exp };
}

// ---------------- POST /api/auth ----------------
export function makeAuthHandler(getDeps = envDeps) {
  return async function handler(req, res) {
    try {
      if (req.method === 'GET' && /[?&]action=ping(&|$)/.test(req.url || '')) {
        const deps = getDeps();
        ready(deps);
        if (deps.store.ping && !await deps.store.ping()) throw new HttpError(503, 'Sign-in is unavailable.', 'no_storage');
        return send(res, 200, { ok: true });
      }
      if (req.method !== 'POST') throw new HttpError(405, 'Use POST.', 'method');
      checkOrigin(req);
      const deps = getDeps();
      ready(deps);
      const body = await readJson(req, 16 * 1024);
      const ip = clientIp(req);
      switch (body.action) {
        case 'signup': return send(res, 200, await signup(deps, body, ip));
        case 'login': return send(res, 200, await login(deps, body, ip));
        case 'recover': return send(res, 200, await recover(deps, body, ip));
        case 'me': {
          const user = await requireUser(req, deps);
          // A returning phone can decide which save to open with the same
          // authenticated round trip. Never send a full character on sign-in.
          const result = { ...publicUser(user), expiresAt: user.expiresAt };
          if (body.includeSaveHead === true) {
            const [rev, raw] = await deps.store.mget([keys.rev(user.username), keys.meta(user.username)]);
            result.head = saveHead(rev, raw ? JSON.parse(raw) : null);
          }
          return send(res, 200, result);
        }
        case 'ping': return send(res, 200, { ok: true });   // "are accounts working here?"
        default: throw new HttpError(400, 'Unknown action.', 'bad_action');
      }
    } catch (err) { sendError(res, err); }
  };
}

async function signup(deps, body, ip) {
  const user = cleanUsername(body.username);
  if (!USERNAME_RE.test(user)) throw new HttpError(400, 'Usernames are 3 to 20 letters, numbers or underscores.', 'bad_username');
  checkPassword(body.password);
  let email = null;
  if (body.email != null && String(body.email).trim()) {
    email = String(body.email).trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'That email address does not look right.', 'bad_email');
  }
  await limit(deps, 'signupIp', ip);
  if (await deps.store.get(keys.user(user))) throw new HttpError(409, 'That username is taken. Try another.', 'taken');
  const code = newRecoveryCode();
  const [pw, rc] = await Promise.all([hashSecret(body.password), hashSecret(normaliseRecoveryCode(code))]);
  const rec = { username: user, email, created: deps.now(), ver: 1, pw, rc };
  // NX: two sign-ups racing for one name can't both succeed.
  if (!(await deps.store.set(keys.user(user), JSON.stringify(rec), { nx: true }))) throw new HttpError(409, 'That username is taken. Try another.', 'taken');
  return { ...publicUser(rec), token: signToken(user, rec.ver, deps.secret, deps.now()), recoveryCode: code };
}

async function login(deps, body, ip) {
  const user = cleanUsername(body.username);
  await limit(deps, 'loginIp', ip);
  if (USERNAME_RE.test(user)) await limit(deps, 'loginUser', user);
  const rec = USERNAME_RE.test(user) ? await loadUser(deps, user) : null;
  const ok = await verifySecret(typeof body.password === 'string' ? body.password : '', rec?.pw);
  if (!rec || !ok) throw new HttpError(401, 'Wrong username or password.', 'bad_login');
  return { ...publicUser(rec), token: signToken(user, rec.ver, deps.secret, deps.now()) };
}

async function recover(deps, body, ip) {
  const user = cleanUsername(body.username);
  checkPassword(body.newPassword);
  await limit(deps, 'recoverIp', ip);
  if (USERNAME_RE.test(user)) await limit(deps, 'recoverUser', user);
  const rec = USERNAME_RE.test(user) ? await loadUser(deps, user) : null;
  const ok = await verifySecret(normaliseRecoveryCode(body.recoveryCode), rec?.rc);
  if (!rec || !ok) throw new HttpError(401, 'That username and recovery code do not match.', 'bad_recovery');
  // A recovery code works once: a new one replaces it, and the new password
  // signs out every other session.
  const code = newRecoveryCode();
  const [pw, rc] = await Promise.all([hashSecret(body.newPassword), hashSecret(normaliseRecoveryCode(code))]);
  const next = { ...rec, pw, rc, ver: (rec.ver || 1) + 1 };
  await deps.store.set(keys.user(user), JSON.stringify(next));
  return { ...publicUser(next), token: signToken(user, next.ver, deps.secret, deps.now()), recoveryCode: code };
}

// ---------------- GET / PUT / DELETE /api/save ----------------
/** The few numbers shown when choosing between two saves, kept short and typed. */
export function cleanSummary(s) {
  if (!s || typeof s !== 'object') return null;
  const int = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(Math.min(v, 1e15)) : 0);
  const str = (v) => (typeof v === 'string' ? v.slice(0, 24) : null);
  return { name: str(s.name), jobClass: str(s.jobClass), totalLevel: int(s.totalLevel), totalXp: int(s.totalXp),
    playMs: int(s.playMs), quests: int(s.quests), savedAt: int(s.savedAt) };
}

function saveHead(rev, meta) {
  const head = { rev: Number(rev) || 0, savedAt: meta?.savedAt || null, summary: meta?.summary || null, size: meta?.size || 0 };
  if (meta?.deleted) head.deleted = true;
  if (meta?.away) head.parked = meta.away.session;
  if (meta?.awayOrigin) head.awayOrigin = meta.awayOrigin;
  if (meta?.tradeSeal) head.tradeSeal = meta.tradeSeal;
  return head;
}

function saveConflict(head) {
  const message = head.parked ? 'Resume server play before changing your cloud save.'
    : head.deleted ? 'This character was deleted on another device.'
    : 'Your cloud save was changed on another device.';
  return new HttpError(409, message, 'conflict', head);
}

// A device may have fetched the newest revision while still holding the
// pre-exchange bag. Even an explicit "keep device" cannot roll back one
// side of a completed exchange. The eventual CAS covers any race after
// this read. Only the exchange itself can create a seal or a receipt.
export async function guardTradeSave(store, username, baseRev, save) {
  const fields = [keys.rev(username), keys.meta(username)];
  if (save.tradeSeal) fields.push(keys.data(username));
  const [rev, raw, stored] = baseRev || save.tradeSeal ? await store.mget(fields) : [];
  const head = saveHead(rev, raw ? JSON.parse(raw) : null);
  if (head.rev !== baseRev) throw saveConflict(head);
  if (head.tradeSeal !== save.tradeSeal) {
    if (!head.rev) throw new HttpError(400, 'A traded character belongs to its original account.', 'foreign_trade');
    throw saveConflict(head);
  }
  delete save.tradeReceipts;
  if (!head.tradeSeal) return {};
  const trusted = stored && JSON.parse(stored);
  if (trusted?.tradeSeal !== head.tradeSeal) throw saveConflict(head);
  if (Array.isArray(trusted.tradeReceipts)) save.tradeReceipts = trusted.tradeReceipts;
  return { tradeSeal: head.tradeSeal };
}

async function writeSave(store, username, baseRev, meta, data) {
  const result = await store.saveCas(username, baseRev, JSON.stringify({ rev: baseRev + 1, ...meta }), data);
  if (!result.ok) throw saveConflict(saveHead(result.rev, result.meta ? JSON.parse(result.meta) : null));
  return result.rev;
}

export function makeSaveHandler(getDeps = envDeps) {
  return async function handler(req, res) {
    try {
      const deps = getDeps();
      if (req.method === 'GET') {
        ready(deps);
        const u = await requireUser(req, deps);
        const metaOnly = /[?&]meta=1(&|$)/.test(req.url || '');
        const fields = [keys.rev(u.username), keys.meta(u.username)];
        if (!metaOnly) fields.push(keys.data(u.username));
        const [rev, meta, data] = await deps.store.mget(fields);
        const m = meta ? JSON.parse(meta) : null;
        const head = saveHead(rev, m);
        if (m?.awayReport && !metaOnly) head.awayReport = m.awayReport;
        if (metaOnly || !head.rev || head.deleted) return send(res, 200, { ...head, save: null });
        // The save goes out as stored, without parsing and re-writing a big string.
        return send(res, 200, JSON.stringify(head).slice(0, -1) + ',"save":' + (data || 'null') + '}');
      }
      if (req.method === 'PUT' || req.method === 'DELETE') {
        checkOrigin(req);
        ready(deps);
        const u = await requireUser(req, deps);
        await limit(deps, 'saveUser', u.username);
        if (req.method === 'DELETE') {
          const { baseRev, confirm } = await readJson(req, 1024);
          if (confirm !== 'delete-character') throw new HttpError(400, 'Confirm character deletion first.', 'bad_confirmation');
          if (!Number.isSafeInteger(baseRev) || baseRev < 0 || baseRev >= Number.MAX_SAFE_INTEGER) {
            throw new HttpError(400, 'Invalid baseRev.', 'bad_rev');
          }
          const [current, raw] = await deps.store.mget([keys.rev(u.username), keys.meta(u.username)]);
          const head = saveHead(current, raw ? JSON.parse(raw) : null);
          if (head.rev !== baseRev || head.parked) throw saveConflict(head);
          // Keep the revision advancing so a delayed upload or a handoff racing
          // this deletion can never write the old character at the same revision.
          const rev = await writeSave(deps.store, u.username, baseRev, { deleted: true, savedAt: deps.now() }, 'null');
          return send(res, 200, { rev, deleted: true });
        }
        const body = await readJson(req, MAX_SAVE_BYTES + 16 * 1024);
        const save = body.save;
        if (!save || typeof save !== 'object' || Array.isArray(save)) throw new HttpError(400, 'No save was sent.', 'bad_save');
        const baseRev = Number(body.baseRev);
        if (!Number.isSafeInteger(baseRev) || baseRev < 0) throw new HttpError(400, 'Missing baseRev.', 'bad_rev');
        const trade = await guardTradeSave(deps.store, u.username, baseRev, save);
        const data = JSON.stringify(save);
        if (Buffer.byteLength(data) > MAX_SAVE_BYTES) throw new HttpError(413, 'That save is too big to store.', 'too_large');
        const summary = cleanSummary({ ...body.summary, savedAt: save.savedAt });
        const savedAt = deps.now();
        const rev = await writeSave(deps.store, u.username, baseRev, { savedAt, summary, size: Buffer.byteLength(data), ...trade }, data);
        return send(res, 200, { rev, savedAt });
      }
      throw new HttpError(405, 'Use GET, PUT or DELETE.', 'method');
    } catch (err) { sendError(res, err); }
  };
}
