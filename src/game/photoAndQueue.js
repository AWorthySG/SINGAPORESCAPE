import { chebyshev } from '../core/utils.js';
import { CLASS_TECHNIQUE_SHORTCUT } from '../data/abilities.js';
import { professionPoints } from './professionCombat.js';

const TEST_FLASH = 'event_photographer_z';
const CLOSE_UP = 'event_photographer_x';
const WIDE_ANGLE = 'event_photographer_technique';
const BURST_MODE = 'event_photographer_b';
const FRAME_TICKS = 12;
const CLOSE_RANGE = 4;
const WIDE_RANGE = 2;

const HOLD_LINE = 'queue_marshal_c';
const SINGLE_FILE = 'queue_marshal_technique';
const BARRIER_TAP = 'queue_marshal_z';
const QUEUE_FINISHER = 'queue_marshal_x';
const LINE_TICKS = 8;
const HOLD_RANGE = 2;

const distance = (a, b) => chebyshev(a.x, a.y, b.x, b.y);
const foeAlive = (n) => n?.alive && n.hp > 0;
const wideAngleUnlocked = (game) => {
  const technique = game.classTechniqueAbility();
  return technique?.id === WIDE_ANGLE && game.abilityUnlocked(technique);
};

function photoFrame(game, target) {
  const frame = game._photoFrame;
  return frame?.target === target && foeAlive(target) && game.tickCount < frame.until ? frame : null;
}

/** Count short lateral steps relative to the captured view. A foe moving
 *  alone or a straight approach does not count. */
function changedAngle(frame, at) {
  const dx = at.x - frame.x, dy = at.y - frame.y;
  const shift = Math.max(Math.abs(dx), Math.abs(dy));
  if (shift < 1 || shift > 3) return false;
  const lateral = Math.abs(frame.dx * dy - frame.dy * dx);
  const depth = Math.abs(frame.dx * dx + frame.dy * dy);
  return lateral >= frame.nearestAxis && lateral >= depth;
}

// Offer up to one adjacent step on either side of the exposure axis.
// These are hints only. Like a manual move, they never reserve the bonus.
export function framingHints(game) {
  const player=game.player,target=game._photoFrame?.target;
  if(game.jobClass!=='event_photographer'||!player.alive||player.hp<=0||!foeAlive(target))return;
  const frame=photoFrame(game,target),world=game.world;
  if(!frame||player.target&&player.target!==target)return;
  const reach=game.attackRange();
  if(distance(player,target)>reach||distance(player,frame)>3)return;
  if(changedAngle(frame,player))return {ready:true,close:distance(player,target)<=CLOSE_RANGE};
  const picks=[null,null];
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    const x=player.x+dx,y=player.y+dy,at={x,y};
    if((!dx&&!dy)||!world.inBounds(x,y)||world.isBlocked(x,y)||
      world.stepOk&&!world.stepOk(player.x,player.y,x,y)||
      !changedAngle(frame,at)||distance(at,target)>reach)continue;
    const lateral=frame.dx*(y-frame.y)-frame.dy*(x-frame.x);
    const side=Number(lateral>0);
    const score=Math.abs(lateral)-.2*(Math.abs(dx)+Math.abs(dy))+(distance(at,target)<=CLOSE_RANGE?.5:0);
    if(!picks[side]||picks[side].score<score)picks[side]={x,y,score};
  }
  return {steps:picks.filter(Boolean)};
}

function crowdInFrame(game, target) {
  let extras = 0;
  for (const n of game.nearbyNpcs()) {
    if (n === target || !foeAlive(n) || !n.attackable || n.ally || distance(n, target) > WIDE_RANGE) continue;
    // Preview the group without reserving aggro in the real splash resolver.
    if (n.target !== game.player && (n.def.fixed || n.def.boss || n.champion || game._farAbove?.(n))) continue;
    if (++extras === 2) return true;
  }
  return false;
}

function canSetUpAngle(game, frame) {
  return frame && !frame.autoMoved && (frame.autoAttempts || 0) < 2 && game.tickCount + 3 < frame.until
    && distance(game.player, frame) <= 1 && game.player.hp >= game.maxHp() * 0.5;
}

export const photographerPlaystyle = {
  prepare(game, target, ab) {
    if (ab?.id !== CLOSE_UP && ab?.id !== WIDE_ANGLE) return ab;
    const frame = photoFrame(game, target);
    if (!frame || !changedAngle(frame, game.player)) return ab;
    if (ab.id === CLOSE_UP) {
      const close = distance(game.player, target) <= CLOSE_RANGE;
      return { ...ab, dmgMul: (ab.dmgMul || 1) * (close ? 1.2 : 1.1), photoBonus: frame, photoClose: close };
    }
    if (ab.id === WIDE_ANGLE && crowdInFrame(game, target)) {
      return { ...ab, aoe: WIDE_RANGE, photoBonus: frame };
    }
    return ab;
  },

  land(game, target, dmg, ab) {
    if (!(dmg > 0)) return;
    if (ab?.id === TEST_FLASH && foeAlive(target)) {
      const { x, y } = game.player;
      const dx = x - target.x || (y === target.y ? 1 : 0), dy = y - target.y;
      game._photoFrame = { target, x, y, dx, dy, nearestAxis: Math.max(1, Math.abs(dx), Math.abs(dy)), until: game.tickCount + FRAME_TICKS };
      game.addHitsplat?.(target, 0, { text: 'Framed!' });
      game.bus.emit('profession');
    } else if (ab?.photoBonus && game._photoFrame === ab.photoBonus) {
      game._photoFrame = null;
      game.addHitsplat?.(target, 0, { text: ab.id === WIDE_ANGLE ? 'Group shot!' : ab.photoClose ? 'Close-up!' : 'New angle!' });
      game.bus.emit('profession');
    }
  },

  tick(game) {
    const frame = game._photoFrame;
    if (!frame) return;
    const target = game.player.action?.npc;
    if (game.player.alive && photoFrame(game, frame.target) && (!target || target === frame.target)
      && distance(game.player, frame) <= 3 && distance(game.player, frame.target) <= game.attackRange()) return;
    game._photoFrame = null;
    game.bus.emit('profession');
  },

  reset(game) { game._photoFrame = null; },

  autoAllow(game, target, ab) {
    const frame = photoFrame(game, target);
    if (ab.id === TEST_FLASH) return !frame;
    if (!canSetUpAngle(game, frame) || changedAngle(frame, game.player)) return true;
    if (ab.id === CLOSE_UP) return false;
    if (ab.id === WIDE_ANGLE) return !crowdInFrame(game, target);
    if (ab.id === BURST_MODE) {
      const closeReady = (game.abilityCd[CLOSE_UP] || 0) <= 1;
      const wideReady = wideAngleUnlocked(game) && (game.abilityCd[WIDE_ANGLE] || 0) <= 1 && crowdInFrame(game, target);
      return !closeReady && !wideReady;
    }
    return true;
  },

  autoMove(game, target, ready) {
    const p = game.player, frame = photoFrame(game, target);
    if (!canSetUpAngle(game, frame) || p.isMoving || changedAngle(frame, p)) return null;
    const close = !!ready('X');
    const wide = ready(CLASS_TECHNIQUE_SHORTCUT)?.id === WIDE_ANGLE && crowdInFrame(game, target);
    if (!close && !wide) return null;
    const step = game.classTacticalStep?.(target, (at) => {
      if (!changedAngle(frame, at)) return -Infinity;
      const angle = Math.abs(frame.dx * (at.y - frame.y) - frame.dy * (at.x - frame.x));
      return angle + (close && distance(at, target) <= CLOSE_RANGE ? 0.5 : 0);
    });
    frame.autoAttempts = (frame.autoAttempts || 0) + 1;
    if (step) frame.autoMoved = true;
    return step || null;
  },

  autoPriority(game, target) {
    const frame = photoFrame(game, target);
    if (!frame) return ['Z', 'B', 'X', 'C', CLASS_TECHNIQUE_SHORTCUT];
    if (!changedAngle(frame, game.player)) return ['B', 'X', 'C', CLASS_TECHNIQUE_SHORTCUT, 'Z'];
    if (wideAngleUnlocked(game) && crowdInFrame(game, target)) return [CLASS_TECHNIQUE_SHORTCUT, 'X', 'B', 'C', 'Z'];
    return ['X', 'B', 'C', CLASS_TECHNIQUE_SHORTCUT, 'Z'];
  },

  status(game, target) {
    const frame = photoFrame(game, target);
    if (!frame) return { text: 'Test Flash frames your target', readyKey: 'Z' };
    if (!changedAngle(frame, game.player)) return { text: 'Target framed. Move sideways for a new angle.' };
    if (wideAngleUnlocked(game) && crowdInFrame(game, target)) return { text: 'Group shot lined up', readyKey: CLASS_TECHNIQUE_SHORTCUT };
    if (distance(game.player, target) <= CLOSE_RANGE) return { text: 'Close-up lined up', readyKey: 'X' };
    return { text: 'New angle lined up', readyKey: 'X' };
  },
};

const queueSteps = new WeakMap();

function activeLine(game) {
  const line = game.classField;
  return line?.kind === 'queue' && game.tickCount < line.until ? line : null;
}

function lineDistance(line, at) {
  const x = Math.max(Math.min(line.x, line.x2), Math.min(at.x, Math.max(line.x, line.x2)));
  const y = Math.max(Math.min(line.y, line.y2), Math.min(at.y, Math.max(line.y, line.y2)));
  return chebyshev(at.x, at.y, x, y);
}

export const holdingLine=(line,at)=>lineDistance(line,at)<=HOLD_RANGE;

function linePlacement(game, target) {
  const p = game.player, w = game.world;
  const aim = foeAlive(target) ? { dx: target.x - p.x, dy: target.y - p.y } : p.facing;
  const dx = aim?.dx || 0, dy = aim?.dy || 0;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const aheadX = horizontal ? Math.sign(dx) || 1 : 0;
  const aheadY = horizontal ? 0 : Math.sign(dy);
  const tx = -aheadY, ty = aheadX;
  const middle = { x: p.x + aheadX, y: p.y + aheadY };
  const before = { x: middle.x - tx, y: middle.y - ty };
  const after = { x: middle.x + tx, y: middle.y + ty };
  const clear = (from, at) => w.inBounds(at.x, at.y) && !w.isBlocked(at.x, at.y)
    && (!w.stepOk || w.stepOk(from.x, from.y, at.x, at.y));
  if (!clear(p, middle)) return null;
  const a = clear(middle, before) ? before : middle;
  const b = clear(middle, after) ? after : middle;
  if (a === b) return null;
  return { kind: 'queue', x: a.x, y: a.y, x2: b.x, y2: b.y, until: game.tickCount + LINE_TICKS };
}

function slowCrossings(game, line) {
  const steps = queueSteps.get(line);
  if (!steps) return;
  for (const n of game.nearbyNpcs()) {
    if (!n.moving || !foeAlive(n) || !n.attackable || n.ally || n.def.boss || n.def.fixed || n.champion
      || !(n.moveDuration > 0) || lineDistance(line, n) === 0 || lineDistance(line, { x: n.tx, y: n.ty }) !== 0) {
      steps.delete(n);
      continue;
    }
    const seen = steps.get(n);
    if (seen?.x === n.x && seen.y === n.y && seen.tx === n.tx && seen.ty === n.ty && n.progress >= seen.progress) continue;
    steps.set(n, { x: n.x, y: n.y, tx: n.tx, ty: n.ty, progress: n.progress });
    n.moveDuration *= 1.6;
  }
}

function autoUseGuard(game, target, ab) {
  if (ab?.id !== HOLD_LINE || !foeAlive(target) || activeLine(game)
    || distance(game.player, target) > Math.max(3, game.attackRange())) return false;
  const nearShrine = target.wave && game.waves?.active && game.waves.shrineDist?.(game.player) <= 4;
  return !!(target.def.boss || nearShrine) && !!linePlacement(game, target);
}

export const marshalPlaystyle = {
  autoUseGuard,

  activate(game, ab, target) {
    if (game.player.alive && (ab.id === HOLD_LINE || ab.id === SINGLE_FILE)) {
      const line = linePlacement(game, target);
      if (line) {
        game.classField = line;
        queueSteps.set(line, new WeakMap());
        slowCrossings(game, line);
        game.bus.emit('profession');
      }
    }
    // Guard, next-hit, cost and cooldown still use the usual ability path.
  },

  prepare(game, target, ab) {
    if (ab?.id !== BARRIER_TAP && ab?.id !== QUEUE_FINISHER) return ab;
    const line = activeLine(game);
    if (!line || !holdingLine(line,game.player)) return ab;
    if (ab.id === BARRIER_TAP) return { ...ab, professionGain: (ab.professionGain || 0) + 1 };
    return { ...ab, dmgMul: (ab.dmgMul || 1) * 1.15 };
  },

  tick(game) {
    if (game.classField?.kind !== 'queue') return;
    const line = game.player.alive && activeLine(game);
    if (line) slowCrossings(game, line);
    else {
      game.classField = null;
      game.bus.emit('profession');
    }
  },

  reset(game) { if (game.classField?.kind === 'queue') game.classField = null; },

  autoAllow(game, target, ab) {
    const line = activeLine(game);
    if (ab.id === SINGLE_FILE && line) return false;
    if (ab.id !== QUEUE_FINISHER || !line || game.tickCount + 3 >= line.until || game.player.hp < game.maxHp() * 0.5) return true;
    return lineDistance(line, game.player) !== HOLD_RANGE + 1;
  },

  autoMove(game, target, ready) {
    const line = activeLine(game);
    if (!line || !ready('X') || game.player.isMoving || lineDistance(line, game.player) !== HOLD_RANGE + 1
      || game.player.hp < game.maxHp() * 0.5 || game.tickCount + 2 >= line.until) return null;
    return game.classTacticalStep?.(target, (at) => holdingLine(line,at) ? 1 : -Infinity) || null;
  },

  autoPriority(game, target) {
    const line = activeLine(game);
    if (!line) return ['C', CLASS_TECHNIQUE_SHORTCUT, 'B', 'X', 'Z'];
    if (!holdingLine(line,game.player)) return ['B', 'X', 'C', CLASS_TECHNIQUE_SHORTCUT, 'Z'];
    return professionPoints(game, target) < 3 ? ['Z', 'X', 'B', 'C', CLASS_TECHNIQUE_SHORTCUT] : ['X', 'B', 'Z', 'C', CLASS_TECHNIQUE_SHORTCUT];
  },

  status(game) {
    const line = activeLine(game);
    if (!line) return { text: 'Place a stanchion line with C', readyKey: 'C' };
    if (!holdingLine(line,game.player)) return { text: 'Return within two tiles of your line' };
    return { text: 'Holding the line · extra Order and a stronger finisher', readyKey: 'X' };
  },
};
