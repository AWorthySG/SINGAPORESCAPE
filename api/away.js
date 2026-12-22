import { randomUUID, timingSafeEqual } from 'node:crypto';
import { cleanSummary, envDeps, guardTradeSave, limit, MAX_SAVE_BYTES, ready, requireUser, USERNAME_RE } from './_lib/accounts.js';
import { bearer, checkOrigin, HttpError, readJson, send, sendError } from './_lib/http.js';
import { keys } from './_lib/store.js';
import { notifyAway, pushSettings } from './_lib/awayPush.js';

const QUEUE = 'awa:away:due';
const MAX_AWAY = 8 * 60 * 60 * 1000;
const TICK = 600;
const conflict = () => new HttpError(409, 'Your cloud save has changed. Reconnect to load it.', 'conflict');
const tooLarge = () => new HttpError(413, 'The save is too large to hand over.', 'too_large');

async function awayEngine(save) {
  const engine = await import('../src/game/away.js');
  if (save.awayWork?.kind === 'quest' && save.classJobs?.active) await engine.classJobsReady;
  return engine;
}

async function park(deps, user, { baseRev, save, delta, automatic }) {
  // Only the exact acknowledged account revision may supply unchanged
  // fields. The final CAS also catches writers racing reconstruction.
  if (!save && delta && automatic === true && Number.isSafeInteger(baseRev) && baseRev > 0) {
    const [rev, raw] = await deps.store.mget([keys.rev(user.username), keys.data(user.username)]);
    if (!raw || Number(rev) !== baseRev) throw conflict();
    if (typeof delta.fields !== 'object' || !delta.fields || Array.isArray(delta.fields) ||
        !Array.isArray(delta.removed) || delta.removed.some(k => typeof k !== 'string')) {
      throw new HttpError(400, 'Invalid checkpoint.', 'bad_save');
    }
    save = { ...JSON.parse(raw), ...delta.fields };
    for (const key of delta.removed) delete save[key];
    // A stale device must provide its own seal, never inherit the seal from
    // the current server snapshot while replacing its bag with old contents.
    if (save.tradeSeal !== delta.fields.tradeSeal) throw conflict();
  }
  if (!Number.isSafeInteger(baseRev) || baseRev < 0 || !save?.awayWork || !Number.isSafeInteger(save.savedAt)) {
    throw new HttpError(400, 'Start an automatic activity first.', 'bad_save');
  }
  const trade = await guardTradeSave(deps.store, user.username, baseRev, save);
  const raw = JSON.stringify(save);
  const size = Buffer.byteLength(raw);
  if (size > MAX_SAVE_BYTES) throw tooLarge();
  const { validSave, saveSummary } = await awayEngine(save);
  if (!validSave(save)) throw new HttpError(400, 'This activity cannot continue on the server. Reopen the game to keep playing.', 'unsupported');
  const savedAt = deps.now();
  const session = randomUUID();
  const meta = {
    rev: baseRev + 1, savedAt, size, summary: cleanSummary(saveSummary(save)), awayOrigin: save.savedAt, ...trade,
    away: { session, ver: user.ver, started: savedAt, through: savedAt, end: Math.min(user.expiresAt, savedAt + MAX_AWAY),
      automatic: automatic === true, activity: save.awayWork.kind, skills: {}, spent: {}, xp: 0, items: {}, reason: 'running' },
  };
  // Eligibility lives in the CAS record. Queue entries are only wake-up hints.
  // Enqueue before acknowledging so a disconnect cannot orphan an accepted job.
  await deps.store.zadd(QUEUE, savedAt + (automatic === true ? 15000 : TICK), user.username);
  const result = await deps.store.saveCas(user.username, baseRev, JSON.stringify(meta), raw);
  if (!result.ok) throw conflict();
  return { rev: result.rev, savedAt, parked: session };
}

// Return a short app switch to the original page without rebuilding its
// world. Once the server has paid even a single tick, only resume is safe.
async function release(deps, user, { session, rev }) {
  const [header, raw] = await deps.store.mget([keys.meta(user.username), keys.data(user.username)]);
  const meta = JSON.parse(header);
  const a = meta?.away;
  if (!a?.automatic || !raw || a.session !== session || a.ver !== user.ver || meta.rev !== rev ||
      a.reason !== 'running' || a.through !== a.started || deps.now() - a.started > 15000) throw conflict();
  const save = JSON.parse(raw);
  delete save.awayWork;
  delete meta.away;
  delete meta.awayOrigin;
  const data = JSON.stringify(save);
  meta.size = Buffer.byteLength(data);
  meta.rev++;
  const result = await deps.store.saveCas(user.username, rev, JSON.stringify(meta), data);
  if (!result.ok) throw conflict();
  return { rev: result.rev };
}

function addGains(away, result) {
  for (const n of Object.values(result.xp)) away.xp += n;
  for (const field of ['skills', 'items', 'spent']) {
    const totals = away[field] ||= {};
    const entries = field === 'skills' ? result.xp : result[field];
    for (const [id, qty] of Object.entries(entries || {})) {
      // Keep a bounded receipt in the small metadata row, never truncate
      // actual rewards. Item totals are net changes per checkpoint.
      if (!Object.hasOwn(totals, id) && (Object.keys(totals).length >= (field === 'spent' ? 48 : 96)
          || Buffer.byteLength(JSON.stringify(away)) + id.length + 32 > 14000)) {
        away.more = true;
        continue;
      }
      totals[id] = (totals[id] || 0) + qty;
    }
  }
}

async function update(deps, name, claim, deadline) {
  const { store } = deps;
  const [version, header, data, account] = await store.mget([keys.rev(name), keys.meta(name), keys.data(name), keys.user(name)]);
  const meta = JSON.parse(header);
  const away = meta?.away;
  const rev = Number(version);
  if (!away || !data || rev !== meta.rev || (claim && away.session !== claim)) {
    if (claim) throw conflict();
    return false;
  }
  if (!claim && away.reason !== 'running') return false;
  if (JSON.parse(account)?.ver !== away.ver) away.reason = 'interrupted';
  const until = Math.min(deps.now(), away.end);
  let save = JSON.parse(data);
  let summary = meta.summary;
  if (away.reason === 'running' && until - away.through >= TICK) {
    try {
      const { advanceAway, saveSummary } = await awayEngine(save);
      while (until - away.through >= TICK && Date.now() < deadline - 200) {
        const result = advanceAway(save, until - away.through, { deadline, fight: away.fight });
        if (!result) {
          if (Date.now() < deadline) away.reason = 'unavailable';
          break;
        }
        if (result.elapsedMs < 1 || result.elapsedMs > until - away.through ||
            Buffer.byteLength(JSON.stringify(result.save)) > MAX_SAVE_BYTES - 128) {
          away.reason = 'unavailable';
          break;
        }
        const nextSummary = cleanSummary(saveSummary(result.save));
        save = result.save;
        summary = nextSummary;
        away.through += result.elapsedMs;
        away.fight = result.fight;
        addGains(away, result);
        away.reason = result.reason;
        if (away.reason !== 'running') break;
      }
    } catch {
      // Failed imports or an incompatible save must never strand a character.
      if (!claim) throw new Error('Server play unavailable');
      away.reason = 'unavailable';
    }
  }
  if (away.reason === 'running' && away.end - away.through < TICK && until >= away.end) {
    away.reason = away.end < away.started + MAX_AWAY ? 'interrupted' : 'limit';
  }
  if (claim && away.reason === 'running') away.reason = until - away.through >= TICK ? 'partial' : 'resumed';
  const running = away.reason === 'running';
  if (running && away.through === meta.away.started && until - away.through < TICK) return true;
  if (!running) delete save.awayWork;
  // A new stamp distinguishes the server save from the uploaded snapshot.
  // The lease cursor (server time only) is the sole source of payable time.
  const savedAt = deps.now();
  // Once work finishes, the ordinary rested bonus can begin accruing.
  // Time spent working has already earned active XP and cannot earn both.
  save.savedAt = away.through;
  if (save.savedAt === meta.awayOrigin) save.savedAt++;
  const raw = JSON.stringify(save);
  const size = Buffer.byteLength(raw);
  if (size > MAX_SAVE_BYTES) throw tooLarge();
  const next = { rev: rev + 1, savedAt, size, summary: { ...summary, savedAt: save.savedAt }, awayOrigin: meta.awayOrigin };
  if (meta.tradeSeal) {
    if (meta.tradeSeal !== save.tradeSeal) throw conflict();
    next.tradeSeal = meta.tradeSeal;
  }
  if (claim) next.awayReport = { elapsedMs: away.through - away.started, xp: away.xp, items: away.items,
    skills: away.skills || {}, spent: away.spent || {}, activity: away.activity,
    reason: away.reason, more: !!away.more };
  else next.away = away;
  const result = await store.saveCas(name, rev, JSON.stringify(next), raw);
  if (!result.ok) {
    if (claim && JSON.parse(result.meta)?.away?.session === claim && Date.now() < deadline - 500) {
      return update(deps, name, claim, deadline);
    }
    if (claim) throw conflict();
    return true;
  }
  if (claim) return { ...next, save };
  if (!running) await notifyAway(deps, name, { reason: away.reason });
  return running;
}

async function runDue(deps) {
  const { store } = deps;
  const deadline = Date.now() + 43000;
  const due = await store.zrangeByScore(QUEUE, 1, deps.now(), 16);
  let count = 0;
  for (const name of due) {
    if (Date.now() > deadline - 1000) break;
    if (!USERNAME_RE.test(name)) continue;
    // A slow or interrupted account goes to the back of the queue. Zero
    // retires the entry without growing a key for every play session.
    await store.zadd(QUEUE, deps.now() + 60000, name);
    try {
      const active = await update(deps, name, null, Math.min(deadline, Date.now() + 4000));
      if (!active) {
        await store.zadd(QUEUE, 0, name);
        // Close a race with someone starting a fresh job during retirement.
        const current = JSON.parse(await store.get(keys.meta(name)));
        if (current?.away?.reason === 'running') await store.zadd(QUEUE, deps.now() + TICK, name);
      }
      count++;
    } catch { console.warn('Away checkpoint deferred'); }
  }
  return { count, more: count < due.length || due.length === 16 };
}

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Use POST.', 'method');
    const deps = envDeps();
    ready(deps);
    checkOrigin(req);
    if (/[?&]scheduled=1(&|$)/.test(req.url || '')) {
      const secret = Buffer.from(process.env.AWAY_SCHEDULE_KEY || '');
      const supplied = Buffer.from(bearer(req) || '');
      if (secret.length < 32 || supplied.length !== secret.length || !timingSafeEqual(supplied, secret)) {
        throw new HttpError(403, 'Scheduler access required.', 'forbidden');
      }
      return send(res, 200, await runDue(deps));
    }
    const user = await requireUser(req, deps);
    await limit(deps, 'awayUser', user.username);
    const body = await readJson(req, MAX_SAVE_BYTES + 16384);
    if (body.action === 'push') return send(res, 200, await pushSettings(deps, user, body));
    if (body.action === 'release') return send(res, 200, await release(deps, user, body));
    if (body.action === 'park') return send(res, 200, await park(deps, user, body));
    if (body.action === 'resume' && typeof body.session === 'string' && body.session.length === 36) {
      return send(res, 200, await update(deps, user.username, body.session, Date.now() + 9000));
    }
    throw new HttpError(400, 'Unknown request.', 'bad_request');
  } catch (err) { sendError(res, err); }
}
