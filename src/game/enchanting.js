// Enchanting's rules (the tables are in src/data/enchanting.js, the windows in
// src/ui/enchantui.js): the enchanting circles, glyphs bound onto gear, charms,
// arcane shards, and what all of it does in a fight.
//
// Making runes, glyphs and charms is an ordinary recipe at the enchanting
// table (Game.startRecipe, skilling.js resolveRecipe), so the station window's
// batches, "Enchant all here", the skill unlocks and the level haul all work as
// they do for Fletching. What is new lives here:
//
//   Binding    a glyph goes into a socket on a piece of gear and stays there.
//              Like refine stars and enchant lines it belongs to the item
//              (every copy shares it), so it carries on through a bank trip or
//              a respec. Gear upgrades can move it to the better piece with
//              its empowerment. A weapon has two sockets (the second from Enchanting
//              60), everything else one. Binding over a socket's glyph
//              replaces it; a higher tier of the same kind keeps its
//              empowerment, so upgrading never throws shards away.
//   Shards     arcane shards (bosses, champions, now and then a strong monster)
//              empower a bound glyph (+1 to +3, 12% more each), lift it out
//              whole for another piece, or transmute it into another kind.
//              Shattering a glyph is free; the glyph is lost.
//   Charms     a one-use glyph for ten minutes; one at a time.
//   In a fight each kind's power (its glyphs' and a charm's, up to POWER_CAP)
//              does one thing: Ember burns, Frost chills, Storm sparks and
//              arcs, Ward softens blows, Thorns strikes back, Renewal mends.
//              game.js asks for it in three places: a blow landing
//              (onPlayerHit), a blow taken (onPlayerHurt) and every tick
//              (Enchanting.tick, through the bus). Each asks for one cached
//              number per kind, so a fight pays next to nothing for it.
//              The second circle: Leech heals, Venom poisons and Echo strikes
//              again (on a blow), Bulwark softens a boss's blows, Riposte
//              strikes back and Quake stuns (on a blow taken), Tide fills
//              Faith (every tick). Precision, Sunder, Gale and Swiftfoot add to
//              crit chance, armour pierce, attack speed and walking pace where
//              game.js works those out (glyphMod).
//
// Kept out of game.js (the game makes one Enchanting, like Home and HawkerStall).
// It rolls its own dice (as archaeology.js does), so the seeded tests that
// replay Math.random are unchanged by a glyph or two.
import { getItem } from '../data/items.js';
import { combatDropChance } from '../data/combatDrops.js';
import { TILE, TICK_MS } from '../config.js';
import { EQUIP_SLOTS } from './equipment.js';
import { mulberry32 } from './pets.js';
import { chebyshev } from '../core/utils.js';
import {
  ESSENCE, SHARD, GLYPH_KINDS, GLYPH_TIERS, glyphId, parseGlyph, parseCharm, CHARM_MS, MAX_EMPOWER, empowerCost, liftCost,
  transmuteCost, glyphPower, OFFENCE_SLOTS, DEFENCE_SLOTS, SECOND_SOCKET_LEVEL, POWER_CAP, GLYPH_FX, fxText,
  procChance, PROC_KINDS, PROC_BUDGET, sideNames,
} from '../data/enchanting.js';
import { gainFaith } from './blessings.js';
import { staggerFoe, expireDamageStacks } from './combat.js';
import { placementStep } from './bakedPlacements.js';

let roll = mulberry32((Date.now() ^ 0x5e1c4a77) >>> 0);
/** Swap the generator (tests and the balance harness). */
export function setEnchantRand(fn) { roll = fn; }

// ---------------- The circles ----------------
// Placed at run time on the first open patch near their anchors (as the lumber
// yards are, construction.js), so the seeded world and its hash are untouched.
// Kampong Glam's sits near the start, a short walk from the bank; Kranji's by
// the kampong home and the lumber yard. The mining deposits have their own
// locations now. Keep the table and its standing room on the same footprint.
export const CIRCLE_ANCHORS = [
  { name: 'Kampong Glam', zone: 'Kampong Glam', x: 66, y: 56 },
  { name: 'Kranji', zone: 'Kranji Farmlands', x: 444, y: 132 },
];
// [objId, dx, dy] in a 5 x 3 patch with open space around the table.
export const CIRCLE = [['enchanting_table', 2, 1]];
const CIRCLE_W = 5, CIRCLE_H = 3;

/** The circle's top-left tile: the first free patch near the anchor inside its
 *  region, out of every aggressive monster's reach and off every townsperson's
 *  spot (`npcs`, as they spawn), or null. */
export function findCircle(world, home, anchor, npcs = []) {
  const foes = npcs.filter((n) => n.attackable && n.def?.aggressive)
    .map((n) => ({ x: n.spawnX ?? n.x, y: n.spawnY ?? n.y, r: (n.wander || 0) + Math.max(n.def.aggroRange || 4, n.def.boss ? 8 : 0) + 2 }));
  // ...and off every townsperson's spot (a stall keeper's post, a neighbour's
  // bench), with a tile to spare, so nobody's daily round is walled in.
  const folk = new Set();
  for (const n of npcs) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) folk.add(`${(n.spawnX ?? n.x) + dx},${(n.spawnY ?? n.y) + dy}`);
  const safe = (x, y) => !folk.has(`${x},${y}`) && !foes.some((f) => Math.abs(f.x - x) <= f.r && Math.abs(f.y - y) <= f.r);
  const center = world.authoredTile?.(anchor) ?? anchor, plot = home?.origin;
  const clearOfHome = (x0, y0) => !plot || x0 + CIRCLE_W < plot.x - 1 || x0 > plot.x + 12 || y0 + CIRCLE_H < plot.y - 1 || y0 > plot.y + 12;
  const free = (x0, y0) => {
    if (!clearOfHome(x0, y0)) return false;
    for (let y = y0; y < y0 + CIRCLE_H; y++) for (let x = x0; x < x0 + CIRCLE_W; x++) {
      if (!world.inBounds(x, y) || world.isBlocked(x, y) || world.objectAt(x, y)) return false;
      if (anchor.zone && world.zoneAt?.(x, y)?.name !== anchor.zone) return false;
      if (!safe(x, y)) return false;
    }
    return true;
  };
  for (let r = 0; r <= 40; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (free(center.x + dx, center.y + dy)) return { x: center.x + dx, y: center.y + dy };
    }
  }
  return null;
}

/** Put up the enchanting circles (once, as the game is made): [{ name, x, y }]. */
export function placeEnchantCircles(game) {
  const w = game.world, out = [];
  if (!w?.addObject) return out;
  const step = placementStep(w, 'enchantCircles');   // a prepared island knows the spots (bakedPlacements.js)
  for (const a of CIRCLE_ANCHORS) {
    const at = step.pick(() => findCircle(w, game.home, a, game.npcs || []));
    if (!at) continue;
    for (const [objId, dx, dy] of CIRCLE) w.addObject(objId, at.x + dx, at.y + dy);
    out.push({ name: a.name, zone: a.zone, ...at });
  }
  return out;
}

// ---------------- Gear and sockets ----------------
/** 'offence' | 'defence' for gear that takes glyphs, else null (tools, ammo, cosmetics). */
export function gearSide(id) {
  const it = id && getItem(id);
  const eq = it?.equip;
  if (!eq?.bonuses || it.tool) return null;
  return OFFENCE_SLOTS.has(eq.slot) ? 'offence' : DEFENCE_SLOTS.has(eq.slot) ? 'defence' : null;
}
/** How many sockets this piece has at your Enchanting level. */
export function socketCount(game, id) {
  if (!gearSide(id)) return 0;
  return getItem(id).equip.slot === 'weapon' && game.skills.level('enchanting') >= SECOND_SOCKET_LEVEL ? 2 : 1;
}
/** "Ember III +2" */
export const glyphLabel = (g) => `${GLYPH_KINDS[g.k].name} ${GLYPH_TIERS[g.t - 1].n}${g.e ? ` +${g.e}` : ''}`;

/** Fill the new piece's sockets with the strongest glyphs across both pieces.
 *  Ties favour glyphs already on the new one. The rest stay bound to the old piece. */
export function planGlyphCarry(enchanting, from, to) {
  if (!enchanting?.has(from)) return null;
  const side = gearSide(to);
  if (!side || gearSide(from) !== side) return null;
  const sockets = socketCount(enchanting.game, to);
  const toGlyphs = enchanting.on(to);
  const byPower = (glyph) => ({ glyph, power: glyphPower(glyph.t, glyph.e) });
  const worn = enchanting.on(from).map(byPower);
  const incoming = toGlyphs.slice(0, sockets).map(byPower);
  const ranked = [...incoming, ...worn].sort((a, b) => b.power - a.power);
  const kept = new Set(ranked.slice(0, sockets));
  const moved = worn.filter((entry) => kept.has(entry)).map(({ glyph }) => glyph);
  if (!moved.length) return null;
  return {
    moved,
    // A previously bound glyph in a locked socket stays in its original slot.
    next: [...incoming.filter((entry) => kept.has(entry)).map(({ glyph }) => glyph), ...moved, ...toGlyphs.slice(sockets)],
    oldLeft: [...worn, ...incoming].filter((entry) => !kept.has(entry)).map(({ glyph }) => glyph),
  };
}

export class Enchanting {
  constructor(game) {
    this.game = game;
    this.glyphs = {};      // gear item id -> [{ k: kind, t: tier, e: empowered 0-3 }], one per socket
    this.charm = null;     // the charm snapped now: { id, kind, tier, ms (left) }
    this.shardsFound = 0;  // arcane shards found in all (for the skill guide)
    this._fx = null;       // each kind's power, worked out once until gear, glyphs or the charm change
    this._mend = 0;        // Renewal's fraction of a point carried to the next tick
    this._leech = 0;       // Leech's fraction of a point carried to the next blow
    this._burning = new Set();   // foes an Ember or Venom glyph has set alight or poisoned (see burn)
    this.circles = placeEnchantCircles(game);
    game.bus?.on('equipment', () => { this._fx = null; });
    game.bus?.on('tick', () => this.tick());
  }

  /** The glyphs bound on an item (an empty list if none). */
  on(id) { return this.glyphs[id] || []; }
  /** Does any copy of this item carry a glyph? */
  has(id) { return !!this.glyphs[id]?.length; }

  _changed() {
    this._fx = null;
    this.game.bus?.emit('equipment');   // gear icons, the stat sheet and the bag redraw
    this.game.bus?.emit('enchanting');
    this.game.saveSoon = true;
  }

  // ---------------- Power ----------------
  /** Each kind's power now ({ ember: 3.4, ward: 1.7, ... }), capped at POWER_CAP;
   *  `_off` / `_def` say whether any offence / defence kind is up. A twin pair
   *  (two copies of one weapon) shares one record, so it counts once. */
  power() {
    return this._fx ||= this.previewPower();
  }

  /** The same totals with one socket changed, without touching the save or
   *  the combat cache. Recount before capping so excess power isn't lost. */
  previewPower(gear, socket, replacement) {
    const eq = this.game.equipment, P = { _off: false, _def: false };
    for (const s of EQUIP_SLOTS) {
      const id = eq.slots[s];
      if (!id || !this.glyphs[id]) continue;
      if (s === 'shield' && eq.slots.weapon === id) continue;
      for (const [index, g] of this.glyphs[id].entries()) {
        if (gear === id && index === socket) continue;
        P[g.k] = (P[g.k] || 0) + glyphPower(g.t, g.e);
      }
    }
    if (replacement) P[replacement.k] = (P[replacement.k] || 0) + glyphPower(replacement.t, replacement.e);
    if (this.charm) P[this.charm.kind] = (P[this.charm.kind] || 0) + glyphPower(this.charm.tier);
    for (const k of Object.keys(GLYPH_KINDS)) {
      if (!P[k]) continue;
      P[k] = Math.min(POWER_CAP, P[k]);
      if (GLYPH_KINDS[k].side === 'offence') P._off = true; else P._def = true;
    }
    // Each chance kind's chance, worked out once here (a quick weapon's blows
    // only read it), and scaled down together past the side's budget.
    P._chance = {};
    for (const [side, kinds] of Object.entries(PROC_KINDS)) {
      let sum = 0;
      for (const k of kinds) if (P[k]) sum += (P._chance[k] = procChance(k, P[k]));
      if (sum > PROC_BUDGET[side]) for (const k of kinds) if (P[k]) P._chance[k] *= PROC_BUDGET[side] / sum;
    }
    return P;
  }

  /** The equipped glyphs and charm's effective numbers for one kind. */
  effectText(kind) {
    const P = this.power();
    return fxText(kind, P[kind] || 0, P._chance[kind]);
  }

  /** The kinds up now with their power and what it does, strongest first (stat sheet, bind window). */
  summary() {
    const P = this.power();
    return Object.keys(GLYPH_KINDS).filter((k) => P[k]).sort((a, b) => P[b] - P[a])
      .map((k) => ({ kind: k, name: GLYPH_KINDS[k].name, side: GLYPH_KINDS[k].side, power: P[k], capped: P[k] >= POWER_CAP, text: this.effectText(k) }));
  }

  // ---------------- Binding ----------------
  /** Why `glyph` (an item id) can't go into socket `socket` of `id` now, or ''. */
  whyNot(id, glyph, socket = null) {
    const g = parseGlyph(glyph), side = gearSide(id);
    if (!side) return 'That can\'t take a glyph.';
    if (!g) return 'That isn\'t a glyph.';
    if (GLYPH_KINDS[g.kind].side !== side) return side === 'offence' ? `Weapons and jewellery take ${sideNames('offence', 'and')} glyphs.` : `Armour takes ${sideNames('defence', 'and')} glyphs.`;
    const T = GLYPH_TIERS[g.t - 1];
    if (this.game.skills.level('enchanting') < T.level) return `You need Enchanting ${T.level} to bind a tier ${T.n} glyph.`;
    if (!this.game.inventory.has(glyph)) return 'You don\'t have that glyph with you.';
    const n = socketCount(this.game, id);
    if (socket != null && (socket < 0 || socket >= n)) return 'That socket isn\'t open yet.';
    return '';
  }

  /** Bind `glyph` into a socket of `id` (the first empty one, or `socket`, replacing
   *  what is there). Returns true if it bound. */
  bind(id, glyph, socket = null) {
    const why = this.whyNot(id, glyph, socket);
    if (why) { this.game.msg(why, 'system'); return false; }
    const g = parseGlyph(glyph), list = (this.glyphs[id] ||= []);
    const n = socketCount(this.game, id);
    if (socket == null) socket = list.length < n ? list.length : 0;
    socket = Math.min(socket, list.length);   // sockets fill in order
    const old = list[socket];
    // A higher tier of the same kind keeps the old glyph's empowerment.
    const e = old && old.k === g.kind && g.t >= old.t ? old.e : 0;
    this.game.inventory.remove(glyph, 1);
    list[socket] = { k: g.kind, t: g.t, e };
    const name = getItem(id).name, K = GLYPH_KINDS[g.kind];
    this.game.msg(old ? `The ${glyphLabel(old)} glyph fades as ${getItem(glyph).name} binds to your ${name}.`
      : `${getItem(glyph).name} binds to your ${name}: ${fxText(g.kind, glyphPower(g.t, e))}.`, 'level');
    this._flair(K.color, 14);
    this.game.bus?.emit('sfx', 'make:enchanting');
    this._changed();
    return true;
  }

  /** Empower the glyph in socket `socket` of `id` (+1, up to +3), for arcane shards. */
  empower(id, socket) {
    const g = this.on(id)[socket];
    if (!g) return false;
    if (g.e >= MAX_EMPOWER) { this.game.msg('That glyph is as strong as it gets.', 'system'); return false; }
    const cost = empowerCost(g.t, g.e);
    if (this.game.inventory.count(SHARD) < cost) { this.game.msg(`Empowering it takes ${cost} arcane shard${cost === 1 ? '' : 's'}. Bosses and champions drop them.`, 'system'); return false; }
    this.game.inventory.remove(SHARD, cost);
    g.e++;
    this.game.msg(`Your ${getItem(id).name}'s glyph glows brighter: ${glyphLabel(g)}.`, 'level');
    this._flair(GLYPH_KINDS[g.k].hi, 18);
    this._changed();
    return true;
  }

  /** Lift the glyph out of socket `socket` of `id` whole (back to your pack, its
   *  empowerment lost), for shards. */
  lift(id, socket) {
    const g = this.on(id)[socket];
    if (!g) return false;
    const cost = liftCost(g.t), gid = glyphId(g.k, g.t);
    if (this.game.inventory.count(SHARD) < cost) { this.game.msg(`Lifting it out whole takes ${cost} arcane shard${cost === 1 ? '' : 's'}.`, 'system'); return false; }
    if (this.game.inventory.canAdd(gid, 1) <= 0) { this.game.msg('Your inventory is too full.', 'system'); return false; }
    this.game.inventory.remove(SHARD, cost);
    this.game.inventory.add(gid, 1);
    this._take(id, socket);
    this.game.msg(`You ease the ${getItem(gid).name} out of your ${getItem(id).name}.`);
    return true;
  }

  /** Shatter the glyph in socket `socket` of `id`: free, and the glyph is gone. */
  shatter(id, socket) {
    const g = this.on(id)[socket];
    if (!g) return false;
    this._take(id, socket);
    this.game.msg(`The ${glyphLabel(g)} glyph on your ${getItem(id).name} shatters into motes of light.`);
    this._flair('#ffffff', 6);
    return true;
  }

  /** Turn the glyph in socket `socket` of `id` into another kind of its side, keeping its tier and empowerment. */
  transmute(id, socket, kind) {
    const g = this.on(id)[socket], K = GLYPH_KINDS[kind];
    if (!g || !K || kind === g.k) return false;
    if (K.side !== GLYPH_KINDS[g.k].side) { this.game.msg(`${K.name} glyphs don't go on that.`, 'system'); return false; }
    const c = transmuteCost(g.t);
    if (this.game.inventory.count(SHARD) < c.shards || this.game.inventory.count(ESSENCE) < c.essence) {
      this.game.msg(`Transmuting it takes ${c.shards} arcane shard${c.shards === 1 ? '' : 's'} and ${c.essence} rune essence.`, 'system'); return false;
    }
    this.game.inventory.remove(SHARD, c.shards);
    this.game.inventory.remove(ESSENCE, c.essence);
    const was = glyphLabel(g);
    g.k = kind;
    this.game.msg(`Your ${was} glyph swirls and settles as ${glyphLabel(g)}.`, 'level');
    this._flair(K.color, 14);
    this._changed();
    return true;
  }

  _take(id, socket) {
    const list = this.on(id);
    list.splice(socket, 1);
    if (!list.length) delete this.glyphs[id];
    this._changed();
  }

  _flair(color, n) {
    const g = this.game, p = g.player;
    g.spawnSparkle?.(p, color, n);
    const c = p?.renderCenter ? p.renderCenter() : null;
    if (c && g.effects) g.effects.push({ type: 'ring', x: c.x, y: c.y - 8, color, life: 520, maxLife: 520, r0: 6, r1: 30 });
  }

  // ---------------- Charms ----------------
  /** Snap the charm in bag slot `index`. */
  useCharm(index) {
    const s = this.game.inventory.slotAt(index), c = s && parseCharm(s.id);
    if (!c) return false;
    this.game.inventory.removeAt(index, 1);
    const was = this.charm;
    this.charm = { id: s.id, kind: c.kind, tier: c.grade.tier, ms: CHARM_MS };
    this._fx = null;
    const K = GLYPH_KINDS[c.kind];
    this.game.msg(`${was ? `Your ${getItem(was.id).name.toLowerCase()} fades. ` : ''}You snap the ${getItem(s.id).name.toLowerCase()} for ${CHARM_MS / 60000} minutes. ${this.effectText(c.kind)}.`, 'level');
    this._flair(K.color, 12);
    glyphNote(this.game,this.game.player,c.kind);
    this.game.bus?.emit('sfx', 'interact:potion');
    this.game.bus?.emit('potions');
    this.game.bus?.emit('enchanting');
    return true;
  }

  // ---------------- Every tick ----------------
  tick() {
    const g = this.game;
    if (this.charm && (this.charm.ms -= TICK_MS) <= 0) {
      g.msg(`Your ${getItem(this.charm.id).name.toLowerCase()} has worn off.`, 'system');
      this.charm = null; this._fx = null;
      g.bus?.emit('potions');
    }
    for (const npc of this._burning) this._expireBurns(npc);
    // Renewal: life mends on its own while you fight.
    const P = this.power(), p = g.player;
    if (P.renewal && p?.alive) {
      const max = g.maxHp();
      if (p.hp < max && g._inCombat?.()) {
        this._mend += max * GLYPH_FX.renewal.per * P.renewal;
        const heal = Math.floor(this._mend);
        if (heal > 0) { this._mend -= heal; p.hp = Math.min(max, p.hp + heal); g.bus?.emit('hp'); }
      } else this._mend = 0;
    }
    // Tide: Faith fills on its own while you fight (prayer gear quickens it, as it does all Faith).
    if (P.tide && p?.alive && g._inCombat?.()) gainFaith(g, GLYPH_FX.tide.per * P.tide);
  }

  // ---------------- Ember's burns and Venom's poison ----------------
  /** Add a glyph stack that deals damage on later player hits until it expires. */
  burn(npc, damage, kind = 'ember') {
    this._expireBurns(npc);
    const F = GLYPH_FX[kind], key = DOTS[kind].list, list = npc[key] || (npc[key] = []);
    list.push({ damage, until: this.game.playMs + F.secs * 1000 });
    if (list.length > F.stacks) list.sort((a, b) => b.damage - a.damage).length = F.stacks;
    if (list.length === 1) {
      this.game.spawnSparkle?.(npc, GLYPH_KINDS[kind].color, 5);
      if (kind === 'venom') this.game.addHitsplat?.(npc, 0, { text: 'Poisoned!', tint: GLYPH_KINDS.venom.color });
    }
    this._burning.add(npc);
    glyphNote(this.game,npc,kind);
  }

  _expireBurns(npc) {
    let active = false;
    for (const [, D] of DOT_KINDS) {
      if (npc.alive && npc.hp > 0 && npc[D.list] && expireDamageStacks(npc[D.list], this.game.playMs)) active = true;
      else { npc[D.list] = null; npc[D.rest] = 0; }
    }
    if (!active) this._burning.delete(npc);
  }

  /** Pay out active glyph damage and carry fractions until the next hit. */
  triggerBurns(npc, count) {
    if (!this._burning.has(npc)) return 0;
    this._expireBurns(npc);
    let dealt = 0;
    for (const [kind, D] of DOT_KINDS) {
      const list = npc[D.list];
      if (!list || npc.hp <= 0) continue;
      const base = list.reduce((total, stack) => total + stack.damage, 0);
      const sum = base * count + (npc[D.rest] || 0);
      const damage = Math.floor(sum);
      npc[D.rest] = sum - damage;
      dealt += this.game._applyAttackDot(npc, damage, GLYPH_KINDS[kind].color);
    }
    return dealt;
  }

  // ---------------- Saves ----------------
  serialize() {
    const glyphs = {};
    for (const [id, l] of Object.entries(this.glyphs)) if (l.length) glyphs[id] = l.map((g) => ({ ...g }));
    return { glyphs, charm: this.charm ? { ...this.charm } : null, shardsFound: this.shardsFound };
  }

  /** Older saves have none: no glyphs, no charm. Anything that no longer makes sense is dropped. */
  load(d) {
    this.glyphs = {}; this.charm = null; this._fx = null;
    if (!d || typeof d !== 'object') return;
    for (const [id, l] of Object.entries(d.glyphs || {})) {
      if (!Array.isArray(l) || !gearSideSafe(id)) continue;
      const side = gearSideSafe(id);
      const ok = l.filter((g) => g && GLYPH_KINDS[g.k]?.side === side && Number.isInteger(g.t) && g.t >= 1 && g.t <= GLYPH_TIERS.length)
        .slice(0, 2).map((g) => ({ k: g.k, t: g.t, e: Math.max(0, Math.min(MAX_EMPOWER, Math.floor(g.e) || 0)) }));
      if (ok.length) this.glyphs[id] = ok;
    }
    const c = d.charm, pc = c && parseCharm(c.id);
    if (pc && typeof c.ms === 'number' && c.ms > 0) this.charm = { id: c.id, kind: pc.kind, tier: pc.grade.tier, ms: Math.min(CHARM_MS, c.ms) };
    this.shardsFound = typeof d.shardsFound === 'number' && d.shardsFound > 0 ? Math.floor(d.shardsFound) : 0;
  }
}
function gearSideSafe(id) { try { return gearSide(id); } catch { return null; } }
// The damage-over-time kinds and where each keeps its doses on a foe.
const DOTS = { ember: { list: '_emberBurns', rest: '_emberRest' }, venom: { list: '_venomDoses', rest: '_venomRest' } };
const DOT_KINDS = Object.entries(DOTS);

/** What a stat kind adds now where game.js works the stat out: Precision's crit
 *  chance (a fraction), Sunder's armour pierce (points), Gale's attack speed (%)
 *  and Swiftfoot's movement speed (%). 0 with none bound. */
export function glyphMod(game, kind) {
  const p = game.enchanting?.power()[kind];
  return p ? p * GLYPH_FX[kind].per : 0;
}

// ---------------- In a fight ----------------
// Only signal a resolved effect. Repeated stacks and rapid extra attacks
// share a marker. The renderer does not roll against glyph chances again.
function glyphNote(game,entity,kind) {
  if(!entity||!game.camera?.view3d||!game.effects||game.skipPresentation||game.backgroundProgress||game._instantSkill)return;
  let slot=0;
  for(let i=game.effects.length-1;i>=0;i--){
    const e=game.effects[i];
    if(e.type!=='glyphNote'||e.entity!==entity||e.life<=0)continue;
    if(e.kind===kind)return;
    slot|=1<<e.slot;
  }
  const free=[0,1,2,3].find(i=>(slot&(1<<i))===0);
  if(free==null)return;
  const fx={type:'glyphNote',entity,kind,...center(entity),slot:free,life:567,maxLife:567};
  game.effects.push(fx);
  return fx;
}
const center = (e) => (e?.renderCenter ? e.renderCenter() : { x: (e?.x || 0) * TILE + TILE / 2, y: (e?.y || 0) * TILE + TILE / 2 });

/** A blow of yours (`dmg`, in the foe's own units) has landed on `npc`: Ember,
 *  Frost and Storm have their chance. Area hits and burns don't set them off. */
export function onPlayerHit(game, npc, dmg) {
  const P = game.enchanting?.power();
  if (!P?._off || !(dmg > 0) || !npc.alive) return;
  const C = P._chance;
  if (P.ember && npc.hp > 0 && roll() < C.ember) game.enchanting.burn(npc, dmg * GLYPH_FX.ember.share * P.ember / GLYPH_FX.ember.secs);
  if (P.frost) {
    const F = GLYPH_FX.frost;
    // Brittle: a chilled foe takes a little more from every blow.
    if (npc.slowTicks > 0 && npc.hp > 0) {
      const extra = Math.round(dmg * F.brittle * P.frost);
      if (extra >= 1) { npc.takeDamage(Math.min(npc.hp, extra)); game.addHitsplat?.(npc, extra, { tint: GLYPH_KINDS.frost.color, aoe: true }); }
    }
    if (roll() < C.frost && npc.hp > 0) {
      game._slowFoe?.(npc, F.ticks + Math.round(P.frost / 3));
      if(npc.slowTicks>0)glyphNote(game,npc,'frost');
    }
  }
  if (P.storm && npc.hp > 0 && roll() < C.storm) storm(game, npc, Math.max(1, Math.round(dmg * GLYPH_FX.storm.share * P.storm)));
  if (P.venom && npc.hp > 0 && roll() < C.venom) game.enchanting.burn(npc, dmg * GLYPH_FX.venom.share * P.venom / GLYPH_FX.venom.secs, 'venom');
  // Echo: the blow rings out again, a violet ring round the foe.
  if (P.echo && npc.hp > 0 && roll() < C.echo) {
    glyphNote(game,npc,'echo');
    const d = Math.min(npc.hp, Math.max(1, Math.round(dmg * GLYPH_FX.echo.share))), col = GLYPH_KINDS.echo.color;
    npc.takeDamage(d);
    game.addHitsplat?.(npc, d, { tint: col, aoe: true });
    if (!game._instantSkill && game.effects) {
      const a = center(npc);
      game.effects.push({ type: 'ring', x: a.x, y: a.y - 8, color: col, life: 420, maxLife: 420, r0: 10, r1: 26 });
    }
    if (npc.hp <= 0) game.killNpc?.(npc);
  }
  // Leech: mend a share of the blow, in your own life's units (a hit on a big
  // monster counts at its real size), the fraction carried to the next blow.
  const p = game.player, en = game.enchanting;
  if (P.leech && p?.alive) {
    en._leech += dmg * (npc.def?.hpScale || 1) * GLYPH_FX.leech.per * P.leech;
    const heal = Math.floor(en._leech), max = game.maxHp();
    if (heal > 0) {
      en._leech -= heal;
      if (p.hp < max) { p.hp = Math.min(max, p.hp + heal); game.bus?.emit('hp'); }
    }
  }
}

/** Storm's spark: `spark` on the foe, the same (in its own units) on the
 *  nearest other foe within reach, and a flash between them. */
function storm(game, npc, spark) {
  const col = GLYPH_KINDS.storm.color;
  const arc=glyphNote(game,npc,'storm');
  npc.takeDamage(Math.min(npc.hp, spark));
  game.addHitsplat?.(npc, spark, { tint: col, aoe: true });
  if (!game._instantSkill && game.effects) {
    const a = center(npc);
    game.effects.push({ type: 'ring', x: a.x, y: a.y - 8, color: col, life: 360, maxLife: 360, r0: 4, r1: 22 });
  }
  let other = null, bd = Infinity;
  for (const n of game.nearbyNpcs?.() || []) {
    if (Math.abs(n.x - npc.x) > 4 || Math.abs(n.y - npc.y) > 4) continue;
    if (n === npc || !n.alive || !n.attackable || n.ally || n.temporary || n.hp <= 0) continue;
    const d = chebyshev(n.x, n.y, npc.x, npc.y) - (n.target === game.player ? 0.5 : 0);
    if (d > GLYPH_FX.storm.tiles || d >= bd || game._aoeSpares?.(n)) continue;
    bd = d; other = n;
  }
  if (!other) return;
  if(arc)arc.jump=other;
  const d = Math.min(other.hp, game._aoeShare ? game._aoeShare(spark, npc, other) : spark);
  other.takeDamage(d);
  game.addHitsplat?.(other, d, { tint: col, aoe: true });
  if (!game._instantSkill) game.spawnSparkle?.(other, col, 4);
  if (!other.target) other.target = game.player;
  if (other.hp <= 0) game.killNpc?.(other);
}

/** A blow for `dmg` (after your other guards; `blow` as it came) is about to
 *  land on you from `npc`: Ward (and, from a boss or champion, Bulwark) softens
 *  it, Thorns strikes some back, and Riposte and Quake have their chance.
 *  Returns what gets through. */
export function onPlayerHurt(game, npc, dmg, blow = dmg) {
  const P = game.enchanting?.power();
  if (!P?._def) return dmg;
  if (P.ward && dmg > 0) dmg = Math.floor(dmg * (1 - GLYPH_FX.ward.per * P.ward));
  if (P.bulwark && dmg > 0 && (npc?.def?.boss || npc?.champion)) dmg = Math.floor(dmg * (1 - GLYPH_FX.bulwark.per * P.bulwark));
  if (P.thorns && blow > 0 && npc?.alive && npc.hp > 0) {
    const back = Math.max(1, Math.round(blow * GLYPH_FX.thorns.per * P.thorns / (npc.def?.hpScale || 1)));
    npc.takeDamage(Math.min(npc.hp, back));
    game.addHitsplat?.(npc, back, { tint: GLYPH_KINDS.thorns.color, aoe: true });
    if (npc.hp <= 0) game.killNpc?.(npc);
  }
  const C = P._chance;
  // Riposte: you strike straight back.
  if (P.riposte && blow > 0 && npc?.alive && npc.hp > 0 && roll() < C.riposte) {
    const F = GLYPH_FX.riposte, back = Math.max(1, Math.round(blow * (F.share + F.sharePer * P.riposte) / (npc.def?.hpScale || 1)));
    npc.takeDamage(Math.min(npc.hp, back));
    game.addHitsplat?.(npc, back, { tint: GLYPH_KINDS.riposte.color, aoe: true });
    game.addHitsplat?.(game.player, 0, { text: 'Riposte!' });
    glyphNote(game,npc,'riposte');
    game.spawnSparkle?.(npc, GLYPH_KINDS.riposte.color, 4);
    if (npc.hp <= 0) game.killNpc?.(npc);
  }
  if (P.quake && blow > 0 && roll() < C.quake) quake(game, blow, P.quake);
  return dmg;
}

/** Quake: the ground shakes round you. Every foe within reach takes a share of
 *  the blow (in its own units) and, unless it is a boss, is stunned a moment. */
function quake(game, blow, power) {
  glyphNote(game,game.player,'quake');
  const F = GLYPH_FX.quake, p = game.player, col = GLYPH_KINDS.quake.color, c = center(p);
  if (game.effects) game.effects.push({ type: 'ring', x: c.x, y: c.y - 4, color: col, life: 520, maxLife: 520, r0: 8, r1: 44 });
  game.addHitsplat?.(p, 0, { text: 'Quake!' });
  const ticks = F.ticks + Math.floor(power / 5);
  for (const n of game.nearbyNpcs?.() || []) {
    if (!n.alive || !n.attackable || n.ally || n.temporary || n.hp <= 0) continue;
    if (chebyshev(n.x, n.y, p.x, p.y) > F.tiles || game._aoeSpares?.(n)) continue;
    const d = Math.min(n.hp, Math.max(1, Math.round(blow * F.share * power / (n.def?.hpScale || 1))));
    n.takeDamage(d);
    game.addHitsplat?.(n, d, { tint: col, aoe: true });
    if (!n.def?.boss) {
      n.windup = 0;
      staggerFoe(n, ticks * 2);
      game.addHitsplat?.(n, 0, { text: 'Stunned!' });
    }
    if (!n.target) n.target = p;
    if (n.hp <= 0) game.killNpc?.(n);
  }
}

// ---------------- Arcane shards ----------------
/** The arcane shards a kill leaves, as loot lines ([[SHARD, n, rarity]] or []):
 *  every boss a few (more for a later boss and a longer siege), a champion now
 *  and then, and a strong ordinary monster rarely. */
export function shardLoot(game, def, npc, siege = 1) {
  const lvl = def.tierLevel || def.level || 1;
  let n = 0, rarity = 'rare';
  if (def.boss) { n = Math.round((2 + Math.floor(roll() * 3) + Math.floor(lvl / 150)) * siege); rarity = 'epic'; }
  else if (npc?.champion) n = roll() < combatDropChance(0.35) ? 1 : 0;
  else if (lvl >= 40) n = roll() < combatDropChance(0.004) ? 1 : 0;
  if (n > 0 && game?.enchanting) game.enchanting.shardsFound += n;
  return n > 0 ? [[SHARD, n, rarity]] : [];
}
