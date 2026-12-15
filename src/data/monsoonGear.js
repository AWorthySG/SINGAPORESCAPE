import { MONSOON_BOSSES } from './monsoonHunts.js';
import { monsoonGearId, monsoonLooks } from './monsoonLooks.js';
import { MONSOON_COLLECTIONS } from './monsoonTrades.js';
import { armour, shared, icons, workshopMetal, workshopStats } from './workshopGear.js';
import { workshopLevel } from './resourcelevels.js';

// The wear level is a separate combat gate. A high Crafting level alone
// cannot put a late design on a fresh character. Each local motif favours
// one perk, with the two pieces finished with a relic carrying more of it.
const designs = {
  ubin_bellbird: [18, 'Jetty Chime', 'critDmg', 'The tiny bells sound just like the bicycles at Ubin jetty.'],
  nipa_drummer: [26, 'Boardwalk Beat', 'mobDmg', 'A pattern of nipa fruit marks out a frog’s four-beat rhythm.'],
  pearl_pincer: [33, 'Pearl Census', 'bossDmg', 'One fine tally mark appears for each pearl gathered on the shore.'],
  prism_keeper: [42, 'Baylight', 'critDmg', 'Two coloured beams cross in the enamel when the sun goes down.'],
  sorghum_tusk: [52, 'Harvest Boar', 'mobDmg', 'A row of tiny grains follows the curve of a tusk.'],
  laksa_leaf_oracle: [62, 'Rain Reader', 'bossDmg', 'The leaf veins turn dark a few hours before a storm.'],
  sunwheel_stag: [74, 'Noon Grove', 'critDmg', 'Eight golden spokes branch into antlers at the tips.'],
  ricecake_regent: [84, 'Moon Harvest', 'mobDmg', 'The crescent moon hides a small rabbit with an armful of rice.'],
  lotus_ferryman: [96, 'Lotus Crossing', 'bossDmg', 'A line of lotus pads charts a safe route across the waterway.'],
  orchid_veil: [108, 'Dusk Orchid', 'critDmg', 'After dusk the orchid petals look more like wings.'],
  reedlight_owl: [122, 'Reed Lantern', 'mobDmg', 'A pair of amber eyes keeps watch between the reeds.'],
  glasshouse_basilisk: [137, 'Crystal Canopy', 'bossDmg', 'The little glass scales stay warm long after sunset.'],
  iron_dune_jackal: [153, 'Red Ridge', 'critDmg', 'A line of rusty paw prints disappears into the ridgeline.'],
  pinecone_knight: [171, 'Cone Guard', 'mobDmg', 'Overlapping scales recall a pine cone from the island trail.'],
  casuarina_coil: [191, 'Whistling Pine', 'bossDmg', 'Air whistles through the grooves of a coiled serpent.'],
  cinder_effigy: [214, 'Kiln Heart', 'critDmg', 'A thread of lightning glows inside the fired clay.'],
  sunken_sapphire: [239, 'Reef Eye', 'mobDmg', 'A blue eye opens when the tide starts to turn.'],
  rattan_matron: [267, 'Cradle Knot', 'bossDmg', 'A cat’s paw guards a nest of tightly woven knots.'],
  mangosteen_marshal: [294, 'Purple Squadron', 'critDmg', 'The little fruit bats are always in perfect formation.'],
  coral_outrigger: [326, 'Coral Passage', 'mobDmg', 'A sampan balances on the tip of a coral branch.'],
  cable_devourer: [360, 'Wharf Current', 'bossDmg', 'A copper coil hums to the pulse of the dock generators.'],
  meranti_monarch: [396, 'Meranti Crown', 'critDmg', 'Fallen leaves swirl in a circle beneath the antlers.'],
  typhoon_swallow: [435, 'Storm Courier', 'mobDmg', 'A forked tail splits a bank of rain clouds.'],
  drydock_colossus: [480, 'Last Shift', 'bossDmg', 'A tiny crane swings to life at the sound of a shift bell.'],
  midnight_mirror: [540, 'Rift Reflection', 'critDmg', 'Your reflection follows you a moment too late.'],
  cloister_sentinel: [610, 'Vesper Watch', 'mobDmg', 'A single stone owl watches over a deserted row of tiles.'],
  saffron_reliquary: [690, 'Temple Seal', 'bossDmg', 'The courtyard gates are engraved on a golden shell.'],
  censer_wyrm: [770, 'Sandalwood Spiral', 'critDmg', 'A curl of green smoke leaves a trace of sandalwood behind.'],
  sundial_bloom: [860, 'Final Hour', 'mobDmg', 'The shadow of a petal creeps along a band of hour marks.'],
  zenith_long: [950, 'Falling Star', 'bossDmg', 'A blue dragon sweeps a star from the sky with its tail.'],
};

const round = Math.round;

function makePiece(boss, family, slot, relic) {
  const [level, title, perk, detail] = designs[boss.id];
  const kit = armour[family];
  const skill = kit[slot] ? kit.skill : slot === 'tome' ? 'magic' : slot === 'quiver' ? 'ranged' : 'defence';
  const bonuses = workshopStats(family, slot, level);
  bonuses[perk] = (relic ? 2 : 1) + Math.floor(level / 125) + (perk === 'critDmg' ? 1 : 0);
  const equip = { slot, bonuses, req: { [skill]: level }, combatLevel: level };
  if (kit[slot]) equip.family = family;
  if (slot === 'tome') Object.assign(equip, { slot: 'shield', style: 'magic', tome: true });
  if (slot === 'quiver') Object.assign(equip, { slot: 'shield', style: 'ranged' });
  return {
    name: `${title} ${kit[slot] || shared[slot]}`, icon: icons[slot], sidegrade: true, monsoonBoss: boss.id,
    value: round(level * level * (relic ? 3 : 2)),
    examine: `${detail} ${relic ? 'Set with a relic from' : 'Inspired by'} ${boss.name} in ${boss.zone}.`,
    equip,
  };
}

const sets = MONSOON_BOSSES.map((boss, i) => {
  const { family, slots } = monsoonLooks(i);
  return { boss, materials: MONSOON_COLLECTIONS[i], pieces: slots.map((slot, n) => ({
    id: monsoonGearId(boss.id, slot), slot, item: makePiece(boss, family, slot, n >= 2), relic: n >= 2,
  })) };
});

export const MONSOON_GEAR = Object.fromEntries(sets.flatMap(({ pieces }) => pieces.map(({ id, item }) => [id, item])));

// A Fisher carries tackle instead of a quiver. Offer a matching sidegrade
// without displacing any of the four pieces in the original collection.
export const MONSOON_TACKLE = {};
for (const { boss, pieces } of sets) {
  const quiver = pieces.find(piece => piece.slot === 'quiver')?.item;
  if (!quiver) continue;
  MONSOON_TACKLE[monsoonGearId(boss.id, 'tackle_box')] = {
    ...quiver, name: `${designs[boss.id][1]} tackle box`, icon: '🧰',
    examine: `A Fisher’s case of hooks and lures. ${quiver.examine}`,
    equip: { ...quiver.equip, classId: 'fisher', tackleBox: true },
  };
}

function ingredients({ slot, item, relic }, { paper, pottery, fibre }) {
  const metal = workshopMetal(item.equip.combatLevel);
  const inputs = [{ id: metal + '_bar', qty: slot === 'body' || slot === 'shield' ? 3 : slot === 'legs' ? 2 : 1 }];
  // Jewellers cut a glazed setting from the vessel. The paper is a
  // pattern for armour, a lining for capes or bound pages for spellbooks.
  if (slot === 'tackle_box') {
    // Build the box directly so crafting it never consumes a prized quiver.
    inputs.push({ id: 'barbed_hooks', qty: 10 }, { id: fibre, qty: 3 });
  } else if (slot === 'ring' || slot === 'amulet' || slot === 'shield' || (item.equip.family && relic)) {
    inputs.push({ id: pottery, qty: 1 }, { id: fibre, qty: slot === 'ring' ? 1 : 3 });
  } else {
    inputs.push({ id: paper, qty: slot === 'tome' ? 6 : 2 }, { id: fibre, qty: slot === 'cape' ? 6 : 3 });
  }
  if (relic) inputs.push({ id: 'relic_' + item.monsoonBoss, qty: 1 });
  return inputs;
}

// Attach to the next existing workshop unlock after both the material
// and the wear tier. Reuse its aligned XP instead of introducing thirty
// extra XP growth steps for every later crafting recipe. Opt-in recipes
// keep Craft all from using a saved boss relic or emptying the pantry.
export function monsoonGearRecipes(craft) {
  const tiers = [...craft].sort((a, b) => a.level - b.level);
  const tackle = [];
  const recipes = sets.flatMap(({ boss, materials, pieces }) => {
    const min = Math.max(materials.level, workshopLevel(designs[boss.id][0]));
    const { level, xp } = tiers.find((row) => row.level >= min && row.xp > 0);
    const recipe = (piece) => ({ result: piece.id, level, xp, inputs: ingredients(piece, materials), tool: 'chisel', upgrade: true });
    const id = monsoonGearId(boss.id, 'tackle_box');
    if (MONSOON_TACKLE[id]) tackle.push(recipe({ id, slot: 'tackle_box', item: MONSOON_TACKLE[id], relic: true }));
    return pieces.map(recipe);
  });
  // Append the Fisher recipes so the existing workshop indices stay stable.
  return recipes.concat(tackle);
}
