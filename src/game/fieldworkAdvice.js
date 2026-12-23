import { realNow } from '../core/loop-controller.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { FIELD_MATERIALS, FIELDWORK_COST } from '../data/fieldMaterials.js';
import { materialGearId } from '../data/fieldFittings.js';
import { getItem } from '../data/items.js';
import { previewView } from './bestpick.js';
import { hitChance, npcAttackVsPlayer } from './combat.js';
import { glyphMod } from './enchanting.js';
import { gearRequirements } from './gearcomparison.js';
import { measureDps, tryOn } from './gearscore.js';
import { adviceFoe } from './glyphAdvice.js';

// Combat can continue while the panel is open. Lock in levels and short
// buffs once so a buff expiring mid-scan can't favour the first few finds.
function combatView(game) {
  const view = previewView(game);
  view.skills = Object.assign(Object.create(game.skills), { xp: { ...game.skills.xp }, _lvl: {} });
  view.player = Object.assign(Object.create(game.player), { hp: game.player.hp });
  view.attrs = { ...game.attrs };
  view.burstZeal = game.burstZeal;
  view.jobClass = game.jobClass;
  view.tickCount = game.tickCount;
  view.buff = game.buff;
  view.stackBuffs = { ...game.stackBuffs };
  view.potions = { ...game.potions };
  view.meal = game.meal;
  view.activePrayers = new Set(game.activePrayers);
  view._perkLast = {};
  return view;
}

// Effective HP against basic attacks. Enemy damage and non-gear reductions
// are common to the comparisons. Lifesteal breaks ties rather than assuming
// a player can always attack while taking damage.
function resilience(game, foe, elite) {
  const { atkRoll, defRoll } = npcAttackVsPlayer(foe, game.skills, game.equipment, game.player.style);
  const hit = hitChance(atkRoll, defRoll * game.prayerMult().def);
  const taken = (1 - glyphMod(game, 'ward')) * (elite ? 1 - glyphMod(game, 'bulwark') : 1);
  return game.maxHp() / Math.max(1e-9, hit * taken);
}

// Score every design once, on a private outfit. A bag item is compared
// with its own current version in the same hand, never with unrelated gear.
// The UI can yield between trials and cancel when the player moves on.
export async function fieldworkAdvice(game, piece, nextFrame) {
  const { id, quality } = piece, item = getItem(id), base = item.fieldBase || id;
  const slot = piece.slot || (item.equip.slot === 'weapon' && game.goesOffhand(id) ? 'shield' : item.equip.slot);
  const checks = gearRequirements(game, item, slot, game.equipment.get('weapon'));
  const blocked = checks.find(check => !check.met && !check.detail);
  if (!piece.slot && blocked) return { unavailable: blocked.label.replace(/^Can wield /, 'Requires proficiency with ') };
  const view = combatView(game);
  const target = game.player.target?.alive && game.player.target.def?.attackable ? game.player.target : null;
  const elite = !!(target?.def.boss || target?.champion);
  const foe = adviceFoe(view, target);
  const purpose = elite ? 'bosses' : target ? 'packs' : 'general';
  const score = gear => tryOn(view, slot, gear, quality, () => ({
    material: getItem(gear).fieldMaterial || null,
    offence: measureDps(view, purpose),
    defence: resilience(view, foe, elite),
    lifesteal: view.equipment.bonuses().lifesteal || 0,
  }));
  const current = score(id), restore = item.fieldBase ? score(base) : null;
  const finds = [];
  let start = realNow();
  for (const find of FIELD_MATERIALS) {
    finds.push(item.fieldMaterial === find.id ? current : score(materialGearId(base, find.id)));
    if (nextFrame && realNow() - start >= 4) {
      if (!await nextFrame()) return null;
      start = realNow();
    }
  }
  return { current, restore, finds, purpose, foe: foe.name, className: CLASS_BY_ID[view.jobClass]?.name,
    requirement: checks.find(check => !check.met)?.label };
}

// Reconsider available pairs when the preview is changed, without rerunning
// combat calculations. Keep an existing fitting on a tie.
export function fieldworkPick(advice, side, bag) {
  const { current, restore, finds } = advice;
  const tie = side === 'offence' ? 'defence' : 'offence';
  function better(a, b) {
    if (!b || a[side] !== b[side]) return !b || a[side] > b[side];
    if (a === current || b === current) return a === current;
    if (side === 'defence' && a.lifesteal !== b.lifesteal) return a.lifesteal > b.lifesteal;
    if (a[tie] !== b[tie]) return a[tie] > b[tie];
    return bag.count(a.material) > bag.count(b.material);
  }
  let best, ready;
  for (const find of finds) {
    if (better(find, best)) best = find;
    if (find !== current && bag.has(find.material, FIELDWORK_COST) && better(find, ready)) ready = find;
  }
  const free = restore && restore[side] > current[side] ? restore : current;
  return { best, free, ready: ready !== best && ready?.[side] > free[side] ? ready : null };
}
