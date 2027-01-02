// Region story quests (data in src/data/regionQuests.js): one short quest line
// per region, each run by its own quest giver. A line's state lives in
// game.quests[id] like every other quest ({ state, step, n }: the step it is on
// and the kills counted towards it), so saves carry it with no extra code.
//
// game.js calls in here from a handful of one-line hooks: the givers are placed
// when the world is built (placeRegionGivers), the journal asks regionGuide for
// each line's next step (questGuide, so "Go" and auto quest work as for any
// quest), dialogue options and auto quest send 'rq:...' actions (regionAction),
// kills report to onRegionKill, and finished lines' perks join outsideBonuses
// through regionPerks. The UI asks regionDialogue for a giver's conversation.
import { REGION_LINES, REGION_GIVERS, QUEST_LINES } from '../data/regionQuests.js';
import { setGameTimeout } from '../core/loop-controller.js';
import { getDialogue } from '../data/dialogue.js';
import { getNpc } from '../data/npcs.js';
import { regionQuestPayout } from '../data/questRewards.js';
import { awardQuestPayout } from './questRewards.js';
import { awardConservationQuest } from './culling.js';
import { getItem } from '../data/items.js';
import { NPC } from './npc.js';
import { canInhabit, waterRange } from './habitats.js';
import * as QC from './questchoices.js';   // the Good / Evil choice at a line's climax
import { TEMASEK_QUEST, setTemasekCargo, temasekCargoStep } from './sealCargo.js';
import { RIFT_OUTPOST_ESME, riftLampsActive, riftOutpostAction, riftOutpostDialogue } from './riftoutpost.js';
import { placementStep } from './bakedPlacements.js';
import * as CQ from './classquests.js';   // class jobs run on this engine too

export const LINE_BY_ID = Object.fromEntries(QUEST_LINES.map((l) => [l.id, l]));
export const isRegionQuest = (id) => !!LINE_BY_ID[id] || CQ.isClassJob(id);
const LINE_BY_GIVER = Object.fromEntries(QUEST_LINES.map((l) => [l.giver, l]));
// A class job (classquests.js) is a line too, but its state is the one running
// job in game.classJobs rather than an entry of game.quests.
const lineOf = (id) => LINE_BY_ID[id] || CQ.classJobLine(id);
const questOf = (game, l) => (l.classJob ? CQ.classJobState(game, l.id) : game.quests[l.id]);

// A line's named foe is one of its kind made into a small boss: this much more
// life, harder hits and a bigger body. It never turns champion and never respawns.
export const FOE_HP_MULT = 6;
const FOE_HIT_MULT = 1.25, FOE_SCALE = 1.3;

/** Fresh quest state for every line (spread into game.quests). */
export function regionQuestState() {
  return Object.fromEntries(QUEST_LINES.map((l) => [l.id, { state: 'notStarted', step: 0, n: 0 }]));
}

export { REGION_AUTO_ACTIONS } from './questOrder.js';

// ---------------- Placing the givers ----------------
/** Stand each giver on the free tile nearest its spot, inside its region. */
export function placeRegionGivers(game) {
  const w = game.world;
  // A prepared island already knows each giver's spot, or who stands there
  // already: [roster index] (bakedPlacements.js).
  const step = placementStep(w, 'regionGivers');
  let taken;
  game._rqGivers = {};
  for (const [id, g] of Object.entries(REGION_GIVERS)) {
    const found = step.pick(() => findGiverSpot(id, g));
    if (Array.isArray(found)) { game._rqGivers[id] = game.npcs[found[0]]; continue; }
    if (!found) continue;
    const spot = found;
    // Givers stand still, so their idle timers needn't be random: leaving the
    // random stream untouched keeps every other spawn rolling as it did before.
    const roll = Math.random;
    Math.random = () => 0.5;
    try { game._rqGivers[id] = game.spawnNpc(id, spot.x, spot.y, { wander: 0 }); } finally { Math.random = roll; }
  }

  function findGiverSpot(id, g) {
    const placed = game.npcs.findIndex((n) => n.npcId === id);
    if (placed >= 0) return [placed];
    taken ||= new Set(game.npcs.map((n) => n.x * 4096 + n.y));
    const region = LINE_BY_GIVER[id]?.region;
    const authored = { x: g.at[0], y: g.at[1] };
    const center = w.authoredTile?.(authored) ?? authored;
    let spot = null;
    for (let r = 0; r <= 10 && !spot; r++) {
      for (let dy = -r; dy <= r && !spot; dy++) for (let dx = -r; dx <= r && !spot; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = center.x + dx, y = center.y + dy;
        if (!w.inBounds(x, y) || w.isBlocked(x, y) || w.objectAt(x, y) || taken.has(x * 4096 + y)) continue;
        if (region && w.zoneAt(x, y)?.name !== region) continue;
        spot = { x, y };
      }
    }
    if (spot) taken.add(spot.x * 4096 + spot.y);
    return spot;
  }
}

const giverNpc = (game, id) => game._rqGivers?.[id] || game.npcs.find((n) => n.npcId === id) || null;
const currentStep = (game, line, quest) => (line.id === TEMASEK_QUEST ? temasekCargoStep(game) : null) || line.steps[quest.step];

/** After a new game or a load: put back the gathering spots of finished lines,
 *  and the foe of any line that was waiting on one. */
export function syncRegionQuests(game) {
  for (const l of REGION_LINES) {
    const q = game.quests[l.id];
    if (q?.state === 'done' && l.unlock.type === 'spot') addSpots(game, l);
    const st = q?.state === 'active' && l.steps[q.step];
    if (st?.kind === 'foe') ensureFoe(game, l, st);
  }
  // A class job's foe waits too (once the job data has loaded).
  CQ.classJobsReady.then(() => {
    for (const l of CQ.activeClassJobLines(game)) {
      const st = l.steps[questOf(game, l).step];
      if (st?.kind === 'foe') ensureFoe(game, l, st);
    }
  });
}

// Gathering spots beside the giver: free tiles with nothing blocked or built
// around them, so a new rock or tree never walls off a path.
function addSpots(game, l) {
  const done = (game._rqSpots ||= new Set());
  if (done.has(l.id)) return;
  const giver = giverNpc(game, l.giver);
  if (!giver) return;
  done.add(l.id);
  const w = game.world, p = game.player;
  const cx = giver.spawnX ?? giver.x, cy = giver.spawnY ?? giver.y;
  const clear = (x, y) => w.inBounds(x, y) && !w.isBlocked(x, y) && !w.objectAt(x, y);
  const objs = [...l.unlock.objs];
  for (let r = 2; r <= 12 && objs.length; r++) {
    for (let dy = -r; dy <= r && objs.length; dy++) for (let dx = -r; dx <= r && objs.length; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = cx + dx, y = cy + dy;
      if (w.zoneAt(x, y)?.name !== l.region || (p && p.x === x && p.y === y)) continue;
      let ok = true;
      for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) ok = clear(x + i, y + j);
      if (ok) w.addObject(objs.shift(), x, y);
    }
  }
}

// ---------------- The named foe ----------------
// Stay on the same piece of land as the local pack. At a narrow jetty the
// first open tile east of a reef shark can already be too far inland.
function foeTile(game, id, region, at) {
  const w = game.world, island = w._walkComponent(at), aquatic = waterRange(id);
  let fallback;
  for (let r = 1; r <= (aquatic ? 12 : 5); r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = at.x + dx, y = at.y + dy;
      if (w.isBlocked(x, y) || w.objectAt(x, y) || w.zoneAt(x, y)?.name !== region) continue;
      const fits = canInhabit(w, id, x, y);
      if (!fits && (aquatic || fallback)) continue;
      if (w._walkComponent({ x, y }) !== island || game.npcAt(x, y) || (x === game.player.x && y === game.player.y)) continue;
      if (fits) return { x, y };
      fallback = { x, y };
    }
  }
  return fallback || game._nearestFree(at.x, at.y) || at;
}

/** The line's foe, spawned beside the nearest of its kind in the region if it isn't about. */
function ensureFoe(game, l, st) {
  const foes = (game._rqFoes ||= {});
  const f = foes[l.id];
  if (f && f.alive && game.npcs.includes(f)) return f;
  const giver = giverNpc(game, l.giver);
  const gx = giver ? giver.x : game.player.x, gy = giver ? giver.y : game.player.y;
  let base = null, bd = Infinity;
  for (const n of game.npcs) {
    if (n.npcId !== st.npc || n.rqFoe || n.loreGuard || n.temporary || game.world.zoneAt(n.spawnX, n.spawnY)?.name !== (st.where || l.region)) continue;
    const d = (n.spawnX - gx) ** 2 + (n.spawnY - gy) ** 2;
    if (d < bd) { bd = d; base = n; }
  }
  const at = base ? { x: base.spawnX, y: base.spawnY } : { x: gx + 2, y: gy };
  const tile = foeTile(game, st.npc, st.where || l.region, at);
  const n = new NPC(st.npc, tile.x, tile.y, 3, {});   // (spawn options keep it from rolling champion)
  if (base?._homeProfile) n.setHomeProfile(base._homeProfile);
  const d = n.def;
  n.def = { ...d, name: st.name, maxHp: Math.round((d.maxHp || 1) * FOE_HP_MULT), maxHit: Math.max(2, Math.round((d.maxHit || 1) * FOE_HIT_MULT)),
    scale: (d.scale || 1) * FOE_SCALE, respawn: 1e9 };
  n.maxHp = n.hp = n.def.maxHp;
  n.rqFoe = l.id;
  game.npcs.push(n);
  foes[l.id] = n;
  return n;
}

// ---------------- Guide ("Go" and auto quest) ----------------
/** What a line needs next, in questGuide's shape. */
export function regionGuide(game, id, { preview = false } = {}) {
  if (CQ.isClassJob(id)) return CQ.classJobGuide(game, id, stepGuide);
  const l = LINE_BY_ID[id], q = game.quests[id];
  if (!l || !q) return { text: '', kind: 'none' };
  const local = l.townErrand ? { zone: l.region } : {};
  const talk = (npcId, text) => ({ kind: 'npc', npcId, ...local, text });
  if (q.state === 'done') return { text: 'Complete', kind: 'none' };
  if (q.state !== 'active') {
    if (game.fightLevel() < l.level) return { text: `Reach fight level ${l.level} to start`, kind: 'none' };
    return talk(l.giver, `Start it with ${getNpc(l.giver).name}`);
  }
  return stepGuide(game, l, q, preview);
}

/** The guide for the step an active line is on (a class job's too). */
function stepGuide(game, l, q, preview = false) {
  const local = l.townErrand ? { zone: l.region } : {};
  const talk = (npcId, text) => ({ kind: 'npc', npcId, ...local, text,
    ...(q.step === l.steps.length - 1 ? { handIn: true } : {}) });
  const st = currentStep(game, l, q);
  if (!st) return talk(l.giver, `Talk to ${getNpc(l.giver).name}`);
  const inv = (item) => game.inventory.count(item);
  switch (st.kind) {
    case 'kill': return { kind: 'hunt', ...(st.family ? { family: st.family } : { target: st.npc }), text: `${st.text} (${Math.min(q.n || 0, st.qty)}/${st.qty})` };
    case 'foe':
      // A reader can browse the local story without placing its named foe.
      return { kind: 'hunt', target: st.npc, npc: preview ? null : ensureFoe(game, l, st), text: st.text };
    case 'talk': return talk(st.to || l.giver, st.text);
    case 'object': return { kind: 'obj', objId: st.objId, zone: st.zone, needsBagSpace: false, text: st.text };
    case 'give': {
      const have = inv(st.item), left = st.qty - have;
      const recipient = st.to || l.giver;
      const from = st.zone ? { zone: st.zone } : local;   // a class job's pick-up point
      if (l.townErrand && (left <= 0 || alternativeReady(game, st.alternative))) return talk(recipient, `Hand in to ${getNpc(recipient).name}`);
      if (left <= 0) return talk(recipient, `${st.text} (${st.qty}/${st.qty})`);
      for (const v of st.via) {
        if (v.fish) {
          const needed = v.fish === st.item ? st.qty : left;
          if (inv(v.fish) < needed) return { ...game._fishQuest(v.obj, v.fish, needed, st.text), ...from };
        }
        if (v.need) {
          const needed = v.qty ?? left;
          if (inv(v.need) < needed) return { kind: 'obj', objId: v.obj, ...from,
            text: `${st.text}: get ${getItem(v.need).name.toLowerCase()} (${inv(v.need)}/${needed})` };
          continue;
        }
        if (v.shop) return { kind: 'npc', npcId: v.shop, ...from, buy: { item: st.item, qty: st.qty }, text: `${st.text} (${have}/${st.qty})` };
        return { kind: 'obj', objId: v.obj, ...from, ...(v.make ? { make: st.item, makeNeeded: left } : {}), text: `${st.text} (${have}/${st.qty})` };
      }
      return talk(st.to || l.giver, st.text);
    }
  }
  return talk(l.giver, st.text);
}

const alternativeReady = (game, alt) => !!alt &&
  game.skills.level(alt.skill) >= alt.level && game.inventory.count(alt.item) >= alt.qty;

// ---------------- Progress ----------------
function startLine(game, l) {
  const q = game.quests[l.id];
  if (q.state !== 'notStarted') return false;
  if (game.fightLevel() < l.level) { game.msg(`${getNpc(l.giver).name}: Come back when you're a little stronger (fight level ${l.level}).`, 'system'); return false; }
  Object.assign(q, { state: 'active', step: 0, n: 0 });
  game.msg(`Quest started — ${l.name}: ${l.steps[0].text}.`, 'level');
  game.banner?.(`<span class="big">Quest started!</span>${l.name}`);
  game.bus.emit('sfx', 'interact:quest');
  return true;
}

function advance(game, l) {
  const q = questOf(game, l);
  q.step++;
  q.n = 0;
  const st = l.steps[q.step];
  if (!st) { if (l.classJob) CQ.completeClassJob(game, l); else completeLine(game, l); return; }
  game.msg(`${l.name}: ${st.text}.`, 'system');
  if (st.kind === 'foe') ensureFoe(game, l, st);
}

/** Do the talk or hand-in the line is waiting on. True if it moved on. */
function stepAtNpc(game, l, useAlternative = false) {
  game._rqSaid = '';
  const q = questOf(game, l);
  const st = q?.state === 'active' && currentStep(game, l, q);
  if (!st || (st.kind !== 'talk' && st.kind !== 'give')) return false;
  const alt = st.alternative;
  if (useAlternative && (st.kind !== 'give' || !alternativeReady(game, alt))) return false;
  const handIn = useAlternative ? alt : st;
  if (st.kind === 'give') {
    if (game.inventory.count(handIn.item) < handIn.qty) {
      game._rqSaid = `I still need ${handIn.qty} ${getItem(handIn.item).name.toLowerCase()}.`;
      game.msg(`${getNpc(st.to || l.giver).name}: ${game._rqSaid}`, 'system');
      return false;
    }
    game.inventory.remove(handIn.item, handIn.qty);
  }
  game._rqSaid = handIn.say || '';
  if (handIn.say) game.msg(`${getNpc(st.to || l.giver).name}: ${handIn.say}`, 'system');
  if (st.sealCargoNext) setTemasekCargo(game, st.sealCargoNext);
  else advance(game, l);
  game.bus.emit('sfx', 'interact:quest');
  return true;
}

function completeLine(game, l) {
  const q = game.quests[l.id];
  q.state = 'done';
  const reward = awardQuestPayout(game, regionQuestPayout(l));
  awardConservationQuest(game, l.id);
  if (l.unlock.type === 'spot') addSpots(game, l);
  const unlockText = l.unlock.text ? ` Unlocked: ${l.unlock.text}.` : '';
  game.msg(`Quest complete — ${l.name}! ${reward}.${unlockText}`, 'level');
  game.banner?.(`<span class="big">Quest complete!</span>${l.name}`);
  if (game.player) game.spawnSparkle?.(game.player, '#ffd36b', 16);
  game.bus.emit('equipment');   // a perk shows in the gear totals
  game.checkAchievements?.();
  QC.offerChoice(game, l.id);   // its Good / Evil choice (if it has one) now waits with the giver
}

/** A monster died to you: count it for any line hunting its kind, or its foe. */
export function onRegionKill(game, npc) {
  let changed = false;
  if (npc.rqFoe) {
    npc.temporary = true;          // gone for good (removed next tick), not respawned
    game.hasTemps = true;
    const l = lineOf(npc.rqFoe), q = l && questOf(game, l);
    if (q?.state === 'active' && l.steps[q.step]?.kind === 'foe') {
      game.msg(`You have defeated ${npc.def.name}!`, 'level');
      advance(game, l);
      changed = true;
    }
  }
  for (const l of [...REGION_LINES, ...CQ.activeClassJobLines(game)]) {
    const q = questOf(game, l);
    if (q?.state !== 'active') continue;
    const st = l.steps[q.step];
    if (st?.kind !== 'kill' || !CQ.killCounts(st, npc)) continue;
    q.n = (q.n || 0) + 1;
    changed = true;
    if (q.n >= st.qty) advance(game, l);
    else game.msg(`${l.name}: ${q.n}/${st.qty} ${npc.def.name.toLowerCase()} defeated.`, 'system');
  }
  if (changed) game.bus.emit('quest');
}

// ---------------- Unlocks ----------------
/** Finished lines' permanent bonuses, merged; the same object until one finishes.
 *  (Asked whenever your gear's totals are, so only the perk lines are looked at.) */
const PERK_LINES = REGION_LINES.map((l, i) => [l, i]).filter(([l]) => l.unlock.type === 'perk');
export function regionPerks(game) {
  let mask = 0;
  for (const [l, i] of PERK_LINES) if (game.quests?.[l.id]?.state === 'done') mask += 2 ** i;
  const c = game._rqPerks;
  if (c && c.mask === mask) return c.totals;
  const totals = {};
  REGION_LINES.forEach((l, i) => {
    if (!(Math.floor(mask / 2 ** i) % 2)) return;
    for (const [k, v] of Object.entries(l.unlock.bonus)) totals[k] = (totals[k] || 0) + v;
  });
  game._rqPerks = { mask, totals };
  return totals;
}

// Move the player beside a giver (teleports and ferries).
function hopTo(game, giverId, what) {
  const g = giverNpc(game, giverId);
  const p = game.player;
  if (!g || !p.alive) return false;
  if (game.npcs.some((n) => n.alive && n.target === p)) { game.msg(`You can't ${what} while something is attacking you.`, 'system'); return false; }
  const tile = game._nearestFree(g.x + 1, g.y);
  if (!tile) return false;
  p.stopNow(); p.clearAction();
  p.x = p.tx = tile.x; p.y = p.ty = tile.y; p.progress = 0; p.moving = false; p.path = [];
  game.bus.emit('sfx', what === 'teleport' ? 'travel:teleport' : 'travel:ferry');
  game.updateRegion?.();
  game.ui?.closeModal?.();
  game._travelArrived();
  game.spawnSparkle?.(p, '#ffd36b', 14);
  return true;
}

/** A finished line whose reward is a journal teleport. */
export const canRegionTeleport = (game, id) => LINE_BY_ID[id]?.unlock.type === 'teleport' && game.quests[id]?.state === 'done';

export function regionTeleport(game, id) {
  if (!canRegionTeleport(game, id)) return false;
  const l = LINE_BY_ID[id];
  const ok = hopTo(game, l.giver, 'teleport');
  if (ok) game.msg(`You teleport to ${getNpc(l.giver).name} in ${l.region}.`, 'system');
  return ok;
}

/** The dialogue options' and auto quest's actions: 'rq:<verb>:<line id>'. */
export function regionAction(game, action) {
  const [, verb, id] = action.split(':');
  if (verb === 'rift') return riftOutpostAction(game, id);
  if (verb === 'cqstart') return CQ.startClassJob(game, id);
  if (verb === 'cqquit') return CQ.abandonClassJob(game);
  const l = lineOf(id);
  if (!l) return false;
  if (l.classJob && verb !== 'talk' && verb !== 'alternative') return false;
  const q = questOf(game, l);
  switch (verb) {
    case 'start': return startLine(game, l);
    case 'talk': return stepAtNpc(game, l);
    case 'alternative': return stepAtNpc(game, l, true);
    case 'auto': {
      if (q.state === 'notStarted') return startLine(game, l);
      const st = l.steps[q.step];
      const useAlternative = l.townErrand && st?.kind === 'give' && game.inventory.count(st.item) < st.qty
        && alternativeReady(game, st.alternative);
      return stepAtNpc(game, l, useAlternative);
    }
    case 'tp': return regionTeleport(game, id);
    case 'shop':
      if (q.state !== 'done' || l.unlock.type !== 'shop') return false;
      // After the dialogue box has closed (the option closes it as it runs).
      setGameTimeout(() => {
        if (!game.ui?.openShop) return;
        game.ui.openShop(l.unlock.shop);
        game.bus.emit('sfx', 'interact:shop');
      }, 0);
      return true;
    case 'ferry': {
      if (q.state !== 'done' || l.unlock.type !== 'ferry') return false;
      const ok = hopTo(game, l.unlock.to, 'travel');
      if (ok) game.msg(`${getNpc(l.giver).name} takes you to ${LINE_BY_GIVER[l.unlock.to]?.region || 'your stop'}.`, 'system');
      return ok;
    }
  }
  return false;
}

// ---------------- Dialogue ----------------
/** A giver's conversation for the dialogue box: nodes are worked out each time
 *  they're shown, so they follow the quest as it moves on. */
export function regionDialogue(game, npc, questId = null) {
  const id = npc.npcId, speaker = npc.name;
  const l = LINE_BY_GIVER[id];
  const requested = questId && lineOf(questId);
  const all = [...CQ.activeClassJobLines(game), ...QUEST_LINES];
  const lines = requested ? [requested, ...all.filter(line => line !== requested)] : all;
  const local = getDialogue(l?.localDialogue || npc.def.localDialogue);
  const localOptions = local?.start.options.filter((option) => option.next !== 'end') || [];
  const node = (text, options = [], questConversation = !!l) => ({
    speaker, text, questConversation, options: [...options, ...localOptions, { label: 'Goodbye.', next: 'end' }],
  });
  // Identify the story that owns a line. Someone else's hand-in, a
  // conversation about a class job or a chapter can share this NPC.
  const story = n => l?.accepted ? { ...n, storyRegion: l.region } : n;
  const build = () => {
    // Try the selected quest first, if its current step still needs this person.
    for (const l of lines) {
      const q = questOf(game, l);
      if (l === requested && l.giver === id && q?.state === 'notStarted') break;
      const st = q?.state === 'active' && currentStep(game, l, q);
      if (!st || (st.kind !== 'talk' && st.kind !== 'give') || (st.to || l.giver) !== id) continue;
      const reply = (...args) => {
        const next = node(...args);
        return l === LINE_BY_GIVER[id] ? story(next) : next;
      };
      if (st.kind === 'talk') {
        const opening = st.opening || (l.giver === id ? 'Well? How did it go?' : (LINE_BY_GIVER[id]?.intro || local?.start.text || 'Yes?'));
        return reply(opening, [{ label: st.reply, action: `rq:talk:${l.id}`, next: 'said' }], true);
      }
      const what = getItem(st.item).name.toLowerCase();
      const options = [];
      if (game.inventory.count(st.item) >= st.qty) options.push({ label: st.label || `Here are ${st.qty} ${what}.`, action: `rq:talk:${l.id}`, next: 'said' });
      const alt = st.alternative;
      const alternative = alt ? ` I can also use ${alt.qty} ${getItem(alt.item).name.toLowerCase()}.` : '';
      if (alternativeReady(game, alt)) options.push({ label: `Offer ${alt.qty} ${getItem(alt.item).name.toLowerCase()} instead.`, action: `rq:alternative:${l.id}`, next: 'said' });
      return options.length ? reply(`${st.opening || 'Did you bring them?'}${alternative}`, options, true)
        : reply(`I still need ${st.qty} ${what}.${alternative} ${regionGuide(game, l.id).text}.`, [], true);
    }
    if (!l) return local?.start || node('Hello there.');
    const q = game.quests[l.id];
    // A finished line's choice comes first, straight after the hand-in.
    if (q.state === 'done' && QC.choicePending(game, l.id)) return QC.choiceTree(game, l.id).start;
    if (q.state === 'done') {
      const opts = [];
      if (id === RIFT_OUTPOST_ESME) opts.push({ label: 'Rest, resupply or tend the ward', next: 'riftOutpost' });
      if (l.unlock.type === 'shop') opts.push({ label: 'Let me see what you sell.', action: `rq:shop:${l.id}`, next: 'end' });
      if (l.unlock.type === 'ferry') opts.push({ label: `${l.unlock.label}.`, action: `rq:ferry:${l.id}`, next: 'end' });
      return story(node(QC.choiceAfter(game, l.id) || l.thanks, opts));   // once chosen, they remember which way you went
    }
    if (q.state === 'active') {
      const next = regionGuide(game, l.id, { preview: true });
      const checkIn = q.step === 0 && l.accepted ? l.accepted : 'How is it going?';
      const reminder = node(`${checkIn} Next: ${next.text}.`);
      // Keep the text-only reminder for the log. The illustrated conversation
      // presents the current objective separately, with a deliberate departure.
      return l.accepted ? story({ ...reminder, checkIn }) : reminder;
    }
    if (game.fightLevel() < l.level) return story(node(`${l.intro} Come back at fight level ${l.level}.`));
    return story(node(l.intro, [{ label: 'Need a hand with anything?', next: 'offer' }]));
  };
  // Class jobs this person hands out add a line to the greeting (classquests.js).
  const jobs = CQ.classJobDialogue(game, id, speaker);
  const withJobs = (n) => {
    if (!jobs.option || QC.choicePending(game, l?.id)) return n;   // a Good / Evil choice comes first
    const at = n.options.findIndex((o) => o.next === 'end');
    const options = [...n.options];
    options.splice(at < 0 ? options.length : at, 0, jobs.option);
    return { ...n, options };
  };
  const tree = {
    ...local,
    ...jobs.nodes,
    // A Paragon or a Villain hears about it first (questChoices.js TIER_LINES).
    get start() {
      const n = withJobs(build()), t = QC.tierLine(game, id);
      if (!t || n.decision) return n;
      return { ...n, text: `${t} ${n.text}`, ...(n.checkIn ? { checkIn: `${t} ${n.checkIn}` } : {}) };
    },
    get offer() {
      return story({ speaker, text: l?.offer || '', options: [{ label: "I'll help.", action: `rq:start:${l?.id}`, next: l?.accepted ? 'accepted' : 'start' }, { label: 'Maybe later.', next: 'end' }] });
    },
    get accepted() {
      const q = game.quests[l?.id];
      if (!l?.accepted || q?.state !== 'active' || q.step !== 0) return tree.start;
      return withJobs(story(node(l.accepted)));
    },
    get said() {
      const text = game._rqSaid;
      return { speaker, text: text || 'Let’s check what comes next.', postedToLog: !!text, options: [{ label: 'Okay.', next: 'start' }] };
    },
    get riftOutpost() { return id === RIFT_OUTPOST_ESME && riftLampsActive(game.quests) ? riftOutpostDialogue(game, speaker) : null; },
  };
  // The choice's outcome and reply nodes.
  for (const k of QC.CHOICE_NODES) Object.defineProperty(tree, k, { get: () => QC.choiceTree(game, LINE_BY_GIVER[id]?.id)?.[k] });
  return tree;
}
