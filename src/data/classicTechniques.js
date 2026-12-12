// Alternatives to the original class utility skills. Each trades part of
// the original skill's damage, protection or recovery for a different use.
export const CLASSIC_TECHNIQUES = {
  rogue: {
    name: 'Crippling Feint', kind: 'attack', dmgMul: 1.28, stun: 1,
    desc: 'Your next strike staggers the target for 1.2 seconds.',
  },
  swordsman: {
    name: 'High Guard', kind: 'buff', ticks: 8, healFrac: 0.07, buff: { reduce: 0.22 },
    desc: 'Restore 7% of maximum life. Take 22% less damage from attacks for 4.8 seconds.',
  },
  corsair: {
    name: 'Deck Brace', kind: 'guard', cd: 10, guardTicks: 3, counter: 0.22,
    desc: 'Halve incoming hits for 1.8 seconds. Counter for 22% of each hit’s damage before the guard reduction.',
  },
  paladin: {
    name: 'Aegis of Dawn', kind: 'guard', guardTicks: 4, counter: 0.25,
    desc: 'Halve incoming hits for 2.4 seconds. Counter for 25% of each hit’s damage before the guard reduction.',
  },
  knight: {
    name: 'Squire’s Tonic', kind: 'heal', healFrac: 0.16,
    desc: 'Restore 16% of maximum life.',
  },
  berserker: {
    name: 'Grim Resolve', kind: 'buff', ticks: 6, healFrac: 0.06, buff: { reduce: 0.28 },
    desc: 'Restore 6% of maximum life. Take 28% less damage from attacks for 3.6 seconds.',
  },
  juggernaut: {
    name: 'Plate Breaker', kind: 'attack', cd: 14, dmgMul: 1.28, sunder: 0.04,
    desc: 'Your next hit breaks armour for 6 seconds. Your follow-up hits deal 4% more damage, adjusted for boss armour.',
  },
  gladiator: {
    name: 'Ringcraft', kind: 'buff', ticks: 7, buff: { dodge: 0.23, reduce: 0.16 },
    desc: 'For 4.2 seconds, gain 23 percentage points of dodge chance and take 16% less damage from attacks.',
  },
  lancer: {
    name: 'Spearwall', kind: 'guard', guardTicks: 4, healFrac: 0.05,
    desc: 'Restore 5% of maximum life and halve incoming hits for 2.4 seconds.',
  },
  brawler: {
    name: 'Roll with It', kind: 'buff', ticks: 8, buff: { reduce: 0.15, mend: 0.02 },
    desc: 'For 4.8 seconds, take 15% less damage from attacks and restore 2% of maximum life every 0.6 seconds.',
  },
  samurai: {
    name: 'Scabbard Check', kind: 'guard', cd: 14, guardTicks: 3, unlock: 1, art: 'brace',
    desc: 'Halve incoming hits for 1.8 seconds. After your first block, you have 3.6 seconds to use Iaijutsu on that attacker for 20% more damage and 12 extra armour pierce.',
  },
  halberdier: {
    name: 'Hook the Rank', kind: 'attack', cd: 14, dmgMul: 1.25, cleave: 1.35,
    desc: 'Your next strike deals 35% more cleave damage to nearby foes.',
  },
  monk: {
    name: 'Centred Breath', kind: 'heal', healFrac: 0.1, chi: 1,
    desc: 'Restore 10% of maximum life and gain 1 Chi.',
  },
  merchant: {
    name: 'Cover Premium', kind: 'buff', cost: 6, ticks: 7, healFrac: 0.04, buff: { reduce: 0.28 },
    desc: 'Restore 4% of maximum life. Take 28% less damage from attacks for 4.2 seconds.',
  },
  archer: {
    name: 'Binding Shot', kind: 'attack', dmgMul: 1.28, stun: 1,
    desc: 'Your next shot staggers its main target for 1.2 seconds.',
  },
  ranger: {
    name: 'Watch the Treeline', kind: 'buff', ticks: 8, buff: { reduce: 0.23, crit: 0.08 },
    desc: 'For 4.8 seconds, take 23% less damage from attacks and gain 8 percentage points of critical hit chance.',
  },
  pistoler: {
    name: 'Take Cover', kind: 'guard', cd: 11, guardTicks: 4,
    desc: 'Take cover and halve incoming hits for 2.4 seconds.',
  },
  sniper: {
    name: 'Pinning Round', kind: 'attack', cd: 14, dmgMul: 1.3, stun: 1,
    desc: 'Your next shot staggers the target for 1.2 seconds.',
  },
  ninja: {
    name: 'Decoy Talisman', kind: 'buff', ticks: 7, buff: { reduce: 0.2, mend: 0.02 },
    desc: 'For 4.2 seconds, take 20% less damage from attacks and restore 2% of maximum life every 0.6 seconds.',
  },
  wizard: {
    name: 'Arcane Recovery', kind: 'heal', healFrac: 0.18,
    desc: 'Restore 18% of maximum life.',
  },
  sorcerer: {
    name: 'Hexguard', kind: 'buff', ticks: 6, buff: { reduce: 0.29 }, strike: { dmgMul: 1.25, stun: 1 },
    desc: 'Take 29% less damage from attacks for 3.6 seconds. Your next spell staggers the target for 1.2 seconds.',
  },
  priest: {
    name: 'Prayer of Respite', kind: 'buff', ticks: 6, healFrac: 0.07, buff: { mend: 0.03 },
    desc: 'Restore 7% of maximum life now, then 3% of maximum life every 0.6 seconds for 3.6 seconds.',
  },
  zealot: {
    name: 'Ashen Offering', kind: 'attack', cd: 14, lifeCost: 0.08, dmgMul: 1.65, guaranteed: true, holyfire: 0.06,
    desc: 'Spend 8% of current life on your next cast. It rolls high and leaves holy fire for 5 seconds, adding 6% of the first hit’s damage to each follow-up hit.',
  },
  dancer: {
    name: 'Find Your Feet', kind: 'buff', ticks: 6, rhythm: 2, buff: { dodge: 0.17 },
    desc: 'Build 2 Rhythm immediately and gain 17 percentage points of dodge chance for 3.6 seconds.',
  },
};
