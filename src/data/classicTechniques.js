// Alternatives to the original class utility skills. Each trades part of
// the original skill's damage, protection or recovery for a different use.
export const CLASSIC_TECHNIQUES = {
  rogue: {
    name: 'Crippling Feint', kind: 'attack', dmgMul: 1.28, stun: 1,
    desc: 'Your next stab staggers the target for 2 ticks. Base damage is ~1.28x.',
  },
  swordsman: {
    name: 'High Guard', kind: 'buff', ticks: 8, healFrac: 0.07, buff: { reduce: 0.22 },
    desc: 'Recover 7% of maximum life and take 22% less damage from incoming attacks for 8 ticks.',
  },
  corsair: {
    name: 'Deck Brace', kind: 'guard', cd: 10, guardTicks: 3, counter: 0.22,
    desc: 'Brace against the roll of the deck. Halve incoming blows for 3 ticks and return 22% of each blow.',
  },
  paladin: {
    name: 'Aegis of Dawn', kind: 'guard', guardTicks: 4, counter: 0.25,
    desc: 'Raise a shield of light. Halve incoming blows for 4 ticks and return 25% of each blow.',
  },
  knight: {
    name: 'Squire’s Tonic', kind: 'heal', healFrac: 0.16,
    desc: 'Drink a restorative to recover 16% of maximum life at once.',
  },
  berserker: {
    name: 'Grim Resolve', kind: 'buff', ticks: 6, healFrac: 0.06, buff: { reduce: 0.28 },
    desc: 'Steady yourself. Recover 6% of maximum life and take 28% less damage from incoming attacks for 6 ticks.',
  },
  juggernaut: {
    name: 'Plate Breaker', kind: 'attack', cd: 14, dmgMul: 1.28, sunder: 0.04,
    desc: 'Your next hammer blow cracks armour, raising the damage you deal to that foe by 4% for 6 seconds before boss modifiers. Base damage is ~1.28x.',
  },
  gladiator: {
    name: 'Ringcraft', kind: 'buff', ticks: 7, buff: { dodge: 0.23, reduce: 0.16 },
    desc: 'Keep your footing in the ring. Gain 23 percentage points of dodge and take 16% less damage from incoming attacks for 7 ticks.',
  },
  lancer: {
    name: 'Spearwall', kind: 'guard', guardTicks: 4, healFrac: 0.05,
    desc: 'Plant your spear and catch your breath. Halve incoming blows for 4 ticks and recover 5% of maximum life.',
  },
  brawler: {
    name: 'Roll with It', kind: 'buff', ticks: 8, buff: { reduce: 0.15, mend: 0.02 },
    desc: 'For 8 ticks, take 15% less damage from incoming attacks and recover 2% of maximum life per tick.',
  },
  samurai: {
    name: 'Scabbard Check', kind: 'guard', cd: 14, guardTicks: 3, unlock: 1, art: 'brace',
    desc: 'Halve incoming blows for 3 ticks. Blocking a blow opens a 6-tick window. Iaijutsu against that attacker deals 20% more damage and gains 12 armour pierce.',
  },
  halberdier: {
    name: 'Hook the Rank', kind: 'attack', cd: 14, dmgMul: 1.25, cleave: 1.35,
    desc: 'Your next sweep cleaves 35% harder. Base damage is ~1.25x.',
  },
  monk: {
    name: 'Centred Breath', kind: 'heal', healFrac: 0.1, chi: 1,
    desc: 'Take a measured breath to recover 10% of maximum life and gain 1 Chi.',
  },
  merchant: {
    name: 'Cover Premium', kind: 'buff', cost: 6, ticks: 7, healFrac: 0.04, buff: { reduce: 0.28 },
    desc: 'Buy personal cover. Recover 4% of maximum life and take 28% less damage from incoming attacks for 7 ticks.',
  },
  archer: {
    name: 'Binding Shot', kind: 'attack', dmgMul: 1.28, stun: 1,
    desc: 'Your next volley staggers its main target for 2 ticks. Base damage is ~1.28x per arrow.',
  },
  ranger: {
    name: 'Watch the Treeline', kind: 'buff', ticks: 8, buff: { reduce: 0.23, crit: 0.08 },
    desc: 'Watch for an opening. Take 23% less damage from incoming attacks and gain 8 percentage points of critical hit chance for 8 ticks.',
  },
  pistoler: {
    name: 'Take Cover', kind: 'guard', cd: 11, guardTicks: 4,
    desc: 'Duck behind cover and halve incoming blows for 4 ticks.',
  },
  sniper: {
    name: 'Pinning Round', kind: 'attack', cd: 14, dmgMul: 1.3, stun: 1,
    desc: 'Your next shot staggers the target for 2 ticks. Base damage is ~1.3x.',
  },
  ninja: {
    name: 'Decoy Talisman', kind: 'buff', ticks: 7, buff: { reduce: 0.2, mend: 0.02 },
    desc: 'Use the decoy to recover. For 7 ticks, take 20% less damage from incoming attacks and recover 2% of maximum life per tick.',
  },
  wizard: {
    name: 'Arcane Recovery', kind: 'heal', healFrac: 0.18,
    desc: 'Turn mana inward to recover 18% of maximum life at once.',
  },
  sorcerer: {
    name: 'Hexguard', kind: 'buff', ticks: 6, buff: { reduce: 0.29 }, strike: { dmgMul: 1.25, stun: 1 },
    desc: 'Take 29% less damage from incoming attacks for 6 ticks. Your next spell staggers the target for 2 ticks. Base damage is ~1.25x.',
  },
  priest: {
    name: 'Prayer of Respite', kind: 'buff', ticks: 6, healFrac: 0.07, buff: { mend: 0.03 },
    desc: 'Recover 7% of maximum life at once, then recover 3% per tick while the prayer lasts for 6 ticks.',
  },
  zealot: {
    name: 'Ashen Offering', kind: 'attack', cd: 14, lifeCost: 0.08, dmgMul: 1.65, guaranteed: true, holyfire: 0.06,
    desc: 'Offer 8% of your current life on your next cast. The hit rolls high and leaves holy fire that deals 6% of the hit on later hits for 5 seconds. Base damage is ~1.65x.',
  },
  dancer: {
    name: 'Find Your Feet', kind: 'buff', ticks: 6, rhythm: 2, buff: { dodge: 0.17 },
    desc: 'Gain 2 Rhythm immediately and 17 percentage points of dodge for 6 ticks.',
  },
};
