// The three disciplines of each close-combat class, in selection order.
export const STEEL_PATHS = {
  rogue: [
    ['Jade Viper', 'Emerald Fang', '#37c581'],
    ['Moonwing', 'Midnight Flight', '#9487ed'],
    ['Veil Keeper', 'Silken Escape', '#5193de'],
  ],
  swordsman: [
    ['Lionheart', 'Scarlet Roar', '#e55942'],
    ['Wind Dervish', 'Silkstream', '#26b4bc'],
    ['Tower Sentinel', 'Keep of Kings', '#6084d4'],
  ],
  corsair: [
    ['Kraken Captain', 'Eightfold Undertow', '#b56eda'],
    ['Gull Rider', 'Skim the Crests', '#32b3e7'],
    ['Harbourmaster', 'Drop Anchor', '#268ea5'],
  ],
  paladin: [
    ['Sun Regent', 'Corona of Gold', '#ef941d'],
    ['Dawn Herald', 'Daybreak Fanfare', '#ec627f'],
    ['Sanctuary Keeper', 'Vesper Chime', '#5886db'],
  ],
  knight: [
    ['Ruby Dragoon', 'Wyrmfire', '#df455e'],
    ['Gryphon Cavalier', 'Talon Dive', '#c98c38'],
    ['Royal Castellan', 'Crown Oath', '#5276d9'],
  ],
  berserker: [
    ['Wild Boar', 'Bristle Rush', '#cf6c35'],
    ['Frost Wolf', 'Whiteout Chase', '#61abe9'],
    ['Ursine Elder', 'Great Bear Embrace', '#9e6749'],
  ],
  juggernaut: [
    ['Caldera Lord', 'Molten Core', '#fa6730'],
    ['Thunder Charioteer', 'Stormwheel', '#8360ef'],
    ['Granite Colossus', 'Living Rampart', '#4ea093'],
  ],
  gladiator: [
    ['Pit Champion', 'Victor’s Salute', '#e34e38'],
    ['Winged Challenger', 'Mercury Step', '#3eafd6'],
    ['Laurel Victor', 'Evergreen Triumph', '#58b758'],
  ],
  lancer: [
    ['Comet Herald', 'Meteor Descent', '#dc5886'],
    ['Kingfisher', 'River Flash', '#278fe4'],
    ['Reef Guardian', 'Coral Haven', '#ea7c71'],
  ],
  brawler: [
    ['Kiln Fist', 'White Heat', '#f3852f'],
    ['Alley Prowler', 'Velvet Pounce', '#cd65ba'],
    ['Iron Badger', 'Burrow Deep', '#758eca'],
  ],
  samurai: [
    ['Crimson Oni', 'Demon’s Grin', '#da394b'],
    ['Paper Crane', 'Folded Sky', '#df84b7'],
    ['Shrine Warden', 'Hallowed Gate', '#d97436'],
  ],
  halberdier: [
    ['Bronze Bull', 'Stampede', '#cd7b36'],
    ['Harvest Reaper', 'Golden Swathe', '#d59c25'],
    ['Ivory Marshal', 'Elephant March', '#8c80d1'],
  ],
  monk: [
    ['Temple Tiger', 'Roaring Palm', '#ed822f'],
    ['Cyclone Adept', 'Spiral Breath', '#3ebfd2'],
    ['Lotus Sage', 'Still Water', '#e462a4'],
  ],
  dancer: [
    ['Phoenix Star', 'Firebird Finale', '#ee5833'],
    ['Ribbon Virtuoso', 'Fan Flourish', '#d552b4'],
    ['Peacock Muse', 'Sapphire Plumage', '#21b19f'],
  ],
};

// Same order as STEEL_PATHS. Each line gives the skill pair (T is the
// class technique), talent, two timed bonuses, trigger and two rewards.
export const STEEL_KITS = {
  rogue: [
    ['TZ', 'haste', 'pierce', 'lifesteal', 'offhand', 'bleed', 'cdT'], // Feint sets up Backstab. The second dagger adds bleeding to its usual poison.
    ['XZ', 'critDmg', 'dmg', 'crit', 'execute', 'surge', 'charge'], // Shadow Step and Backstab both reward waiting until the target is weak.
    ['XC', 'dodge', 'critDmg', 'haste', 'dodge', 'ward', 'cdC'], // Slip away with Vanish, then answer the miss at Shadow Step speed.
  ],
  swordsman: [
    ['CX', 'thorns', 'dmg', 'critDmg', 'guard', 'stun', 'charge'], // Strike with Battle Focus while Parry is still returning blows.
    ['ZX', 'crit', 'haste', 'pierce', 'double', 'splash', 'cdX'], // Riposte covers the first cut of Battle Focus. The next cut sweeps the pack.
    ['TZ', 'reduce', 'thorns', 'lifesteal', 'counter', 'ward', 'cdT'], // Layer High Guard under Riposte and trade a glancing blow for another shield.
  ],
  corsair: [
    ['XZ', 'lifesteal', 'haste', 'crit', 'triple', 'splash', 'bleed'], // Sea Legs lets Cutlass Flurry finish its three cuts or make up a miss.
    ['CX', 'pierce', 'dodge', 'critDmg', 'offhand', 'sunder', 'extend'], // Recover with Grog before the off-hand skims in behind the two Sea Legs cuts.
    ['TZ', 'thorns', 'dmg', 'reduce', 'guard', 'chill', 'cdT'], // Drop Deck Brace, then use the flurry to slow an attacker before the brace falls.
  ],
  paladin: [
    ['XZ', 'pierce', 'crit', 'dmg', 'healthy', 'faith', 'splash'], // Holy Aura and Smite keep life high enough to light up a second foe.
    ['TZ', 'haste', 'thorns', 'pierce', 'guard', 'faith', 'cdT'], // Land Smite beneath Aegis of Dawn to build Faith and bring the aegis back sooner.
    ['CX', 'lifesteal', 'reduce', 'haste', 'counter', 'ward', 'cdC'], // Lay on Hands restores life before Holy Aura turns incoming blows into a ward.
  ],
  knight: [
    ['ZX', 'dmg', 'pierce', 'critDmg', 'boss', 'bleed', 'charge'], // Start with Lance Thrust and leave a lasting wound with Shield Wall's bash.
    ['CZ', 'crit', 'dmg', 'haste', 'far', 'surge', 'cdC'], // Hold Fast buys time to land Lance Thrust at the very tip of the longsword.
    ['TX', 'reduce', 'thorns', 'lifesteal', 'healthy', 'ward', 'cdT'], // Recover with the squire's tonic before raising Shield Wall to keep the life gained.
  ],
  berserker: [
    ['ZX', 'critDmg', 'dmg', 'lifesteal', 'wounded', 'surge', 'splash'], // Great Cleave opens a wound for the twin chops of Berserk Rage.
    ['CZ', 'haste', 'crit', 'pierce', 'repeat', 'chill', 'cdC'], // Blood Frenzy sustains the chase after Great Cleave marks the chosen prey.
    ['TC', 'thorns', 'lifesteal', 'reduce', 'hurt', 'heal', 'ward'], // At low life, stack Grim Resolve with Blood Frenzy before swinging again.
  ],
  juggernaut: [
    ['TZ', 'pierce', 'dmg', 'thorns', 'close', 'bleed', 'splash'], // Split plate, then hit the ground at point-blank range with Earthshaker.
    ['XZ', 'haste', 'critDmg', 'dodge', 'switch', 'stun', 'surge'], // Leave the first foe stunned by Earthshaker and charge another under Iron Skin.
    ['CT', 'reduce', 'pierce', 'crit', 'guard', 'charge', 'cdC'], // Strike with Plate Breaker under Unbreakable to shorten the next defensive gap.
  ],
  gladiator: [
    ['XC', 'crit', 'critDmg', 'pierce', 'crit', 'surge', 'cdX'], // The crowd raises critical chance just before Victory Rush hits.
    ['TZ', 'haste', 'dmg', 'dodge', 'dodge', 'splash', 'extend'], // Ringcraft helps evade retaliation after Arena Sweep draws a crowd.
    ['CZ', 'lifesteal', 'dmg', 'haste', 'execute', 'heal', 'cdC'], // Victory Rush buys one more sweep through a weakened pack.
  ],
  lancer: [
    ['CZ', 'dmg', 'pierce', 'crit', 'far', 'sunder', 'extend'], // Set Spear pins the foe in place for a long-range Impale.
    ['ZC', 'critDmg', 'haste', 'dmg', 'wounded', 'surge', 'cdC'], // Impale first, then drive Set Spear into the fresh wound.
    ['TX', 'reduce', 'thorns', 'pierce', 'guard', 'ward', 'chill'], // Spearwall protects the first Phalanx thrust while the enemy closes.
  ],
  brawler: [
    ['ZX', 'critDmg', 'haste', 'pierce', 'triple', 'sunder', 'charge'], // Rend leads into the Adrenaline Rush one-two. The next claw cracks armour.
    ['CZ', 'dodge', 'critDmg', 'lifesteal', 'crit', 'bleed', 'extend'], // Feral Instinct feeds on the pair of critical hits from Rend.
    ['TC', 'lifesteal', 'thorns', 'reduce', 'counter', 'stun', 'heal'], // Roll with It mends the first bruise as Feral Instinct sets up the reply.
  ],
  samurai: [
    ['XZ', 'dmg', 'lifesteal', 'critDmg', 'crit', 'surge', 'bleed'], // Draw with Iaijutsu while Bushido strengthens its guaranteed critical cut.
    ['CX', 'haste', 'dodge', 'crit', 'healthy', 'charge', 'cdX'], // Meditate restores composure before the opening strike of Bushido.
    ['TZ', 'pierce', 'critDmg', 'thorns', 'crit', 'ward', 'cdT'], // Scabbard Check opens the attacker to Iaijutsu, which readies the next check.
  ],
  halberdier: [
    ['TX', 'thorns', 'dmg', 'pierce', 'close', 'surge', 'splash'], // Hook the Rank and charge inside normal polearm reach before Hold the Line.
    ['ZT', 'lifesteal', 'crit', 'haste', 'switch', 'heal', 'bleed'], // Reaping Arc and Hook the Rank thin the pack. Harvest a second target for life.
    ['CX', 'critDmg', 'thorns', 'dmg', 'far', 'chill', 'cdC'], // Stand Firm, then Hold the Line at maximum reach to keep foes at a distance.
  ],
  monk: [
    ['XZ', 'pierce', 'critDmg', 'crit', 'double', 'chi', 'surge'], // Inner Focus overflows Chi and Twin Fists starts the next cycle with a heavy palm.
    ['TZ', 'haste', 'dmg', 'dodge', 'triple', 'chi', 'splash'], // Centred Breath steadies Twin Fists before a third blow scatters the crowd.
    ['TC', 'dodge', 'thorns', 'lifesteal', 'guard', 'chi', 'cdC'], // Follow Centred Breath with Deflecting Palms and strike under guard to build Chi.
  ],
  dancer: [
    ['ZX', 'crit', 'critDmg', 'dmg', 'switch', 'bleed', 'charge'], // Chain Crack stuns nearby foes before Tempo allows a quick change of target.
    ['TZ', 'pierce', 'haste', 'lifesteal', 'far', 'rhythm', 'extend'], // Find Your Feet, then cast Chain Crack at full reach to build Rhythm.
    ['TC', 'thorns', 'dodge', 'crit', 'dodge', 'rhythm', 'cdT'], // Brace cushions any blow that gets through the footwork of Find Your Feet.
  ],
};
