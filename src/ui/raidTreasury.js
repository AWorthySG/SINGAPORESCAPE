import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { getItem } from '../data/items.js';
import { portArtKey, portArtSrc } from '../data/portArchitecture.js';
import { VILLAGE_RAIDS } from '../data/townRaids.js';
import { travelIssue } from '../game/expeditions.js';
import { gearBonusText } from '../game/gear.js';
import { qualityName } from '../game/loot.js';
import { raidTreasury, redeemTreasure, treasureChance, victorySeals } from '../game/raidTreasury.js';
import { itemArtSrc } from '../render/icons.js';
import { openCountryMap } from './countryMap.js';
import { gearLevelText, gearSlotLabel } from './gearcompareui.js';

function add(parent, tag, cls, text) {
  const child = document.createElement(tag);
  if (cls) child.className = 'rt-' + cls;
  if (text != null) child.textContent = text;
  parent.append(child);
  return child;
}
function button(parent, cls, text, run) {
  const btn = add(parent, 'button', cls, text);
  btn.type = 'button';
  btn.onclick = run;
  return btn;
}
function picture(parent, src) {
  const img = add(parent, 'img', 'image');
  img.alt = '';
  img.src = src;
  img.draggable = false;
}

function rates(panel) {
  add(panel, 'p', '', 'Every victory earns seals and a separate chance to find the local Mythic relic.');
  const table = add(panel, 'table', 'rates');
  const head = add(add(table, 'thead'), 'tr');
  for (const text of ['Difficulty', 'Town raid', 'Pillage']) add(head, 'th', '', text).scope = 'col';
  const body = add(table, 'tbody');
  for (const [tier, rules] of EXPEDITION_TIERS.entries()) {
    const row = add(body, 'tr');
    add(row, 'th', '', rules.name).scope = 'row';
    for (const pillage of [false, true]) {
      const cell = add(row, 'td');
      const seals = victorySeals(tier, pillage);
      add(cell, 'strong', '', treasureChance(tier, pillage) + '%');
      add(cell, 'small', '', seals + (seals === 1 ? ' seal' : ' seals'));
    }
  }
  add(panel, 'small', '', 'Each port shares its relic with the nearby village. Clear either once to unlock that relic in the treasury.');
}

function week(panel, features, resetAt, go) {
  const reset = new Date(resetAt).toLocaleString('en-SG', {
    day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Singapore',
  });
  add(panel, 'p', '', 'Any difficulty · One bonus per destination. Resets ' + reset + ' SGT.');
  const routes = add(panel, 'div', 'routes');
  for (const { place, title, goal, twist, bonus, complete } of features) {
    const route = add(routes, 'article', 'route');
    const head = add(route, 'div', 'banner');
    picture(head, place.port ? portArtSrc(portArtKey(place.id, 'hall')) : 'assets/overseas/' + place.landmark + '.webp');
    const label = add(head, 'div');
    add(label, 'strong', '', title);
    add(label, 'small', '', place.name + ' · ' + place.country);
    add(route, 'p', '', goal);
    add(route, 'small', 'twist', twist);
    add(route, 'strong', complete ? 'earned' : 'reward', complete ? 'Bonus collected' : '+' + bonus + ' seals');
    button(route, 'go', 'View ' + place.name, () => go(place, true));
  }
}

// Keep all six relics visible. Expand one item, the drop rates or weekly
// destinations in place so the regular departures stay close on phones.
export function raidTreasuryPanel(ui, parent, departures) {
  const g = ui.game;
  const root = add(parent, 'section', 'treasury');
  root.setAttribute('aria-label', 'Raid treasury');
  const heading = add(root, 'header', 'heading');
  const label = add(heading, 'div');
  add(label, 'h3', '', 'Raid treasury');
  const count = add(label, 'small');
  const balance = add(heading, 'strong', 'balance');
  const shelf = add(root, 'div', 'shelf');
  const links = add(root, 'div', 'links');
  const weekly = button(links, 'weekly', '', () => show('week'));
  const odds = button(links, 'odds', 'Drop rates', () => show('rates'));
  const panel = add(root, 'div', 'detail');
  const status = add(root, 'p', 'receipt');
  status.setAttribute('role', 'status');
  const tiles = new Map();
  let view, state, features;

  function update() {
    state = raidTreasury(g);
    const { relics, seals, cost } = state;
    features = state.features.filter(f => !g.world.country || f.place.country === g.world.country);
    count.textContent = relics.filter(r => r.earned).length + '/' + relics.length + ' collected · ' + cost + ' seals each';
    balance.textContent = seals + (seals === 1 ? ' seal' : ' seals');
    const left = features.filter(f => !f.complete);
    weekly.textContent = left.length ? 'Weekly raids · +' + left.reduce((n, f) => n + f.bonus, 0) + ' seals' : 'Weekly raids · Done';
    for (const { id, place, earned, unlocked } of relics) {
      if (!tiles.has(id)) {
        const tile = button(shelf, 'tile', '', () => show(id));
        picture(tile, itemArtSrc(id));
        tiles.set(id, tile);
      }
      const tile = tiles.get(id);
      tile.dataset.state = earned ? 'collected' : unlocked ? 'available' : 'locked';
      tile.title = qualityName(id, 'mythic') + ' · ' + place.name + ' · ' + tile.dataset.state;
      tile.setAttribute('aria-label', tile.title);
    }
  }

  function go(place, featured = false) {
    // The week can end while this window is open. Refresh the offer before
    // committing a player to a journey for a bonus they can no longer earn.
    if (featured && raidTreasury(g).resetAt !== state.resetAt) {
      draw('week');
      status.textContent = 'Weekly raids have changed. Choose a new destination.';
      return;
    }
    const focus = { campaignTown: place.id, pillage: place.port ? place.id : null };
    if (g.world.country) return ui.openWorldMap(focus);
    const issue = travelIssue(g);
    if (issue) { status.textContent = issue; return; }
    openCountryMap(ui, place.country, departures, () => ui.openWorldMap(focus));
  }

  function inspect({ id, place, earned, unlocked }) {
    const item = getItem(id);
    const name = qualityName(id, 'mythic');
    const hero = add(panel, 'div', 'banner');
    picture(hero, itemArtSrc(id));
    const text = add(hero, 'div');
    add(text, 'strong', '', name);
    add(text, 'small', '', gearSlotLabel(item.equip.slot, g.jobClass) + ' · ' + gearLevelText(item.equip, g.skills));
    add(panel, 'p', '', item.examine);
    const stats = add(panel, 'div', 'stats');
    for (const [key, value] of Object.entries(g.equipment.itemBonuses(id, 'main', 'mythic'))) {
      if (value) add(stats, 'span', '', gearBonusText(key, value));
    }
    const village = VILLAGE_RAIDS.find(v => v.port === place.id);
    const source = place.name + ' or ' + village.name;
    const { seals, cost } = state;
    const note = !unlocked ? 'Clear ' + source + ' to unlock this exchange.'
      : 'Found in ' + source + '.' + (seals < cost ? ' Collect ' + (cost - seals) + (cost - seals === 1 ? ' more seal.' : ' more seals.') : '');
    add(panel, 'p', '', note);
    const row = add(panel, 'div', 'actions');
    if (!g.world.country || place.country === g.world.country) {
      button(row, 'map', 'View ' + place.name, () => go(place));
    }
    if (!unlocked || seals < cost) return;
    const redeem = button(row, 'go', (earned ? 'Another copy' : 'Redeem') + ' · ' + cost + ' seals', () => {
      row.hidden = true;
      prompt.hidden = false;
      cancel.focus();
    });
    const prompt = add(panel, 'div', 'confirm');
    prompt.hidden = true;
    add(prompt, 'p', '', 'Spend ' + cost + ' seals on ' + name + '? You will have ' + (seals - cost) + ' left.');
    const choices = add(prompt, 'div', 'actions');
    const confirm = button(choices, 'go', 'Confirm · ' + cost + ' seals', () => {
      if (confirm.disabled || view !== id) return;
      confirm.disabled = true;
      const live = raidTreasury(g);
      const success = cost === live.cost && seals === live.seals && redeemTreasure(g, id);
      draw(id);
      status.textContent = success ? name + ' added to your Bag. ' + balance.textContent + ' left.'
        : 'No seals spent. Check the balance and try again.';
      tiles.get(id).focus({ preventScroll: true });
    });
    const cancel = button(choices, 'cancel', 'Cancel', () => {
      prompt.hidden = true;
      row.hidden = false;
      redeem.focus();
    });
  }

  function show(key) { draw(view === key ? null : key); }
  function draw(key) {
    view = key;
    update();
    status.textContent = '';
    panel.replaceChildren();
    panel.hidden = !key;
    for (const [id, tile] of tiles) tile.setAttribute('aria-expanded', String(view === id));
    weekly.setAttribute('aria-expanded', String(key === 'week'));
    odds.setAttribute('aria-expanded', String(key === 'rates'));
    if (key === 'week') week(panel, features, state.resetAt, go);
    else if (key === 'rates') rates(panel);
    else if (key) inspect(state.relics.find(r => r.id === key));
  }
  draw(null);
}
