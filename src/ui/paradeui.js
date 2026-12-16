import { PARADE_LIGHTS, PARADE_PAGE, PARADE_TITLE, PARADE_BY_NPC, PARADE_ROUTE } from '../data/parade.js';
import { getItem } from '../data/items.js';
import { regionalMonster } from '../game/regionalLevels.js';
import { tradeParadeLight } from '../game/parade.js';
import { itemIconSVG, lazyIcon, playIconHTML } from '../render/icons.js';
import { portraitFor } from '../render/sprites.js';

const lit = (game, hunt) => !!game?.collection?.has(PARADE_PAGE, { id: hunt.light });
const count = (game, hunt) => game?.inventory?.count(hunt.light) || 0;
const level = (game, hunt) => regionalMonster(game, hunt.id, hunt.zone).level.toLocaleString('en-GB');

function portrait(game, hunt, size) {
  const art = portraitFor(hunt.id, regionalMonster(game, hunt.id, hunt.zone));
  if (!art) return playIconHTML('ui-monster-journal', size);
  return `<img src="${art.src}" loading="lazy" decoding="async" alt="" width="${size}" height="${size}" style="aspect-ratio:1;object-fit:contain${art.tint ? `;filter:${art.tint}` : ''}">`;
}

// The branch lengths are 1..7. The late-game dragon sits at the summit,
// with an early light on the bottom left for a first-time visitor.
function tree(game, selected) {
  let end = PARADE_ROUTE.length, rows = '';
  for (let n = 1; end > 0; n++) {
    const start = Math.max(0, end - n);
    const bulbs = PARADE_ROUTE.slice(start, end).map(h => {
      const got = lit(game, h);
      const label = h.name + (got ? ' · lit' : ' · missing');
      return `<button type="button" data-bulb="${h.id}" class="${got ? 'lit' : ''}" aria-pressed="${h === selected}" aria-label="${label}" title="${label}">${itemIconSVG(h.light, 42)}</button>`;
    });
    rows += '<div>' + bulbs.join('') + '</div>';
    end = start;
  }
  return `<div class="parade-tree" role="group" aria-label="Select a light">
    <svg viewBox="0 0 320 320" aria-hidden="true" focusable="false">
      <path fill="#965332" stroke="#552e32" stroke-width="5" d="M141 248h38v65h-38z"/>
      <path fill="#126454" stroke="#0c2636" stroke-width="6" stroke-linejoin="round" d="M160 4L80 109l25 -3 -65 86 32 -5 -71 101Q160 313 319 288l-71 -101 32 5 -65 -86 25 3Z"/>
      <path fill="#258668" d="M160 4L80 109Q153 129 240 109Z M106 106l-66 86Q154 214 280 192l-66 -86Q151 123 106 106"/>
      <path fill="none" stroke="#9cdec1" stroke-width="4" d="M81 109Q160 131 239 109M41 192Q160 218 279 192M5 288Q160 313 315 288"/>
      <path fill="none" stroke="#ffd36b" stroke-linecap="round" stroke-width="3" d="M118 67Q184 117 226 95M85 137Q114 206 257 169M47 227Q214 290 271 228"/>
    </svg>${rows}</div>`;
}

function spotlight(game, h, message = '') {
  const { name, parade: { cost, gifts, rewards } } = PARADE_LIGHTS[h.light];
  const have = count(game, h);
  const title = h.boss ? 'Boss' : 'Creature';
  const parcels = gifts.map(id => `<button type="button" data-ency="item:${id}">${itemIconSVG(id, 32)}${getItem(id).name}</button>`).join('');
  return `<div class="parade-spot" aria-live="polite">
    <div class="parade-face">${portrait(game, h, 110)}<div><small>${title} · Level ${level(game, h)}</small>
      <b>${h.name}</b><span>${h.zone}</span></div></div>
    <button type="button" data-ency="monster:${h.id}" class="parade-find">Find in Monster Codex →</button>
    <div class="parade-offer">${itemIconSVG(h.light, 40)}<div>${name}<small>In backpack · ${have.toLocaleString('en-GB')} / ${cost}</small></div></div>
    <div class="parade-gifts">${parcels}</div>
    <button type="button" data-trade-light="${h.id}" ${have < cost ? 'disabled' : ''} aria-label="Trade ${cost} for ${rewards}">
      Trade ${cost} ${cost === 1 ? 'light' : 'lights'} for ${gifts.length === 1 ? 'a present' : 'two presents'}</button>
    ${message ? `<small role="status" tabindex="-1">${message}</small>` : ''}
  </div>`;
}

export function paradeHTML(game) {
  const remaining = PARADE_ROUTE.filter(h => !lit(game, h));
  // Surface an available trade, then the next missing light on the route.
  const ready = PARADE_ROUTE.find(h => count(game, h) >= PARADE_LIGHTS[h.light].parade.cost);
  const selected = ready || remaining[0] || PARADE_ROUTE.at(-1);
  const total = PARADE_ROUTE.length;
  return `<section class="parade">
    <div class="parade-heading"><b>${remaining.length ? 'Light the tree' : PARADE_TITLE}</b><span>${total - remaining.length} / ${total}</span></div>
    <div class="parade-scene"><div>${tree(game, selected)}<div class="parade-hint">Tap a light to see its keeper</div></div>
      ${spotlight(game, selected)}</div>
  </section>`;
}

export function paradeGuestList(game, hunts) {
  return '<div class="parade-list">' + hunts.map(h =>
    `<button type="button" data-ency="monster:${h.id}">
      ${portrait(game, h, 78)}
      <span><small>${h.boss ? 'Boss · ' : ''}Lv. ${level(game, h)}${lit(game, h) ? ' · ✓ Lit' : ''}</small>
      <b>${h.name}</b>${h.zone}</span>${lazyIcon(itemIconSVG(h.light, 34))}</button>`).join('') + '</div>';
}

export function paradeClick(button, game) {
  const { bulb, tradeLight } = button.dataset;
  const hunt = PARADE_BY_NPC.get(bulb || tradeLight);
  if (!hunt) return;
  const scene = button.closest('.parade-scene');
  let message = '';
  if (tradeLight) {
    message = tradeParadeLight(game, hunt.light) ? 'Sent to your backpack. Tap a present to unwrap it.' : 'Check your backpack for matching lights.';
  } else {
    scene.querySelector('[data-bulb][aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
  }
  scene.querySelector('.parade-spot').outerHTML = spotlight(game, hunt, message);
  const spot = scene.querySelector('.parade-spot');
  if (tradeLight) {
    spot.querySelector('[data-trade-light]:enabled, [role="status"]')?.focus({ preventScroll: true });
  } else if (spot.getBoundingClientRect().top >= scene.querySelector('.parade-tree').getBoundingClientRect().bottom) {
    spot.scrollIntoView({ block: 'nearest' });
  }
}
