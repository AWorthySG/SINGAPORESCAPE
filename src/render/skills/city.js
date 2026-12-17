// Offsets relative to the equipped tool. Time 1 is the hit, shutter, pour
// or held pose. The first and last keys at rest are supplied by the sampler.
// [time, shift, dip, lean, arm, wrist, reach, offArm, offWrist, offReach, step]
export const moves = {
  social_influencer: {
    // Ring Light Flash. Tilt the phone towards the face, then square it up.
    Z: [
      [.43, -.5, .5, 4, 22, -19, -1, 13],
      [.84, 0, 0, -3, 7, -5, 1, 30],
      [1, .8, -.6, -4, 0, 0, 2, 35],
      [1.48, -.6, 0, 3, 14, -15, -1, 12],
    ],
    // Going Viral. Take a panoramic shot with a travelling lead foot.
    X: [
      [.42, -2, 1, -6, -14, -29, -1, 20, 0, 0, -.6],
      [.71, -1, .4, -3, 18, -16, 1, 6],
      [1, 1.8, -.5, 4, 4, 0, 2, -17, 0, 0, 1.5],
      [1.4, 2.6, .5, 7, -19, 32, 2, -35, 0, 1, 1.8],
    ],
    // Sponsored Content. Present the product in the open hand, then cradle it.
    C: [
      [.34, -.4, .8, 3, 16, -9, -1, 22],
      [.74, .4, .3, -5, 32, -24, 0, 48, -16, 1],
      [1, .7, 0, -6, 38, -26, .5, 60, -25, 3],
      [1.57, -.5, .6, 1, 20, -14, -1, 43, -8, -1],
    ],
    // Like, Comment, Subscribe. Count three beats with the free hand.
    B: [
      [.37, -1, .8, -5, 29, -21, -1, 40],
      [.66, -.5, .2, 1, 12, 5, 1, -4],
      [1, 1, -.7, -2, 2, 1, 2, 57, -8, 2, .7],
      [1.25, 1, 1, 2, -8, 12, 1, 9, 0, -1, .7],
      [1.54, 2, -.5, 5, 17, -6, 3, 56, -16, 3, 1.4],
    ],
    // Close-Up. Lean into the lens with the stick pulled short.
    T: [
      [.49, -.7, 1.3, -2, 20, -17, -2, -12],
      [1, 3.4, 1.6, 10, 7, -14, -3, -30, 0, 1, 1.7],
      [1.31, 3, 1, 8, 16, -20, -3, -23, 0, 1, 1.6],
    ],
    // Second Wind. Drop the phone, breathe in, check the framing again.
    V: [[.41, .3, .9, 4, -13, 12, -1], [1, -.6, -.8, -5, -22, 21, 1, -21], [1.55, .4, .2, 3, 42, -21, -1, 19]],
  },

  financial_advisor: {
    // Dollar-Cost Averaging. A short, level tap on the keypad.
    Z: [
      [.38, .4, .5, 3, 11, -10, -.5, 25],
      [.73, .7, .7, 6, 4, 4, -.5, 5],
      [1, .8, 1, 6, -6, 6, 0, 33],
      [1.36, .3, 0, 1, 5, -9, 0, 15],
    ],
    // Compound Interest. Work up the rows, lift the display towards the client.
    X: [
      [.3, -1, 1.3, 6, -12, 12, -2, 13],
      [.62, -.5, .7, 3, 0, -6, -1, 31],
      [1, 1.3, -.4, -2, 15, -12, 2, 45],
      [1.36, 1.9, -1, -5, 32, 20, 2, 13, 0, 0, .6],
    ],
    // Diversify. Split the hands wide and sit into the guard.
    C: [
      [.47, .1, 0, -3, 22, -22, -1, 45],
      [1, -.7, 2.6, 6, 41, 21, 2, -37, 9, 2, 1.7],
      [1.52, -.4, 2.2, 4, 34, 12, 1, -34, 6, 1, 1.5],
    ],
    // Past Performance. Trace a falling graph, then show the total at arm's length.
    B: [
      [.34, .2, -.5, -4, 35, -8, 1, 40],
      [.65, -2, 2, 7, -18, 24, -2, 12, 0, 0, -.4],
      [1, 2.6, 0, 9, 3, 10, 3, -18, 0, 1, 1.8],
      [1.42, 2, .6, 4, 20, 26, 2, -14, 0, 0, 1.8],
    ],
    // Emergency Fund. Scoop the proceeds back into a breast pocket.
    T: [
      [.44, 1, 1, 5, 17, 7, 2, 52, 0, 2],
      [.78, -.5, 1.3, 1, 0, -6, -1, 39, -11, -2],
      [1, -1.5, .8, -7, -15, -26, -2, 51, -20, -3],
      [1.54, -1, 0, -2, -9, -18, 0, 33, -11, -2],
    ],
    // Second Wind. Pocket the calculator for a breath and lift it to read again.
    V: [[.55, -.6, .8, 6, -32, 21, -2, 9], [1, -.7, -.7, -4, -21, 16, -1, -19], [1.48, .2, .4, 5, 22, -16, -1, 26]],
  },

  property_agent: {
    // Rare Unit, Won’t Last. Plant the post and steady the upright.
    Z: [
      [.52, -.8, -.7, -4, 31, -10, 1],
      [1, 1.3, 2.6, 7, -23, -42, 0, 22, 0, 0, .8],
      [1.24, 1.3, 2.1, 4, -17, -35, 0, 29, 0, 0, .8],
      [1.61, .9, .5, 3, 12, -9, 1, 16],
    ],
    // Many Interested Parties. Fan the sign from the back shoulder across the crowd.
    X: [
      [.4, -1.6, .7, -6, 14, -28, -1, 28],
      [.72, -2, 1.2, -8, 8, -23, -1, 31],
      [1, 1.9, .6, 4, 2, -8, 2, -12, 0, 1, 1.4],
      [1.31, 2.8, 1, 7, -21, 18, 1, -26, 0, 2, 1.7],
    ],
    // Viewing by Appointment. Check the time then brace the sign like a door.
    C: [
      [.37, -.6, .5, 7, -12, 7, -1, 42, -24, -2],
      [.73, -1.6, .9, -4, 20, -10, 0, 13],
      [1, .4, 1.8, 5, 32, -27, 2, 33, 5, 1, 1.3],
      [1.46, .2, 2, 6, 30, -23, 2, 39, 0, 1, 1.3],
    ],
    // Close the Deal. Bring the board down with both hands and compress on landing.
    B: [
      [.36, -1, 1.6, 5, -14, 4, -1, 28],
      [.67, -2.4, -1, -9, 51, -39, 2, 48, -15, 1],
      [1, 2.9, 2.8, 10, -28, 7, 2, 28, 0, 1, 2],
      [1.2, 3, 3, 11, -36, 16, 1, 22, 0, 1, 2],
      [1.58, 1, 1, 3, -2, -13, -1, 15, 0, 0, 1],
    ],
    // Exclusive Listing. Lead with the narrow edge and retract along its axis.
    T: [
      [.56, -2.1, .8, -3, 8, 27, -3, 18],
      [1, 3.4, .7, 6, -7, 12, 3, -25, 0, 1, 1.9],
      [1.29, .3, 1, 1, 2, 17, -3, 4, 0, 0, 1.3],
    ],
    // Second Wind. Rest both hands on the post, roll the shoulders upright.
    V: [[.36, .5, .9, 4, 21, -6, 0, 36], [.72, 1.1, 1.6, 8, 14, -4, 1, 44], [1.14, -.4, -.9, -5, 19, -2, 0, 31], [1.6, -.2, 0, -1, 8, -3, 0, 12]],
  },

  middle_manager: {
    // Low-Hanging Fruit. Single downward tick with the laser.
    Z: [
      [.5, .3, 0, 2, 16, -11, -1, -9],
      [1, 1.4, 1.5, 8, -12, 15, 1, -17],
      [1.32, .5, .7, 5, -18, 24, 1, -5],
    ],
    // Synergy. Draw the two hands together as if adding a pair of arrows.
    X: [
      [.44, -.4, -.4, -5, 23, -24, 2, -38, 9, 2],
      [.76, .2, .5, 1, 5, -6, 0, 12],
      [1, 1, 1.6, 4, -9, 4, -1, 56, -13, 2],
      [1.4, -.6, .8, -2, 12, -14, -2, 38],
    ],
    // Out of Office. Wave goodbye while the pointer drops and the back foot takes weight.
    C: [
      [.36, -.7, 1, 4, -6, 6, 0, 23],
      [.69, -1.4, .2, -5, -18, 11, 0, 60, -18, 2, -.3],
      [1, -2.7, 0, -9, -23, 16, -1, 28, 18, 1, -.8],
      [1.35, -2.8, -.2, -6, -27, 20, 0, 54, -13, 2, -.7],
    ],
    // Reply All. Wind the pointer up in a circle, then sweep down the whole list.
    B: [
      [.28, .1, .7, 3, -16, 24, -2, 23],
      [.61, -1.8, -.8, -9, 44, -44, 1, 28],
      [1, 1.8, 0, 4, 12, -4, 3, -28, 0, 0, 1.4],
      [1.31, 2.6, 2.2, 9, -26, 38, 2, -43, 0, 1, 1.6],
      [1.65, 1, .8, 3, -9, 8, 0, -17],
    ],
    // Forward the Agenda. A quick two-part flick beside the pointing hand.
    T: [
      [.39, -.9, .3, -2, -8, -18, -2, 34],
      [.75, .7, .6, 2, 11, -8, 1, -12],
      [1, 1.4, .4, 3, 0, 5, 2, 33, 8, 1, .8],
      [1.37, 1.8, -.3, 6, 24, -17, 2, 52, 12, 2, 1],
    ],
    // Second Wind. Lower the pointer and straighten the collar with the spare hand.
    V: [[.39, -.5, 1.2, 5, -18, 23, 0, 28], [1, 0, -.8, -5, -11, 12, 0, 55, -8, -1], [1.49, .3, .4, 1, 3, -6, -1, 19]],
  },

  startup_founder: {
    // Disrupt. Jab the trackpad as the screen pops upright.
    Z: [
      [.38, -.3, .7, 5, 9, -8, -1, 23],
      [.68, .8, 1, 8, -7, 13, -1, 47],
      [1, 1.3, .5, 3, 7, 3, 1, 26],
      [1.28, .3, 0, -4, 16, -11, 0, 11],
    ],
    // Hockey-Stick Growth. Show a long flat section and a sudden vertical rise.
    X: [
      [.32, -1.4, 1.4, 5, -13, 11, -2, 17],
      [.73, .6, 1.6, 5, -14, 10, 1, 19],
      [1, 1.5, -.3, -1, 9, -5, 2, 33],
      [1.32, 2, -1, -7, 41, -18, 2, 56, 0, 1, 1.1],
    ],
    // Pivot. Keep the laptop tucked in during the weight transfer.
    C: [
      [.45, 1.4, .8, 6, 7, -10, -1, 23, 0, 0, 1],
      [.87, -2.7, 2.4, -5, -9, -23, -3, 52, 0, -2, -.8],
      [1.13, -3.4, 1.6, -10, 12, -8, -3, 44, 0, -1, -.9],
      [1.58, -.8, .2, -2, 15, 15, 1, 9],
    ],
    // Launch Window. Countdown finger poised, then hit Enter.
    T: [
      [.48, -.7, .4, 2, 8, -6, 0, 53, -20, 1],
      [.76, -.6, 0, -1, 14, -11, 0, 58, -20, 2],
      [1, .7, 1.4, 7, -4, 4, 1, 22, 0, -2],
      [1.28, .1, .5, 4, 7, -6, 0, 45],
    ],
    // Series A. Offer the whole deck in a tall, two-handed presentation.
    B: [
      [.4, -1.3, 2.2, 9, -16, 12, -2, 35],
      [.72, -1.2, .8, 0, 17, -14, -1, 46],
      [1, 2.2, -1, -6, 24, 9, 3, 59, -11, 3, 1.6],
      [1.5, 2.4, -.8, -4, 31, 18, 2, 55, -8, 2, 1.6],
    ],
    // Second Wind. Turn the screen down and straighten the shoulders.
    V: [[.4, .4, 1.4, 9, -6, 14, -1, 20], [1, -1.3, -.9, -6, 17, 26, -1, 10], [1.56, -.4, .2, -1, 9, 8]],
  },

  personal_trainer: {
    // One More Rep. Hinge at the hips and let the bell float at the top.
    Z: [
      [.55, -1.6, 2, 10, -16, 9, -1, 12],
      [1, .9, -.8, -5, 13, 16, 1, 20],
      [1.34, 1, -.7, -6, 23, 19, 0, 17],
      [1.68, -.6, .9, 5, -9, 6],
    ],
    // Feel the Burn. Pull into a tight rack then drive up through the knees.
    X: [
      [.35, -.7, 1, 4, 11, 4, -2, 23],
      [.7, -1.7, 2.6, 6, 26, 12, -3, 41],
      [1, .8, -1, -6, 34, 28, 1, 37, 0, 1, 1],
      [1.23, 1, -.9, -7, 38, 24, 1, 39, 0, 1, 1],
      [1.58, -.5, 1.7, 4, 10, 11, -2, 14],
    ],
    // Protein Shake. Park the weight low and raise the free hand to drink.
    C: [
      [.48, -.6, 1, 4, -17, 8, 0, 31],
      [1, -.9, 0, -9, -22, 16, -1, 60, -31, 2],
      [1.4, -.7, -.5, -7, -17, 10, 0, 57, -25, 2],
    ],
    // Brace the Bar. Catch the bell high against the chest and absorb the load.
    T: [
      [.44, .3, -.5, -4, 33, 21, 1, 33],
      [1, -.7, 3, 9, 23, 19, -2, 48, -4, 0, 1.9],
      [1.55, -.3, 2.5, 6, 21, 14, -2, 43, 0, 0, 1.7],
    ],
    // Never Skip Leg Day. Squat, kick the front foot out, catch the landing.
    B: [
      [.39, -1.8, 3, 10, 6, -3, -1, 27, 0, 0, -.7],
      [.72, -2.5, 1.7, -4, 13, 13, -2, 39, 0, 0, -1],
      [1, 2.6, -.8, -11, -16, 27, -2, -10, 0, 0, 2],
      [1.3, 2.2, 2.8, 8, -20, 19, 1, 18, 0, 0, 1.8],
      [1.6, .4, 1, 3, 10, 4, -1, 17, 0, 0, .8],
    ],
    // Second Wind. A deep knee bend with a hanging weight, then rise.
    V: [[.61, -1.2, 2.8, 8, -16, 8, 1, 13], [1.1, -.8, -.9, -6, -4, 1, 1, -15], [1.6, 0, .5, 1, 6, 4]],
  },

  kopitiam_barista: {
    // Kopi Pull. Separate the high pouring arm and low catching hand.
    Z: [
      [.41, -.8, .6, 4, 7, -14, -1, 29],
      [.8, -.6, -.5, -5, 25, -23, 1, 5],
      [1, .4, -.7, -3, 12, 9, 2, -19, 5, 1],
      [1.49, .6, .3, 2, -6, 19, 0, 35],
    ],
    // Whole Table Order. Low serving sweep, free hand passing cups down the table.
    X: [
      [.46, -1.8, 1.2, 5, -17, 11, -1, 39],
      [1, 1.8, 1.6, 8, -11, 7, 2, 5, 0, 0, 1.3],
      [1.41, 2.7, 1.1, 6, -14, 23, 2, 53, 0, 2, 1.6],
    ],
    // Half-Boiled Break. Crack two eggs with short alternating taps.
    C: [
      [.43, .3, .6, 5, 17, -8, -2, 44],
      [.72, .9, 1.5, 7, -4, 13, -1, 17],
      [1, .4, .4, 3, 15, 4, -2, 56],
      [1.3, .7, 1.2, 6, -9, 9, 0, 19],
    ],
    // Steady Pour. Brace elbow against ribs and keep the rim tipped.
    T: [
      [.58, -.3, 1.4, 3, 12, -7, -2, 20],
      [1, .8, 1.6, 4, 10, 29, -1, 43, 0, 1, .6],
      [1.56, .8, 1.6, 4, 13, 31, -1, 40, 0, 1, .6],
    ],
    // Morning Rush. Lift from below the counter and pour on a running step.
    B: [
      [.34, -.8, 2.2, 9, -20, 11, 1, 18],
      [.65, -1.6, -.7, -9, 36, -27, 2, -14],
      [1, 2.7, .1, 7, 1, 6, 3, -29, 0, 1, 2],
      [1.29, 3, 1.1, 10, -28, 25, 1, 31, 0, 1, 2],
      [1.62, .7, .4, 3, 17, -16, -1, 36],
    ],
    // Second Wind. Drain the sock upright before lowering the wrist.
    V: [[.41, .5, 1.3, 5, 7, 3, 0, 36], [1, -.6, -.7, -4, 41, -16, 1, 8], [1.49, -.2, 0, 1, 25, -9, 0, 13]],
  },

  mrt_controller: {
    // Platform Signal. Crisp point and call, paddle raised vertically.
    Z: [
      [.46, -.6, 0, -4, 26, -12, 1, 44],
      [1, .7, -.4, 1, 8, -14, 1, 60, 0, 2, .5],
      [1.37, .5, 0, 2, 19, -17, 0, 22],
    ],
    // Stand Clear. Plant a foot and push an open palm out.
    X: [
      [.54, -1.5, .8, -2, 19, -22, -1, 24],
      [1, 2.1, 1.6, 7, -8, 0, 2, 58, 13, 3, 1.9],
      [1.41, 1.6, 1.5, 4, -17, 27, 1, 46, 9, 2, 1.6],
    ],
    // Mind the Gap. Look down and indicate the platform edge.
    C: [
      [.41, .4, .7, 5, 14, -7, -1, 12],
      [1, 1.3, 2.2, 11, -23, 37, 2, -21, 0, 0, 1],
      [1.37, 1.6, 1.8, 8, -18, 28, 2, -14, 0, 0, .9],
    ],
    // Platform Screen. Stand behind the upright paddle with a raised stop hand.
    T: [
      [.35, -.3, .3, 2, 29, -15, -1, 11],
      [.75, .4, 1.2, 3, 67, -8, 0, 48],
      [1, .9, 2.4, 5, 73, -4, 1, 59, -13, 2, 1.6],
      [1.54, .5, 2, 3, 66, -8, 1, 54, -8, 2, 1.5],
    ],
    // Last Train. Wind up a high all-clear and bring it through in two beats.
    B: [
      [.37, -1, 1.5, 5, -16, 15, -1, 31],
      [.68, -1.6, -.8, -8, 52, -37, 2, 14],
      [1, 1.4, .5, 5, 3, 7, 3, -24, 0, 0, 1.5],
      [1.33, 2.2, 1.3, 8, -27, 39, 1, -35, 0, 1, 1.8],
      [1.62, 1, -.5, -2, 28, -16, 1, 24],
    ],
    // Second Wind. Lower the signal, breathe and check along the platform.
    V: [[.46, 0, .8, 5, -20, 18, 0, 9], [1, -1, -.8, -5, -14, 12, 0, 54], [1.5, .7, 0, 4, 12, -9, 1, 25]],
  },

  queue_marshal: {
    // Barrier Tap. Tap the tip down and let it spring back up.
    Z: [[.62, -.4, 0, -2, 17, -12], [1, 1, 1, 5, -16, 34, 1], [1.3, 0, 0, 1, 9, -9]],
    // Back of the Queue. Walk the post forwards with the free arm pointing back.
    X: [
      [.53, -2.2, 1.4, -5, 0, -17, -2, 34],
      [1, 2.6, 1, 7, -8, 23, 3, -43, 8, 2, 2],
      [1.42, 2, .8, 4, -12, 31, 2, -39, 4, 2, 1.9],
    ],
    // Hold the Line. Raise the barrier level, then sit against the pressure.
    C: [
      [.46, .7, .8, 1, 28, 24, 1, 37],
      [1, -.9, 2.8, 6, 20, 53, 2, 60, 0, 1, 1.8],
      [1.56, -.6, 2.4, 5, 20, 51, 2, 56, 0, 1, 1.8],
    ],
    // Single File. Guide the line with the leading edge.
    T: [[.4, .2, .6, 4, -12, 7, -2, 35], [1, 1.3, .3, 2, 11, 51, 2, 10], [1.48, .5, 1, 4, -14, 19, 1, 52]],
    // One Straight Line. Double sweep, taking a small extra step on the return.
    B: [
      [.54, -2, 1.7, -7, 17, -18, -1, 18],
      [1, 2, 1.1, 7, -11, 27, 2, -18, 0, 0, 1.2],
      [1.22, .1, .1, -3, 17, -22, -1, 19, 0, 0, 1.2],
      [1.52, 2.8, 1.8, 9, -18, 25, 3, -31, 0, 1, 2],
    ],
    // Second Wind. Lean on the post, then stand tall.
    V: [[.4, 1.5, 2.1, 7, -14, 9, 1], [1, .5, -.8, -2, -9, 3, 1, 14], [1.48, -.2, 0, -1, 6, -7]],
  },

  durian_seller: {
    // Check Ripeness. Hold the crate steady for a short knuckle rap.
    Z: [[.43, .6, .8, 5, 4, -6, -1, 45], [.7, .6, .9, 5, 6, -3, -1, 15], [1, .5, 1.4, 6, -6, 9, -1, 52], [1.34, 0, .4, 0, 3, 7]],
    // Thorny Bargain. Twist apart the husk with a short wrench outwards.
    X: [[.59, -1, 1.8, 7, 3, 11, -2, 41], [1, 1.2, .3, -1, 10, -19, 2, -25], [1.35, 1.5, -.6, -7, 13, -34, 3, -38]],
    // Shell Guard. Roll the shell outward above the bent leading knee.
    C: [
      [.38, .3, .5, 4, 8, 4, -2, 32],
      [.76, -.8, 1.9, -3, 29, 21, -1, 49],
      [1, -.6, 2.9, 5, 23, 28, 2, 57, 0, 2, 1.2],
      [1.58, -.7, 2.4, 4, 19, 24, 1, 51, 0, 1, 1.2],
    ],
    // Ripe and Ready. Hoist one corner to inspect the contents.
    T: [[.51, -.2, 1, 7, -7, 17, -1, 16], [1, -.8, -.3, -4, 19, -22, -1, 39], [1.46, .7, .5, 5, 7, 4, 1, 27]],
    // Closing-Time Crate. Scoop from the floor, heave and drop the elbows.
    B: [
      [.43, -1.7, 2.9, 11, -36, 18, 1, 36],
      [.73, -1.2, 2, 6, -9, -8, -1, 40],
      [1, 2.8, -.8, -3, 14, 12, 3, 54, 0, 2, 2],
      [1.24, 3, 0, 5, 9, 33, 2, 32, 0, 2, 2],
      [1.65, 1, 1.5, 8, -23, 13, 0, 0, 0, 0, .9],
    ],
    // Second Wind. Set the crate on the hip, then shift the grip under its base.
    V: [[.48, -.7, 1.5, 6, -22, 8, -1, 20], [1, -1.4, -.7, -6, -17, -6, -2, 42], [1.46, 0, .5, 3, 9, 4, 1, 48]],
  },

  wedding_emcee: {
    // Mic Check. Cup the head and give it two short taps.
    Z: [[.32, .4, .5, 3, -4, -6, -2, 39], [.65, .2, 0, 0, 4, -11, -1, 12], [1, .7, .6, 3, -6, 5, -2, 47], [1.32, .2, 0, 0, 4, -8, -1, 18]],
    // Raise Your Glass. The mic stays close while the other hand rises in a toast.
    X: [[.48, -.6, 1.1, 5, -14, 12, -1, 7], [1, .8, -1, -6, 1, -3, -2, 60, -16, 3, 1], [1.56, 1.3, -.7, -4, 8, -10, -2, 56, -12, 2, 1]],
    // Fill the Silence. Small courteous bow into a quiet aside.
    C: [[.47, -.2, .6, 2, 8, -11, -2, 47], [1, 1.1, 1.6, 10, -8, -3, -3, 40, -4, -2], [1.42, .3, .5, 4, 13, -18, -2, 26]],
    // Call and Response. Invite the next table to take the microphone, then listen.
    T: [[.59, -.7, .4, -4, 9, -17, -2, 13], [1, 2.2, .6, 8, -14, 22, 3, -24, 0, 0, 1.2], [1.39, 1.5, .6, 4, -18, 31, 3, 56, -8, 1, 1.2]],
    // Three Yam Sengs. Conduct the room with three growing accents.
    B: [
      [.35, -.4, .7, 3, -9, 2, -1, 21],
      [.66, -1, -.6, -8, 6, -16, -2, 44],
      [1, .5, .8, 4, -7, 7, 1, -12],
      [1.3, 1.6, -1, -10, 22, -24, 1, 60, -13, 3, 1.5],
      [1.58, 2, 1, 7, -18, 27, 3, -23, 0, 2, 1.6],
    ],
    // Second Wind. Lower the mic to inhale and count the next entrance.
    V: [[.44, .4, .7, 4, -13, 12, 0, 17], [1, -.7, -1, -8, -21, 20, 1, -22], [1.53, .2, .3, 2, 31, -22, -1, 28]],
  },

  carpark_attendant: {
    // Punch Coupon. Small pinching motion over the perforation.
    Z: [[.51, .2, .6, 5, 12, -7, -1, 36], [1, .6, 1.4, 8, -2, 11, -2, 20], [1.29, .1, .5, 3, 6, -3, -1, 46]],
    // Overtime Charge. Tear across the spine and present the slip.
    X: [[.47, -.9, 1, 4, 14, -16, -2, 52], [1, 1.2, 0, -4, -13, 15, 1, -11], [1.32, 2.1, .5, 6, 24, 19, 2, -29, 0, 1, 1.3]],
    // Grace Period. Check the wrist and hold up a hand to wait.
    C: [[.4, .2, .6, 6, 9, -13, -1, 38, -21, -1], [1, -1.4, .2, -5, -12, 14, 0, 58, 10, 2, -.4], [1.53, -1.2, 0, -2, -8, 11, 0, 56, 7, 2, -.4]],
    // Wheel Clamp. Squat and snap the two halves closed near the ground.
    T: [[.5, -.6, 1.7, 6, 31, -29, 0, -21], [1, 1.8, 3, 11, 7, 9, 2, 47, 0, 1, 1.7], [1.28, 2, 2.9, 9, 5, 15, 2, 55, 0, 1, 1.7]],
    // Full Enforcement. Long stamp into the palm, recoil, then post to the windscreen.
    B: [
      [.47, -1.4, -.4, -5, 41, -23, 1, 23],
      [.78, -.7, .4, 4, 19, -6, 0, 46],
      [1, 1.4, 2.3, 9, -10, 24, 1, 45],
      [1.23, 0, 1, 3, 10, -15, -2, 32],
      [1.53, 2.3, -.3, 6, 35, 15, 3, -22, 0, 1, 1.5],
    ],
    // Second Wind. Rest the book against the hip, shade the eyes, then resume patrol.
    V: [[.39, -.2, .5, 4, -7, 12, -1, 27], [1, -.6, -.9, -5, -22, 22, -1, 60, -17, 3], [1.58, .6, .2, 5, -11, 4, 0, 32]],
  },

  karung_guni: {
    // Sack Swing. Drive the handle first and let the loose load catch up.
    Z: [[.53, -1.3, 1, 6, -15, 21], [1, 1.7, .3, 4, 8, 22, 1], [1.36, 1, .8, -2, 12, -27, 1]],
    // Weigh the Bundle. Bounce the sack on a bent elbow to judge the load.
    X: [[.41, .1, 1.6, 7, -9, 6, 1], [.76, -.9, 0, -5, 27, 16, -2], [1, -.4, 1, 4, -4, 22, 0], [1.39, -.8, -.7, -6, 24, 9, -1]],
    // Claim Scrap. Catch the blow low and draw the loose part into the sack.
    C: [[.44, -.5, .9, 3, 9, 6, -2, 19], [1, 1.5, 2.8, 10, 19, -22, 0, 57, 0, 3, 1.4], [1.47, -1.2, 1.4, 2, 26, 5, -2, 42, 0, -2]],
    // Spare Parts. Pull a part free, then turn it into place.
    T: [[.37, .5, 1.4, 7, 9, -12, -1, 48], [.69, -.7, 0, -5, -12, 13, 1, -19], [1, .2, .6, 4, -19, 8, 0, 43, -31, -1], [1.4, .1, .5, 3, -13, 4, 0, 48, 22, -1]],
    // Whole Block Pickup. Three linked pendulum passes, a longer last swing.
    B: [
      [.37, -1.8, 2, 6, -16, 26, 1, 34],
      [.65, 1, 0, -4, 24, -16, 0, -26],
      [1, 2.2, .4, 7, -5, 12, 2, -36, 0, 1, 1.1],
      [1.27, -1.2, 1.6, -3, -21, 33, 0, 41, 0, 0, .9],
      [1.58, 3, -.5, 8, 37, -39, 3, -42, 0, 1, 2],
    ],
    // Second Wind. Change the shoulder carrying the strap.
    V: [[.41, -.9, 1.7, 6, -7, 10, 1, 21], [1, -.4, -.8, -7, 39, -16, -2, 48], [1.53, .8, .4, 3, 18, 9, -1, 34]],
  },

  event_photographer: {
    // Test Flash. Raise the camera, squeeze, check the screen.
    Z: [[.47, .1, .3, 2, 6, -4, -.5], [1, .5, .6, 3, 0, 0, -1], [1.51, 0, 1, 8, -21, -15, -1]],
    // Hold That Pose. Drop onto one knee and keep the lens still.
    X: [[.42, -.8, 1.5, 4, -9, 9], [.75, .9, 3, 5, -4, 4, 0, 13, 0, 0, 1.7], [1, 1, 3, 5, 0, 0, 0, 9, 0, 0, 1.7], [1.52, 1, 2.9, 5, -3, 1, 0, 8, 0, 0, 1.7]],
    // Swap Batteries. Expose the base plate, push the cell home, raise the camera.
    C: [[.32, .2, 1, 7, -23, 29, -1, 15], [.62, .3, 1.4, 9, -36, 42, -2, 47], [1, -.7, .4, 1, -13, 11, -2, 51], [1.36, .1, 0, -3, 5, -12, 0, 32]],
    // Wide Angle. Retreat a full step, checking for space before taking the shot.
    T: [[.45, .4, 1, 5, -19, -8, 1, -27], [1, -3.3, .5, -6, 0, 0, 0, 31, 0, 0, -1], [1.46, -2.9, .6, -4, -4, 3, 0, 18, 0, 0, -.8]],
    // Burst Mode. Brace the camera and pan with the subject during the exposures.
    B: [
      [.47, -1.7, 1.2, 2, -8, -12, -1, 41, 0, 0, 1.2],
      [.79, -.9, 1.6, 4, 1, -5, 0, 48, 0, 0, 1.6],
      [1, 0, 1.6, 4, 0, 0, 0, 51, 0, 0, 1.6],
      [1.24, 1, 1.6, 5, 1, 3, 0, 52, 0, 0, 1.6],
      [1.54, 2.3, 1.6, 6, 12, 8, 1, 50, 0, 0, 1.6],
    ],
    // Second Wind. Let the camera hang from its strap and loosen the shooting hand.
    V: [[.45, .7, 1, 6, -13, 8, 1, 9], [1, -.3, -.8, -5, -23, 18, 1, -24], [1.56, -.2, .3, 1, 4, -6, -1, 21]],
  },

  bubble_tea_barista: {
    // Double Shake. Work the cup up and down twice against the closed lid.
    Z: [[.28, 0, .1, -4, 14, -8], [.54, .5, 1, 4, -12, 14], [.79, 0, 0, -3, 15, -12], [1, .5, 1, 5, -6, 4], [1.36, .3, .6, 2, 8, -7]],
    // Extra Pearls. Scoop from the tub and tip the spoon over the waiting cup.
    X: [[.47, .6, 2, 9, -31, 14, 1], [.76, -.6, .6, -4, 16, -18, -1], [1, 1.5, .1, 3, 10, 14, 1, 28], [1.43, 1.8, .8, 6, 3, 36, 1, 39]],
    // Less Ice. Draw the shaker in close for a careful taste.
    C: [[.43, -.2, .6, 4, 4, -5, -1, 26], [1, -.8, -.4, -7, 29, -26, -3, 36], [1.41, -.6, -.5, -6, 33, -33, -2, 29]],
    // Ice Shake. Rock diagonally across the shoulder to break up the ice.
    T: [[.37, -1.5, .4, -6, 23, -26, -1], [.64, .9, 1.3, 4, -17, 19, 1], [1, -.7, .1, -4, 9, -8, 0], [1.33, 1.8, 1, 7, -15, 26, 2]],
    // Lunch Queue. Seal and push the first cup away, then slide a second across.
    B: [[.42, -.4, 1, 5, -16, 6, -2, 52], [.7, -.2, 2.4, 10, -18, 4, -1, 33], [1, 2.4, .6, 6, -5, 2, 3, -16, 0, 0, 1.6], [1.25, -.6, 1, 3, 11, -16, -2, 37], [1.57, 2.8, .7, 9, -17, 21, 3, 55, 0, 2, 2]],
    // Second Wind. Reseat the lid with a tiny turn before the next order.
    V: [[.46, .2, 1, 6, 16, 18, -1, 45], [1, -.5, -.6, -3, 21, -22, -1, 50], [1.52, 0, 0, 2, 13, 0, 0, 20]],
  },

  karaoke_host: {
    // Song Select. Read the screen and press once towards the receiver.
    Z: [[.49, .4, .8, 7, 17, -14, -2], [1, .7, 0, 2, -3, 4, 1, -5], [1.31, .1, .5, 4, 2, -9, -2]],
    // Key Change. A low starting note slides upwards into the new key.
    X: [[.5, -.6, 2.3, 7, -24, 28, 0, -17], [1, .6, 0, -1, 2, 0, 1, 28], [1.4, 1, -.9, -8, 44, -41, 1, 58, -12, 2]],
    // Mute Button. Sharp push followed by a finger to the lips.
    C: [[.48, -.6, .4, -2, 8, -13, -2, -13], [1, 1.6, 1, 4, -2, 6, 3, 24], [1.34, -.7, .3, -4, -23, 28, -1, 59, -22, 2]],
    // Soundproof Booth. Cup both ears and sink into the downbeat.
    T: [[.45, 0, .1, -2, 42, -18, -1, 31], [1, -.9, 2.6, 5, 89, -33, -1, 60, -11, 2], [1.51, -.5, 1.9, 3, 84, -28, -1, 56, -14, 2]],
    // Last Song Already. Rock back for the held note and point into the crowd.
    B: [[.31, .6, 1.4, 6, -9, 11, -2, 24], [.73, -2.6, -.8, -11, 35, -37, 0, 51], [1, -.8, -.6, -5, 6, -7, 2, 60], [1.33, 3.2, 1.4, 9, -12, 18, 3, -38, 0, 2, 2], [1.63, 2, .5, 6, 7, -11, 2, -17, 0, 1, 1.7]],
    // Second Wind. Mark time on the thigh then lift the free hand to count in.
    V: [[.46, -.5, 1.5, 5, -19, 13, 0, 8], [1, .6, -.8, -7, 5, -8, -1, 43], [1.45, 0, .4, 2, -9, 4, 0, 15]],
  },
};
