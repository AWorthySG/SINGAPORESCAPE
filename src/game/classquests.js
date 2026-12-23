// Class jobs (data in src/data/classQuests/, guide in docs/class-quests.md):
// three repeatable jobs for every class. They run on the region quest engine
// (regionquests.js: the same steps, guide, "Go", dialogue and kill counting);
// this file adds what makes them different:
//
// - Only your own class's jobs are offered, and one is on the go at a time.
// - A finished job can be taken again once CLASS_JOB_COOLDOWN_MS of play has
//   passed (game.playMs, which only runs while the game does).
// - The pay scales with you (classJobPayout): XP in the class's fighting skill
//   and in one related life skill, sized by what a level costs you right now.
// - State lives in game.classJobs, not game.quests, so they never count as
//   quests to finish (the Quester award, quest points and the journal tally).
//
// The data is ~200 small quests that only matter once you talk to a giver or
// open the journal, so it is fetched with import() after startup instead of
// joining the start-up module graph. Until it arrives (well under a second)
// there are simply no class jobs on offer.
import { CLASS_BY_ID } from '../data/classes.js';
import { getNpc } from '../data/npcs.js';
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { maxLevelFor, skillXpForLevel } from '../data/xp.js';
import { awardQuestPayout } from './questRewards.js';
import { LIFE_TRAINING_MULT } from '../config.js';

/** Play time before a finished class job can be taken again: 10 minutes. */
export const CLASS_JOB_COOLDOWN_MS = 10 * 60 * 1000;

// The pay, in levels' worth of XP at your current level (see classJobPayout).
export const COMBAT_LEVELS_PAID = 1.5;
// The payout backs out xpAtLevel, so apply the increase to the target itself.
export const LIFE_LEVELS_PAID = 0.5 * LIFE_TRAINING_MULT;

let DATA = null;
/** Resolves once the class job data has loaded (tests await it). */
export const classJobsReady = import('../data/classQuests/index.js')
  .then((m) => { DATA = m; return m; })
  .catch((e) => { if (typeof console !== 'undefined') console.warn('Class jobs failed to load', e); return null; });

/** A class job's id (works before the data loads: ids are namespaced). */
export const isClassJob = (id) => typeof id === 'string' && id.startsWith('cq_');
/** The job's definition, once loaded. */
export const classJobLine = (id) => DATA?.CLASS_QUEST_BY_ID[id] || null;
/** Your class's jobs (none until the data loads, or for a character with no class yet). */
export const classJobsFor = (game) => DATA?.CLASS_QUESTS_BY_CLASS[game.jobClass] || [];

/** game.classJobs: { active: { id, state: 'active', step, n } | null,
 *  ready: { id: playMs it can be taken again }, times: { id: times finished } }. */
export function freshClassJobs() { return { active: null, ready: {}, times: {} }; }

/** A saved game.classJobs, made safe (older saves have none: nothing active). */
export function readClassJobs(raw) {
  const out = freshClassJobs();
  if (!raw || typeof raw !== 'object') return out;
  const a = raw.active;
  if (a && typeof a === 'object' && isClassJob(a.id)) {
    out.active = { id: a.id, state: 'active', step: Number.isInteger(a.step) && a.step >= 0 ? a.step : 0, n: typeof a.n === 'number' ? a.n : 0 };
  }
  for (const k of ['ready', 'times']) {
    const v = raw[k];
    if (v && typeof v === 'object') for (const [id, n] of Object.entries(v)) if (isClassJob(id) && typeof n === 'number' && Number.isFinite(n)) out[k][id] = n;
  }
  return out;
}

const jobs = (game) => (game.classJobs ||= freshClassJobs());

/** The running job's step state (the region engine's quest object), if `id` is it. */
export function classJobState(game, id) {
  const a = jobs(game).active;
  return a && a.id === id && classJobLine(id) ? a : null;
}

/** The running job, checked: one left over from another class (or one the
 *  data no longer has) is dropped quietly, with nothing lost but the job. */
export function activeClassJob(game) {
  const cj = jobs(game), a = cj.active;
  if (!a || !DATA) return null;
  const l = classJobLine(a.id);
  if (!l || l.cls !== game.jobClass || !l.steps[a.step]) { cj.active = null; return null; }
  return l;
}

/** The running job as a list (for the engine's loops over lines). */
export const activeClassJobLines = (game) => { const l = activeClassJob(game); return l ? [l] : []; };

/** Play time left before `id` can be taken again (0 when it can). */
export function classJobWait(game, id) {
  const at = jobs(game).ready[id] || 0;
  return Math.max(0, at - (game.playMs || 0));
}

/** Where a job stands for you: 'active' | 'busy' (another job is on) |
 *  'cooldown' | 'locked' (fight level) | 'available', or 'other' (another class's). */
export function classJobStatus(game, l) {
  if (!l || l.cls !== game.jobClass) return 'other';
  const a = activeClassJob(game);
  if (a?.id === l.id) return 'active';
  if (classJobWait(game, l.id) > 0) return 'cooldown';
  if (game.fightLevel() < l.level) return 'locked';
  if (a) return 'busy';
  return 'available';
}

const minutes = (ms) => Math.max(1, Math.ceil(ms / 60000));
const skillName = (id) => SKILL_BY_ID[id]?.name || id;

/** XP one level costs in `skill` at your level now (0 at the cap). */
function levelCost(game, skill) {
  const s = game.skills, L = s.level(skill);
  if (L >= maxLevelFor(skill)) return 0;
  return skillXpForLevel(s, skill, L + 1) - skillXpForLevel(s, skill, L);
}

/** What a job pays you now. `xp` is what you will gain ({ skill: XP }); `raw`
 *  is the amount handed to skills.addXp, which multiplies by the XP rate and
 *  your bonuses, so it is divided back out here.
 *
 *  The rule: the class's fighting skill gets COMBAT_LEVELS_PAID levels' worth
 *  of XP at your current level, the life skill LIFE_LEVELS_PAID, both times the
 *  job's effort (0.5-2). A level's cost grows with the level, so the jobs stay
 *  worth doing at any level without ever outpacing plain training: a fighting
 *  level near 99 takes a minute or two of auto battle (tools/balance/xp.mjs
 *  --geared: ~160M XP an hour against ~2M a level), and a job takes several
 *  minutes, with the kills on the way paying their own XP as usual. Coins are
 *  a small tip (150 + 3 a fight level) plus the shop price of anything you
 *  had to buy for the job. */
export function classJobPayout(game, l) {
  const effort = l.effort || 1;
  const xp = {}, raw = {};
  for (const [skill, share] of [[l.combat, COMBAT_LEVELS_PAID], [l.life, LIFE_LEVELS_PAID]]) {
    const want = Math.round(levelCost(game, skill) * share * effort);
    const per = game.skills.xpAtLevel(skill, 1);
    if (want > 0 && per > 0) { xp[skill] = want; raw[skill] = want / per; }
  }
  let spent = 0;
  for (const st of l.steps) if (st.kind === 'give' && st.via.some((v) => v.shop)) spent += (getItem(st.item).value || 0) * st.qty;
  const coins = Math.round((150 + 3 * game.fightLevel()) * effort + spent);
  return { coins, xp, raw };
}

// ---------------- Taking, finishing, giving up ----------------
/** Take a job (from its giver or the journal). Returns whether it started. */
export function startClassJob(game, id) {
  const l = classJobLine(id);
  const status = classJobStatus(game, l);
  const say = (text) => { game._rqSaid = text; game.msg(text, 'system'); return false; };
  if (status === 'other') return say('That job isn’t for your class.');
  if (status === 'active') return say(`You are already on ${l.name}.`);
  if (status === 'cooldown') return say(`${l.name} will be ready again in ${minutes(classJobWait(game, id))} min.`);
  if (status === 'locked') return say(`${l.name} needs fight level ${l.level}.`);
  if (status === 'busy') return say(`Finish ${activeClassJob(game).name} first (or give it up in the journal).`);
  jobs(game).active = { id, state: 'active', step: 0, n: 0 };
  game._rqSaid = `Thank you! ${l.steps[0].text}.`;
  game.msg(`Class job started — ${l.name}: ${l.steps[0].text}.`, 'level');
  game.banner?.(`<span class="big">Class job!</span>${l.name}`);
  game.bus.emit('sfx', 'interact:quest');
  game.bus.emit('quest');
  game.saveSoon = true;
  return true;
}

/** Give up the running job: no pay and no wait, so it can be taken again. */
export function abandonClassJob(game) {
  const cj = jobs(game), l = cj.active && classJobLine(cj.active.id);
  if (!cj.active) return false;
  cj.active = null;
  if (game._rqFoes && l) { const f = game._rqFoes[l.id]; if (f) { f.temporary = true; game.hasTemps = true; } delete game._rqFoes[l.id]; }
  game.msg(`You put ${l?.name || 'the job'} aside.`, 'system');
  game.bus.emit('quest');
  game.saveSoon = true;
  return true;
}

/** The region engine reached the end of a job's steps: pay, and start the wait. */
export function completeClassJob(game, l) {
  const cj = jobs(game);
  // Only the transition beyond the last step can pay a job. The same job
  // can pay again after its cooldown and a new run through all its steps.
  if (cj.active?.id !== l.id || cj.active.step !== l.steps.length || l.cls !== game.jobClass) return;
  const pay = classJobPayout(game, l);
  cj.active = null;
  cj.ready[l.id] = (game.playMs || 0) + CLASS_JOB_COOLDOWN_MS;
  cj.times[l.id] = (cj.times[l.id] || 0) + 1;
  const reward = awardQuestPayout(game, { coins: pay.coins, xp: pay.raw });
  game.msg(`Class job done — ${l.name}! ${reward}. Again in ${minutes(CLASS_JOB_COOLDOWN_MS)} min.`, 'level');
  game.banner?.(`<span class="big">Job done!</span>${l.name}`);
  if (game.player) game.spawnSparkle?.(game.player, '#8fdcac', 12);
  game.saveSoon = true;
}

/** A defeated monster that a kill step counts: its kind, or any of its family. */
export const killCounts = (st, npc) => (st.npc ? npc.npcId === st.npc : npc.def?.family === st.family);

/** Items the running job will hand in (the shrine keeps its hands off them). */
export function classJobNeeds(game) {
  const l = activeClassJob(game);
  const st = l && l.steps[jobs(game).active.step];
  return st?.kind === 'give' ? [st.item] : [];
}

// ---------------- Guide (journal "Go") ----------------
/** questGuide for a job. `stepGuide` is the region engine's guide for a step. */
export function classJobGuide(game, id, stepGuide) {
  const l = classJobLine(id);
  if (!l) return { kind: 'none', text: DATA ? 'Not a job for you' : 'Loading class jobs' };
  const status = classJobStatus(game, l);
  if (status === 'active') return stepGuide(game, l, jobs(game).active);
  const giver = getNpc(l.giver).name;
  if (status === 'cooldown') return { kind: 'none', text: `Ready again in ${minutes(classJobWait(game, id))} min` };
  if (status === 'locked') return { kind: 'none', text: `Reach fight level ${l.level} to take it` };
  if (status === 'busy') return { kind: 'none', text: `Finish ${activeClassJob(game).name} first` };
  if (status === 'other') return { kind: 'none', text: 'Not a job for your class' };
  return { kind: 'npc', npcId: l.giver, text: `Take it from ${giver}` };
}

// ---------------- Dialogue ----------------
/** The jobs `npcId` hands out to you that you could ask about now. */
export function classJobsAt(game, npcId) {
  return classJobsFor(game).filter((l) => l.giver === npcId && classJobStatus(game, l) !== 'active');
}

/** Dialogue nodes for a giver's jobs: added to a giver's conversation by
 *  regionDialogue. `option` is the line to add to the greeting (or null). */
export function classJobDialogue(game, npcId, speaker) {
  const offers = classJobsAt(game, npcId);
  if (!offers.length) return { option: null, nodes: {} };
  const className = CLASS_BY_ID[game.jobClass]?.name || 'adventurer';
  const nodes = {
    classJobs: {
      speaker, text: `Work for a ${className}? I always have something.`,
      options: [...offers.map((l) => ({ label: `${l.name}${jobNote(game, l)}`, next: `classJob:${l.id}` })), { label: 'Not now.', next: 'start' }],
    },
  };
  for (const l of offers) {
    const status = classJobStatus(game, l);
    const pay = classJobPayout(game, l);
    const gains = Object.entries(pay.xp).map(([skill, n]) => `${n.toLocaleString('en-SG')} ${skillName(skill)} XP`).join(', ');
    const take = status === 'available' ? [{ label: 'I’ll do it.', action: `rq:cqstart:${l.id}`, next: 'said' }] : [];
    nodes[`classJob:${l.id}`] = {
      speaker, text: `${status === 'cooldown' ? l.thanks : l.offer} (${gains}${gains ? ', ' : ''}${pay.coins.toLocaleString('en-SG')} coins)${status === 'available' ? '' : ` ${classJobGuide(game, l.id).text}.`}`,
      options: [...take, { label: 'Something else?', next: 'classJobs' }, { label: 'Maybe later.', next: 'end' }],
    };
  }
  return { option: { label: `Any work for a ${className}?`, next: 'classJobs' }, nodes };
}

function jobNote(game, l) {
  const status = classJobStatus(game, l);
  if (status === 'cooldown') return ` (again in ${minutes(classJobWait(game, l.id))} min)`;
  if (status === 'locked') return ` (fight level ${l.level})`;
  return '';
}
