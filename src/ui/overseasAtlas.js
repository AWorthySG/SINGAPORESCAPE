import { tableOfStreets } from './raidTable.js';
import { reliefMap } from './reliefMap.js';
import { selectedView } from './destinationModel.js';
import { raidTreasureId } from '../data/raidTreasures.js';
import { featuredRaids, treasureChance, victorySeals } from '../game/raidTreasury.js';
import { setGameInterval, clearGameTimer } from '../core/loop-controller.js';
import { EXPEDITION_TIERS, PILLAGE_DEFENDER_HP, PILLAGE_KILL_XP_PERCENT, PILLAGE_REWARD_PERCENT } from '../data/expeditions.js';
import { expeditionReward } from '../data/expeditionRewards.js';
import { getItem } from '../data/items.js';
import { PORT_SIGHTS, portArtKey, portArtSrc } from '../data/portArchitecture.js';
import { siegeRoles } from '../data/raidDistricts.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { raidCargo, RAID_COIN_BONUS, PILLAGE_COIN_BONUS } from '../game/raidSupplies.js';
import { raidDefenceStatus, raidWavePlan } from '../game/raidDefence.js';
import { campaignMarks, difficultyBonus, raidCampaign, raidCoins } from '../game/raidCampaign.js';
import { settlementMemory, restitutionIssue, payRestitution } from '../game/settlementMemory.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';
import { buildingLoot, residentLoot } from '../game/buildingLoot.js';
import { siegeRemaining } from '../game/siege.js';
import { goToRaidBuilding, goToRaidPerson } from '../game/townRaid.js';
import { RAID_PLANS, raidTask } from '../game/raidObjectives.js';
import { PORT_BY_NODE } from '../data/portResources.js';
import { entryIssue } from '../game/expeditions.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { overseasGoal, followOverseasGoal } from '../game/overseasQuests.js';
import { actorPortrait, catalogueNodeArt, townPortrait } from '../render/sprites.js';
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
    const sights = world.objects.filter(o => o.sight && PORT_SIGHTS[o.portTown]?.[o.sight]);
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

// Each settlement remembers a separate offence. Keep the amount and the
// town together through both taps, including if combat starts on the map.
function standingCard(board, game) {
  const card = node(board, 'section', 'standing');
  const line = node(card, 'div', 'standing-line');
  icon(line, { picture: { src: 'assets/icons/skill-defence.webp' } });
  const rank = node(line, 'strong', 'local-rank');
  const witness = node(line, 'span', 'witness');
  const effect = node(card, 'span', 'consequence');
  const actions = node(card, 'div', 'payment');
  const note = node(actions, 'span', 'cost');
  note.setAttribute('role', 'status');
  const confirm = button(actions, 'confirm', '', () => {
    const quote = pending;
    pending = null;
    if (quote && quote.place === place && quote.bounty === settlementMemory(game, place).bounty &&
        payRestitution(game, place)) receipt = quote.bounty;
    update(place);
  });
  const pay = button(actions, 'pay', '', () => {
    if (pending) pending = null;
    else if (!restitutionIssue(game, place)) pending = { place, bounty: settlementMemory(game, place).bounty };
    update(place);
  });
  let place, pending, receipt;
  function update(next) {
    if (next !== place) {
      place = next;
      pending = receipt = null;
    }
    card.hidden = !place;
    if (!place) return;
    const { heat, name, bounty, witness: who } = settlementMemory(game, place);
    const issue = bounty ? restitutionIssue(game, place) : '';
    if (pending && (pending.bounty !== bounty || issue)) pending = null;
    const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };
    card.classList.toggle('oa-wanted', !!heat);
    text(rank, name + ' · Heat ' + heat + '/3');
    text(witness, who ? 'Witness · ' + who : '');
    text(effect, heat ? 'Next pillage · Reinforcements have ' + (heat * 10) + '% more HP and arrive ' + (heat * .6).toFixed(1)
      + 's sooner.' + (place.port ? '' : ' Win a regular raid here to lower heat by 1.')
      : 'Attacking residents or razing buildings raises local heat.');
    actions.hidden = !bounty && !receipt;
    confirm.hidden = !pending;
    pay.hidden = !bounty;
    if (bounty) {
      pay.disabled = !!issue;
      text(note, pending ? 'Spend ' + bounty + ' coins from your bag to clear heat in ' + place.name + '?'
        : 'Bounty · ' + bounty + ' coins' + (issue ? '. ' + issue : ''));
      text(confirm, 'Confirm · ' + bounty + ' coins');
      text(pay, pending ? 'Cancel' : 'Pay restitution');
    } else if (receipt) text(note, 'Paid ' + receipt + ' coins. Local heat cleared.');
  }
  return update;
}

function pillageDrops(row, loot) {
  if (!loot) return;
  const list = node(row, 'ul', 'drops');
  list.setAttribute('aria-label', 'Possible loot');
  const item = ([id, qty, extra], bonus = false) => {
    const drop = node(list, 'li', 'drop');
    if (bonus) drop.classList.add('oa-bonus');
    const art = node(drop, 'span', 'drop-art');
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = lazyIcon(itemIconSVG(id, 30));
    node(drop, 'strong', 'drop-rate', bonus ? Math.round(loot.chance * 100) + '% bonus' : 'Guaranteed');
    node(drop, 'span', 'drop-item', qty + ' × ' + getItem(id).name + (extra ? ' · ' + extra + '% for +1' : ''));
  };
  for (const goods of loot.goods) item(goods);
  item(loot.bonus, true);
}

// Match by trade as well as local name, so searching "smithy" also finds
// the Bastion brassworks. A search reveals loot even in a folded section.
function siegeCatalogue(parent, place, buildings, tier, focus, attack = null, residents = []) {
  const roles = siegeRoles(place);
  const search = node(parent, 'input', 'search');
  search.type = 'search';
  search.placeholder = 'Find a building, person, trade or drop';
  search.setAttribute('aria-label', 'Search ' + place.name + ' buildings, residents and loot');
  const groups = [], targets = [], totals = [];
  const types = { street: 'First guard', hall: 'Second guard', feature: 'Final guard', rest: 'Rest site', range: 'Cooking range' };
  const residentIds = Object.keys(OVERSEAS_RESIDENTS).filter(id => OVERSEAS_RESIDENTS[id].settlement === place.id);
  function section(label, keys, people = false) {
    if (!keys.length) return;
    const group = node(parent, 'details', 'sites');
    const summary = node(group, 'summary', 'sites-label');
    const rows = [];
    if (people) {
      group.classList.add('oa-people');
      node(group, 'p', 'pickup', 'Residents carry trade supplies and return to work after Pillage. Attacking one calls nearby guards. A guard within 3 tiles halves the damage the resident takes. Stun the guard or draw them away.');
    }
    for (const key of keys) {
      const site = buildings.get(key);
      const person = people && OVERSEAS_RESIDENTS[key];
      if (!site && !person) continue;
      const row = node(group, 'div', 'street');
      const name = person ? person.name : site.def.name;
      const kind = key.replaceAll('_', ' ');
      const type = types[key] || kind[0].toUpperCase() + kind.slice(1);
      icon(row, { picture: person ? townPortrait(key) : { src: portArtSrc(site.art) } });
      node(row, 'strong', 'street-name', name);
      const actor = person && residents.find(n => n.npcId === key);
      const target = () => person ? actor : site.siege?.target;
      const location = person ? person.occupation : type + (key === 'watchtower' ? ' · Delay waves by 3s' : '') + ' · ' +
        (site.x + Math.floor((site.def.footprint?.[0] || 1) / 2)) + ', ' + (site.y + 1);
      node(row, 'span', 'site-at', location);
      pillageDrops(row, person ? residentLoot(key, tier) : buildingLoot(place.id, key, tier));
      rows.push({ row, target, terms: (person ? '' : kind + ' ') + row.textContent.toLowerCase() });
      if (attack) {
        const hit = button(row, 'hit', 'Attack', () => attack(target()));
        targets.push({ target, hit, name, people });
      }
    }
    const initial = keys.includes(focus || 'street');
    const updateCount = () => {
      let visible = 0, standing = 0;
      for (const { row, target } of rows) {
        if (row.hidden) continue;
        visible++;
        if (target()?.alive) standing++;
      }
      const count = attack ? standing + '/' + visible + (people ? ' available' : ' standing') : visible;
      const title = label + ' · ' + count;
      if (summary.textContent !== title) summary.textContent = title;
      return visible;
    };
    if (attack) totals.push(updateCount);
    groups.push(query => {
      for (const { row, terms } of rows) row.hidden = !terms.includes(query);
      const count = updateCount();
      group.hidden = !count;
      group.open = query ? count > 0 : initial;
      return count;
    });
  }
  section(place.port ? 'Villagers' : 'Townsfolk', residentIds, true);
  section('Guarded sites', roles.slice(0, 3));
  section('Outer streets', roles.slice(3, 9));
  section('Landmarks & workstations', roles.slice(9));
  const empty = node(parent, 'p', 'empty', 'No matching buildings, residents or drops here.');
  empty.setAttribute('role', 'status');
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const filter of groups) count += filter(query);
    empty.hidden = count > 0;
  };
  search.oninput();
  // The fight continues while the catalogue is open. Update only the
  // buttons so a collapse can't reset the search, scroll or keyboard focus.
  return () => {
    for (const updateCount of totals) updateCount();
    for (const { target, hit, name, people } of targets) {
      const n = target();
      const hp = n?.alive ? Math.ceil(n.hp * 100 / n.maxHp) : 0;
      const text = hp ? (n.protectedBy ? 'Attack · Guarded · ' : 'Attack · ') + hp + '%' : people ? 'Defeated' : 'Razed';
      if (hit.textContent === text) continue;
      hit.disabled = !hp;
      hit.textContent = text;
      hit.setAttribute('aria-label', name + ' · ' + text);
    }
  };
}

// Reinforcements can arrive while Targets is open. Bind each attack button
// to an individual guard even when a later wave wears the same uniform.
function watchRoster(root, g, raid, attack) {
  const roster = node(root, 'details', 'sites');
  const title = node(roster, 'summary', 'sites-label');
  const rows = new Map();
  roster.open = !!g.player.target?.raidWatch || raid.razed === raid.buildings.length;
  return () => {
    const { incoming, seconds, remaining } = raidDefenceStatus(g, raid);
    const live = raid.watch.filter(n => n.alive && n.hp > 0);
    const count = live.length - remaining;
    const eta = incoming ? ' · ' + incoming + ' incoming' + (seconds > 0 ? ' · Next in ' + seconds + 's' : '') : '';
    const label = 'Reinforcements · ' + remaining + ' left' + eta + (count ? ' · ' + count + ' patrol' : '');
    if (title.textContent !== label) title.textContent = label;
    roster.hidden = !incoming && !live.length;
    for (const [guard, { row }] of rows) {
      if (guard.alive && guard.hp > 0) continue;
      row.remove();
      rows.delete(guard);
    }
    for (const guard of live) {
      if (!rows.has(guard)) {
        const row = node(roster, 'div', 'street');
        icon(row, { picture: actorPortrait(guard) });
        node(row, 'strong', 'street-name', guard.name);
        const info = node(row, 'span', 'site-at');
        const hit = button(row, 'hit', 'Attack', () => attack(guard));
        hit.setAttribute('aria-label', 'Attack ' + guard.name);
        rows.set(guard, { row, info, hit });
      }
      const { info, hit } = rows.get(guard);
      const tiles = distance(guard, g.player);
      const aid = guard.respondingTo?.alive ? ' · Helping ' + guard.respondingTo.name : '';
      const target = (guard.reinforcement ? 'Required' : 'Patrol · Optional') + ' · ' + tiles + (tiles === 1 ? ' tile' : ' tiles') + aid;
      const hp = 'Attack · ' + Math.ceil(100 * guard.hp / guard.maxHp) + '%';
      if (info.textContent !== target) info.textContent = target;
      if (hit.textContent !== hp) hit.textContent = hp;
    }
  };
}

function openPillageTargets(ui, raid) {
  const g = ui.game;
  ui.openModal(raid.place.name + ' · Pillage targets', body => {
    if (ui.modal.pillageTargets) return;
    ui.modal.pillageTargets = true;
    body.replaceChildren();
    const root = node(body, 'section', 'root');
    root.classList.add('oa-picker');
    const header = node(root, 'strong', 'street-name');
    const buildings = new Map(raid.buildings.map(site => [site.sight, site]));
    const focus = g.player.target?.raidResident ? g.player.target.npcId
      : raid.priority === 2 || !raid.structure ? raid.residents[0]?.npcId : raid.structure.sight;
    const attack = target => {
      if (g.townRaid !== raid || !target?.alive || !target.hp) return;
      ui.closeModal();
      if (target.raidResident || target.raidWatch) goToRaidPerson(g, target);
      else goToRaidBuilding(g, target);
    };
    const updatePlan = tableOfStreets(ui,root,raid.place,buildings,raid.tier,{raid,attack,focus});
    const updateWatch = watchRoster(root, g, raid, attack);
    const update = siegeCatalogue(root, raid.place, buildings, raid.tier, focus, attack, raid.residents);
    const refresh = () => {
      if (g.townRaid !== raid) return ui.closeModal();
      const progress = raid.razed === buildings.size ? 'All buildings razed. Defeat the remaining guards and reinforcements.'
        : raid.razed + '/' + buildings.size + ' razed';
      const label = EXPEDITION_TIERS[raid.tier].name + ' · ' + progress;
      if (header.textContent !== label) header.textContent = label;
      updatePlan?.();
      updateWatch();
      update();
    };
    ui.modal.leaveArena = g.bus.on('tick', refresh);
    refresh();
  });
}

export function openOverseasAtlas(ui, back = null, focus = null) {
  const { game } = ui, { world, player } = game;
  if (!world.country || !world.towns?.length) return;
  if (game.townRaid?.pillage && focus?.pillage === game.townRaid.place.id) return openPillageTargets(ui, game.townRaid);
  ui.openModal(world.country + ' map', body => {
    if (ui.modal.overseasAtlas) return;
    ui.modal.overseasAtlas = true;
    body.replaceChildren();
    const root = node(body, 'section', 'root');
    const bar = node(root, 'div', 'bar');
    const here = node(bar, 'strong', 'here');
    const targets = button(bar, 'targets', 'Pillage targets', () => {
      if (game.townRaid?.pillage) openPillageTargets(ui, game.townRaid);
    });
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
    const sack = button(modes, 'pillage', 'Pillage · Extra loot', () => chooseMode(true));
    const recovery = node(board, 'p', 'recovery');
    const detail = node(board, 'div', 'detail');
    const model = selectedView(detail, game);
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
    const updateStanding = standingCard(board, game);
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
      const seals = victorySeals(tier, pillage);
      goods.unshift(raidCoins(game, tier, 0, pillage) + ' coins', seals + (seals === 1 ? ' seal' : ' seals'));
      const reward = expeditionReward(place.id);
      if (reward && !game.expeditions?.[place.id]?.[tier]) goods.push('First clear · ' + getItem(reward).name);
      cargo.textContent = (pillage ? 'On victory · ' : '') + goods.join(' · ');
      const record = game.expeditions?.[place.id]?.[tier];
      const best = record ? ' · Best ' + (record.secured || 0) + '/3 · ' + (record.best / 1000).toFixed(1) + 's' : '';
      planLabel.textContent = (pillage ? 'Siege plan & loot' : 'Raid plan & objectives') + ' · ' + EXPEDITION_TIERS[tier].name + ' · Up to ' + raidCoins(game, tier, 3, pillage) + ' coins' + best;
      planBody.replaceChildren();
      const buildings = new Map();
      if(pillage||game.camera?.view3d)for(const obj of world.objects)if(obj.portTown===place.id&&obj.sight)buildings.set(obj.sight,obj);
      tableOfStreets(ui,planBody,place,buildings,tier,{pillage,focus:focus?.portTown===place.id&&focus.sight});
      const relic = raidTreasureId(place);
      const weekly = featuredRaids(game).find(row => row.place === place);
      if (weekly) {
        node(planBody, 'strong', 'street-name', weekly.title + (weekly.complete ? ' · Bonus claimed' : ' · +' + weekly.bonus + ' seals this week'));
        node(planBody, 'p', 'tactics', weekly.twist + (weekly.complete ? '' : ' ' + weekly.goal));
      }
      const treasure = node(planBody, 'div', 'street');
      treasure.classList.add('oa-treasure');
      const image = node(treasure, 'span', 'image');
      image.innerHTML = itemIconSVG(relic, 48);
      node(treasure, 'strong', 'street-name', 'Mythic ' + getItem(relic).name);
      node(treasure, 'span', 'site-at', treasureChance(tier, pillage) + '% chance on victory · Level 1,000 Defence to equip');
      const { rank, marks, maximum } = raidCampaign(game);
      node(planBody, 'p', 'reward', rank.name + ' · ' + marks + '/' + maximum + ' campaign marks · ' + campaignMarks(place, record)
        + '/2 earned here at this difficulty. Rank adds ' + rank.bonus + '% and difficulty adds ' + difficultyBonus(tier)
        + '% of base coins.' + (pillage ? ' Pillage adds ' + PILLAGE_COIN_BONUS + '% of base coins, then boosts the total by ' + PILLAGE_REWARD_PERCENT + '%.' : ''));
      if (place.port) {
        const role = focus?.portTown === place.id ? focus.sight : 'street';
        const [building, story] = place.buildings[role] || place.buildings.street;
        node(planBody, 'p', 'lore', building + ' · ' + story);
      }
      const waves = raidWavePlan(place, tier, pillage);
      const forces = waves.reduce((sum, wave) => sum + wave.count, 0);
      node(planBody, 'strong', 'street-name', 'Reinforcements · Defeat all ' + forces + ' to win');
      const schedule = node(planBody, 'ol', 'waves');
      for (const [index, { at, count }] of waves.entries()) {
        const wave = node(schedule, 'li', 'wave');
        node(wave, 'strong', 'wave-label', 'Wave ' + (index + 1));
        node(wave, 'span', 'wave-at', pillage ? at + ' razed' : 'After street ' + at);
        node(wave, 'strong', 'wave-count', count + (count === 1 ? ' guard' : ' guards'));
      }
      if (pillage) {
        node(planBody, 'p', 'reward', 'Guards and residents have ' + Math.round((PILLAGE_DEFENDER_HP - 1) * 100) + '% more HP. On victory, earn ' + PILLAGE_KILL_XP_PERCENT + '% of standard kill XP for each one you defeated.');
        node(planBody, 'p', 'tactics', 'Destroy the watchtower, ' + buildings.get('watchtower').def.name + ', to delay reinforcements by 3 seconds. Raze a street guard’s post to stun that guard for 3 seconds. Use weapons, skills, rams or torches.');
        node(planBody, 'p', 'tactics', 'Residents call nearby guards for help. The original patrol and residents are optional. Choose guards, buildings or residents as your Auto Battle priority.');
        node(planBody, 'p', 'pickup', 'Keep loot from buildings and residents even if you withdraw. Collecting either starts a 5-minute cooldown for this settlement.');
        siegeCatalogue(planBody, place, buildings, tier, focus?.portTown === place.id && focus.sight);
        node(planBody, 'strong', 'street-name', 'Guard order & optional objectives');
      }
      const [drop, amount] = raidCargo(place, tier, 1).at(-1);
      node(planBody, 'p', 'reward', 'Reach each mint mark before its guard falls for ' + amount + ' × ' + getItem(drop).name +
        ' and +' + RAID_COIN_BONUS + '% of base coins on victory. Secure all three to double the base cargo too.');
      for (const [district, foe] of [place.mini, place.defender, place.boss].entries()) {
        const task = raidTask(place, district);
        const row = node(planBody, 'div', 'street');
        const target = pillage && buildings.get(siegeRoles(place)[district])?.def.name || place.districts[district];
        node(row, 'strong', 'street-name', (district + 1) + ' · ' + target + ' · ' + foe[1]);
        node(row, 'span', 'task', (pillage ? 'Optional · ' : '') + task.name + ' · ' + task.instruction + '. ' + task.effect + '.');
      }
      const { phase, hint: dodge } = RAID_PLANS[place.port || place.id];
      node(planBody, 'p', 'phase', place.boss[1] + ' at 50% HP · ' + phase + '. ' + dodge);
      hint.textContent = 'Defeat 3 street guards and ' + forces + ' reinforcements in ' + waves.length + ' waves. '
        + (pillage ? 'Raze all ' + buildings.size + ' buildings. Stay within 24 tiles of the centre.'
          : 'Stay within 16 tiles of the centre. Reach the mint marks for extra cargo.');
    }
    difficulty.onchange = previewRaid;
    const goal = button(board, 'goal', '', () => showQuest(selected.town?.id));
    const raidLink = button(board, 'goal', 'View town raids', () => show(settlements, selected.sight.portTown));
    const list = node(root, 'div', 'list');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Destinations');
    let selected, entries = [], relief;
    const questMarker = () => {
      const step = overseasGoal(game, selected?.questId);
      return step && { at: step, name: step.title, questId: step.id };
    };

    function position(el, { x, y }) {
      el.style.left = (100 * (x + .5) / world.width) + '%';
      el.style.top = (100 * (y + .5) / world.height) + '%';
    }

    function refresh() {
      if (game.world !== world || !selected) return;
      relief?.travel();
      const background = ui._mapBase || ui._minimapTerrain();
      if (background && painted !== background) {
        terrain.width = background.width;
        terrain.height = background.height;
        terrain.getContext('2d').drawImage(background, 0, 0);
        painted = background;
      }
      const { at, town, obj } = selected;
      updateStanding(!game.townRaid && town ? raidFor(town) : null);
      targets.hidden = !game.townRaid?.pillage;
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
      const inTown = town && distance(player, town) <= (pillage ? 20 : 12);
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
      relief?.refresh(false);
      model?.(place);
      name.textContent = place.name;
      for (const entry of entries) {
        entry.row.setAttribute('aria-pressed', String(place === entry));
        entry.pin.setAttribute('aria-pressed', String(place === entry));
        // Nearby sights would stack on the same square at country scale.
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
      relief?.refresh();
      let district;
      for (const entry of entries) {
        if (entry.district && district !== entry.district) {
          district = entry.district;
          node(list, 'h3', 'district', district);
        }
        const { town, name } = entry;
        const row = entry.row = button(list, 'row', '', () => { choose(entry); relief?.centre(entry); });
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
    if (village || focus?.pillage || focus?.campaignTown) plan.open = true;
    show(!village && focus?.sight ? 'Landmarks' : settlements, village?.id || focus?.pillage || focus?.campaignTown || focus);
    if (focus?.pillage && selected.town?.id === focus.pillage) chooseMode(true);
    if (focus?.campaignTown && selected.town?.id === focus.campaignTown && Number.isInteger(focus.tier)
        && difficulty.options[focus.tier] && !difficulty.options[focus.tier].disabled) {
      difficulty.selectedIndex = focus.tier;
      previewRaid();
    }
    relief = reliefMap(game, chart, {
      selected: () => selected, read: () => entries, countryWide: !focus,
      choose: p => p.at ? choose(p) : selectTile(p), selectTile,
      goal: () => game.travelDestination(), event: questMarker,
      enter: () => { if (!walk.hidden && !walk.disabled) walk.click(); },
    });
    let timer = setGameInterval(refresh, 500);
    ui.modal.leaveArena = () => { clearGameTimer(timer); timer = null; relief?.destroy(); };
    ui.modal.resume = () => {
      if (timer == null) timer = setGameInterval(refresh, 500);
      relief?.resume();
      refresh();
    };
  }, { back });
}
