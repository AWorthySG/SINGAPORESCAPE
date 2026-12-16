// Source notes in docs/fishing-waters.md. These waters describe the game's
// geography, including stocked ponds and fantasy regions. No shop, inventory
// or object imports here: both the world and the item catalogue use this file.
// A cast advances only at the bank. Keep fractional progress between catches
// so faster rods benefit at both speeds, even on the 600 ms simulation clock.
export const FISH_CAST_TICKS = 6;
export const FISH_CATCH_XP_MULT = 60;
export function fishingCatchReward(xp, level) {
  // Mining's whole-seam payouts grow with progression. Give harder species
  // the larger lift without turning the starter pond into endgame training.
  return Math.round(xp * FISH_CATCH_XP_MULT * (1 + Math.max(0, level - 400) / 2500));
}

// Rank fish at the same level by how often they would appear with one
// full-level cast on each compatible water and rig. Do this once for the
// catalogue so neither travelling nor changing tackle changes a fish's XP.
export function setSpeciesRewards(rows) {
  const frequency = new Map(rows.map(c => [c.id, 0]));
  const byId = new Map(rows.map(c => [c.id, c]));
  for (const site of Object.values(WATER_SITES)) {
    const def = { water: site.water, catches: site.fish.map(id => byId.get(id)) };
    for (const tackleId of Object.keys(TACKLE)) {
      const pool = selectCatches(def, tackleId);
      const total = pool.reduce((sum, c) => sum + c.weight, 0);
      for (const c of pool) frequency.set(c.id, frequency.get(c.id) + c.weight / total);
    }
  }
  const ordered = [...rows].sort((a, b) => a.level - b.level
    || frequency.get(b.id) - frequency.get(a.id) || a.id.localeCompare(b.id));
  let previous;
  for (const fish of ordered) {
    // Keep the existing level reward as a floor. Give scarcer species at
    // the same level a 5% step, keeping the next level ahead of them.
    const floor = previous ? Math.ceil(previous.xp * (fish.level === previous.level ? 1.05 : 1.01)) : 0;
    fish.xp = Math.max(floor, fishingCatchReward(fish.xp, fish.level));
    previous = fish;
  }
}

export function fishingCastRate(speed = 0, classRate = 1, school = false, biteMult = 1) {
  return (1 + speed / 100) * classRate * (school ? 2 : 1) * biteMult / FISH_CAST_TICKS;
}

const ids = (names) => names.trim().split(/\s+/).map(name => 'raw_' + name);
const site = (name, label, water, fish, art) => ({ name, label, water, fish: ids(fish), art: 'obj-' + art });
const fresh = (name, label, fish, art = 'rod_spot') => site(name, label, 'freshwater', fish, art);
const tidal = (name, label, fish) => site(name, label, 'brackish', fish, 'fishing_spot');
const sea = (name, label, fish, art = 'sea_rod_spot') => site(name, label, 'saltwater', fish, art);

export const WATER_SITES = {
  kampong_pond: fresh('Kampong Glam stocked pond', 'Town pond', 'tilapia gourami climbing_perch trout tiger_barb marble_goby harlequin_rasbora lemon_barb'),
  macritchie_reservoir: fresh('MacRitchie Reservoir', 'Reservoir', 'gourami tilapia climbing_perch tiger_barb marble_goby peacock_bass belida speckled_temensis giant_snakehead jungle_perch oscar malayan_mahseer'),
  ubin_quarry: fresh('Pulau Ubin stocked quarry', 'Quarry', 'tilapia gourami ikan_keli trout pike salmon peacock_bass arapaima sultan_fish oscar'),
  ubin_coast: tidal('Pulau Ubin tidal channel', 'Channel', 'anchovy sardine glass_perchlet striped_mullet milkfish barramundi mangrove_jack threadfin crescent_grunter sand_whiting flower_crab banded_archerfish spotted_scat indo_pacific_tarpon spotted_sicklefish'),
  marina_reservoir: fresh('Marina Reservoir', 'Reservoir', 'tilapia gourami ikan_keli marble_goby peacock_bass belida barramundi giant_snakehead jungle_perch sultan_fish'),
  marina_coast: sea('Marina Strait', 'Strait', 'anchovy sardine mackerel red_snapper queenfish golden_snapper white_pomfret tenggiri longfin_trevally diamond_trevally cobia yellowtail_scad spotted_sicklefish great_barracuda'),
  coney_pond: fresh('Coney Island reed pond', 'Reed pond', 'gourami tilapia climbing_perch ikan_keli tiger_barb marble_goby eel giant_snakehead harlequin_rasbora lemon_barb'),
  coney_coast: sea('Coney Island sand flats', 'Sand flats', 'anchovy sardine striped_mullet milkfish queenfish sand_whiting white_pomfret rabbitfish flower_crab stingray spotted_sicklefish batfish indo_pacific_tarpon'),
  gardens_lakes: fresh('Gardens by the Bay lakes', 'Lakes', 'tilapia gourami climbing_perch tiger_barb marble_goby peacock_bass belida arowana harlequin_rasbora oscar'),
  kranji_reservoir: fresh('Kranji Reservoir', 'Reservoir', 'tilapia gourami ikan_keli marble_goby peacock_bass eel speckled_temensis giant_snakehead jungle_perch malayan_mahseer'),
  punggol_waterway: fresh('Punggol Waterway', 'Waterway', 'tilapia gourami climbing_perch ikan_keli marble_goby peacock_bass barramundi giant_snakehead moonfish lemon_barb sultan_fish'),
  mandai_streams: fresh('Mandai forest streams', 'Streams', 'gourami tilapia climbing_perch tiger_barb ikan_keli eel belida giant_snakehead arowana harlequin_rasbora malayan_mahseer jungle_perch'),
  sungei_buloh: tidal('Sungei Buloh mangroves', 'Mangroves', 'anchovy glass_perchlet striped_mullet milkfish barramundi mangrove_jack golden_snapper threadfin crescent_grunter flower_crab banded_archerfish spotted_scat indo_pacific_tarpon spotted_sicklefish'),
  sentosa_coast: sea('Sentosa beach and reef', 'Beach reef', 'anchovy sardine mackerel red_snapper queenfish bigfin_reef_squid sand_whiting longfin_trevally coral_trout grouper rabbitfish diamond_trevally flower_crab stingray sailfish yellowtail_scad pink_ear_emperor bluebarred_parrotfish blacktip_fusilier'),
  changi_coast: sea('Changi kelong waters', 'Kelong', 'anchovy sardine mackerel red_snapper tuna queenfish golden_snapper threadfin white_pomfret tenggiri sand_whiting grouper hybrid_grouper flower_crab longfin_squid stingray bluefin_tuna pink_ear_emperor yellowtail_scad great_barracuda wahoo'),
  hantu_lagoon: sea('Pulau Hantu reef lagoon', 'Reef lagoon', 'anchovy sardine red_snapper bigfin_reef_squid lobster golden_snapper longfin_trevally coral_trout grouper rabbitfish diamond_trevally giant_trevally longfin_squid batfish bluebarred_parrotfish blacktip_fusilier pink_ear_emperor'),
  southern_islands: sea('Southern Islands reef drop-off', 'Reef edge', 'sardine mackerel red_snapper tuna bigfin_reef_squid lobster tenggiri swordfish coral_trout grouper cobia giant_trevally shark manta_ray dorado bluefin_tuna sailfish wahoo opah great_barracuda blacktip_fusilier', 'harpoon_spot'),
  tuas_harbour: sea('Tuas harbour', 'Harbour', 'anchovy sardine mackerel red_snapper barramundi tuna queenfish red_drum golden_snapper threadfin tenggiri diamond_trevally cobia hybrid_grouper giant_trevally stingray shark yellowtail_scad indo_pacific_tarpon great_barracuda'),
  shadow_pools: sea('Shadow Rift abyss', 'Rift waters', 'tuna swordfish shark manta_ray dorado bluefin_tuna sailfish rift_eel empyrean_voidfin abyssal_stargazer opah', 'harpoon_spot'),
  celestial_tarns: fresh('Celestial Peaks tarns', 'Tarns', 'trout pike salmon eel arapaima arowana moonfish dragon_arowana lantern_koi malayan_mahseer', 'arowana_pool'),
};

// Relative weights, not percentages. Only explicitly listed species can bite.
// Keep the selectors separate from the habitat lists so a species can react
// to several different presentations without being stocked in every water.
function tackle(itemId, name, description, groups, { coastal = false, consumable = false } = {}) {
  const weights = Object.create(null);
  for (const [weight, species] of groups) for (const id of ids(species)) weights[id] = weight;
  return { name, description, weights, itemId, coastal, consumable };
}
export const TACKLE = {
  grub: tackle('soft_grub_lure', 'Soft plastic grub', 'A small, reusable lure for pond fish, baitfish and perch. Start here.', [
    [4, 'anchovy tilapia trout glass_perchlet'],
    [3, 'sardine gourami climbing_perch tiger_barb ikan_keli marble_goby salmon harlequin_rasbora lemon_barb banded_archerfish'],
    [2, 'mackerel striped_mullet peacock_bass barramundi crescent_grunter sand_whiting spotted_scat spotted_sicklefish yellowtail_scad sultan_fish'],
    [1, 'mangrove_jack eel red_snapper'],
  ]),
  minnow: tackle('diving_minnow_lure', 'Diving minnow', 'A wobbling baitfish imitation for bass, barramundi and other predators.', [
    [2, 'trout pike salmon marble_goby mackerel red_snapper malayan_mahseer pink_ear_emperor blacktip_fusilier'],
    [5, 'peacock_bass barramundi mangrove_jack speckled_temensis belida golden_snapper jungle_perch oscar indo_pacific_tarpon great_barracuda'],
    [3, 'giant_snakehead arowana queenfish threadfin coral_trout hybrid_grouper grouper'],
  ]),
  popper: tackle('surface_popper_lure', 'Surface popper', 'Splash across the surface for snakeheads, queenfish and trevallies.', [
    [2, 'pike peacock_bass barramundi mangrove_jack'],
    [4, 'speckled_temensis giant_snakehead arapaima arowana queenfish longfin_trevally diamond_trevally giant_trevally jungle_perch indo_pacific_tarpon great_barracuda'],
    [3, 'tenggiri tuna cobia dorado bluefin_tuna sailfish dragon_arowana oscar malayan_mahseer wahoo lantern_koi'],
  ]),
  jig: tackle('metal_micro_jig', 'Metal micro jig', 'Flash through schools around piers, channels and reefs.', [
    [2, 'sardine mackerel red_snapper golden_snapper pink_ear_emperor spotted_sicklefish great_barracuda'],
    [4, 'queenfish tenggiri longfin_trevally diamond_trevally coral_trout longfin_squid yellowtail_scad blacktip_fusilier wahoo'],
    [3, 'barramundi mangrove_jack grouper giant_trevally hybrid_grouper cobia'],
  ]),
  deep: tackle('sinking_stickbait', 'Sinking stickbait', 'Work the depths for offshore game fish and legendary catches.', [
    [1, 'tuna swordfish giant_snakehead arapaima'],
    [3, 'shark dorado bluefin_tuna sailfish arowana malayan_mahseer wahoo opah'],
    [6, 'moonfish rift_eel dragon_arowana lantern_koi'],
    [10, 'abyssal_stargazer'],
    [12, 'empyrean_voidfin'],
  ]),
  egi: tackle('egi_jig', 'Egi', 'Prawn-shaped squid jig. Only bigfin reef squid, at Sentosa, Pulau Hantu and the Southern Islands.', [
    [1, 'bigfin_reef_squid'],
  ], { coastal: true }),
  feather: tackle('feather_lure', 'Feather lure', 'Light fly for stocked trout, salmon and schooling fish. A chance of a double catch.', [
    [4, 'trout salmon anchovy sardine harlequin_rasbora lemon_barb'],
    [2, 'tilapia climbing_perch tiger_barb glass_perchlet mackerel striped_mullet milkfish sultan_fish banded_archerfish yellowtail_scad spotted_scat'],
    [1, 'peacock_bass queenfish rabbitfish'],
  ], { consumable: true }),
  worm: tackle('fishing_bait', 'Marine worm', 'Fish the shallows for whiting, grunters and small estuary fish.', [
    [2, 'anchovy sardine glass_perchlet rabbitfish'],
    [3, 'striped_mullet milkfish white_pomfret flower_crab spotted_scat spotted_sicklefish batfish'],
    [5, 'sand_whiting crescent_grunter'],
  ], { coastal: true, consumable: true }),
  prawn: tackle('prawn_bait', 'Prawn bait', 'A coastal favourite for barramundi, jacks and snapper.', [
    [2, 'glass_perchlet sand_whiting white_pomfret rabbitfish flower_crab'],
    [5, 'barramundi mangrove_jack golden_snapper red_snapper'],
    [3, 'threadfin red_drum crescent_grunter grouper hybrid_grouper coral_trout lobster pink_ear_emperor bluebarred_parrotfish batfish banded_archerfish'],
  ], { coastal: true, consumable: true }),
  squid: tackle('squid_bait', 'Squid strip', 'Tough bottom bait for grouper, rays and crustaceans.', [
    [2, 'red_snapper golden_snapper sand_whiting crescent_grunter red_drum'],
    [4, 'lobster flower_crab grouper hybrid_grouper stingray'],
    [3, 'coral_trout cobia shark rift_eel pink_ear_emperor blacktip_fusilier bluebarred_parrotfish'],
  ], { coastal: true, consumable: true }),
  tamban: tackle('tamban_bait', 'Tamban bait', 'Oily baitfish for fast coastal predators and deep-sea catches.', [
    [2, 'barramundi mangrove_jack golden_snapper threadfin red_drum longfin_squid'],
    [4, 'tuna queenfish tenggiri cobia giant_trevally swordfish shark'],
    [3, 'manta_ray dorado bluefin_tuna sailfish indo_pacific_tarpon great_barracuda wahoo opah'],
  ], { coastal: true, consumable: true }),
};

const tackleByItem = new Map(Object.entries(TACKLE).map(([key, rig]) => [rig.itemId, key]));
export const tackleForItem = itemId => tackleByItem.get(itemId) ?? null;

function candidates(def, tackleId, level) {
  if (!def?.catches || !Object.hasOwn(TACKLE, tackleId)) return [];
  const rig = TACKLE[tackleId];
  if (rig.coastal && def.water === 'freshwater') return [];
  if (tackleId === 'egi' && def.water !== 'saltwater') return [];
  return def.catches.filter(c => c.level <= level && rig.weights[c.id] > 0);
}

export function siteLevel(def, tackleId = 'grub') {
  if (!def?.water) return def?.catches?.[0]?.level ?? Infinity;
  const rows = candidates(def, tackleId, Infinity).sort((a, b) => a.level - b.level);
  const base = rows[tackleId === 'egi' ? 0 : 1]?.level ?? Infinity;
  // A world-event shoal keeps a fixed species, even if you change tackle.
  return def.schoolFish ? Math.max(base, rows.find(c => c.id === def.schoolFish)?.level ?? Infinity) : base;
}

export function selectCatches(def, tackleId = 'grub', level = 30000) {
  // Historical templates are never placed as live sites. Keep compatibility
  // with callers using the old object data for a single-catch calculation.
  if (!def?.water) return tackleId === 'egi' ? [] : (def?.catches || []).filter(c => c.level <= level && c.id !== 'raw_bigfin_reef_squid');
  const rows = candidates(def, tackleId, level);
  if (rows.length < (tackleId === 'egi' ? 1 : 2)) return [];
  const rig = TACKLE[tackleId];
  const matches = def.schoolFish ? rows.filter(c => c.id === def.schoolFish) : rows;
  return matches.map(c => ({ ...c, weight: rig.weights[c.id] }));
}

export function weightedFishXp(catches, reward = c => c.xp) {
  let total = 0, weights = 0;
  for (const c of catches) { total += reward(c) * c.weight; weights += c.weight; }
  return weights ? total / weights : 0;
}

export function fishingPool(game, def) {
  const id = game.fishingTackle || 'grub';
  const item = TACKLE[id]?.itemId;
  if (!item || !game.inventory?.count?.(item)) return [];
  return selectCatches(def, id, game.skills.level('fishing'));
}

export function missingTackleReason(game, rig) {
  if (game.inventory?.count?.(rig.itemId)) return '';
  if (game.bank?.count?.(rig.itemId)) return `Withdraw ${rig.name} from your bank or choose different tackle.`;
  const missing = rig.consumable ? `Out of ${rig.name.toLowerCase()}.` : `You need ${rig.name} in your bag.`;
  return `${missing} Craft it, buy it at the general store or Siloso Surf Shack, or choose different tackle.`;
}

export function tackleReason(game, def) {
  const id = game.fishingTackle || 'grub', rig = TACKLE[id];
  if (!Object.hasOwn(TACKLE, id)) return 'Choose fishing tackle first.';
  const level = siteLevel(def, id);
  if (def.schoolFish && !Number.isFinite(level)) return `Choose tackle for the ${def.name.toLowerCase()}.`;
  if (!Number.isFinite(level)) return id === 'egi'
    ? 'Egi needs bigfin reef squid waters at Sentosa, Pulau Hantu or the Southern Islands.'
    : rig.coastal && def.water === 'freshwater' ? 'Choose an artificial lure for freshwater.'
    : `${rig.name} has too few matches here. Choose another lure or water.`;
  if (game.skills.level('fishing') < level) return `${rig.name} needs Fishing ${level.toLocaleString('en-US')} here.`;
  return missingTackleReason(game, rig);
}
