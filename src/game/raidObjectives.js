// Every street has one optional objective. Progress, hazards and effects
// belong to that street's temporary opponent, never to a wild counterpart.
import { TICK_MS } from '../config.js';
import { staggerFoe } from './combat.js';

const switches = [[-9, 0], [9, 0], [0, 6]];
const relays = [[-4, 0], [4, 0], [0, 1]];
const HOLD = 2, SILENCE = 10, STUN = 5;
const seconds = ticks => ticks * TICK_MS / 1000;
const tasks = {
  trip: { instruction: 'Step on the mark', effect: `Stop ground attacks for ${seconds(SILENCE)}s` },
  hold: { instruction: `Hold the mark for ${seconds(HOLD)}s`, effect: `Stun for ${seconds(STUN)}s` },
  link: { instruction: 'Reach both marks in order', effect: 'Cut defence and max hit by 35%' },
};

export const RAID_PLANS = {
  johor_bahru: {
    tasks: [['trip', 'Cut the toll chain'], ['link', 'Reconnect the signals'], ['hold', 'Open the sluice']],
    phase: 'Chain sweep', hazards: ['ring', 'cross', 'line'], hint: 'Step close, then dodge diagonally.',
  },
  melaka: {
    tasks: [['hold', 'Ring the street bell'], ['trip', 'Douse the fuse'], ['link', 'Turn both cannons']],
    phase: 'Fort barrage', hazards: ['meteors', 'twin', 'rain'], hint: 'Move out of the shell bursts, then stand between the volleys.',
  },
  george_town: {
    tasks: [['link', 'Join the mural halves'], ['hold', 'Light the jetty lamp'], ['trip', 'Spill the ink']],
    phase: 'Ink trail', hazards: ['chase', 'blast', 'ring'], hint: 'Keep moving through three splashes, then close in.',
  },
  batam: {
    tasks: [['trip', 'Vent the furnace'], ['hold', 'Lower the crane'], ['link', 'Reverse the magnets']],
    phase: 'Magnetic storm', hazards: ['cross', 'quake', 'twin'], hint: 'Dodge diagonally, then get clear of the quake.',
  },
  tanjung_pinang: {
    tasks: [['hold', 'Haul in the ropes'], ['link', 'Relight the beacons'], ['trip', 'Sound the gong']],
    phase: 'Pearl tide', hazards: ['twin', 'ring', 'nova'], hint: 'Stay between the waves, move in, then retreat.',
  },
  pekanbaru: {
    tasks: [['link', 'Pass the drum signal'], ['trip', 'Cut the snare'], ['hold', 'Stop the loom']],
    phase: 'Golden shuttle', hazards: ['line', 'chase', 'cross'], hint: 'Sidestep the thread and keep moving until the cross lands.',
  },
};

export function raidTask(place, district) {
  const [kind, name] = RAID_PLANS[place.port || place.id].tasks[district];
  return { kind, name, ...tasks[kind] };
}

export function streetObjective(raid) {
  const [dx, dy] = switches[raid.district];
  return { ...raidTask(raid.place, raid.district), x: raid.town.x + dx, y: raid.town.y + dy,
    progress: 0, entered: null, done: false };
}

function rally(g, raid) {
  const { foe, tier, place } = raid;
  const { phase, hazards, hint } = RAID_PLANS[place.port || place.id];
  raid.rally = phase;
  // Keep the first phase's telegraphs intact. Never fire the new pattern
  // through an existing warning or a player's successful interruption.
  const wait = g.hazards.reduce((n, h) => h.npc === foe ? Math.max(n, h.fireTick - g.tickCount + 1) : n, 1);
  foe._hzi = -1;
  foe.def.ability = { ...foe.def.ability, name: phase, desc: hint, hazards };
  foe.def.aoeEvery = 7 - tier;
  foe.aoeCooldown = Math.max(wait, Math.min(foe.aoeCooldown, 2), (raid.silencedUntil || 0) - g.tickCount);
  g.addHitsplat(foe, 0, { text: phase });
  g.msg(foe.name + ' · ' + phase + '! ' + hint, 'combat');
  g.bus.emit('quest');
}

export function advanceStreet(g, raid) {
  const { foe, objective: point } = raid;
  if (raid.district === 2 && !raid.rally && foe.hp * 2 <= foe.maxHp) rally(g, raid);
  if (point.done) return;
  // Check the occupied tile, not the clicked destination. Walking away
  // resets a hold, but a completed first relay stays activated.
  if (Math.max(Math.abs(g.player.x - point.x), Math.abs(g.player.y - point.y)) > 1) {
    if (point.entered !== null) {
      point.entered = null;
      point.progress = 0;
      g.bus.emit('quest');
    }
    return;
  }
  if (point.kind === 'link' && !point.progress) {
    const [dx, dy] = relays[raid.district];
    point.x = raid.town.x + dx;
    point.y = raid.town.y + dy;
    point.progress = .5;
    point.instruction = 'Reach the second mark';
    g.msg(point.name + ' · First mark lit. Reach the second mark.', 'system');
    g.bus.emit('quest');
    return;
  }
  if (point.kind === 'hold') {
    point.entered ??= g.tickCount;
    point.progress = (g.tickCount - point.entered) / HOLD;
    if (point.progress < 1) {
      g.bus.emit('quest');
      return;
    }
    // A normal stagger only delays basic attacks. Pause the chase and new
    // area attacks as well, while leaving existing ground warnings intact.
    staggerFoe(foe, STUN);
    foe.groundMoveUntil = g.tickCount + STUN;
    foe.stop();
    foe.windup = 0;
  } else if (point.kind === 'trip') {
    g.hazards = g.hazards.filter(h => h.npc !== foe);
    raid.silencedUntil = g.tickCount + SILENCE + 1;
    foe.aoeCooldown = Math.max(SILENCE + 1, foe.aoeCooldown);
  } else {
    foe.def.defence = Math.max(1, Math.round(foe.def.defence * .65));
    foe.def.maxHit = Math.max(1, Math.round(foe.def.maxHit * .65));
  }
  point.done = true;
  raid.secured++;
  g.addHitsplat(foe, 0, { text: { hold: 'Stunned', trip: 'Interrupted', link: 'Weakened' }[point.kind] });
  g.spawnSparkle(g.player, '#79ffd6', 12);
  g.msg(point.name + ' · ' + point.effect + '. Cargo secured ' + raid.secured + '/3. Finish the raid to collect it.', 'level');
  g.bus.emit('quest');
}
