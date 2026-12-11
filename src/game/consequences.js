// Choices that change the world (data in src/data/consequences.js): which
// changes your moral choices and finished region quests have brought about,
// the residents they bring or send away, the shop prices they move, and the
// touch of light or gloom they leave on a region. Everything here is worked
// out from game.moral.choices and game.quests, which the save already keeps,
// so a reload rebuilds the same world with no extra saved state.
import { CONSEQUENCES, RESIDENTS } from '../data/consequences.js';
import { moodFor } from '../render/ambience.js';
import { NPC } from './npc.js';
import { findResidentPost } from './townResidents.js';
import { findPath } from '../engine/pathfinding.js';
import { chebyshev } from '../core/utils.js';

const RESIDENT_IDS = new Set(Object.keys(RESIDENTS));

/** Has this consequence's condition been met? */
export function consequenceMet(game, c) {
  const w = c.when || {};
  if (w.quest && game.quests?.[w.quest]?.state !== 'done') return false;
  if (w.moral) return game.moral?.choices?.[w.moral] === w.side;
  if (w.choice) return game.story?.picks?.[w.choice] === w.side;
  return !!w.quest;
}
/** Every consequence in force now. */
export const activeConsequences = (game) => CONSEQUENCES.filter((c) => consequenceMet(game, c));
/** Those in force in one region (for the Regions journal). */
export const consequencesIn = (game, region) => activeConsequences(game).filter((c) => c.region === region);

/** Your buying price multiplier at a shop from the consequences in force (1 = none). */
export function consequencePriceMult(game, shopId) {
  let m = 1;
  for (const c of CONSEQUENCES) if (c.price?.shop === shopId && consequenceMet(game, c)) m *= c.price.buy;
  return m;
}

/** A region's tone from the consequences there: +n brighter, -n gloomier. */
export function regionTone(game, region) {
  let t = 0;
  for (const c of CONSEQUENCES) if (c.mood && c.region === region && consequenceMet(game, c)) t += c.mood;
  return Math.max(-2, Math.min(2, t));
}

// Washes over the region's own mood: a light warm one reads a touch brighter,
// a dusky one a touch gloomier. Subtle on purpose.
const BRIGHT = [255, 244, 210], GLOOM = [62, 58, 96];
const _moods = {};
/**
 * The colour mood the renderer eases towards in a region (ambience.js's
 * moodFor), shaded by the consequences there. Cached per region and tone, so
 * asking every frame costs a lookup.
 */
export function worldMood(game, zoneName) {
  const base = moodFor(zoneName);
  const t = game ? regionTone(game, zoneName) : 0;
  if (!t) return base;
  const key = zoneName + t;
  if (_moods[key]) return _moods[key];
  const to = t > 0 ? BRIGHT : GLOOM, k = Math.min(1, Math.abs(t) * 0.5);
  const a = base[3] || 0;
  const mood = [
    base[0] + (to[0] - base[0]) * k, base[1] + (to[1] - base[1]) * k, base[2] + (to[2] - base[2]) * k,
    t > 0 ? Math.max(0.04, a) + 0.02 * Math.abs(t) : a + 0.05 * Math.abs(t),
  ];
  return (_moods[key] = mood);
}

// ---------------- Residents ----------------
/** Is a resident living in the world now? */
export function residentPresent(game, id) {
  const r = RESIDENTS[id];
  if (!r) return false;
  const active = activeConsequences(game);
  if (active.some((c) => c.leaves === id)) return false;
  if (r.always) return true;
  return active.some((c) => (Array.isArray(c.npc) ? c.npc.includes(id) : c.npc === id));
}

/** Put a resident on the nearest free tile to their spot, in their region. */
export function spawnResident(game, id) {
  const r = RESIDENTS[id];
  if (!r || game.npcs.some((n) => n.npcId === id)) return null;
  const authored = { x: r.at[0], y: r.at[1] };
  const spot = findResidentPost(game, game.world.authoredTile(authored), r.region);
  if (!spot) return null;
  // Spawn options keep a borrowed monster's art (Lucky the dog) from rolling
  // champion; the random stream is left alone so other spawns roll as before.
  const roll = Math.random;
  Math.random = () => 0.5;
  let n;
  try { n = new NPC(r.art, spot.x, spot.y, 0, { aggressive: false }); } finally { Math.random = roll; }
  n.npcId = id;
  n.artId = r.artId || id;   // town portrait by default, or the resident's borrowed species art
  n.wander = 0;
  n.chatter = null;
  n.def = { ...n.def, name: r.name, attackable: false, aggressive: false, aggroRange: 0, role: r.role || 'dialogue',
    dialogue: null, shop: r.shop || null, examine: r.examine, chatter: null, level: 0, boss: false };
  n.life = { resident: id, lines: r.lines || [] };
  game.npcs.push(n);
  return n;
}

/** Send a resident away (they pack up and leave). */
export function removeResident(game, id) {
  const n = game.npcs.find((x) => x.npcId === id);
  if (!n) return false;
  game.npcs = game.npcs.filter((x) => x !== n);
  if (game._life) game._life.list = game._life.list.filter((x) => x !== n);
  return true;
}

/**
 * Bring the world in line with the consequences in force: residents arrive or
 * leave, and anything newly in force is announced (unless `quiet`: the first
 * sync after a load). Returns the consequences that were new. `onSpawn` is
 * told of each resident placed (npclife.js gives them their routine).
 */
export function syncConsequences(game, quiet = false, onSpawn = null) {
  const seen = (game._lifeSeen ||= new Set());
  const fresh = [];
  for (const c of activeConsequences(game)) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    fresh.push(c);
  }
  // Which residents are about, from one pass over the NPCs: asking once per
  // resident walked the whole world's ten thousand for each one not there.
  // (Placing or sending one away never changes whether another is about.) The
  // answer is kept while the NPC list is the same list at the same length: an
  // NPC's id is settled before it joins the list, so only a new or shorter
  // list can bring a resident or take one away.
  const was = game._residentsAbout;
  let about = was && was.arr === game.npcs && was.len === game.npcs.length ? was.about : null;
  if (!about) {
    about = new Set();
    for (const n of game.npcs) if (RESIDENT_IDS.has(n.npcId)) about.add(n.npcId);
    game._residentsAbout = { arr: game.npcs, len: game.npcs.length, about };
  }
  for (const id of Object.keys(RESIDENTS)) {
    const here = about.has(id);
    const want = residentPresent(game, id);
    if (want && !here) { const n = spawnResident(game, id); if (n) onSpawn?.(n); }
    else if (!want && here) removeResident(game, id);
  }
  if (!quiet) {
    for (const c of fresh) {
      game.msg?.(c.announce, 'level');
      if (game.player) game.spawnSparkle?.(game.player, c.mood < 0 || c.leaves || c.price?.buy > 1 ? '#9a5ad8' : '#ffd24a', 10);
    }
    if (fresh.length) { game.bus?.emit('rep'); game.saveSoon = true; }
  }
  return fresh;
}

// ---------------- Chinatown's Hill Passage ----------------
export const PAGODA_SHORTCUT_ACTION = 'pagoda:hill-passage';
const SCOUT = 'life_pagoda_scout';
const CHINATOWN = 'Chinatown';
const BUKIT_TIMAH = 'Bukit Timah';
const PASSAGE_ENTRANCES = [[91, 56], [92, 56], [91, 57], [93, 57]];
const PASSAGE_EXITS = [[57, 25], [58, 26], [56, 24], [59, 24]];
const TRAIL_STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function canUseBukitTimahShortcut(game) {
  return game.quests?.rq_chinatown?.state === 'done' && game.story?.picks?.rq_chinatown === 'good'
    && !!game.story?.done?.has('ch1');
}

export function townConsequenceDialogue(game, npc) {
  if (npc.npcId === 'life_pagoda_keeper') {
    const hour = game.gameHour();
    const evening = hour >= 18 || hour < 2;
    return { start: {
      text: evening ? 'Come sit under the lanterns. There’s always room for another stool.'
        : 'We put the stools out when the lanterns go on. Come by after supper if you like.',
      options: [{ label: 'See you around.' }],
    } };
  }
  if (npc.npcId !== SCOUT) return null;
  const ready = canUseBukitTimahShortcut(game);
  const text = ready ? 'That lantern you gave us still lights our cave. I can show you Hill Passage. It comes out on the lower Bukit Timah trail, and it won’t cost a fare.'
    : 'That lantern you gave us still lights our cave. After the Guide has heard from the two pillars, come back. I have a hill path to show you.';
  const options = ready ? [{ label: 'Take Hill Passage to Bukit Timah', action: PAGODA_SHORTCUT_ACTION }] : [];
  options.push({ label: 'See you in Lantern Court.' });
  return { start: { text, options } };
}

function passageTiles(world, points, region) {
  return points.map(([x, y]) => world.authoredTile({ x, y })).filter((tile) => {
    const { x, y } = tile;
    return world.zoneAt(x, y)?.name === region && !world.isBlocked(x, y) && !world.objectAt(x, y);
  });
}

export function followBukitTimahShortcut(game) {
  if (!game.player.alive || !canUseBukitTimahShortcut(game)) return false;
  const start = game.playerTile(), { world } = game;
  const nearby = game.nearbyNpcs?.() || game.npcs;
  const scout = nearby.some((n) => n.npcId === SCOUT && n.alive && chebyshev(start.x, start.y, n.x, n.y) <= 2);
  if (!scout || world.zoneAt(start.x, start.y)?.name !== CHINATOWN) return false;
  if (game.hasNpcAttacker()) {
    game.msg('The scout waits for the fighting to stop before opening Hill Passage.', 'system');
    return false;
  }
  const exitTile = () => passageTiles(world, PASSAGE_EXITS, BUKIT_TIMAH).find(({ x, y }) =>
    TRAIL_STEPS.some(([dx, dy]) => !world.isBlocked(x + dx, y + dy) && world.stepOk(x, y, x + dx, y + dy))
    && !game.npcs.some((n) => n.alive && ((n.x === x && n.y === y) || (n.isMoving && n.tx === x && n.ty === y))));
  if (!exitTile()) { game.msg('The hill exit is blocked. Try again in a moment.', 'system'); return false; }
  for (const target of passageTiles(world, PASSAGE_ENTRANCES, CHINATOWN)) {
    const path = findPath(game.pathCfg(), start, target, { maxNodes: 900 });
    if (!path.length && (start.x !== target.x || start.y !== target.y)) continue;
    const resume = () => {
      if (!canUseBukitTimahShortcut(game) || !game.player.alive) return;
      if (game.hasNpcAttacker()) { game.msg('The scout closes the passage until the fighting stops.', 'system'); return; }
      const exit = exitTile();
      if (!exit) { game.msg('The hill exit is blocked. Try again in a moment.', 'system'); return; }
      game._placePlayer(exit.x, exit.y);
      game.activeRoute = null;
      game.updateRegion();
      game.bus.emit('travel-arrived');
      game.msg('You follow the lanterns through Hill Passage and emerge on the Bukit Timah trail.', 'system');
    };
    if (game.beginAction({ type: 'travelboard', target, resume, manualTravel: true }, target, false, path)) {
      game._autoLife = null;
      game.autoGatherBest = null;
      game.activeRoute = null;
      game.msg('The scout points you to the entrance beside Lantern Court.', 'system');
      return true;
    }
  }
  game.msg('The way to Hill Passage is blocked.', 'system');
  return false;
}
