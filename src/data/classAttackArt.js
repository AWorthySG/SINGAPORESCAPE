// Palette, followed by the motifs for Z, X, C, B and the alternate C.
const profile = (color, bright, z, x, c, b, alternate) =>
  Object.freeze({ color, bright, motif: z, Z: z, X: x, C: c, B: b, alternate });

const ATTACK_ART = {
  rogue: profile('#329b99', '#ccfff2', 'daggers', 'smoke', 'smoke', 'daggers', 'slash'),
  swordsman: profile('#548fdd', '#def1ff', 'slash', 'sword', 'guard', 'sword', 'guard'),
  corsair: profile('#39b9d4', '#d6fbff', 'slash', 'wave', 'cup', 'cannon', 'guard'),
  paladin: profile('#e5ac35', '#fff3af', 'hammer', 'sun', 'mend', 'hammer', 'sun'),
  knight: profile('#7278dc', '#e7e6ff', 'spear', 'guard', 'guard', 'sword', 'mend'),
  berserker: profile('#e06642', '#ffd59e', 'axe', 'flame', 'drop', 'axe', 'guard'),
  juggernaut: profile('#858db2', '#eff3ff', 'hammer', 'guard', 'guard', 'fissure', 'hammer'),
  gladiator: profile('#d99938', '#ffe5ac', 'slash', 'crown', 'crown', 'slash', 'ring'),
  lancer: profile('#71b1ee', '#e6f8ff', 'spear', 'phalanx', 'spear', 'phalanx', 'phalanx'),
  brawler: profile('#e97768', '#ffddce', 'claws', 'fists', 'claws', 'claws', 'ring'),
  samurai: profile('#c7527c', '#ffddea', 'iaijutsu', 'petal', 'meditate', 'cuts', 'scabbard'),
  halberdier: profile('#b97f52', '#ffe4be', 'axe', 'phalanx', 'guard', 'cuts', 'axe'),
  monk: profile('#67b994', '#d6ffe2', 'fists', 'meditate', 'fists', 'fists', 'meditate'),
  merchant: profile('#dfac45', '#fff1bc', 'coins', 'crown', 'coins', 'coins', 'guard'),
  archer: profile('#9abb4d', '#f1ffbd', 'arrows', 'sight', 'ribbon', 'arrowRain', 'net'),
  ranger: profile('#4aae70', '#d5ffd9', 'sight', 'arrows', 'petal', 'sight', 'petal'),
  pistoler: profile('#36b4ac', '#ddfff4', 'rounds', 'rounds', 'ribbon', 'rounds', 'guard'),
  sniper: profile('#b4a85a', '#fff2b5', 'sight', 'sight', 'petal', 'rail', 'rail'),
  ninja: profile('#8e64cf', '#e8d9ff', 'shuriken', 'shuriken', 'smoke', 'shuriken', 'paper'),
  wizard: profile('#7775e6', '#e0e8ff', 'bolt', 'rune', 'ward', 'meteor', 'mend'),
  sorcerer: profile('#c25dcf', '#feddff', 'hex', 'drain', 'drain', 'chaos', 'hex'),
  priest: profile('#e9bd67', '#fff9d8', 'sun', 'sun', 'ward', 'pillar', 'meditate'),
  zealot: profile('#ef6e39', '#ffe0a1', 'censer', 'drop', 'flame', 'pillar', 'censer'),
  dancer: profile('#e77fb5', '#ffe4f4', 'whip', 'notes', 'guard', 'ribbon', 'ribbon'),

  hawker: profile('#dc573d', '#ffd69a', 'spatula', 'wok', 'lid', 'wok', 'flame'),
  fisher: profile('#38aab9', '#cbfff6', 'bobber', 'hook', 'ripple', 'fish', 'hook'),
  tailor: profile('#bd527a', '#ffd6e7', 'stitch', 'shears', 'stitch', 'ribbon', 'stitch'),
  delivery_rider: profile('#2faa9f', '#c4fff2', 'parcel', 'route', 'umbrella', 'parcel', 'route'),
  tuition_teacher: profile('#8d70c5', '#f0e5ff', 'book', 'quiz', 'cup', 'grade', 'grade'),
  civil_servant: profile('#578ac9', '#d9edff', 'paper', 'stamp', 'barrier', 'stamp', 'paper'),
  policeman: profile('#517bc9', '#e5efff', 'baton', 'links', 'guard', 'barrier', 'baton'),
  ns_regular: profile('#869e42', '#edf6bb', 'sight', 'rail', 'mend', 'rounds', 'sight'),
  unemployed: profile('#b98d43', '#ffebbc', 'umbrella', 'wrench', 'umbrella', 'wave', 'mend'),
  firefighter: profile('#3cb8ed', '#d6faff', 'drop', 'jet', 'guard', 'deluge', 'ice'),
  staff_nurse: profile('#3eb899', '#dcfff0', 'bandage', 'pulse', 'mend', 'pulse', 'guard'),
  estate_technician: profile('#97ab3f', '#f4ffc5', 'wrench', 'gear', 'guard', 'gear', 'wrench'),
  bus_captain: profile('#ad5f8c', '#f8d9ed', 'wheel', 'route', 'barrier', 'bus', 'bell'),
  barber: profile('#b65f9b', '#fadcf2', 'shears', 'slash', 'ribbon', 'shears', 'shears'),
  florist: profile('#d96ea3', '#ffe2f1', 'petal', 'flower', 'flower', 'flower', 'stitch'),
  wildlife_rescuer: profile('#6aab76', '#d8ffe0', 'net', 'net', 'guard', 'net', 'hook'),
  social_influencer: profile('#ed5ca3', '#ffe1f4', 'flash', 'links', 'paper', 'heart', 'camera'),
  financial_advisor: profile('#45a674', '#d0ffe4', 'coins', 'chart', 'wheel', 'chart', 'mend'),
  property_agent: profile('#dba331', '#fff2b4', 'key', 'house', 'paper', 'house', 'key'),
  middle_manager: profile('#e5657a', '#ffe4eb', 'fruit', 'links', 'paper', 'envelope', 'envelope'),
  startup_founder: profile('#6995d2', '#dbf2ff', 'bolt', 'chart', 'route', 'rocket', 'rocket'),
  personal_trainer: profile('#ed7a36', '#ffe3b3', 'barbell', 'flame', 'cup', 'barbell', 'guard'),

  kopitiam_barista: profile('#b9794f', '#ffe5c3', 'pour', 'cup', 'eggs', 'pour', 'cup'),
  mrt_controller: profile('#35b28f', '#dbffe6', 'signal', 'barrier', 'tracks', 'train', 'barrier'),
  queue_marshal: profile('#c35462', '#ffd9df', 'stanchion', 'lane', 'barrier', 'lane', 'stanchion'),
  durian_seller: profile('#a6b64d', '#faffc0', 'durian', 'durian', 'guard', 'parcel', 'fruit'),
  wedding_emcee: profile('#de8e9c', '#fff0d5', 'microphone', 'toast', 'notes', 'toast', 'notes'),
  carpark_attendant: profile('#d8794d', '#ffe4c8', 'ticket', 'stamp', 'clock', 'ticket', 'clamp'),
  karung_guni: profile('#a28b60', '#f8ebc7', 'sack', 'scale', 'gear', 'sack', 'mend'),
  event_photographer: profile('#6e96db', '#f5f6ff', 'focus', 'aperture', 'battery', 'camera', 'focus'),
  bubble_tea_barista: profile('#bd76ba', '#fce0ff', 'shake', 'pearls', 'ice', 'shake', 'ice'),
  karaoke_host: profile('#876cdf', '#f0dfff', 'notes', 'pitch', 'mute', 'notes', 'ward'),
};

const DEFAULT_ART = profile('#6c94c5', '#eff6ff', 'slash', 'bolt', 'guard', 'slash', 'guard');
const SHARED_MOTIF = {
  brace: 'guard',
  second_wind: 'mend',
  power_strike: 'sword',
  battle_cry: 'pulse',
  snapshot: 'arrows',
  focus: 'sight',
  arcane_surge: 'bolt',
  mana_flow: 'rune',
  crack: 'whip',
  tempo: 'notes',
  onslaught: 'cuts',
  arrow_storm: 'arrowRain',
  meteor: 'meteor',
  grand_finale: 'ribbon',
};

const WEAPON_MOTIF = {
  dagger: 'daggers', kerambit: 'daggers', katana: 'iaijutsu', claws: 'claws',
  sword: 'sword', longsword: 'sword', '2h_sword': 'sword', scimitar: 'slash', parang: 'slash',
  mace: 'hammer', warhammer: 'hammer', battleaxe: 'axe', halberd: 'axe', spear: 'spear', toya: 'staff',
  shortbow: 'arrows', longbow: 'rail', crossbow: 'quarrel', pistol: 'rounds', rifle: 'rail',
  service_carbine: 'rounds', chakram: 'chakram', shuriken: 'shuriken', casting_rod: 'hook',
  censer: 'censer', orb: 'orb', staff: 'bolt', wand: 'bolt', whip: 'whip', fan: 'ribbon',
};
// Change the literal weapon shape with a secondary equipped. Class symbols,
// such as the Marshal's barrier and Wizard's rune, express the skill itself.
const WEAPON_DETAIL = {
  crossbow: {
    arrows: 'quarrel', arrowRain: 'quarrels', rail: 'quarrel', rounds: 'quarrels',
    bobber: 'quarrel', hook: 'quarrel', fish: 'ripple', jet: 'quarrel',
  },
  chakram: { rounds: 'chakram', rail: 'chakram', shuriken: 'chakram', net: 'chakram', camera: 'aperture' },
  orb: { censer: 'orb' },
  fan: { whip: 'ribbon' },
  kerambit: { claws: 'daggers', shears: 'daggers' },
  parang: { axe: 'slash', umbrella: 'slash' },
  toya: { axe: 'staff', hammer: 'staff', spear: 'staff', sword: 'staff', baton: 'staff', wrench: 'staff', wheel: 'staff' },
};

/** Resolve one skill around its caster or its target. */
export function classAttackArt(classId, skill = null, stage = null, weapon = null) {
  const art = Object.hasOwn(ATTACK_ART, classId) ? ATTACK_ART[classId] : DEFAULT_ART;
  if (!skill) return art;
  const { color, bright } = art;
  if (skill.id === 'second_wind') return { motif: 'mend', color: '#58bf96', bright: '#ddfff0' };
  const special = skill.key == null && (skill.id == null || skill.tier === 'special');
  const authored = SHARED_MOTIF[skill.id] || (skill.alternate ? art.alternate : art[skill.key]);
  const motif = authored || (special ? WEAPON_MOTIF[weapon] : null) || art.motif;
  if (stage === 'support') return { motif, color, bright };
  // A caught blade opens at the foe. During the guard it rests across its caster.
  if (motif === 'scabbard' && stage === 'hit') return { motif: 'iaijutsu', color, bright };
  return { motif: WEAPON_DETAIL[weapon]?.[motif] ?? motif, color, bright };
}
