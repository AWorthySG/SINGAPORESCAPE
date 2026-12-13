// XP-only drills at real island sites. Practice uses the same clock as the
// manual activities. It never submits a performance, order, passage or photo.
import { LANDINGS, LOOMS, PATTERNS, STAGES } from '../data/islandlife.js';
import { PHOTO_WALKS } from '../data/photowalks.js';
import { PIANO_SCORES } from '../data/piano.js';
import { SAILING_PRACTICE } from '../data/sailing.js';
import { TEXTILE_PROJECTS } from '../data/textiles.js';
import { earnIslandPractice, islandReady, islandSiteTile, nearIslandSite } from './islandlife.js';
import { islandClock, musicPaceMs, PHOTO_STOP_MS, pianoScoreXp, sailingPaceMs, scoreBeats, textilePaceMs } from './islandxp.js';

const FIXTURES = { sailing: 'sailing_landing', music: 'busker_stage', textile_arts: 'batik_loom' };
const blocked = (hint) => ({ action: 'Check practice', blocked: true, hint, detail: 'Practice will not start here.' });
const eligible = (game, level, activity, site) => level >= activity.level && level >= (site.level || 1)
  && (!activity.requires || game.islandLife?.voyages?.includes(activity.requires));

function practiceTarget(game, skill, site) {
  const world = game.world;
  const { x, y } = islandSiteTile(world, site);
  if (skill !== 'photography') {
    if (world.objectAt(x, y)?.objId !== FIXTURES[skill]) return null;
    return { x, y, def: { name: site.name } };
  }
  // A landmark's authored centre can be inside the building. Pick an open
  // camera position whose adjacent tiles are still within the framing range.
  for (let r = 0; r < site.range; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || world.isBlocked(x + dx, y + dy)) continue;
      return { x: x + dx, y: y + dy, def: { name: site.name } };
    }
  }
  return null;
}

/** Choose the best unlocked base rate, breaking ties by proximity. */
export function islandAutoPlan(game, skill) {
  if (!islandReady(game)) return blocked('Return to safety before practising.');
  const level = game.skills.level(skill);
  let best = null;
  function consider(activity, site, paceMs, baseXp, name) {
    if (!eligible(game, level, activity, site) || !(baseXp > 0)) return;
    const rate = baseXp / paceMs;
    if (best && rate < best.rate) return;
    const target = practiceTarget(game, skill, site);
    if (!target) return;
    const distance = Math.max(Math.abs(game.player.x - target.x), Math.abs(game.player.y - target.y));
    if (best && rate === best.rate && distance >= best.distance) return;
    best = { skill, activity, site, target, paceMs, baseXp, rate, distance, name };
  }
  if (skill === 'sailing') {
    for (const route of SAILING_PRACTICE) {
      consider(route, LANDINGS[route.from], sailingPaceMs(route.legs.length), route.xp, route.name);
    }
  } else if (skill === 'photography') {
    for (const walk of PHOTO_WALKS) {
      for (const stop of walk.stops) consider(walk, stop, PHOTO_STOP_MS, walk.xp / walk.stops.length, 'Framing practice');
    }
  } else if (skill === 'music') {
    // Every piano score has the same base XP per beat of practice time. A
    // beginner can rehearse at a public stage without learning a busking tune.
    const score = PIANO_SCORES[0];
    const pace = musicPaceMs(scoreBeats(score), score.bpm);
    const xp = pianoScoreXp(game, score);
    for (const stage of STAGES) consider(score, stage, pace, xp, 'Piano rehearsal');
  } else if (skill === 'textile_arts') {
    // Trace the pattern on a reusable sample. Large designs need Chinatown's
    // workshop. The one-off market sampler still belongs to the manual lesson.
    for (const pattern of PATTERNS) for (const loom of LOOMS) {
      consider(pattern, loom, textilePaceMs(1, game), pattern.xp, pattern.name + ' tracing');
    }
    for (const project of TEXTILE_PROJECTS) if (!project.free) {
      consider(project, LOOMS[1], textilePaceMs(project.steps.length, game), project.xp, project.name + ' tracing');
    }
  }
  if (!best) return blocked('No practice site is available for this skill.');
  return {
    ...best, action: 'Practise', hint: best.name + ' at ' + best.site.name,
    detail: 'Free XP practice · ' + (best.paceMs / 1000).toFixed(1) + 's minimum · No supplies or daily rewards.',
  };
}

/** Start the timer only on arrival. At most one completed drill can be paid
 * in a tick, even after a pause or when the skill has bonus gathering rolls. */
export function tickIslandAuto(game, action) {
  const { player } = game;
  if (player.action !== action) return;
  const { skill, plan, obj } = action;
  if (!game.autoGather || !islandReady(game) || player.isMoving || !plan?.target || plan.skill !== skill
    || !obj || !nearIslandSite(player, plan.target, 1) || !nearIslandSite(obj, plan.target, 0)
    || !eligible(game, game.skills.level(skill), plan.activity, plan.site)
    || (skill !== 'photography' && game.world.objectAt(obj.x, obj.y)?.objId !== FIXTURES[skill])
    || (skill === 'photography' && (game.world.isBlocked(obj.x, obj.y)
      || !nearIslandSite(player, islandSiteTile(game.world, plan.site), plan.site.range)))) {
    player.clearAction();
    return;
  }
  const now = islandClock(game);
  if (action.startedAt == null || now < action.startedAt) action.startedAt = now;
  if (now - action.startedAt < plan.paceMs) return;
  action.startedAt = now;
  const xp = skill === 'music' ? pianoScoreXp(game, plan.activity) : plan.baseXp;
  earnIslandPractice(game, skill, 'drill:' + skill, xp, {
    record: false, paceMs: plan.paceMs, message: plan.name + ' complete.',
  });
  if (skill === 'textile_arts' || skill === 'photography') {
    const [id, prop] = skill === 'photography' ? ['photo_snap', 'basic_camera_rig'] : ['batik_draw', 'batik_canting'];
    game.bus?.emit('skillpose', { id, prop, target: obj, duringWork: true, action });
  }
}
