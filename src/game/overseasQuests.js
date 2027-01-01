import { chebyshev } from '../core/utils.js';
import { OVERSEAS_BOARDS } from '../data/overseasQuests.js';
import { awardQuestPayout } from './questRewards.js';

const initial = () => ({ cleared: 0, active: false, step: 0, count: 0 });
const bounded = (n, max) => Number.isSafeInteger(n) ? Math.max(0, Math.min(n, max)) : 0;
const distance = (a, b) => chebyshev(a.x, a.y, b.x, b.y);

// Progress travels with the player. Never persist a pointer into a temporary
// world, a reward amount or an NPC identity from an earlier visit.
export function readOverseasQuests(raw) {
  const records = {};
  for (const { id, quests } of Object.values(OVERSEAS_BOARDS)) {
    const saved = raw?.[id];
    if (!saved) continue;
    const cleared = bounded(saved.cleared, quests.length);
    const quest = quests[cleared];
    const active = !!quest && saved.active === true;
    // Step one of the old single-guardian bounty was already payable. A
    // current bounty records the second hunt explicitly so saving between
    // the two fights neither skips the last boss nor resets the first kill.
    const oldHandIn = active && cleared === 1 && saved.step === 1 && !saved.finalHunt;
    const step = oldHandIn ? quest.tasks.length : active ? bounded(saved.step, quest.tasks.length) : 0;
    const task = active && quest.tasks[step];
    records[id] = { cleared, active, step, count: task ? bounded(saved.count, task.amount - 1) : 0 };
    if (task && cleared === 1 && step === 1) records[id].finalHunt = true;
  }
  return records;
}

export function localBoard(game, id) {
  const board = OVERSEAS_BOARDS[id];
  if (!board || !game.world?.country || board.country !== game.world.country) return null;
  const town = game.world.towns.find(t => t.id === id);
  if (!town) return null;
  const record = game.overseasQuests?.[id] || initial();
  const quest = board.quests[record.cleared];
  const task = record.active && quest?.tasks[record.step];
  const ready = record.active && !task;
  const text = !quest ? 'Completed' : !record.active ? 'Meet ' + board.giver
    : ready ? 'Return to ' + board.giver : task.text + ' · ' + record.count + '/' + task.amount;
  return { board, town, record, quest, task, ready, text };
}

function selected(game, id) {
  if (id) return localBoard(game, id);
  if (!game.world?.country) return null;
  let best, score = Infinity;
  for (const town of game.world.towns) {
    const row = localBoard(game, town.id);
    if (!row?.quest) continue;
    const priority = row.record.active ? (town.id === game._trackedOverseasTown ? 0 : row.ready ? 1 : 2) : 3;
    const value = priority * 10000 + distance(game.player, town);
    if (value < score) { best = row; score = value; }
  }
  return best;
}

export function overseasQuestHint(game) {
  const row = selected(game);
  return row ? row.board.name + ' · ' + row.text : game.world?.country ? 'All local quests complete' : '';
}

export function localGiver(game, id) {
  return game.npcs.find(n => n._spawnOpts?.overseasTown === id && n.alive);
}

export function nearGiver(game, id) {
  const giver = localGiver(game, id);
  return !!giver && game.player.alive && distance(game.player, giver) <= 1;
}

function update(game, id, record, message) {
  (game.overseasQuests ??= {})[id] = record;
  game._trackedOverseasTown = id;
  game.saveSoon = true;
  if (message) game.msg(message, 'system');
  game.bus.emit('quest');
}

export function acceptOverseasQuest(game, id) {
  const row = localBoard(game, id);
  if (!row?.quest || row.record.active || !nearGiver(game, id)) return false;
  update(game, id, { ...row.record, active: true }, row.quest.title + ' · ' + row.quest.tasks[0].text);
  return true;
}

export function claimOverseasQuest(game, id) {
  const row = localBoard(game, id);
  if (!row?.ready || !nearGiver(game, id)) return false;
  const { quest, record, board } = row;
  // Advance before paying. XP, inventory and Journal events may redraw the
  // same open window, and a second tap must never repeat this hand-in.
  game.overseasQuests[id] = { ...initial(), cleared: record.cleared + 1 };
  const gains = awardQuestPayout(game, quest.payout);
  game.msg(board.giver + ' · ' + quest.reply, 'system');
  update(game, id, game.overseasQuests[id], quest.title + ' complete! ' + gains);
  return gains;
}

// Use home coordinates for creatures so kiting one across a district line
// neither steals credit from its town nor counts for a second town.
function matches({ task, town }, source) {
  if (task.kind === 'hunt'
    ? source.npcId !== task.target || source.temporary || source.townRaid || source.ally || source.wave
    : source.objId !== task.target) return false;
  return chebyshev(town.x, town.y, source.spawnX ?? source.x, source.spawnY ?? source.y) <= 22;
}

function credit(game, kind, source) {
  if (!game.world?.country || !game.overseasQuests) return;
  for (const { id } of game.world.towns) {
    if (!game.overseasQuests[id]?.active) continue;
    const row = localBoard(game, id);
    if (row?.task?.kind !== kind || !matches(row, source)) continue;
    const next = { ...row.record, count: row.record.count + 1 };
    let message;
    if (next.count >= row.task.amount) {
      next.count = 0;
      const task = row.quest.tasks[++next.step];
      if (task && next.cleared === 1) next.finalHunt = true;
      message = row.quest.title + ' · ' + (task ? task.text : 'Return to ' + row.board.giver + ' in ' + row.board.name);
    }
    update(game, id, next, message);
    return;
  }
}

export const noteOverseasKill = (game, npc) => credit(game, 'hunt', npc);
export const noteOverseasGather = (game, obj) => credit(game, 'gather', obj);

// Share a single live target between the map marker and the Go button. A
// temporarily exhausted resource still has a destination while it grows back.
export function overseasGoal(game, id) {
  const row = selected(game, id);
  if (!row?.quest) return null;
  const { board, quest, task, text } = row;
  let target, waiting = false;
  if (!task) target = localGiver(game, board.id);
  else {
    const list = task.kind === 'hunt' ? (game.npcsOfKind?.(task.target) ?? game.npcs) : game.world.objects;
    let nearest = Infinity;
    for (const obj of list) {
      if (!matches(row, obj)) continue;
      const unavailable = task.kind === 'hunt' ? !obj.alive : !!obj.depleted;
      const cost = distance(game.player, obj) + (unavailable ? 10000 : 0);
      if (cost < nearest) { nearest = cost; target = obj; waiting = unavailable; }
    }
  }
  if (!target) return null;
  const x = waiting ? target.spawnX ?? target.x : target.x;
  const y = waiting ? target.spawnY ?? target.y : target.y;
  return { x, y, target, waiting, id: board.id, title: quest.title, text, label: text, kind: task?.kind || 'talk' };
}

export function followOverseasGoal(game, id) {
  const goal = overseasGoal(game, id);
  if (!goal || !game.player.alive) return false;
  game._trackedOverseasTown = goal.id;
  if (goal.waiting) {
    const ok = game.walkTo({ x: goal.x, y: goal.y });
    if (ok) game.ui?.closeModal();
    game.msg('Wait here for the ' + (goal.kind === 'hunt' ? 'creature to return.' : 'resource to replenish.'), 'system');
    return ok;
  }
  return goal.kind === 'gather' ? game.goToObject(goal.target) : game.goToNpc(goal.target);
}
