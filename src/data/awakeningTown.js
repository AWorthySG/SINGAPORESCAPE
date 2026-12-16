// Stable save and illustration order. T in the matching kits below is the class technique.
export const TOWN_PATHS = {
  property_agent: [
    ['Skyline Broker', 'Penthouse Premium', '#ed7339'],
    ['Viewing Specialist', 'Flying Keys', '#17baca'],
    ['Estate Trustee', 'Sheltered Courtyard', '#47b474'],
  ],
  middle_manager: [
    ['Boardroom Baron', 'Executive Order', '#e64245'],
    ['Agenda Juggler', 'Calendar Shuffle', '#7372ea'],
    ['Team Advocate', 'Compassionate Leave', '#25b696'],
  ],
  startup_founder: [
    ['Venture Pioneer', 'Launch Day', '#ff7b36'],
    ['Pivot Architect', 'Change of Course', '#4389f3'],
    ['Runway Keeper', 'Extend the Runway', '#eb67a6'],
  ],
  personal_trainer: [
    ['Iron Coach', 'Personal Record', '#ea5942'],
    ['Circuit Sprinter', 'Flying Start', '#15b8b3'],
    ['Recovery Specialist', 'Second Bottle', '#61ba55'],
  ],
  kopitiam_barista: [
    ['Roastmaster', 'Double Roast', '#e17435'],
    ['Kopi Acrobat', 'Silken Pour', '#29a3cf'],
    ['Breakfast Regular', 'Kaya Comfort', '#e5a835'],
  ],
  mrt_controller: [
    ['Express Controller', 'Nonstop Service', '#ef4847'],
    ['Signal Virtuoso', 'Green Wave', '#1fb687'],
    ['Platform Warden', 'Doors Closing', '#458de1'],
  ],
  queue_marshal: [
    ['Crowd Caller', 'Final Call', '#ff7835'],
    ['Switchback Guide', 'Weave the Line', '#b460de'],
    ['Velvet Usher', 'Reserved Seating', '#dc6696'],
  ],
  durian_seller: [
    ['Thorn King', 'Mao Shan Avalanche', '#b0b227'],
    ['Husk Dancer', 'Perfect Split', '#50b855'],
    ['Custard Keeper', 'Golden Harvest', '#efa936'],
  ],
  wedding_emcee: [
    ['Banquet Herald', 'Towering Tiers', '#e65782'],
    ['Confetti Maestro', 'Petal Parade', '#b25ce4'],
    ['Vow Keeper', 'Everlasting Bond', '#d99e2f'],
  ],
  carpark_attendant: [
    ['Wheel Inspector', 'Clamp Down', '#e58c27'],
    ['Coupon Ace', 'Minute to Spare', '#14b6cc'],
    ['Gantry Custodian', 'Barrier Guard', '#487bdd'],
  ],
  karung_guni: [
    ['Scrap Magnate', 'Magnetic Pull', '#e74e5b'],
    ['Brass Bugler', 'Alley Echo', '#e4a431'],
    ['Heirloom Mender', 'Stitch in Time', '#43b995'],
  ],
  event_photographer: [
    ['Flash Director', 'Blinding Exposure', '#e65394'],
    ['Shutter Specialist', 'Freeze Frame', '#36accd'],
    ['Archive Keeper', 'Cherished Memory', '#8877df'],
  ],
  bubble_tea_barista: [
    ['Brown Sugar Brewer', 'Caramel Surge', '#db733f'],
    ['Pearl Juggler', 'Triple Shake', '#9b59de'],
    ['Snowcap Artisan', 'Milk Foam Mantle', '#2dbeb7'],
  ],
  karaoke_host: [
    ['Power Vocalist', 'High Note', '#e34185'],
    ['Beat Composer', 'Double Tempo', '#5483ec'],
    ['Harmony Keeper', 'Velvet Chorus', '#9e70df'],
  ],
};

export const TOWN_KITS = {
  property_agent: [
    ['TX', 'critDmg', 'crit', 'pierce', 'marked', 'surge', 'cdX'], // Exclusive Listing breaks armour for Many Interested Parties and brings the next offer forward.
    ['CZ', 'haste', 'dmg', 'dodge', 'stocked', 'splash', 'cdC'], // Viewing by Appointment and Rare Unit draw in a crowd before spending Urgency.
    ['CT', 'reduce', 'thorns', 'lifesteal', 'guard', 'ward', 'cdT'], // Guard the viewing while landing Exclusive Listing to cover the next visit.
  ],
  middle_manager: [
    ['XZ', 'pierce', 'critDmg', 'dmg', 'execute', 'surge', 'cdX'], // Synergy softens the target for Low-Hanging Fruit and an earlier second Synergy.
    ['XT', 'crit', 'haste', 'dodge', 'double', 'splash', 'resource'], // Follow Synergy with Forward the Agenda and recruit another guest to refill Agenda.
    ['CZ', 'lifesteal', 'reduce', 'haste', 'stocked', 'heal', 'extend'], // Out of Office and Low-Hanging Fruit bank enough Agenda for a longer break.
  ],
  startup_founder: [
    ['ZT', 'critDmg', 'pierce', 'critDmg', 'crit', 'surge', 'cdT'], // Disrupt builds Runway and Launch Window guarantees a critical hit without spending it.
    ['XC', 'dodge', 'haste', 'crit', 'dodge', 'resource', 'stun'], // Spend Runway on Hockey-Stick Growth and earn it back by evading during Pivot.
    ['XZ', 'haste', 'reduce', 'lifesteal', 'double', 'resource', 'extend'], // Rebuild after Hockey-Stick Growth with Disrupt and extend the Runway on hit two.
  ],
  personal_trainer: [
    ['TX', 'dmg', 'thorns', 'pierce', 'guard', 'surge', 'cdX'], // Use Brace the Bar to fit a heavier Feel the Burn into the guard window.
    ['ZX', 'haste', 'crit', 'haste', 'double', 'resource', 'cdX'], // Spend One More Rep on Feel the Burn and start a new set on hit two.
    ['CT', 'reduce', 'lifesteal', 'reduce', 'counter', 'extend', 'cdC'], // Sip the Protein Shake, brace, then answer an incoming blow to bring the next shake forward.
  ],
  kopitiam_barista: [
    ['TX', 'dmg', 'crit', 'lifesteal', 'repeat', 'bleed', 'splash'], // Steady Pour protects the Whole Table Order and a second serving punishes a regular.
    ['XC', 'dodge', 'haste', 'pierce', 'switch', 'charge', 'resource'], // After serving the table, take a Half-Boiled Break and start another table’s Tally.
    ['ZC', 'lifesteal', 'reduce', 'dmg', 'healthy', 'ward', 'cdC'], // Follow Kopi Pull with Half-Boiled Break and keep the extra life behind a ward.
  ],
  mrt_controller: [
    ['CX', 'pierce', 'haste', 'dmg', 'far', 'resource', 'cdX'], // Mind the Gap speeds up Stand Clear and rewards keeping the platform clear.
    ['ZC', 'haste', 'crit', 'critDmg', 'triple', 'extend', 'charge'], // Follow Platform Signal with Mind the Gap to build a three-hit green wave.
    ['TZ', 'thorns', 'reduce', 'pierce', 'guard', 'stun', 'cdT'], // Send Platform Signal from behind Platform Screen to stop a late boarder.
  ],
  queue_marshal: [
    ['TX', 'dmg', 'pierce', 'haste', 'marked', 'splash', 'resource'], // Single File marks the queue leader for Back of the Queue and a fresh supply of Order.
    ['TZ', 'dodge', 'crit', 'dodge', 'move', 'extend', 'chill'], // Build Order with Barrier Tap near Single File, then step along the line to slow a straggler.
    ['CZ', 'reduce', 'thorns', 'crit', 'line', 'ward', 'sunder'], // Land Barrier Tap while the stanchions from Hold the Line stand to expose the next guest.
  ],
  durian_seller: [
    ['CX', 'thorns', 'reduce', 'thorns', 'wounded', 'splash', 'resource'], // Follow Shell Guard with Thorny Bargain and hit the bleeding buyer again to scatter thorns.
    ['TZ', 'crit', 'critDmg', 'pierce', 'wounded', 'surge', 'cdT'], // Ripe and Ready opens the husk before Check Ripeness strikes the same wound.
    ['CT', 'lifesteal', 'haste', 'lifesteal', 'counter', 'heal', 'extend'], // Shell Guard softens a blow and Ripe and Ready turns the reply into a longer harvest.
  ],
  wedding_emcee: [
    ['ZT', 'haste', 'dmg', 'pierce', 'hit', 'splash', 'resource'], // Mic Check builds Applause for Call and Response, which invites another table to answer.
    ['ZX', 'critDmg', 'crit', 'haste', 'switch', 'surge', 'cdX'], // Mic Check and Raise Your Glass open the parade, then the next guest earns another toast.
    ['CZ', 'reduce', 'dodge', 'lifesteal', 'stocked', 'ward', 'faith'], // Fill the Silence and Mic Check bank Applause for a blessing at the next table.
  ],
  carpark_attendant: [
    ['TX', 'pierce', 'dmg', 'crit', 'chilled', 'surge', 'stun'], // Wheel Clamp chills the target for a heavier Overtime Charge.
    ['CX', 'haste', 'pierce', 'critDmg', 'marked', 'cdX', 'cdC'], // Spend Grace Period’s Coupons with Overtime Charge, then hit the marked target to reclaim time.
    ['CT', 'dodge', 'reduce', 'haste', 'far', 'ward', 'sunder'], // Use Grace Period to send Wheel Clamp down a long lane and put up a barrier.
  ],
  karung_guni: [
    ['ZX', 'lifesteal', 'crit', 'dmg', 'marked', 'resource', 'charge'], // Sack Swing builds Bundles for Weigh the Bundle and another hit salvages the broken armour.
    ['CZ', 'thorns', 'haste', 'pierce', 'guard', 'splash', 'stun'], // Swing the sack while Claim Scrap is guarding to send a shock through the alley.
    ['XT', 'reduce', 'lifesteal', 'dodge', 'marked', 'heal', 'ward'], // Spare Parts follows Weigh the Bundle with another repair and a patch of armour.
  ],
  event_photographer: [
    ['ZT', 'dodge', 'crit', 'pierce', 'far', 'splash', 'cdT'], // Frame with Test Flash, sidestep and use Wide Angle from afar for a bigger group shot.
    ['ZX', 'critDmg', 'critDmg', 'haste', 'crit', 'surge', 'chill'], // Test Flash sets up Hold That Pose, whose guaranteed critical hit freezes the subject.
    ['CZ', 'haste', 'dodge', 'reduce', 'framed', 'charge', 'ward'], // Swap Batteries, frame with Test Flash and return to the same subject to protect the next exposure.
  ],
  bubble_tea_barista: [
    ['ZX', 'dmg', 'pierce', 'lifesteal', 'chilled', 'bleed', 'resource'], // Double Shake supplies Extra Pearls and the next hit on a chilled target starts a new batch.
    ['CT', 'haste', 'haste', 'crit', 'triple', 'splash', 'cdT'], // Build Pearls with Less Ice and Ice Shake and scatter them on the third hit.
    ['TX', 'reduce', 'dodge', 'thorns', 'chilled', 'ward', 'heal'], // Pour Extra Pearls over an Ice Shake to convert the chill into a protective layer.
  ],
  karaoke_host: [
    ['ZX', 'crit', 'critDmg', 'pierce', 'fresh', 'sunder', 'resource'], // Song Select sets up a Key Change that opens a fresh target for an Encore.
    ['TX', 'haste', 'crit', 'haste', 'double', 'cdT', 'charge'], // Sing Key Change inside the Soundproof Booth and reach the next verse in two hits.
    ['TC', 'lifesteal', 'reduce', 'dmg', 'guard', 'ward', 'cdC'], // Use Mute Button inside the Soundproof Booth to preserve the quiet after the guard ends.
  ],
};
