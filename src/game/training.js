// Plans only choose existing actions. Locations, input costs, XP and travel
// all come from this world's catalogue and the normal action resolvers.
import { ITEMS } from '../data/items.js';
import { OBJECTS } from '../data/objects.js';
import { SHOPS } from '../data/shops.js';
import { TACKLE, selectCatches } from '../data/fishingWaters.js';
import { SURFACE_TICKS } from '../data/diving.js';
import { diveBreath } from './diving.js';
import { SMELT, SMITH } from '../data/smithing.js';
import { COOKING, DISHES } from '../data/cooking.js';
import { CRAFT } from '../data/crafting.js';
import { CON_STATIONS, conRecipes } from '../data/construction.js';
import { TRADE_RECIPES } from '../data/islandTrades.js';
import { AUTO_KINDS, jobKey, tradeRecipes } from './autoprocess.js';
import { gatherAccess } from './gatheraccess.js';
import { GEM_TABLE } from './skilling.js';
import { staysInPack } from './bankkeep.js';
import { QUALITY } from './loot.js';
import { gatheringTravel, safeRouteCfg, specialNode } from './whatnext.js';
import { planTravel } from './travel.js';

const STATIONS = { smelt: 'furnace', smith: 'anvil', craft: 'craft', cook: 'range', fletching: 'fletch',
  herblore: 'herblore', tinkering: 'tinker', enchanting: 'enchant', archaeology: 'restore', wau: 'waubench',
  hawkering: 'hawkstall' };
const GATHER = new Set(['tree', 'rock', 'hunt', 'fishing', 'dive', 'dig', 'forage', 'garden', 'reclaim', 'stall']);
const known = (table, key) => typeof key === 'string' && Object.hasOwn(table, key);
const amount = (n, max = 100000) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const itemName = id => ITEMS[id]?.name || id;
let book;

// Build on opening the planner or loading an existing plan, never per tick.
export function trainingBook() {
  if (book) return book;
  book = new Map();
  function add(kind, job, recipe, skill) {
    const id = kind + '/' + jobKey(job);
    const inputs = job.rawId ? [[job.rawId, 1]] : kind === 'smith' ? [[recipe.bar, recipe.barCount]] :
      recipe.inputs.map(i => Array.isArray(i) ? i : [i.id, i.qty]);
    if (!known(ITEMS, recipe.result) || recipe.upgrade || recipe.choice || !inputs.length ||
        inputs.some(([item, n]) => !known(ITEMS, item) || !amount(n) || !n || ITEMS[item].equip)) return;
    if (!book.has(id)) book.set(id, { id, job, kind, skill, inputs, result: recipe.result,
      level: recipe.level, tool: kind === 'smith' ? 'hammer' : recipe.tool, station: STATIONS[kind] || kind });
  }
  for (const [rawId, recipe] of Object.entries(COOKING)) add('cook', { type: 'cook', rawId }, recipe, 'cooking');
  for (const [type, recipes, skill] of [['smelt', SMELT, 'smithing'], ['smith', SMITH, 'smithing'],
    ['craft', CRAFT, 'crafting'], ['cookdish', DISHES, 'cooking']]) {
    for (const recipe of recipes) add(type === 'cookdish' ? 'cook' : type, { type, recipe }, recipe, skill);
  }
  for (const kind of AUTO_KINDS) {
    if (['cook', 'smelt', 'smith', 'craft', 'homebench'].includes(kind)) continue;
    const skill = CON_STATIONS.includes(kind) ? 'construction' : kind;
    for (const recipe of skill === 'construction' ? conRecipes(kind) : tradeRecipes(kind)) {
      add(kind, { type: 'recipe', recipe, skill }, recipe, skill);
    }
  }
  return book;
}

export const gatherable = id => known(OBJECTS, id) && GATHER.has(OBJECTS[id].type);
export const planLabel = step => step.kind === 'bank' ? 'Deposit plan items' : step.kind === 'town' ? 'Return to town'
  : step.kind === 'gather' ? OBJECTS[step.id].name : itemName(trainingBook().get(step.id).result);

export function readSafety(raw) {
  if (!raw || !amount(raw.hp, 99) || !amount(raw.food, 9999)) return;
  return { hp: raw.hp, food: raw.food, retreat: raw.retreat === true };
}

// Never trust a supplied job definition or an out-of-range spend allowance.
export function readTraining(raw, resume = false) {
  if (!raw || !Array.isArray(raw.steps) || !raw.steps.length || raw.steps.length > 16 ||
      !amount(raw.index, raw.steps.length) || !amount(raw.budget, 10000000) || !amount(raw.spent, raw.budget) ||
      !amount(raw.bankEvery) || !amount(raw.sinceBank, 1e9) || !Array.isArray(raw.rigs) ||
      raw.rigs.length > Object.keys(TACKLE).length || raw.rigs.some(id => !known(TACKLE, id))) return;
  const steps = [];
  for (const s of raw.steps) {
    if (!s || !amount(s.qty) || !s.qty || !amount(s.done, s.qty)) return;
    if (s.kind === 'make' ? !trainingBook().has(s.id) : s.kind === 'gather' ? !gatherable(s.id)
      : s.kind !== 'bank' && s.kind !== 'town') return;
    steps.push({ kind: s.kind, id: s.kind === 'bank' || s.kind === 'town' ? '' : s.id, qty: s.qty, done: s.done });
  }
  const loot = {};
  for (const [id, n] of Object.entries(raw.loot || {})) if (known(ITEMS, id) && amount(n, 1e10)) loot[id] = n;
  const gear = {};
  for (const [id, entries] of Object.entries(raw.gear || {})) {
    if (!known(ITEMS, id) || !ITEMS[id].equip) continue;
    for (const [q, n] of Object.entries(entries || {})) {
      if ((q === '-' || known(QUALITY, q)) && amount(n, 1e10)) (gear[id] ||= {})[q] = n;
    }
  }
  const active = raw.active === true && resume && raw.index < steps.length;
  return { steps, index: raw.index, rigs: [...new Set(raw.rigs)], loot, gear, active,
    budget: raw.budget, spent: raw.spent, bankEvery: raw.bankEvery, sinceBank: raw.sinceBank,
    bankInputs: raw.bankInputs === true, autoBank: raw.autoBank === true, previousAuto: raw.previousAuto === true,
    status: !active && raw.active ? 'Paused · resume when ready' : String(raw.status || 'Ready').slice(0, 140),
    cast: Number.isFinite(raw.cast) && raw.cast >= 0 && raw.cast < 1 ? raw.cast : 0,
    air: amount(raw.air) ? raw.air : undefined, surface: amount(raw.surface, SURFACE_TICKS) ? raw.surface : 0 };
}

export function trainingSnapshot(g) {
  const p = readTraining(g.trainingPlan, true), a = g.player.action;
  if (!p?.active || !a || a !== g._planAction) return p;
  if (a.type === 'dive') { p.air = a.breath; p.surface = a.surface; }
  if (a.type === 'fish') p.cast = a.castProgress || 0;
  return p;
}

export function startTraining(g, raw) {
  if (!g.player.alive || !g.jobClass || g.waves.active || g.story.scene || g.teleports.cast || g._inCombat() ||
      g.worldEvents?.ownsTravel?.() || g.trainingRetreat || g.trainingPlan?.active) return false;
  const p = readTraining(raw);
  if (!p || p.index >= p.steps.length) return false;
  if (g.autoQuest) g.toggleAutoQuest(false, 'training plan');
  if (g.autoBattle) g.toggleAutoBattle(false);
  p.previousAuto = g.autoGather;
  if (g.autoGather) g.toggleAutoGather(false);
  g._autoLife = null;
  g.player.stopNow();
  g.player.clearAction();
  g.trainingPlan = p;
  g._planStop = g._planWait = g._planAction = g._planPath = null;
  p.active = true;
  p.status = 'Starting';
  g.saveSoon = true;
  g.msg('Training plan started.', 'system');
  return true;
}

function clearRoute(g) {
  g.player.stopNow();
  g.player.clearAction();
  g.activeRoute = null;
  g.bus.emit('route');
}

export function pauseTraining(g, reason = 'Paused', code = 'interrupted', manual = false) {
  const p = g.trainingPlan;
  if (!p?.active) return;
  p.active = false;
  p.status = reason;
  g._planStop = code;
  if (!manual || (g._planAction && g.player.action === g._planAction)) {
    clearRoute(g);
    if (p.previousAuto && !g.autoGather) g.toggleAutoGather(true);
  }
  g._planAction = g._planPath = g._planWait = null;
  g.saveSoon = true;
  g.msg('Training plan · ' + reason, 'system');
}

function credit(p, id, n) {
  if (n > 0) p.loot[id] = (p.loot[id] || 0) + n;
}

function qualities(g, id) {
  const out = {};
  for (const s of g.inventory.slots) {
    if (s?.id === id) out[s.q || '-'] = (out[s.q || '-'] || 0) + s.qty;
  }
  return out;
}

// Count only actual yields of this node, including bonuses. A seam may
// exceed the target. Incidental coins, field finds and rarities do not count.
export function trainingYield(g, action, before, after) {
  const p = g.trainingPlan;
  if (!p?.active || action !== g._planAction) return;
  const step = p.steps[p.index], def = action.obj.def;
  const picks = def.gemRock ? GEM_TABLE : def.catches || (Array.isArray(def.gives) && def.gives);
  for (const [id, total] of after) {
    const n = total - (before.get(id) || 0);
    if (n <= 0 || id === 'coins') continue;
    credit(p, id, n);
    if (def.type !== 'stall' && !(picks ? picks.some(i => i.id === id) : id === def.gives)) continue;
    p.sinceBank += n;
    step.done = Math.min(step.qty, step.done + n);
  }
  if (action.type === 'fish') p.cast = action.castProgress;
  if (action.type === 'dive') { p.air = action.breath; p.surface = action.surface; }
}

function finish(g, p) {
  p.index++;
  p.cast = 0;
  p.air = undefined;
  p.surface = 0;
  g._planAction = null;
  g.saveSoon = true;
  if (p.index >= p.steps.length) pauseTraining(g, 'Complete', 'complete');
  else p.status = 'Next · ' + planLabel(p.steps[p.index]);
}

function at(g, target) {
  return !g.player.isMoving && Math.max(Math.abs(target.x - g.player.x), Math.abs(target.y - g.player.y)) <= 1;
}

// No map jumps and no MRT charges. Walk or take a free ferry, then find
// the next leg afresh. Inventory changes require adjacency at that tick.
function arrive(g, goals, gathering = false) {
  const near = goals.find(o => at(g, o));
  if (near && !gathering) return near;
  const trip = gathering ? gatheringTravel(g, goals, { fare: false, walkLimit: 30 })
    : planTravel(g, goals, { range: 1, fare: false, cfg: safeRouteCfg(g), walkLimit: 40 });
  if (!trip || trip.st) return false;
  if (!trip.ferry && at(g, trip.goal)) return trip.goal;
  const started = g._followTravel(trip, path => g._startWalk(path), () => true);
  if (!started) return false;
  g._planPath = g.player.path;
  g._planAction = g.player.action;
  return null;
}

function visit(g, p, goals, title, gathering) {
  p.status = title;
  const target = arrive(g, goals, gathering);
  if (target === false) pauseTraining(g, 'No safe free route · ' + title);
  return target;
}

function bank(g, p, inputs, force = false) {
  const goals = g.world.objects.filter(o => o.def.type === 'bank');
  if (!visit(g, p, goals, 'Walking to bank')) return false;
  let moved = 0;
  if (!inputs) {
    for (const [id, qty] of Object.entries(p.loot)) {
      if (!qty || staysInPack(g, id) || Object.values(TACKLE).some(t => t.itemId === id)) continue;
      if (ITEMS[id].equip) {
        for (const [key, count] of Object.entries(p.gear[id] || {})) {
          const q = key === '-' ? null : key;
          const n = Math.min(count, g.inventory.countQ(id, q));
          if (n) { g.deposit(id, n, q); moved += n; }
        }
        continue;
      }
      const n = Math.min(qty, g.inventory.count(id));
      if (n) { g.deposit(id, n); moved += n; }
    }
    p.loot = {};
    p.gear = {};
    p.sinceBank = 0;
    if (force && !moved && g.inventory.isFull()) {
      pauseTraining(g, 'No plan items to deposit', 'full');
      return false;
    }
  } else {
    for (const [id, qty] of inputs) {
      const n = qty - g.inventory.count(id);
      if (n > 0) g.withdraw(id, n);
    }
  }
  g.saveSoon = true;
  return true;
}

function chooseRig(g, p, step, def) {
  const compatible = p.rigs.filter(id => selectCatches(def, id, g.skills.level('fishing')).length);
  const rig = compatible.find(id => g.inventory.has(TACKLE[id].itemId));
  if (rig) return g.fishingTackle === rig || g.setFishingTackle(rig);
  const id = compatible.find(id => TACKLE[id].consumable);
  if (!id || p.spent >= p.budget) {
    pauseTraining(g, 'Need approved tackle for this water', 'supplies');
    return false;
  }
  const item = TACKLE[id].itemId;
  const shops = g.npcs.filter(n => n.alive && n.def.role === 'shop' &&
    SHOPS[n.def.shop]?.stock?.some(s => s.id === item));
  const npc = visit(g, p, shops, 'Restocking ' + itemName(item));
  if (!npc) return false;
  const shop = npc.def.shop, price = g.shopUnitPrice(shop, item, 'buy');
  const n = Math.min(100, step.qty - step.done, Math.floor((p.budget - p.spent) / price));
  const bought = n > 0 && Number.isSafeInteger(price) && price > 0 ? g.buyItem(shop, item, n) : 0;
  if (!bought) pauseTraining(g, 'Not enough coins or budget for bait', 'supplies');
  else { p.spent += price * bought; g.saveSoon = true; }
  return false;
}

function gather(g, p, step) {
  const def = OBJECTS[step.id];
  if (def.type === 'fishing' && !chooseRig(g, p, step, def)) return;
  const denied = gatherAccess(g)(def);
  if (denied) return pauseTraining(g, denied.message, 'supplies');
  if (g._planAction?.obj && g.player.action === g._planAction) {
    g._planAction.planRemaining = step.qty - step.done;
    return;
  }
  const matches = o => o.objId === step.id && !specialNode(o) && !o.depleted;
  const here = g.playerTile();
  let nodes = g.world.objectsIn(here.x - 12, here.y - 12, here.x + 12, here.y + 12).filter(matches);
  if (!nodes.length) {
    const sites = g.world.objects.filter(o => o.objId === step.id && !specialNode(o));
    nodes = sites.filter(matches);
    if (!nodes.length && sites.length) {
      p.status = 'Waiting for ' + def.name;
      g._planWait = g.tickCount + 6;
      return;
    }
  }
  const node = visit(g, p, nodes, 'Gather · ' + def.name, true);
  if (!node) return;
  if (!g.defaultObjectAction(node)) return pauseTraining(g, 'Cannot gather here', 'supplies');
  g._planAction = g.player.action;
  g._planAction.planRemaining = step.qty - step.done;
  if (g._planAction?.type === 'fish') g._planAction.castProgress = p.cast;
  if (g._planAction.type === 'dive' && p.air != null) {
    const max = diveBreath(g);
    if (p.air > 0 || p.surface > 0) Object.assign(g._planAction, {
      maxBreath: max, breath: Math.min(max, p.air), surface: p.air ? 0 : p.surface,
    });
  }
}

function make(g, p, step) {
  const r = trainingBook().get(step.id);
  if (g.skills.level(r.skill) < r.level) return pauseTraining(g, 'Need ' + r.skill + ' level ' + r.level, 'supplies');
  if (r.tool && !g.hasTool(r.tool)) return pauseTraining(g, 'Missing tool · ' + itemName(r.tool), 'supplies');
  if (r.kind === 'hawkering' && !g.hawker.rented) return pauseTraining(g, 'Rent a hawker stall first', 'supplies');
  const left = step.qty - step.done;
  const needs = r.inputs.map(([id, n]) => [id, n * left]);
  const missing = needs.find(([id, n]) => g.inventory.count(id) < n);
  if (missing) {
    const short = needs.find(([id, n]) => g.inventory.count(id) + (p.bankInputs ? g.bank.count(id) : 0) < n);
    if (short) return pauseTraining(g, 'Need ' + short[1] + ' × ' + itemName(short[0]), 'supplies');
    return bank(g, p, needs);
  }
  const match = o => !o.worldEvent && (known(TRADE_RECIPES, r.kind)
    ? o.def.type === 'islandworkshop' && o.def.skill === r.kind : o.def.type === r.station);
  const { x, y } = g.player;
  let stations = g.world.objectsIn(x - 1, y - 1, x + 1, y + 1).filter(match);
  if (!stations.length) stations = g.world.objects.filter(match);
  const obj = visit(g, p, stations, 'Make · ' + itemName(r.result));
  if (!obj) return;
  // Small slices keep a large order from monopolising a frame. The ordinary
  // batch resolver charges and rewards each recipe roll, including bonuses.
  const limit = Math.min(left, 25), before = g.inventory.count(r.result);
  const held = needs.map(([id]) => [id, g.inventory.count(id)]);
  const oldGear = ITEMS[r.result].equip && qualities(g, r.result);
  if (!g.beginAction({ ...r.job, obj, limit, planRemaining: limit }, obj, true)) return pauseTraining(g, 'Station unavailable');
  g._planAction = g.player.action;
  g.resolvePlayerAction();
  const made = g.inventory.count(r.result) - before;
  // Only bank what is left of this plan. Saved ingredients cost nothing,
  // and a piece of a different quality must never stand in for one made.
  for (const [id, n] of held) {
    if (p.loot[id]) p.loot[id] = Math.max(0, p.loot[id] - Math.max(0, n - g.inventory.count(id)));
  }
  if (oldGear) {
    const variants = p.gear[r.result] ||= {};
    for (const [q, n] of Object.entries(qualities(g, r.result))) {
      variants[q] = (variants[q] || 0) + Math.max(0, n - (oldGear[q] || 0));
    }
  }
  if (made <= 0) return pauseTraining(g, 'No output · check ingredients', 'supplies');
  step.done += limit;
  credit(p, r.result, made);
  g._planAction = null;
}

function safetyStop(g, reason, retreat) {
  if (g.trainingPlan?.active) pauseTraining(g, reason, 'supplies');
  if (g.autoQuest) g.toggleAutoQuest(false, reason);
  if (g.autoBattle) g.toggleAutoBattle(false);
  g._retreatingFromAutoBattle = true;
  clearRoute(g);
  g._planStop = 'supplies';
  g.msg(reason + (retreat ? ' · trying to return to town' : ' · stopped'), 'system');
  g.trainingRetreat = retreat;
}

export function trainingTick(g) {
  const p = g.trainingPlan, a = g.player.action;
  if (!g.player.alive || g.waves.active || g.story.scene || g.teleports.cast || g._driving || g.player.stick) {
    g.trainingRetreat = false;
    return pauseTraining(g, 'Interrupted', 'interrupted', true);
  }
  if (g.trainingRetreat) {
    if (g.autoBattle || g.autoQuest || (a && a !== g._planAction) || (g.player.isMoving && g.player.path !== g._planPath)) {
      g.trainingRetreat = false;
      return;
    }
    if (g.player.isMoving || a) return;
    const reached = arrive(g, [g.world.respawnPoint]);
    if (reached !== null) {
      g.msg(reached ? 'Back in town.' : 'No safe route home. Auto Battle stopped.', 'system');
      g.trainingRetreat = false;
      g._planStop = 'supplies';
    }
    return;
  }
  const safety = g.trainingSafety;
  if (safety && (g.autoBattle || p?.active)) {
    if (safety.hp && g.player.hp * 100 <= safety.hp * g.maxHp()) return safetyStop(g, 'Low HP', safety.retreat);
    if (safety.food && g.autoBattle) {
      let count = 0;
      for (const s of g.inventory.slots) if (s && ITEMS[s.id]?.heal) count += s.qty;
      if (count <= safety.food) return safetyStop(g, 'Low food', safety.retreat);
    }
  }
  if (!p?.active) return;
  if (g.autoQuest || g.autoBattle || g.autoGather || a && a !== g._planAction || g.player.isMoving && g.player.path !== g._planPath) {
    return pauseTraining(g, 'Changed activity', 'interrupted', true);
  }
  if (g.player.isMoving || a?.type === 'ferry' || g.playerStun || g.tickCount < g._planWait) return;
  const step = p.steps[p.index];
  const full = g.inventory.isFull();
  const due = p.bankEvery && p.sinceBank >= p.bankEvery;
  if (step.done >= step.qty || full || due) {
    if (a) clearRoute(g);
    g._planAction = null;
    if (full && !p.autoBank) return pauseTraining(g, 'Bag full', 'full');
    if (due || full) {
      if (!bank(g, p, null, full)) return;
    }
    if (step.done >= step.qty) return finish(g, p);
    return;
  }
  if (step.kind === 'gather') return gather(g, p, step);
  if (step.kind === 'make') return make(g, p, step);
  if (step.kind === 'bank' ? bank(g, p) : visit(g, p, [g.world.respawnPoint], 'Returning to town')) finish(g, p);
}
