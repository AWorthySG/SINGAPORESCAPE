// An optional opening quest, independent of the main story.
export const FIRST_JOURNEY_TITLE = 'A First Day in Kampong Glam';
export const FIRST_JOURNEY_PLACES = ['Bukit Timah', 'MacRitchie Reservoir', 'Chinatown'];
const ROUTES = new Set(['combat', 'gather']);
const STEPS = ['field', 'bank', 'explore'];
export const FIRST_JOURNEY_REWARD = 250;
export const journeyStep = phase => Math.max(1, STEPS.indexOf(phase) + 1);

// A pause never stores a reward or an automatic destination. An older
// skipped save has no checkpoint and can opt into the offer again.
function pauseRecord(route, step) {
  return ROUTES.has(route) && STEPS.includes(step)
    ? { phase: 'skipped', route, paused: step }
    : { phase: 'skipped' };
}

export function loadFirstJourney(game, raw) {
  if (!raw || typeof raw !== 'object') return;
  const route = raw.route;
  const phase = raw.phase;
  if (phase === 'skipped') {
    game.firstJourney = pauseRecord(route, raw.paused);
    return;
  }
  if (!ROUTES.has(route) || !['field', 'bank', 'explore', 'done'].includes(phase)) {
    game.firstJourney = { phase: 'offer' };
    return;
  }
  game.firstJourney = {
    phase, route,
    baseline: Number.isFinite(raw.baseline) ? Math.max(0, raw.baseline) : 0,
  };
  if (FIRST_JOURNEY_PLACES.includes(raw.destination)) game.firstJourney.destination = raw.destination;
}

const progress = (game, route) => route === 'combat' ? game.kills.rat || 0 : game.skills.xp.woodcutting || 0;

function change(game) {
  game.saveSoon = true;
  game.bus.emit('firstjourney', game.firstJourney.phase);
}

export function chooseFirstJourney(game, route) {
  if (!game.jobClass || !ROUTES.has(route) || (game.firstJourney && game.firstJourney.phase !== 'offer')) return false;
  game.firstJourney = { phase: 'field', route, baseline: progress(game, route) };
  change(game);
  return true;
}

export function skipFirstJourney(game) {
  const j = game.firstJourney;
  if (j?.phase === 'done' || j?.phase === 'skipped') return;
  game.firstJourney = pauseRecord(j?.route, j?.phase);
  change(game);
}

export function resumeFirstJourney(game) {
  const j = game.firstJourney;
  if (!game.jobClass || j?.phase !== 'skipped') return false;
  const { route, paused } = pauseRecord(j.route, j.paused);
  game.firstJourney = paused
    ? { phase: paused, route, baseline: progress(game, route) }
    : { phase: 'offer' };
  change(game);
  return true;
}

export function updateFirstJourney(game, banked = false) {
  const j = game.firstJourney;
  if (!j || !game.player.alive) return;
  if (j.phase === 'field' && progress(game, j.route) > j.baseline) {
    j.phase = 'bank';
    change(game);
  }
  if (j.phase === 'bank' && banked) {
    j.phase = 'explore';
    change(game);
  }
  if (j.phase === 'explore' && j.destination && game.currentZoneName === j.destination) {
    j.phase = 'done';
    const qty = FIRST_JOURNEY_REWARD;
    const carried = game.inventory.add('coins', qty);
    if (carried < qty) game.bank.deposit('coins', qty - carried);
    game.msg(`${FIRST_JOURNEY_TITLE} complete. You earned ${qty} coins.`, 'level');
    change(game);
  }
}

export function chooseFirstDestination(game, name) {
  const j = game.firstJourney;
  if (j?.phase !== 'explore' || !FIRST_JOURNEY_PLACES.includes(name)) return false;
  if (game.currentZoneName !== name) {
    const zone = game.world.zones.find(z => z.name === name);
    if (!zone) return false;
    // The middle of MacRitchie is deep water, beyond the five-tile
    // search for dry ground. Its station marks the eastern shore in
    // both layouts. Use it as a waypoint with the usual travel rules.
    const point = name === 'MacRitchie Reservoir' ? game.world.station('macritchie') : {
      x: Math.floor((zone.x0 + zone.x1) / 2), y: Math.floor((zone.y0 + zone.y1) / 2),
    };
    const tile = point && game._nearestFree(point.x, point.y);
    // Never store a failed route or send a new player to the wrong district.
    if (!tile || game.world.zoneAt(tile.x, tile.y)?.name !== name || !game.travelToTile(tile)) return false;
  }
  j.destination = name;
  change(game);
  updateFirstJourney(game);
  return true;
}

export function firstJourneyGoal(game) {
  const j = game.firstJourney;
  if (!game.jobClass || !j || j.phase === 'done' || j.phase === 'skipped') return null;
  const detail = {
    offer: ['Choose combat or gathering to help out in Kampong Glam.', 'Pick a task'],
    field: j.route === 'combat' ? ['Defeat a rat and take the loot to the bank.', 'Hunt a rat'] : ['Chop a tree and take the logs to the bank.', 'Find a tree'],
    bank: ['Deposit one item or a coin at the bank.', 'Go to bank'],
    explore: [j.destination ? `Travel to ${j.destination}.` : `Visit a district to earn ${FIRST_JOURNEY_REWARD} coins.`, 'Explore'],
  }[j.phase];
  return { key: `journey:${j.phase}:${j.destination || ''}`, kind: 'journey', step: journeyStep(j.phase), icon: '✦', title: FIRST_JOURNEY_TITLE, text: detail[0], go: detail[1] };
}
