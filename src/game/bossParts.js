// A part is a secondary objective on an existing foe. The attack still does
// its usual damage. Only new HP lost to a directed hit counts towards a break.
import { raceOf } from '../data/races.js';
import { supplyAtLevel } from '../data/dropEquipment.js';
import { lootTier, rewardLevel } from '../data/combatDrops.js';

// Protection, striking limb and the source of the special attack, in order.
const anatomy = {
  beast:     ['Hide', 'big_bones', 'Jaws', 'bones', 'Throat', 'earth_rune'],
  reptile:   ['Scales', 'lizard_skin', 'Fangs', 'bones', 'Tail', 'water_rune'],
  dragon:    ['Scales', 'dragon_bones', 'Claws', 'big_bones', 'Fire sac', 'fire_rune'],
  aquatic:   ['Scales', 'pearl', 'Jaws', 'bones', 'Fin', 'water_rune'],
  bug:       ['Carapace', 'earth_rune', 'Mandibles', 'mind_rune', 'Feelers', 'nature_rune'],
  avian:     ['Plumage', 'feather', 'Talons', 'bones', 'Wing', 'air_rune'],
  undead:    ['Ribcage', 'big_bones', 'Hands', 'bones', 'Skull', 'death_rune'],
  spirit:    ['Veil', 'air_rune', 'Grasp', 'mind_rune', 'Essence', 'chaos_rune'],
  construct: ['Plating', 'iron_ore', 'Fist', 'coal', 'Core', 'earth_rune'],
  humanoid:  ['Armour', 'iron_ore', 'Weapon', 'iron_bar', 'Charm', 'mind_rune'],
  demon:     ['Hide', 'big_bones', 'Claws', 'fire_rune', 'Horns', 'chaos_rune'],
  flora:     ['Bark', 'oak_logs', 'Roots', 'willow_logs', 'Bloom', 'nature_rune'],
  crab:      ['Shell', 'pearl', 'Pincer', 'fiddler_claw', 'Legs', 'water_rune'],
  turtle:    ['Shell', 'pearl', 'Beak', 'bones', 'Flippers', 'water_rune'],
  jellyfish: ['Bell', 'pearl', 'Tentacle', 'water_rune', 'Stingers', 'chaos_rune'],
  scorpion:  ['Carapace', 'granite', 'Pincers', 'earth_rune', 'Stinger', 'chaos_rune'],
  slime:     ['Membrane', 'water_rune', 'Tendril', 'earth_rune', 'Nucleus', 'nature_rune'],
  primate:   ['Hide', 'big_bones', 'Fists', 'bones', 'Throat', 'earth_rune'],
  bat:       ['Hide', 'big_bones', 'Fangs', 'bones', 'Wing', 'air_rune'],
  boar_king: ['Hide', 'earth_rune', 'Tusks', 'big_bones', 'Snout', 'nature_rune'],
  reservoir_serpent: ['Scales', 'python_skin', 'Fangs', 'big_bones', 'Tail', 'water_rune'],
  mangrove_hydra: ['Scales', 'naga_scale', 'Fangs', 'big_bones', 'Crest', 'nature_rune'],
  merlion: ['Mane', 'granite', 'Jaws', 'pearl', 'Spout', 'water_rune'],
  sentosa_kraken: ['Mantle', 'pearl', 'Tentacles', 'water_rune', 'Ink sac', 'chaos_rune'],
  durian_behemoth: ['Husk', 'earth_rune', 'Spikes', 'oak_logs', 'Seed', 'nature_rune'],
  night_safari_tiger: ['Hide', 'big_bones', 'Claws', 'bones', 'Whiskers', 'tiger_whisker'],
  molten_golem: ['Crust', 'granite', 'Fists', 'coal', 'Furnace', 'fire_rune'],
  rune_golem: ['Plating', 'mithril_ore', 'Fist', 'iron_bar', 'Rune', 'chaos_rune'],
  the_garuda: ['Plumage', 'garuda_plume', 'Talons', 'big_bones', 'Wing', 'air_rune'],
  celestial_garuda: ['Plumage', 'garuda_plume', 'Talons', 'big_bones', 'Wing', 'sapphire'],
};

const plans = new WeakMap();
const thresholds = [0.25, 0.20, 0.15];

function current(npc) {
  const plan = plans.get(npc);
  if (!plan) return;
  // NPC instances can be recycled at a different level or respawn without
  // loot. A fresh elite health ledger invalidates progress from that life.
  if (plan.maxHp !== npc.maxHp || (plan.hit && npc.eliteLowestHp == null && npc.hp === npc.maxHp)) {
    plans.delete(npc);
    return;
  }
  return plan;
}

export function partPlan(game, npc) {
  if (!npc?.alive || !npc.attackable || !game.player?.alive || !(npc.def?.boss || npc.champion)
    || npc.temporary || npc.wave || npc.arenaGhost || npc.ally || npc.townGuard || game.arenaDuel || game.pvpScene) return null;
  const existing = current(npc);
  if (existing) return existing;
  const def = npc.def, id = def.fieldParent || npc.npcId;
  const body = anatomy[id] || anatomy[def.sprite] || anatomy[raceOf(def, id)] || anatomy.beast;
  const boss = !!def.boss;
  const tier = lootTier(rewardLevel(def), boss);
  const signature = boss && (def.ability || def.mechanic);
  const block = signature ? 'Block next ' + (def.ability?.name || def.mechanic || 'special')
    : boss ? 'Block next blow' : 'Block next heavy blow';
  const effects = ['+12 armour pierce', '−25% damage from blows', block];
  const parts = thresholds.map((fraction, i) => {
    const material = body[2 * i + 1];
    const item = supplyAtLevel(material, tier) || 'bones';
    return { name: body[2 * i], item, effect: effects[i], fraction, need: Math.ceil(npc.maxHp * fraction), damage: 0, broken: false };
  });
  const plan = { parts, boss, signature: !!signature, maxHp: npc.maxHp, limit: boss ? 2 : 1, count: 0, active: null, spent: false };
  plans.set(npc, plan);
  return plan;
}

export function choosePart(game, npc, index) {
  const plan = partPlan(game, npc);
  if (!plan?.parts[index] || plan.parts[index].broken || plan.count >= plan.limit) return;
  plan.active = plan.active === index ? null : index;
}

export function strikePart(game, npc, dmg) {
  const plan = current(npc);
  if (plan?.active == null || !npc.alive || !game.player.alive || !(dmg > 0)) return;
  if (game.player.target && game.player.target !== npc) return;
  const loss = Math.min(npc.hp, npc.eliteLowestHp ?? npc.hp) - Math.max(0, npc.hp - dmg);
  if (!(loss > 0)) return;
  plan.hit = true;
  const part = plan.parts[plan.active];
  part.damage = Math.min(part.need, part.damage + loss);
  if (part.damage < part.need) return;
  part.broken = true;
  plan.count++;
  plan.active = null;
  game.addHitsplat(npc, 0, { text: part.name + ' broken!' });
  game.spawnSparkle(npc, '#f5c451', 8);
  game.msg(part.name + ' broken! ' + part.effect + '.', 'combat');
}

export function brokenPierce(npc) {
  return current(npc)?.parts[0].broken ? 12 : 0;
}

export function softenBlow(npc, dmg, heavy) {
  const plan = current(npc);
  if (!plan || dmg <= 0) return dmg;
  if (!plan.signature && (plan.boss || heavy) && plan.parts[2].broken && !plan.spent) {
    plan.spent = true;
    return 0;
  }
  return plan.parts[1].broken ? Math.floor(dmg * 0.75) : dmg;
}

export function blockSignature(game, npc) {
  const plan = current(npc);
  if (!plan?.signature || !plan.parts[2].broken || plan.spent) return false;
  if (!npc.def.ability && npc.def.mechanic === 'enrage' && (npc.enraged || npc.hp >= npc.maxHp * 0.4)) return false;
  plan.spent = true;
  game.addHitsplat(npc, 0, { text: 'Special blocked!' });
  game.msg('Broken ' + plan.parts[2].name.toLowerCase() + ' stopped the special attack!', 'combat');
  return true;
}

// A fixed single material per break, paid through normal loot exactly once.
// Losing aggro, healing or extra rolls cannot generate extra rewards.
export function finishParts(game, npc, loot) {
  const plan = current(npc);
  if (!plan || npc.hp > 0) return;
  plans.delete(npc);
  for (const part of plan.parts) if (part.broken) loot.push([part.item, 1, 'rare']);
}
