import { setGameInterval, clearGameTimer } from '../core/loop-controller.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { expeditionReward } from '../data/expeditionRewards.js';
import { getItem } from '../data/items.js';
import { portArtKey, portArtSrc } from '../data/portArchitecture.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { raidCargo, RAID_COIN_BONUS, PILLAGE_COIN_BONUS } from '../game/raidSupplies.js';
import { buildingLoot } from '../game/buildingLoot.js';
import { siegeRemaining } from '../game/siege.js';
import { RAID_PLANS, raidTask } from '../game/raidObjectives.js';
import { PORT_BY_NODE } from '../data/portResources.js';
import { entryIssue } from '../game/expeditions.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { overseasGoal, followOverseasGoal } from '../game/overseasQuests.js';
import { actorPortrait, catalogueNodeArt } from '../render/sprites.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { openOverseasQuests } from './overseasQuests.js';

const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const settlements = 'Towns & villages';
const layers = [settlements, 'Landmarks', 'Bosses', 'Monsters', 'Resources', 'Local finds'];
const directions = 'The blue dot is you. Tap the map to mark a destination.';
const raidFor = town => SETTLEMENT_RAIDS.find(place => place.id === town?.id);

function recoveryTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

// Map entries retain their real targets. A monster can wander and a tree can
// regrow while the map is open. Prefer an available target over a closer wait.
export function overseasPlaces({ world, player, npcs }, layer) {
  if (layer === settlements) return [...overseasPlaces({ world }, 'Towns'), ...overseasPlaces({ world }, 'Villages')];
  if (layer === 'Villages') return (world.villages || []).map(town => ({
    town, at: town, name: town.name, picture: { src: portArtSrc(portArtKey(town.id, 'hall')) },
  }));
  if (layer === 'Towns') return world.towns.map(town => ({
    town, at: town, name: town.name, picture: { src: 'assets/overseas/' + town.id + '.webp' },
  }));
  if (layer === 'Landmarks') {
    // Keep each town together. Walk to the frontage, without automatically
    // starting a shift at the counter or resting at a monument.
    const sights = world.objects.filter(o => o.sight);
    return [...world.towns].sort((a, b) => distance(player, a) - distance(player, b)).flatMap(town =>
      sights.filter(o => o.portTown === town.id).map(sight => {
        const width = sight.def.footprint?.[0] || 1;
        const at = { x: sight.x + Math.floor(width / 2), y: sight.y + 1 };
        return { at, sight, district: town.name, name: sight.def.name, picture: { src: portArtSrc(sight.art) } };
      }));
  }
  const nearest = new Map();
  const gathering = layer === 'Resources' || layer === 'Local finds';
  for (const at of gathering ? world.objects : npcs) {
    const def = at.def;
    if (layer === 'Local finds' && !PORT_BY_NODE[at.objId]) continue;
    if (gathering ? !def.skill : !def.attackable || at.temporary || at.ally || !!def.boss !== (layer === 'Bosses')) continue;
    const key = gathering ? at.objId : at._homeProfile ? at.npcId + ':' + at._homeProfile.zone : at.npcId;
    const waiting = gathering ? !!at.depleted : !at.alive;
    const old = nearest.get(key);
    if (old && (old.waiting !== waiting ? waiting : distance(player, old.at) <= distance(player, at))) continue;
    nearest.set(key, { at, waiting, name: !gathering && at._homeProfile ? def.name + " · Lv " + def.level : def.name, obj: gathering ? at : null });
  }
  return [...nearest.values()].sort((a, b) => distance(player, a.at) - distance(player, b.at))
    .map(place => ({ ...place, picture: gathering
      ? place.at.art?.startsWith('overseas/') ? { src: portArtSrc(place.at.art) } : catalogueNodeArt(place.at.objId)
      : actorPortrait(place.at) }));
}

function node(parent, tag, kind, text) {
  const el = document.createElement(tag);
  el.className = 'oa-' + kind;
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}

function button(parent, kind, text, action) {
  const el = node(parent, 'button', kind, text);
  el.type = 'button';
  el.onclick = action;
  return el;
}

function icon(parent, place) {
  if (!place.picture?.src) {
    const symbol = node(parent, 'span', 'symbol', place.at.def?.emoji || '✦');
    symbol.setAttribute('aria-hidden', 'true');
    return;
  }
  const image = node(parent, 'img', 'image');
  image.alt = '';
  image.src = place.picture.src;
  if (place.picture.tint) image.style.filter = place.picture.tint;
}

function buildingDrops(row, loot) {
  if (!loot) return;
  const list = node(row, 'ul', 'drops');
  list.setAttribute('aria-label', 'Loot on destruction');
  const item = ([id, qty], bonus = false) => {
    const drop = node(list, 'li', 'drop');
    if (bonus) drop.classList.add('oa-bonus');
    const art = node(drop, 'span', 'drop-art');
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = lazyIcon(itemIconSVG(id, 30));
    node(drop, 'strong', 'drop-rate', bonus ? Math.round(loot.chance * 100) + '% bonus' : 'Guaranteed');
    node(drop, 'span', 'drop-item', qty + ' × ' + getItem(id).name);
  };
  for (const goods of loot.goods) item(goods);
  item(loot.bonus, true);
}

export function openOverseasAtlas(ui, back = null, focus = null) {
  const { game } = ui, { world, player } = game;
  if (!world.country || !world.towns?.length) return;
  ui.openModal(world.country + ' map', body => {
    if (ui.modal.overseasAtlas) return;
    ui.modal.overseasAtlas = true;
    body.replaceChildren();
    const root = node(body, 'section', 'root');
    const bar = node(root, 'div', 'bar');
    const here = node(bar, 'strong', 'here');
    button(bar, 'quests', 'Town quests', () => {
      const restore = selected.sight || selected.town?.id || { x: selected.at.x, y: selected.at.y, label: selected.name };
      openOverseasQuests(ui, () => openOverseasAtlas(ui, back, restore), selected.town?.port || selected.town?.id || selected.sight?.portTown || selected.questId);
    });
    button(bar, 'return', 'Return to Singapore', () => ui.returnToSingapore());

    const filters = node(root, 'div', 'filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Show on map');
    const tabs = layers.map(layer => button(filters, 'filter', layer, () => show(layer)));
    const board = node(root, 'div', 'board');
    const chart = node(board, 'div', 'chart');
    const terrain = node(chart, 'canvas', 'land');
    terrain.width = world.width;
    terrain.height = world.height;
    terrain.setAttribute('aria-label', world.country + ' terrain. Select a destination below or tap the map.');
    // Reuse the main map's background worker and its low-resolution fallback.
    // Only the pins move while the application finishes painting this country.
    ui._warmWorldMap(true);
    let painted = null;
    const pins = node(chart, 'div', 'pins');
    const quest = button(chart, 'quest-pin', '!', () => showQuest());
    const marker = node(chart, 'span', 'target');
    const me = node(chart, 'span', 'player');
    me.title = 'You are here';
    const hint = node(board, 'p', 'hint', directions);
    const modes = node(board, 'div', 'modes');
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', 'Choose raid type');
    let pillage = false;
    const normal = button(modes, 'normal', 'Town raid', () => chooseMode(false));
    const sack = button(modes, 'pillage', 'Pillage · +' + PILLAGE_COIN_BONUS + '% coins', () => chooseMode(true));
    const recovery = node(board, 'p', 'recovery');
    const detail = node(board, 'div', 'detail');
    const portrait = node(detail, 'img', 'portrait');
    portrait.alt = '';
    const caption = node(detail, 'div', 'caption');
    const name = node(caption, 'strong', 'name');
    const summary = node(caption, 'span', 'summary');
    const walk = button(detail, 'walk', 'Walk here', () => {
      if (game.world !== world) return;
      if (selected.questId) {
        if (!followOverseasGoal(game, selected.questId)) hint.textContent = 'No route to this quest step yet.';
        return;
      }
      const { at, name: label, obj } = selected;
      if (!ui.startMapTravel({ x: at.x, y: at.y, label, obj })) hint.textContent = 'No route here. Choose a nearby open tile.';
    });
    const controls = node(detail, 'div', 'challenge');
    const difficulty = node(controls, 'select', 'tier');
    difficulty.setAttribute('aria-label', 'Raid difficulty');
    const cargo = node(caption, 'span', 'cargo');
    const raid = button(controls, 'raid', 'Start raid', () => {
      if (game.world !== world || !selected.town) return;
      const place = raidFor(selected.town);
      const issue = entryIssue(game, place, difficulty.selectedIndex, pillage);
      if (issue) { hint.textContent = issue; return; }
      ui.openTownRaid(place.id, difficulty.selectedIndex, pillage);
    });
    const plan = node(board, 'details', 'plan');
    const planLabel = node(plan, 'summary', 'plan-label');
    const planBody = node(plan, 'div', 'plan-body');
    function chooseMode(attackBuildings) {
      pillage = attackBuildings;
      previewRaid();
      refresh();
    }
    function previewRaid() {
      const place = raidFor(selected.town);
      plan.hidden = cargo.hidden = !place || !!game.townRaid;
      modes.hidden = cargo.hidden || !!place?.port;
      if (cargo.hidden) return;
      normal.setAttribute('aria-pressed', String(!pillage));
      sack.setAttribute('aria-pressed', String(pillage));
      raid.textContent = pillage ? 'Start pillage' : 'Start raid';
      raid.classList.toggle('oa-razing', pillage);
      const tier = difficulty.selectedIndex;
      const goods = raidCargo(place, tier, 0, pillage).map(([id, qty]) => qty + ' × ' + getItem(id).name);
      const coins = EXPEDITION_TIERS[tier].coins;
      goods.unshift(Math.round(coins * (pillage ? 1 + PILLAGE_COIN_BONUS / 100 : 1)) + ' coins');
      const reward = expeditionReward(place.id);
      if (reward && !game.expeditions?.[place.id]?.[tier]) goods.push('First clear · ' + getItem(reward).name);
      cargo.textContent = (pillage ? 'On victory · ' : '') + goods.join(' · ');
      const record = game.expeditions?.[place.id]?.[tier];
      const best = record ? ' · Best ' + (record.secured || 0) + '/3 · ' + (record.best / 1000).toFixed(1) + 's' : '';
      const max = 3 * RAID_COIN_BONUS + (pillage ? PILLAGE_COIN_BONUS : 0);
      planLabel.textContent = (pillage ? 'Siege plan & loot · ' + EXPEDITION_TIERS[tier].name : 'Optional objectives') + ' · Up to ' + Math.round(coins * (1 + max / 100)) + ' coins' + best;
      planBody.replaceChildren();
      if (place.port) {
        const role = focus?.portTown === place.id ? focus.sight : 'street';
        const [building, story] = place.buildings[role] || place.buildings.street;
        node(planBody, 'p', 'lore', building + ' · ' + story);
      }
      if (pillage) {
        node(planBody, 'p', 'tactics', 'Use Attack building, active skills, a ram or a torch. Destroy the building first to stun its guard for 3 seconds. Buildings return after 5 minutes.');
        node(planBody, 'p', 'pickup', 'Each building drops its own loot when it falls. Your character collects it automatically, even before you win the raid.');
      }
      const [drop, amount] = raidCargo(place, tier, 1).at(-1);
      node(planBody, 'p', 'reward', 'Reach each mint mark before its guard falls for ' + amount + ' × ' + getItem(drop).name +
        ' and +' + RAID_COIN_BONUS + '% of base coins on victory. Secure all three to double the base cargo too.');
      for (const [district, foe] of [place.mini, place.defender, place.boss].entries()) {
        const task = raidTask(place, district);
        const row = node(planBody, 'div', 'street');
        const role = ['street', 'hall', 'feature'][district];
        let target = place.districts[district];
        if (pillage) {
          const building = world.landmarks.find(o => o.portTown === place.id && o.sight === role);
          if (building) {
            target = building.def.name;
            icon(row, { picture: { src: portArtSrc(building.art) } });
          }
        }
        node(row, 'strong', 'street-name', (district + 1) + ' · ' + target + ' · ' + foe[1]);
        node(row, 'span', 'task', (pillage ? 'Optional · ' : '') + task.name + ' · ' + task.instruction + '. ' + task.effect + '.');
        if (pillage) buildingDrops(row, buildingLoot(place.id, role, tier));
      }
      const { phase, hint: dodge } = RAID_PLANS[place.port || place.id];
      node(planBody, 'p', 'phase', place.boss[1] + ' at 50% HP · ' + phase + '. ' + dodge);
      hint.textContent = pillage
        ? (place.port ? 'Pillage · +' + PILLAGE_COIN_BONUS + '% coins. ' : '') + 'Defeat three guards and destroy their buildings with attacks and skills. Stay within 16 tiles of the centre.'
        : 'Defeat three foes within 16 tiles of town centre. Reach the mint marks before each victory for extra cargo.';
    }
    difficulty.onchange = previewRaid;
    const goal = button(board, 'goal', '', () => showQuest(selected.town?.id));
    const raidLink = button(board, 'goal', 'View town raids', () => show(settlements, selected.sight.portTown));
    const list = node(root, 'div', 'list');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Destinations');
    let selected, entries = [];

    function position(el, { x, y }) {
      el.style.left = (100 * (x + .5) / world.width) + '%';
      el.style.top = (100 * (y + .5) / world.height) + '%';
    }

    function refresh() {
      if (game.world !== world || !selected) return;
      const background = ui._mapBase || ui._minimapTerrain();
      if (background && painted !== background) {
        terrain.width = background.width;
        terrain.height = background.height;
        terrain.getContext('2d').drawImage(background, 0, 0);
        painted = background;
      }
      const { at, town, obj } = selected;
      const zone = world.zoneAt(player.x, player.y)?.name || world.country;
      here.textContent = zone + ' · ' + player.x + ', ' + player.y;
      position(me, player);
      for (const entry of entries) {
        position(entry.pin, entry.at);
        const n = distance(player, entry.at);
        entry.distance.textContent = n ? n + (n === 1 ? ' tile' : ' tiles') : 'Here';
        if (entry.town) {
          const active = game.townRaid?.place.id === entry.town.id;
          const left = active && game.townRaid.pillage ? 0 : siegeRemaining(game, entry.town.id);
          entry.pin.classList.toggle('oa-rebuilding', left > 0);
          entry.status.textContent = (entry.town.port ? 'Village' : 'Town') +
            (active ? ' · Raid in progress' : left > 0 ? ' · Rebuilding ' + recoveryTime(left) : entry.town.port ? ' · Pillage' : '');
        }
      }
      const remaining = town && siegeRemaining(game, town.id);
      recovery.hidden = !remaining || !!game.townRaid;
      if (!recovery.hidden) {
        recovery.textContent = 'Rebuilding · Pillage available in ' + recoveryTime(remaining)
          + (town.port ? '.' : '. You can still start a town raid.');
      }
      raid.disabled = !!(pillage && remaining);
      const step = overseasGoal(game, selected.questId);
      quest.hidden = !step;
      if (step) {
        position(quest, step);
        quest.title = step.title + ' · ' + step.text;
        quest.setAttribute('aria-label', quest.title);
      }
      if (selected.questId) {
        walk.hidden = !step;
        controls.hidden = plan.hidden = cargo.hidden = true;
        walk.textContent = 'Go to quest';
        if (step) {
          selected.at = step;
          name.textContent = step.title;
          position(marker, step);
        }
        summary.textContent = step?.text || 'Quest complete';
        return;
      }
      position(marker, at);
      const inTown = town && distance(player, town) <= 12;
      controls.hidden = !inTown || !!game.townRaid;
      walk.hidden = !!inTown;
      walk.textContent = selected.sight ? 'Visit' : obj ? 'Go to resource' : town?.port ? 'Walk to village' : 'Walk here';
      const loc = world.zoneAt(at.x, at.y)?.name || world.country;
      const def = at.def;
      const local = obj && PORT_BY_NODE[obj.objId];
      const level = def?.level || def?.catches?.[0]?.level || 1;
      const info = selected.district || (!def ? loc : (obj ? SKILL_BY_ID[def.skill]?.name || def.skill : def.boss ? 'Boss' : 'Monster')
        + ' · Lv ' + level + (local ? ' · ' + local.name : '') + ((obj ? at.depleted : !at.alive) ? ' · Respawning' : ''));
      const type = town?.port ? 'village' : 'town';
      summary.textContent = (town ? (inTown ? 'In ' + type : 'Enter ' + type + ' to raid') : info) + ' · ' + at.x + ', ' + at.y;
    }

    function choose(place) {
      selected = place;
      name.textContent = place.name;
      for (const entry of entries) {
        entry.row.setAttribute('aria-pressed', String(place === entry));
        entry.pin.setAttribute('aria-pressed', String(place === entry));
        // Six sights would stack on the same square at country scale.
        if (entry.sight) entry.pin.hidden = entry !== place;
      }
      marker.hidden = !!place.pin;
      portrait.hidden = !place.sight;
      if (place.sight) portrait.src = place.picture.src;
      const step = place.town && !place.town.port && overseasGoal(game, place.town.id);
      goal.hidden = !step;
      if (step) goal.textContent = 'Show quest · ' + step.text;
      raidLink.hidden = !place.sight?.portTown || !!game.townRaid;
      const local = place.obj && PORT_BY_NODE[place.obj.objId];
      hint.textContent = local ? local.use : place.sight?.def.examine || directions;
      pillage = !!place.town?.port;
      if (place.town) {
        difficulty.replaceChildren();
        const cleared = game.expeditions?.[place.town.id]?.length || 0;
        for (const [tier, rule] of EXPEDITION_TIERS.entries()) {
          const option = node(difficulty, 'option', 'difficulty', rule.name + (tier > cleared ? ' · Locked' : ''));
          option.disabled = tier > cleared;
        }
        difficulty.selectedIndex = 0;
      }
      previewRaid();
      refresh();
    }

    function selectTile(at) {
      choose({ at: { x: at.x, y: at.y }, name: at.label || 'Marked tile' });
    }
    function showQuest(id) {
      const step = overseasGoal(game, id);
      if (step) choose({ at: step, name: step.title, questId: step.id });
    }
    terrain.onclick = event => {
      const bounds = terrain.getBoundingClientRect();
      const x = Math.floor((event.clientX - bounds.left) * world.width / bounds.width);
      const y = Math.floor((event.clientY - bounds.top) * world.height / bounds.height);
      if (world.inBounds(x, y)) selectTile({ x, y });
    };

    function show(layer, initial = null) {
      tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(layers[i] === layer)));
      pins.replaceChildren();
      list.replaceChildren();
      list.scrollTop = 0;
      entries = overseasPlaces(game, layer);
      let district;
      for (const entry of entries) {
        if (entry.district && district !== entry.district) {
          district = entry.district;
          node(list, 'h3', 'district', district);
        }
        const { town, name } = entry;
        const row = entry.row = button(list, 'row', '', () => choose(entry));
        icon(row, entry);
        const text = node(row, 'span', 'label', name);
        if (town) entry.status = node(text, 'small', 'status');
        entry.distance = node(row, 'distance');
        const pin = entry.pin = button(pins, town ? 'town' : 'pin', '', () => choose(entry));
        if (town?.port) pin.classList.add('oa-village');
        pin.title = name;
        pin.tabIndex = -1; // All the same destinations are keyboard accessible in the list.
        pin.setAttribute('aria-label', name);
        icon(pin, entry);
        if (town) node(pin, 'span', 'town-name', name);
      }
      if (!entries.length) node(list, 'p', 'empty', 'No destinations in this category.');
      const target = entries.find(entry => entry.town && entry.town.id === initial)
        || entries.find(entry => entry.sight && entry.sight === initial);
      if (target) {
        choose(target);
        list.scrollTop = target.row.offsetTop - list.offsetTop;
      }
      else if (initial && Number.isInteger(initial.x) && Number.isInteger(initial.y) && world.inBounds(initial.x, initial.y)) selectTile(initial);
      else choose(entries.reduce((best, item) => !best || distance(item.at, player) < distance(best.at, player) ? item : best, null)
        || { at: player, name: 'Current position' });
    }

    // Village signs open by ID, while their buildings pass the world object.
    // Both lead directly to the same pillage briefing.
    const village = world.villages?.find(v => v.id === focus?.portTown);
    if (village || focus?.pillage) plan.open = true;
    show(!village && focus?.sight ? 'Landmarks' : settlements, village?.id || focus?.pillage || focus);
    if (focus?.pillage && selected.town?.id === focus.pillage) chooseMode(true);
    const timer = setGameInterval(refresh, 500);
    ui.modal.leaveArena = () => clearGameTimer(timer);
  }, { back });
}
