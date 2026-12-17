// Alternatives to the original class utility skills. Each trades part of
// the original skill's damage, protection or recovery for a different use.
export const CLASSIC_TECHNIQUES = {
  rogue: {
    name: 'Crippling Feint', kind: 'attack', dmgMul: 1.28, stun: 1,
    desc: 'Strike your target and stun them for 1.2 seconds.',
  },
  swordsman: {
    name: 'High Guard', kind: 'buff', ticks: 8, healFrac: 0.07, buff: { reduce: 0.22 },
    desc: 'Restore 7% of your maximum life and take 22% less damage from attacks for 4.8 seconds.',
  },
  corsair: {
    name: 'Deck Brace', kind: 'guard', cd: 10, guardTicks: 3, counter: 0.22,
    desc: 'Take half damage from attacks for 1.8 seconds. Reflect 22% of each hit’s damage before your guard reduces it.',
  },
  paladin: {
    name: 'Aegis of Dawn', kind: 'guard', guardTicks: 4, counter: 0.25,
    desc: 'Take half damage from attacks for 2.4 seconds. Reflect 25% of each hit’s damage before your guard reduces it.',
  },
  knight: {
    name: 'Squire’s Tonic', kind: 'heal', healFrac: 0.16,
    desc: 'Restore 16% of your maximum life.',
  },
  berserker: {
    name: 'Grim Resolve', kind: 'buff', ticks: 6, healFrac: 0.06, buff: { reduce: 0.28 },
    desc: 'Restore 6% of your maximum life and take 28% less damage from attacks for 3.6 seconds.',
  },
  juggernaut: {
    name: 'Plate Breaker', kind: 'attack', cd: 14, dmgMul: 1.28, sunder: 0.04,
    desc: 'Break your target’s armour for 6 seconds. Your follow-up attacks deal 4% more damage. The bonus varies against bosses.',
  },
  gladiator: {
    name: 'Ringcraft', kind: 'buff', ticks: 7, buff: { dodge: 0.23, reduce: 0.16 },
    desc: 'Take 16% less damage from attacks for 4.2 seconds. During that time, gain 23 percentage points of dodge chance. Heavy attacks halve the dodge bonus.',
  },
  lancer: {
    name: 'Spearwall', kind: 'guard', guardTicks: 4, healFrac: 0.05,
    desc: 'Restore 5% of your maximum life and take half damage from attacks for 2.4 seconds.',
  },
  brawler: {
    name: 'Roll with It', kind: 'buff', ticks: 8, buff: { reduce: 0.15, mend: 0.02 },
    desc: 'Take 15% less damage from attacks for 4.8 seconds. While protected, restore 2% of your maximum life every 0.6 seconds.',
  },
  samurai: {
    name: 'Scabbard Check', kind: 'guard', cd: 14, guardTicks: 3, unlock: 1, art: 'brace',
    desc: 'Take half damage from attacks for 1.8 seconds. After your first block, use Iaijutsu on that attacker within 3.6 seconds for 20% more damage and 12 extra armour pierce.',
  },
  halberdier: {
    name: 'Hook the Rank', kind: 'attack', cd: 14, dmgMul: 1.25, cleave: 1.35,
    desc: 'Sweep through your target. Nearby enemies caught in the swing take up to 35% more cleave damage than usual.',
  },
  monk: {
    name: 'Centred Breath', kind: 'heal', healFrac: 0.1, chi: 1,
    desc: 'Gain 1 Chi and restore 10% of your maximum life.',
  },
  merchant: {
    name: 'Cover Premium', kind: 'buff', cost: 6, ticks: 7, healFrac: 0.04, buff: { reduce: 0.28 },
    desc: 'Spend coins to restore 4% of your maximum life and take 28% less damage from attacks for 4.2 seconds.',
  },
  archer: {
    name: 'Binding Shot', kind: 'attack', dmgMul: 1.28, stun: 1,
    desc: 'Shoot your main target and stun them for 1.2 seconds.',
  },
  ranger: {
    name: 'Watch the Treeline', kind: 'buff', ticks: 8, buff: { reduce: 0.23, crit: 0.08 },
    desc: 'Take 23% less damage from attacks for 4.8 seconds. During that time, gain 8 percentage points of critical hit chance.',
  },
  pistoler: {
    name: 'Take Cover', kind: 'guard', cd: 11, guardTicks: 4,
    desc: 'Take cover for 2.4 seconds. Enemy attacks deal half damage while you’re in cover.',
  },
  sniper: {
    name: 'Pinning Round', kind: 'attack', cd: 14, dmgMul: 1.3, stun: 1,
    desc: 'Fire a shot that stuns your target for 1.2 seconds.',
  },
  ninja: {
    name: 'Decoy Talisman', kind: 'buff', ticks: 7, buff: { reduce: 0.2, mend: 0.02 },
    desc: 'Take 20% less damage from attacks for 4.2 seconds. While protected, restore 2% of your maximum life every 0.6 seconds.',
  },
  wizard: {
    name: 'Arcane Recovery', kind: 'heal', healFrac: 0.18,
    desc: 'Restore 18% of your maximum life.',
  },
  sorcerer: {
    name: 'Hexguard', kind: 'buff', ticks: 6, buff: { reduce: 0.29 }, strike: { dmgMul: 1.25, stun: 1 },
    desc: 'Take 29% less damage from attacks for 3.6 seconds. Strike with a spell that stuns your target for 1.2 seconds.',
  },
  priest: {
    name: 'Prayer of Respite', kind: 'buff', ticks: 6, healFrac: 0.07, buff: { mend: 0.03 },
    desc: 'Restore 7% of your maximum life immediately. For 3.6 seconds, recover another 3% of your maximum life every 0.6 seconds.',
  },
  zealot: {
    name: 'Ashen Offering', kind: 'attack', cd: 14, lifeCost: 0.08, dmgMul: 1.65, guaranteed: true, holyfire: 0.06,
    desc: 'Spend 8% of your current life to set your target alight for 5 seconds. Each follow-up hit deals extra holy fire damage equal to 6% of the opening hit.',
  },
  dancer: {
    name: 'Find Your Feet', kind: 'buff', ticks: 6, rhythm: 2, buff: { dodge: 0.17 },
    desc: 'Gain 2 Rhythm immediately. Raise your dodge chance by 17 percentage points for 3.6 seconds. Heavy attacks halve the dodge bonus.',
  },
};
