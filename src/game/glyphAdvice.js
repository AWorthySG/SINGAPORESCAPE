// A read-only comparison for the Enchanting windows. Score the change to the
// whole outfit, since the first copy of an effect can beat another stack.
// Offence estimates sustained single-target damage. Defence compares HP kept
// per second against ordinary hits, including a boss or champion if targeted.
import { TICK_MS } from '../config.js';
import { ALL_MONSTER_IDS, getNpc } from '../data/npcs.js';
import { GLYPH_KIND_IDS, GLYPH_KINDS, GLYPH_TIERS, GLYPH_FX as FX, glyphId, parseGlyph } from '../data/enchanting.js';
import { EQUIP_SLOTS } from './equipment.js';
import { gearSide, socketCount } from './enchanting.js';
import { currentDps } from './gearscore.js';
import { critNow, hitRateNow, hitReductionNow } from './statsheet.js';
import { critChanceFactor, danceEvade, hitChance, npcAttackVsPlayer } from './combat.js';
import { dodge as monkDodge } from './monk.js';

const tick = TICK_MS / 1000;
const round = n => Math.round(n * 100) / 100;

// Use an actual monster near your level when you haven't picked a fight.
export function adviceFoe(game, target) {
  let foe = target?.def;
  if (!foe) {
    const level = game.fightLevel();
    for (const id of ALL_MONSTER_IDS) {
      const def = getNpc(id);
      if (!foe || Math.abs(def.level - level) < Math.abs(foe.level - level)) foe = def;
    }
  }
  return foe;
}

function incoming(game, target) {
  const foe = adviceFoe(game, target);
  const { atkRoll, defRoll, max } = npcAttackVsPlayer(foe, game.skills, game.equipment, game.player.style);
  const hit = hitChance(atkRoll, defRoll * game.prayerMult().def);
  const evade = game.combatMode() === 'dance' ? danceEvade(game.skills.agility, game.player.danceStyle) : 0;
  const dodge = Math.min(1, (game.perkMods().dodge || 0) + game.buffMod('dodge') + monkDodge(game));
  const interval = Math.max(2, (foe.attackSpeed || 4) - 2) * tick;
  // Ward rounds down each individual hit. Even Ward I can block a one-point
  // hit outright. Use every small roll and sample larger ranges evenly.
  const min = Math.floor(max / 4), range = max - min + 1, count = Math.min(range, 32);
  const { protect, brace, buff } = hitReductionNow(game);
  const rolls = Array.from({ length: count }, (_, i) => {
    let amount = min + Math.floor((i + 0.5) * range / count);
    for (const cut of [protect, brace, buff]) amount = Math.floor(amount * (1 - cut));
    return game._perkReduce(amount, target);
  });
  return { rolls, weight: hit * (1 - evade) * (1 - dodge) / interval / count };
}

function defensiveScore(p, hp, { rolls, weight }, elite) {
  const ward = FX.ward.per * (p.ward || 0);
  const bulwark = elite ? FX.bulwark.per * (p.bulwark || 0) : 0;
  let damage = 0;
  for (const roll of rolls) damage += Math.floor(Math.floor(roll * (1 - ward)) * (1 - bulwark));
  return hp * FX.renewal.per * (p.renewal || 0) / tick - damage * weight;
}

// Only direct stat changes need another gear calculation. Other effects
// depend on follow-up hits and the chance budget shared across the outfit.
function offenceScorer(game, elite) {
  const cache = new Map();
  return p => {
    const key = [p.precision, p.gale, p.sunder].join('/');
    if (!cache.has(key)) {
      const view = Object.create(game);
      view.enchanting = Object.create(game.enchanting);
      view.enchanting.power = () => p;
      // Treat the glyph as an accessory, so running out of ammunition
      // doesn't make all future damage estimates zero.
      cache.set(key, { base: currentDps(view, elite ? 'bosses' : 'general', 'ring'), hits: hitRateNow(view).perSec });
    }
    const { base, hits } = cache.get(key), c = p._chance;
    let extra = (c.echo || 0) * FX.echo.share + (c.storm || 0) * FX.storm.share * (p.storm || 0);
    for (const k of ['ember', 'venom']) if (p[k]) {
      const f = FX[k], stacks = Math.min(f.stacks, c[k] * hits * f.secs);
      extra += stacks * f.share * p[k] / f.secs;
    }
    if (p.frost) {
      const duration = (FX.frost.ticks + Math.round(p.frost / 3)) * tick;
      extra += (1 - (1 - c.frost) ** (hits * duration)) * FX.frost.brittle * p.frost;
    }
    return base * (1 + extra);
  };
}

// One empty socket gives the same result as any other. If all are occupied,
// compare each replacement with keeping the glyph already there.
function choices(game, side) {
  const ids = new Set(EQUIP_SLOTS.map(slot => game.equipment.get(slot)));
  const filled = [];
  let empty;
  for (const gear of ids) {
    if (gearSide(gear) !== side) continue;
    const lines = game.enchanting.on(gear);
    for (let socket = 0; socket < socketCount(game, gear); socket++) {
      if (!lines[socket]) empty ||= { gear, socket };
      else filled.push({ gear, socket, old: lines[socket] });
    }
  }
  return { filled, empty: empty || (!filled.length ? {} : null) };  // a goal even before owning gear
}

function reason(game, { binding, gear, socket }, gain, hp, hits) {
  const kind = binding.k;
  const estimate = `+${round(100 * gain)}% sustained damage`;
  if (kind === 'precision') {
    // Use the actual replacement, including any existing Precision stack
    // and the glyph power limit. Show the resulting multiplier.
    const before = critNow(game).total;
    const power = game.enchanting.previewPower(gear, socket, binding);
    const after = before + ((power.precision || 0) - (game.enchanting.power().precision || 0)) * FX.precision.per;
    const factor = critChanceFactor(after);
    const effect = factor > 1 ? ` Both crit types deal ×${+factor.toFixed(4)} their usual damage.` : '';
    return `Precision gives you ${round(after * 100)}% crit chance.${effect} Estimated ${estimate}.`;
  }
  const stat = {
    sunder: () => `${round((game.equipment.bonuses('main').pierce || 0) + game.buffMod('pierce') + (game.enchanting.power().sunder || 0) * FX.sunder.per)}% armour pierce`,
    gale: () => `${round(hits)} hits/s now`,
  };
  const saved = round(gain * 60);
  if (kind === 'renewal') return `With ${hp.toLocaleString('en-GB')} max HP, recover about ${saved} more HP/min in combat.`;
  if (kind === 'ward' || kind === 'bulwark') {
    const foe = kind === 'bulwark' ? 'this elite' : 'normal hits';
    return `At Defence ${game.skills.defence}, save about ${saved} HP/min against ${foe}.`;
  }
  const basis = stat[kind]?.() || `${round(hits)} hits/s`;
  const why = { ember: 'trigger burns', venom: 'trigger poison', frost: 'help keep foes chilled' }[kind];
  return why ? `${basis} ${why}. Estimated ${estimate}.` : `At ${basis}, about ${estimate}.`;
}

/** The best next binding on each side, plus an in-pack alternative when
 *  useful. A locked tier is only shown as a future goal for a beginner. */
export function glyphRecommendations(game) {
  if (!game?.enchanting?.previewPower || !game.equipment?.get || !game.player) return null;
  const level = game.skills.level('enchanting');
  const tier = GLYPH_TIERS.filter(T => T.level <= level).at(-1) || GLYPH_TIERS[0];
  const locked = level < tier.level;
  const target = game.player.target?.alive && game.player.target.def?.attackable ? game.player.target : null;
  const elite = !!(target?.def.boss || target?.champion);
  const hp = game.maxHp(), damage = incoming(game, target), hits = hitRateNow(game).perSec;
  const offence = offenceScorer(game, elite);
  const pack = new Map();
  for (const slot of game.inventory.slots) {
    const g = slot && parseGlyph(slot.id);
    if (g && !locked && g.t <= tier.t) pack.set(g.kind, Math.max(g.t, pack.get(g.kind) || 0));
  }

  function pick(side, score) {
    const current = score(game.enchanting.power()), { filled, empty } = choices(game, side);
    let best, ready, keep;
    for (const { gear, socket, old } of empty ? [empty] : filled) {
      for (const kind of GLYPH_KIND_IDS) {
        if (GLYPH_KINDS[kind].side !== side) continue;
        for (const t of new Set([tier.t, pack.get(kind)])) {
          if (!t || (old && (t < old.t || (kind === old.k && t === old.t)))) continue;
          const binding = { k: kind, t, e: old?.k === kind ? old.e : 0 };
          const p = game.enchanting.previewPower(gear, socket, binding);
          const gain = score(p) - current;
          if (!(gain > 1e-9)) continue;
          const candidate = { gain, gear, socket, old, binding };
          if (!best || gain > best.gain) best = candidate;
          if (t === pack.get(kind) && (!ready || gain > ready.gain)) ready = candidate;
        }
      }
    }
    if (!best) {
      for (const { gear, socket, old } of filled) {
        const loss = current - score(game.enchanting.previewPower(gear, socket, null));
        if (!keep || loss > keep.loss) keep = { loss, gear, socket, binding: old };
      }
      if (!keep) return null;
    }
    const chosen = best || keep, { binding } = chosen;
    const id = glyphId(binding.k, binding.t);
    const source = !best ? 'Worn' : locked ? `Unlock at Enchanting ${tier.level}`
      : game.inventory.has(id) ? 'In pack' : game.bank?.count(id) ? 'In bank' : `Recipe · Enchanting ${tier.level}`;
    const gain = best && (side === 'offence' ? best.gain / current : best.gain);
    return { ...chosen, side, id, source, locked, keep: !best,
      ready: ready !== best ? ready : null,
      reason: best ? reason(game, best, gain, hp, hits)
        : 'Keep this glyph. No replacement at your level improves this estimate.' };
  }
  return { offence: pick('offence', offence), defence: pick('defence', p => defensiveScore(p, hp, damage, elite)) };
}
