// The selected spell already has its own effect. These extra effects
// apply only to Pop Quiz and Full Marks, including a saved subject.
export const tuitionSubjects = [
  { id: 'english', name: 'English', bonus: { sunder: .08 }, effect: 'The target takes 8% more damage from you for 6s.' },
  { id: 'maths', name: 'Maths', bonus: { pierce: 14 }, effect: 'Gain 14 armour pierce for this attack.' },
  { id: 'science', name: 'Science', bonus: { slowTicks: 4 }, effect: 'Slow the target and weaken its attacks for 2.4s.' },
  { id: 'socialstudies', name: 'Social Studies', bonus: { lifesteal: .12 }, effect: 'Heal for 12% of the damage you deal.' },
];

// The original eight Singapore professions. Cooldowns on the four main
// skills use the same authored units as the rest of the ability book.
export const kits = {
  hawker: {
    summary: 'Build Heat with Spatula Tap. At 3 Heat, use Wok Sweep to start a stir-fry. Follow with Dinner Rush for damage or Wok Lid to heal.',
    Z: {
      id: 'spatula_tap', name: 'Spatula Tap', icon: '🍳', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Heat on hit. During a stir-fry, also hit enemies within 1 tile of your target.',
    },
    X: {
      id: 'wok_sweep', name: 'Wok Sweep', icon: '🍳', dmgMul: 1.5, aoe: 1, professionSpend: 0.08, professionRadius: 2,
      desc: 'Hit enemies within 1 tile of your target. Spend all Heat for 8% more damage per point. At 3 or more Heat, reach 2 tiles and start a 3.6s stir-fry.',
    },
    C: {
      id: 'wok_lid', name: 'Wok Lid', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 4, counter: 0.22, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take half damage and reflect 22% for 2.4s. Gain 1 extra Heat on hit. If a stir-fry is active, end it to restore 8% of your maximum life.',
    },
    B: {
      id: 'dinner_rush', name: 'Dinner Rush', icon: '🔥', hits: 3, dmgMul: 1.16, guaranteed: true,
      desc: 'Strike 3 times and keep your Heat. Each hit deals 25% more damage during a stir-fry.',
    },
    technique: {
      name: 'Wok Hei', kind: 'buff', ticks: 5, buff: { haste: 30 }, strike: { dmgMul: 1.27, professionGain: 1 },
      desc: 'Attack 30% faster for 3s. On hit, gain 1 extra Heat and extend an active stir-fry by 1.8s.',
    },
  },
  fisher: {
    summary: 'Fish and dive 50% faster. Hit one enemy to build Tension and stack up to 30 Barbed Hook bleeds. At 2 Tension, step back before Reel In or Prize Catch for extra damage.',
    Z: {
      id: 'flick_cast', name: 'Flick Cast', icon: '🎣', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Tension on hit. From 4 or more tiles away, also slow the enemy and weaken its attacks for 1.2s. Switching targets resets Tension.',
    },
    X: {
      id: 'reel_in', name: 'Reel In', icon: '🎣', dmgMul: 1.67, professionSpend: 0.12, professionPull: true,
      desc: 'Spend all Tension for 12% more damage per point. At 2 or more, pull a regular enemy 1 tile closer. Step back 1–2 tiles first for another 12% damage and a bleed. For 4s, later hits deal an extra 3% of this hit.',
    },
    C: {
      id: 'steady_footing', name: 'Steady Footing', icon: '🌊', kind: 'guard', cd: 11, guardTicks: 4, counter: 0.17, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take half damage and reflect 17% for 2.4s. Gain 1 extra Tension on hit, or 2 if the enemy is next to you.',
    },
    B: {
      id: 'prize_catch', name: 'Prize Catch', icon: '🐟', dmgMul: 3.25, guaranteed: true, professionSpend: 0.075, professionPull: true,
      desc: 'Restore 2% of your maximum life per Barbed Hook bleed already on the target, up to 12%. Spend all Tension for 7.5% more damage per point. At 2 or more, get the same pull and step-back bonuses as Reel In.',
    },
    technique: {
      name: 'Give Line', kind: 'buff', ticks: 5, buff: { lifesteal: 0.12 }, strike: { dmgMul: 1.27, slowTicks: 4 },
      desc: 'Heal for 12% of the damage you deal for 3s. Slow the target and weaken its attacks for 2.4s.',
    },
  },
  tailor: {
    summary: 'Build Stitches on one enemy. Use Unpick Seam to leave a loose thread for 6s. Use the thread once with Double Lining to heal or Seam Ripper for extra damage.',
    Z: {
      id: 'running_stitch', name: 'Running Stitch', icon: '🧵', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Stitch on hit, or 2 if the target has a loose thread. Switching targets resets your Stitches.',
    },
    X: {
      id: 'unpick_seam', name: 'Unpick Seam', icon: '🧵', dmgMul: 1.61, sunder: 0.04, professionSpend: 0.06, professionSunder: 0.024,
      desc: 'Leave a loose thread and weaken armour by 4% for 6s. Spend all Stitches. Each adds 6% damage and increases the armour break by 2.4 percentage points.',
    },
    C: {
      id: 'double_lining', name: 'Double Lining', icon: '🪡', cd: 11, kind: 'buff', ticks: 7, buff: { reduce: 0.3 }, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2s. Gain 1 extra Stitch on hit. If the target has a loose thread, use it to restore 9% of your maximum life. Its armour stays weakened.',
    },
    B: {
      id: 'seam_ripper', name: 'Seam Ripper', icon: '✂️', dmgMul: 3.34, guaranteed: true, sunder: 0.06,
      desc: 'Weaken armour by 6% for 6s and keep your Stitches. Tear a loose thread for 20% more damage and a 4s bleed. While the enemy bleeds, later hits deal an extra 5% of this hit.',
    },
    technique: {
      name: 'Mending Stitch', kind: 'buff', cd: 14, ticks: 5, buff: { mend: 0.025 }, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 2.5% of your maximum life every 0.6s while the 3s effect lasts. Gain 1 extra Stitch on hit and keep any loose thread.',
    },
  },
  delivery_rider: {
    summary: 'Ride your e-scooter and swing your delivery bag. Move 1–4 tiles between hits on the same enemy, then use Express Delivery to stun them and recover Momentum.',
    Z: {
      id: 'quick_drop', name: 'Quick Drop', icon: '📦', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Momentum on hit. Move 1–4 tiles between hits on the same enemy to gain 1 more and boost Express Delivery for 2.4s.',
    },
    X: {
      id: 'express_delivery', name: 'Express Delivery', icon: '📦', dmgMul: 1.78, professionSpend: 0.12,
      desc: 'Spend all Momentum for 12% more damage per point. Move 1–4 tiles between hits on this enemy to boost this attack. A boosted hit stuns for 1.2s and refunds up to 2 spent Momentum.',
    },
    C: {
      id: 'wet_weather_gear', name: 'Wet Weather Gear', icon: '🧥', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 }, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Raise your dodge chance by 35 percentage points for 3.6s. Heavy attacks halve this bonus. On hit, gain 1 extra Momentum and extend an active Express Delivery boost by 1.8s.',
    },
    B: {
      id: 'last_delivery', name: 'Scooter Duty', icon: '🛴', kind: 'passive', ride: { speed: 1.85, execute: .28, firstHit: .3 },
      desc: 'Always ride your e-scooter and move 85% faster. Your first strike on each enemy deals 30% more damage: nobody expects a delivery they never ordered. Your bag deals 28% more damage to enemies below 35% life. Hit a new enemy within 4.8s of a knockout to boost Express Delivery.',
    },
    technique: {
      name: 'Express Lane', kind: 'buff', ticks: 6, buff: { haste: 40 }, strike: { dmgMul: 1.27 },
      desc: 'Attack 40% faster for 3.6s. Hit an enemy to boost Express Delivery for 2.4s, even if you stand still.',
    },
  },
  tuition_teacher: {
    summary: 'Your hits build up to 5 Revision. Your subject is the spell you cast. Save it with Worked Example, then use Pop Quiz or Full Marks within 6s. Keep the same spell for 12% more damage or switch spells to get both subject bonuses.',
    Z: {
      id: 'worked_example', name: 'Worked Example', icon: '📗', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Revision on hit. Save this spell’s subject for 6s, replacing any saved subject. Pop Quiz or Full Marks uses it once.',
    },
    X: {
      id: 'pop_quiz', name: 'Pop Quiz', icon: '📝', dmgMul: 1.55, professionSpend: 0.08, professionRadius: 2,
      desc: 'Spend all Revision for 8% more damage per point. At 3 or more, also hit enemies within 2 tiles of the target. Apply your current spell’s subject bonus and use any saved subject.',
    },
    C: {
      id: 'study_break', name: 'Study Break', icon: '📚', kind: 'heal', healFrac: 0.13, cd: 19, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 13% of your maximum life. On hit, gain 1 extra Revision and reset your saved subject’s timer to 6s.',
    },
    B: {
      id: 'full_marks', name: 'Full Marks', icon: '⭐', dmgMul: 3.38, guaranteed: true,
      desc: 'Keep your Revision. At 5 Revision, this attack always scores a critical hit. Apply your current spell’s subject bonus and use any saved subject.',
    },
    technique: {
      name: 'Red-Pen Corrections', kind: 'attack', dmgMul: 1.28, sunder: 0.08, professionGain: 1,
      desc: 'Gain 1 extra Revision and weaken armour by 8% for 6s. If you have no subject saved, save this spell’s subject for 6s.',
    },
  },
  civil_servant: {
    summary: 'Use Log Case on an enemy, then block their attack with Service Counter to stamp the case. Use the stamp with Case Closed for a longer guard or Final Approval to reflect damage.',
    Z: {
      id: 'log_case', name: 'Log Case', icon: '💼', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 Resolve and open a case on this enemy for 7.2s. Block a damaging hit from them to stamp the case. Logging another enemy replaces it.',
    },
    X: {
      id: 'case_closed', name: 'Case Closed', icon: '💼', dmgMul: 1.67, guard: 2, professionSpend: 0.12,
      desc: 'Spend all Resolve for 12% more damage per point. Take half damage for 1.2s. If this enemy’s case is stamped, close it to guard for 3.6s instead.',
    },
    C: {
      id: 'service_counter', name: 'Service Counter', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 5, counter: 0.41,
      desc: 'Take half damage and reflect 41% for 3s. Block a damaging hit to gain 1 Resolve, or 2 for a heavy hit. Gain Resolve this way once every 0.6s.',
    },
    B: {
      id: 'final_approval', name: 'Final Approval', icon: '✔️', dmgMul: 3.52, guaranteed: true, guard: 3,
      desc: 'Keep your Resolve and take half damage for 1.8s. If this enemy’s case is stamped, close it to reflect 35% of incoming damage for 3.6s.',
    },
    technique: {
      name: 'File a Report', kind: 'attack', dmgMul: 1.3, sunder: 0.08, professionGain: 2,
      desc: 'Gain 2 Resolve and weaken armour by 8% for 6s. Stamp this enemy’s open case immediately, even if you haven’t blocked an attack.',
    },
  },
  policeman: {
    summary: 'Use Apprehend as an enemy prepares a heavy attack. Follow with Baton Check while they’re stunned to slow them. Use Clear the Square when several enemies attack you.',
    Z: {
      id: 'baton_check', name: 'Baton Check', icon: '🛡️', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Composure on hit. Hit a stunned enemy to slow them and weaken their attacks for 3s.',
    },
    X: {
      id: 'apprehend', name: 'Apprehend', icon: '🔗', dmgMul: 1.55, stun: 2, professionSpend: 0.09,
      desc: 'Stun the enemy for 2.4s. Spend all Composure for 9% more damage per point. Interrupt a heavy attack to score a critical hit and regain 2 Composure.',
    },
    C: {
      id: 'patrol_guard', name: 'Patrol Guard', icon: '🛡️', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.29, professionGain: 1 },
      desc: 'Take half damage for 2.4s. Gain 1 extra Composure on hit. Every 0.6s, you can earn 1 more by blocking a damaging hit, or 2 for a heavy hit.',
    },
    B: {
      id: 'clear_the_square', name: 'Clear the Square', icon: '⭐', dmgMul: 3.22, guaranteed: true,
      desc: 'Land a critical hit if your target is preparing a heavy attack. Stun up to 4 other attackers within 3 tiles for 1.2s. Take 10% less damage per enemy stunned for 3s. Keep your Composure.',
    },
    technique: {
      name: 'Clear the Way', kind: 'attack', dmgMul: 1.25, aoe: 1, professionGain: 1,
      desc: 'Hit enemies within 1 tile of your target and gain 1 extra Composure. If your main target is slowed, stun them for 1.2s.',
    },
  },
  ns_regular: {
    summary: 'Use Sighting Shot and stand still for 1.2s. Once your aim is steady, use Precision Fire for a critical hit or Section Burst to slow and weaken the enemy.',
    Z: {
      id: 'sighting_shot', name: 'Sighting Shot', icon: '🎯', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Focus on hit. Stand still for 1.2s to steady your aim on this enemy. Moving breaks your aim. Switching targets resets Focus.',
    },
    X: {
      id: 'precision_fire', name: 'Precision Fire', icon: '🔭', dmgMul: 1.61, pierce: 12, professionSpend: 0.09,
      desc: 'Pierce 12 points of armour and spend all Focus for 9% more damage per point. If your aim is steady, use it to guarantee a critical hit.',
    },
    C: {
      id: 'field_dressing', name: 'Field Dressing', icon: '🩹', kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 14% of your maximum life. On hit, gain 1 extra Focus and finish aiming instantly if you’ve started Sighting Shot.',
    },
    B: {
      id: 'section_burst', name: 'Section Burst', icon: '💥', hits: 3, dmgMul: 1.19, guaranteed: true,
      desc: 'Fire 3 shots and keep your Focus. Steady aim guarantees critical hits, adds 15% damage, slows the target and weakens its attacks for 3.6s. Firing uses up your aim.',
    },
    technique: {
      name: 'Mark the Target', kind: 'buff', ticks: 5, buff: { pierce: 12 }, strike: { dmgMul: 1.3, professionGain: 1 },
      desc: 'Gain 12 armour pierce for 3s. On hit, gain 1 extra Focus and steady your aim immediately.',
    },
  },
};
