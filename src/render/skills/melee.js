// Offsets from the equipped weapon's own attack, or its carry for a guard.
// Each row places the body first, then both grips and finally the lead foot.
// [phase, shift, dip, lean°, arm°, wrist°, reach, far arm°, far wrist°, far reach, step]
// Phase 1 is the contact or the held pose. Paired attacks retain both hand markers.
export const moves = {
  rogue: {
    // Backstab. Hide the point behind the hip, stab low and withdraw point first.
    Z: [
      [.48, -1.6, 1.8, 5, -24, 16, -2, 24, -9],
      [.77, -.5, 2.4, 7, -14, 9, -2, 15],
      [1, 3.1, 1.5, 6, -5, 4, 2, -7, -5, -.5, 1.6],
      [1.39, .2, 1.8, 1, 6, -7, -3, 9, 6],
    ],
    // Shadow Step. Show the lead shoulder, slip back, then pass the guard high.
    X: [
      [.23, 1.1, .4, 4, 12, -13, 0, -9],
      [.6, -3, 2, -5, 4, -25, -1, 25, -12, -1, -.8],
      [1, 3.7, -.7, 4, 13, -16, 1, -8, 8, 1, 2],
      [1.45, 2, .5, -4, 16, -28, -2, 12, 15, 0, 1],
    ],
    // Vanish. Cut while dropping under the return stroke, then spring away.
    C: [
      [.38, .9, -.5, -5, 18, -12, -1, 7],
      [1, 1, 2.4, 9, -10, 12, .5, 12, -10],
      [1.28, -1.9, 3, 6, -19, 19, -2, 18, -17, -2, -.6],
      [1.6, -3, 1.1, -9, -13, 12, -1, 30, -11, -1, -1],
    ],
    // Assassinate. Opposing cuts close like shears before a short finishing jab.
    B: [
      [.42, -2.6, 2.3, 5, 32, -26, 1, -26, 31, 1, -.5],
      [.77, -.7, 1.9, 7, 16, -11, 0, 3, 17],
      [1, 2.7, .5, 7, -8, 16, 1, 11, -16, 2, 1.6],
      [1.28, 1.4, 1.7, 2, 22, -22, -2, -12, 18, 0, 1.6],
      [1.58, 3.4, 1, 5, 28, 8, 3, -16, 14, -2, 2],
    ],
    // Crippling Feint. Threaten the face with the far hand and switch to the knee.
    T: [
      [.43, 1.8, -.5, 3, 6, -18, -2, 45, -14, 3, .9],
      [.7, -.3, 1.3, 0, -12, -11, -2, 15, -4, -2, .9],
      [1, 2.1, 3, 8, -16, 14, 1, 4, 7, -1, 1.3],
      [1.56, -.7, .8, -4, 13, -16, -.5, 16],
    ],
    // Second Wind. Ease out of a low crouch, drawing both daggers back to guard.
    V: [
      [.47, 1, 2.6, 7, -14, 25, -.8, -8, 19, -.7],
      [1, -1.5, -.7, -4, 15, -12, -.6, 6, -16, .6],
      [1.55, -.6, .9, 3, 32, -15, -.5, 31, -17, -.8],
    ],
  },

  swordsman: {
    // Riposte. Catch on the forte, roll the edge out and recover upright.
    Z: [
      [.38, -.9, 1.1, -4, -12, 21, -1, 21],
      [.66, -1.3, 1.3, -3, -7, 13, -1.5, 16],
      [1, 1.5, .7, 4, 8, -9, 1.2, 2, 0, 0, .9],
      [1.42, -.3, 1.1, -2, 29, -44, -1, 29, -9],
    ],
    // Battle Focus. Bring the point to eye level and hold the line after the cut.
    X: [
      [.35, -.3, -.6, -4, -4, 12, .5],
      [.7, -.5, -.5, -3, -8, 25, .6],
      [1, 1.3, .2, 1, 11, -6, 2.4, -12, 0, 0, .7],
      [1.55, 1, .3, 0, 11, -11, 1, 3, 0, 0, .7],
    ],
    // Parry. Turn the flat across the incoming line and yield at the elbow.
    C: [
      [.32, .5, .5, 1, -17, 15, -1, 12],
      [.77, 1.6, 1.1, 3, -10, -29, 1.5, 25, 0, 1, 1],
      [1, -.8, 2, -4, -5, -36, -.8, 33, -4, 0, 1],
      [1.33, -1.3, 1, -6, 5, -24, -1.5, 23],
    ],
    // Heroic Strike. Take a full stride under the lifted blade and finish low.
    B: [
      [.26, -1, 1.4, 2, -19, 14, -1, 15],
      [.62, -2.7, -.8, -10, 10, -14, .8, -19, 0, 0, .5],
      [1, 3, 1.9, 8, -5, 12, 1, 5, 0, 0, 2],
      [1.29, 3.2, 2.3, 10, -8, 16, -.8, 18, 0, 0, 2],
      [1.68, .4, .7, 3, 4, -6, -1, 6, 0, 0, .7],
    ],
    // High Guard. Lead with the elbow, then roof the head with the blade.
    T: [
      [.36, -.8, 1.4, 0, -13, 25, -1, 26],
      [.78, -.6, .4, -5, 9, 41, .5, 42, -6, 1, .5],
      [1, -.4, .8, -3, 13, 48, .8, 45, -7, 1, .8],
      [1.49, -.4, .9, -3, 11, 42, .5, 45, -7, 1, .8],
    ],
    // Second Wind. Let the point drop, open the chest, then reset the wrist.
    V: [
      [.49, .6, 1.5, 5, -36, 33, -2, 13],
      [1, -1, -.8, -5, -27, 19, -1, -14],
      [1.45, -.8, -.4, -3, -9, 4, -.5, 9],
    ],
  },

  corsair: {
    // Cutlass Flurry. Alternate the two edges, rolling the first blade back over.
    Z: [
      [.38, -.5, .7, -2, 17, -22, -.5, -18, 16],
      [.73, .8, .2, 3, -8, 15, .5, 23, -19, -.5],
      [1, 1.3, 1, 4, -4, 8, .8, 7, -4, 1, .8],
      [1.3, .8, .3, 0, 21, -28, -.5, -10, 16, 1, .8],
      [1.6, 1.1, 1, 2, -9, 19, 1, 12, -13],
    ],
    // Sea Legs. Ride an imaginary swell, knees flexing under two level cuts.
    X: [
      [.43, -2.7, 2.1, 5, -14, 13, -.5, 12, -6, 0, -.5],
      [.8, -.3, -.6, -4, 8, -13, .6, 5, -5, 1, .7],
      [1, 2.5, .1, -5, 5, -7, 1, -7, 7, 1, 1.7],
      [1.52, 1.6, 2.4, 5, -21, 18, -.5, 16, -15, 0, 1.7],
    ],
    // Swig of Grog. Lift a tucked fist to the chin, lean back and slash out.
    C: [
      [.35, -1, -.2, -5, -23, 16, -1, 25, -24, -1],
      [.64, -2.2, -.8, -11, -18, 11, -.5, 46, -29, -2],
      [1, .6, 1, 4, 9, -7, 1, -7, 2, -.5, .5],
      [1.46, 1.6, .8, 6, -12, 25, 1.2, -15, 7, 0, 1],
    ],
    // Broadside. Open both shoulders, sweep the pair through, then cut back.
    B: [
      [.39, -1, 2, 4, -25, 22, -1, -28, -22, .6],
      [.7, -2.7, -.7, -9, 26, -21, 1, -19, 29, 1, .4],
      [1, 3, .6, 7, 3, -10, 2, -5, 10, 2, 2],
      [1.27, 3.4, 1.7, 8, -18, 35, .5, 19, -32, 1, 2],
      [1.61, -.8, 1.5, -4, 21, -29, .8, -17, 24, 0, .7],
    ],
    // Deck Brace. Sink into a wide stance and cross the cutlasses.
    T: [
      [.44, -.7, .8, -4, 17, -17, 1, 15, 18, 1, 1],
      [.84, .2, 2, 5, 48, -39, -.8, 44, 39, 1, 2],
      [1, .4, 2.7, 7, 55, -46, -1, 55, 45, 1, 2],
      [1.42, .6, 2.4, 5, 53, -44, -1, 52, 43, 1, 2],
    ],
    // Second Wind. Roll weight from the back leg to the front as the blades uncross.
    V: [
      [.38, -1.7, 1, -4, 27, -32, 0, 23, 27],
      [1, -.5, -.9, -7, 13, 12, 1.3, -20, -16, 1.4],
      [1.47, 1.4, 1.5, 3, 3, 27, .7, -9, -21, .5, .7],
    ],
  },

  paladin: {
    // Smite. Short lift and a descending blow that rebounds to the sternum.
    Z: [
      [.53, -.6, 1.1, -2, -19, 14, -.8, 23],
      [1, 1.7, .9, 5, -6, 9, .7, 7, 0, 0, .9],
      [1.35, .3, .2, -4, 23, -25, -1.8, 17],
    ],
    // Holy Aura. Arc the mace outward and open both arms on the upswing.
    X: [
      [.32, 0, .8, 3, -22, 16, -1, 25, 9, -1],
      [.75, -1.1, -.5, -5, 10, -12, .4, -12, -8],
      [1, .8, -.8, -3, 15, -17, 1, -22, -12, 1, .4],
      [1.44, 0, -1, -7, 37, -32, .4, -33, -18, 1.6],
    ],
    // Lay on Hands. Lead with the open palm while keeping the mace close.
    C: [
      [.38, -.5, 1, 4, -30, 17, -2, 35, -6, 1],
      [.76, 1.4, .5, 6, -7, 0, -2, 54, -10, 2.6, .8],
      [1, 2.2, .2, 4, 6, -7, -1, 60, -8, 3, 1.1],
      [1.55, -.3, .4, -5, 13, -15, -1.5, 36, 0, -1.5],
    ],
    // Divine Hammer. Delay the drop with the head high and absorb the landing.
    B: [
      [.27, -1, 1.8, 3, -20, 22, -1, 25],
      [.62, -2.4, -1, -9, 11, -16, 1.7, -10],
      [.8, -.7, -.8, -4, 23, -23, 1.5, -8, 0, 0, 1.3],
      [1, 2.7, 2.1, 9, -8, 9, 1.3, 13, 0, 0, 1.8],
      [1.42, 1.9, 2.7, 7, -14, 15, -1, 20, 0, 0, 1.8],
    ],
    // Aegis of Dawn. Take a half step with the shield leading and mace upright.
    T: [
      [.37, -1.1, 1.2, -2, 23, -23, -1, 18, 0, -1],
      [.78, .8, 1.8, 6, 40, -31, -.5, 50, 0, 1, 1.4],
      [1, 1.6, 1, 4, 61, -38, .5, 57, -9, 2, 1.5],
      [1.54, 1.4, .4, 1, 66, -36, 1, 49, -7, 1, 1.5],
    ],
    // Second Wind. Hold the mace close in a short salute and lower the shield.
    V: [
      [.5, .7, 1.3, 6, 25, -17, -.3, 31],
      [1, -.3, -.6, -3, 53, -35, -1.4, 11],
      [1.42, -.4, -.7, -3, 52, -33, -1.4, -7],
    ],
  },

  knight: {
    // Lance Thrust. Level the longsword on the back foot, then reach from the hip.
    Z: [
      [.44, -2, 1, -5, 13, -7, -2, 24, 0, .5],
      [.78, -.6, 1.3, 2, 7, -3, -1, 14, 0, 0, 1],
      [1, 3.6, .8, 6, 3, -3, 2.7, -14, 0, -.5, 2],
      [1.38, 2, .9, 3, 9, -9, .4, 9, 0, 1, 2],
    ],
    // Shield Wall. Thrust from behind the shield and leave it out after the bash.
    X: [
      [.42, -1.6, 1.6, 4, 12, -21, -2, 26, 3, -2],
      [1, 2.9, 1.8, 8, 15, -25, -2, 59, -12, 3, 1.5],
      [1.32, 1.4, 2, 4, 19, -29, -2, 52, -6, .8, 1.5],
      [1.63, 1.7, 1.6, 5, 25, -31, -1, 54, -6, 1, 1.5],
    ],
    // Hold Fast. Drop the centre of mass before setting the shield.
    C: [
      [.34, -.7, 2.3, 3, 6, -8, -1, 12, 0, -1, .8],
      [.68, .5, 3, 7, 17, -16, -.5, 43, 3, 2, 1.8],
      [1, 1.3, 3, 8, 20, -20, .4, 52, 4, 2, 2],
      [1.6, 1.3, 2.9, 8, 20, -20, .4, 52, 4, 2, 2],
    ],
    // Dragonbane. Lift the sword above the rim, then drive the point down a seam.
    B: [
      [.38, -1.8, 1.1, -4, 27, -25, -1, 28],
      [.71, -1.2, -1, -9, 43, -12, .6, 10, 0, 0, .4],
      [1, 3.3, 1.1, 9, -7, 14, 2, -14, 0, 0, 2],
      [1.24, 3.5, 2.5, 11, -11, 23, 1.5, -10, 0, 0, 2],
      [1.59, -.5, 1, -3, 4, 10, -2.7, 27, 0, 0, .8],
    ],
    // Squire's Tonic. Withdraw the sword and bring the far hand in for a sip.
    T: [
      [.46, -1, 1, 3, -10, 16, -1, 29, -8],
      [1, -1.8, -.5, -9, -21, 24, .4, 60, -24, 1],
      [1.26, -1.4, -.8, -10, -16, 21, .4, 58, -28, .5],
      [1.56, -.5, .7, 3, 12, 3, .6, 34],
    ],
    // Second Wind. Shelter under the shield, then square the shoulders.
    V: [
      [.54, 1.2, 2, 7, -6, 19, 0, 41, 5, 1, 1],
      [1, -.8, -.7, -6, 26, -7, 1, 26, -6, 0, 1],
      [1.5, .4, .3, 0, 38, -12, .5, 17],
    ],
  },

  berserker: {
    // Great Cleave. Carry the axe across the body on a wide, waist-high arc.
    Z: [
      [.48, -2.1, .9, -7, -32, 24, .3, -13],
      [.78, -.5, .4, 0, -14, 9, 1.4, -8, 0, 0, .9],
      [1, 2.2, .8, 6, 5, -13, 1.8, -19, 0, 0, 1.8],
      [1.46, 2.8, 1.3, 9, -6, 24, -.5, 23, 0, 0, 1.8],
    ],
    // Berserk Rage. Snap up from the first blow for a shorter second chop.
    X: [
      [.56, -.7, -.4, -4, 8, -9, .4, 18],
      [1, 1.9, 1.6, 8, -6, 9, .7, -6, 0, 0, 1],
      [1.28, -.6, -.8, -6, 41, -43, -1, 7, 0, 0, 1],
      [1.59, 2.5, 1.7, 8, 8, 26, 1.8, -12, 0, 0, 1.4],
    ],
    // Blood Frenzy. Raise the axe in a roar, the free fist punching high as well.
    C: [
      [.34, 1.2, 2.3, 9, -19, 23, .5, 20],
      [.75, -.8, .1, -5, 61, -24, 1, 43],
      [1, -1.6, -1, -11, 95, -38, 2, 56, -13, 2, 1],
      [1.41, -.6, -.7, -8, 84, -28, 1.8, 42, 0, 1, 1],
    ],
    // Rampage. Step through a heavy diagonal and bring it back on the rising edge.
    B: [
      [.37, -1.8, 2.1, 4, -38, 26, -.8, 23],
      [.67, -1.4, -.9, -7, 12, -13, .7, -11, 0, 0, .6],
      [1, 3.6, 1.4, 9, -3, 4, 1.7, -16, 0, 0, 2],
      [1.23, 3.9, 2.3, 9, -12, 17, .1, 12, 0, 0, 2],
      [1.6, 1.4, -.7, -5, 44, -36, 1.4, -18, 0, 0, 1.8],
    ],
    // Grim Resolve. Set the axe across the torso with one fist tucked in.
    T: [
      [.39, -.5, .3, -1, 19, -11, -.5, 12],
      [.88, -.8, 1.9, 6, 45, -43, -1.4, 45, 0, -1],
      [1.08, -.2, 2.1, 5, 48, -48, -1, 43, 0, -1],
      [1.5, .7, .7, 1, 55, -31, .5, 27],
    ],
    // Second Wind. Let the axe hang while inhaling and lift it as the knees unlock.
    V: [
      [.52, 1.7, 2.6, 9, -25, 11, .6, -8],
      [1, -.6, -.7, -5, -16, -7, .6, 21],
      [1.53, -.9, .4, -1, 34, -21, 1, 35],
    ],
  },

  juggernaut: {
    // Earthshaker. Follow the face of the hammer to the ground and take its bounce.
    Z: [
      [.52, -1, -.7, -5, 6, -5, 1],
      [1, 1.7, 2.3, 8, -11, 12, .4, 0, 0, 0, 1],
      [1.21, 1.1, 1.4, 4, 9, -6, -1, 0, 0, 0, 1],
      [1.51, .8, 2, 5, 4, 9, -.4, 0, 0, 0, 1],
    ],
    // Iron Skin. Shorten the grip and lean into the haft after a compact blow.
    X: [
      [.49, -.7, 1.6, 3, -34, 19, -1.8],
      [1, 1.8, 1.2, 3, 8, -12, -1.5, 0, 0, 0, 1.2],
      [1.29, .6, 2.3, 6, 24, -31, -2, 0, 0, 0, 1.2],
      [1.59, .7, 2.2, 5, 39, -41, -1.3, 0, 0, 0, 1.2],
    ],
    // Unbreakable. Plant the heavy end and sink behind the vertical haft.
    C: [
      [.39, .3, -.5, -4, 53, -32, 1],
      [.82, 1.1, 2.3, 5, 25, -44, 1, 0, 0, 0, 1.4],
      [1, .5, 3, 5, 21, -47, 1, 0, 0, 0, 1.5],
      [1.62, .5, 3, 5, 21, -47, 1, 0, 0, 0, 1.5],
    ],
    // Cataclysm. Counterbalance the hammer overhead, then drop through both knees.
    B: [
      [.28, 1.2, 2.7, 6, -27, 19, -1],
      [.56, -2.9, -.9, -11, 7, -10, 1.5, 0, 0, 0, 1.4],
      [.81, -1, -1, -5, 21, -23, 2, 0, 0, 0, 2],
      [1, 3.3, 3, 10, -12, 13, 1.4, 0, 0, 0, 2],
      [1.47, 2.5, 3, 10, -14, 13, -.8, 0, 0, 0, 2],
    ],
    // Plate Breaker. Hit high with the narrow end and lever the handle back.
    T: [
      [.63, -2, 1, -3, -21, 23, -1],
      [1, 2.5, -.3, 1, 16, -12, 2, 0, 0, 0, 1.5],
      [1.27, 1.1, 1, -2, 7, 14, 0, 0, 0, 0, 1.5],
      [1.59, -1.9, 1.8, -7, 27, 21, -2.3],
    ],
    // Second Wind. Use the shaft to stand tall before shifting it onto the shoulder.
    V: [
      [.42, 1.2, 2.6, 8, 12, -25, .7],
      [1, .2, -.4, 1, 31, -27, -.6],
      [1.46, -1.2, -.9, -5, 62, -15, .4],
    ],
  },

  gladiator: {
    // Arena Sweep. Clear the low line end to end with a long, travelling step.
    Z: [
      [.49, -2.3, 1.6, -5, -9, 15, .6],
      [1, 2, 1.6, 5, -13, 9, 1.4, 0, 0, 0, 2],
      [1.33, 3, 1, 7, 3, 21, .6, 0, 0, 0, 2],
      [1.64, 1.6, -.4, 0, 16, 4, -1],
    ],
    // Crowd's Roar. Carry the rising sweep into a sword salute.
    X: [
      [.56, -.8, 1.8, 5, 1, 25, -.5],
      [1, 1.2, .3, 1, 7, -9, 1],
      [1.34, -.4, -.9, -8, 33, -38, .6],
      [1.58, -.9, -.8, -9, 51, -44, 1.4],
    ],
    // Victory Rush. Check the point, spring forward, then draw the hilt to the ribs.
    C: [
      [.32, 1, .4, 0, 31, -24, .4],
      [.64, -2.3, 2, -3, 19, 9, -1.8, 0, 0, 0, -.6],
      [1, 3.8, -.5, 8, -2, 2, 2, 0, 0, 0, 2],
      [1.48, .9, .8, -2, 23, -19, -2.5, 0, 0, 0, 1.6],
    ],
    // Champion's Wrath. Overhand entry, reverse cut and final downward chop.
    B: [
      [.5, -1.4, -.6, -9, 53, -38, 1],
      [1, 2.9, 1.4, 8, -8, 13, 1, 0, 0, 0, 1.8],
      [1.28, -.6, -.4, -3, 30, -36, -.7, 0, 0, 0, 1.8],
      [1.59, 2.6, 2.1, 10, -9, 38, 1.8, 0, 0, 0, 2],
    ],
    // Ringcraft. Pull the lead foot back and present the edge from the new line.
    T: [
      [.4, 1.1, .9, 3, 27, 5, 1, 0, 0, 0, .8],
      [.86, -2.9, 1.7, -6, 34, -18, -.7, 0, 0, 0, -1],
      [1.13, -3.1, .8, -5, 50, -6, .4, 0, 0, 0, -1],
      [1.55, .2, 1.2, 4, 46, 16, 1.6, 0, 0, 0, .7],
    ],
    // Second Wind. Heave the broad blade into a balanced carry.
    V: [
      [.38, .3, 1.9, 4, 5, 28, -.5],
      [1, -.5, -.7, -7, 54, 21, .7],
      [1.35, -.6, -.4, -3, 45, 15, .4],
      [1.7, .6, 1.1, 3, 21, 6],
    ],
  },

  lancer: {
    // Impale. Feed the shaft level through the hands, then pull it straight out.
    Z: [
      [.54, -2.6, 1, -4, 8, 2, -2.8],
      [1, 3.8, .6, 6, 4, -3, 2.6, 0, 0, 0, 2],
      [1.21, 3.8, .7, 6, 3, -2, 2.3, 0, 0, 0, 2],
      [1.53, -.8, 1.1, -4, 4, 1, -2.6, 0, 0, 0, .8],
    ],
    // Phalanx Stance. Jab out from a short grip and leave the point up.
    X: [
      [.4, -.4, 1.5, 3, 24, -22, -2],
      [1, 1.6, 1.1, 4, 10, -6, .4, 0, 0, 0, 1],
      [1.37, .2, 1, 1, 12, -17, -1.6, 0, 0, 0, 1],
      [1.7, .2, .9, 2, 29, 5, -.8, 0, 0, 0, 1],
    ],
    // Set Spear. Lower the butt beside the foot and take the impact on bent knees.
    C: [
      [.41, .4, 2.1, 8, -15, -16, .2, 0, 0, 0, 1.5],
      [.78, 1.4, 2.6, 7, -12, -12, .7, 0, 0, 0, 1.8],
      [1, .7, 2.8, 4, -10, -10, .8, 0, 0, 0, 1.8],
      [1.36, -1.1, 3, 0, -11, -9, -.5, 0, 0, 0, 1.8],
    ],
    // Phalanx. Shoulder-height entry and a second drive under the first.
    B: [
      [.44, -2.1, .1, -8, 38, -11, -.9],
      [.75, -.6, -.8, -3, 23, 3, -.5, 0, 0, 0, 1],
      [1, 3.3, .2, 6, 11, 4, 2, 0, 0, 0, 1.9],
      [1.26, .6, 1.3, 2, 3, 1, -2.9, 0, 0, 0, 2],
      [1.53, 3.8, 2, 9, -4, 9, 3, 0, 0, 0, 2],
    ],
    // Spearwall. Present the shaft upright and lower the point as the line forms.
    T: [
      [.43, -.5, -.5, -2, 42, -31, .7],
      [.83, .3, .5, 1, 65, -7, 1.5, 0, 0, 0, 1.3],
      [1, .9, 1.5, 3, 56, 20, 2, 0, 0, 0, 1.6],
      [1.51, .9, 1.5, 3, 55, 22, 2, 0, 0, 0, 1.6],
    ],
    // Second Wind. Rest the spear against the shoulder and reset the grip.
    V: [
      [.44, .3, 1, 5, 11, -11, -.8],
      [1, -1.3, -.9, -3, 34, -37, -1],
      [1.52, -.4, 0, 0, 48, -14, .9],
    ],
  },

  brawler: {
    // Rend. Reach above the target with one claw and tear down as the other rises.
    Z: [
      [.53, -.6, 1.2, 2, 28, -21, .8, -12, 9, -1],
      [1, 1.9, .2, 4, 8, -7, 1, -5, 9, .8, 1],
      [1.37, 1.7, 2, 8, -28, 26, -.4, 21, -23, 1.1, 1],
    ],
    // Adrenaline Rush. Fast lead jab and a level cross off the back foot.
    X: [
      [.34, .5, .4, 1, 12, -9, .5, 22, -7, -2],
      [.71, -.9, 1.2, 3, 7, -5, -2, 14, 1, -.3],
      [1, 2.6, .6, 5, 1, 0, 1.6, 1, -7, 1.5, 1.4],
      [1.37, .3, .3, -3, 24, -12, -1.4, -7, 8, -.8, 1],
    ],
    // Feral Instinct. Duck, pounce and retreat with the claws still guarding.
    C: [
      [.51, -2.6, 3, 11, -17, 16, -1, -19, -9, -.7, -.5],
      [1, 2.3, -.9, 3, 16, -11, 1, 4, -8, .5, 1.5],
      [1.4, -2.2, 1.6, -7, 24, -16, -1, 25, -9, -1, -.5],
      [1.65, -2.4, 1.1, -3, 32, -12, -.5, 33, -6, -.5, -.8],
    ],
    // Feral Frenzy. Alternate high and low rakes as the body drives through.
    B: [
      [.35, -1.9, 2, 8, -19, 17, -.8, 33, -22, 1],
      [.68, .3, .3, 4, 26, -27, 1, -12, 18, -1, 1],
      [1, 2.2, 1.5, 7, -9, 15, 1, 10, -9, 1.4, 1.4],
      [1.3, 2.8, -.6, 5, 18, -25, 1.2, -13, 17, .4, 1.9],
      [1.59, 3.6, 2.1, 9, -20, 28, 1.7, 38, -26, 2, 2],
    ],
    // Roll with It. Slip low under a hit and rise behind a leading glove.
    T: [
      [.4, 1.1, .5, 5, 31, -12, .3, 49, -7],
      [.8, -.6, 2.5, 10, 22, -18, -1, 52, 8, -1],
      [1, -2.3, 3, 7, 25, -8, -1, 44, 3, -1, -.6],
      [1.43, -2.7, .7, -7, 54, -16, 1, 26, -15, -.6, -.8],
    ],
    // Second Wind. Release a low guard, shake out the wrists and reset.
    V: [
      [.45, .8, 1.7, 6, -16, 18, .5, -22, 16, 1],
      [.82, -.3, .4, 0, -6, -16, 0, 3, -21],
      [1.11, -.7, -.6, -6, 3, 11, 1, -6, 14, .7],
      [1.54, 0, .9, 3, 47, -19, -.4, 42, -9, -.5],
    ],
  },

  samurai: {
    // Iaijutsu. Pause at the hip, draw in one rising pass and watch the line.
    Z: [
      [.35, -.9, 1.5, 5, -10, 19, -1, 26],
      [.75, -.9, 1.7, 5, -10, 23, -1, 32],
      [1, 3.1, -.5, 1, 13, -7, 2, -13, 0, 0, 1.8],
      [1.49, 2.4, -.6, 0, 21, -18, 1.6, -14, 0, 0, 1.8],
    ],
    // Bushido. Take a measured middle guard, cut down the centre and lift again.
    X: [
      [.47, -.3, .3, 0, 43, -34, .5],
      [.76, -.5, -.6, -4, 48, -29, 1],
      [1, 1.2, .9, 5, -4, 9, .8, 0, 0, 0, .9],
      [1.55, .4, .6, 2, 29, -16, -.3, 0, 0, 0, .9],
    ],
    // Meditate. Fold into the knees, exhale through a close cut and settle.
    C: [
      [.45, 0, 2.3, 8, 7, 14, -1, 18],
      [1, .4, 2.6, 2, 2, -4, -1.5, 24],
      [1.38, .3, 2.5, 1, 4, -7, -1.7, 24],
      [1.7, 0, .5, -3, -7, 3, -.5, 14],
    ],
    // Thousand Cuts. Change cutting line at each reversal with very little backswing.
    B: [
      [.47, -1.6, 1.7, 4, 4, 36, -.8],
      [.77, 1, .3, -3, 41, -23, 1, 0, 0, 0, 1],
      [1, 2.4, 1.1, 4, -6, 16, 1.2, 0, 0, 0, 1.5],
      [1.31, 2, .1, -2, 27, -31, .7, 0, 0, 0, 1.5],
      [1.58, 3, 1.4, 4, -12, 39, 1.7, 0, 0, 0, 2],
    ],
    // Scabbard Check. Stop the draw at the waist and shove the hilt across.
    T: [
      [.36, -.8, 1.3, 3, -11, 24, -1, 27],
      [.78, 1.5, 1.5, 6, 26, 37, 2, 36, 0, 0, 1],
      [1, .4, 2.2, 2, 21, 32, .5, 33, 0, 0, 1],
      [1.42, -.6, 1.6, 3, -8, 24, -1, 32],
    ],
    // Second Wind. Bring the hands in, bow from the waist and rise slowly.
    V: [
      [.36, -.3, .3, 0, 15, -16, -1, 28],
      [.9, .4, 1.3, 11, 5, 8, -1, 33],
      [1.13, .4, 1.3, 11, 5, 8, -1, 33],
      [1.6, -.2, -.6, -2, 8, -6, 0, 21],
    ],
  },

  halberdier: {
    // Reaping Arc. Tip the haft down and swing the head past the forward leg.
    Z: [
      [.58, -2, .9, -3, -36, 31, .4],
      [1, 1.6, 1.5, 6, -7, 5, .5, 0, 0, 0, 1.5],
      [1.4, 2.3, .7, 4, -5, 18, -.2, 0, 0, 0, 1.5],
      [1.7, .2, .4, -1, 24, -8, -1],
    ],
    // Hold the Line. Check a charge with the horizontal shaft across the chest.
    X: [
      [.51, -.9, 1.5, 6, -24, 24, -1.7],
      [.78, 1, 1.8, 5, -8, 18, -.8, 0, 0, 0, 1.3],
      [1, 2.6, 1.4, 4, 6, -8, .7, 0, 0, 0, 1.6],
      [1.54, .9, 1.8, 3, 21, 11, -.2, 0, 0, 0, 1.6],
    ],
    // Stand Firm. Seat the butt, close the distance to the upright shaft and hold.
    C: [
      [.43, -.5, -.5, -3, 38, -17, .5],
      [.8, 1, 1.2, 2, 48, -42, .8, 0, 0, 0, 1.9],
      [1, 1.8, 1.9, 5, 36, -39, .7, 0, 0, 0, 2],
      [1.66, 1.8, 1.9, 5, 36, -39, .7, 0, 0, 0, 2],
    ],
    // Iron Tempest. Catch the first swing high and let the weight turn it back.
    B: [
      [.37, -2.1, 1.6, 2, -28, 17, .6],
      [.73, -1.6, -.8, -7, 7, -9, 1.3],
      [1, 3.3, -.3, 6, 13, -18, 1, 0, 0, 0, 2],
      [1.3, 2.3, 2.3, 9, -16, 21, -.4, 0, 0, 0, 2],
      [1.64, -1.7, .1, -5, 40, -21, .9, 0, 0, 0, 1.5],
    ],
    // Hook the Rank. Cast the hook past the enemy, roll and haul towards the hip.
    T: [
      [.66, -.9, .3, -4, -13, 22, -.7],
      [1, 2.8, .8, 6, 2, -9, 2.2, 0, 0, 0, 1.8],
      [1.21, 2.6, 1.5, 8, -1, 22, 1.5, 0, 0, 0, 1.8],
      [1.55, -3.1, 2, -10, 16, 35, -3, 0, 0, 0, 1.4],
    ],
    // Second Wind. Widen the grip on the haft and settle into an easy carry.
    V: [
      [.54, .8, 2.2, 6, 15, 24, -1],
      [1, -.8, -.8, -4, 41, 8, 1.2],
      [1.46, -.9, -.3, -2, 32, -15, .7],
    ],
  },

  monk: {
    // Twin Fists. Recover each fist as its partner travels along the centre line.
    Z: [
      [.52, -.8, .9, -1, 18, -5, -1, 31, -7, -1],
      [1, 1.5, .4, 2, 2, -3, 1.2, 5, 0, .8, 1],
      [1.3, 1.8, .6, 4, 17, -11, -1.5, -4, 1, 1.5, 1],
      [1.6, .5, .8, 1, 26, -7, -1, 24, -12, -1],
    ],
    // Inner Focus. Draw both hands close and press the leading palm into the line.
    X: [
      [.46, -.8, 1.7, 3, 27, -17, -2, 33, -13, -2],
      [.75, -.3, .6, -2, 21, -12, -2, 23, -9, -1],
      [1, 2.1, -.6, 1, 9, -14, 2, -11, 0, -1, 1.2],
      [1.4, 1.9, -.4, 1, 26, -21, 2, 5, -8, -1, 1.2],
    ],
    // Deflecting Palms. Brush across with the far palm, then turn the near one up.
    C: [
      [.4, .7, .4, 2, 24, -9, -1, 56, -24, 2],
      [.79, -.9, 1.6, -3, 53, -24, .5, 31, 17, -.5],
      [1, .3, 1.1, 1, 72, -34, 2.1, 22, 9, -1, .8],
      [1.45, .9, .7, 3, 46, 6, .4, 47, -17, 1, .8],
    ],
    // Hundred Fists. Short alternating pulses end in a two-palm shove.
    B: [
      [.36, -1, 1.2, -2, 11, -13, -2, 36, 0, 1.6],
      [.66, .8, .4, 3, 15, -6, 1.6, 9, -7, -1.8, .7],
      [1, 1.5, .8, 1, 1, -3, .6, 6, -3, 1.4, 1.1],
      [1.27, .9, 1.6, 1, 16, -15, -2, 13, -8, -2, 1.2],
      [1.55, 3.1, .1, 6, 38, -9, 2.5, 49, -12, 3, 2],
    ],
    // Centred Breath. Inhale as both palms rise, then release the breath slowly.
    T: [
      [.5, 0, .8, 1, 35, -22, -.5, 32, -17, -.4],
      [1, -.5, -.8, -4, 76, -35, .2, 56, -31, 1],
      [1.23, -.5, -.7, -4, 76, -35, .2, 56, -31, 1],
      [1.68, .3, 1.3, 2, 24, 9, .5, 20, 8, .5],
    ],
    // Second Wind. Relax both arms to the sides, then ease back to a boxing guard.
    V: [
      [.43, .2, 1.4, 4, -12, 12, .6, -17, 8, .8],
      [1, -.5, -.9, -5, -26, -8, 1.3, -31, -13, 1.4],
      [1.56, .4, .6, 0, 44, -14, 0, 49, -11],
    ],
  },
};
