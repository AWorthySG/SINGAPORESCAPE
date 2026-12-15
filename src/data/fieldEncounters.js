import { SIGNATURE_DROP_CHANCE, fitSignatureDrops, sigDropsFor } from './bossWeapons.js';
import { classEquipmentFrom } from './classEquipment.js';
import { fieldGearId } from './fieldMaterials.js';

// Field forms occupy a second habitat within their home district. Their
// silhouettes identify the species, and colour and posture tell its role.
const FORMS = [
  { name: 'Dusky', color: '#8e789e', tint: 'hue-rotate(38deg) saturate(.8)', hp: 1.07, defence: .9, hit: 1.13, speed: -1,
    lore: 'Quick to strike, with a lighter guard.' },
  { name: 'Pale', color: '#80b9b9', tint: 'hue-rotate(128deg) saturate(.78)', hp: 1.14, defence: 1.14, hit: .86, speed: 1,
    lore: 'A sturdy field form which takes its time between attacks.' },
  { name: 'Russet', color: '#ba815c', tint: 'sepia(.55) saturate(1.4)', hp: .94, defence: .91, hit: 1.24, speed: 0,
    lore: 'A rangy field form which puts its weight behind every strike.' },
];

export const fieldMonsterId = (id) => `wildform_${id}`;
const LAIR_PREFIX = 'lair_';
export const fieldBossId = (id) => `${LAIR_PREFIX}${id}`;
const parentBossId = (id) => id.startsWith(LAIR_PREFIX) ? id.slice(LAIR_PREFIX.length) : null;

const signatureLoot = new Map();
export function fitBossRewards(ids, definitions, minimumDropLevel) {
  signatureLoot.clear();
  fitSignatureDrops(ids, definitions, minimumDropLevel);
}

/** Regular bosses roll each design. Field lairs share one roll across the
 * same designs, fitted as fieldwork equipment. */
export function encounterSignatureDrops(bossId, fieldParent = null) {
  if (!signatureLoot.has(bossId)) {
    fieldParent ||= parentBossId(bossId);
    const routes = sigDropsFor(fieldParent || bossId);
    signatureLoot.set(bossId, routes.map(({ id, classId }) => ({
      id: fieldParent ? fieldGearId(id) : id, classId,
      chance: fieldParent ? SIGNATURE_DROP_CHANCE / routes.length : SIGNATURE_DROP_CHANCE,
    })));
  }
  return signatureLoot.get(bossId);
}

export function encounterClassEquipment(bossId, fieldParent = null, classId) {
  fieldParent ||= parentBossId(bossId);
  const gear = classEquipmentFrom(fieldParent || bossId, classId);
  return fieldParent ? gear.map((piece) => ({ ...piece, id: fieldGearId(piece.id) })) : gear;
}

// These field forms have individual paintings and identifying features.
const FIELD_LOOKS = {
  batik_sunbird: ['Scarlet Batik Sunbird', 'A pair of crimson streamers trails behind each dive.'],
  nutmeg_treeshrew: ['Rambutan Treeshrew', 'It rolls a spiky rambutan between its paws.'],
  lantern_snail: ['Jade Lantern Snail', 'Its green shell lights the mangroves like a string of tiny lanterns.'],
  rainveil_colugo: ['Cream Rainveil Colugo', 'Flecks of cream break up its outline against the canopy.'],
  jade_leaf_insect: ['Amber Leaf Insect', 'Even its antennae look like dry twigs.'],
  ginger_mouse_deer: ['Blossom Mouse-Deer', 'A pink ginger flower catches behind one ear as it runs.'],
  thunder_tapir: ['Stormcloud Tapir', 'Dark thunderheads roll along its back.'],
  nebula_sunda_cat: ['Crescent Sunda Cat', 'A trail of tiny moons curves around its tail.'],
};
export const FIELD_SPECIES_ART = new Set(['goblin', 'tiger_cub', 'plantain_squirrel', 'mangrove_fiddler_shrimp',
  'tideline_terrapin', 'pineveil_moth', 'longfin_reef_squid', 'malayan_flying_frog', 'moon_jellyfish',
  ...Object.keys(FIELD_LOOKS)].map(fieldMonsterId));
export const FIELD_BOSS_ART = new Set(['jago_rooster_king', 'ubin_stone_frog', 'mangrove_hydra', 'kranji_buffalo_king',
  'tuas_crane_colossus', 'todak_king', 'jade_dragon', 'canopy_lantern', 'eclipse_archivist'].map(fieldBossId));


export function fieldMonster(base, id, index) {
  const form = FORMS[index % FORMS.length];
  const look = FIELD_LOOKS[id];
  const name = look?.[0] || `${form.name} ${base.name}`, variant = fieldMonsterId(id);
  const lore = look ? `${look[1]} ${form.lore}` : form.lore;
  const painted = FIELD_SPECIES_ART.has(variant);
  return { ...base, id: variant, name, fieldParent: id, fieldTint: painted ? null : form.tint, color: form.color,
    artFamily: painted ? variant : base.artFamily,
    aggressive: false, aggroRange: 0, wander: 2, noDice: true,
    maxHp: Math.max(2, Math.round(base.maxHp * form.hp)), defence: Math.max(1, Math.round(base.defence * form.defence)),
    maxHit: Math.max(1, Math.round(base.maxHit * form.hit)), attackSpeed: Math.max(2, (base.attackSpeed || 4) + form.speed),
    fieldLore: lore, examine: `${lore} Found in ${base.zone} (level ${base.level}).` };
}

// Different arena patterns and interrupts at each second lair. The cast
// descriptions match the warning shape and the effect that actually lands.
const SPECIALS = [
  { name: 'Breakwater Cross', desc: 'Four lines of force cross at your feet. Step diagonally out of their path.', hazards: ['cross', 'line'],
    fx: [{ t: 'strike', mul: 1.5 }], mechanic: { type: 'circle', name: 'Breakwater shelter', waves: 2 } },
  { name: 'Closing Ring', desc: 'A ring closes round the lair. Move clear of the marked ground.', hazards: ['ring', 'twin'],
    fx: [{ t: 'strike', mul: 1.2 }, { t: 'dot', kind: 'chill', per: .25, ticks: 3 }], mechanic: { type: 'cast', name: 'Falling tide', castTicks: 7 } },
  { name: 'Canopy Fall', desc: 'Debris falls across the lair. Leave the marked patches before it lands.', hazards: ['meteors', 'rain'],
    fx: [{ t: 'strike', mul: 1.55 }], mechanic: { type: 'adds', name: 'Canopy muster', id: 'goblin', n: 2, addScale: .35 } },
  { name: 'Stone Wake', desc: 'A wide tremor rolls out from the lair. Back away from the marked ground.', hazards: ['quake', 'nova'],
    fx: [{ t: 'strike', mul: 1.65 }], mechanic: { type: 'circle', name: 'Sheltered ground', waves: 2 } },
  { name: 'Running Squall', desc: 'The warning follows your position. Keep moving until the strike lands.', hazards: ['chase', 'twin'],
    fx: [{ t: 'strike', mul: 1.32 }, { t: 'dot', kind: 'bleed', per: .2, ticks: 3 }], mechanic: { type: 'cast', name: 'Squall charge', castTicks: 7 } },
];

const MOVE_PREFIX = ['Saltwind', 'Spring', 'Granite', 'Monsoon', 'Dusk', 'Lantern', 'Mangrove', 'Copper',
  'Tidepool', 'Ironwood', 'Cloud', 'Jade', 'Moonrise', 'Ash', 'Harbour', 'Thunder', 'Rainforest', 'Starlit'];
const REALM = {
  'Kampong Glam': 'Courtyard', 'Bukit Timah': 'Rainwood', 'MacRitchie Reservoir': 'Reservoir',
  'Sentosa Beach': 'Breakwater', 'The Wilderness': 'Wilds', 'Pulau Hantu': 'Lantern Isle',
  'Sungei Buloh Wetlands': 'Mangroves', 'Pulau Ubin': 'Granite Isle', 'Changi Coast': 'East Wind',
  'Gardens by the Bay': 'Glass Gardens', 'Coney Island': 'Casuarina Woods', 'Southern Islands': 'Outer Isles',
  'The Shadow Rift': 'Deep Rift', 'Punggol Waterway': 'Waterway', 'Kranji Farmlands': 'Terraces',
  'Mandai Rainforest': 'High Canopy', 'Tuas Docklands': 'Dry Dock', 'Temasek Ruins': 'Old Walls',
  'The Celestial Peaks': 'Cloud Pass', 'Marina Bay': 'Harbour', 'Jurong Forest': 'Ironwood', 'Tekong Badlands': 'Red Flats',
};

export function fieldBoss(base, id, index, items) {
  const { mechanic, ...special } = SPECIALS[index % SPECIALS.length];
  const look = FORMS[index % FORMS.length];
  const moveName = `${MOVE_PREFIX[Math.floor(index / SPECIALS.length) % MOVE_PREFIX.length]} ${special.name}`;
  const name = `${base.name.replace(/^The /, '')} of the ${REALM[base.zone] || 'Outer Lair'}`;
  const trophies = (base.trophyDrops || []).map((drop) => items[drop.id]?.equip ? { ...drop, id: fieldGearId(drop.id) } : drop);
  const variant = fieldBossId(id);
  return { ...base, id: variant, name, fieldParent: id, fieldTint: FIELD_BOSS_ART.has(variant) ? null : look.tint, color: look.color,
    noDice: true, fixed: true, aggressive: false, aggroRange: 0, wander: 0, starter: false, lair: undefined,
    maxHp: Math.round(base.maxHp * (index % 2 ? 1.15 : .85)), specialEvery: index % 2 ? 8 : 10,
    ability: { ...special, name: moveName, color: look.color }, fieldMechanic: mechanic,
    examine: `An independent lair in ${base.zone}. Watch for ${moveName} (level ${base.level}).`,
    dropTable: base.dropTable.map((drop) => items[drop.id]?.equip ? { ...drop, id: fieldGearId(drop.id) } : drop),
    trophyDrops: trophies,
    victoryDrops: undefined };
}
