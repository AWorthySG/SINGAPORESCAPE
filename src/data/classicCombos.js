// Each pair earns a bonus and opens two finishes. Both finishes pay out,
// with a stronger effect if the player meets the last condition. The first
// two pairs each offer a finish with the starting skills. T is Shift+Z.
export const CLASSIC_COMBOS = {
  rogue: [
    ['XZ', 'pierce', 'C', 'Smoke Trail', 'evade', 'danger', 'B', 'Last Breath', 'power', 'wounded'],
    ['ZC', 'haste', 'Z', 'Blind Spot', 'pierce', 'moved', 'T', 'False Retreat', 'ward', 'switch'],
    ['TZ', 'focus', 'X', 'Twin Ambush', 'leech', 'same', 'B', 'Cut and Run', 'recycle', 'quick'],
  ],
  swordsman: [
    ['CZ', 'thorns', 'X', 'Perfect Answer', 'precision', 'guard', 'B', 'Reversal', 'power', 'same'],
    ['ZX', 'precision', 'Z', 'Second Cut', 'pierce', 'quick', 'T', 'High Salute', 'ward', 'danger'],
    ['TZ', 'ward', 'C', 'Sword Catch', 'recycle', 'danger', 'B', 'Resolute Edge', 'leech', 'hurt'],
  ],
  corsair: [
    ['XZ', 'precision', 'C', 'Captain’s Toast', 'leech', 'hurt', 'B', 'Crossfire', 'pierce', 'switch'],
    ['ZC', 'evade', 'Z', 'Starboard Cut', 'power', 'quick', 'T', 'Sea Anchor', 'thorns', 'still'],
    ['TZ', 'pierce', 'X', 'Ride the Swell', 'recycle', 'guard', 'B', 'Boarding Party', 'special', 'moved'],
  ],
  paladin: [
    ['XZ', 'power', 'C', 'Saving Grace', 'ward', 'hurt', 'B', 'Sunlit Verdict', 'pierce', 'healthy'],
    ['ZC', 'focus', 'Z', 'Pilgrim’s Vow', 'haste', 'same', 'T', 'Oath of Dawn', 'thorns', 'danger'],
    ['TZ', 'precision', 'X', 'Halo of Steel', 'recycle', 'guard', 'B', 'Sacred Ground', 'power', 'still'],
  ],
  knight: [
    ['CZ', 'ward', 'X', 'Shield Charge', 'power', 'moved', 'B', 'Watchtower', 'thorns', 'guard'],
    ['ZX', 'pierce', 'Z', 'Long Point', 'precision', 'far', 'T', 'Rally the Guard', 'mend', 'hurt'],
    ['TX', 'focus', 'C', 'Castle Gate', 'recycle', 'still', 'B', 'Dragon Hunt', 'haste', 'same'],
  ],
  berserker: [
    ['ZX', 'pierce', 'C', 'Blood Price', 'leech', 'hurt', 'B', 'Axe Storm', 'power', 'wounded'],
    ['CZ', 'haste', 'X', 'Red Mist', 'precision', 'same', 'T', 'Last Stand', 'ward', 'danger'],
    ['TC', 'thorns', 'Z', 'Defiant Swing', 'recycle', 'near', 'B', 'Warpath', 'special', 'switch'],
  ],
  juggernaut: [
    ['XZ', 'power', 'C', 'Living Fortress', 'thorns', 'switch', 'B', 'Fault Line', 'pierce', 'same'],
    ['CZ', 'ward', 'X', 'Iron Rebound', 'recycle', 'guard', 'T', 'Buckled Plate', 'precision', 'near'],
    ['TZ', 'haste', 'C', 'Stone Shelter', 'mend', 'hurt', 'B', 'Aftershock', 'power', 'still'],
  ],
  gladiator: [
    ['ZX', 'precision', 'Z', 'Encore', 'haste', 'quick', 'B', 'Standing Ovation', 'power', 'switch'],
    ['CZ', 'leech', 'X', 'Victor’s Chant', 'recycle', 'wounded', 'T', 'Ringside Feint', 'evade', 'moved'],
    ['TZ', 'focus', 'C', 'Second Bout', 'ward', 'hurt', 'B', 'Crowning Blow', 'pierce', 'same'],
  ],
  lancer: [
    ['CZ', 'pierce', 'X', 'Long Reach', 'power', 'far', 'B', 'Skewer', 'precision', 'same'],
    ['ZC', 'haste', 'Z', 'Double Thrust', 'leech', 'wounded', 'T', 'Pike Hedge', 'thorns', 'near'],
    ['TX', 'ward', 'Z', 'Stop Thrust', 'recycle', 'guard', 'B', 'Marching Spears', 'special', 'moved'],
  ],
  brawler: [
    ['ZX', 'pierce', 'Z', 'One Two', 'power', 'quick', 'T', 'Duck and Weave', 'evade', 'danger'],
    ['CZ', 'leech', 'X', 'Corner Rush', 'recycle', 'same', 'B', 'Claw Barrage', 'precision', 'near'],
    ['TC', 'focus', 'Z', 'Counterpunch', 'thorns', 'hurt', 'B', 'Pouncing Finish', 'power', 'moved'],
  ],
  samurai: [
    ['XZ', 'pierce', 'C', 'Still Mind', 'ward', 'still', 'B', 'Falling Petals', 'power', 'wounded'],
    ['ZC', 'focus', 'Z', 'Second Draw', 'haste', 'quick', 'T', 'Sheathed Steel', 'thorns', 'danger'],
    ['TZ', 'power', 'X', 'Returned Blade', 'recycle', 'same', 'B', 'Passing Cut', 'leech', 'moved'],
  ],
  halberdier: [
    ['ZC', 'thorns', 'X', 'Set the Line', 'power', 'guard', 'T', 'Hook and Pull', 'leech', 'near'],
    ['XZ', 'ward', 'C', 'Battle Standard', 'recycle', 'still', 'B', 'Outer Arc', 'precision', 'far'],
    ['ZT', 'evade', 'Z', 'Turning Harvest', 'mend', 'switch', 'B', 'Whirling Steel', 'pierce', 'moved'],
  ],
  monk: [
    ['XZ', 'haste', 'C', 'Open Palm', 'thorns', 'danger', 'B', 'Drum Roll', 'precision', 'quick'],
    ['ZC', 'focus', 'Z', 'Returning Fist', 'power', 'guard', 'T', 'Deep Breath', 'ward', 'still'],
    ['TC', 'leech', 'X', 'Lotus Stance', 'recycle', 'hurt', 'B', 'Tiger Strikes', 'pierce', 'same'],
  ],
  merchant: [
    ['CZ', 'haste', 'X', 'New Accounts', 'precision', 'switch', 'B', 'Hostile Bid', 'power', 'same'],
    ['ZX', 'focus', 'Z', 'Compound Interest', 'haste', 'healthy', 'T', 'Risk Cover', 'ward', 'danger'],
    ['ZT', 'evade', 'C', 'Early Settlement', 'special', 'quick', 'B', 'Cash Out', 'pierce', 'wounded'],
  ],
  archer: [
    ['ZX', 'precision', 'Z', 'Speed Nock', 'power', 'quick', 'B', 'High Volley', 'pierce', 'far'],
    ['CZ', 'focus', 'X', 'Running Shot', 'recycle', 'moved', 'T', 'Close Quarters', 'evade', 'near'],
    ['TC', 'haste', 'Z', 'Parting Shot', 'leech', 'switch', 'B', 'Pin Cushion', 'special', 'same'],
  ],
  ranger: [
    ['XZ', 'precision', 'C', 'Low Profile', 'evade', 'danger', 'B', 'Full Draw', 'power', 'still'],
    ['ZC', 'focus', 'Z', 'Arrow Slit', 'haste', 'far', 'T', 'Hidden Perch', 'ward', 'moved'],
    ['TX', 'pierce', 'Z', 'First Light', 'special', 'switch', 'B', 'Patient Hunter', 'recycle', 'wounded'],
  ],
  pistoler: [
    ['ZX', 'pierce', 'Z', 'Double Tap', 'precision', 'quick', 'B', 'Cross Draw', 'power', 'switch'],
    ['XZ', 'focus', 'C', 'Rolling Fire', 'evade', 'moved', 'T', 'Low Cover', 'recycle', 'danger'],
    ['TC', 'ward', 'Z', 'Peek Shot', 'pierce', 'guard', 'B', 'Point Blank', 'leech', 'near'],
  ],
  sniper: [
    ['XZ', 'pierce', 'C', 'Cold Barrel', 'recycle', 'still', 'B', 'Clean Through', 'power', 'far'],
    ['ZC', 'evade', 'Z', 'Second Sight', 'precision', 'same', 'T', 'Shake Pursuit', 'ward', 'moved'],
    ['TX', 'focus', 'Z', 'Range Card', 'haste', 'switch', 'B', 'Final Round', 'special', 'wounded'],
  ],
  ninja: [
    ['XZ', 'haste', 'C', 'Smoke Screen', 'evade', 'near', 'B', 'Mirror Blades', 'power', 'same'],
    ['ZC', 'ward', 'Z', 'Hidden Stars', 'precision', 'still', 'T', 'False Shadow', 'mend', 'hurt'],
    ['TC', 'leech', 'X', 'Body Double', 'recycle', 'danger', 'B', 'Vanishing Act', 'pierce', 'switch'],
  ],
  wizard: [
    ['ZX', 'focus', 'Z', 'Rapid Chant', 'haste', 'quick', 'B', 'Impact Crater', 'power', 'same'],
    ['CZ', 'thorns', 'X', 'Arcane Reversal', 'pierce', 'near', 'T', 'Mana Well', 'recycle', 'hurt'],
    ['XT', 'ward', 'C', 'Prism Shield', 'evade', 'danger', 'B', 'Distant Star', 'precision', 'far'],
  ],
  sorcerer: [
    ['ZC', 'haste', 'Z', 'Fresh Curse', 'focus', 'switch', 'B', 'Plague Bearer', 'pierce', 'same'],
    ['XZ', 'power', 'C', 'Soul Feast', 'leech', 'hurt', 'T', 'Dark Refuge', 'ward', 'near'],
    ['XT', 'evade', 'Z', 'Broken Pact', 'recycle', 'quick', 'B', 'Grave Toll', 'special', 'wounded'],
  ],
  priest: [
    ['XZ', 'focus', 'C', 'Hallowed Ground', 'thorns', 'still', 'B', 'Day of Reckoning', 'power', 'healthy'],
    ['CZ', 'ward', 'X', 'Answered Prayer', 'recycle', 'guard', 'T', 'Mercy', 'mend', 'hurt'],
    ['TC', 'haste', 'Z', 'Beacon', 'precision', 'switch', 'B', 'Radiant Seal', 'pierce', 'same'],
  ],
  zealot: [
    ['ZX', 'leech', 'C', 'From the Ashes', 'ward', 'hurt', 'B', 'Wildfire', 'power', 'same'],
    ['CZ', 'haste', 'X', 'Trial by Fire', 'recycle', 'healthy', 'T', 'Live Coals', 'focus', 'quick'],
    ['CT', 'precision', 'Z', 'Passing Flame', 'mend', 'switch', 'B', 'Funeral Pyre', 'special', 'wounded'],
  ],
  dancer: [
    ['ZX', 'evade', 'Z', 'Change Partners', 'precision', 'switch', 'B', 'Curtain Call', 'power', 'far'],
    ['CZ', 'thorns', 'X', 'Downbeat', 'haste', 'guard', 'T', 'Light Steps', 'evade', 'moved'],
    ['TZ', 'focus', 'C', 'Hold the Pose', 'ward', 'danger', 'B', 'Whirling Finale', 'leech', 'quick'],
  ],
};
