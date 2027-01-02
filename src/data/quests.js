import { courseQuestPayout, QUEST_PAYOUTS } from './questRewards.js';
// Quest metadata for the journal UI. The quest *logic* (rewards, conditions) lives
// in game.js; this is the display layer + an optional progress(game) label so the
// journal renders generically and scales as the quest line grows. `qp` is the
// quest-point value awarded on completion (see game.questPoints()).
import { LIFE_STAGES, LIFE_STAGES_ADV, LIFE_STAGES_WILD, LIFE_GRAD, LIFE_GRAD_ADV, LIFE_GRAD_WILD } from './lifeskills.js';
import { countBones } from './bones.js';
import { REGION_QUEST_META, REGION_LINES } from './regionQuests.js';
import { resourceLevel } from './resourcelevels.js';

// Quest points needed before the Kampong Guide offers the grandmaster capstone.
export const CHAMPION_QP = 6;

// Karma thresholds for the redemption / corruption arc.
export const REDEMPTION_GOAL = 30; // good karma to atone
export const CORRUPTION_GOAL = 25; // evil karma to fully corrupt

// A player may remember a person or a street before the name of the story.
// The Journal, Search all and command menu use the same names.
export function questKeywords(q) {
  return [q.giverName, q.region, 'quest', q.name].filter(Boolean).join(' ');
}

// Search only needs to know the gate. Asking the travel engine for a
// destination on every keystroke could spawn a story's named opponent.
const levels = new Map(REGION_LINES.map(line => [line.id, line.level]));
export function questLevelNeeded(game, id) {
  const level = levels.get(id);
  if (!level || !game?.jobClass || game.quests?.[id]?.state !== 'notStarted') return 0;
  return game.fightLevel() < level ? level : 0;
}

// Shared progress label for a staged life-skills course.
function stageProgress(g, key, stages) {
  const q = g.quests[key];
  if (q.state !== 'active') return '';
  const st = stages[q.stage - 1];
  if (!st) return '';
  let have, need;
  if (st.need.item) { have = g.inventory.count(st.need.item); need = st.need.qty; }
  else { have = Math.floor((g.skills.xp[st.skill] || 0) - (q.base || 0)); need = st.need.xp; }
  return `Lesson ${q.stage}/${stages.length}: ${st.name} — ${Math.min(Math.max(have, 0), need)}/${need}${st.need.xp ? ' xp' : ''}`;
}

export const QUESTS = [
  {
    id: 'life_skills', name: 'Trades of the Island', qp: 2,
    desc: 'Learn each of the island\'s life skills, one lesson at a time, with Cikgu Surya.',
    progress: (g) => stageProgress(g, 'life_skills', LIFE_STAGES),
  },
  {
    id: 'life_skills_adv', name: 'Master of Trades', qp: 2,
    desc: `Cikgu Surya’s advanced course starts with oak logs. You can chop them at Woodcutting ${resourceLevel(15)}.`,
    progress: (g) => stageProgress(g, 'life_skills_adv', LIFE_STAGES_ADV),
  },
  {
    id: 'life_skills_wild', name: 'Trades of the Wild', qp: 2,
    desc: 'Learn Community Gardening, Herblore, Fletching, Hunter and Construction with Cikgu Surya.',
    progress: (g) => stageProgress(g, 'life_skills_wild', LIFE_STAGES_WILD),
  },
  {
    id: 'bone_collector', name: 'A Bag of Bones', qp: 1,
    desc: 'Bring 10 bones to the Kampong Guide.',
    progress: (g) => g.quests.bone_collector.state === 'active' ? `${Math.min(countBones(g.inventory), 10)}/10 bones` : '',
  },
  {
    id: 'pest_control', name: 'Pest Control', qp: 1,
    desc: 'Slay 8 giant rats.',
    progress: (g) => g.quests.pest_control.state === 'active' ? `${g.quests.pest_control.kills}/8 rats` : '',
  },
  {
    id: 'pillars', name: 'Pillars of the Island', qp: 1,
    desc: 'Pray at the A-Worthy Monument & rest at the Mascot Statue.',
    progress: (g) => { const q = g.quests.pillars; return q.state === 'active' ? `${(q.monument ? 1 : 0) + (q.obelisk ? 1 : 0)}/2 honoured` : ''; },
  },
  {
    id: 'smith_apprentice', name: "A Smith's Apprentice", qp: 1,
    desc: `Bring 8 steel bars to the Kampong Guide. Mine coal at Mining ${resourceLevel(30)} and smelt it with iron ore at Smithing ${resourceLevel(30)}.`,
    progress: (g) => g.quests.smith_apprentice.state === 'active' ? `${Math.min(g.inventory.count('steel_bar'), 8)}/8 bars` : '',
  },
  {
    id: 'island_defender', name: 'Island Defender', qp: 2,
    desc: 'Defeat 3 bosses to prove your might.',
    progress: (g) => { const q = g.quests.island_defender; return q.state === 'active' ? `${Math.min(g.bossKills - (q.startBoss || 0), 3)}/3 bosses` : ''; },
  },
  {
    id: 'big_game_hunter', name: 'Big Game Hunter', qp: 2,
    desc: 'Defeat 50 creatures across the island.',
    progress: (g) => { const q = g.quests.big_game_hunter; return q.state === 'active' ? `${Math.min(g.totalKills - (q.startKills || 0), 50)}/50 slain` : ''; },
  },
  {
    id: 'mystic_trial', name: "The Mystic's Trial", qp: 2,
    desc: 'Bring 25 death runes to the Kampong Guide.',
    progress: (g) => g.quests.mystic_trial.state === 'active' ? `${Math.min(g.inventory.count('death_rune'), 25)}/25 death runes` : '',
  },
  {
    id: 'island_provisions', name: 'Island Provisions', qp: 1,
    desc: `Bring 10 cooked salmon to the Kampong Guide. Fish with a soft plastic grub at Pulau Ubin’s stocked quarry from Fishing ${resourceLevel(30)} and grill the salmon at Cooking ${resourceLevel(25)}.`,
    progress: (g) => g.quests.island_provisions.state === 'active' ? `${Math.min(g.inventory.count('salmon'), 10)}/10 salmon` : '',
  },
  {
    id: 'redemption', name: 'The Path of Redemption', qp: 2,
    desc: 'Atone for your sins with Sister Mei through good works.',
    progress: (g) => {
      const q = g.quests.redemption;
      if (q.state !== 'active') return '';
      const done = Math.min(Math.max(g.karma.good - (q.baseGood || 0), 0), REDEMPTION_GOAL);
      return `Penance: ${done}/${REDEMPTION_GOAL} good karma`;
    },
  },
  {
    id: 'corruption', name: 'The Path of Corruption', qp: 1,
    desc: 'Embrace the darkness offered by the Tempter.',
    progress: (g) => {
      const q = g.quests.corruption;
      if (q.state !== 'active') return '';
      const done = Math.min(Math.max(g.karma.evil - (q.baseEvil || 0), 0), CORRUPTION_GOAL);
      return `Corruption: ${done}/${CORRUPTION_GOAL} evil karma`;
    },
  },
  {
    id: 'champion', name: 'Champion of Singapore', qp: 3,
    desc: `Earn ${CHAMPION_QP} quest points, then defeat a boss to be named the island's Champion.`,
    progress: (g) => {
      const q = g.quests.champion;
      if (q.state === 'active') return `Final trial: ${Math.min(g.bossKills - (q.startBoss || 0), 1)}/1 boss`;
      if (q.state !== 'done') return `${Math.min(g.questPoints(), CHAMPION_QP)}/${CHAMPION_QP} quest points`;
      return '';
    },
  },
];

const coursePayouts = { life_skills: LIFE_GRAD, life_skills_adv: LIFE_GRAD_ADV, life_skills_wild: LIFE_GRAD_WILD };
for (const quest of QUESTS) {
  const course = coursePayouts[quest.id];
  quest.payout = course ? courseQuestPayout(course) : QUEST_PAYOUTS[quest.id];
}
const classRewards = {
  mystic_trial: ['ancient_staff', 'Class weapon based on the Ancient staff'],
  big_game_hunter: ['magic_shortbow', 'Class weapon based on the Magic shortbow'],
  island_defender: ['champions_helm', 'Champion’s helm fitted to your class'],
};
for (const quest of QUESTS) {
  const classReward = classRewards[quest.id];
  if (classReward) [quest.classGearId, quest.classGear] = classReward;
}

// The region story quests, one line per region (regionQuests.js).
QUESTS.push(...REGION_QUEST_META);

export const QUEST_IDS = QUESTS.map((q) => q.id);
