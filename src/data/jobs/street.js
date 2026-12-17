// The original eight Singapore professions. Cooldowns on the four main
// skills use the same authored units as the rest of the ability book.
export const kits = {
  hawker: {
    summary: 'Heat the wok and sweep at 3 Heat to start a stir-fry. Keep tossing food at the crowd or put the lid on early for a quick meal.',
    Z: {
      id: 'spatula_tap', name: 'Spatula Tap', icon: '🍳', dmgMul: 1.45, professionGain: 1,
      desc: 'Build 1 extra Heat. During a stir-fry, each tap splashes foes within 1 tile of your target.',
    },
    X: {
      id: 'wok_sweep', name: 'Wok Sweep', icon: '🍳', dmgMul: 1.5, aoe: 1, professionSpend: 0.08, professionRadius: 2,
      desc: 'Spend Heat for 8% more damage each. At 3 or more, sweep out to 2 tiles and stir-fry for 3.6s.',
    },
    C: {
      id: 'wok_lid', name: 'Wok Lid', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 4, counter: 0.22, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Halve incoming hits and return 22% for 2.4s. Gain 1 extra Heat on hit. Covering a stir-fry ends it and restores 8% of maximum life.',
    },
    B: {
      id: 'dinner_rush', name: 'Dinner Rush', icon: '🔥', hits: 3, dmgMul: 1.16, guaranteed: true,
      desc: 'Serve three courses without spending Heat. During a stir-fry all three hit 25% harder.',
    },
    technique: {
      name: 'Wok Hei', kind: 'buff', ticks: 5, buff: { haste: 30 }, strike: { dmgMul: 1.27, professionGain: 1 },
      desc: 'Raise attack speed by 30% for 3s. The hit builds 1 extra Heat and keeps an active stir-fry going for another 1.8s.',
    },
  },
  fisher: {
    summary: 'Fish and dive 50% faster. Step back to tighten the line for Reel In, or keep a catch on the hook to stack up to 30 bleeds and draw life with Prize Catch.',
    Z: {
      id: 'flick_cast', name: 'Flick Cast', icon: '🎣', dmgMul: 1.45, professionGain: 1,
      desc: 'Build 1 extra Tension on this foe. Cast from at least 4 tiles away to slow it and weaken its blows for 1.2s.',
    },
    X: {
      id: 'reel_in', name: 'Reel In', icon: '🎣', dmgMul: 1.67, professionSpend: 0.12, professionPull: true,
      desc: 'Spend Tension for 12% more damage each. At 2 or more, pull a regular foe 1 step. Step back 1–2 tiles first for another 12% damage and a 4s bleed worth 3% of this hit on later hits.',
    },
    C: {
      id: 'steady_footing', name: 'Steady Footing', icon: '🌊', kind: 'guard', cd: 11, guardTicks: 4, counter: 0.17, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Halve incoming hits and return 17% for 2.4s. Gain 1 extra Tension on hit, or 2 if the foe is next to you.',
    },
    B: {
      id: 'prize_catch', name: 'Prize Catch', icon: '🐟', dmgMul: 3.25, guaranteed: true, professionSpend: 0.075, professionPull: true,
      desc: 'Spend Tension for 7.5% more damage each, with the same pull and step-back bonus as Reel In. Recover 2% of maximum life per existing Barbed Hook stack, up to 12%.',
    },
    technique: {
      name: 'Give Line', kind: 'buff', ticks: 5, buff: { lifesteal: 0.12 }, strike: { dmgMul: 1.27, slowTicks: 4 },
      desc: 'Heal for 12% of hit damage for 3s. Slow the foe and weaken its blows for 2.4s to make room for a step back.',
    },
  },
  tailor: {
    summary: 'Unpick Seam exposes a loose thread for six seconds. Use it to sew a protective lining or leave it for Seam Ripper to tear open.',
    Z: {
      id: 'running_stitch', name: 'Running Stitch', icon: '🧵', dmgMul: 1.45, professionGain: 1,
      desc: 'Add 1 extra Stitch, or 2 if this foe has a loose thread. Switching foes resets your Stitches.',
    },
    X: {
      id: 'unpick_seam', name: 'Unpick Seam', icon: '🧵', dmgMul: 1.61, sunder: 0.04, professionSpend: 0.06, professionSunder: 0.024,
      desc: 'Leave a loose thread and break armour for 6s. Each Stitch spent adds 6% damage and raises the armour break from 4% by 2.4 percentage points.',
    },
    C: {
      id: 'double_lining', name: 'Double Lining', icon: '🪡', cd: 11, kind: 'buff', ticks: 7, buff: { reduce: 0.3 }, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2s. Gain 1 extra Stitch on hit and sew up a loose thread to restore 9% of maximum life. The armour break stays.',
    },
    B: {
      id: 'seam_ripper', name: 'Seam Ripper', icon: '✂️', dmgMul: 3.34, guaranteed: true, sunder: 0.06,
      desc: 'Break armour by 6% for 6s and keep your Stitches. Tear a loose thread for 20% extra damage and a 4s bleed worth 5% of this hit on later hits.',
    },
    technique: {
      name: 'Mending Stitch', kind: 'buff', cd: 14, ticks: 5, buff: { mend: 0.025 }, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 2.5% of maximum life each tick until the 3s buff expires. Add 1 extra Stitch without using the loose thread.',
    },
  },
  delivery_rider: {
    summary: 'Chain delivery stops. Move between hits or pick a new foe after a knockout, then use Express Delivery to carry Momentum into your next stop.',
    Z: {
      id: 'quick_drop', name: 'Quick Drop', icon: '📦', dmgMul: 1.45, professionGain: 1,
      desc: 'Build 1 extra Momentum. Moving 1–4 tiles between strikes on the same foe adds another Momentum and opens a 2.4s delivery window.',
    },
    X: {
      id: 'express_delivery', name: 'Express Delivery', icon: '📦', dmgMul: 1.78, professionSpend: 0.12,
      desc: 'Spend Momentum for 12% more damage each. Deliver within the window to stagger the foe for 1.2s and recover up to 2 spent Momentum.',
    },
    C: {
      id: 'wet_weather_gear', name: 'Wet Weather Gear', icon: '🧥', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 }, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Gain 35 percentage points of dodge for 3.6s, halved against heavy blows. Gain 1 extra Momentum and extend an open delivery window by 1.8s on hit.',
    },
    B: {
      id: 'last_delivery', name: 'Last Delivery', icon: '📦', hits: 2, dmgMul: 1.67, guaranteed: true, execute: 0.28,
      ride: { ticks: 7, speed: 1.85, radius: 0.95, share: 0.4, tint: '#8efce9' },
      desc: 'Steer an e-scooter for 4.2s at +85% speed. Hit your target or first contact twice without spending Momentum, with +28% damage below 35% life. Clip each new foe once for 40% of the opening damage. A knockout opens a 4.8s delivery window against a new foe.',
    },
    technique: {
      name: 'Express Lane', kind: 'buff', ticks: 6, buff: { haste: 40 }, strike: { dmgMul: 1.27 },
      desc: 'Attack 40% faster for 3.6s. This hit opens a 2.4s delivery window even if you cannot move.',
    },
  },
  tuition_teacher: {
    summary: 'Bank a subject with Worked Example. Repeat it for a stronger quiz or change spells to combine two subjects in one lesson.',
    Z: {
      id: 'worked_example', name: 'Worked Example', icon: '📗', dmgMul: 1.45, professionGain: 1,
      desc: 'Build 1 extra Revision and note the subject for 6s. Your next Pop Quiz or Full Marks adds its lesson, or deals 12% more damage if you repeat the subject.',
    },
    X: {
      id: 'pop_quiz', name: 'Pop Quiz', icon: '📝', dmgMul: 1.55, professionSpend: 0.08, professionRadius: 2,
      desc: 'Spend Revision for 8% more damage each and splash 2 tiles at 3+. Apply the current lesson. English breaks armour by 8% for 6s, Maths adds 14 pierce, Science chills for 2.4s and Social Studies heals for 12% of the hit.',
    },
    C: {
      id: 'study_break', name: 'Study Break', icon: '📚', kind: 'heal', healFrac: 0.13, cd: 19, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 13% of maximum life and build 1 extra Revision on hit. Refresh an existing subject note for 6s.',
    },
    B: {
      id: 'full_marks', name: 'Full Marks', icon: '⭐', dmgMul: 3.38, guaranteed: true,
      desc: 'Apply lessons as in Pop Quiz and keep your Revision. With 5 Revision, score full marks for a guaranteed critical hit.',
    },
    technique: {
      name: 'Red-Pen Corrections', kind: 'attack', dmgMul: 1.28, sunder: 0.08, professionGain: 1,
      desc: 'Build 1 extra Revision and break armour by 8% for 6s. If you have no example on file, note this subject for 6s.',
    },
  },
  civil_servant: {
    summary: 'Log a case and guard against the applicant to stamp their file. Cash the stamp for a longer guard or refer it for Final Approval to counter the crowd.',
    Z: {
      id: 'log_case', name: 'Log Case', icon: '💼', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 Resolve and open a case on this foe for 7.2s. Block a damaging hit from them to stamp it. Logging a new foe replaces the file.',
    },
    X: {
      id: 'case_closed', name: 'Case Closed', icon: '💼', dmgMul: 1.67, guard: 2, professionSpend: 0.12,
      desc: 'Spend Resolve for 12% more damage each and halve incoming hits for 1.2s. Close a stamped case on this foe for a 3.6s guard instead.',
    },
    C: {
      id: 'service_counter', name: 'Service Counter', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 5, counter: 0.41,
      desc: 'Halve incoming hits for 3s and return 41% of each blow. Gain 1 Resolve per damaging block, or 2 for a heavy blow, once per tick.',
    },
    B: {
      id: 'final_approval', name: 'Final Approval', icon: '✔️', dmgMul: 3.52, guaranteed: true, guard: 3,
      desc: 'Keep your Resolve and halve incoming hits for 1.8s. Approve a stamped case on this foe to return 35% of incoming blows for 3.6s.',
    },
    technique: {
      name: 'File a Report', kind: 'attack', dmgMul: 1.3, sunder: 0.08, professionGain: 2,
      desc: 'Gain 2 Resolve, break armour by 8% for 6s and stamp an open case without waiting for a hit.',
    },
  },
  policeman: {
    summary: 'Watch for heavy blows. Apprehend cancels the wind-up, while Baton Check slows a detained foe. Use Clear the Square when several attackers close in.',
    Z: {
      id: 'baton_check', name: 'Baton Check', icon: '🛡️', dmgMul: 1.45, professionGain: 1,
      desc: 'Build 1 extra Composure. Strike a stunned foe to slow it and weaken its blows for 3s.',
    },
    X: {
      id: 'apprehend', name: 'Apprehend', icon: '🔗', dmgMul: 1.55, stun: 2, professionSpend: 0.09,
      desc: 'Stun the target for 2.4s and spend Composure for 9% more damage each. Interrupt a heavy wind-up for a critical hit and regain 2 Composure.',
    },
    C: {
      id: 'patrol_guard', name: 'Patrol Guard', icon: '🛡️', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.29, professionGain: 1 },
      desc: 'Halve incoming hits for 2.4s. Gain 1 extra Composure on hit and 1 per damaging block, or 2 for a heavy blow, once per tick.',
    },
    B: {
      id: 'clear_the_square', name: 'Clear the Square', icon: '⭐', dmgMul: 3.22, guaranteed: true,
      desc: 'Keep your Composure. Stagger up to 4 other attackers within 3 tiles of the target for 1.2s. Gain 10% damage reduction per attacker staggered for 3s.',
    },
    technique: {
      name: 'Clear the Way', kind: 'attack', dmgMul: 1.25, aoe: 1, professionGain: 1,
      desc: 'Sweep foes within 1 tile, build 1 extra Composure and stagger the main target for 1.2s if it is slowed.',
    },
  },
  ns_regular: {
    summary: 'Stay on the spot after Sighting Shot to steady your aim. Pick off one target with Precision Fire or use Section Burst to suppress it and keep your Focus.',
    Z: {
      id: 'sighting_shot', name: 'Sighting Shot', icon: '🎯', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Focus. Hold your tile for 1.2s to steady your aim on this foe. Moving breaks aim. Changing foes resets Focus.',
    },
    X: {
      id: 'precision_fire', name: 'Precision Fire', icon: '🔭', dmgMul: 1.61, pierce: 12, professionSpend: 0.09,
      desc: 'Gain 12 pierce and spend Focus for 9% more damage each. Spend steady aim for a guaranteed critical hit.',
    },
    C: {
      id: 'field_dressing', name: 'Field Dressing', icon: '🩹', kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 14% of maximum life and build 1 extra Focus. If you are still lining up Sighting Shot, finish steadying your aim instantly.',
    },
    B: {
      id: 'section_burst', name: 'Section Burst', icon: '💥', hits: 3, dmgMul: 1.19, guaranteed: true,
      desc: 'Fire three rounds without spending Focus. Spend steady aim for 15% more damage and suppress the main target, slowing it and weakening its blows for 3.6s.',
    },
    technique: {
      name: 'Mark the Target', kind: 'buff', ticks: 5, buff: { pierce: 12 }, strike: { dmgMul: 1.3, professionGain: 1 },
      desc: 'Gain 12 armour pierce for 3s and 1 extra Focus on hit. Instantly steady your aim on this foe.',
    },
  },
};
