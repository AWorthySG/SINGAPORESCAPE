// A combo follows the original ability slots regardless of remapped keys.
// The skill kit is available from level one, before choosing a specialisation.
import { TICK_MS } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { AWAKENINGS, skillKey } from '../data/awakenings.js';
import { CLASSIC_COMBOS } from '../data/classicCombos.js';
import { PROFESSION_COMBOS } from '../data/professionCombos.js';
import { MAX_SP } from './skillTiming.js';
import { perfectFinish } from './battleTiming.js';

export const MANUAL_COMBO_MS = 4800;
const BONUS_SP = 10;
const routes = { ...CLASSIC_COMBOS, ...PROFESSION_COMBOS };
const guides = new Map();

// Sample the situation at release, before the skill's heal, guard or hit.
// These same rules light up the corresponding choice on the action bar.
const moved = (g, s) => s.moved || s.x !== g.player.x || s.y !== g.player.y;
const distance = (g, n) => chebyshev(g.player.x, g.player.y, n.x, n.y);
const conditions = {
  quick: ['Finish within 2s', (g, s) => s.ms >= MANUAL_COMBO_MS - 2000],
  moved: ['Move at least one tile', moved],
  still: ['Hold your ground', (g, s) => !moved(g, s)],
  near: ['Within 2 tiles', (g, s, n) => n && distance(g, n) <= 2],
  far: ['At least 3 tiles away', (g, s, n) => n && distance(g, n) >= 3],
  wounded: ['Foe at 50% life or less', (g, s, n) => n && n.hp <= n.maxHp * .5],
  healthy: ['At least 75% life', g => g.player.hp >= g.maxHp() * .75],
  hurt: ['At 60% life or less', g => g.player.hp <= g.maxHp() * .6],
  danger: ['Foe winding up', (g, s, n) => n?.windup > 0],
  guard: ['While braced', g => g.braceTicks > 0],
  same: ['Keep the same target', (g, s, n) => n && s.foe === n],
  switch: ['Switch targets', (g, s, n) => n && s.foe && s.foe !== n],
};

// Reward amounts for a link, finish and boosted finish respectively.
// Timed effects use the same modifier units as the class buff system.
const rewards = {
  power:     ['dmg', 'damage', 6, 14, 21],
  pierce:    ['pierce', 'armour pierce', 8, 16, 24],
  precision: ['crit', 'crit chance', 5, 10, 15],
  haste:     ['haste', 'attack speed', 8, 18, 27],
  leech:     ['lifesteal', 'lifesteal', 2, 4, 6],
  thorns:    ['thorns', 'damage reflected', 12, 24, 36],
  ward:      ['reduce', 'damage reduction', 6, 12, 18],
  evade:     ['dodge', 'dodge chance', 5, 10, 15],
  mend:      [null, 'life', 3, 6, 9],
  focus:     [null, 'SP', 6, 12, 18],
  recycle:   [null, 'opener cooldown', 2, 4, 6],
  special:   [null, 'special energy', 5, 10, 15],
};

function prize(type, rank) {
  const [stat, label, ...amounts] = rewards[type];
  const amount = amounts[rank], ticks = rank ? 10 : 8;
  const sp = (type === 'focus' ? amount : 0) + (rank === 2 ? BONUS_SP : 0);
  let text = '+' + amount + '% ' + label;
  if (stat) text += ' · ' + ticks * TICK_MS / 1000 + 's';
  if (type === 'recycle') text = '−' + amount * TICK_MS / 1000 + 's ' + label;
  if (sp) text = (type === 'focus' ? '' : text + ' · ') + '+' + sp + ' SP';
  return { type, stat, amount, ticks, sp, text };
}

// Cache static descriptions, never a player's cooldowns or conditions.
export function comboGuide(game, cls = game.jobClass) {
  if (guides.has(cls)) return guides.get(cls);
  const kit = AWAKENINGS[cls]?.[0];
  if (!kit || !routes[cls]) return [];
  const skill = key => kit.skills[skillKey(key)];
  const finish = (key, name, type, trigger) => {
    const normal = prize(type, 1), enhanced = prize(type, 2);
    const [condition, check] = conditions[trigger];
    return { skill: skill(key), name, condition, check, normal, enhanced,
      reward: normal.text, bonus: enhanced.text };
  };
  const rows = routes[cls].map(([pair, type, k1, name1, type1, when1, k2, name2, type2, when2]) => {
    const effect = prize(type, 0);
    return { opener: skill(pair[0]), link: skill(pair[1]), effect, reward: effect.text,
      finishes: [finish(k1, name1, type1, when1), finish(k2, name2, type2, when2)] };
  });
  guides.set(cls, rows);
  return rows;
}

function applyPrize(game, effect, name, row, id) {
  const { type, amount, stat, ticks, sp } = effect;
  if (stat) {
    const value = stat === 'pierce' || stat === 'haste' ? amount : amount / 100;
    game.stackBuffs[id] = { id, name, until: game.tickCount + ticks, [stat]: value };
  } else if (type === 'mend') {
    const max = game.maxHp();
    game.player.hp = Math.min(max, game.player.hp + Math.max(1, Math.round(max * amount / 100)));
    game.bus.emit('hp');
  } else if (type === 'special') {
    game.specEnergy = Math.min(100, game.specEnergy + amount);
    game.bus.emit('spec');
  } else if (type === 'recycle') {
    const opener = row.opener.id;
    if (game.abilityCd[opener] > amount) game.abilityCd[opener] -= amount;
    else {
      delete game.abilityCd[opener];
      delete game.abilityDuration[opener];
    }
  }
  if (sp) game.skillPoints = Math.min(MAX_SP, game.skillPoints + sp);
}

export function resetManualCombo(game) {
  game.manualCombo = null;
  game._manualArm = null;
  if (game.stackBuffs) {
    delete game.stackBuffs.manualLink;
    delete game.stackBuffs.manualFinish;
  }
}

export function manualComboPending(game) {
  const s = game.manualCombo;
  return !!s && (s.stage === 'link' || s.rows.length > 0) && !game.backgroundProgress;
}

export function autoClassCombos(game) {
  return game.autoBattle && game.autoCfg.abilities && game.autoCfg.combos !== false
    && !game.arenaDuel && !game.pvpScene;
}

// Catch-up advances the same paid skills and windows as live Auto Battle.
// Manual-only chains still clear when the player leaves the game.
const inactive = game => game.arenaDuel || game.pvpScene || !game.player.alive
  || (game.backgroundProgress && !autoClassCombos(game));

function openings(game, ab, previous = null) {
  // A boosted finish can double as the opener of a different pair.
  // Don't offer an extension if its second action can't recover in time.
  return comboGuide(game).filter(r => r !== previous && r.opener.id === ab.id && game.abilityUnlocked(r.link)
    && (!previous || (game.abilityCd[r.link.id] || 0) * TICK_MS < MANUAL_COMBO_MS));
}

// The same clock as casts. A step out and back counts as movement even if
// the player finishes on the original tile.
export function elapseManualCombo(game, ms) {
  const s = game.manualCombo;
  if (!s) return false;
  if (inactive(game) || s.cls !== game.jobClass) {
    resetManualCombo(game);
    return true;
  }
  const before = s.ms;
  s.ms -= ms;
  if (s.ms <= 0) {
    game.manualCombo = null;
    return true;
  }
  if (s.stage === 'link') s.moved = moved(game, s);
  return Math.ceil(before / 200) !== Math.ceil(s.ms / 200);
}

// Only a paid use counts. The strike on a guard, additional projectiles,
// off-hand hits and Auto Battle's previews cannot advance a second time.
export function advanceManualCombo(game, ab, foe) {
  if (inactive(game) || ab.kind === 'passive') return;
  const cls = game.jobClass, kit = AWAKENINGS[cls]?.[0];
  if (!kit || kit.style !== game.combatMode() || ab.key === 'V' || kit.skills[ab.key]?.id !== ab.id) return;
  const s = game.manualCombo?.cls === cls ? game.manualCombo : null;
  if (s?.stage === 'link') {
    const finish = s.row.finishes.find(f => f.skill.id === ab.id);
    if (finish) {
      const boosted = !!finish.check(game, s, foe);
      const effect = boosted ? finish.enhanced : finish.normal;
      applyPrize(game, effect, finish.name, s.row, 'manualFinish');
      if (boosted && s.ms >= MANUAL_COMBO_MS - 2000) perfectFinish(game, finish.name);
      const rows = boosted ? openings(game, ab, s.row) : [];
      game.manualCombo = { cls, stage: 'finish', at: game.playMs, ms: rows.length ? MANUAL_COMBO_MS : 2400,
        rows, skill: ab, label: finish.name, boosted, reward: effect.text };
      if (!game.skipPresentation && !game.backgroundProgress) {
        if (boosted) game.bus.emit('comboBoost');
        game.addHitsplat(game.player, 0, { text: (boosted ? '★ ' : '') + finish.name, tint: boosted ? '#ffd24a' : '#77edcd' });
        game.msg(finish.name + ' · ' + effect.text, 'combat');
      }
      return;
    }
  } else if (s?.rows) {
    const row = s.rows.find(r => r.link.id === ab.id);
    if (row) {
      game.manualCombo = { cls, stage: 'link', ms: MANUAL_COMBO_MS, row, foe,
        x: game.player.x, y: game.player.y, moved: false, label: ab.name, reward: row.reward };
      applyPrize(game, row.effect, ab.name + ' combo', row, 'manualLink');
      return;
    }
  }
  // An unexpected key can start its own route immediately, so changing
  // tactics mid-fight never requires waiting for the window to expire.
  const rows = openings(game, ab);
  game.manualCombo = rows.length ? { cls, stage: 'open', ms: MANUAL_COMBO_MS, rows, label: ab.name } : null;
}

export function manualComboCue(game) {
  const s = game.manualCombo;
  if (!s || s.cls !== game.jobClass || game.arenaDuel || !game.player.alive || game.backgroundProgress) return null;
  const foe = game._classAbilityTarget();
  const options = s.rows
    ? s.rows.map(r => ({ skill: r.link, name: '', reward: r.reward, effect: r.effect, condition: '', boosted: false, bonus: '' }))
    : s.row.finishes.filter(f => game.abilityUnlocked(f.skill))
      .map(f => {
        const boosted = !!f.check(game, s, foe);
        return { skill: f.skill, name: f.name, reward: f.reward, condition: f.condition,
          boosted, bonus: f.bonus, effect: boosted ? f.enhanced : f.normal };
      });
  return { stage: s.stage, ms: s.ms, options, skill: s.skill, label: s.label, reward: s.reward || '', boosted: !!s.boosted };
}
