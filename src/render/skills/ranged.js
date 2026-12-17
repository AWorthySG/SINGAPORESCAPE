// Offsets from the held-weapon rig. The bowstring, sight, chain and both
// muzzle contacts still belong to the weapon. Each row starts at a phase
// with the main contact at 1. Angles use degrees, distances use sprite px.
// phase, shift, dip, lean, main arm, wrist, reach, far arm, wrist, reach, stride
export const moves = {
  merchant: {
    // Gold Rush. Tip the cane up, then flip a second coin from the far palm.
    Z: [
      [.39, -.7, 1, -4, -15, 22, -1, 24, -12, -2],
      [.78, .5, 0, 3, 21, -23, 1, -16, 8],
      [1, 1.4, -.5, 4, 12, -6, 1, 8, -6, 1],
      [1.28, .7, .5, 0, -18, 12, 0, 32, -28, 2],
    ],
    // Hire Bodyguards. Beckon over the shoulder, then point out the mark.
    X: [
      [.34, -1.5, -.5, -7, 8, -5, 0, -32, -18, 2],
      [.66, -2, 0, -4, 29, -23, -1, 49, 12, -1],
      [1, 1.7, 1, 6, 16, 25, 2, 9, 0, 0, 1.5],
      [1.5, 1.4, 1, 4, 24, 35, 2, -18, 0, 0, 1.5],
    ],
    // Pay Them Off. Reach for the purse, then leave the open hand extended.
    C: [
      [.42, -1, 1.5, 8, -18, -12, 0, 21, 26, -3],
      [.72, -.3, 1, 7, -6, -9, 0, 35, -23, -2],
      [1, 1.9, 0, 5, 0, 10, 1, 15, -11, 2],
      [1.44, 2, 0, 4, -21, 7, 0, 47, -14, 2],
    ],
    // More Money More Money. Scoop low and pitch the whole purse upwards.
    B: [
      [.32, -2, 2.8, 10, -24, 32, 1, -28, 21, 2],
      [.67, -1.1, 2, 4, 5, 8, 2, -6, -11, 2],
      [1, 1.5, -1, -8, 32, -31, 2, 28, -25, 2, 1],
      [1.25, 1.1, -1, -11, 45, -40, 2, 48, -20, 2, 1],
      [1.64, .4, 1, 3, 13, -7, 0, -16],
    ],
    // Cover Premium. Tuck the purse into the coat and bar the way with the cane.
    T: [
      [.35, -1, .6, 3, 12, -10, -1, 44, 0, -2],
      [.7, -.6, 1.5, 7, 60, -24, 0, 55, -18, -2],
      [1, .6, 2.2, 8, 67, 12, 1, 37, 0, -2, 1.3],
      [1.55, .6, 2, 7, 64, 15, 1, 30, 0, -1, 1.3],
    ],
    // Second Wind. Set the cane beside the boot and press through its handle.
    V: [
      [.4, 1.4, 2.3, 8, -16, -5, 1, 33, 0, -1],
      [1, .6, .4, 2, -8, -6, 1, 21],
      [1.4, -.9, -.9, -6, 9, -9, 0, -16],
    ],
  },
  archer: {
    // Quick Volley. Push into the first shot and catch the bow for the next.
    Z: [
      [.42, -.4, .9, 3, 13, -10, -1],
      [.78, .8, .5, 3, 4, 0, 1],
      [1, 1.2, 0, 3, 0, 0, 1],
      [1.17, .4, .8, 1, -10, 9, -1],
      [1.42, 1.2, .3, 3, 11, -6, 1],
    ],
    // Eagle Eye. Raise the bow early and settle into a high, square hold.
    X: [
      [.28, -.7, 0, -3, 24, -19, 0],
      [.57, -.3, -.8, -4, 15, -11, 1],
      [1, .1, -.8, -1, 0, 0, 1],
      [1.5, .2, -.6, 0, 7, -5, 1],
    ],
    // Disengage. Loose on the back foot and drop the bow clear of the retreat.
    C: [
      [.36, .9, 1.6, 5, 7, -7, 0, 0, 0, 0, 1.2],
      [.73, -.8, 2.2, 0, -4, 5],
      [1, -2.2, .7, -5, 2, -4, 2, 0, 0, 0, -.8],
      [1.32, -3.8, 1, -7, -19, 22, -1, 0, 0, 0, -1],
      [1.65, -2.8, 2.6, 4, -23, 17, -2],
    ],
    // Arrow Rain. Rock back for the loft, stay high until the last shaft clears.
    B: [
      [.29, -.8, 2, 3, -12, 18],
      [.68, -1.6, .7, -9, 23, -29, 2],
      [1, -1.7, -1, -12, 22, -26, 1, 0, 0, 0, 1.5],
      [1.31, -1.2, -1, -10, 27, -31, 2, 0, 0, 0, 1.5],
      [1.68, .4, .8, 1, 6, 3],
    ],
    // Binding Shot. Cant the grip down and set a low line across the target.
    T: [
      [.43, .5, 1.2, 6, -14, 21, -1],
      [.73, 1.5, 2.8, 8, -10, 15, 1, 0, 0, 0, 1.8],
      [1, 1.9, 2.5, 5, 0, 0, 1, 0, 0, 0, 1.8],
      [1.46, 1.4, 2, 4, -13, 21, 0, 0, 0, 0, 1.4],
    ],
    // Second Wind. Relax the bow hand and roll the drawing shoulder back.
    V: [
      [.41, .6, 1.6, 6, -11, 26, 0, 19],
      [1, -.7, -.6, -6, 14, 12, 1, -24, 0, 1],
      [1.46, -.4, -.3, -3, 27, -7, 0, -18],
    ],
  },
  ranger: {
    // Focused Draw. Extend with the bow hand, draw the elbow back, ease off.
    Z: [
      [.3, .6, .4, 4, 18, 3, 1, 27],
      [.67, .7, 1, 2, 48, -11, 2, 14, 0, -1],
      [1, -1.6, .6, -6, 58, -15, 2, -26, 0, 2],
      [1.37, -1.6, .5, -5, 56, -13, 2, -24, 0, 2],
      [1.69, -.3, .3, 1, 26, -4, 0, 14],
    ],
    // Steady Aim. Settle the leading knee and hold a level bow through the exhale.
    X: [
      [.39, .7, 1.7, 3, 28, -24, -1, 12, 0, 0, 1.2],
      [.7, 1.6, 2.4, 5, 48, -17, 1, 3, 0, 1, 1.6],
      [1, 1.7, 2.4, 4, 50, -14, 1, 0, 0, 1, 1.6],
      [1.56, 1.7, 2.4, 4, 50, -14, 1, 0, 0, 1, 1.6],
    ],
    // Camouflage. Turn the longbow flat against the body while sinking low.
    C: [
      [.36, -.7, 1, 3, 8, 17, -2, 21],
      [.7, -2.4, 2.4, 7, -9, 42, -2, 46, -12, -1],
      [1, -3, 3, 11, -13, 50, -2, 54, -15, -1, -.6],
      [1.54, -2.8, 2.8, 11, -12, 44, -2, 41],
    ],
    // Deadeye. Lift above the aim line, lower onto it from a wide stance.
    B: [
      [.28, -.8, 1.2, 4, 11, 6, 0, 8, 0, 0, 1],
      [.6, -1.8, -1, -10, 79, -31, 2, 18, 0, 0, 2],
      [1, -.6, -.6, -3, 62, -17, 3, -16, 0, 1, 2],
      [1.46, -.6, -.6, -3, 62, -17, 3, -16, 0, 1, 2],
      [1.72, .3, .8, 3, 32, 0, 1],
    ],
    // Watch the Treeline. Shade the eyes and lean past the lowered bow.
    T: [
      [.35, -.9, 1.1, -4, 10, 21, -1, 17],
      [.85, 1.7, -.5, 8, 13, 16, 1, 57, -24, 2, .7],
      [1.22, 2.7, -.2, 11, 9, 10, 1, 60, -30, 2, 1],
      [1.6, 1.4, .3, 4, 17, -7, 1, 20],
    ],
    // Second Wind. Rest the longbow upright and take a deep breath behind it.
    V: [
      [.49, .8, 2.2, 9, 21, -9, 1, 19],
      [1, -.5, -.8, -4, 32, -18, 0, 36, 0, -1],
      [1.51, -.2, -.5, -3, 29, -15, 0, 23],
    ],
  },
  pistoler: {
    // Quickdraw. Clear one hip first. Recover the leading pistol as its mate fires.
    Z: [
      [.33, -.5, 1.3, 5, -19, 16, -2, -13, 11, -2],
      [.59, .6, .6, 3, 15, -6, 1, -4, 4, -1],
      [1, 1, .4, 1, 0, 0, 1, 0, 0, 1],
      [1.35, 0, .8, 0, -13, 10, -1, 8, -4, 1],
    ],
    // Fan the Hammer. Bring the elbows in, drive both hands through short pulses.
    X: [
      [.37, 1, 1, 5, 16, -6, -2, 18, -9, -2],
      [.72, 1.6, 1.6, 6, 4, 0, -1, 8, -4, 1],
      [1, 1.1, 1.4, 5, 0, 0, 1, 0, 0, 1],
      [1.21, .3, 1.8, 2, 9, -7, -1, 4, -3, 0],
      [1.42, 1.2, 1.5, 4, 2, 2, 1, 8, -5, -1],
    ],
    // Dive Roll. Tuck the arms into the dip and fire on the low exit.
    C: [
      [.31, 1.8, 1.5, 10, -15, 17, -2, -16, 14, -2, 1],
      [.62, 2.8, 3, 12, -20, 9, -2, -13, 6, -2, 1.9],
      [1, .6, 2.4, 2, 0, 0, 1, 0, 0, 1, 1.3],
      [1.32, -2.5, .7, -8, 7, -6, 0, 12, -5, 0, -.7],
      [1.59, -2, 2, 2, -12, 5, -2, -10, 4, -1],
    ],
    // Bullet Hell. Spread the stance and absorb the recoil with alternating elbows.
    B: [
      [.31, -.5, 1.8, -4, 22, -17, -1, 22, -15, -1, 1.5],
      [.67, 2, 2, 8, 9, -5, 2, 8, -3, 1, 2],
      [1, 1.7, 1.9, 6, 0, 0, 1, 0, 0, 1, 2],
      [1.25, -.9, 2.1, 1, 8, -8, -2, 2, 0, 1, 2],
      [1.54, .8, 1.6, 4, 3, 0, 1, 11, -9, -2, 1.6],
    ],
    // Take Cover. Drop behind cover, bringing both muzzles clear of the knees.
    T: [
      [.27, -1, .8, -3, 18, -22, -2, 9, -15, -1],
      [.64, -2.7, 2.7, 8, 52, -34, -3, 37, -26, -2, -.8],
      [1, -3.2, 3, 11, 62, -42, -3, 40, -32, -2, -1],
      [1.51, -2.8, 2.8, 8, 59, -40, -3, 41, -30, -2, -.7],
    ],
    // Second Wind. Let the heavy barrels hang, then take them up in turn.
    V: [
      [.40, -.6, 2, 6, -15, 18, 1, -12, 19, 1],
      [1, -1.3, -.9, -6, 23, -21, -1, -3, 7, 1],
      [1.34, -.6, -.6, -3, 11, -9, -1, 29, -24, -1],
      [1.63, .2, .6, 1, 8, -5, 0, 11, -11],
    ],
  },
  // Leave both hands to the sight solver. Each shot's stance and recoil
  // are carried through the feet, torso and cheek resting on the stock.
  sniper: {
    // Deadshot. Roll onto the front foot, sight, then follow the shot.
    Z: [
      [.43, -.6, .7, -3],
      [.79, 1.3, .5, 4],
      [1, 1.3, .5, 4],
      [1.25, -.3, 1.3, 0],
      [1.57, .9, .5, 3],
    ],
    // Hold Your Breath. Inhale, pause on the sight, breathe out after contact.
    X: [
      [.26, -.6, .5, 1],
      [.55, -.9, -1, -4],
      [1, -.9, -1, -4],
      [1.35, -1, -.5, -4],
      [1.7, .6, 1, 3],
    ],
    // Ghillie Suit. Kneel back over the heel and hold the low silhouette.
    C: [
      [.31, -.5, 1, 5],
      [.64, -2.4, 2.5, 10, 0, 0, 0, 0, 0, 0, 1.1],
      [1, -2.6, 2.5, 9, 0, 0, 0, 0, 0, 0, 1.2],
      [1.52, -2.9, 2.7, 8, 0, 0, 0, 0, 0, 0, 1.2],
    ],
    // Collateral. Plant a wide base. Take a heavy impulse through the shoulder.
    B: [
      [.29, -1.2, 1.9, 1, 0, 0, 0, 0, 0, 0, 1],
      [.73, 2.3, 1.1, 8, 0, 0, 0, 0, 0, 0, 2],
      [1, 2.3, 1.1, 8, 0, 0, 0, 0, 0, 0, 2],
      [1.22, -3.4, 1.8, -6, 0, 0, 0, 0, 0, 0, 2],
      [1.62, -.4, 1.2, 4, 0, 0, 0, 0, 0, 0, 1.7],
    ],
    // Pinning Round. Drive the knee down and hold the forward sight line.
    T: [
      [.38, 1.4, 1.3, 7, 0, 0, 0, 0, 0, 0, 1.5],
      [.78, 2.6, 2.1, 9, 0, 0, 0, 0, 0, 0, 1.8],
      [1, 2.6, 2.1, 9, 0, 0, 0, 0, 0, 0, 1.8],
      [1.43, 2, 1.6, 7, 0, 0, 0, 0, 0, 0, 1.8],
    ],
    // Second Wind. Rest the rifle across the body and roll the shoulders up.
    V: [
      [.4, .7, 1.8, 9, -8, 15, -1],
      [.95, -1.5, -.8, -8, 18, -17, -1],
      [1.51, -.9, -.4, -4, 26, -11, -2],
    ],
  },
  ninja: {
    // Shadow Stars. Two compact wrist casts with a change of shoulder.
    Z: [
      [.4, -1.4, 1, -4, 27, -26, -1, -23, 12, 0],
      [.72, -.5, .5, 1, 9, -14, 0, 20, -28, -2],
      [1, 1.6, -.4, 5, 0, 0, 1, 6, -5, 0],
      [1.27, 1, .4, 2, -22, 18, 1, 16, 27, 1],
    ],
    // Shadow Clone. Seal both hands together, then split them sharply apart.
    X: [
      [.4, 0, 1.6, 3, 46, 17, -3, 54, -23, -2],
      [.81, -.6, 1.9, 6, 75, 24, -3, 60, -32, -2],
      [1, -.6, 2, 6, 75, 24, -3, 60, -32, -2],
      [1.34, -2.2, -.7, -9, 44, -37, 2, -39, 31, 2],
    ],
    // Smoke Bomb. Palm the charge high and spike it into the ground.
    C: [
      [.48, -.7, -.6, -9, 41, -39, 0, 12, -10, -1],
      [.8, 1.1, 1, 5, 16, 4, 1, -8, 11],
      [1, 1.6, 2.6, 12, -27, 36, 2, -19, 18, 1],
      [1.34, -2.7, 3, 7, -11, 29, -1, 23, -7, -1, -1],
    ],
    // Thousand Blades. Wind both shoulders, open wide and sweep through the fan.
    B: [
      [.3, -1.8, 2, 7, 26, -37, -2, 36, 31, -2],
      [.63, -2.7, 1.2, -8, 37, -44, 1, -28, 35, 1],
      [1, 2.7, -.6, 8, 9, 15, 2, 8, -11, 1, 2],
      [1.21, 2.2, .6, 9, -21, 32, 1, 22, 28, 1, 2],
      [1.48, -.4, 2, 2, 17, -18, -1, -25, 17, 0, 1],
    ],
    // Decoy Talisman. Set a ward at arm's length, withdrawing behind it.
    T: [
      [.36, -.4, .8, 3, 21, -22, -2, 29, 17, -1],
      [.72, 1.3, -.4, 6, 69, -11, 2, -21, 9, 1],
      [1, -.4, .4, -3, 62, 12, 2, -5, -17, 0],
      [1.44, -3.3, 2.1, -7, 18, 29, -2, 46, -25, -2, -1],
    ],
    // Second Wind. Breathe out over crossed wrists and open the elbows.
    V: [
      [.47, .5, 2.7, 10, 30, 28, -2, 34, -31, -2],
      [1, -.6, -.5, -6, 51, -14, 1, -16, 17, 1],
      [1.46, -.4, -.8, -3, 26, -25, 2, -28, 24, 1],
    ],
  },
  wizard: {
    // Elemental Bolt. Cock the staff by the shoulder and punch it straight out.
    Z: [
      [.49, -1.3, .8, -5, 14, -24, -2, 11],
      [.79, -.4, .5, 0, 6, -11, -1],
      [1, 1.8, 0, 5, 0, 9, 2, -11],
      [1.31, .9, .4, 3, -8, 17, 1],
    ],
    // Arcane Power. Gather with the free hand, open it as the staff extends.
    X: [
      [.36, .5, 1.4, 5, -10, 19, -1, 21, -6, -1],
      [.69, -1.6, -.6, -8, 31, -32, -1, 52, 8, -2],
      [1, .9, -.8, 2, 10, 0, 2, 24, 9, 1],
      [1.31, 1.5, 0, 4, 15, 24, 1, -33, 23, 2],
    ],
    // Mana Shield. Hold the staff across a planted knee, palm facing out.
    C: [
      [.39, -.7, 1, -3, 35, -11, -2, 17],
      [.74, .8, 1.9, 5, 65, 32, 1, 50, 0, 1, 1.6],
      [1, 1.6, 2.4, 7, 59, 42, 1, 59, 0, 2, 1.6],
      [1.5, 1.4, 2.2, 6, 59, 39, 1, 56, 0, 2, 1.6],
    ],
    // Meteor. Reach the tip skyward, then pull the weight down into the front leg.
    B: [
      [.26, -1, 1.8, 3, 8, -15, -1, 13],
      [.68, -2.1, -1, -12, 45, -34, 2, 47, -11, 2],
      [1, .4, -.2, 1, 12, -10, 1, 28],
      [1.23, 3.2, 3, 12, -31, 39, 2, -26, 12, 1, 2],
      [1.55, 2.1, 2.6, 9, -25, 31, 1, -11, 0, 0, 2],
    ],
    // Arcane Recovery. Raise the free hand to the staff, draw it back to the chest.
    T: [
      [.34, .8, 1.6, 8, 28, -6, -1, 37],
      [.75, .6, .9, 4, 45, -15, -2, 59, 0, 2],
      [1, -.6, -.6, -6, 35, -8, 1, 53, 0, -3],
      [1.47, -.6, -.5, -3, 19, -4, 0, 43, 0, -2],
    ],
    // Second Wind. Straighten against a grounded staff.
    V: [
      [.51, 1.7, 2.4, 10, -10, 4, 2, 10],
      [1, 1, 0, 4, -4, -3, 2, 13],
      [1.38, -.3, -.9, -4, 5, -7, 1, -9],
    ],
  },
  sorcerer: {
    // Hex. Hook a small crooked rune with the tip of the wand.
    Z: [
      [.38, -.4, 0, -2, 21, -31, -1],
      [.66, .2, .7, 5, -11, 27, 0],
      [1, 1.4, 1, 7, 4, -8, 2],
      [1.24, .8, .8, 4, 17, -26, 0],
    ],
    // Dark Pact. Clasp the far hand over the heart while levelling the wand.
    X: [
      [.33, -.5, 1.4, 7, -15, 24, -1, 38, 0, -2],
      [.65, -1.7, .6, -7, 18, -26, -1, 57, 0, -3],
      [1, 1, -.6, 2, 0, 5, 2, 58, 0, -3],
      [1.47, -.9, .7, -4, 9, -14, -1, 41, 0, -2],
    ],
    // Soul Siphon. Hook the target at full extension and haul the hand back.
    C: [
      [.49, 1.4, .6, 6, 9, -25, 1, -8],
      [1, 2.9, 1, 10, 0, 12, 3, 21, 0, 1, 1.6],
      [1.29, -2, 1.9, -7, 29, -34, -3, 47, 0, -2, 1.3],
      [1.6, -2.3, .3, -8, 23, -24, -2, 34],
    ],
    // Chaos Storm. Circle over the head and cut across the release line.
    B: [
      [.32, 1, 2.1, 8, -19, 31, 1, -20],
      [.64, -2.3, -.9, -10, 37, -49, 2, 42, -15, 1],
      [1, 1.3, -.4, 5, 10, 0, 2, 33, 12, 1, 1.4],
      [1.28, 2.5, 1.9, 10, -25, 49, 2, -31, 18, 1, 1.7],
      [1.61, -.7, 1, -3, 19, -24, 0, 12],
    ],
    // Hexguard. Mark the high edge of the ward and sweep down across its face.
    T: [
      [.42, -.9, 1, -4, 29, -38, 1, 26],
      [.78, .8, 1.7, 5, 19, -20, 1, 42],
      [1, 1.2, 2.4, 7, 0, 0, 1, 47, -5, 1],
      [1.34, -.9, 2.1, 1, -23, 37, 1, 52, 0, 2],
    ],
    // Second Wind. Uncurl the shoulders and let the wand trace a slow rising arc.
    V: [
      [.48, .4, 2, 7, 4, 17, -1, 21],
      [.97, -.4, -.6, -3, 43, -17, 1, 11],
      [1.35, -1.1, -.9, -8, 62, -35, 1, -13],
    ],
  },
  priest: {
    // Holy Light. Offer the orb in one hand and cup it on the return.
    Z: [
      [.4, -.6, .5, 3, -11, 5, -1, 14],
      [1, 1, -.5, 3, 8, -6, 1, 7],
      [1.39, -.6, 0, -3, 7, -11, -1, 43, 0, 1],
    ],
    // Uplift. Rise from a bowed position with both hands spread high.
    X: [
      [.33, .5, 2.3, 9, -18, 12, -2, 24],
      [.71, -.6, .1, -4, 16, -9, 0, 46],
      [1, -.8, -1, -8, 19, -15, 2, 58, -17, 2],
      [1.36, -.6, -.8, -5, 31, -18, 1, 47, -11, 1],
    ],
    // Sanctuary. Extend the orb over a bent knee with the far palm behind it.
    C: [
      [.43, -.6, 1.2, -2, 37, -5, -2, 30],
      [.76, .8, 1.9, 4, 57, -9, 1, 47, 0, 2, 1.4],
      [1, 1.7, 2.5, 6, 63, -6, 2, 53, 0, 2, 1.7],
      [1.55, 1.5, 2.2, 6, 61, -6, 2, 49, 0, 2, 1.7],
    ],
    // Judgement. Carry the orb high, step under it, then press the seal forward.
    B: [
      [.35, -1, .8, -4, 16, -12, 0, 24],
      [.63, -2, -1, -11, 42, -26, 2, 53, -14, 2],
      [1, 2, .8, 6, 5, 5, 2, 12, 0, 0, 2],
      [1.3, 2.8, 1.8, 10, -12, 21, 2, -22, 0, 1, 2],
      [1.58, 1, .5, 4, 7, -4, -1, 12],
    ],
    // Prayer of Respite. Bow to the light held close in both hands.
    T: [
      [.38, -.3, .4, -3, 43, -10, -2, 48, 0, -1],
      [.98, .9, 2.7, 12, 47, -5, -3, 59, 0, -2],
      [1.28, .8, 2.5, 11, 48, -4, -3, 57, 0, -2],
      [1.67, -.7, -.4, -3, 37, -11, -1, 37],
    ],
    // Second Wind. Raise the orb to the shoulder for a single deep breath.
    V: [
      [.41, .5, 1.3, 5, 18, 4, -1, 16],
      [1, -1, -.9, -7, 72, -18, -1, 30, 0, -2],
      [1.48, -.7, -.4, -4, 53, -11, -2, 14],
    ],
  },
  zealot: {
    // Searing Swing. Draw the loaded chain back and guide its first return.
    Z: [
      [.5, -1.7, .8, -5, -15, 11, 1, 14],
      [1, 1.4, .5, 5, 4, 0, 1, -8],
      [1.36, .4, 1.1, 1, 12, -9, -1, 17],
    ],
    // Burning Oath. Set the far fist against the chest and bear down on the chain.
    X: [
      [.31, .4, 1.5, 9, 4, 14, -1, 45, 0, -2],
      [.68, -1.5, .4, -4, 19, -16, 0, 57, 0, -3],
      [1, 1.6, 1.3, 7, 0, 0, 1, 52, 0, -2, 1.4],
      [1.37, 1.1, 2, 8, -14, 17, 1, 32, 0, -1],
    ],
    // Rekindle. Raise the censer out of a crouch with the free hand beneath it.
    C: [
      [.43, .4, 2.5, 8, -9, 11, -1, 39],
      [.78, -.2, 1, 1, 10, -7, 0, 45],
      [1, -.7, -.7, -4, 12, -9, 1, 37, 0, 1],
      [1.51, -.8, -.4, -5, 22, -12, -1, 28],
    ],
    // Pillar of Flame. Pull from low behind the hip into a high, rising release.
    B: [
      [.29, -1, 2, 7, -12, 23, 0, 32],
      [.6, -2.9, 2.8, -4, -27, 17, 1, 48, 0, 1, 2],
      [1, 2, -.5, 5, 6, -8, 2, -14, 0, 0, 2],
      [1.28, 2.4, -1, 1, 35, -21, 1, -31, 0, 1, 2],
      [1.66, .7, 1.4, 6, 14, -8, 0, 12],
    ],
    // Ashen Offering. Incline the body and extend the censer on a slow low arc.
    T: [
      [.38, .9, .7, 6, 16, -11, -1, 18],
      [.73, 1.5, 1.4, 8, -9, 12, 0, 33],
      [1, 2.2, 2.1, 11, 0, 0, 2, 24, 0, 1, 1.2],
      [1.49, 1.6, 1.8, 9, -19, 18, 1, 17],
    ],
    // Second Wind. Relax the carrying arm and steady the chain on the rise.
    V: [
      [.38, .6, 2, 8, -14, 8, 1, 26],
      [1, -.6, -.6, -3, 12, -9, -1, 47, 0, 1],
      [1.55, -.4, -.2, 0, 19, -4, -1, 28],
    ],
  },
  dancer: {
    // Chain Crack. Lift the elbow, snap the wrist, then draw the lash back.
    Z: [
      [.5, -1.8, .8, -5, 23, -37, 0, 14],
      [.82, .3, .2, 2, 7, -16, 0, -19],
      [1, 1.5, 1, 6, -9, 24, 1, -31, 0, 1, 1.5],
      [1.32, -.8, 1.5, -4, 14, -24, -1, 12],
    ],
    // Tempo. A preparatory rock step and a second accent after the lash.
    X: [
      [.27, 1, .6, 4, 17, -11, 0, -17, 0, 1, 1],
      [.59, -1.5, 1.4, -5, -13, 14, 0, 33, 0, 0, -.9],
      [1, 1.3, -.8, 5, 8, 6, 1, -14, 0, 0, 1.7],
      [1.29, -.8, 1, -4, 16, -8, 0, 25],
      [1.57, 1, -.5, 4, -10, 19, 0, -11, 0, 0, 1.3],
    ],
    // Brace. Draw the whip close, then counterbalance with the free arm.
    C: [
      [.39, -.4, .8, 3, 32, -18, -2, 14],
      [.77, -1.6, 2.5, 6, 68, -36, -3, 48, 0, 1, 1.6],
      [1, -2, 3, 8, 64, -34, -3, 58, 0, 2, 2],
      [1.5, -1.7, 2.6, 6, 62, -30, -2, 53, 0, 1, 1.7],
    ],
    // Grand Finale. Gather both arms into the turn, opening as the pivot ends.
    B: [
      [.34, -.5, 1.7, 2, 13, -16, -2, 41, 0, -2],
      [.66, -.4, -.8, -3, 26, -31, -2, 54, 0, -3],
      [1, 1.6, -.5, 3, 6, 17, 2, -36, -18, 2, 1.8],
      [1.29, 2.2, 2.1, 9, -19, 28, 2, -41, -22, 2, 2],
      [1.66, -.5, -.9, -7, 33, -22, 1, -29, 0, 2, .7],
    ],
    // Find Your Feet. Change supporting feet twice and lower into the new lead.
    T: [
      [.29, -1.9, .6, -8, 13, -11, 0, 37, 0, 0, -.9],
      [.62, .3, -.6, 0, 24, -19, 1, -21, 0, 1, 1],
      [1, 2.4, 1.5, 8, 39, 11, 1, -35, 0, 2, 2],
      [1.43, -1.6, -.5, -5, 12, -7, 0, 41, 0, 1, -.7],
    ],
    // Second Wind. Rise onto the toes and let the free arm float down last.
    V: [
      [.38, -.4, 2.6, 7, 5, 17, 0, 12],
      [1, .4, -1, -6, 28, -19, 1, 57, -15, 2, 1],
      [1.4, -.4, -.6, -3, 9, -6, 0, 43, 0, 1],
    ],
  },
};
