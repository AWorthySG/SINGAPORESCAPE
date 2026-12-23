// Street and service skills. Each row travels from the equipped tool's
// normal carry, through its contact at phase 1, to the next ready position.
// Keys: phase, shift, dip, lean, near arm, wrist, extension, far arm,
// far wrist, far extension, stride. Angles are degrees, distances are pixels.
export const moves = {
  hawker: {
    // Spatula Tap. Keep the wok near the hip and knock the rim, then rebound.
    Z: [[.43,-.4,.4,1,15,-18,-1,28], [1,1,.8,5,-9,14,1,51], [1.26,.5,0,2,13,-8,0,25]],
    // Wok Sweep. Scoop low, carry the load across, turn the lip up to catch.
    X: [[.45,-2,2,-6,-22,18,-1,36], [.85,.5,2.5,5,-15,20,2,12], [1.1,3,1,9,7,-8,3,-24,0,0,2], [1.48,1,-.5,0,33,-26,0,6]],
    // Wok Lid. Raise the rim to shield the chest and press down with the far hand.
    C: [[.38,-1,1,-4,39,-32,-1,20], [.82,-.5,2,3,45,-39,-1,52], [1.18,-1.5,2.7,5,31,-28,-2,58], [1.6,-.7,1,2,24,-12,-1,28]],
    // Dinner Rush. Three short serving strokes, the last tossed to the back row.
    B: [[.32,-1,1,-5,-18,22,-1,25], [.65,1,0,4,16,-10,2,-18], [1,1.8,1.4,8,-8,12,1,40], [1.26,3,-.8,4,29,-34,3,-27,0,0,2], [1.58,.4,1.8,0,10,5,-2,27]],
    // Wok Hei. Rock back, drive sharply up and under, settle beneath the toss.
    T: [[.33,.8,1,4,-13,16,1,15], [.68,-2.2,2.4,-4,-7,8,-2,28], [1,-.5,-.7,-8,32,-25,2,47], [1.43,1.4,1,6,8,4,1,36]],
    // Second Wind. Lower the wok, wipe the brow and take a deep breath.
    V: [[.37,.6,1.5,5,-11,7,1,32], [.82,-.5,.1,-3,-16,11,0,60,0,2], [1.17,-.9,-1,-6,-5,2,0,43], [1.6,.4,.4,1,17,-9,0,15]],
  },
  fisher: {
    // Flick Cast. Load the rod with a small wrist hinge. Follow the line out.
    Z: [[.53,-1,0,-4,12,-19,-1,12], [1,1.4,0,4,0,0,0,-12], [1.4,1.6,.5,6,-10,12,1,-18]],
    // Reel In. Reach towards the hook, then pull the rod butt back to the ribs.
    X: [[.35,1.6,1.5,6,-16,16,2,15], [.82,-.8,1,-2,6,-8,-1,8], [1.14,-3.1,1.7,-9,15,-16,-2,23], [1.57,-1.1,1,1,-7,7,1,7]],
    // Steady Footing. Widen the stance and settle low over the trailing leg.
    C: [[.38,.4,.8,2,12,-7,0,33,0,1,1.2], [.78,-1,2.6,4,18,-9,-1,46,0,2,2], [1.28,-2,3,1,24,-14,-1,50,0,2,2], [1.64,-1,1.4,0,14,-6,-1,22]],
    // Prize Catch. A deep pump and lift, with a second catch of the load.
    B: [[.34,2.1,2.6,9,-13,17,1,13], [.72,-.3,1.8,1,8,-9,0,32], [1,-3,-1,-11,17,-21,-1,34], [1.32,-3.6,.6,-9,26,-18,-2,46], [1.63,-1,2.3,4,9,-5,-2,30]],
    // Give Line. Free hand opens away from the reel as the rod dips forward.
    T: [[.38,-.5,.3,-3,26,-22,0,41], [.89,1,.8,3,-6,9,2,27], [1.27,2.4,1.4,9,-23,26,3,-24,0,1,1], [1.61,.8,.5,3,-9,16,2,-12]],
    // Second Wind. Leave slack in the line and breathe with the rod upright.
    V: [[.45,.9,1.6,6,-11,14,1,22], [.9,-.6,-.3,-4,26,-28,-1,41], [1.33,-1.1,-1,-5,31,-33,-1,30], [1.7,.1,.6,1,17,-15,0,13]],
  },
  tailor: {
    // Running Stitch. Small alternating picks, with a longer pull to finish.
    Z: [[.32,.2,.4,2,9,-8,0,33], [.62,.6,.5,4,-9,10,0,13], [1,.5,.4,3,4,-5,1,48], [1.39,-.6,0,-2,13,-12,-1,-19]],
    // Unpick Seam. Lean close to hook the thread and turn the spool away.
    X: [[.51,1.3,1.5,7,18,-9,-1,36], [.97,2,1.8,10,-1,3,1,48], [1.24,-1.5,.2,-6,-12,29,2,-23], [1.58,-1.9,0,-3,-5,15,1,-6]],
    // Double Lining. Fold inward twice, keeping both hands at chest height.
    C: [[.26,-.4,.4,3,30,-12,-1,45], [.61,.6,1.3,6,11,17,-2,52], [.94,-1.2,1.5,0,38,-26,-2,30], [1.25,-.4,1.8,5,17,14,-2,60], [1.57,-.1,1,1,22,2,-1,33]],
    // Seam Ripper. Catch the edge, then tear the hands sharply apart.
    B: [[.46,1.4,2,9,26,-24,-2,48], [.83,1.8,2.5,7,7,-5,-1,58], [1,-1.6,.5,-6,-8,16,2,-18], [1.23,-3.4,-.6,-10,-21,34,3,-45,-12,2,1.4], [1.54,-1.7,.6,-4,4,14,0,-21]],
    // Mending Stitch. Hold the seam still and draw the needle up through it.
    T: [[.43,.2,1,7,23,12,-2,18], [.73,1,1.6,8,16,9,-2,39], [1.05,.3,0,1,19,-7,-1,57], [1.45,-1,-.7,-4,6,-12,0,26]],
    // Second Wind. Relax the sewing hand and stretch the thread across the chest.
    V: [[.35,.5,1.2,6,11,10,-2,42], [.74,.1,.1,0,28,-6,0,13], [1.13,-.5,-1,-7,35,-17,1,-41,0,2], [1.55,-.2,.5,-1,18,-7,0,-19]],
  },
  delivery_rider: {
    // Quick Drop. Dip to set down the box and take the hand straight back.
    Z: [[.46,-.5,.4,0,16,-9,-1,24], [1,1.9,2.8,9,-23,18,1,9], [1.29,.1,1,1,-9,6,-2,-8]],
    // Express Delivery. A long passing stride with the full bag leading.
    X: [[.32,-1.4,1.8,5,-24,17,-1,42], [.69,.3,.8,9,-9,7,1,16,0,0,1.5], [1.06,3.8,.3,11,16,-11,3,-36,0,1,2], [1.46,2,1.6,4,8,8,0,-12,0,0,1.6]],
    // Wet Weather Gear. Hunch over the parcel and draw the collar up.
    C: [[.35,.4,1.5,7,18,-6,-2,35], [.76,-1.8,2.4,8,29,-17,-2,58], [1.18,-3,2,4,27,-14,-2,51,0,-1,-1], [1.48,-1.4,1,2,16,-7,-1,16]],
    // Last Delivery. Push off with the rear foot and reach for the handlebars.
    B: [[.4,-1,2,5,4,8,-2,27], [.77,1.4,1.5,10,20,-9,1,46,0,1,1.5], [1,3.2,.6,11,32,-15,2,56,0,2,2], [1.58,2.2,1.5,6,24,-6,1,48,0,2,1]],
    // Express Lane. Signal the turn, then draw the load tight to accelerate.
    T: [[.36,-1.7,.6,-3,-4,8,-2,35], [.78,.2,.8,4,12,-14,-1,60,0,3,1], [1.03,2.1,1.6,10,9,-8,-2,40,0,1,2], [1.41,2.7,0,8,-12,6,-1,-28,0,1,1]],
    // Second Wind. Hitch the bag strap higher before opening the shoulders.
    V: [[.34,1.2,2.1,8,9,-12,-1,37], [.68,.4,-.7,4,39,-27,-2,51], [1.05,-1,-1,-6,21,-16,-2,24], [1.54,-.3,.8,1,7,-5,-1,-14]],
  },
  tuition_teacher: {
    // Worked Example. Present the page and underline the result.
    Z: [[.38,.4,.3,5,13,-4,-1,12], [.77,.8,.3,6,18,-6,0,36], [1,1.4,0,4,9,0,2,48], [1.41,.3,.5,2,17,-9,0,22]],
    // Pop Quiz. Pull back a stack, flick the top sheet, let the palm open.
    X: [[.46,-1.2,1,-2,24,-17,-2,52], [.81,-.6,.6,0,9,-6,-1,22], [1.08,2.5,0,8,-9,16,2,-20], [1.37,1.8,.2,4,-6,12,0,-36]],
    // Study Break. Close the book against the chest, exhale and lower it.
    C: [[.3,.2,.7,5,25,-21,-1,32], [.66,-.4,.5,1,42,-31,-2,55], [1,-1.4,-1,-8,40,-34,-2,47], [1.45,-.7,1.3,0,-12,19,-1,-16]],
    // Full Marks. Show the finished page high in a two-handed presentation.
    B: [[.42,-1.1,2.4,4,7,5,-2,46], [.83,.6,-.8,-5,39,-24,1,34], [1,1.8,-1,-7,43,-27,2,47], [1.42,2,-.5,-3,51,-19,2,58], [1.65,.7,.6,3,28,-8,0,32]],
    // Red-Pen Corrections. A sharp check mark down and up the page.
    T: [[.45,1,1,6,24,-15,-1,50], [.88,1.4,1.8,9,-8,18,-1,27], [1.13,1.6,.2,4,17,-12,1,57], [1.52,.2,0,1,12,-5,0,15]],
    // Second Wind. Close the workbook, lower it and stretch the writing arm.
    V: [[.32,.1,1,4,23,-18,-1,54], [.66,-.4,.4,-1,-7,22,-1,37], [1.03,-.8,-1,-6,-13,17,1,-36,0,2], [1.48,-.3,-.3,-2,5,8,0,-18]],
  },
  civil_servant: {
    // Log Case. A short handle lift and a square tap of the case's base.
    Z: [[.57,-.6,.3,-2,26,-7,-1,11], [1,1.3,1.4,5,-13,9,1,19], [1.26,.5,.1,1,7,3,0,5]],
    // Case Closed. Snap the lid shut and brace behind the broad face.
    X: [[.39,-1,0,-4,14,-29,-1,32], [.74,.4,1.2,2,5,-21,1,54], [1.02,1.6,2.2,7,-11,24,2,33], [1.39,-.9,1.7,1,18,-14,-1,50]],
    // Service Counter. Bring the briefcase upright and lean into its weight.
    C: [[.28,-.5,.7,-2,27,-12,0,25], [.62,.4,1.7,4,48,-25,1,55], [1.04,-1.3,2.7,6,39,-18,0,57,0,1,1.4], [1.49,-.4,2,4,37,-19,1,53,0,1,1.2]],
    // Final Approval. Use the whole case as a heavy stamp. Pause on the desk.
    B: [[.26,-1.1,2.1,3,12,0,-1,18], [.61,-2.6,-1,-10,47,-32,1,42], [1,2.8,3,11,-27,31,2,-9,0,0,2], [1.27,2.6,2.9,9,-24,25,2,6,0,0,2], [1.65,.6,.4,-1,15,-5,0,16]],
    // File a Report. Pass a file across the top of the case at arm's length.
    T: [[.31,.6,.7,4,-6,10,0,37], [.72,-.8,.4,0,15,-13,-1,45], [1.05,2.2,.6,7,9,-5,3,59,0,2,1], [1.4,1.3,.2,3,4,0,2,26]],
    // Second Wind. Set the case beside the foot and straighten the collar.
    V: [[.46,.8,2.1,7,-21,9,2,25], [.82,-.3,.3,0,-14,4,1,50], [1.15,-1,-1,-5,-7,0,0,58], [1.55,-.3,.1,-1,3,-7,0,26]],
  },
  policeman: {
    // Baton Check. A compact horizontal intercept followed by a quick reset.
    Z: [[.44,-.9,.5,-2,21,-17,-1,27], [1,1.7,1.2,4,0,-7,2,36], [1.26,-.5,.9,1,16,-21,-1,24]],
    // Apprehend. Reach with the free hand, hook with the baton, pull in.
    X: [[.36,.5,1,4,-17,9,-1,41], [.75,2.1,1.4,7,6,15,1,60,0,3,2], [1,2.9,2.2,10,-9,29,2,54,0,2,2], [1.35,-2,1.7,-8,23,-28,-2,31], [1.61,-1,1.1,-4,13,-16,-1,26]],
    // Patrol Guard. Set a high diagonal parry and lean back behind it.
    C: [[.4,-.4,1,2,22,-27,0,41], [.87,-1.5,1.7,-6,41,-42,-1,49], [1.15,-2.3,2.3,-5,32,-37,-1,31], [1.5,-.9,1,0,26,-26,0,19]],
    // Clear the Square. Long baton sweep with a planted lead foot.
    B: [[.32,-1.5,1,0,25,-21,-1,48], [.68,-3.2,2,-10,37,-41,0,33], [1,3,.5,8,13,-7,3,-27,0,1,2], [1.28,3.5,1.9,12,-22,35,2,-36,0,1,2], [1.67,.8,.5,1,-9,14,-1,17]],
    // Clear the Way. A stop signal with the free palm, then a low shove.
    T: [[.36,-.6,.4,-1,-15,6,-1,55,0,2], [.83,1.5,1.9,5,-26,12,1,52,0,1,1], [1.08,2.7,2.1,8,-19,22,3,11,0,0,1.6], [1.43,.5,.8,2,-7,9,0,26]],
    // Second Wind. Return the baton to the side and draw up to attention.
    V: [[.4,1,1.6,5,14,-23,-1,32], [.75,.2,.2,1,-8,18,1,-9], [1,-.4,-1,-3,-25,31,1,-12,0,1,-1], [1.47,-.4,-.5,-2,-22,27,1,-8,0,0,-1]],
  },
  ns_regular: {
    // Sighting Shot. Short shoulder mount and a single, controlled recoil.
    Z: [[.36,-.6,.6,3,10,-6,-1], [.82,.5,.8,5,2,-1], [1,.5,.8,5,0,0], [1.22,-1.2,1,1,6,-5,-1]],
    // Precision Fire. Sink into a steady low stance before taking the shot.
    X: [[.31,-.7,1.8,4,-5,4,0,14], [.62,.2,2.8,8,1,0,0,12,0,0,1.4], [1,.2,2.8,8,0,0,0,12,0,0,1.4], [1.43,-.3,2.6,6,0,-1,0,8,0,0,1.2]],
    // Field Dressing. Lower the muzzle clear and bring the other hand in.
    C: [[.44,-.9,1.2,4,-16,16,-2,27], [.83,-1.5,2.5,9,-28,25,-2,48], [1.13,-1.9,2.8,7,-24,21,-2,54], [1.59,-.5,.7,1,5,-4,0,25]],
    // Section Burst. Brace forward, allow a small rise, recover between pulses.
    B: [[.55,1.3,1.7,9,4,-3,0,0,0,0,1.6], [1,1.6,1.5,10,0,0,0,0,0,0,2], [1.15,-.4,2,5,6,-6,-1], [1.33,.8,1.6,8,0,0], [1.53,-1,1.9,4,8,-8,-1]],
    // Mark the Target. Check over the sight, point, then return to the stock.
    T: [[.27,-.4,-.5,-1,-7,5,0,28], [.58,.6,-1,2,-14,9,0,56,0,2], [1,1.6,0,5,0,0,0,35], [1.45,.4,.8,3,7,-3,0,11]],
    // Second Wind. Keep the carbine at low ready throughout a deliberate breath.
    V: [[.38,.8,1.9,8,8,19,-1,32], [.82,-.3,-.5,0,26,11,-2,41], [1.19,-1,-1,-5,29,8,-2,44], [1.6,.2,.7,3,17,15,-1,28]],
  },
  unemployed: {
    // Umbrella Jab. Pull the ferrule level and poke out from a short guard.
    Z: [[.45,-1.1,.6,-3,9,-12,-2,28], [1,2.3,.4,6,1,0,2,-18,0,0,1], [1.36,.2,.9,2,15,-10,-2,17]],
    // Make It Work. Hook the crook behind the target and prise the grip back.
    X: [[.48,-.2,1.3,5,-18,25,0,16], [.88,1.8,2.1,8,-10,19,2,42], [1.09,1.1,1.2,3,8,-22,1,53], [1.41,-2.9,-.3,-9,30,-37,-1,37]],
    // Take Shelter. Lift the canopy over the head and tuck under the handle.
    C: [[.3,-.5,.3,-2,20,-18,1,14], [.72,.6,1.4,5,49,-39,2,42], [1,-.3,2.8,9,53,-47,2,54], [1.55,-.5,2.2,6,47,-41,1,42]],
    // Weather the Storm. Turn the canopy through a high arc and shed the water.
    B: [[.37,-1.7,2,4,-14,22,-1,22], [.72,-2.5,-.7,-10,34,-41,1,42], [1,1.8,-1,1,24,-15,3,-22,0,0,1.4], [1.27,3,1.6,10,-17,41,2,-31,0,0,1.8], [1.63,.7,1,2,6,12,-1,19]],
    // Patch Job. Draw the ribs in, press the patch flat and inspect it.
    T: [[.46,.4,.6,6,17,13,-2,38], [.85,.7,1.7,9,29,-8,-2,55], [1.12,-.3,1.9,6,24,-2,-1,60], [1.43,-1,-.4,-4,35,-18,1,27]],
    // Second Wind. Rest on the canopy's tip and straighten up behind the shaft.
    V: [[.44,1.6,2.4,10,9,34,2,20], [.88,1,.5,4,24,26,1,29], [1.24,-.4,-1,-4,32,18,0,23], [1.67,-.6,.2,-1,12,12,0,7]],
  },
  firefighter: {
    // Nozzle Pulse. Squeeze the valve and let the short kick travel into the legs.
    Z: [[.5,1.1,.7,5,8,-9,0,27], [1,1.5,1,6,0,0,1,45], [1.21,-1.8,1.8,-2,11,-8,-1,38], [1.51,.4,1.1,3,2,-2,0,23]],
    // Sweep the Line. Keep the hose low across a wide shift of weight.
    X: [[.38,-2,1.5,-6,-13,14,-1,31], [.75,-1.1,2.2,-1,-22,17,0,48], [1,.8,2.3,5,-10,9,2,49], [1.36,3,1.8,10,13,-11,2,38,0,0,2]],
    // Protective Gear. Turn the shoulder into the spray, forearm above the eyes.
    C: [[.44,-1,1.5,4,-4,8,-1,42], [.88,-2.4,2.7,8,13,-7,-2,60,0,2,1], [1.18,-2.7,2.8,7,21,-11,-2,58,0,1,1], [1.57,-.8,1.6,3,10,-3,-1,24]],
    // Deluge. Take a long brace against sustained pressure, then lift the stream.
    B: [[.3,-.6,2.4,5,-19,20,-1,34], [.73,2.7,2,10,-3,3,2,50,0,0,2], [1,1.1,2.5,8,0,0,1,55,0,0,2], [1.33,-1,2.8,6,11,-13,0,52,0,0,2], [1.63,-.7,1.3,3,27,-21,-1,36,0,0,1]],
    // Cool the Hotspot. Lower the nozzle, pin the stream and cut the valve.
    T: [[.42,.2,.2,5,14,-10,0,31], [.78,1.6,2.4,9,-9,14,1,42], [1.07,2.1,3,11,-13,17,1,49], [1.43,.6,2.4,5,-26,25,-2,22]],
    // Second Wind. Bring the shut nozzle to the shoulder as the chest expands.
    V: [[.38,-.8,1.7,5,-6,16,-1,36], [.91,-1,-.4,-5,43,-25,-2,50], [1.2,-.2,-.7,-3,49,-28,-1,42], [1.66,.5,.4,2,18,-9,0,19]],
  },
  staff_nurse: {
    // Dressing Toss. Collect the roll at the hip, turn the wrist up to let go.
    Z: [[.36,.2,.7,4,-13,13,-1,26], [.77,-.9,1.1,-2,-22,21,0,32], [1.04,1.4,.1,4,6,-11,2,7], [1.34,.7,-.3,1,24,-21,1,-18]],
    // Stabilise. Keep pressure with both hands through a measured compression.
    X: [[.45,.7,.3,4,23,-14,1,35], [.94,2,2.4,11,-8,17,1,56], [1.24,2.3,2.6,11,-16,22,1,58], [1.59,.4,.4,3,12,-9,0,28]],
    // First Aid. Cradle the kit and press a dressing in against the chest.
    C: [[.34,.5,.8,5,19,16,-2,30], [.66,.2,1.7,9,29,4,-2,48], [1,-1,1.3,4,37,-12,-2,60,0,-1], [1.47,-.7,-.7,-3,32,-9,-2,49]],
    // Rapid Response. Spring off the rear foot, arrive low with the kit extended.
    B: [[.27,-1.7,2.6,7,-17,13,-1,37], [.64,.8,-.7,11,8,-6,0,-31,0,0,1.5], [1,3.6,2,9,4,-2,3,29,0,2,2], [1.26,3,3,8,-20,12,2,53,0,2,2], [1.59,1,1.2,2,14,-8,-1,36]],
    // Triage Screen. Raise the kit like a barrier and check both sides of it.
    T: [[.42,-1,.4,-2,32,-24,1,24], [.8,1.1,1.3,6,47,-31,2,43], [1.11,-1.4,1.6,-5,39,-27,1,51], [1.53,.3,.9,2,33,-18,0,28]],
    // Second Wind. Let the kit hang low while the far hand checks the pulse.
    V: [[.49,.6,1.1,5,-9,8,1,36], [.95,-.2,-.4,0,-17,15,1,53], [1.29,-.5,-.8,-4,-18,8,1,49], [1.61,.1,.4,0,3,2,0,28]],
  },
  estate_technician: {
    // Spanner Tap. A small lift, a short knock and a metallic bounce.
    Z: [[.62,-.4,.2,1,12,-18,-1,13], [1,.9,1,4,-7,9,1,15], [1.2,.5,.2,2,16,-13,-1,9], [1.43,.3,.3,1,5,3]],
    // Loosen Fittings. Seat the jaws, then lever against a stubborn bolt.
    X: [[.4,.7,1.3,6,17,-21,1,24], [.79,1.6,1.7,8,8,-15,2,38], [1.05,1.9,2,10,-9,12,2,51], [1.35,-2.1,1.3,-7,-27,43,-1,36], [1.54,-2.4,.6,-8,-21,46,-2,16]],
    // Safety Check. Hold the spanner clear as the other hand shields the face.
    C: [[.42,-.6,1,1,23,3,-1,41], [.87,-1.2,2.6,6,6,14,-2,59,0,1], [1.18,-2.1,2.8,5,-11,23,-2,54], [1.54,-1,1.7,3,9,8,-1,38]],
    // Overtime. A heavy downward stroke followed by a brisk rising return.
    B: [[.47,-2.3,-.5,-7,26,-41,1,21], [.99,2.3,2.4,10,-20,29,2,-16,0,0,2], [1.19,1.3,2.8,6,-28,37,1,6], [1.41,2.5,-.8,-4,42,-33,3,-25,0,0,1.4], [1.66,.6,.4,-2,23,-10]],
    // Preventive Maintenance. Tighten in two ratchet strokes without losing grip.
    T: [[.38,1.1,.8,5,13,-19,0,25], [.69,1.5,1.2,6,-8,16,1,36], [.89,1.4,.7,5,19,-21,1,35], [1.13,1.8,1.6,8,-16,23,2,43], [1.51,.4,.7,2,9,-8,-1,16]],
    // Second Wind. Ease a loaded shoulder, rotate the wrist, return to a loose hold.
    V: [[.4,-.5,1.6,6,-19,17,1,9], [.76,-1.1,.4,-3,9,28,0,-15], [1.14,-.1,-1,-6,36,-27,-1,-23], [1.57,.3,.3,1,26,-9,-1,11]],
  },
  bus_captain: {
    // Smooth Turn. Let the wrists lead the lean, then let the wheel self-centre.
    Z: [[.45,-.8,.6,-3,4,-13,0,14], [.98,1.2,.7,4,-6,17,1,22], [1.37,.6,.4,2,7,-7,0,18]],
    // U-turn. Wind the wheel through the bend and use opposite lock to straighten.
    X: [[.31,1,.6,3,8,14,0,22], [.69,-1.9,1.3,-6,15,-24,-1,41], [1.07,-2.8,1.8,-10,21,-48,-1,48], [1.48,1.4,1.2,6,-11,27,1,35], [1.71,.7,.6,2,-3,5]],
    // Brake Check. Extend both hands. The torso rocks forwards and settles back.
    C: [[.38,-.9,1,-3,17,-9,-1,44], [.83,2.7,2.5,11,-5,7,2,55,0,2,2], [1.06,3,2.8,12,-9,9,2,56,0,2,2], [1.37,-1.8,1,-6,17,2,0,40], [1.66,-.4,.4,-1,12,0,0,27]],
    // Last Bus. Take the high step into the cab, sit and take the wheel.
    B: [[.33,-.8,2,5,-4,8,0,38], [.65,1.8,-1,8,24,-16,2,51,0,2,2], [1,.7,2.7,-3,18,0,1,53,0,1,1], [1.29,1.3,2,4,11,18,2,44], [1.56,.9,1.8,2,16,-9,1,47]],
    // Door Chime. Keep one arm on the rim and tap the console to one side.
    T: [[.37,.2,.6,4,9,-6,0,49], [.76,.9,.2,6,23,-17,1,32], [1,1.6,1.1,8,-24,21,2,38], [1.2,.6,.4,4,15,-9,0,33]],
    // Second Wind. Roll the shoulders back with hands resting on the rim.
    V: [[.4,1.2,1.6,8,21,-5,-2,48], [.92,-1.2,-.7,-6,35,1,1,56], [1.37,-1.6,-.6,-7,32,6,1,54], [1.7,-.4,.6,0,19,-1,0,28]],
  },
  grab_driver: {
    // Settle against the kerb, sweep across the exit, or dart into a slip road.
    Z: [[.34,-1,.4,-3,8,-8,0,15],[.91,1.7,1.6,8,-12,13,2,28],[1.15,1.2,2,5,-5,9,1,30],[1.53,-.6,.2,-2,6,1]],
    X: [[.32,-1.8,1.6,-5,18,-19,-1,24],[.77,-.4,1,-2,22,-29,0,41],[1.14,2.6,2,9,-14,39,2,52],[1.58,.6,.5,3,-5,14,1,18]],
    C: [[.3,-.5,1,-3,-8,19,1,34],[.74,1.6,1.4,5,-16,32,2,47],[1.02,2.1,1.8,7,9,-26,0,56],[1.48,-1,.9,-3,12,-11,-1,26]],
    // Tap the booking screen with one hand. Second Wind settles into the seat.
    T: [[.38,.2,.9,2,14,4,0,16],[.89,1.8,1.3,6,33,-15,2,28],[1.07,.8,.7,3,17,-8,1,36],[1.4,.2,.3,1,4,2,0,14]],
    V: [[.42,.6,1.8,5,-4,8,-1,19],[.94,-1.4,-.9,-7,18,-4,0,32],[1.34,-1.7,-.4,-5,23,-8,0,33],[1.7,-.2,.5,-1,8,3,0,11]],
  },
  barber: {
    // Quick Snip. Small inward wrist pinch and immediate withdrawal.
    Z: [[.55,.6,.3,4,9,-10,0,24], [1,1.2,.4,6,2,5,1,35], [1.18,.1,.2,2,6,-6,-2,21]],
    // Close Shave. Draw a shallow, even pass from the cheek to the chin.
    X: [[.48,1,.1,4,31,-16,1,38], [.9,2.2,.5,7,13,-5,2,41], [1.16,1.5,1.5,9,-8,7,1,39], [1.48,-.4,2.1,5,-27,18,-1,26]],
    // Cape Flick. Toss the cape wide with the far hand, stepping back clear.
    C: [[.39,1.2,1.2,6,-10,12,-2,49], [.76,.3,.3,-2,17,-11,-1,60,0,3], [1.1,-2.6,-.6,-10,34,-23,-1,-35,0,2,-1], [1.39,-3,1.3,-5,11,-7,-2,-26,0,1,-1]],
    // Finishing Cut. Descend in three quick snips, changing wrist angle at each.
    B: [[.34,-.3,.4,-1,34,-23,-1,42], [.69,1,-.4,3,21,11,2,52], [.98,1.8,.5,6,2,-9,1,40], [1.26,2.3,1.8,8,-23,19,2,17,0,0,1.7], [1.49,.4,.9,1,11,-18,-2,9]],
    // Detail Cut. Lean in to inspect the edge, pause, then cut upwards.
    T: [[.45,1.1,2.3,8,-19,12,-1,35], [.8,1.7,2.3,10,-17,14,0,47], [1.05,2.1,1.5,7,8,-17,2,43], [1.36,1,.3,2,26,-21,1,28]],
    // Second Wind. Drop the shoulders, open the chest and reset the shears.
    V: [[.37,.6,1,4,-9,16,0,23], [.86,-.9,-.8,-5,2,-7,1,-31], [1.15,-.4,-1,-6,26,-26,0,-29], [1.55,.5,.1,2,15,11,-1,12]],
  },
  florist: {
    // Petal Toss. Pluck from the basket with a small underhand flick.
    Z: [[.34,.7,1.2,5,-8,12,-1,34], [.7,-.4,.5,-2,-15,17,0,47], [1.04,1,.1,3,11,-8,1,16], [1.28,.5,-.5,-2,27,-16,1,-12]],
    // Bouquet Burst. Cradle the stems and open the arrangement towards the rival.
    X: [[.34,-.7,1.2,4,22,-26,-1,39], [.74,-1.3,2,0,14,-14,-2,57], [1.03,2.1,-.7,6,16,-9,2,-14], [1.37,2.6,-.4,4,25,7,3,-41,0,2,1]],
    // Fresh Arrangement. Nest the flowers, then lift them to breathe in the scent.
    C: [[.42,.5,.7,6,8,19,-2,33], [.74,.9,1.4,8,23,-9,-2,56], [1.07,-.4,-.2,-1,49,-23,-1,49], [1.4,-1.1,-.8,-5,46,-21,-1,43]],
    // Full Display. Rise from a crouch and spread the blooms overhead.
    B: [[.35,1,2.8,9,-11,14,-2,52], [.7,-1.6,.6,-7,23,-29,0,37], [.99,.2,-1,-8,42,-18,2,16], [1.32,1.1,-1,-4,54,-11,3,-43,0,3,1], [1.69,.7,.4,2,29,1,1,-26]],
    // Thorn Arrangement. Turn the stems out and prick past the basket rim.
    T: [[.4,-1,.7,-4,19,-17,-1,30], [.78,.5,1.4,3,2,22,1,41], [1,2.5,1.6,7,-9,25,3,39], [1.31,-.5,1,0,17,-15,-2,52]],
    // Second Wind. Rest the basket at the elbow, open the spare arm on the inhale.
    V: [[.42,.7,1,5,14,-9,-1,37], [.89,-.6,-.7,-4,29,-16,-2,-20], [1.21,-.9,-1,-6,32,-13,-2,-32], [1.6,.1,.4,2,17,-4,-1,15]],
  },
  wildlife_rescuer: {
    // Net Cast. Load the trailing edge, then let the net unfurl past the lead leg.
    Z: [[.48,-1.6,1.1,-5,-13,19,-1,42], [.94,1.2,.6,5,2,-3,1,11], [1.3,2.2,.8,8,-17,23,2,-29,0,0,1.5]],
    // Soft Capture. Reach out, give gently under the weight and gather it in.
    X: [[.39,-.6,.4,-2,25,-11,1,31], [.82,1.6,1.7,5,13,-5,2,42], [1.04,2.6,2.7,9,-12,15,3,50,0,2,2], [1.45,-.7,2.4,4,11,-16,-2,59], [1.68,-1.1,1,-1,23,-9,-2,41]],
    // Field Gloves. Pull a cuff snug and set both forearms across the body.
    C: [[.39,.2,1.4,6,27,-19,-1,54], [.73,-.7,.6,1,19,13,-1,20], [1,-1.7,1.8,-2,39,-31,-1,56], [1.41,-1.3,2.1,3,32,-23,-1,50]],
    // Rescue Sweep. Trace a wide, shallow scoop then lift with the knees.
    B: [[.35,-1.8,1,-6,23,-16,0,31], [.74,-.7,2.6,3,-23,28,2,17], [1.04,3.7,3,11,-15,19,3,-22,0,2,2], [1.38,1.4,-1,-4,37,-32,1,45], [1.66,-1,.3,-6,24,-19,-2,51]],
    // Rescue Line. Anchor the slack, pull hand over hand and set the rear heel.
    T: [[.36,1.6,1.3,8,-8,12,2,45], [.72,-.5,.8,0,13,-9,-1,60], [1.02,-2.4,1.6,-7,21,-16,-2,13], [1.39,-3,2.1,-9,9,-6,-1,-27,0,0,1]],
    // Second Wind. Gather the loose net low, then breathe in as it comes to the hip.
    V: [[.35,1.1,2.7,9,-16,12,1,36], [.75,.6,1.1,3,6,-6,-1,54], [1.09,-1,-.8,-5,19,-12,-2,41], [1.52,-.7,-.5,-3,2,6,-1,19]],
  },
};
