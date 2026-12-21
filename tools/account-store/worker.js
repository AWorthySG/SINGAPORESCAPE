// Private store for the account API. Bind DB to a D1 database with schema.sql
// applied and STORE_TOKEN to a secret shared only with the API server.
const SAVE_BYTES = 1536 * 1024;
const RECORD_BYTES = 16 * 1024;
// A save is itself JSON inside the RPC body, so its quotes may be escaped.
const REQUEST_BYTES = 2 * (SAVE_BYTES + RECORD_BYTES) + 2048;
// Only the private exchange RPC can carry two escaped saves and a receipt.
const EXCHANGE_BYTES = 2 * REQUEST_BYTES + 2 * RECORD_BYTES;
const utf8 = new TextEncoder();
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function authorised(request, token) {
  const header = request.headers.get('Authorization');
  if (!header || typeof token !== 'string' || !token.trim()) return false;
  const digest = (text) => crypto.subtle.digest('SHA-256', utf8.encode(text));
  const [actual, expected] = await Promise.all([digest(header), digest('Bearer ' + token)]);
  return crypto.subtle.timingSafeEqual(actual, expected);
}

class InvalidRequest extends Error {}
function requireArg(ok) { if (!ok) throw new InvalidRequest(); }
function text(value, limit) {
  requireArg(typeof value === 'string' && value.length <= limit && !value.includes('\0') && utf8.encode(value).length <= limit);
  return value;
}
function key(value) {
  requireArg(text(value, 256).length > 0);
  return value;
}
function integer(n, min, max) {
  requireArg(Number.isSafeInteger(n) && n >= min && n <= max);
  return n;
}

// The API uses the same three keys as its Redis store. Project only the
// requested column so a metadata check never transfers the character.
function lookup(db, k, now) {
  const save = /^awa:save:([a-z0-9_]{1,20}):(rev|meta|data)$/.exec(key(k));
  if (save) {
    const column = save[2] === 'rev' ? 'CAST(rev AS TEXT)' : save[2] === 'meta' ? 'meta' : 'data';
    return db.prepare('SELECT ' + column + ' AS v FROM account_saves WHERE username = ?').bind(save[1]);
  }
  return db.prepare('SELECT v FROM account_kv WHERE k = ? AND (expires_ms IS NULL OR expires_ms > ?)').bind(k, now);
}

async function saveCas(db, user, baseRev, meta, data) {
  requireArg(typeof user === 'string' && /^[a-z0-9_]{1,20}$/.test(user));
  integer(baseRev, 0, Number.MAX_SAFE_INTEGER - 1);
  text(meta, RECORD_BYTES);
  text(data, SAVE_BYTES);
  // An absent save has revision zero. A conditional UPDATE can never create a
  // missing character, and simultaneous first uploads cannot both insert it.
  const write = baseRev === 0
    ? db.prepare(`INSERT INTO account_saves (username, rev, meta, data) VALUES (?, 1, ?, ?)
                  ON CONFLICT(username) DO NOTHING RETURNING rev`).bind(user, meta, data)
    : db.prepare(`UPDATE account_saves SET rev = rev + 1, meta = ?, data = ?
                  WHERE username = ? AND rev = ? RETURNING rev`).bind(meta, data, user, baseRev);
  // D1 batches run in a transaction. Even the losing writer sees the revision
  // and the matching summary from that same transaction.
  const [written, current] = await db.batch([
    write, db.prepare('SELECT rev, meta FROM account_saves WHERE username = ?').bind(user),
  ]);
  const row = current.results[0];
  return written.results.length ? { ok: true, rev: row.rev }
    : { ok: false, rev: row?.rev ?? 0, meta: row?.meta ?? null };
}

async function exchangeCas(db, a, b, receiptKey, receipt) {
  for (const entry of [a, b]) {
    requireArg(typeof entry?.user === 'string' && /^[a-z0-9_]{1,20}$/.test(entry.user));
    integer(entry.baseRev, 1, Number.MAX_SAFE_INTEGER - 1);
    if (entry.ver !== undefined) integer(entry.ver, 1, Number.MAX_SAFE_INTEGER);
    text(entry.meta, RECORD_BYTES);
    text(entry.data, SAVE_BYTES);
  }
  requireArg(a.user !== b.user && /^awa:exchange:done:[a-f0-9]{64}$/.test(key(receiptKey)));
  text(receipt, RECORD_BYTES);

  // A D1 batch is one transaction. Claim the receipt only for the exact
  // reviewed pair of revisions. Only this batch can see its own marker,
  // so a replay of an identical receipt cannot authorise another transfer.
  const now = Date.now(), marker = crypto.randomUUID();
  const reserve = db.prepare(`INSERT INTO account_kv (k, v, expires_ms)
      SELECT ?, ?, 0
      WHERE EXISTS (SELECT 1 FROM account_saves WHERE username = ? AND rev = ?)
        AND EXISTS (SELECT 1 FROM account_saves WHERE username = ? AND rev = ?)
        AND (? IS NULL OR EXISTS (SELECT 1 FROM account_kv WHERE k = ? AND json_extract(v, '$.ver') = ?))
        AND (? IS NULL OR EXISTS (SELECT 1 FROM account_kv WHERE k = ? AND json_extract(v, '$.ver') = ?))
      ON CONFLICT(k) DO UPDATE SET v = excluded.v, expires_ms = 0
      WHERE account_kv.expires_ms <= ?`)
    .bind(receiptKey, marker, a.user, a.baseRev, b.user, b.baseRev,
      a.ver ?? null, 'awa:user:' + a.user, a.ver ?? null, b.ver ?? null, 'awa:user:' + b.user, b.ver ?? null, now);
  // Keep each large payload in its own statement. A save and its metadata
  // fit under D1's row limit but two saves in a single row might not.
  const write = ({ user, baseRev, data, meta }) => db.prepare(`UPDATE account_saves
      SET rev = rev + 1, meta = ?, data = ?
      WHERE username = ? AND rev = ?
        AND EXISTS (SELECT 1 FROM account_kv WHERE k = ? AND v = ? AND expires_ms = 0)`)
    .bind(meta, data, user, baseRev, receiptKey, marker);
  // The NOT NULL constraint on v also aborts the batch if either guarded
  // write silently failed. No marker escapes a successful transaction.
  const publish = db.prepare(`UPDATE account_kv SET
      v = CASE WHEN EXISTS (SELECT 1 FROM account_saves WHERE username = ? AND rev = ?)
              AND EXISTS (SELECT 1 FROM account_saves WHERE username = ? AND rev = ?)
               THEN ? ELSE NULL END,
      expires_ms = ? WHERE k = ? AND v = ? AND expires_ms = 0 RETURNING k`)
    .bind(a.user, a.baseRev + 1, b.user, b.baseRev + 1, receipt, now + 7 * 86400000, receiptKey, marker);
  const result = await db.batch([reserve, write(a), write(b), publish]);
  return result[3].results.length === 1;
}

async function dispatch(db, method, args) {
  requireArg(Array.isArray(args) && args.length <= 4);
  const [k, value, option, last] = args;
  const now = Date.now();
  const expiry = (seconds) => now + 1000 * integer(seconds, 1, 365 * 86400);
  switch (method) {
    case 'ping':
      await db.prepare(`SELECT EXISTS(SELECT 1 FROM account_kv),
        EXISTS(SELECT 1 FROM account_saves), EXISTS(SELECT 1 FROM account_scores)`).first();
      return true;
    case 'get':
      return (await lookup(db, k, now).first())?.v ?? null;
    case 'mget': {
      // A full save fits in a D1 row. Limit batches to one large payload.
      requireArg(Array.isArray(k) && k.length <= 40);
      if (!k.length) return [];
      const queries = k.map((id) => lookup(db, id, now));
      requireArg(k.filter((id) => id.startsWith('awa:save:') && id.endsWith(':data')).length <= 1);
      return (await db.batch(queries)).map((r) => r.results[0]?.v ?? null);
    }
    case 'saveCas':
      return saveCas(db, ...args);
    case 'exchangeCas':
      return exchangeCas(db, ...args);
  }

  // Save rows can only change through the revision-guarded operations.
  requireArg(!key(k).startsWith('awa:save:'));
  switch (method) {
    case 'set':
    case 'setEx': {
      const expires = method === 'setEx' ? expiry(option) : null;
      const nx = method === 'set' && option?.nx === true;
      const row = await db.prepare(`INSERT INTO account_kv (k, v, expires_ms) VALUES (?, ?, ?)
        ON CONFLICT(k) DO UPDATE SET v = excluded.v, expires_ms = excluded.expires_ms
        WHERE ? = 0 OR account_kv.expires_ms <= ? RETURNING k`)
        .bind(k, text(value, RECORD_BYTES), expires, nx ? 1 : 0, now).first();
      return !!row;
    }
    case 'take': {
      const row = await db.prepare('DELETE FROM account_kv WHERE k = ? RETURNING v, expires_ms').bind(k).first();
      return row && (row.expires_ms == null || row.expires_ms > now) ? row.v : null;
    }
    case 'incr': {
      // Reclaim a bounded number of old tickets and rate counters. The upsert
      // itself handles expiry even if the cleanup has a backlog.
      const [, counter] = await db.batch([
        db.prepare(`DELETE FROM account_kv WHERE k IN
          (SELECT k FROM account_kv WHERE expires_ms <= ? ORDER BY expires_ms LIMIT 16)`).bind(now),
        db.prepare(`INSERT INTO account_kv (k, v, expires_ms) VALUES (?1, '1', ?2)
          ON CONFLICT(k) DO UPDATE SET
            v = CASE WHEN expires_ms <= ?3 THEN '1' ELSE CAST(v AS INTEGER) + 1 END,
            expires_ms = CASE WHEN expires_ms > ?3 THEN expires_ms ELSE excluded.expires_ms END
          RETURNING v`).bind(k, expiry(value), now),
      ]);
      return Number(counter.results[0].v);
    }
    case 'ttl': {
      const row = await db.prepare('SELECT expires_ms FROM account_kv WHERE k = ?').bind(k).first();
      if (!row || (row.expires_ms != null && row.expires_ms <= now)) return -2;
      return row.expires_ms == null ? -1 : Math.ceil((row.expires_ms - now) / 1000);
    }
    case 'zadd':
      requireArg(Number.isFinite(value));
      await db.prepare(`INSERT INTO account_scores (k, score, member) VALUES (?, ?, ?)
        ON CONFLICT(k, member) DO UPDATE SET score = excluded.score`).bind(k, value, key(option)).run();
      return null;
    case 'zscore':
      return (await db.prepare('SELECT score FROM account_scores WHERE k = ? AND member = ?')
        .bind(k, key(value)).first())?.score ?? null;
    case 'zrangeByScore': {
      requireArg(Number.isFinite(value) && Number.isFinite(option));
      const rows = await db.prepare(`SELECT member FROM account_scores WHERE k = ? AND score BETWEEN ? AND ?
        ORDER BY score, member LIMIT ?`).bind(k, value, option, integer(last, 0, 1000)).all();
      return rows.results.map((r) => r.member);
    }
    case 'zrevrange': {
      const start = integer(value, 0, Number.MAX_SAFE_INTEGER);
      const stop = integer(option, 0, Number.MAX_SAFE_INTEGER);
      const count = integer(Math.max(0, stop - start + 1), 0, 1000);
      return (await db.prepare(`SELECT member, score FROM account_scores WHERE k = ?
        ORDER BY score DESC, member DESC LIMIT ? OFFSET ?`).bind(k, count, start).all()).results;
    }
    case 'zrevrank': {
      const row = await db.prepare(`SELECT (SELECT COUNT(*) FROM account_scores AS other
        WHERE other.k = mine.k AND (other.score, other.member) > (mine.score, mine.member)) AS pos
        FROM account_scores AS mine WHERE mine.k = ? AND mine.member = ?`).bind(k, key(value)).first();
      return row?.pos ?? null;
    }
    default: throw new InvalidRequest();
  }
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return reply({ error: 'Use POST.' }, 405);
    if (!await authorised(request, env.STORE_TOKEN)) return reply({ error: 'Unauthorised.' }, 401);
    if (Number(request.headers.get('Content-Length')) > EXCHANGE_BYTES) return reply({ error: 'Too large.' }, 413);
    try {
      const raw = await request.text();
      const bytes = utf8.encode(raw).length;
      if (bytes > EXCHANGE_BYTES) return reply({ error: 'Too large.' }, 413);
      const body = JSON.parse(raw);
      if (bytes > REQUEST_BYTES && body?.method !== 'exchangeCas') return reply({ error: 'Too large.' }, 413);
      const result = await dispatch(env.DB, body?.method, body?.args);
      return reply({ result });
    } catch (err) {
      if (err instanceof SyntaxError || err instanceof InvalidRequest) return reply({ error: 'Invalid request.' }, 400);
      // D1 errors may contain details of private records. Never forward them.
      return reply({ error: 'Storage unavailable.' }, 503);
    }
  },
};
