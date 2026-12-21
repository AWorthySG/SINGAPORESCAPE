// One global clock across the public island and private meetups. The hall
// owns the scores and uses server time for the changing calls for help.
export const CALL_PERIOD = 20 * 60 * 1000;
export const CALL_DURATION = 8 * 60 * 1000;
export const CALL_TARGET = 800;
export const JOBS = [
  ['Defend', 'Break the charge', 'skill-attack'],
  ['Repair', 'Brace the sea wall', 'skill-construction'],
  ['Fish', 'Haul in supplies', 'skill-fishing'],
  ['Cook', 'Serve the rescue crew', 'skill-cooking'],
];
export const INCIDENTS = [
  ['Marina Bay', 'marina_bay', 'The Merlion surge', 'A wave is breaking over the promenade.'],
  ['MacRitchie Reservoir', 'macritchie', 'Hydra at the reservoir', 'The trail crew needs help at the water’s edge.'],
  ['Chinatown', 'chinatown', 'Lantern rescue', 'A gust has carried burning lanterns into the market.'],
];
// These three stops sit in fixed districts, independent of the generated
// streets. Keep the coordinates aligned with transport.js and worldlayout.js.
export const CALL_STOPS = { marina_bay: [549, 404], macritchie: [490, 257], chinatown: [491, 387] };
export const CALL_RADIUS = 12;
export function atResponse(incident, pose) {
  const [x, y] = CALL_STOPS[incident[1]];
  return !!pose && Math.hypot(pose.x - x, pose.y - y) <= CALL_RADIUS;
}
export function responseClock(now) {
  const id = Math.floor(now / CALL_PERIOD);
  const start = id * CALL_PERIOD, ends = start + CALL_DURATION;
  const phase = Math.floor((now - start) / 12000);
  return { id, active: now < ends, ends, next: start + CALL_PERIOD, change: start + (phase + 1) * 12000,
    focus: (phase + id) % JOBS.length, incident: INCIDENTS[id % INCIDENTS.length] };
}
