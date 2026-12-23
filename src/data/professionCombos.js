// Each pair earns a reward and offers two different finishes. Each finish
// names its key, combo, reward and bonus condition. T is the class technique.
export const PROFESSION_COMBOS = {
  hawker: [
    ['ZX', 'haste', 'C', 'Lid on the Fire', 'mend', 'hurt', 'B', 'Supper Rush', 'power', 'quick'],
    ['CZ', 'thorns', 'X', 'Flame Toss', 'pierce', 'guard', 'T', 'Hot Oil', 'leech', 'near'],
    ['XT', 'focus', 'Z', 'Second Serving', 'precision', 'switch', 'B', 'Full Wok', 'power', 'same'],
  ],
  fisher: [
    ['ZC', 'ward', 'X', 'Backstep Hook', 'power', 'moved', 'B', 'Deep Water Haul', 'leech', 'far'],
    ['XZ', 'recycle', 'C', 'Set the Anchor', 'thorns', 'near', 'T', 'Slack Line', 'evade', 'moved'],
    ['TZ', 'haste', 'X', 'Barbed Reel', 'pierce', 'same', 'B', 'Last Cast', 'precision', 'wounded'],
  ],
  tailor: [
    ['ZX', 'pierce', 'C', 'Hidden Pocket', 'ward', 'same', 'B', 'Torn Hem', 'power', 'wounded'],
    ['CZ', 'focus', 'X', 'Split Stitch', 'precision', 'same', 'T', 'Silk Patch', 'mend', 'hurt'],
    ['TX', 'haste', 'Z', 'Chain Stitch', 'leech', 'quick', 'B', 'Cut on the Bias', 'special', 'still'],
  ],
  delivery_rider: [
    ['ZC', 'evade', 'X', 'Kerbside Dash', 'power', 'moved', 'Z', 'Next Door Drop', 'haste', 'switch'],
    ['XZ', 'focus', 'C', 'Rain Cover', 'ward', 'danger', 'T', 'Shortcut', 'recycle', 'moved'],
    ['ZT', 'pierce', 'X', 'Doorstep Sprint', 'precision', 'quick', 'C', 'Covered Walkway', 'mend', 'hurt'],
  ],
  tuition_teacher: [
    ['ZC', 'focus', 'X', 'Spot Question', 'precision', 'quick', 'B', 'Model Answer', 'power', 'same'],
    ['ZX', 'haste', 'Z', 'Next Chapter', 'evade', 'switch', 'T', 'Second Draft', 'pierce', 'same'],
    ['TZ', 'ward', 'C', 'Recess Bell', 'mend', 'hurt', 'B', 'Top of the Class', 'recycle', 'healthy'],
  ],
  civil_servant: [
    ['ZC', 'thorns', 'X', 'Seal of Approval', 'power', 'guard', 'B', 'Countersigned', 'ward', 'same'],
    ['XZ', 'recycle', 'C', 'Appeals Desk', 'mend', 'danger', 'T', 'Fast Track', 'haste', 'quick'],
    ['ZT', 'focus', 'X', 'Stamp and File', 'pierce', 'same', 'B', 'Return to Sender', 'thorns', 'near'],
  ],
  policeman: [
    ['XZ', 'haste', 'C', 'Secure the Scene', 'ward', 'switch', 'T', 'Double Restraint', 'recycle', 'same'],
    ['CZ', 'thorns', 'X', 'Caught in the Act', 'power', 'danger', 'B', 'Police Cordon', 'evade', 'guard'],
    ['ZT', 'focus', 'X', 'Hot Pursuit', 'precision', 'moved', 'B', 'All Units', 'pierce', 'near'],
  ],
  ns_regular: [
    ['ZC', 'focus', 'X', 'Steady Trigger', 'power', 'still', 'B', 'Covering Fire', 'haste', 'far'],
    ['XZ', 'precision', 'C', 'Field Recovery', 'ward', 'hurt', 'T', 'Target Lock', 'recycle', 'same'],
    ['ZT', 'pierce', 'X', 'Single Round', 'special', 'far', 'B', 'Fire for Effect', 'power', 'still'],
  ],

  unemployed: [
    ['CZ', 'thorns', 'X', 'Rain Check', 'pierce', 'guard', 'B', 'Rainy Day Fund', 'mend', 'hurt'],
    ['ZX', 'haste', 'Z', 'Odd Job', 'precision', 'switch', 'T', 'Make Ends Meet', 'focus', 'quick'],
    ['TC', 'ward', 'X', 'Downpour', 'power', 'near', 'B', 'Dry Spell', 'recycle', 'guard'],
  ],
  firefighter: [
    ['CZ', 'pierce', 'X', 'Water Curtain', 'ward', 'guard', 'T', 'Direct Jet', 'power', 'far'],
    ['ZX', 'focus', 'Z', 'Spot Fire', 'haste', 'switch', 'B', 'Flash Flood', 'precision', 'quick'],
    ['TX', 'recycle', 'C', 'Heat Shield', 'thorns', 'danger', 'B', 'Open Hydrant', 'power', 'still'],
  ],
  staff_nurse: [
    ['CZ', 'ward', 'X', 'Steady Pulse', 'leech', 'hurt', 'T', 'Fresh Dressing', 'recycle', 'danger'],
    ['ZX', 'leech', 'C', 'Recovery Ward', 'evade', 'healthy', 'B', 'Emergency Call', 'mend', 'hurt'],
    ['CT', 'focus', 'Z', 'Discharge Notes', 'haste', 'switch', 'X', 'Pressure Pad', 'power', 'guard'],
  ],
  estate_technician: [
    ['XZ', 'haste', 'C', 'Safety Catch', 'ward', 'danger', 'B', 'Double Torque', 'power', 'same'],
    ['CZ', 'focus', 'X', 'Crack the Lock', 'pierce', 'guard', 'T', 'Circuit Breaker', 'thorns', 'near'],
    ['TZ', 'precision', 'C', 'Safety Harness', 'recycle', 'still', 'B', 'Final Tightening', 'special', 'wounded'],
  ],
  bus_captain: [
    ['ZC', 'ward', 'Z', 'Next Stop', 'haste', 'switch', 'X', 'Tight Turn', 'power', 'guard'],
    ['ZX', 'focus', 'C', 'Emergency Brake', 'thorns', 'near', 'T', 'Transfer Ticket', 'precision', 'switch'],
    ['CT', 'recycle', 'Z', 'Skip Stop', 'special', 'moved', 'X', 'Interchange Loop', 'pierce', 'near'],
  ],
  grab_driver: [
    ['ZC', 'evade', 'X', 'Five-Star Trip', 'power', 'same', 'T', 'New Booking', 'focus', 'switch'],
    ['ZX', 'precision', 'C', 'Cruise Control', 'ward', 'moved', 'T', 'Back-to-Back Rides', 'recycle', 'quick'],
    ['CT', 'haste', 'X', 'Surge Pricing', 'pierce', 'same', 'Z', 'Pooling Lane', 'leech', 'hurt'],
  ],
  barber: [
    ['ZX', 'haste', 'C', 'Hot Towel', 'evade', 'near', 'B', 'Razor Finish', 'power', 'same'],
    ['ZC', 'focus', 'X', 'Clean Fade', 'leech', 'quick', 'T', 'Final Trim', 'precision', 'wounded'],
    ['XT', 'pierce', 'Z', 'Fresh Blade', 'recycle', 'switch', 'B', 'Close Crop', 'special', 'same'],
  ],
  florist: [
    ['ZC', 'ward', 'X', 'Jasmine Garland', 'mend', 'hurt', 'T', 'Rose Trellis', 'thorns', 'danger'],
    ['XZ', 'recycle', 'C', 'Fresh Cuttings', 'focus', 'quick', 'B', 'Orchid Show', 'precision', 'healthy'],
    ['CT', 'leech', 'Z', 'Three Blooms', 'haste', 'still', 'B', 'Wedding Arch', 'power', 'same'],
  ],
  wildlife_rescuer: [
    ['ZC', 'focus', 'X', 'Gentle Release', 'ward', 'near', 'B', 'Wide Perimeter', 'power', 'far'],
    ['XZ', 'evade', 'C', 'Safe Handling', 'recycle', 'same', 'T', 'Short Leash', 'haste', 'far'],
    ['ZT', 'precision', 'X', 'Cradle Catch', 'mend', 'near', 'B', 'Clear a Path', 'pierce', 'moved'],
  ],

  social_influencer: [
    ['ZX', 'haste', 'C', 'Paid Partnership', 'ward', 'danger', 'B', 'Trending Now', 'power', 'quick'],
    ['CZ', 'focus', 'X', 'Fresh Audience', 'precision', 'switch', 'T', 'Portrait Mode', 'pierce', 'same'],
    ['TX', 'recycle', 'Z', 'New Angle', 'evade', 'moved', 'B', 'Million Views', 'special', 'far'],
  ],
  financial_advisor: [
    ['ZX', 'focus', 'Z', 'Reinvest', 'pierce', 'same', 'T', 'Safety Net', 'mend', 'hurt'],
    ['CZ', 'thorns', 'X', 'Fixed Deposit', 'power', 'still', 'B', 'Early Dividend', 'leech', 'wounded'],
    ['TX', 'ward', 'C', 'Hedge the Risk', 'recycle', 'danger', 'B', 'Maturity Bonus', 'precision', 'same'],
  ],
  property_agent: [
    ['ZC', 'focus', 'X', 'Open House', 'power', 'still', 'T', 'Private Tour', 'pierce', 'guard'],
    ['ZX', 'precision', 'C', 'Next Viewing', 'evade', 'moved', 'B', 'Sold Today', 'special', 'wounded'],
    ['CT', 'ward', 'Z', 'Second Viewing', 'haste', 'switch', 'B', 'Keys in Hand', 'power', 'still'],
  ],
  middle_manager: [
    ['ZX', 'focus', 'C', 'Annual Leave', 'mend', 'hurt', 'B', 'End of Thread', 'power', 'quick'],
    ['XZ', 'haste', 'C', 'Half Day', 'evade', 'moved', 'T', 'Clear the Agenda', 'recycle', 'quick'],
    ['XT', 'pierce', 'Z', 'Action Item', 'precision', 'wounded', 'C', 'Early Dismissal', 'ward', 'danger'],
  ],
  startup_founder: [
    ['CZ', 'haste', 'X', 'Break Even', 'power', 'healthy', 'T', 'Product Launch', 'pierce', 'quick'],
    ['ZX', 'focus', 'C', 'Change of Plan', 'evade', 'moved', 'B', 'First Cheque', 'special', 'quick'],
    ['TX', 'precision', 'Z', 'New Market', 'recycle', 'switch', 'B', 'Closing Round', 'power', 'same'],
  ],
  personal_trainer: [
    ['ZX', 'leech', 'C', 'Rest Day', 'mend', 'hurt', 'B', 'Double Kick', 'power', 'near'],
    ['CZ', 'haste', 'X', 'Peak Form', 'precision', 'healthy', 'T', 'Spotter', 'ward', 'danger'],
    ['TX', 'thorns', 'Z', 'Personal Best', 'pierce', 'guard', 'C', 'Cool Down', 'recycle', 'still'],
  ],

  kopitiam_barista: [
    ['CZ', 'focus', 'X', 'Breakfast Set', 'power', 'quick', 'T', 'Table of Five', 'ward', 'near'],
    ['ZX', 'leech', 'Z', 'Refill Please', 'haste', 'switch', 'B', 'Kopi Express', 'precision', 'same'],
    ['TZ', 'pierce', 'X', 'Extra Strong', 'special', 'still', 'C', 'Tea Break', 'recycle', 'hurt'],
  ],
  mrt_controller: [
    ['ZC', 'evade', 'X', 'Green Corridor', 'power', 'far', 'B', 'Extra Carriage', 'precision', 'quick'],
    ['XZ', 'focus', 'C', 'Change Platforms', 'recycle', 'moved', 'T', 'Emergency Stop', 'thorns', 'danger'],
    ['ZT', 'ward', 'X', 'Red Signal', 'pierce', 'near', 'B', 'End of Service', 'mend', 'guard'],
  ],
  queue_marshal: [
    ['CZ', 'thorns', 'X', 'No Cutting', 'power', 'guard', 'B', 'Front of the Line', 'precision', 'near'],
    ['ZX', 'haste', 'C', 'Queue Starts Here', 'ward', 'switch', 'T', 'Move the Barrier', 'evade', 'moved'],
    ['TZ', 'focus', 'X', 'Hold Your Place', 'pierce', 'still', 'B', 'Gates Open', 'recycle', 'quick'],
  ],
  durian_seller: [
    ['CZ', 'thorns', 'X', 'Husk Splitter', 'power', 'guard', 'B', 'Five for One', 'pierce', 'near'],
    ['ZX', 'haste', 'Z', 'Taste Test', 'leech', 'same', 'T', 'King of Fruits', 'special', 'healthy'],
    ['ZT', 'focus', 'C', 'Spiked Shell', 'ward', 'danger', 'X', 'Fresh from the Tree', 'power', 'quick'],
  ],
  wedding_emcee: [
    ['CZ', 'focus', 'X', 'First Toast', 'leech', 'near', 'T', 'Round of Applause', 'haste', 'switch'],
    ['ZX', 'pierce', 'C', 'Catch Your Breath', 'mend', 'hurt', 'B', 'Bridal Toast', 'power', 'quick'],
    ['ZT', 'ward', 'X', 'Bottoms Up', 'precision', 'healthy', 'C', 'Pass the Mic', 'evade', 'moved'],
  ],
  carpark_attendant: [
    ['ZC', 'focus', 'X', 'Time Is Up', 'power', 'same', 'B', 'Final Notice', 'pierce', 'still'],
    ['XZ', 'haste', 'C', 'Free Parking', 'recycle', 'quick', 'T', 'Reserved Lot', 'evade', 'near'],
    ['TZ', 'ward', 'X', 'Full Penalty', 'precision', 'far', 'B', 'Tow Away', 'special', 'wounded'],
  ],
  karung_guni: [
    ['ZX', 'leech', 'Z', 'Salvaged Steel', 'pierce', 'same', 'T', 'Repair Kit', 'mend', 'hurt'],
    ['CZ', 'thorns', 'X', 'Scrap Value', 'power', 'guard', 'B', 'Full Trolley', 'haste', 'near'],
    ['TX', 'recycle', 'C', 'Scrap Shield', 'ward', 'danger', 'B', 'Another Block', 'special', 'switch'],
  ],
  event_photographer: [
    ['ZC', 'focus', 'X', 'Side Profile', 'power', 'moved', 'T', 'Group Portrait', 'evade', 'near'],
    ['ZX', 'pierce', 'C', 'Rapid Charge', 'haste', 'quick', 'B', 'Contact Sheet', 'precision', 'same'],
    ['ZT', 'haste', 'X', 'Tracking Shot', 'special', 'moved', 'B', 'Long Exposure', 'power', 'still'],
  ],
  bubble_tea_barista: [
    ['CZ', 'ward', 'X', 'Sugar Rush', 'leech', 'hurt', 'B', 'Repeat Order', 'recycle', 'quick'],
    ['ZX', 'haste', 'C', 'Sweet Relief', 'mend', 'near', 'B', 'Second Cup', 'power', 'switch'],
    ['ZT', 'focus', 'X', 'Crushed Ice', 'pierce', 'same', 'B', 'Cold Brew', 'precision', 'far'],
  ],
  karaoke_host: [
    ['ZC', 'focus', 'X', 'Drop the Beat', 'power', 'quick', 'B', 'High Note', 'pierce', 'same'],
    ['ZX', 'haste', 'C', 'Voice Rest', 'mend', 'hurt', 'T', 'Private Room', 'thorns', 'danger'],
    ['ZT', 'ward', 'X', 'Perfect Pitch', 'special', 'guard', 'B', 'Big Finish', 'power', 'still'],
  ],
};
