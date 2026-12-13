// Changing a preview must never spend bait or disturb a cast. The picker,
// the Fishing guide and the game all use the same species weights.
import { TACKLE, WATER_SITES, fishingPool, selectCatches, siteLevel, tackleReason } from '../data/fishingWaters.js';
import { OBJECTS } from '../data/objects.js';
import { getItem } from '../data/items.js';
import { nearestObject } from '../game/skillguide.js';
import { dropPercent } from '../game/codex.js';
import { itemIconSVG } from '../render/icons.js';
import { TICK_MS } from '../config.js';

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const qty = n => n.toLocaleString('en-GB');
const tackleIds = Object.keys(TACKLE);
const sites = Object.keys(WATER_SITES);
const waters = { freshwater: 'Freshwater', brackish: 'Brackish water', saltwater: 'Saltwater' };
const stock = (game, tackle) => game.inventory.count(tackle.itemId);
const supplies = Object.values(TACKLE);
const fishName = id => getItem(id).name.replace(/^raw (.)/i, (_, initial) => initial.toUpperCase());
const secondsLeft = (game, school) => Math.max(0, Math.ceil((school.until - (game.tickCount || 0)) * TICK_MS / 1000));
const currentSpot = game => game.player?.action?.type === 'fish' ? game.player.action.obj : null;

// Schools belong to individual tiles. Two banks with the same water id can
// have different fish, even when both are visible on screen.
export function schoolStatus(game, spot, pool) {
  const school = spot && game.fishSchools?.at?.(spot);
  if (!school || !secondsLeft(game, school)) return null;
  if (!(pool || fishingPool(game, spot.def)).some(c => c.id === school.fishId)) return null;
  return { ...school, name: fishName(school.fishId), seconds: secondsLeft(game, school) };
}

export function currentTackleLabel(game, compact = false) {
  const rig = TACKLE[game.fishingTackle] || TACKLE.grub;
  const count = qty(stock(game, rig));
  if (compact) return `×${count} · ${rig.name}`;
  return `${rig.name} ×${count} · ${rig.consumable ? '1 per cast' : 'Reusable'}`;
}

/** All species in this water, including useful alternatives for locked fish.
 *  Odds are conditional on landing a catch, independent of time per cast. */
export function fishingPreview(game, def, tackleId, spot = currentSpot(game)) {
  const preview = { skills: game.skills, inventory: game.inventory, bank: game.bank, fishingTackle: tackleId };
  // The picker can answer “what would I catch?” before buying a lure.
  // Real casts and the Apply button still require the item in the bag.
  const pool = selectCatches(def, tackleId, game.skills.level('fishing'));
  const school = spot?.def === def ? schoolStatus(game, spot, pool) : null;
  const total = pool.reduce((sum, fish) => sum + fish.weight, 0);
  const matches = tackleIds.map(id => ({ id, catches: selectCatches(def, id) }));
  const rows = def.catches.filter(fish => !def.schoolFish || fish.id === def.schoolFish).map(fish => {
    const bite = pool.find(c => c.id === fish.id);
    const choices = matches.filter(m => m.catches.some(c => c.id === fish.id)).map(m => m.id);
    const chance = school ? Number(fish.id === school.fishId) : bite ? bite.weight / total : 0;
    return { ...fish, chance, choices, afterSchool: !!school && !!bite && !chance };
  }).sort((a, b) => b.chance - a.chance || a.level - b.level);
  return { rows, reason: tackleReason(preview, def), school };
}

function speciesHTML(rows, level, chosen) {
  return rows.map(fish => {
    const name = fishName(fish.id);
    const options = fish.choices.map(id => TACKLE[id].name).join(' · ');
    const locked = fish.afterSchool ? '0% now' : !fish.choices.includes(chosen) ? 'Other tackle' : level < fish.level ? 'Locked' : 'Unavailable';
    const odds = fish.chance ? `<b class="fish-odds">${dropPercent(fish.chance)}</b>` : `<span class="fish-locked">${locked}</span>`;
    return `<li><span aria-hidden="true">${itemIconSVG(fish.id, 34)}</span>`
      + `<div><b>${esc(name)}</b><small>Lv ${qty(fish.level)}${fish.night ? ' · +25% XP at night' : ''}</small>`
      + `${!fish.chance && !fish.afterSchool && options ? `<small>${esc(options)}</small>` : ''}</div>${odds}</li>`;
  }).join('');
}

// A menu opens on the current water or a nearby one that works with the
// saved tackle. Only an explicit cast is tied to a particular spot.
function previewSite(game, chosen) {
  const compatible = sites.filter(id => siteLevel(OBJECTS[id], chosen) <= game.skills.level('fishing'));
  return nearestObject(game, compatible)?.objId || compatible[0] || 'kampong_pond';
}

export function openFishingTackle(ui, obj, { back = ui.rememberModal?.(), release = false, siteId, tackleId } = {}) {
  const game = ui.game, action = game.player?.action;
  const active = action?.type === 'fish' && action.obj;
  let chosen = Object.hasOwn(TACKLE, tackleId) ? tackleId : game.fishingTackle || 'grub';
  let def = obj?.def || OBJECTS[siteId] || active?.def || OBJECTS[previewSite(game, chosen)];
  const open = () => ui.openModal('Fishing · Bait & lures', draw, { back });
  const draw = (body) => {
    const locations = Object.entries(waters).map(([kind, name]) => {
      const options = sites.filter(id => WATER_SITES[id].water === kind).map(id =>
        `<option value="${id}"${OBJECTS[id] === def || active?.def === def && active.objId === id ? ' selected' : ''}>${esc(WATER_SITES[id].name)}</option>`).join('');
      return `<optgroup label="${name}">${options}</optgroup>`;
    }).join('');
    const rigs = tackleIds.map(id => `<option value="${id}"${id === chosen ? ' selected' : ''}>${esc(TACKLE[id].name)}</option>`).join('');
    body.innerHTML = `<div class="fish-picker">
      <section class="fish-place">
        <header><strong data-water-kind></strong><small data-fishing-level></small></header>
        ${obj ? `<div>${esc(def.name)}</div>` : `<select data-water aria-label="Preview fishing water">${locations}</select>`}
      </section>
      <section class="fish-choices">
        <header><label for="fish-tackle">Bait or lure</label><span data-equipped></span></header>
        <select id="fish-tackle" aria-describedby="fish-detail">${rigs}</select>
        <div id="fish-detail" role="status"></div>
        <div class="fish-actions">
          <button type="button" data-fish-apply></button>
          <button type="button" data-find-bait>Find item</button>
          <button type="button" data-find-rod hidden>Find rod</button>
          ${!back ? '<button type="button" data-fish-guide>Fishing guide</button>' : ''}
        </div>
        <small>Keep your rod and tackle in your bag. Auto uses the same tackle. Find item shows shops, recipes and monster drops.${obj ? '' : ' Previewing a water won’t move you.'}</small>
      </section>
      <section class="fish-species">
        <header><strong>Species here</strong><small data-odds-label></small></header>
        <div class="fish-school" hidden>
          <b data-school-species></b>
          <span>Half cast time · <span data-school-remaining></span> left</span>
        </div>
        <ul data-fish-list></ul>
      </section>
      <small class="fish-tips">Start with a soft plastic grub at Kampong Glam pond. Most tackle needs two unlocked species. At Fishing ${qty(siteLevel(OBJECTS.sentosa_coast, 'egi'))}, Egi targets only bigfin reef squid at Sentosa, Pulau Hantu and the Southern Islands.</small>
    </div>`;
    const el = selector => body.querySelector(selector);
    const select = el('#fish-tackle'), apply = el('[data-fish-apply]'), findRod = el('[data-find-rod]');
    const previewSpot = () => obj || currentSpot(game);
    const supplyKey = () => {
      const spot = previewSpot(), school = spot && game.fishSchools?.at?.(spot);
      return [game.skills.level('fishing'), game.fishingTackle, currentSpot(game)?.def?.name,
        spot?.x, spot?.y, school?.fishId, school?.until, game.hasTool?.('rod'), ...supplies.map(t => stock(game, t))].join('|');
    };
    let last, shownSchool;
    const countdown = () => {
      if (!shownSchool) return;
      const timer = el('[data-school-remaining]'), text = secondsLeft(game, shownSchool) + 's';
      if (timer.textContent !== text) timer.textContent = text;
    };
    const update = () => {
      last = supplyKey();
      const rig = TACKLE[chosen], level = game.skills.level('fishing');
      const spot = previewSpot();
      const { rows, reason, school } = fishingPreview(game, def, chosen, spot);
      const current = currentSpot(game)?.def;
      const stops = !obj && !reason && current && chosen !== game.fishingTackle &&
        tackleReason({ skills: game.skills, inventory: game.inventory, fishingTackle: chosen }, current);
      const missingRod = game.hasTool?.('rod') === false;
      const losesSchool = !school && !reason && spot?.def === def && schoolStatus(game, spot);
      el('[data-water-kind]').textContent = waters[def.water];
      el('[data-fishing-level]').textContent = `Fishing Lv ${qty(level)}`;
      el('[data-equipped]').textContent = `Selected · ${currentTackleLabel(game)}`;
      el('[data-odds-label]').textContent = stock(game, rig) ? 'Chance per catch' : 'Preview only · Item missing';
      for (const opt of select.options) {
        const tackle = TACKLE[opt.value], min = siteLevel(def, opt.value);
        const stockText = `×${qty(stock(game, tackle))} · ${tackle.consumable ? '1 per cast' : 'Reusable'}`;
        const gate = !Number.isFinite(min) ? ' · No match' : min > level ? ` · Lv ${qty(min)}` : '';
        const label = `${tackle.name} · ${stockText}${gate}`;
        if (opt.textContent !== label) opt.textContent = label;
      }
      el('#fish-detail').innerHTML = `<small>${esc(rig.description)} ${rig.consumable ? 'Uses one per cast, even on release.' : 'Keep one in your bag to reuse it.'}</small>`
        + (reason ? `<small class="fish-warning">${esc(reason)}</small>` : '')
        + (stops ? `<small class="fish-warning">Switching will stop fishing at ${esc(current.name)}.</small>` : '')
        + (losesSchool ? `<small class="fish-warning">This tackle misses the ${esc(losesSchool.name)} school. Normal cast time and catches apply.</small>` : '')
        + (missingRod ? '<small class="fish-warning">You need a fishing rod to cast.</small>' : '');
      shownSchool = school;
      el('.fish-school').hidden = !school;
      if (school) {
        el('[data-school-species]').textContent = `School · ${school.name} only`;
        countdown();
      }
      el('[data-fish-list]').innerHTML = speciesHTML(rows, level, chosen);
      apply.textContent = release ? 'Catch and release' : obj ? 'Cast here' : stops ? 'Stop & switch' : 'Use for fishing';
      apply.disabled = !!reason || (!!obj && missingRod);
      findRod.hidden = !missingRod;
    };
    el('[data-water]')?.addEventListener('change', e => { def = OBJECTS[e.target.value]; update(); });
    select.addEventListener('change', () => { chosen = select.value; update(); });
    el('[data-find-bait]').addEventListener('click', () => ui.openSkillGuide(null, { itemId: TACKLE[chosen].itemId, back: open }));
    findRod.addEventListener('click', () => ui.openSkillGuide(null, { itemId: 'fishing_rod', back: open }));
    el('[data-fish-guide]')?.addEventListener('click', () => ui.openSkillGuide('fishing', { back: open }));
    apply.addEventListener('click', () => {
      if (last !== supplyKey()) update();
      if (apply.disabled) return;
      if (chosen !== (game.fishingTackle || 'grub') && game.setFishingTackle(chosen) === false) return update();
      if (!obj && back) return back();
      ui.closeModal();
      if (obj && release) game.catchAndRelease(obj);
      else if (obj) game.defaultObjectAction(obj);
    });
    update();
    // The player can keep fishing behind the modal. Update stock and odds
    // when needed without replacing a select the player is interacting with.
    if (ui.modal) ui.modal.syncLifeAuto = () => {
      if (last !== supplyKey() || (shownSchool && !secondsLeft(game, shownSchool))) update();
      else countdown();
    };
  };
  open();
}
