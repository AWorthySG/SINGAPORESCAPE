// V keeps one cooldown, bind, animation cue and saved id. Recovery always
// works without a target, even in the middle of preparing a spell. Only
// the short bonus and the gesture are specific to the current class.
import { TICK_MS } from '../config.js';

const forms = {
  // Name, action, motion, duration in ticks, and the normal combat modifiers.
  rogue: ['Smoke Escape', 'Slip away under your cloak.', 'slip', 6, { dodge:.18, crit:.07 }],
  swordsman: ['Reset Guard', 'Bring the sword back on line.', 'brace', 8, { reduce:.12, thorns:.14 }],
  corsair: ['Catch the Wind', 'Steady your footing on deck.', 'sway', 7, { dodge:.10, haste:14 }],
  paladin: ['Blessed Refuge', 'Raise your holy seal for protection.', 'prayer', 9, { reduce:.16, lifesteal:.02 }],
  knight: ['Bulwark', 'Set your shield and brace behind it.', 'brace', 7, { reduce:.21 }],
  berserker: ['Blood Oath', 'Grip the axe and fight through the pain.', 'rally', 6, { lifesteal:.075, dmg:.09 }],
  juggernaut: ['Lock Plates', 'Set your armour and absorb the next blows.', 'brace', 6, { reduce:.24 }],
  gladiator: ['Arena Salute', 'Raise your blade to the crowd.', 'salute', 8, { crit:.09, dmg:.07 }],
  lancer: ['Grounded Stance', 'Plant the butt of your spear and steady the point.', 'plant', 8, { reduce:.11, pierce:10 }],
  brawler: ['Tighten Wraps', 'Tighten your hand wraps between punches.', 'wrap', 7, { haste:16, lifesteal:.035 }],
  samurai: ['Quiet Draw', 'Rest your hand on the hilt and steady your breathing.', 'draw', 8, { crit:.075, critDmg:14 }],
  halberdier: ['Haft Guard', 'Turn the haft across your body.', 'brace', 8, { reduce:.10, thorns:.18 }],
  monk: ['Open Palm', 'Breathe out and return to an open stance.', 'prayer', 9, { dodge:.11, haste:9 }],
  merchant: ['Rainy Day Fund', 'Cash in your emergency reserve.', 'count', 8, { reduce:.11, dmg:.07 }],
  archer: ['Quick Nock', 'Ready the next arrow at your hip.', 'nock', 7, { haste:20 }],
  ranger: ['Read the Wind', 'Lower the longbow and judge the wind.', 'sight', 10, { crit:.06, pierce:8 }],
  pistoler: ['Gunslinger’s Nerve', 'Rebalance both revolvers and steady your wrists.', 'reset', 6, { haste:15, crit:.065 }],
  sniper: ['Check Zero', 'Check your sight and settle the stock.', 'sight', 8, { critDmg:18, pierce:9 }],
  ninja: ['Silent Retreat', 'Retreat behind a shadow veil.', 'slip', 8, { dodge:.20 }],
  wizard: ['Rune Circle', 'Trace a protective rune with your staff.', 'channel', 8, { reduce:.13, dmg:.06 }],
  sorcerer: ['Blood Rune', 'Draw vitality from your next spells.', 'channel', 7, { lifesteal:.085, pierce:6 }],
  priest: ['Benediction', 'Ask for protection as you recover.', 'prayer', 10, { reduce:.145 }],
  zealot: ['Tempered Flame', 'Fan the embers of the censer.', 'rally', 8, { dmg:.10, lifesteal:.035 }],
  dancer: ['Breathing Step', 'Step off the beat and return to the rhythm.', 'sway', 8, { dodge:.125, haste:10 }],

  hawker: ['Kitchen Break', 'Rest the spatula against the wok.', 'cool', 8, { haste:11, reduce:.09 }],
  fisher: ['Take Up Slack', 'Ease the rod back and gather the slack line.', 'reel', 8, { pierce:10, crit:.055 }],
  tailor: ['Reinforced Hem', 'Stitch a reinforcing seam into your clothes.', 'wrap', 9, { reduce:.125, dodge:.05 }],
  delivery_rider: ['Catch a Green Light', 'Shift your weight to weave through a gap.', 'ride', 7, { dodge:.14, haste:9 }],
  tuition_teacher: ['Spot the Error', 'Find a weak point in the marking scheme.', 'read', 9, { crit:.085, pierce:6 }],
  civil_servant: ['Safety Review', 'Check the file for risks before you resume.', 'read', 9, { reduce:.125, thorns:.095 }],
  policeman: ['Defensive Stance', 'Draw the baton close and guard your flank.', 'brace', 7, { reduce:.135, thorns:.155 }],
  ns_regular: ['Low Profile', 'Crouch behind the rifle for a steadier shot.', 'sight', 9, { reduce:.09, crit:.085 }],
  unemployed: ['Rain Check', 'Angle the umbrella against the downpour.', 'cool', 9, { dodge:.095, reduce:.085 }],
  firefighter: ['Cool Down', 'Cool your gear with a short spray.', 'cool', 8, { reduce:.15, haste:6 }],
  staff_nurse: ['Pressure Dressing', 'Secure a pressure dressing before moving.', 'wrap', 10, { reduce:.13, dodge:.035 }],
  estate_technician: ['Tighten Bolts', 'Secure loose fittings on your gear.', 'reset', 9, { reduce:.135, pierce:5 }],
  bus_captain: ['Defensive Driving', 'Straighten the wheel and shelter behind the cab.', 'ride', 8, { reduce:.18 }],
  barber: ['Oil the Shears', 'Oil your shears for a quicker cut.', 'reset', 8, { haste:12, pierce:9 }],
  florist: ['Rosewater Mist', 'Mist your bouquet and raise the thorns.', 'cool', 8, { thorns:.24, reduce:.075 }],
  wildlife_rescuer: ['Field Shelter', 'Use the net to keep the next blows away.', 'plant', 9, { dodge:.145, reduce:.04 }],
  social_influencer: ['Off Camera', 'Step out of frame for a quick reset.', 'slip', 8, { dodge:.13, crit:.05 }],
  financial_advisor: ['Hedge the Risk', 'Balance your exposure before the next exchange.', 'count', 10, { reduce:.09, thorns:.12 }],
  property_agent: ['Under Cover', 'Use the viewing sign as a shield.', 'brace', 7, { reduce:.15, dodge:.055 }],
  middle_manager: ['Protected Time', 'Block out time to regroup.', 'read', 9, { reduce:.11, haste:8 }],
  startup_founder: ['Extend Runway', 'Run a quick forecast and speed up the next launch.', 'read', 8, { haste:13, crit:.045 }],
  personal_trainer: ['Active Recovery', 'Loosen the shoulders and reset your breathing.', 'rally', 9, { haste:12, lifesteal:.027 }],
  grab_driver: ['Safe Distance', 'Ease off and leave room to manoeuvre.', 'ride', 8, { dodge:.10, reduce:.10 }],
  kopitiam_barista: ['Kopi Shot', 'Take a quick sip of strong kopi.', 'sip', 6, { haste:22 }],
  mrt_controller: ['Safety Interlock', 'Set the signal to protect the platform.', 'salute', 9, { reduce:.15, thorns:.055 }],
  queue_marshal: ['Close the Barrier', 'Brace the barrier across your lane.', 'plant', 8, { reduce:.14, thorns:.095 }],
  durian_seller: ['Spiked Reprisal', 'Turn the spines outwards to punish attackers.', 'brace', 8, { thorns:.32 }],
  wedding_emcee: ['Toast to Health', 'Raise a toast before the next announcement.', 'salute', 8, { dmg:.08, haste:9 }],
  carpark_attendant: ['Sheltered Bay', 'Step under cover and check the next ticket.', 'read', 8, { dodge:.11, reduce:.09 }],
  karung_guni: ['Salvage Armour', 'Pack the sack tight to absorb impacts.', 'brace', 9, { reduce:.115, thorns:.115 }],
  event_photographer: ['Refocus', 'Lower the camera and reset the focus ring.', 'sight', 8, { crit:.105, critDmg:8 }],
  bubble_tea_barista: ['Sugar Rush', 'Take a sip and pick up the pace.', 'sip', 7, { haste:13, dmg:.055 }],
  karaoke_host: ['Vocal Warm-Up', 'Open the chest and hold the next note.', 'rally', 8, { dmg:.075, pierce:9 }],
};

const stat = {
  dmg:'damage', haste:'attack speed', crit:'critical chance', critDmg:'critical damage',
  pierce:'armour pierce', lifesteal:'lifesteal', dodge:'dodge chance',
};
function effect([key, value]) {
  const pct = Math.round(value * 1000) / 10;
  if (key === 'reduce') return pct + '% less damage from attacks';
  if (key === 'thorns') return pct + '% damage reflection';
  const n = ['haste', 'pierce', 'critDmg'].includes(key) ? value : pct;
  return '+' + n + '% ' + stat[key];
}

export function classRecoveries(heal) {
  const moves = new Map();
  for (const [id, [name, action, motion, ticks, buff]] of Object.entries(forms)) {
    const span = ticks * TICK_MS / 1000;
    const effects = Object.entries(buff).map(effect).join(' and ');
    const dodge = buff.dodge ? ' Heavy blows halve this dodge bonus.' : '';
    const desc = action + ' Restore ' + Math.round(heal.healFrac * 100) +
      '% of your maximum life instantly. For ' + span + ' seconds you gain ' + effects + '.' + dodge;
    moves.set(id, { ...heal, name, motion, ticks, buff, desc });
  }
  return moves;
}
