// One deliberate press, kept on this device only. A room or practice match
// still receives an ordinary input edge, with the chosen direction at cast time.
import { canLiveCast, liveAim } from '../arena/liveCombat.js';
import { lockedSkillAim } from '../arena/liveLock.js';

export const FOLLOW_WINDOW = 650;

// A tap records the rival. A drag records the stick direction at release
// so that a later mouse move or a change of lock cannot turn that cast.
export function buttonAim(state, seat, key, locked, manual, dragged) {
  if (!dragged && locked && key !== 'G') {
    const aimed = lockedSkillAim(state, seat, key, locked.seat);
    if (aimed) return aimed;
  }
  return { ax: manual.ax, ay: manual.ay };
}

export function followAim(state, seat, next, locked, manual, lockOn) {
  const { key, direction } = next;
  if (direction?.seat != null) {
    if (!lockOn) return manual;
    const fresh = lockedSkillAim(state, seat, key, direction.seat);
    // Don't spend an offensive skill on an enemy who has disappeared.
    // Self buffs and retreats can still use the original facing.
    return fresh || (liveAim(state, seat, key).attack ? null : direction);
  }
  if (direction) return direction;
  return key === 'Z' && lockOn ? locked : manual;
}

export function canFollow(f, key, now, lock = false) {
  const cast = f.cast;
  return !!cast && key !== 'G' && key !== cast.key && !f.outAt
    && now < cast.end && ((lock && cast.key === 'Z') || cast.end - now <= FOLLOW_WINDOW)
    && canLiveCast(f, key, cast.end);
}

// A manual skill pressed just after a locked attack may beat the room's
// acknowledgement. Keep that press until the basic is confirmed, then use
// the normal follow-up rules. Guard always goes straight through.
export function afterLockedBasic(f, key, now, waitingUntil) {
  if (key === 'G' || key === 'Z' || now >= waitingUntil || f.outAt ||
      !canLiveCast(f, 'Z', now) || !canLiveCast(f, key, now)) return null;
  return { key, from: 'Z', pending: true, at: waitingUntil };
}

// The original cast can disappear from a snapshot just as recovery ends.
// A different cast means that the opening was interrupted. Never retry a
// missed input when a lagging tab catches up with the match.
export function followState(f, next, now) {
  if (f.outAt || f.hp <= 0 || now > next.at + 150) return 'drop';
  if (next.pending) {
    if (!f.cast || f.cast.end <= now) {
      if (now < next.at) return 'wait';
      return canLiveCast(f, next.key, now) ? 'send' : 'drop';
    }
    if (f.cast.key !== 'Z' || !canFollow(f, next.key, now, true)) return 'drop';
    next.pending = false;
    next.start = f.cast.start;
    next.at = f.cast.end;
  }
  if (f.cast ? f.cast.start !== next.start || f.cast.key !== next.from : f.last !== next.from) return 'drop';
  if (now < next.at) return 'wait';
  return canLiveCast(f, next.key, now) ? 'send' : 'drop';
}

// Examples drawn from the Arena kits. The HUD suggests alternatives, never
// picks a skill. Marks, spacing and actual hits still decide the result.
export const FOLLOW_UPS = {
  rogue: ['C', { X: 'Dash from hiding', B: 'Pierce from hiding' }],
  swordsman: ['C', { Z: 'Stronger riposte', B: 'Pierce a block' }],
  corsair: ['Z', { X: 'Pierce after port', C: 'Heal with Tide' }],
  paladin: ['T', { C: 'Heal with Devotion', B: 'Pierce with Devotion' }],
  knight: ['C', { X: 'Push back', B: 'Expose armour' }],
  berserker: ['X', { C: 'Recover life', B: 'Spend Enraged' }],
  juggernaut: ['C', { X: 'Block with Weight', T: 'Pierce while braced' }],
  gladiator: ['X', { C: 'Heal with Ovation', B: 'Spend Ovation' }],
  lancer: ['X', { C: 'Root an approach', B: 'Pierce an approach' }],
  brawler: ['Z', { X: 'Renew the burn', C: 'Heal against burn' }],
  samurai: ['T', { Z: 'Spend Opening', X: 'Keep Opening' }],
  halberdier: ['T', { X: 'Root after hook', B: 'Spend Leverage' }],
  monk: ['X', { T: 'Recover and fill Chi', B: 'Spend Chi' }],
  merchant: ['Z', { X: 'Hire with 2 Coins', C: 'Drain with 1 Coin' }],
  archer: ['T', { X: 'Move to pierce', B: 'Punish a root' }],
  ranger: ['X', { Z: 'Pierce at Full draw', B: 'Spend Draw' }],
  pistoler: ['T', { X: 'Fire up to 3', Z: 'Load another round' }],
  sniper: ['X', { T: 'Pin in scope', B: 'Hold at range' }],
  ninja: ['X', { Z: 'Clone strike', C: 'Clone block' }],
  wizard: ['Z', { X: 'Burst rune', T: 'Keep rune and heal' }],
  sorcerer: ['Z', { C: 'Heal with Hex', T: 'Root with Hex' }],
  priest: ['X', { C: 'Blessed heal', B: 'Blessed pierce' }],
  zealot: ['X', { C: 'Heal against burn', B: 'Spend Fervour' }],
  dancer: ['C', { Z: 'Approach for Rhythm', X: 'Approach to root' }],

  hawker: ['X', { C: 'Serve stir-fry', B: 'Finish stir-fry' }],
  fisher: ['Z', { X: 'Retreat and reel', B: 'Heal with hook' }],
  tailor: ['X', { C: 'Mend loose thread', B: 'Tear loose thread' }],
  delivery_rider: ['Z', { X: 'Reverse course', C: 'Retreat to block' }],
  tuition_teacher: ['Z', { X: 'Punish same step', T: 'Punish new step' }],
  civil_servant: ['Z', { C: 'Block and stamp', T: 'Stamp past Guard' }],
  policeman: ['X', { Z: 'Expose rooted foe', T: 'Push away' }],
  ns_regular: ['T', { X: 'Spend Focus', B: 'Root marked foe' }],
  unemployed: ['C', { X: 'Rust with rain', B: 'Heal with rain' }],
  firefighter: ['T', { X: 'Blast rooted foe', C: 'Push and block' }],
  staff_nurse: ['B', { T: 'Use dressing', X: 'Heal below half' }],
  estate_technician: ['T', { Z: 'Remove bolt', B: 'Pierce exposed foe' }],
  bus_captain: ['Z', { X: 'Spend stop to pull', C: 'Add a stop' }],
  grab_driver: ['Z', { X: 'Drop off and push', C: 'Block for Fare' }],
  barber: ['Z', { C: 'Build on burn', B: 'Close cuts' }],
  florist: ['Z', { X: 'Spend orchid', C: 'Add jasmine' }],
  wildlife_rescuer: ['Z', { C: 'Tighten net', X: 'Collect tight net' }],
  social_influencer: ['T', { C: 'Block with viewers', B: 'End stream' }],
  financial_advisor: ['X', { T: 'Withdraw to heal', B: 'Spend savings' }],
  property_agent: ['C', { X: 'Root on site', T: 'Expose on site' }],
  middle_manager: ['X', { C: 'Heal per task', B: 'Strike per task' }],
  startup_founder: ['X', { C: 'Rebuild Runway', B: 'Cash offer' }],
  personal_trainer: ['X', { C: 'Rest to heal', B: 'Rest for two kicks' }],
  kopitiam_barista: ['Z', { C: 'Add a cup', X: 'Serve at 3 or 5' }],
  mrt_controller: ['T', { X: 'Red to root', B: 'Red to block' }],
  queue_marshal: ['C', { Z: 'Build on line', B: 'Sweep on line' }],
  durian_seller: ['T', { X: 'Split now', Z: 'Build Ripeness' }],
  wedding_emcee: ['Z', { T: 'Add a new toast', B: 'Finish toast' }],
  carpark_attendant: ['T', { C: 'Mark overdue', X: 'Collect if still' }],
  karung_guni: ['G', { C: 'Salvage part', T: 'Recycle to heal' }],
  event_photographer: ['Z', { X: 'Change range to hit harder', T: 'Change range to pierce' }],
  bubble_tea_barista: ['C', { X: 'Serve Less ice', T: 'Prepare Extra ice' }],
  karaoke_host: ['T', { X: 'Pierce on beat', C: 'Root on beat' }],
};
