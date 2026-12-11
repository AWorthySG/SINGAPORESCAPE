import { TEMASEK_CARGO_STEPS } from '../data/regionQuests.js';
import { TERRAIN } from '../data/world.js';
import { findPath } from '../engine/pathfinding.js';

export const TEMASEK_QUEST = 'rq_temasek';
const TEMASEK_HANDOFF = 3;
const TUAS = 'Tuas Docklands';
const TEMASEK = 'Temasek Ruins';
const CARGO_CRATE = 'seal_cargo_crate';
const FINAL_CARGO_STEP = { ...TEMASEK_CARGO_STEPS.rebuild, to: 'rq_nadia' };

export function temasekManifest(game) {
  const q = game.quests[TEMASEK_QUEST];
  const choice = game.story?.picks?.ch10;
  const shipped = choice === 'evil' ? 11 : 12;
  const total = 12;
  const accounted = q?.state === 'done' || q?.sealCargo === 'recovered' ? total : shipped;
  let phase = null;
  if (q?.state === 'active' && q.step === TEMASEK_HANDOFF) {
    if (q.sealCargo === 'catalogued' || q.sealCargo === 'recovered') phase = 'rebuild';
    else if (q.sealCargo === 'seeking') phase = 'recover';
    else if (choice === 'evil') phase = 'trace';
    else if (choice === 'good') phase = 'catalogue';
  }
  return { shipped, accounted, total, phase };
}

const contact = (game, id) => game._rqGivers?.[id] || game.npcs.find((n) => n.npcId === id);

function placed(game, obj) {
  return !!obj && game.world.objectAt(obj.x, obj.y) === obj;
}

/** Find a clear spot connected to Goh's yard, leaving the paths and posts open. */
function cargoTile(game, anchor, region, near, far) {
  const world = game.world;
  const from = { x: anchor.spawnX ?? anchor.x, y: anchor.spawnY ?? anchor.y };
  const occupied = new Set(game.npcs.map((n) => world.idx(n.spawnX ?? n.x, n.spawnY ?? n.y)));
  occupied.add(world.idx(game.player.x, game.player.y));
  for (let r = near; r <= far; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = from.x + dx, y = from.y + dy;
      if (!world.inBounds(x, y) || world.zoneAt(x, y)?.name !== region || world.isBlocked(x, y)
        || world.objectAt(x, y) || occupied.has(world.idx(x, y)) || world.terrainAt(x, y) === TERRAIN.PATH) continue;
      if (findPath(game.pathCfg(), from, { x, y }, { range: 1, maxNodes: 400 }).length) return { x, y };
    }
  }
  return null;
}

function postManifest(game, current, giver, region, sign) {
  const existing = placed(game, current);
  if (existing && current.sign === sign) return current;
  const tile = existing ? current : giver && cargoTile(game, giver, region, 2, 8);
  if (!tile) return null;
  if (existing) game.world.removeObject(current);
  return game.world.addObject('sign', tile.x, tile.y, { sign });
}

/** Load restores the same objective; choosing the cargo route refreshes the world props. */
export function syncSealCargo(game) {
  const goh = contact(game, 'rq_goh');
  const state = (game._sealCargoObjects ||= {});
  const world = game.world;
  const { shipped, accounted, total, phase } = temasekManifest(game);
  const choice = game.story?.picks?.ch10;
  if (choice || game.story?.done?.has('ch10')) {
    const quest = game.quests[TEMASEK_QUEST];
    const delivered = choice || quest?.state === 'done';
    const status = delivered ? `${shipped}/${total} shipped` : `${total}/${total} at the dock`;
    const progress = quest?.sealCargo;
    const recovered = progress === 'recovered';
    const dockSign = `Seal-glass manifest · ${status}${recovered ? ` · ${accounted}/${total} accounted for` : ''}`;
    state.manifest = postManifest(game, state.manifest, goh, TUAS, dockSign);
    const ledger = !delivered ? 'Awaiting Tuas manifest'
      : accounted > shipped ? `${accounted}/${total} accounted for`
        : progress === 'catalogued' ? `${accounted}/${total} catalogued` : `${shipped}/${total} received`;
    state.ledger = postManifest(game, state.ledger, contact(game, 'rq_nadia'), TEMASEK, `Temasek seal ledger · ${ledger}`);
  }
  if (phase !== 'recover') {
    if (placed(game, state.crate)) world.removeObject(state.crate);
    state.crate = null;
  } else if (!placed(game, state.crate) && goh) {
    const tile = cargoTile(game, goh, TUAS, 5, 13);
    if (tile) state.crate = world.addObject(CARGO_CRATE, tile.x, tile.y, { art: 'obj-home_chest' });
  }
}

export function temasekCargoStep(game) {
  const { phase } = temasekManifest(game);
  if (!phase) return null;
  if (phase === 'rebuild') return FINAL_CARGO_STEP;
  if (phase === 'recover') {
    if (placed(game, game._sealCargoObjects?.crate)) {
      return { ...TEMASEK_CARGO_STEPS.recover, objId: CARGO_CRATE, zone: TUAS };
    }
    const step = TEMASEK_CARGO_STEPS.retrieveFromGoh;
    if (contact(game, step.to)) return step;
    return { ...step, to: 'rq_nadia', text: 'Collect the recovered crate from Dr Nadia',
      opening: 'The harbour crew sent the missing crate to me. Can you help check the shipping mark?' };
  }
  const step = TEMASEK_CARGO_STEPS[phase];
  if (contact(game, step.to)) return step;
  return { ...step, to: 'rq_nadia', text: step.text.replace('Farah at the Temasek dig camp', 'Dr Nadia') };
}

export function setTemasekCargo(game, progress) {
  game.quests[TEMASEK_QUEST].sealCargo = progress;
  syncSealCargo(game);
  game.saveSoon = true;
  game.bus.emit('quest');
}

export function recoverSealCrate(game, obj) {
  if (obj?.objId !== CARGO_CRATE || obj !== game._sealCargoObjects?.crate
    || !placed(game, obj) || temasekManifest(game).phase !== 'recover') return false;
  setTemasekCargo(game, 'recovered');
  game.msg('You recover the twelfth crate. The dock crew will send it ahead. Help Dr Nadia rebuild the Night Seal in Temasek.', 'system');
  game.bus.emit('sfx', 'interact:quest');
  return true;
}

export function sealCargoSceneLines(game, chapter, part, lines) {
  const choice = game.story?.picks?.ch10;
  const progress = game.quests[TEMASEK_QUEST]?.sealCargo;
  if (chapter === 'ch10' && part === 'outro' && choice === 'evil') {
    lines[0] = { who: 'rq_goh', text: 'Eleven crates of seal glass, all labelled “kitchen tiles”. The manifest has room for one more. Take this copy to Dr Nadia in the Temasek Ruins.' };
  } else if (chapter === 'ch11' && part === 'intro' && choice === 'evil') {
    lines.unshift({ who: 'rq_nadia', text: 'The Tuas manifest says eleven of twelve. We can read the carvings and open the chamber while Farah checks where the last crate went.' });
  } else if (chapter === 'ch11' && part === 'outro' && progress === 'recovered') {
    lines.unshift({ who: 'rq_nadia', text: 'The glass from the crate you traced through Tuas fit the last break in the seal.' });
  }
}
