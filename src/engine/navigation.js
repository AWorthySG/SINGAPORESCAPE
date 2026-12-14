// The client remains authoritative for travel and battle. This worker can
// prepare a route, never move a character, grant a reward or charge a fare.
import { workerUrl } from '../core/workerUrl.js';
import { WorkerRecovery } from '../core/workerRecovery.js';

export const routeStats = { status: typeof Worker === 'function' ? 'idle' : 'fallback', previews: 0, probes: 0 };
const recovery = new WorkerRecovery(routeStats);
let worker, snapshot, idleTimer, serial = 0;
const pending = new Map();

function shutDown(failed = false, error) {
  clearTimeout(idleTimer);
  worker?.terminate();
  worker = snapshot = null;
  recovery.stopped(failed, error);
  const requests = [...pending.values()];
  pending.clear();
  for (const request of requests) request.cancel();
  for (const request of requests) request.done(null);
}

function ensureWorker() {
  if (!recovery.available()) return false;
  if (worker) return true;
  try {
    const thread = new Worker(workerUrl('routes'), { type: 'module', name: 'Island routes' });
    worker = thread;
    recovery.started();
    thread.onerror = thread.onmessageerror = () => {
      if (worker === thread) shutDown(true);
    };
    thread.onmessage = ({ data }) => {
      if (worker !== thread) return;
      const request = pending.get(data?.id);
      if (!request) return;
      if (!Array.isArray(data.result)) return shutDown(true);
      recovery.succeeded();
      request.cancel();
      pending.delete(data.id);
      if (!pending.size) idleTimer = setTimeout(shutDown, 30000);
      request.done(data.result);
    };
    return true;
  } catch (error) { shutDown(true, error); return false; }
}

// The game can move a blocking object or uncover a tidal footpath. Copy
// the grids only when these change. Transferring them would detach the
// originals and break movement on the main thread.
function send(world, cfg, data, done) {
  const walls = cfg.grid;
  if (!walls || walls.length !== cfg.width * cfg.height || !ensureWorker()) return done(null);
  const edges = cfg.edges, tide = world.tidalRoute?.open;
  const id = ++serial;
  if (!snapshot || snapshot.world !== world || snapshot.rev !== world._objRev || snapshot.tide !== tide ||
      snapshot.walls !== walls || snapshot.edges !== edges || snapshot.zones !== world.zones ||
      snapshot.count !== world.zones.length) {
    snapshot = { world, rev: world._objRev, tide, walls, edges, zones: world.zones, count: world.zones.length };
    data.grid = { width: cfg.width, height: cfg.height, grid: walls, edges,
      zones: world.zones.map(z => ({ x0: z.x0, y0: z.y0, x1: z.x1, y1: z.y1, allowed: !z.wilderness && !z.instance })) };
  }
  clearTimeout(idleTimer);
  pending.set(id, { done, cancel: recovery.watch(5000, () => shutDown(true)) });
  try { worker.postMessage({ id, ...data }); }
  catch { shutDown(true); }
}

export function requestTravel(game, data, done) {
  // Custom safety callbacks cannot be cloned. Leave constrained trips on
  // their normal path, as well as saves running headlessly on the server.
  if (game._autoTrip || game._routeCfg || typeof Worker === 'undefined') return done(null);
  send(game.world, game.pathCfg(), data, result => {
    if (result) routeStats.previews++;
    done(result);
  });
}

// Auto battle tries one uncached candidate per frame. Prepare the deferred
// candidates together between frames, then consume in exactly the original
// order and budget. A slow worker never holds up the next decision.
export function prepareProbe(game, cache, npc, opts) {
  if (game.backgroundProgress || !cache.grid || typeof queueMicrotask === 'undefined' ||
      pending.size || !game.autoBattle || !recovery.available()) return;
  const deferred = cache.deferred ||= new Map();
  if (deferred.has(npc) || cache.prepared?.has(npc) || deferred.size >= 4) return;
  deferred.set(npc, { x: npc.x, y: npc.y });
  if (deferred.size !== 1) return;
  queueMicrotask(() => {
    const entries = [...deferred];
    deferred.clear();
    if (!game._autoPickRetry || game._autoRoutes !== cache || !game.autoBattle || game.backgroundProgress ||
        cache.walls !== cache.world._objRev || cache.tide !== cache.world.tidalRoute?.open ||
        cache.grid !== cache.cfg.grid || cache.edges !== cache.cfg.edges || pending.size) return;
    const from = { x: cache.x, y: cache.y };
    send(cache.world, cache.cfg, { from, opts, batch: entries.map(e => e[1]) }, paths => {
      if (!paths || game._autoRoutes !== cache) return;
      for (let i = 0; i < entries.length; i++) {
        const [target, tile] = entries[i];
        if (!cache.routes.has(target) && target.alive && target.x === tile.x && target.y === tile.y) {
          (cache.prepared ||= new WeakMap()).set(target, { ...tile, path: paths[i] });
        }
      }
    });
  });
}

export function preparedProbe(cache, npc) {
  const result = cache.prepared?.get(npc);
  if (!result) return null;
  cache.prepared.delete(npc);
  if (result.x !== npc.x || result.y !== npc.y) return null;
  routeStats.probes++;
  return result.path;
}
