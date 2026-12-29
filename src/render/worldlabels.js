// Which name labels the playfield shows, and the short tag over your target.
//
// Every tree, rock and fishing spot used to carry a permanent name pill, so a
// busy forest or mine hill became a wall of text. The "World labels" setting
// (Settings panel, saved with the game) now picks one of three modes:
//   smart (the default): only what matters right now: the thing under the
//         mouse or Interact focus, the thing you're working, and, for a few
//         seconds as you reach them, the nearest few nodes you could work
//         with the tools you carry, and the focused and quest townsfolk.
//   all:  every worksite and townsperson name.
//   off:  no name labels at all (health bars, hitsplats and warnings stay).
//
// Monster names belong to the portrait HUD in every mode.
// Kept free of drawing code so the rules can be tested headlessly.
import { RACES, raceOf } from '../data/races.js';
import { weaknessOf, armourTierOf, shatterPierce, hexStacks, bossTypeOf } from '../game/combat.js';

export const LABEL_MODES = ['smart', 'all', 'off'];
export const LABEL_MODE_NAMES = { smart: 'Smart', all: 'All', off: 'Off' };
// Smart mode: nodes within this many tiles that your tools can work get a
// label for a moment, at most this many of them (nearest first).
export const NEAR_LABEL_TILES = 3;
export const NEAR_LABEL_MAX = 3;
// ...and only briefly: a nearby node's pill shows for this long after you come
// within reach, then fades away until you walk off and come back (hovering or
// working it still shows it).
export const NEAR_LABEL_MS = 3500;
const LABELLED_TYPES = new Set(['tree', 'rock', 'fishing']);

/** The current mode, falling back to smart for a missing or unknown value. */
export function labelMode(game) {
  return LABEL_MODES.includes(game?.worldLabels) ? game.worldLabels : 'smart';
}

/** The next mode in the Settings button's cycle (Smart → All → Off → Smart). */
export function nextLabelMode(mode) {
  const i = LABEL_MODES.indexOf(mode);
  return LABEL_MODES[(i + 1) % LABEL_MODES.length];
}

/** True for world objects that carry a name pill at all. */
export function isLabelledObject(o) {
  return !!o && LABELLED_TYPES.has(o.def?.type) && !!o.def.label && !o.depleted;
}

// A conversation owns the focus even between lines, when there is no
// visible speaker. Do not change the selection or the next interact action.
export function inConversation(game) {
  return !!(game.story?.scene || game.ui?.modal?.kind === 'dialogue');
}

export function worldSpeaker(game) {
  if (game.story?.scene) return game.story.focusedSpeaker || null;
  return game.ui?.modal?.kind === 'dialogue' ? game.ui.modal.speaker || null : null;
}

const _box = [];   // scratch for the world's spatial lookup (nearbyWorkable)

/** Nodes near you that your tools can work, nearest first (at most
 *  NEAR_LABEL_MAX). Worked out once per tick and player tile, not every frame. */
export function nearbyWorkable(game) {
  const p = game.player;
  // (Asked once per node label every frame: compared field by field, so the
  // check makes no string.)
  const memo = game._nearLabels;
  if (memo && memo.tick === game.tickCount && memo.x === p.x && memo.y === p.y) return memo.set;
  const tools = new Map();
  const has = (tag) => {
    if (!tag) return true;
    if (!tools.has(tag)) tools.set(tag, !!game.hasTool?.(tag));
    return tools.get(tag);
  };
  const near = [];
  // Only the square of tiles around you can hold one: the world's spatial
  // index finds those few among its thousands of objects, in the order of
  // the object list (so nodes at the same distance keep their old order).
  const W = game.world, R = NEAR_LABEL_TILES;
  const objs = W.objectsIn ? W.objectsIn(Math.floor(p.x - R), Math.floor(p.y - R), Math.ceil(p.x + R), Math.ceil(p.y + R), _box) : W.objects;
  for (const o of objs) {
    if (!isLabelledObject(o)) continue;
    const d = Math.max(Math.abs(o.x - p.x), Math.abs(o.y - p.y));
    if (d > NEAR_LABEL_TILES || !has(o.def.tool)) continue;
    // ...and that you have the level for (a "needs Mining 15" rock isn't relevant yet).
    if (o.def.skill && o.def.level && game.skills?.level(o.def.skill) < o.def.level) continue;
    near.push([d, o]);
  }
  near.sort((a, b) => a[0] - b[0]);
  const set = new Set(near.slice(0, NEAR_LABEL_MAX).map((e) => e[1]));
  // When each one came within reach (dropped once it leaves, so it shows again next time).
  const since = game._nearSince instanceof Map ? game._nearSince : (game._nearSince = new Map());
  const now = game.playMs || 0;
  for (const o of since.keys()) if (!set.has(o)) since.delete(o);
  for (const o of set) if (!since.has(o)) since.set(o, now);
  game._nearLabels = { tick: game.tickCount, x: p.x, y: p.y, set };
  return set;
}

/** How visible a nearby node's brief label is now: 1 while fresh, fading to 0
 *  over its last half second, 0 once its moment has passed. */
export function nearLabelAlpha(game, o) {
  if (!nearbyWorkable(game).has(o)) return 0;
  const left = NEAR_LABEL_MS - ((game.playMs || 0) - (game._nearSince?.get(o) ?? 0));
  return left <= 0 ? 0 : Math.min(1, left / 500);
}

/** How strongly this tree / rock / fishing spot shows its name pill, 0 to 1
 *  (0 = no pill; a brief nearby label fades out at the end). */
export function objectLabelAlpha(game, o, mode = labelMode(game)) {
  if (!isLabelledObject(o) || mode === 'off' || inConversation(game)) return 0;
  if (mode === 'all') return 1;
  if (game.hover?.obj === o) return 1;
  if (game.player?.action?.obj === o) return 1;
  // During a phone fight the full name of a nearby, unused tree can
  // cover the foe. The hovered, selected and worked nodes stay labelled.
  if (game.ui?.phoneField?.busy) return game.worldSelection?.ref === o ? 1 : 0;
  return nearLabelAlpha(game, o);
}

/** Should this tree / rock / fishing spot show its name pill? */
export function objectLabelVisible(game, o, mode = labelMode(game)) {
  return objectLabelAlpha(game, o, mode) > 0;
}

/** NPC ids that a quest in progress is sending you to talk to, refreshed once
 *  a tick. (Quests not yet started don't count, or every quest giver in town
 *  would wear a name.) */
export function questNpcIds(game) {
  const memo = game._questNpcLabels;
  const country = game.world?.country;
  if (memo && memo.tick === game.tickCount && memo.country === country) return memo.ids;
  const ids = new Set();
  // Each overseas town has exactly one villager, its named quest contact.
  // Show them on arrival and never run Singapore guides on a foreign map.
  if (country) ids.add('villager');
  else if (game.quests && game.questGuide) {
    for (const id of Object.keys(game.quests)) {
      const st = game.quests[id]?.state;
      if (st !== 'active') continue;
      try {
        const g = game.questGuide(id);
        if (g?.kind === 'npc' && g.npcId) ids.add(g.npcId);
      } catch { /* a guide that can't be worked out just gets no label */ }
    }
  }
  game._questNpcLabels = { tick: game.tickCount, country, ids };
  return ids;
}

/** A quiet marker for optional contracts while the player chooses a first
 *  activity. A deliberate selection, the speaker or a fight takes priority. */
export function firstDayContract(game, npc) {
  return npc?.npcId === 'pest_officer' && npc.alive && game.firstJourney?.phase === 'offer'
    && labelMode(game) === 'smart' && !inConversation(game) && !game.photoMode
    && !game.player?.target && !game.aim && game.hover?.npc !== npc && game.worldSelection?.ref !== npc;
}

/** Should this townsperson show their name over their head? */
export function npcNameVisible(game, n, mode = labelMode(game)) {
  if (!n?.alive || n.attackable || n.champion || n.def?.boss || mode === 'off') return false;
  if (inConversation(game)) return worldSpeaker(game) === n;
  return mode === 'all' || game.hover?.npc === n || questNpcIds(game).has(n.npcId);
}

/** In a crowded phone fight keep the ring and the main opponent's
 *  nameplate. Other enemies still get their warning and health cues. */
export function compactBystander(game, npc, mode = labelMode(game)) {
  if (mode !== 'smart' || !game.ui?.phoneField?.active || !npc?.attackable) return false;
  if (game.player?.target === npc || game.worldSelection?.ref === npc ||
      game.aim?.foe === npc || game.hover?.npc === npc) return false;
  return !!(game.ui.phoneField.busy || npc.champion || npc.def?.boss);
}

/** The battle strip already carries this name and health in Smart mode. */
export function foeInBattleStrip(game, n, mode = labelMode(game)) {
  return !!n && mode === 'smart' && !game.photoMode && game.ui?._battleCardFoe === n;
}

/** Race artwork, caption and weapon matchup shown over the selected foe. */
export function targetTagParts(game, n) {
  const raceId = raceOf(n.def, n.npcId);
  const race = RACES[raceId] ? raceId : 'beast';
  const matchup = game.raceMatchup ? game.raceMatchup(n) : null;
  const arrow = matchup === 'strong' ? '▲' : matchup === 'weak' ? '▼' : '';
  const text = [RACES[race].name, arrow].filter(Boolean).join(' ');
  return { race, matchup, text, fallback: `${RACES[race].icon} ${text}` };
}

/** The full text tag used until the race artwork is ready. */
export function targetTag(game, n) {
  return targetTagParts(game, n).fallback;
}

// Where the target's tag goes. It sat just under the health bar, which put it
// over the monster's head and face, worst as it reared up to strike. It now
// sits above the bar, clear of the tallest the picture ever stands: 34 units
// of art from its feet (11.5 px below its centre), stretched 14% at the top of
// a strike, lifted 4.2 more by a hover (ghosts, bats, wisps, jellyfish and
// insects: sprites.js FLOATERS), all times its scale, plus the 5 px its body
// lunges at you. Fixed per creature, so the tag never jiggles with the fight
// (it only steps up out of the way of a name or a warning "!").
const TAG_HOVERERS = new Set(['ghost', 'wisp', 'bat', 'jellyfish', 'insect']);
export const TAG_H = 18;   // room for the race sticker and its rim
/** How far above its centre (px) a creature's picture can reach. */
export function spriteReach(sc = 1, sprite = '') {
  return 2 + (34 * 1.14 - 13.5 + (TAG_HOVERERS.has(sprite) ? 4.2 : 0)) * sc + 5;
}
/** The tag's centre, as a y offset (px) from the creature's centre: 2 px above
 *  both its health bar's top (`barY`, the same offset) and its picture's reach. */
export function targetTagY(sc, barY, sprite = '') {
  return Math.min(barY, -spriteReach(sc, sprite)) - 2 - TAG_H / 2;
}

/** The full read-out on a foe: race, matchup, weakness, armour and wounds. */
export function foeDetails(game, n) {
  const r = RACES[raceOf(n.def, n.npcId)] || RACES.beast;
  const m = game.raceMatchup ? game.raceMatchup(n) : null;
  const parts = [`${r.icon} ${r.name}${m === 'strong' ? ' ▲' : m === 'weak' ? ' ▼' : ''}`,
    `weak: ${weaknessOf(n.def)}`, `armour: ${armourTierOf(n.def)}`];
  const bt = bossTypeOf(n.def);   // a boss's armour type (bossTypes.js)
  if (bt) parts.push(`${bt.icon} ${bt.name}`);
  if (n.wounds?.poison?.length) parts.push(`poisoned ×${n.wounds.poison.length}`);
  if (n.wounds?.bleed?.length) parts.push(`bleeding ×${n.wounds.bleed.length}`);
  if (n.wounds?.fisherBleed?.length) parts.push(`Barbed Hook ×${n.wounds.fisherBleed.length}`);
  if (n.ignite?.burns?.length) parts.push(`burning ×${n.ignite.burns.length}`);
  if (n.wounds?.holyfire?.length) parts.push(`holy fire ×${n.wounds.holyfire.length}`);
  if (n.slowTicks > 0) parts.push('chilled (slower, hits softer)');
  const pierce = shatterPierce(n, game.tickCount);
  if (pierce) parts.push(`armour cracked ×${n.shatter.n} (+${pierce}% pierce)`);
  const hexes = hexStacks(n, game.tickCount);
  if (hexes) parts.push(`hexed ×${hexes} (+${hexes * 5}% damage taken)`);
  if (n.openWounds && game.tickCount - (n.openWoundsAt || 0) <= 14) parts.push(`open wounds ×${n.openWounds} (+${n.openWounds * 5}% damage taken)`);
  if (n.dazzleUntil > game.tickCount) parts.push('dazzled (misses more)');
  if (n.brand?.until > game.tickCount) parts.push(`branded ×${n.brand.n} (bursts at 5)`);
  return parts.join(' · ');
}

/** The colour a foe's body is washed with while an element's effect is on it
 *  (burning, chilled, cracked armour), or null: the struck-flash tint (see
 *  drawCreature), so it costs no more to draw than a hit does. Burning
 *  flickers; the others hold steady. Returns { col, a } or null. */
export function elementTint(game, n, timeMs = 0, out = null) {
  let col, a;
  if (n.ignite?.burns?.length) { col = '#ff6a1a'; a = 0.26 + Math.sin(timeMs * 0.018) * 0.08; }
  else if (n.slowTicks > 0) { col = '#7fd4ff'; a = 0.34; }
  else if (n.shatter && shatterPierce(n, game.tickCount)) { col = '#a07838'; a = 0.12 + n.shatter.n * 0.04; }
  else if (n.hex && hexStacks(n, game.tickCount)) { col = '#7a52c8'; a = 0.12 + n.hex.n * 0.04; }
  else return null;
  if (!out) return { col, a };
  out.col = col; out.a = a;
  return out;
}
