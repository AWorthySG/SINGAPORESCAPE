import { QUESTS } from '../data/quests.js';
import { classJobLine, isClassJob } from './classquests.js';
import { QUEST_LINES } from '../data/regionQuests.js';

// A regional quest uses one action for both start and hand-in.
export const REGION_AUTO_ACTIONS = Object.fromEntries(QUEST_LINES.map((l) => [l.id, [`rq:auto:${l.id}`, `rq:auto:${l.id}`]]));

// Auto quest: the dialogue actions that start and hand in each quest it can
// do ([start, hand-in]; Pest Control completes itself on the last rat). The
// karma quests are missing on purpose: that choice is the player's.
export const AUTO_QUEST_ACTIONS = {
  life_skills: ['lifeStart', 'lifeTurnIn'], life_skills_adv: ['lifeAdvStart', 'lifeAdvTurnIn'], life_skills_wild: ['lifeWildStart', 'lifeWildTurnIn'],
  bone_collector: ['questStart', 'questTurnIn'], pest_control: ['pestStart', null], pillars: ['pillarsStart', 'pillarsTurnIn'],
  smith_apprentice: ['smithStart', 'smithTurnIn'], island_defender: ['defenderStart', 'defenderTurnIn'], big_game_hunter: ['bigGameStart', 'bigGameTurnIn'],
  mystic_trial: ['mysticStart', 'mysticTurnIn'], island_provisions: ['provisionsStart', 'provisionsTurnIn'], champion: ['championStart', 'championTurnIn'],
  ...REGION_AUTO_ACTIONS,
};
export function canQueueQuest(game, id) {
  if (typeof id !== 'string') return false;
  if (isClassJob(id)) {
    const job = game.classJobs?.active, line = classJobLine(id);
    // Accepted jobs can load before the optional class data arrives.
    return job?.id === id && job.state === 'active' && (!line || line.cls === game.jobClass);
  }
  const state = game.quests?.[id]?.state;
  return Object.hasOwn(AUTO_QUEST_ACTIONS, id) && (state === 'active' || state === 'notStarted');
}

/** A saved queue contains only unfinished journal quests and at most one
 * already accepted job. Keep the first occurrence of each selection. */
export function readQuestQueue(game, ids) {
  if (!Array.isArray(ids)) return [];
  const seen = new Set();
  for (const id of ids) {
    if (game.canQueueQuest(id)) seen.add(id);
  }
  return [...seen];
}

/** Pick once at a quest boundary. The caller keeps a viable objective
 * through every step, so walking across a region border cannot change it.
 * Journal order breaks ties within each group. No map searches on render. */
export function suggestedQuest(game) {
  const chapter = game.story?.chapter?.quests || [];
  const skipped = game.autoQuest ? game._autoQuestSkip : null;
  const job = classJobLine(game.classJobs?.active?.id);
  const local = game.currentZoneName || 'Kampong Glam';
  let best = null, bestRank = Infinity;
  const consider = (quest, active) => {
    const { id } = quest;
    if (skipped?.has(id) || !game.canQueueQuest(id)) return;
    const guide = game.questGuide(id);
    if (guide.kind === 'none') return;
    const here = (guide.zone || quest.region || 'Kampong Glam') === local;
    const story = chapter.includes(id);
    // A ready hand-in, then work in progress. Prefer nearby steps in
    // those groups. Leave a growing crop until other work runs out.
    let group;
    if (guide.wait) group = 7;
    else if (active) group = guide.handIn ? 0 : 1;
    else if (id === 'life_skills') group = 2;  // introductory course
    else if (story) group = 3;
    else if (quest.townErrand) group = 6;
    else group = guide.kind === 'boss' || id === 'island_defender' || id === 'champion' ? 5 : 4;
    const rank = group * 4 + (here ? 0 : 2) + (story ? 0 : 1);
    if (rank < bestRank) { best = id; bestRank = rank; }
  };
  for (const q of QUESTS) if (game.quests[q.id]?.state === 'active') consider(q, true);
  if (job && job.cls === game.jobClass) consider(job, true);
  if (bestRank < 8) return best;
  for (const q of QUESTS) {
    if (game.quests[q.id]?.state !== 'notStarted') continue;
    consider(q, false);
    // No other new quest outranks the introductory course.
    if (best === 'life_skills') break;
  }
  return best;
}
