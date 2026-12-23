import { raidTreasuryPanel } from './raidTreasury.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { portArtKey, portArtSrc } from '../data/portArchitecture.js';
import { campaignMarks, raidCampaign, raidCoins } from '../game/raidCampaign.js';
import { settlementMemory } from '../game/settlementMemory.js';
import { siegeRemaining } from '../game/siege.js';
import { travelIssue } from '../game/expeditions.js';
import { itemArtSrc } from '../render/icons.js';
import { openCountryMap } from './countryMap.js';

// Offer a new settlement before a repeat at the same difficulty. Players can
// still raid a rebuilding town, but its pillage must wait until repairs finish.
function nextTarget(g, country) {
  const places = SETTLEMENT_RAIDS.filter(p => p.country === country);
  let rebuilding;
  for (const tier of EXPEDITION_TIERS.keys()) {
    let repeat;
    for (const place of places) {
      const rows = g.expeditions?.[place.id];
      if (tier > (rows?.length || 0)) continue;
      const marks = campaignMarks(place, rows?.[tier]);
      if (marks === 2) continue;
      const pillage = !!place.port || marks === 1;
      const target = { place, tier, pillage, gain: pillage ? 2 - marks : 1 };
      if (pillage && siegeRemaining(g, place.id)) rebuilding ??= target;
      else if (marks === 0) return target;
      else repeat ??= target;
    }
    if (repeat) return repeat;
  }
  return rebuilding;
}

function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = 'ex-' + cls;
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}

function picture(button, src, cls) {
  const img = add(button, 'img', '', cls);
  img.src = src;
  img.alt = '';
}

// Departures shows the rank at a glance. Fold the two travel offers away
// so the usual country cards stay close to the top on a small screen.
export function raidCampaignPanel(ui, root, departures) {
  const g = ui.game;
  const { rank, next, marks, maximum, clears, pillages } = raidCampaign(g);
  const card = add(root, 'section', '', 'shipment');
  add(card, 'h3', `Raid campaign · ${rank.name} · +${rank.bonus}% raid coins`);
  const bar = add(card, 'div', '', 'clock');
  bar.setAttribute('aria-hidden', 'true');
  add(bar, 'i').style.transform = 'scaleX(' + (marks / maximum) + ')';
  const promotion = next ? `${next.name} (+${next.bonus}%) at ${next.marks}` : 'All settlements mastered';
  add(card, 'p', `${marks}/${maximum} marks · ${promotion}`);
  const local = g.world.country;
  const wanted = SETTLEMENT_RAIDS.filter(p => (!local || local === p.country) && settlementMemory(g, p).heat);
  if (wanted.length) {
    const notices = add(card, 'details', '', 'rules');
    add(notices, 'summary', 'Local bounties · ' + wanted.length);
    add(notices, 'p', 'Win a regular town raid to reduce your bounty there. You can also pay restitution near any settlement on its map.');
    for (const place of wanted) {
      const { name, witness, bounty } = settlementMemory(g, place);
      add(notices, 'p', place.name + ' · ' + name + ' · ' + bounty + ' coins' + (witness ? ' · Seen by ' + witness : ''));
    }
  }
  raidTreasuryPanel(ui, root, departures);
  if (!next) return;

  const offers = [...new Set(SETTLEMENT_RAIDS.map(p => p.country))]
    .filter(country => !local || local === country)
    .map(country => nextTarget(g, country)).filter(Boolean);
  if (!offers.length) {
    add(card, 'p', 'All local marks earned. Return to Singapore to visit the next country.');
    return;
  }
  const more = add(card, 'details', '', 'rules');
  more.open = !!local;
  add(more, 'summary', 'Next targets · ' + offers.map(o => o.place.name).join(' or '));
  add(more, 'p', `${clears}/${maximum / 2} clears · ${pillages}/${maximum / 2} pillages. Earn one mark for each new settlement and difficulty, plus one for completing Pillage there. A first clear by pillage earns both.`);
  const routes = add(more, 'div', '', 'routes');
  const alert = add(more, 'p', '', 'alert');
  alert.setAttribute('role', 'status');
  for (const { place, tier, pillage, gain } of offers) {
    const go = add(routes, 'button', '', 'route');
    go.type = 'button';
    const site = place.port ? portArtSrc(portArtKey(place.id, 'hall')) : 'assets/overseas/' + place.id + '.webp';
    picture(go, site, 'art');
    const copy = add(go, 'span');
    add(copy, 'strong', local ? 'Show on map' : 'Travel to ' + place.country);
    add(copy, 'small', place.name + ' · ' + EXPEDITION_TIERS[tier].name + (pillage ? ' pillage' : ' raid'));
    const coins = raidCoins(g, tier, 0, pillage), max = raidCoins(g, tier, 3, pillage);
    add(copy, 'small', `${coins}–${max} coins · +${gain} ${gain === 1 ? 'mark' : 'marks'}`);
    if (pillage && siegeRemaining(g, place.id)) add(copy, 'small', 'Rebuilding');
    picture(go, itemArtSrc('coins'), 'token');
    go.onclick = () => {
      const focus = { campaignTown: place.id, tier, pillage: pillage ? place.id : null };
      if (local) return ui.openWorldMap(focus);
      const issue = travelIssue(g);
      if (issue) { alert.textContent = issue; return; }
      openCountryMap(ui, place.country, departures, () => ui.openWorldMap(focus));
    };
  }
}
