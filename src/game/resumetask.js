import { legacyWaterId } from '../data/objects.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { QUESTS } from '../data/quests.js';
import { classJobLine, isClassJob } from './classquests.js';
import { canQueueQuest } from './questOrder.js';
import { validGatherArea } from './gatherarea.js';
import { GATHER_SKILL } from './gathering.js';
import { PICK_SKILLS } from './skillguide.js';

// Save a destination, not an in-flight action or a reference to a creature.
const WORK = new Set(['tree', 'rock', 'fishing', 'farm', 'dive', 'dig', 'forage', 'garden', 'reclaim']);

const copyArea = ({ x, y, radius }) => ({ x, y, radius });

// During a walk the new target can differ from the last node worked. A
// manual click has no area and must never inherit the previous round's one.
export function captureGatherRound(game) {
  if (!game.autoGather || game.autoGatherBest || game.autoQuest || game.autoBattle || game._autoLife?.fieldFind) return null;
  const action = game.player.action, job = game._autoLife;
  const active = action?.obj && Object.hasOwn(GATHER_SKILL, action.type);
  if (action && !active && action.type !== 'attack') return null;
  if (action?.releaseCatch || action?.contest || action?.obj?.worldEvent) return null;
  const area = active ? action.gatherArea : job?.area;
  const skill = active ? GATHER_SKILL[action.type] : job?.picks;
  const id = active ? action.obj.objId : job?.objId;
  if (!area || !skill || !game.gatherPicks.has(id) || !validGatherArea(game.world, area)) return null;
  return { kind: 'gather', skill, area: copyArea(area) };
}

export function captureResumeTask(game) {
  const p = game.player;
  if (!p.alive || game.waves?.active || game._respawnAt) return null;
  const obj = p.action?.obj;
  // World events disappear on reload, along with their walking and gathering targets.
  if (game.worldEvents?.ownsTravel?.() || obj?.worldEvent) return null;
  // A walk, hunt or gathering spot can be only one leg of the selected
  // queue. Offer to resume the whole order, never the incidental activity.
  const head = game.autoQuestQueue?.[0];
  if (game.autoQuest && head && game.autoQuestId !== 'slayer') {
    return canQueueQuest(game, head) ? { kind: 'quest', id: head, queued: true } : null;
  }
  // The limited trip belongs to this session, including its approach and
  // any wait for regrowth. Do not offer the location as ordinary work.
  if (game._autoLife?.fieldFind) return null;
  const round = captureGatherRound(game);
  if (round) return round;
  if (obj && WORK.has(obj.def?.type) && !obj.depleted) return { kind: 'work', x: obj.x, y: obj.y, id: obj.objId };
  const dest = p.path?.at(-1);
  if (dest && !p.action) return { kind: 'walk', x: dest.x, y: dest.y };
  if (game.autoQuestId && game.quests[game.autoQuestId]?.state === 'active' && canQueueQuest(game, game.autoQuestId)) {
    return { kind: 'quest', id: game.autoQuestId };
  }
  if (game.resumeTask?.kind === 'quest') return readResumeTask(game, game.resumeTask);
  return game.resumeTask || null;
}

export function readResumeTask(game, raw) {
  if (raw?.kind === 'gather') {
    if (!game.autoGather || !PICK_SKILLS.has(raw.skill) || !validGatherArea(game.world, raw.area)
        || !game._gatherPicksFor(raw.skill).length) return null;
    return { kind: 'gather', skill: raw.skill, area: copyArea(raw.area) };
  }
  if (raw?.kind === 'quest') {
    const id = raw.id;
    if (!canQueueQuest(game, id)) return null;
    if (raw.queued === true) {
      if (id !== game.autoQuestQueue?.[0]) return null;
      // Class data may still be loading during restore. The guide checks
      // it again at the point of opt-in, before switching automation on.
      if (isClassJob(id)) {
        const line = classJobLine(id), active = game.classJobs.active;
        if (active.state !== 'active' || (line && (line.cls !== game.jobClass || !line.steps[active.step]))) return null;
      }
      return { kind: 'quest', id, queued: true };
    }
    if (game.autoQuestQueue?.length || game.quests[id]?.state !== 'active') return null;
    return { kind: 'quest', id };
  }
  if (!['work', 'walk'].includes(raw?.kind) || !Number.isInteger(raw.x) || !Number.isInteger(raw.y)
    || !game.world.inBounds(raw.x, raw.y)) return null;
  const world = game.world;
  if (raw.kind === 'work') {
    const here = world.objectAt(raw.x, raw.y);
    const water = typeof raw.id === 'string' && legacyWaterId(raw.id);
    const compatible = (o) => o && !o.worldEvent && (o.objId === raw.id ||
      (water && water !== raw.id && o.def.type === 'fishing'));
    const obj = compatible(here) ? here : world.gatheringNodeAtOrigin?.(raw.x, raw.y);
    if (!WORK.has(obj?.def?.type) || !compatible(obj)) return null;
    return { kind: raw.kind, x: obj.x, y: obj.y, id: obj.objId };
  }
  if (world.isBlocked(raw.x, raw.y)) {
    const o = world.objectAt(raw.x, raw.y);
    if (!o?.miningOrigin && !o?.gatheringOrigin && !o?.wasWalkable) return null;
    const beside = game._nearestFree(raw.x, raw.y);
    return beside ? { kind: 'walk', ...beside, id: raw.id } : null;
  }
  return { kind: raw.kind, x: raw.x, y: raw.y, id: raw.id };
}

export function resumeTaskText(game) {
  const task = game.resumeTask;
  if (!task) return '';
  if (task.kind === 'quest' && task.queued) {
    const name = QUESTS.find(q => q.id === task.id)?.name || classJobLine(task.id)?.name;
    return ['Resume Auto quest', name, game.questGuide(task.id)?.text].filter(Boolean).join(' · ');
  }
  if (task.kind === 'quest') return game.questGuide(task.id)?.text || 'Continue your active quest.';
  if (task.kind === 'gather') {
    const region = game.world.zoneAt(task.area.x, task.area.y)?.name;
    return `Resume ${SKILL_BY_ID[task.skill].name} within ${task.area.radius} tiles of your spot${region ? ' in ' + region : ''}.`;
  }
  const region = game.world.zoneAt(task.x, task.y)?.name || 'the island';
  if (task.kind === 'work') return `Return to ${game.world.objectAt(task.x, task.y)?.def?.label || 'your work spot'} in ${region}.`;
  return `Continue your walk towards ${region}.`;
}

export function finishResumeTask(game, resume) {
  const task = readResumeTask(game, game.resumeTask);
  game.resumeTask = null;
  game.saveSoon = true;
  if (task?.kind === 'quest' && game.autoQuestId === task.id) game.autoQuestId = null;
  if (!resume || !task) { game.bus.emit('firstjourney'); return false; }
  let started;
  if (task.kind === 'quest' && task.queued) {
    const guide = game.questGuide(task.id);
    if (guide.kind === 'none') {
      game.resumeTask = task;
      game.msg(guide.text || 'Check the first quest in your queue.', 'system');
      return false;
    }
    game.autoQuestId = null;
    game.toggleAutoQuest(true);
    started = game.autoQuest;
  } else if (task.kind === 'quest') started = game.questTravel(task.id);
  else if (task.kind === 'gather') started = game.startGatherPicks(task.skill, { area: task.area });
  else if (task.kind === 'work') {
    const obj = game.world.objectAt(task.x, task.y);
    started = !obj.depleted && game.goToObject(obj);
  } else started = game.travelToTile(task);
  if (!started) {
    game.resumeTask = task;
    game.msg('That activity is unavailable right now. You can try again or dismiss it.', 'system');
  }
  game.bus.emit('firstjourney');
  return !!started;
}
