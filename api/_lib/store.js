// Account storage. Production uses the private D1 worker. Deployments with
// existing Upstash accounts retain their data. Tests use an in-memory map.
//
// The interface (every method async):
//   get(key)                      -> string | null
//   set(key, value, { nx })       -> true, or false when nx and the key exists
//   incr(key, ttlSec)             -> the new count; the key expires ttlSec after
//                                    its first increment (a fixed rate-limit window)
//   ttl(key)                      -> seconds left on the key (or -1 / -2 like Redis)
//   saveCas(user, baseRev, meta, data)
//                                 -> { ok: true, rev } or { ok: false, rev, meta }
//      Writes a save only if the stored revision still equals baseRev, all in
//      one step, so two devices can never both "win" the same revision.
//   exchangeCas(a, b, receiptKey, receiptValue) -> true on one atomic
//      commit, false if either revision changed or a receipt already exists.
//      Both a and b hold { user, baseRev, meta, data, ver? } for existing
//      saves. Supply ver to invalidate approvals after a password reset.
// The Arena (arena.js) also uses:
//   setEx(key, value, ttlSec)     -> the key expires ttlSec from now
//   take(key)                     -> the value (or null), deleted in the same step
//   mget(keys)                    -> [string | null] in the same order
//   zadd(key, score, member), zscore(key, member) -> number | null,
//   zrangeByScore(key, min, max, count) -> members, lowest score first,
//   zrevrange(key, start, stop)   -> [{ member, score }], highest first,
//   zrevrank(key, member)         -> 0-based rank from the top, or null

/** Keys for one user's records (usernames are stored lower-case). */
export const keys = {
  user: (u) => `awa:user:${u}`,
  rev: (u) => `awa:save:${u}:rev`,
  meta: (u) => `awa:save:${u}:meta`,
  data: (u) => `awa:save:${u}:data`,
  limit: (kind, who) => `awa:rl:${kind}:${who}`,
};

/** The Upstash settings from the environment (Vercel's Upstash integration sets
 *  the KV_* names; a database connected by hand has the UPSTASH_* ones). */
export function redisConfig(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

// Compare-and-set for a save, run inside Redis so it is atomic.
// KEYS: rev, meta, data. ARGV: baseRev, meta JSON, save JSON.
const CAS_SCRIPT = `
local cur = tonumber(redis.call('GET', KEYS[1]) or '0')
if cur ~= tonumber(ARGV[1]) then
  return {0, cur, redis.call('GET', KEYS[2]) or ''}
end
redis.call('SET', KEYS[1], cur + 1)
redis.call('SET', KEYS[2], ARGV[2])
redis.call('SET', KEYS[3], ARGV[3])
return {1, cur + 1, ''}`;

const RECEIPT_TTL = 7 * 86400;
function validateExchange(a, b, receiptKey, receiptValue) {
  const bytes = new TextEncoder();
  const valid = (s, max) => typeof s === 'string' && s.length <= max && !s.includes('\0') && bytes.encode(s).length <= max;
  const save = entry => typeof entry?.user === 'string' && /^[a-z0-9_]{1,20}$/.test(entry.user)
    && Number.isSafeInteger(entry.baseRev) && entry.baseRev > 0 && entry.baseRev < Number.MAX_SAFE_INTEGER
    && (entry.ver === undefined || (Number.isSafeInteger(entry.ver) && entry.ver > 0))
    && valid(entry.meta, 16 * 1024) && valid(entry.data, 1536 * 1024);
  if (!save(a) || !save(b) || a.user === b.user || typeof receiptKey !== 'string'
      || !/^awa:exchange:done:[a-f0-9]{64}$/.test(receiptKey) || !valid(receiptValue, 16 * 1024)) {
    throw new TypeError('Invalid exchange payload.');
  }
}

// Validate both old revisions before the first write. Redis scripts isolate
// commands but don't roll back earlier writes if a later command fails, so
// store both players and the receipt in a single MSET.
const EXCHANGE_SCRIPT = `
local function authorised(key, version)
  if version == '' then return true end
  local record = redis.call('GET', key)
  return record and cjson.decode(record).ver == tonumber(version)
end
if redis.call('EXISTS', KEYS[7]) == 1
    or redis.call('GET', KEYS[1]) ~= ARGV[1]
    or redis.call('GET', KEYS[4]) ~= ARGV[5]
    or not authorised(KEYS[8], ARGV[11]) or not authorised(KEYS[9], ARGV[12]) then
  return 0
end
redis.call('MSET', KEYS[1], ARGV[2], KEYS[2], ARGV[3], KEYS[3], ARGV[4],
                   KEYS[4], ARGV[6], KEYS[5], ARGV[7], KEYS[6], ARGV[8], KEYS[7], ARGV[9])
redis.call('EXPIRE', KEYS[7], ARGV[10])
return 1`;

export function redisStore({ url, token }, fetchImpl = globalThis.fetch) {
  const post = (path, body) => fetchImpl(url + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  async function cmd(...args) {
    const res = await post('', args.map(String));
    const out = await res.json().catch(() => ({}));
    // The error text from Redis never holds a value we sent, only its reason.
    if (!res.ok || out.error) throw new Error(`Storage error (${res.status}): ${out.error || 'request failed'}`);
    return out.result;
  }
  async function pipeline(cmds) {
    const res = await post('/pipeline', cmds.map((c) => c.map(String)));
    const out = await res.json().catch(() => null);
    if (!res.ok || !Array.isArray(out)) throw new Error(`Storage error (${res.status})`);
    const bad = out.find((r) => r && r.error);
    if (bad) throw new Error(`Storage error: ${bad.error}`);
    return out.map((r) => r.result);
  }
  return {
    async get(key) { return (await cmd('GET', key)) ?? null; },
    async set(key, value, { nx = false } = {}) {
      const r = await cmd(...(nx ? ['SET', key, value, 'NX'] : ['SET', key, value]));
      return r === 'OK';
    },
    async incr(key, ttlSec) {
      // EXPIRE ... NX sets the window only on the first hit, so it never slides.
      const [n] = await pipeline([['INCR', key], ['EXPIRE', key, ttlSec, 'NX']]);
      return Number(n);
    },
    async ttl(key) { return Number(await cmd('TTL', key)); },
    async setEx(key, value, ttlSec) { return (await cmd('SET', key, value, 'EX', ttlSec)) === 'OK'; },
    async take(key) { return (await cmd('GETDEL', key)) ?? null; },
    async mget(list) { return list.length ? (await cmd('MGET', ...list)).map((v) => v ?? null) : []; },
    async zadd(key, score, member) { await cmd('ZADD', key, score, member); },
    async zscore(key, member) { const r = await cmd('ZSCORE', key, member); return r == null ? null : Number(r); },
    async zrangeByScore(key, min, max, count) { return (await cmd('ZRANGEBYSCORE', key, min, max, 'LIMIT', 0, count)) || []; },
    async zrevrange(key, start, stop) {
      const flat = (await cmd('ZREVRANGE', key, start, stop, 'WITHSCORES')) || [];
      const out = [];
      for (let i = 0; i + 1 < flat.length; i += 2) out.push({ member: flat[i], score: Number(flat[i + 1]) });
      return out;
    },
    async zrevrank(key, member) { const r = await cmd('ZREVRANK', key, member); return r == null ? null : Number(r); },
    async saveCas(user, baseRev, meta, data) {
      const [ok, rev, curMeta] = await cmd('EVAL', CAS_SCRIPT, 3, keys.rev(user), keys.meta(user), keys.data(user), baseRev, meta, data);
      return Number(ok) === 1 ? { ok: true, rev: Number(rev) } : { ok: false, rev: Number(rev), meta: curMeta || null };
    },
    async exchangeCas(a, b, receiptKey, receiptValue) {
      validateExchange(a, b, receiptKey, receiptValue);
      const ok = await cmd('EVAL', EXCHANGE_SCRIPT, 9, keys.rev(a.user), keys.meta(a.user), keys.data(a.user),
        keys.rev(b.user), keys.meta(b.user), keys.data(b.user), receiptKey, keys.user(a.user), keys.user(b.user),
        a.baseRev, a.baseRev + 1, a.meta, a.data, b.baseRev, b.baseRev + 1, b.meta, b.data, receiptValue, RECEIPT_TTL,
        a.ver ?? '', b.ver ?? '');
      return Number(ok) === 1;
    },
  };
}

/** The same interface over a Map, for tests (and nothing else). `now` is a
 *  clock in ms so tests can move time on past an expiry. */
export function memoryStore(now = () => Date.now()) {
  const m = new Map();   // key -> { v, exp }
  const z = new Map();   // sorted sets: key -> Map(member -> score)
  const zset = (k) => z.get(k) || z.set(k, new Map()).get(k);
  const byScore = (k) => [...(z.get(k) || new Map())].map(([member, score]) => ({ member, score }))
    .sort((a, b) => a.score - b.score || (a.member < b.member ? -1 : 1));
  const live = (k) => {
    const e = m.get(k);
    if (e && e.exp && e.exp <= now()) { m.delete(k); return null; }
    return e || null;
  };
  return {
    map: m,
    async get(key) { return live(key)?.v ?? null; },
    async set(key, value, { nx = false } = {}) {
      if (nx && live(key)) return false;
      m.set(key, { v: String(value), exp: 0 });
      return true;
    },
    async incr(key, ttlSec) {
      const e = live(key);
      const n = (e ? Number(e.v) : 0) + 1;
      m.set(key, { v: String(n), exp: e?.exp || now() + ttlSec * 1000 });
      return n;
    },
    async ttl(key) {
      const e = live(key);
      if (!e) return -2;
      return e.exp ? Math.ceil((e.exp - now()) / 1000) : -1;
    },
    async setEx(key, value, ttlSec) { m.set(key, { v: String(value), exp: now() + ttlSec * 1000 }); return true; },
    async take(key) { const v = live(key)?.v ?? null; m.delete(key); return v; },
    async mget(list) { return list.map((k) => live(k)?.v ?? null); },
    async zadd(key, score, member) { zset(key).set(String(member), Number(score)); },
    async zscore(key, member) { const s = z.get(key)?.get(String(member)); return s === undefined ? null : s; },
    async zrangeByScore(key, min, max, count) {
      return byScore(key).filter((e) => e.score >= min && e.score <= max).slice(0, count).map((e) => e.member);
    },
    async zrevrange(key, start, stop) { return byScore(key).reverse().slice(start, stop + 1); },
    async zrevrank(key, member) { const i = byScore(key).reverse().findIndex((e) => e.member === String(member)); return i < 0 ? null : i; },
    async saveCas(user, baseRev, meta, data) {
      const cur = Number(live(keys.rev(user))?.v || 0);
      if (cur !== Number(baseRev)) return { ok: false, rev: cur, meta: live(keys.meta(user))?.v ?? null };
      m.set(keys.rev(user), { v: String(cur + 1), exp: 0 });
      m.set(keys.meta(user), { v: meta, exp: 0 });
      m.set(keys.data(user), { v: data, exp: 0 });
      return { ok: true, rev: cur + 1 };
    },
    async exchangeCas(a, b, receiptKey, receiptValue) {
      validateExchange(a, b, receiptKey, receiptValue);
      const matches = entry => live(keys.rev(entry.user))?.v === String(entry.baseRev) &&
        (entry.ver === undefined || JSON.parse(live(keys.user(entry.user))?.v || 'null')?.ver === entry.ver);
      if (live(receiptKey) || !matches(a) || !matches(b)) return false;
      for (const { user, baseRev, meta, data } of [a, b]) {
        m.set(keys.rev(user), { v: String(baseRev + 1), exp: 0 });
        m.set(keys.meta(user), { v: meta, exp: 0 });
        m.set(keys.data(user), { v: data, exp: 0 });
      }
      m.set(receiptKey, { v: receiptValue, exp: now() + RECEIPT_TTL * 1000 });
      return true;
    },
  };
}

// Only the server calls the Worker. Never send its credential to the browser
// or follow redirects with account data. A service failure must never be
// interpreted as a missing account or an empty save.
export function workerStore(url, token, fetchImpl = globalThis.fetch) {
  const methods = ['ping', 'get', 'set', 'setEx', 'take', 'incr', 'ttl', 'saveCas', 'exchangeCas',
    'mget', 'zadd', 'zscore', 'zrangeByScore', 'zrevrange', 'zrevrank'];
  return Object.fromEntries(methods.map(method => [method, async (...args) => {
    if (method === 'exchangeCas') validateExchange(...args);
    const response = await fetchImpl(url, {
      method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, args }),
    });
    if (!response.ok) throw new Error(`Account store request failed (${response.status})`);
    const result = await response.json();
    if (!result || !Object.hasOwn(result, 'result')) throw new Error('Missing account store result');
    return result.result;
  }]));
}

/** The store for this deployment, or null when no database is connected. */
export function storeFromEnv(env = process.env) {
  const cfg = redisConfig(env);
  if (cfg) return redisStore(cfg);
  if (env.ACCOUNT_STORE_URL?.startsWith('https://') && env.ACCOUNT_STORE_TOKEN) {
    return workerStore(env.ACCOUNT_STORE_URL, env.ACCOUNT_STORE_TOKEN);
  }
  return null;
}
