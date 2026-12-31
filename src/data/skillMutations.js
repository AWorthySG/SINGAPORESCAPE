// Permanent combat level, in bar order. Every active slot gets its first
// choice before any second choices open. Passive rides have no branches.
const levels = {
  Z: [100, 750, 4000],
  X: [150, 1000, 5000],
  C: [200, 1250, 6000],
  V: [300, 1500, 7000],
  B: [400, 2000, 8500],
  technique: [500, 2500, 10000],
};

export function mutationLevel(skill, index) {
  const row = skill.alternate ? levels.technique : levels[skill.key];
  return Math.max(skill.unlock || 1, row?.[index] ?? Infinity);
}

// Each class gets a named set for its opener. The other slots offer
// complementary branches according to what the skill actually does.
// Save effect ids, never labels or positions in this table.
const opener = {
  rogue: 'first Ambush|rend Serrated edge|dodge Slip away',
  swordsman: 'riposte Turn the blade|pierce Half-sword|ward Crossguard',
  corsair: 'rend Keelhaul|drain Privateer|wide Broadside',
  paladin: 'burn Sacred brand|ward Sanctuary|heal Lay on hands',
  knight: 'pierce Couch lance|counter Spiked shield|focus Vow of steel',
  berserker: 'risk Red mist|drain Blood feast|finish Last axe',
  juggernaut: 'wide Fault line|ward Iron hide|boss Siege breaker',
  gladiator: 'riposte Arena reversal|haste Crowd favourite|rend Barbed net',
  lancer: 'pierce Lance point|first Cavalry charge|crit Eagle standard',
  brawler: 'rend Split knuckle|risk Bare fists|near Inside guard',
  samurai: 'first Quick sheath|finish Final cut|riposte Still water',
  halberdier: 'wide Crescent sweep|boss Giant hook|pierce Pike head',
  monk: 'near One inch|focus Clear mind|dodge Floating step',
  merchant: 'wide Loose change|crit Market tip|ward Rainy day',
  archer: 'wide Split fletching|rend Hooked heads|haste Light quiver',
  ranger: 'crit Survey the wind|haste Rapid draw|piercing Bodkin arrows',
  pistoler: 'first High noon|near Point blank|dodge Side step',
  sniper: 'far Long zero|pierce Tungsten core|finish Clean shot',
  ninja: 'dodge Smoke screen|rend Jagged stars|first Silent entry',
  wizard: 'burn Ember rune|wide Arcane ripple|focus Spell weave',
  sorcerer: 'drain Hungry hex|risk Dark bargain|boss Malediction',
  priest: 'heal Benediction|burn Consecrate|focus Hymn',
  zealot: 'risk Martyr’s oath|burn Altar fire|drain Offering',
  dancer: 'haste Double time|wide Ribbon circle|dodge Pirouette',
  hawker: 'burn Wok hei|near Hot plate|haste Lunch rush',
  fisher: 'far Surf cast|rend Barbed hook|drain Fresh catch',
  tailor: 'pierce Needle point|ward Double seam|rend Unpick',
  delivery_rider: 'haste Priority order|first Express drop|dodge Lane change',
  tuition_teacher: 'crit Model answer|focus Extra lesson|finish Final paper',
  civil_servant: 'ward Safety clause|boss Escalation|pierce Fast approval',
  policeman: 'riposte Intercept|ward Riot shield|first Surprise raid',
  ns_regular: 'pierce Armour detail|crit Range day|boss Platoon fire',
  unemployed: 'risk Last dollar|dodge Umbrella shuffle|focus New lead',
  firefighter: 'wide Spray pattern|pierce Jet nozzle|heal First response',
  staff_nurse: 'heal Triage|ward Scrub in|piercing Fine gauge',
  estate_technician: 'boss Heavy wrench|counter Live wire|focus Reset switch',
  bus_captain: 'wide Bendy bus|first Express service|ward Safety belt',
  grab_driver: 'first Early pick-up|wide Shared ride|dodge Blind spot',
  barber: 'finish Close shave|rend Straight razor|haste Speed trim',
  florist: 'ward Flower wall|heal Herbal bouquet|counter Rose thorns',
  wildlife_rescuer: 'wide Cast net|dodge Quiet steps|focus Rescue kit',
  social_influencer: 'first Going viral|crit Ring light|haste Trending',
  financial_advisor: 'risk High yield|ward Fixed deposit|drain Dividends',
  property_agent: 'finish Close the deal|haste Open house|boss En bloc',
  middle_manager: 'focus Delegate|wide All hands|crit Performance review',
  startup_founder: 'risk Burn rate|haste Ship early|first First mover',
  personal_trainer: 'near Heavy set|riposte Spotter|heal Recovery day',
  kopitiam_barista: 'haste Kopi gao|burn Scalding brew|focus Second cup',
  mrt_controller: 'wide Platform sweep|first First train|ward Stand clear',
  queue_marshal: 'pierce Single file|counter Hold the line|boss Crowd control',
  durian_seller: 'counter Thorn coat|near Split husk|crit Golden flesh',
  wedding_emcee: 'haste Yam seng|focus Second toast|heal Tea ceremony',
  carpark_attendant: 'first Surprise check|pierce Wheel clamp|finish Final notice',
  karung_guni: 'drain Salvage|wide Trolley swing|ward Cardboard armour',
  event_photographer: 'crit Catch the light|far Telephoto|wide Panorama',
  bubble_tea_barista: 'haste Double shake|wide Pearl spill|drain Brown sugar',
  karaoke_host: 'focus Song request|crit High note|heal Duet',
};

const effects = {
  first: ['Opening blow', 'Deal 36% more strike damage while the target has at least 75% life.'],
  near: ['Close quarters', 'Deal 24% more strike damage within 2 tiles.'],
  far: ['Long reach', 'Deal 30% more strike damage from at least 4 tiles away.'],
  risk: ['Last stand', 'Deal 40% more strike damage while your life is at or below half.'],
  boss: ['Giant slayer', 'Deal 28% more strike damage to bosses and champions.'],
  finish: ['Finishing blow', 'Gain +50% execution damage below 35% target life.'],
  pierce: ['Breach', 'This strike gains +22% armour pierce.'],
  rend: ['Deep cut', 'The first hit adds 8% of its damage as bleeding on later hits for 4s.'],
  burn: ['Kindle', 'The first hit adds 7% of its damage as holy fire on later hits for 5s.'],
  drain: ['Siphon', 'Heal for an extra 8% of this strike’s damage.'],
  wide: ['Shockwave', 'Extend this strike’s area by 1 tile, or hit adjacent foes if it has no area.'],
  riposte: ['Reversal', 'Deal 45% more strike damage while braced or while the enemy winds up.'],
  ward: ['Shelter', 'Take 12% less damage for 3s.', { reduce: .12 }],
  counter: ['Bramble', 'Reflect 35% of incoming damage for 3s.', { thorns: .35 }],
  haste: ['Quickstep', 'Gain 25% attack speed for 3s.', { haste: 25 }],
  crit: ['Pinpoint', 'Gain +18% crit chance for 3s.', { crit: .18 }],
  piercing: ['Find a gap', 'Gain +15% armour pierce for 3s.', { pierce: 15 }],
  dodge: ['Elusive', 'Gain +15% dodge chance for 3s. Heavy hits halve this bonus.', { dodge: .15 }],
  focus: ['Catch breath', 'Restore 6 SP on use.'],
  heal: ['Patch up', 'Restore 3% of maximum life on use.'],
  refresh: ['Second chance', 'Shorten your longest other active skill cooldown by 1.2s.'],
  ricochet: ['Ricochet', 'Bounce 45% of the burst’s pre-crit damage to another foe within 3 tiles. It rolls its own crit.'],
  crossfire: ['Gunslinger', 'With two pistols, fire an extra off-hand shot after shots one and two. Normal ammo rules apply.'],
  execution: ['Executioner', 'Add 16% damage per previous main-hand shot in this burst, up to +80%.'],
};

const profiles = {
  Z: ['pierce', 'haste', 'drain'],
  X: ['boss', 'finish', 'piercing'],
  C: ['counter', 'heal', 'crit'],
  V: ['ward', 'refresh', 'focus'],
  B: ['wide', 'boss', 'risk'],
  technique: ['refresh', 'first', 'riposte'],
};
const support = ['ward', 'haste', 'focus', 'crit', 'piercing', 'dodge', 'heal', 'counter', 'refresh'];

export function branchesFor(cls, ab) {
  if (!ab || ab.kind === 'passive' || ab.setSkill || !Object.hasOwn(opener, cls)) return [];
  const custom = ab.key === 'Z' ? opener[cls].split('|') : [];
  const names = new Map(custom.map(line => [line.split(' ')[0], line.slice(line.indexOf(' ') + 1)]));
  const profile = ab.id === 'fan_the_hammer' ? ['ricochet', 'crossfire', 'execution'] : profiles[ab.key] || profiles.technique;
  const strike = ab.kind === 'attack' ? ab : ab.strike;
  const ids = [...new Set([...names.keys(), ...profile, ...support])].filter(id =>
    (strike || support.includes(id)) && !(id === 'wide' && (strike?.sweep || strike?.smoke)));
  return ids.slice(0, 3).map(id => {
    const [name, text, buff] = effects[id];
    return { id, name: names.get(id) || name, text, buff };
  });
}
