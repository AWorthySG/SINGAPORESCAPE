// Palette, followed by the motifs for Z, X, C, B and Shift+Z.
const profile = (color, bright, z, x, c, b, alternate) =>
  Object.freeze({ color, bright, motif: z, Z: z, X: x, C: c, B: b, alternate });

const ATTACK_ART = {
  rogue: profile('#329b99', '#ccfff2', 'daggers', 'afterimage', 'smoke', 'cuts', 'slash'),
  swordsman: profile('#548fdd', '#def1ff', 'slash', 'sword', 'guard', 'sword', 'guard'),
  corsair: profile('#39b9d4', '#d6fbff', 'slash', 'wave', 'cup', 'cannon', 'guard'),
  paladin: profile('#e5ac35', '#fff3af', 'mace', 'sun', 'mend', 'hammer', 'guard'),
  knight: profile('#7278dc', '#e7e6ff', 'spear', 'shieldWall', 'guard', 'sword', 'mend'),
  berserker: profile('#e06642', '#ffd59e', 'axe', 'flame', 'drop', 'axe', 'guard'),
  juggernaut: profile('#858db2', '#eff3ff', 'hammer', 'guard', 'shieldWall', 'fissure', 'hammer'),
  gladiator: profile('#d99938', '#ffe5ac', 'slash', 'crown', 'pulse', 'sword', 'ring'),
  lancer: profile('#71b1ee', '#e6f8ff', 'spear', 'phalanx', 'spear', 'phalanx', 'phalanx'),
  brawler: profile('#e97768', '#ffddce', 'claws', 'fists', 'claws', 'claws', 'ring'),
  samurai: profile('#c7527c', '#ffddea', 'iaijutsu', 'petal', 'meditate', 'cuts', 'scabbard'),
  halberdier: profile('#b97f52', '#ffe4be', 'halberd', 'phalanx', 'guard', 'cuts', 'halberd'),
  monk: profile('#67b994', '#d6ffe2', 'fists', 'meditate', 'palm', 'fists', 'meditate'),
  merchant: profile('#dfac45', '#fff1bc', 'coins', 'shieldWall', 'sack', 'coins', 'guard'),
  archer: profile('#9abb4d', '#f1ffbd', 'arrows', 'sight', 'ribbon', 'arrowRain', 'net'),
  ranger: profile('#4aae70', '#d5ffd9', 'draw', 'sight', 'petal', 'eagleEye', 'petal'),
  pistoler: profile('#36b4ac', '#ddfff4', 'rounds', 'rounds', 'ribbon', 'rounds', 'guard'),
  sniper: profile('#b4a85a', '#fff2b5', 'sight', 'focus', 'petal', 'rail', 'rail'),
  ninja: profile('#8e64cf', '#e8d9ff', 'shuriken', 'afterimage', 'smoke', 'shuriken', 'paper'),
  wizard: profile('#7775e6', '#e0e8ff', 'bolt', 'rune', 'ward', 'meteor', 'mend'),
  sorcerer: profile('#c25dcf', '#feddff', 'hex', 'rune', 'drain', 'chaos', 'hex'),
  priest: profile('#e9bd67', '#fff9d8', 'sun', 'wings', 'ward', 'judgement', 'meditate'),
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
  personal_trainer: profile('#ed7a36', '#ffe3b3', 'kettlebell', 'flame', 'shake', 'barbell', 'guard'),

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
  aworthy_resolve: 'crown',
};

// The opening strike of a buff is painted at the *target*. Reserve the
// protection, drink, heal or disguise for the player who actually gains it.
const STRIKE_IMPACT = {
  battle_cry: 'slash', focus: 'arrows', mana_flow: 'bolt', tempo: 'whip',
  shadow_step: 'daggers', vanish: 'slash', battle_focus: 'slash', sea_legs: 'cuts', grog: 'wave',
  holy_aura: 'mace', lay_on_hands: 'sun', shield_wall: 'sword', berserk_rage: 'axe',
  iron_skin: 'hammer', crowd_roar: 'slash', victory_rush: 'sword', phalanx_stance: 'spear',
  adrenaline_rush: 'claws', feral_instinct: 'cuts', bushido: 'iaijutsu', meditate: 'petal', hold_the_line: 'halberd',
  inner_focus: 'fists', hire_bodyguards: 'coins', pay_off: 'coins', eagle_eye: 'arrows',
  disengage: 'arrows', fan_the_hammer: 'salvo', dive_roll: 'rounds', hold_breath: 'rail', ghillie: 'sight',
  smoke_bomb: 'shuriken', sorcerer_technique: 'drain',
  arcane_power: 'bolt', dark_pact: 'drain', uplift: 'sun', rekindle: 'pillar', burning_oath: 'censer',
  wok_lid: 'spatula', steady_footing: 'hook', double_lining: 'needle', wet_weather_gear: 'parcel', study_break: 'book',
  patrol_guard: 'baton', field_dressing: 'rounds', take_shelter: 'umbrellaJab', protective_gear: 'jet',
  nurse_first_aid: 'pulse', safety_check: 'wrench', brake_check: 'wheel', cape_flick: 'shears',
  fresh_arrangement: 'thorn', field_gloves: 'net', sponsored_content: 'flash', diversify: 'coins',
  viewing_by_appointment: 'key', out_of_office: 'envelope', pivot: 'bolt', protein_shake: 'kettlebell',
  kopitiam_barista_c: 'pour', mrt_controller_c: 'train', wedding_emcee_c: 'soundwave',
  carpark_attendant_c: 'ticket', event_photographer_c: 'flash', bubble_tea_barista_c: 'pearls', karaoke_host_c: 'soundwave',
  // The alternate utility shares its class's palette but has its own hit.
  hawker_technique: 'wok', fisher_technique: 'ice', tailor_technique: 'needle', delivery_rider_technique: 'parcel',
  ns_regular_technique: 'rail', unemployed_technique: 'umbrellaJab', staff_nurse_technique: 'pulse',
  estate_technician_technique: 'gear', florist_technique: 'thorn', social_influencer_technique: 'flash',
  financial_advisor_technique: 'coins', middle_manager_technique: 'links', startup_founder_technique: 'bolt',
  personal_trainer_technique: 'barbell', kopitiam_barista_technique: 'pour', queue_marshal_technique: 'clamp',
  durian_seller_technique: 'durian', karung_guni_technique: 'gear', event_photographer_technique: 'aperture',
};

const WEAPON_MOTIF = {
  dagger: 'daggers', kerambit: 'hooks', katana: 'iaijutsu', claws: 'claws',
  sword: 'sword', longsword: 'sword', '2h_sword': 'sword', scimitar: 'slash', parang: 'slash',
  mace: 'mace', warhammer: 'hammer', battleaxe: 'axe', halberd: 'halberd', spear: 'spear', toya: 'staff',
  shortbow: 'arrows', longbow: 'rail', crossbow: 'quarrel', pistol: 'rounds', rifle: 'rail',
  service_carbine: 'rounds', chakram: 'chakram', shuriken: 'shuriken', casting_rod: 'hook',
  censer: 'censer', orb: 'orb', staff: 'bolt', wand: 'bolt', whip: 'whip', fan: 'fan',
};
// Change the literal weapon shape with a secondary equipped. Class symbols,
// such as the Marshal's barrier and Wizard's rune, express the skill itself.
const WEAPON_DETAIL = {
  crossbow: {
    arrows: 'quarrel', arrowRain: 'quarrels', rail: 'quarrel', rounds: 'quarrels',
    bobber: 'quarrel', hook: 'quarrel', fish: 'ripple', jet: 'quarrel', net: 'quarrel',
  },
  chakram: { rounds: 'chakram', salvo: 'chakram', rail: 'chakram', shuriken: 'chakram', net: 'chakram', camera: 'aperture' },
  orb: { censer: 'orb' },
  fan: { whip: 'fan' },
  kerambit: { claws: 'hooks', shears: 'hooks', daggers: 'hooks' },
  parang: { axe: 'slash', sword: 'slash', iaijutsu: 'slash', umbrella: 'slash', umbrellaJab: 'slash', spatula: 'slash' },
  toya: {
    axe: 'staff', halberd: 'staff', mace: 'staff', hammer: 'staff', spear: 'staff', sword: 'staff',
    baton: 'staff', wrench: 'staff', wheel: 'staff', kettlebell: 'staff', barbell: 'staff',
  },
};

// A second, moving silhouette identifies the action even if the class uses
// the same prop for several skills, or a secondary weapon replaces that prop.
// Keep this independent of the weapon and of the class palette.
const SKILL_FLOURISH = {
  aworthy_resolve: 'crest',
  quickdraw: 'double', fan_the_hammer: 'fan', bullet_hell: 'barrage',
  shadow_stars: 'stars', thousand_blades: 'blades',
  aimed_shot: 'draw', steady_aim: 'lock',
  wizard_meteor: 'rain', arrow_rain: 'rain', arrow_storm: 'rain',
};

export function skillFlourish(skill, stage) {
  if (skill.alternate) return 'sigil';
  if (Object.hasOwn(SKILL_FLOURISH, skill.id)) return SKILL_FLOURISH[skill.id];
  switch (skill.key) {
    case 'Z': return skill.hits > 1 ? 'double' : 'spark';
    case 'X': return skill.aoe || skill.sweep || skill.strike?.aoe ? 'ripple' : 'echo';
    case 'C':
      if (skill.buff?.dodge || skill.lifesteal) return 'vortex';
      if (stage === 'hit' || skill.kind === 'attack') return 'pincer';
      if (skill.kind === 'heal') return 'bloom';
      return 'bastion';
    case 'V': return 'renew';
    case 'B': return skill.hits > 1 ? 'flurry' : 'nova';
    default: return null; // Weapon specials retain their own treatment.
  }
}

/** Resolve one skill around its caster or its target. */
export function classAttackArt(classId, skill = null, stage = null, weapon = null) {
  const art = Object.hasOwn(ATTACK_ART, classId) ? ATTACK_ART[classId] : DEFAULT_ART;
  if (!skill) return art;
  const { color, bright } = art;
  if (skill.id === 'second_wind') return { motif: 'mend', color: '#58bf96', bright: '#ddfff0' };
  const special = skill.key == null && (skill.id == null || skill.id === 'weapon_special' || skill.tier === 'special');
  // A future support skill with damage must never put its own heal or
  // defensive emblem on an enemy, even before it gets an authored impact.
  const impact = stage === 'hit' && skill.strike && (STRIKE_IMPACT[skill.id] || WEAPON_MOTIF[weapon] || art.motif);
  const authored = impact || SHARED_MOTIF[skill.id] || (skill.alternate ? art.alternate : art[skill.key]);
  const volley = special && skill.hits > 1 && (weapon === 'shortbow' || weapon === 'longbow');
  const motif = authored || (volley ? 'arrowRain' : special && WEAPON_MOTIF[weapon]) || art.motif;
  if (stage === 'support') return { motif: motif === 'draw' && weapon === 'crossbow' ? 'quarrel' : motif, color, bright };
  // A caught blade opens at the foe. During the guard it rests across its caster.
  if (motif === 'scabbard' && stage === 'hit') return { motif: 'iaijutsu', color, bright };
  return { motif: WEAPON_DETAIL[weapon]?.[motif] ?? motif, color, bright };
}
