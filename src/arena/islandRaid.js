// Shared by the island Worker and the battle HUD. Technique names come from
// the class book, but the effects below apply only inside a party battle.
import { CLASSIC_TECHNIQUES } from '../data/classicTechniques.js';
import { JOB_KITS } from '../data/jobs/index.js';

export const RAID_BOSSES = {
  merlion: {
    id: 'merlion', asset: 'merlion', name: 'The Merlion', region: 'Sentosa Beach',
    difficulty: 'Easy', tactic: 'Guard as each wave lands. Save a skill to interrupt the whirlpool.',
  },
  night_safari_tiger: {
    id: 'night_safari_tiger', asset: 'night_safari_tiger', name: 'Night Safari Tiger', region: 'Bukit Timah',
    difficulty: 'Normal', tactic: 'Watch for a marked player. After half health, the tiger pounces twice on different targets.',
  },
  mangrove_hydra: {
    id: 'mangrove_hydra', asset: 'mangrove_hydra', name: 'Mangrove Hydra', region: 'MacRitchie Reservoir',
    difficulty: 'Hard', tactic: 'Strike together during Regrowth to stop the heads healing. Guard against venom.',
  },
};

export const RAID_COOLDOWNS = { attack: 850, skill: 5200, guard: 4300, aid: 12000 };
export const RAID_HINTS = {
  attack: 'Hit for 12 damage. Attacks also break enemy casts.',
  skill: 'Use your class technique.',
  guard: 'Avoid all incoming damage for 1.8 seconds. Time it just before impact.',
  aid: 'Revive a fallen ally with 40 HP or heal the most injured player for 30 HP.',
};

// A party needs no specific profession. Everyone can guard and revive. A
// technique gives each class a reason to time its use around teammates.
const techniques = {
  rogue: ['finish', 32], swordsman: ['cover', 29], corsair: ['counter', 28],
  paladin: ['shield', 23], knight: ['recover', 28], berserker: ['desperate', 33],
  juggernaut: ['break', 34], gladiator: ['counter', 27], lancer: ['shield', 24],
  brawler: ['desperate', 32], samurai: ['counter', 29], halberdier: ['break', 35],
  monk: ['recover', 30], merchant: ['mend', 23], archer: ['break', 33],
  ranger: ['mark', 29], pistoler: ['cover', 30], sniper: ['finish', 34],
  ninja: ['cover', 31], wizard: ['recover', 29], sorcerer: ['shield', 22],
  priest: ['rescue', 18], zealot: ['desperate', 34], dancer: ['rally', 27],
  hawker: ['rally', 28], fisher: ['recover', 31], tailor: ['mend', 22],
  delivery_rider: ['rally', 29], tuition_teacher: ['mark', 30], civil_servant: ['finish', 33],
  policeman: ['break', 36], ns_regular: ['mark', 31], unemployed: ['recover', 27],
  firefighter: ['break', 32], staff_nurse: ['rescue', 17], estate_technician: ['shield', 25],
  bus_captain: ['break', 37], barber: ['finish', 35], florist: ['mend', 24],
  wildlife_rescuer: ['rescue', 19], social_influencer: ['mark', 28], financial_advisor: ['shield', 21],
  property_agent: ['cover', 28], middle_manager: ['rally', 26], startup_founder: ['desperate', 31],
  personal_trainer: ['counter', 26], kopitiam_barista: ['mend', 25], mrt_controller: ['shield', 26],
  queue_marshal: ['mark', 27], durian_seller: ['finish', 31], wedding_emcee: ['rally', 30],
  carpark_attendant: ['break', 31], karung_guni: ['recover', 26], event_photographer: ['mark', 32],
  bubble_tea_barista: ['break', 30], karaoke_host: ['cover', 27],
};
const effects = {
  finish: ['Finisher', 'Deal 20 more below half boss HP.'],
  desperate: ['Striker', 'Deal 18 more below half your HP.'],
  cover: ['Skirmisher', 'Guard yourself for 1.8s.'],
  counter: ['Counter', 'Deal 22 more within 3s of blocking a hit.'],
  break: ['Breaker', 'Hits count double toward interrupting a cast.'],
  recover: ['Survivor', 'Restore 14 of your own HP.'],
  mend: ['Healer', 'Heal every living player for 7 HP.'],
  rescue: ['Medic', 'Revive or heal the weakest ally for 20 HP.'],
  shield: ['Sentinel', 'Guard the party for 1.2s.'],
  mark: ['Spotter', 'All hits deal 20% more for 3s.'],
  rally: ['Leader', 'Cut 2s off everyone’s Aid cooldown.'],
};

const kits = Object.fromEntries(Object.entries(techniques).map(([cls, [effect, damage]]) => {
  const technique = CLASSIC_TECHNIQUES[cls] || JOB_KITS[cls].technique;
  const [role, detail] = effects[effect];
  return [cls, { role, name: technique.name, damage, effect, description: 'Hit for ' + damage + '. ' + detail }];
}));

export function raidKit(cls) {
  return Object.hasOwn(kits, cls) ? kits[cls] : null;
}
