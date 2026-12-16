// The path index is shared by the character save, artwork and SKY_KITS.
export const SKY_PATHS = {
  merchant: [
    ['Golden Tycoon', 'Treasury Burst', '#eb9c23'],
    ['Spice Trader', 'Monsoon Crossing', '#16aba4'],
    ['Vault Keeper', 'Iron Reserve', '#548acc'],
  ],
  archer: [
    ['Phoenix Archer', 'Solar Plume', '#f55b27'],
    ['Windrunner', 'Tailwind Volley', '#20b9a4'],
    ['Raincaller', 'Lotus Canopy', '#cf5798'],
  ],
  ranger: [
    ['Hornbill Hunter', 'Great Casque', '#e68a24'],
    ['Kingfisher Scout', 'Sapphire Dive', '#208fd8'],
    ['Forest Sentinel', 'Heartwood Bastion', '#4aab55'],
  ],
  pistoler: [
    ['Gunslinger', 'High Noon', '#ed762d'],
    ['Sharpshooter', 'Perfect Focus', '#16b8b3'],
    ['Phantom Duelist', 'Spectral Waltz', '#8764e7'],
  ],
  sniper: [
    ['Thunder Herald', 'Thunderclap', '#9e61e1'],
    ['Star Watcher', 'Distant Constellation', '#347fdb'],
    ['Frost Warden', 'Polar Shelter', '#38b5d9'],
  ],
  ninja: [
    ['Vermilion Shadow', 'Demon Parade', '#dc4142'],
    ['Moon Hare', 'Crescent Leap', '#9270de'],
    ['Mist Walker', 'Smoke Decoy', '#509cb9'],
  ],
  wizard: [
    ['Volcanist', 'Caldera Burst', '#ec502b'],
    ['Tidecaller', 'Surging Strait', '#258ada'],
    ['Stone Sage', 'Granite Shell', '#38a984'],
  ],
  sorcerer: [
    ['Thorn Witch', 'Midnight Bloom', '#bb4694'],
    ['Illusionist', 'Mirror Maze', '#7961dc'],
    ['Dream Keeper', 'Velvet Veil', '#a26bca'],
  ],
  priest: [
    ['Sun Oracle', 'Daybreak Halo', '#e99a19'],
    ['Seraph Herald', 'Silver Chimes', '#43a7cf'],
    ['Saint of Mercy', 'Heartfelt Prayer', '#e5638d'],
  ],
  zealot: [
    ['Cinder Monarch', 'Blazing Coronation', '#de4b31'],
    ['Fire Dervish', 'Whirling Embers', '#eb811c'],
    ['Lamp Bearer', 'Undying Light', '#db6580'],
  ],
  hawker: [
    ['Dragon Chef', 'Breath of the Wok', '#e35629'],
    ['Satay Master', 'Skewer Shuffle', '#df9022'],
    ['Broth Master', 'Restorative Laksa', '#2ba98c'],
  ],
  fisher: [
    ['Marlin Chaser', 'Bluewater Breach', '#227dd2'],
    ['Prawn Diver', 'Skipping Shrimp', '#ea6672'],
    ['Reef Keeper', 'Atoll Refuge', '#19b69c'],
  ],
  tailor: [
    ['Ruby Couturier', 'Scarlet Train', '#d93460'],
    ['Silk Acrobat', 'Ribbon Cascade', '#9f58df'],
    ['Batik Weaver', 'Wax Resist', '#219da6'],
  ],
  delivery_rider: [
    ['Express Courier', 'Meteor Parcel', '#f0622e'],
    ['Street Racer', 'Green Light', '#27b392'],
    ['Parcel Guardian', 'Precious Cargo', '#427aca'],
  ],
};

// Skill pair (T = class technique), passive, two finisher stats, signature
// condition and its two rewards. Each signature can fire once per finisher.
export const SKY_KITS = {
  merchant: [
    ['XC', 'dmg', 'crit', 'haste', 'crew', 'sunder', 'splash'], // Hire Bodyguards first so Pay Them Off opens a breach for the crew.
    ['CZ', 'haste', 'lifesteal', 'pierce', 'switch', 'chill', 'charge'], // Stun one foe with Pay Them Off and follow Gold Rush by switching targets.
    ['ZT', 'reduce', 'dodge', 'lifesteal', 'counter', 'ward', 'cdX'], // Counter a hit to shelter the merchant and recall the crew sooner.
  ],
  archer: [
    ['ZX', 'crit', 'critDmg', 'lifesteal', 'crit', 'splash', 'heal'], // Follow Quick Volley with Eagle Eye for a critical shot that heals the archer.
    ['TC', 'dodge', 'haste', 'pierce', 'move', 'cdC', 'extend'], // Binding Shot buys time to Disengage and reposition for another volley.
    ['ZT', 'pierce', 'crit', 'haste', 'far', 'chill', 'splash'], // Pin a distant foe after Quick Volley to scatter a cold shower.
  ],
  ranger: [
    ['XZ', 'pierce', 'dmg', 'critDmg', 'aim', 'surge', 'sunder'], // Layer the short Focused Draw over Steady Aim for a single heavy arrow.
    ['TX', 'crit', 'critDmg', 'haste', 'fresh', 'bleed', 'cdT'], // Scout with Watch the Treeline and Steady Aim before picking a fresh target.
    ['CT', 'reduce', 'thorns', 'lifesteal', 'dodge', 'ward', 'cdC'], // Camouflage protects the lookout and returns sooner after a successful evade.
  ],
  pistoler: [
    ['ZX', 'haste', 'crit', 'pierce', 'triple', 'splash', 'charge'], // Quickdraw sets up Fan the Hammer's three shots for a ricochet.
    ['XZ', 'crit', 'critDmg', 'pierce', 'crit', 'surge', 'sunder'], // Fan the Hammer creates more chances to land a critical after Quickdraw.
    ['TC', 'dodge', 'haste', 'lifesteal', 'dodge', 'stun', 'cdC'], // Take Cover softens hits during Dive Roll and an evade earns a stunning reply.
  ],
  sniper: [
    ['TX', 'critDmg', 'dmg', 'pierce', 'crit', 'splash', 'extend'], // Pinning Round sets up Hold Your Breath's guaranteed critical shockwave.
    ['XZ', 'dmg', 'critDmg', 'pierce', 'far', 'cdX', 'surge'], // Use Hold Your Breath from a distance and reward a long Deadshot.
    ['CT', 'reduce', 'haste', 'dodge', 'skill', 'ward', 'chill'], // Fire Pinning Round from a Ghillie Suit to keep a pursuer slowed.
  ],
  ninja: [
    ['XZ', 'crit', 'pierce', 'haste', 'clone', 'bleed', 'sunder'], // Shadow Clone repeats Shadow Stars while the original deepens the wound.
    ['ZT', 'haste', 'dodge', 'critDmg', 'offhand', 'extend', 'stun'], // Shadow Stars opens a bleed, then Decoy Talisman protects the second hand's attack.
    ['TC', 'dodge', 'lifesteal', 'critDmg', 'concealed', 'ward', 'cdC'], // Cast Decoy Talisman first and fight inside Smoke Bomb to recover it faster.
  ],
  wizard: [
    ['ZX', 'dmg', 'critDmg', 'pierce', 'skill', 'splash', 'sunder'], // Elemental Bolt primes Arcane Power's burst to crack the central target's armour.
    ['XT', 'haste', 'crit', 'lifesteal', 'repeat', 'chill', 'cdT'], // Arcane Recovery follows the burst and repeated casts slow a surviving foe.
    ['CZ', 'thorns', 'reduce', 'haste', 'counter', 'stun', 'ward'], // Set Mana Shield before Elemental Bolt, then punish a blow to the shield.
  ],
  sorcerer: [
    ['ZC', 'lifesteal', 'dmg', 'thorns', 'cursed', 'bleed', 'cdC'], // Hex strengthens Soul Siphon and leaves the cursed target bleeding.
    ['XT', 'critDmg', 'dodge', 'crit', 'double', 'splash', 'cdT'], // Dark Pact speeds up the second cast after Hexguard staggers the target.
    ['TC', 'haste', 'reduce', 'lifesteal', 'hurt', 'heal', 'charge'], // Hexguard buys time for Soul Siphon to restore a wounded caster.
  ],
  priest: [
    ['XZ', 'dmg', 'critDmg', 'crit', 'healthy', 'faith', 'surge'], // Uplift and Holy Light reward staying near full life with more Faith.
    ['TC', 'reduce', 'haste', 'thorns', 'guard', 'faith', 'cdC'], // Prayer of Respite continues healing through Sanctuary's guard.
    ['ZT', 'lifesteal', 'dodge', 'reduce', 'counter', 'heal', 'cdT'], // Layer Prayer of Respite over Holy Light and recover after the next exchange.
  ],
  zealot: [
    ['TX', 'critDmg', 'crit', 'reduce', 'burning', 'sunder', 'surge'], // Ashen Offering ignites the foe before Burning Oath spends more life.
    ['ZX', 'haste', 'critDmg', 'pierce', 'double', 'flame', 'splash'], // Burning Oath accelerates follow-up spells after Searing Swing lights the censer.
    ['CT', 'lifesteal', 'haste', 'thorns', 'hurt', 'ward', 'flame'], // Rekindle funds Ashen Offering and the ward shelters a low-life caster.
  ],
  hawker: [
    ['TX', 'pierce', 'haste', 'dmg', 'close', 'splash', 'resource'], // Turn Wok Hei's Heat into a close Wok Sweep that restocks the next serving.
    ['ZT', 'critDmg', 'haste', 'crit', 'stocked', 'bleed', 'cdT'], // Save the Heat from Spatula Tap and skewer the foe with Wok Hei.
    ['CX', 'reduce', 'lifesteal', 'thorns', 'guard', 'heal', 'extend'], // Keep Wok Lid raised through Wok Sweep to prolong the restorative broth.
  ],
  fisher: [
    ['ZX', 'pierce', 'dmg', 'haste', 'wounded', 'resource', 'surge'], // Step back after Flick Cast, then Reel In on a taut line to cause a bleed.
    ['ZT', 'haste', 'dodge', 'pierce', 'chilled', 'splash', 'cdT'], // Give Line chills the catch after Flick Cast for a skipping follow-up.
    ['CT', 'thorns', 'lifesteal', 'reduce', 'guard', 'stun', 'ward'], // Maintain Steady Footing while Give Line drains life from the catch.
  ],
  tailor: [
    ['ZX', 'critDmg', 'crit', 'dmg', 'marked', 'bleed', 'resource'], // Running Stitch feeds Unpick Seam and a follow-up tears the opened seam.
    ['TZ', 'haste', 'dodge', 'pierce', 'repeat', 'ward', 'cdT'], // Alternate Mending Stitch and Running Stitch without breaking the thread.
    ['XC', 'reduce', 'thorns', 'lifesteal', 'counter', 'chill', 'resource'], // Unpick Seam first, then rebuild Stitches under Double Lining.
  ],
  delivery_rider: [
    ['ZX', 'crit', 'haste', 'dmg', 'repeat', 'splash', 'resource'], // Quick Drop funds Express Delivery and a return trip replenishes Momentum.
    ['CT', 'dodge', 'critDmg', 'haste', 'move', 'resource', 'surge'], // Combine Wet Weather Gear and Express Lane, then change tiles before hitting again.
    ['ZC', 'reduce', 'lifesteal', 'crit', 'dodge', 'charge', 'ward'], // Follow Quick Drop with Wet Weather Gear to protect the parcel on an evade.
  ],
};
