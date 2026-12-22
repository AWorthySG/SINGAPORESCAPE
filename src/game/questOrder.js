import { QUESTS } from '../data/quests.js';
import { classJobLine } from './classquests.js';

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
  for (const q of QUESTS) if (game.quests[q.id]?.state === 'notStarted') consider(q, false);
  return best;
}
