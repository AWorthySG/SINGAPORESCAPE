// Class jobs: three repeatable jobs for every class, each about that class's
// line of work (a Delivery Rider runs food orders, a Wizard minds wards). They
// pay XP in the class's own fighting skill and in one related life skill.
// The engine is src/game/classquests.js (it runs the steps on the region quest
// engine, src/game/regionquests.js); the writing guide is docs/class-quests.md.
//
// The content is split into one file per group of classes so several people
// can write at once. Each file exports
//
//   export const CLASS_QUESTS = {
//     <class id>: { life: <life skill id>, quests: [quest, quest, quest] },
//   };
//
// A quest: { id: 'cq_<class id>_<slug>' (saved: never rename), name, giver,
//   desc (one line for the journal), offer (what the giver asks), thanks
//   (said when it is handed in), steps, life? (a different life skill for
//   this one), effort? (0.5-2, how much work it is: scales the pay, default 1),
//   level? (fight level to take it, default 1) }.
// Steps are the region quest steps (regionQuests.js):
//   { kind: 'talk', to?, text, reply, say }              talk to the giver (or `to`)
//   { kind: 'give', item, qty, to?, via, zone?, text, label?, say }
//        bring items to the giver (or `to`); `via`: [{ shop: npcId }] buy them,
//        [{ obj }] gather or work at an object ({ obj, make: true } makes the item
//        there), [{ need: item, obj }] fetch an ingredient first. `zone` keeps
//        the shopping or gathering to one place (a delivery's pick-up point).
//   { kind: 'kill', family | npc, qty, text }             defeat that many; a
//        `family` (every size of a kind) suits every level, an `npc` is one kind
//   { kind: 'foe', npc, name, where, text }               a named, tougher one
//        turns up beside its kind in `where`: defeat it
// End with a talk or a hand-in, so the job closes with someone.
//
// This file merges the groups and checks every id against the game's data;
// validateClassQuests() lists what is wrong (tests/class-quests.test.mjs), and
// a quest with a problem is left out of the game rather than breaking it.
import { CLASSES, CLASS_BY_ID } from '../classes.js';
import { PROFESSION_BY_ID } from '../professions.js';
import { CLASS_SKILL } from '../classPassives.js';
import { SKILLS, SKILL_BY_ID } from '../skills.js';
import { NPCS } from '../npcs.js';
import { ITEMS } from '../items.js';
import { OBJECTS } from '../objects.js';
import { SHOPS } from '../shops.js';
import { REGION_LINES } from '../regionQuests.js';
import { TOWN_ERRANDS } from '../townErrands.js';
import { kits as streetKits } from '../jobs/street.js';
import { kits as serviceKits } from '../jobs/service.js';
import { kits as cityKits } from '../jobs/city.js';
import { kits as neighbourhoodKits } from '../jobs/neighbourhood.js';
import { CLASS_QUESTS as fantasyMelee } from './fantasyMelee.js';
import { CLASS_QUESTS as fantasyRanged } from './fantasyRanged.js';
import { CLASS_QUESTS as street } from './street.js';
import { CLASS_QUESTS as service } from './service.js';
import { CLASS_QUESTS as city } from './city.js';
import { CLASS_QUESTS as neighbourhood } from './neighbourhood.js';

export const QUESTS_PER_CLASS = 3;

// Which classes each file holds: the fantasy classes by fighting style, the
// professions as src/data/jobs/ groups them.
const fantasy = CLASSES.filter((c) => !PROFESSION_BY_ID[c.id]);
export const CLASS_GROUPS = {
  fantasyMelee: fantasy.filter((c) => c.style === 'melee').map((c) => c.id),
  fantasyRanged: fantasy.filter((c) => c.style !== 'melee').map((c) => c.id),
  street: Object.keys(streetKits),
  service: Object.keys(serviceKits),
  city: Object.keys(cityKits),
  neighbourhood: Object.keys(neighbourhoodKits),
};
const FILES = { fantasyMelee, fantasyRanged, street, service, city, neighbourhood };

/** The fighting skill a class's combat XP goes into (Strength follows Melee). */
export const combatSkillFor = (classId) => CLASS_SKILL[CLASS_BY_ID[classId]?.style] || 'attack';
/** Skills a class job can pay as its life skill: everything outside the Combat group. */
export const LIFE_SKILL_IDS = new Set(SKILLS.filter((s) => s.group !== 'combat').map((s) => s.id));
/** Place names a step's `zone` or a foe's `where` can name. */
export const PLACES = [...new Set([...REGION_LINES, ...TOWN_ERRANDS].map((l) => l.region))];

const KINDS = new Set(['talk', 'give', 'kill', 'foe']);
const FAMILIES = new Set(Object.values(NPCS).filter((d) => d.attackable && !d.boss && d.family).map((d) => d.family));
// Givers and the people steps visit: townsfolk whose talk runs on the quest dialogue.
const isPerson = (id) => NPCS[id]?.dialogue === 'region' && !NPCS[id].attackable;
const isMonster = (id) => !!NPCS[id]?.attackable && !NPCS[id].boss && !!NPCS[id].level;
const isText = (s) => typeof s === 'string' && s.trim().length > 0;
const isCount = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;

function stepProblems(step, where) {
  const out = [];
  const bad = (msg) => out.push(`${where}: ${msg}`);
  if (!step || !KINDS.has(step.kind)) return [`${where}: kind must be one of ${[...KINDS].join(', ')}`];
  if (!isText(step.text)) bad('needs `text`');
  if (step.zone !== undefined && !PLACES.includes(step.zone)) bad(`unknown zone "${step.zone}"`);
  if ((step.kind === 'talk' || step.kind === 'give') && step.to !== undefined && !isPerson(step.to)) bad(`\`to\` "${step.to}" is not a townsperson with quest dialogue`);
  if (step.kind === 'talk' && (!isText(step.reply) || !isText(step.say))) bad('a talk needs `reply` and `say`');
  if (step.kind === 'give') {
    if (!ITEMS[step.item]) bad(`unknown item "${step.item}"`);
    if (!isCount(step.qty, 50)) bad('`qty` must be 1-50');
    if (!isText(step.say)) bad('a hand-in needs `say`');
    if (!Array.isArray(step.via) || !step.via.length) bad('a hand-in needs `via` (where the items come from)');
    for (const v of step.via || []) {
      if (v.shop !== undefined) {
        const shop = NPCS[v.shop]?.role === 'shop' && SHOPS[NPCS[v.shop].shop];
        if (!shop) bad(`via shop "${v.shop}" is not a shopkeeper`);
        else if (!shop.stock.some((s) => s.id === step.item)) bad(`${v.shop} doesn't sell ${step.item}`);
      } else if (!OBJECTS[v.obj]) bad(`via obj "${v.obj}" is not an object`);
      if (v.need !== undefined && !ITEMS[v.need]) bad(`via need "${v.need}" is not an item`);
      if (v.fish !== undefined && !ITEMS[v.fish]) bad(`via fish "${v.fish}" is not an item`);
    }
  }
  if (step.kind === 'kill') {
    if ((step.npc === undefined) === (step.family === undefined)) bad('a kill names one `npc` or one `family`');
    if (step.npc !== undefined && !isMonster(step.npc)) bad(`"${step.npc}" is not an ordinary monster`);
    if (step.family !== undefined && !FAMILIES.has(step.family)) bad(`"${step.family}" is not a monster family`);
    if (!isCount(step.qty, 30)) bad('`qty` must be 1-30');
  }
  if (step.kind === 'foe') {
    if (!isMonster(step.npc)) bad(`"${step.npc}" is not an ordinary monster`);
    if (!isText(step.name)) bad('a foe needs a `name`');
    if (!PLACES.includes(step.where)) bad(`a foe needs \`where\`, a place (got "${step.where}")`);
  }
  return out;
}

/** Everything wrong with the class job data, as readable lines (none when all is well). */
export function validateClassQuests(files = FILES) {
  const out = [], seen = new Set();
  for (const [file, table] of Object.entries(files)) {
    for (const [classId, entry] of Object.entries(table || {})) {
      const where = `${file}.js ${classId}`;
      if (!CLASS_GROUPS[file]?.includes(classId)) { out.push(`${where}: not a class of this file (${CLASS_GROUPS[file]?.join(', ')})`); continue; }
      if (!LIFE_SKILL_IDS.has(entry?.life) || entry.life === combatSkillFor(classId)) out.push(`${where}: \`life\` must be a life skill other than its fighting skill`);
      const quests = entry?.quests || [];
      if (quests.length !== QUESTS_PER_CLASS) out.push(`${where}: has ${quests.length} quests, needs ${QUESTS_PER_CLASS}`);
      for (const q of quests) out.push(...questProblems(q, classId, where, seen));
    }
  }
  return out;
}

function questProblems(q, classId, where, seen) {
  const out = [];
  const at = `${where} ${q?.id}`;
  const bad = (msg) => out.push(`${at}: ${msg}`);
  if (!q || typeof q.id !== 'string' || !q.id.startsWith(`cq_${classId}_`) || !/^cq_[a-z0-9_]+$/.test(q.id)) bad(`id must look like cq_${classId}_<slug> (lower case, digits, _)`);
  else if (seen.has(q.id)) bad('id is used twice');
  else seen.add(q.id);
  for (const k of ['name', 'desc', 'offer', 'thanks']) if (!isText(q?.[k])) bad(`needs \`${k}\``);
  if (!isPerson(q?.giver)) bad(`giver "${q?.giver}" is not a townsperson with quest dialogue`);
  if (q?.life !== undefined && (!LIFE_SKILL_IDS.has(q.life) || q.life === combatSkillFor(classId))) bad(`life "${q.life}" is not a life skill`);
  if (q?.effort !== undefined && !(q.effort >= 0.5 && q.effort <= 2)) bad('`effort` must be 0.5-2');
  if (q?.level !== undefined && !isCount(q.level, 99999)) bad('`level` must be a whole fight level');
  const steps = q?.steps;
  if (!Array.isArray(steps) || steps.length < 2 || steps.length > 6) { bad('needs 2-6 steps'); return out; }
  steps.forEach((s, i) => out.push(...stepProblems(s, `${at} step ${i + 1}`)));
  const last = steps.at(-1);
  if (last && last.kind !== 'talk' && last.kind !== 'give') bad('the last step must be a talk or a hand-in');
  return out;
}

// Only quests with no problems reach the game: a typo in one file must not
// take every class's jobs (or the journal) down with it.
const PROBLEMS = validateClassQuests();
if (PROBLEMS.length && typeof console !== 'undefined') console.warn(`Class jobs: ${PROBLEMS.length} problem(s), see tests/class-quests.test.mjs\n${PROBLEMS.slice(0, 5).join('\n')}`);
const broken = new Set(PROBLEMS.map((p) => /\b(cq_[a-z0-9_]+)\b/.exec(p)?.[1]).filter(Boolean));

/** Every playable class job, normalised for the engine (classJob: true). */
export const CLASS_QUESTS = Object.entries(FILES).flatMap(([file, table]) => Object.entries(table || {})
  .filter(([classId]) => CLASS_GROUPS[file].includes(classId))
  .flatMap(([classId, entry]) => (entry.quests || []).filter((q) => q && !broken.has(q.id)).map((q) => ({
    ...q, classJob: true, cls: classId, life: q.life || entry.life, effort: q.effort ?? 1, level: q.level ?? 1,
    combat: combatSkillFor(classId), unlock: { type: 'coins' },
  }))).filter((q) => LIFE_SKILL_IDS.has(q.life) && q.life !== q.combat));
export const CLASS_QUEST_BY_ID = Object.fromEntries(CLASS_QUESTS.map((q) => [q.id, q]));
export const CLASS_QUESTS_BY_CLASS = {};
for (const q of CLASS_QUESTS) (CLASS_QUESTS_BY_CLASS[q.cls] ||= []).push(q);
/** Classes still waiting for their jobs (the content to write). */
export const TODO_CLASSES = CLASSES.map((c) => c.id).filter((id) => (CLASS_QUESTS_BY_CLASS[id]?.length || 0) !== QUESTS_PER_CLASS);
