// A Fieldwork order on a timed site must keep its species and supplies.
// Standard Auto Gather is free to pick the highest unlocked seed or flower.
import { APIARIES, FRAME, SMOKER, PROPOLIS_CHANCE, JELLY_CHANCE } from '../data/beekeeping.js';
import { FARMS } from '../data/kampongkeeping.js';
import { ORCHID_BY_ITEM } from '../data/orchids.js';
import { cropFor, DURIAN_CULTIVARS, RAINCAP } from '../data/trades.js';
import { FIELD_FIND_CHANCE } from '../data/fieldMaterials.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { getItem } from '../data/items.js';
import { fieldForecast } from './fieldweather.js';
import { gatheringTravel, safeRouteCfg } from './whatnext.js';

const hiveExtras = { beeswax: FIELD_FIND_CHANCE, propolis: PROPOLIS_CHANCE, royal_jelly: JELLY_CHANCE };

// Describe a specific source. Never put different seeds, species or apiary
// types in one option, even if they can yield the same find.
export function fieldTendingOptions(game, harvestId) {
  const choices = [];
  const add = (kind, skill, source, objId, name, note, chance = 1) => {
    const option = { kind, skill, level: source.level, key: kind + ':' + (source.id || objId),
      name, note, chance, objIds: [objId], source, advance: advanceFieldTending };
    refreshSite(game, option);
    choices.push(option);
  };
  for (const a of APIARIES) {
    if (a.honey === harvestId || hiveExtras[harvestId]) {
      add('hive', 'beekeeping', a, a.hive, a.name,
        'Stock a hive frame and collect with a bee smoker in ' + a.region + '.', hiveExtras[harvestId]);
    }
  }
  for (const f of FARMS) {
    if (f.produce === harvestId || f.extra?.id === harvestId) {
      add('pen', 'kampong_keeping', f, f.pen, f.name,
        'Collect in ' + f.region + '. Feeding uses ' + getItem(f.treat).name + ' first, then kampong feed.',
        f.produce === harvestId ? 1 : f.extra.chance);
    }
  }
  const flower = ORCHID_BY_ITEM[harvestId];
  if (flower?.spray === harvestId) {
    add('orchid', 'orchids', flower, 'orchid_pot', flower.name + ' · Orchid pot',
      'Pot a ' + flower.name + ' seedling and cut it in bloom at the orchid house.');
  }
  const crops = harvestId === 'durian' ? ['durian', ...DURIAN_CULTIVARS.map(([id]) => id)] : [harvestId];
  for (const id of crops) {
    const c = cropFor(id);
    if (c) add('farm', 'farming', c, 'farm_patch', c.name + ' · Farm patch',
      'Plant ' + getItem(c.seed).name + ' and wait for the crop to ripen.');
  }
  if (harvestId === 'raincap_mushroom') {
    add('raincap', 'herblore', RAINCAP, 'raincap_patch', 'Raincap trail',
      'One find per shower. Auto Gather waits for the trail to be damp after rain.');
  }
  return choices;
}

// Harvest before planting. If a matching plant, animal or hive is already
// maturing, wait for it rather than using more supplies for surplus harvests.
function refreshSite(game, option) {
  const { skill, kind, level, source: s } = option;
  const finished = [], growing = [], unused = [];
  let need = '', blocked = '';
  const place = (node, started, remaining) => {
    if (!started) unused.push(node);
    else if (remaining > 0) growing.push(node);
    else finished.push(node);
  };
  switch (kind) {
    case 'hive':
      for (const o of game.bees.hives) {
        if ((o.honey || game.bees.honeyFor(o).id) === s.id) place(o, o.frame, o.fillLeft);
      }
      if (!game.hasTool(SMOKER)) blocked = 'Bring a bee smoker to harvest honey.';
      if (!game.inventory.has(FRAME)) need = 'Bring a hive frame from Farmer Lim or build one at a workbench.';
      break;
    case 'pen':
      for (const o of game.keeping.pens) {
        if (game.keeping.farmOf(o).id === s.id) place(o, o.fed, o.readyLeft);
      }
      if (unused.length && !game.keeping.feedFor(unused[0])) need = 'Bring kampong feed or ' + getItem(s.treat).name + '.';
      break;
    case 'orchid':
      for (const o of game.orchids.allPots()) {
        if (!o.kind || o.kind === s.id) place(o, o.kind, o.growLeft);
      }
      if (!game.inventory.has(s.seedling)) need = 'Bring a ' + s.name + ' seedling' +
        (s.hybrid ? ' from a cross or the nursery once registered.' : ' from a farm shop.');
      break;
    case 'farm':
      game._farms ||= game.world.objects.filter(o => o.def.type === 'farm');
      for (const o of game._farms) {
        if (!o.crop || o.crop === s.id) place(o, o.crop, o.growLeft);
      }
      if (!game.inventory.has(s.seed)) need = 'Bring ' + getItem(s.seed).name + ' for this patch.';
      break;
    case 'raincap': {
      const { damp, slot } = fieldForecast(game.playMs);
      if (game.world.raincapPatch) place(game.world.raincapPatch, true, damp && slot !== game.lastRaincapSlot ? 0 : 1);
      break;
    }
  }
  const nodes = finished.length ? finished : growing.length ? growing : unused;
  const from = game.playerTile();
  const distance = o => Math.max(Math.abs(o.x - from.x), Math.abs(o.y - from.y));
  nodes.sort((a, b) => distance(a) - distance(b));
  option.nodes = nodes;
  option.waiting = nodes === growing;
  option.reason = game.skills.level(skill) < level ? 'Requires ' + SKILL_BY_ID[skill].name + ' level ' + level + '.'
    : blocked || (!nodes.length ? 'No free or matching site is available.' : nodes === unused ? need : '');
}

function tend(game, option, obj) {
  const { kind, source } = option;
  if (kind === 'hive') return game.bees.tend(obj);
  if (kind === 'pen') return game.keeping.tend(obj);
  if (kind === 'orchid') return game.orchids.tend(obj, source.id);
  const target = { x: obj.x, y: obj.y };
  return game.beginAction({ type: kind, obj, target, seed: source.seed }, target, true);
}

// Each completed action returns to the same order in _autoLifeTick. Check
// availability again after transfers and when a crop or the weather changes.
function advanceFieldTending(game, option) {
  refreshSite(game, option);
  if (option.reason || option.waiting) return option.reason;
  const trip = gatheringTravel(game, option.nodes, { preferFastTravel: true });
  if (!trip) return 'No safe route to ' + option.name + ' is available.';
  const job = game._autoLife;
  const resume = () => game.autoGather && game._autoLife === job && !game.autoBattle && !game.autoQuest
    && !game.waves.active && !advanceFieldTending(game, option);
  const ok = game._autoRun(() => game._travelAction(trip, () => tend(game, option, trip.goal), resume));
  if (!ok) return 'Could not reach ' + option.name + '.';
  const a = game.player.action;
  if (a) {
    a.autoLifeSkill = option.skill;
    if (game.player.isMoving) a.avoidTile = safeRouteCfg(game).isBlocked;
  }
  return '';
}
