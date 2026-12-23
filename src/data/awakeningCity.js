// Keep these indices aligned with saves, CITY_KITS and tools/art/awaken-city.mjs.
export const CITY_PATHS = {
  tuition_teacher: [
    ['Chief Examiner', 'Red Ink Reckoning', '#d7345c'],
    ['Speed Reader', 'Flying Pages', '#238fc5'],
    ['Study Mentor', 'Circle of Distinction', '#9161c8'],
  ],
  civil_servant: [
    ['Principal Registrar', 'Binding Seal', '#bd3857'],
    ['Dispatch Officer', 'Express Clearance', '#1696ad'],
    ['Permanent Secretary', 'The Red Box', '#b93738'],
  ],
  policeman: [
    ['Patrol Commander', 'Lion’s Call', '#e29021'],
    ['Traffic Marshal', 'Green Corridor', '#14ad83'],
    ['Community Warden', 'Precinct Guard', '#4973ca'],
  ],
  ns_regular: [
    ['Parade Commander', 'Thunderous Salute', '#dc5633'],
    ['Scout Leader', 'Dawn Advance', '#299e78'],
    ['Camp Quartermaster', 'Full Resupply', '#6b993d'],
  ],
  unemployed: [
    ['Storm Chaser', 'Rain Check', '#8660da'],
    ['Gig Worker', 'Odd Job Jackpot', '#e68c1f'],
    ['Void Deck Sage', 'Sheltered Rest', '#219e92'],
  ],
  firefighter: [
    ['Blaze Breaker', 'Flash Flood', '#e54728'],
    ['Ladder Runner', 'Rapid Ascent', '#208fcd'],
    ['Rescue Captain', 'Firebreak', '#ea8c16'],
  ],
  staff_nurse: [
    ['Pulse Specialist', 'Heart Surge', '#df3469'],
    ['Triage Nurse', 'Code Blue', '#268ad2'],
    ['Ward Sister', 'Bedside Vigil', '#d08822'],
  ],
  estate_technician: [
    ['Grid Engineer', 'Overload', '#cf7523'],
    ['Lift Mechanic', 'Express Lift', '#348dc0'],
    ['Maintenance Chief', 'Block Fortification', '#189884'],
  ],
  bus_captain: [
    ['Depot Chief', 'Double Decker', '#ce314a'],
    ['Express Driver', 'Overtaking Lane', '#1b9c92'],
    ['Night Rider', 'Homeward Bound', '#7466d7'],
  ],
  grab_driver: [
    ['Airport Express', 'Terminal Dash', '#0a9564'],
    ['Heartland Shuttle', 'Neighbourhood Loop', '#ed9a28'],
    ['Night Shift', 'Midnight Detour', '#5865d9'],
  ],
  barber: [
    ['Master Barber', 'Grand Opening', '#d94859'],
    ['Fade Artist', 'Lightning Part', '#2f98b9'],
    ['Spa Stylist', 'Hot Towel', '#259981'],
  ],
  florist: [
    ['Rose Conjurer', 'Thornfall', '#ce2b5c'],
    ['Orchid Dancer', 'Petal Waltz', '#b149cc'],
    ['Lotus Keeper', 'Pond of Peace', '#159bb1'],
  ],
  wildlife_rescuer: [
    ['Hornbill Keeper', 'Canopy Crash', '#de7224'],
    ['Swift Trainer', 'Cloud Relay', '#377cc9'],
    ['Panda Guardian', 'Bamboo Haven', '#3ea558'],
  ],
  social_influencer: [
    ['Trendsetter', 'Viral Wave', '#de3d84'],
    ['Reel Editor', 'Jump Cut', '#8b56d4'],
    ['Community Manager', 'Friends Only', '#219eac'],
  ],
  financial_advisor: [
    ['Bull Market Baron', 'Record High', '#db7a26'],
    ['Day Trader', 'Closing Bell', '#15a680'],
    ['Wealth Protector', 'Rainy Day Fund', '#d86285'],
  ],
};

// Skill pair (T = class technique), passive, two finisher bonuses, hit condition
// and two rewards. Each entry follows the illustration at the same index.
export const CITY_KITS = {
  tuition_teacher: [
    ['TX', 'pierce', 'crit', 'critDmg', 'marked', 'surge', 'resource'], // Red-Pen Corrections marks a mistake. Pop Quiz exploits it and returns Revision.
    ['ZT', 'haste', 'dmg', 'pierce', 'stocked', 'splash', 'cdT'], // Worked Example banks Revision so the next correction can reach a second pupil.
    ['XC', 'lifesteal', 'reduce', 'haste', 'repeat', 'cdC', 'ward'], // Follow Pop Quiz with Study Break. Revisit the same foe to earn another break sooner.
  ],
  civil_servant: [
    ['TZ', 'critDmg', 'pierce', 'dmg', 'marked', 'stun', 'charge'], // File a Report before Log Case to put a marked foe on hold.
    ['XZ', 'haste', 'dodge', 'crit', 'basic', 'resource', 'cdX'], // Log the next case straight after closing one. A regular swing replenishes Resolve.
    ['TC', 'thorns', 'reduce', 'lifesteal', 'guard', 'resource', 'ward'], // File a Report, then attack behind Service Counter to bank Resolve for Final Approval.
  ],
  policeman: [
    ['CT', 'reduce', 'dmg', 'thorns', 'guard', 'splash', 'sunder'], // Use Clear the Way while Patrol Guard holds to break the front rank.
    ['XT', 'pierce', 'haste', 'dodge', 'fresh', 'chill', 'cdT'], // Apprehend one foe, then Clear the Way through a fresh group to slow its advance.
    ['ZC', 'lifesteal', 'reduce', 'pierce', 'counter', 'heal', 'cdC'], // Baton Check builds Composure. Answer an incoming blow to bring Patrol Guard back sooner.
  ],
  ns_regular: [
    ['ZX', 'pierce', 'critDmg', 'haste', 'repeat', 'resource', 'cdX'], // Sighting Shot sets up Precision Fire. Stay on target to recover Focus.
    ['TZ', 'dodge', 'crit', 'dmg', 'far', 'bleed', 'extend'], // Mark the Target before a distant Sighting Shot to prolong Dawn Advance.
    ['XC', 'crit', 'lifesteal', 'reduce', 'skill', 'resource', 'charge'], // Spend Focus on Precision Fire, then use Field Dressing to replenish two reserves.
  ],
  unemployed: [
    ['CX', 'thorns', 'pierce', 'crit', 'marked', 'chill', 'cdB'], // Take Shelter funds Make It Work. A follow-up on broken armour brings the storm closer.
    ['ZT', 'crit', 'haste', 'lifesteal', 'stocked', 'charge', 'cdT'], // Build Ingenuity with Umbrella Jab to get more mileage out of Patch Job.
    ['TC', 'reduce', 'thorns', 'haste', 'guard', 'heal', 'extend'], // Patch Job starts recovery. A hit under Take Shelter keeps Sheltered Rest going.
  ],
  firefighter: [
    ['TX', 'dmg', 'haste', 'pierce', 'chilled', 'splash', 'resource'], // Cool the Hotspot supplies the three Pressure for a wide Sweep and a refill.
    ['ZC', 'haste', 'dodge', 'crit', 'move', 'charge', 'cdC'], // Build Pressure with Nozzle Pulse, then reposition in Protective Gear to reset faster.
    ['CT', 'reduce', 'lifesteal', 'thorns', 'counter', 'ward', 'cdT'], // Follow Protective Gear with Cool the Hotspot. Answer a hit to protect the next rescue.
  ],
  staff_nurse: [
    ['ZX', 'lifesteal', 'crit', 'dmg', 'healthy', 'cdX', 'charge'], // Build Readiness with Dressing Toss. Staying healthy rewards frequent use of Stabilise.
    ['ZT', 'haste', 'reduce', 'pierce', 'hurt', 'heal', 'cdT'], // Pair Dressing Toss with Triage Screen for an emergency heal when life runs low.
    ['CZ', 'thorns', 'haste', 'lifesteal', 'basic', 'ward', 'cdC'], // First Aid and Dressing Toss stock Readiness. A regular cast protects you between treatments.
  ],
  estate_technician: [
    ['TX', 'thorns', 'critDmg', 'crit', 'marked', 'splash', 'stun'], // Preventive Maintenance exposes a fault. Loosen Fittings triggers a local overload.
    ['XZ', 'pierce', 'haste', 'dmg', 'double', 'cdX', 'charge'], // Exploit Loosen Fittings with Spanner Tap and a follow-up to cycle the lift faster.
    ['TC', 'reduce', 'thorns', 'pierce', 'guard', 'heal', 'cdC'], // Stack Safety Check over the reflection from Preventive Maintenance for a guarded repair.
  ],
  bus_captain: [
    ['TX', 'dmg', 'reduce', 'haste', 'double', 'splash', 'cdX'], // Door Chime stops a foe for U-turn. A second hit catches another passenger.
    ['ZX', 'crit', 'dodge', 'pierce', 'switch', 'resource', 'stun'], // Take a Smooth Turn into U-turn, then change targets to regain Control.
    ['CT', 'thorns', 'crit', 'lifesteal', 'skill', 'ward', 'cdC'], // Sound Door Chime after Brake Check to cover the interval between stops.
  ],
  grab_driver: [
    ['ZX', 'pierce', 'critDmg', 'dmg', 'repeat', 'surge', 'cdX'],
    ['TX', 'haste', 'pierce', 'crit', 'chilled', 'resource', 'splash'],
    ['ZC', 'dodge', 'lifesteal', 'reduce', 'dodge', 'ward', 'cdC'],
  ],
  barber: [
    ['XZ', 'critDmg', 'haste', 'pierce', 'wounded', 'sunder', 'resource'], // Quick Snip follows the wound from Close Shave and restores Precision.
    ['ZT', 'crit', 'dmg', 'critDmg', 'execute', 'surge', 'cdT'], // Save the Precision from Quick Snip for a late Detail Cut against a weakened foe.
    ['XC', 'dodge', 'lifesteal', 'haste', 'dodge', 'heal', 'cdC'], // Evade with Cape Flick while Close Shave rewards repeated cuts.
  ],
  florist: [
    ['TZ', 'thorns', 'haste', 'crit', 'wounded', 'splash', 'extend'], // Petal Toss strikes the wound from Thorn Arrangement and scatters thorns.
    ['ZX', 'haste', 'dodge', 'dmg', 'move', 'resource', 'cdX'], // Reposition after Petal Toss and Bouquet Burst to gather the next arrangement.
    ['CT', 'lifesteal', 'reduce', 'thorns', 'counter', 'chill', 'heal'], // Fresh Arrangement heals first. Answer a hit during Thorn Arrangement to slow the foe.
  ],
  wildlife_rescuer: [
    ['ZT', 'pierce', 'reduce', 'critDmg', 'close', 'sunder', 'stun'], // Net Cast builds the Patience for Rescue Line to pull a foe into close range.
    ['XZ', 'haste', 'pierce', 'dodge', 'switch', 'resource', 'ward'], // Net Cast follows Soft Capture. Changing targets grants starter Patience on the next foe.
    ['TC', 'reduce', 'thorns', 'lifesteal', 'guard', 'cdT', 'chill'], // Pull with Rescue Line, then strike in Field Gloves to slow the approaching foe.
  ],
  social_influencer: [
    ['TX', 'critDmg', 'crit', 'haste', 'marked', 'charge', 'splash'], // Use Close-Up before Going Viral. A follow-up on exposed armour spreads the trend.
    ['ZT', 'haste', 'critDmg', 'pierce', 'chilled', 'surge', 'cdT'], // Follow Ring Light Flash with Close-Up before its brief slow wears off.
    ['XC', 'dodge', 'reduce', 'dmg', 'repeat', 'ward', 'resource'], // After Going Viral, follow Sponsored Content with a repeat hit to rebuild Hype.
  ],
  financial_advisor: [
    ['ZX', 'dmg', 'critDmg', 'crit', 'repeat', 'extend', 'resource'], // Follow Dollar-Cost Averaging with Compound Interest and hold the same investment.
    ['XZ', 'haste', 'pierce', 'dodge', 'stocked', 'charge', 'cdX'], // Cash out Compound Interest, then reinvest with Dollar-Cost Averaging for a shorter cycle.
    ['CT', 'reduce', 'lifesteal', 'haste', 'hurt', 'ward', 'cdT'], // Diversify before Emergency Fund. Remaining below the life threshold adds insurance.
  ],
};
