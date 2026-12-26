// Changing a preview must never spend bait or disturb a cast. The picker,
// the Fishing guide and the game all use the same species weights.
import { TACKLE, WATER_SITES, fishingPool, selectCatches, siteLevel, tackleReason } from '../data/fishingWaters.js';
import { OBJECTS } from '../data/objects.js';
import { getItem } from '../data/items.js';
import { fishingPace } from '../game/fishingConditions.js';
import { lureCondition, lureRisk, replaceLure } from '../game/lureWear.js';
import { fishCatchXp, NIGHT_TREE_BONUS } from '../game/skilling.js';
import { xpText } from '../game/skillset.js';
import { nearestObject } from '../game/skillguide.js';
import { dropPercent } from '../game/codex.js';
import { itemIconSVG, moonIconSVG, sunIconSVG } from '../render/icons.js';
import { TICK_MS } from '../config.js';
import { showModel } from './modelViewer.js';

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const qty = n => n.toLocaleString('en-GB');
const tackleIds = Object.keys(TACKLE);
const sites = Object.keys(WATER_SITES);
const waters = { freshwater: 'Freshwater', brackish: 'Brackish water', saltwater: 'Saltwater' };
const stock = (game, tackle) => game.inventory.count(tackle.itemId);
const fishName = id => getItem(id).name.replace(/^raw (.)/i, (_, initial) => initial.toUpperCase());
const secondsLeft = (game, school) => Math.max(0, Math.ceil((school.until - (game.tickCount || 0)) * TICK_MS / 1000));
const currentSpot = game => game.player?.action?.type === 'fish' ? game.player.action.obj : null;
const signed = n => (n > 0 ? '+' : '') + n + '%';

// Schools belong to individual tiles. Two banks with the same water id can
// have different fish, even when both are visible on screen.
export function schoolStatus(game, spot, pool) {
  const school = spot && game.fishSchools?.at?.(spot);
  if (!school || !secondsLeft(game, school)) return null;
  if (!(pool || fishingPool(game, spot.def)).some(c => c.id === school.fishId)) return null;
  return { ...school, name: fishName(school.fishId), seconds: secondsLeft(game, school) };
}

export function currentTackleLabel(game, compact = false) {
  const key = Object.hasOwn(TACKLE, game.fishingTackle) ? game.fishingTackle : 'grub';
  const rig = TACKLE[key], wear = lureCondition(game, key);
  const count = qty(stock(game, rig));
  if (compact) return `×${count} · ${wear?.stock ? wear.pct + '% · ' : ''}${rig.name}`;
  const name = `${rig.name} ×${count}`;
  if (!wear) return name + ' · 1 per cast';
  if (!wear.stock) return name + ' · Out of lures';
  const damage = wear.damage ? ` · ${wear.damage} (−${wear.penalty}% speed)` : '';
  return `${name} · ${wear.pct}%${damage} · ${spareLabel(wear)}`;
}

const spareLabel = wear => wear.spares ? `${qty(wear.spares)} spare${wear.spares === 1 ? '' : 's'}` : 'No spares';

function conditionHTML(wear) {
  if (!wear) return '';
  const hint = `<div>${esc(wear.weakness)}</div>`;
  if (!wear.stock) return `<b>New lure · ${qty(wear.max)} durability</b>` + hint;
  const danger = wear.pct <= 20 || wear.penalty;
  return `<header><strong>Durability ${qty(wear.left)}/${qty(wear.max)} · ${wear.pct}%</strong><span>${spareLabel(wear)}</span></header>`
    + `<span class="fish-wear-bar${danger ? ' low' : ''}" aria-hidden="true"><i style="width:${wear.pct}%"></i></span>`
    + (wear.damage ? `<b class="fish-warning">${esc(wear.damage)} · −${wear.penalty}% cast speed</b>` : '')
    + hint;
}

// Only the equipped lure can be discarded. A cast made behind the picker may
// wear it down further or break it and put a different copy on the line.
function bindLureWear(game, el, select, refresh) {
  const panel = el('[data-lure-wear]'), summary = el('#fish-condition'), result = el('[data-lure-result]');
  const replace = el('[data-lure-replace]'), prompt = el('[data-lure-prompt]');
  const keep = el('[data-lure-cancel]'), discard = el('[data-lure-confirm]');
  let key, pending, previous;
  const replaceable = w => key === (game.fishingTackle || 'grub') && w?.spares > 0 && w.left < w.max;
  const sameCopy = w => pending && key === pending.key && replaceable(w) && w.stock === pending.stock && w.left <= pending.left;
  const sync = id => {
    key = id;
    const wear = lureCondition(game, key);
    const html = conditionHTML(wear);
    if (html !== previous) {
      summary.innerHTML = html;
      previous = html;
      result.textContent = '';
    }
    if (!sameCopy(wear)) pending = null;
    const focused = panel.ownerDocument?.activeElement;
    panel.hidden = !wear;
    prompt.hidden = !pending;
    replace.hidden = !!pending || !replaceable(wear);
    if (!pending && (focused === keep || focused === discard || (replace.hidden && focused === replace))) {
      const next = replace.hidden ? select : replace;
      next.focus?.({ preventScroll: true });
    }
    return wear;
  };
  replace.addEventListener('click', () => {
    const wear = lureCondition(game, key);
    if (!replaceable(wear)) return refresh();
    pending = { key, stock: wear.stock, left: wear.left };
    el('#fish-replace-question').textContent = `Discard your worn ${TACKLE[key].name} and use one spare? Any remaining durability will be lost.`;
    sync(key);
    keep.focus?.();
  });
  keep.addEventListener('click', () => {
    pending = null;
    sync(key);
  });
  discard.addEventListener('click', () => {
    const valid = sameCopy(lureCondition(game, key));
    pending = null;
    const changed = valid && replaceLure(game, key);
    refresh();
    result.textContent = changed ? `Fresh ${TACKLE[key].name} fitted.` : 'Lure or stock changed. Nothing discarded.';
  });
  return sync;
}

function catchChance(id, pool, school) {
  if (school) return Number(school.fishId === id);
  const bite = pool.find(fish => fish.id === id);
  return bite ? bite.weight / pool.reduce((sum, fish) => sum + fish.weight, 0) : 0;
}

/** All species in this water, including useful alternatives for locked fish.
 *  Odds are conditional on landing a catch, independent of time per cast. */
export function fishingPreview(game, def, tackleId, spot = currentSpot(game)) {
  const preview = { skills: game.skills, inventory: game.inventory, bank: game.bank, fishingTackle: tackleId };
  // The picker can answer “what would I catch?” before buying a lure.
  // Real casts and the Apply button still require the item in the bag.
  const pool = selectCatches(def, tackleId, game.skills.level('fishing'));
  const school = spot?.def === def ? schoolStatus(game, spot, pool) : null;
  const matches = tackleIds.map(id => ({ id, catches: selectCatches(def, id) }));
  const rows = def.catches.filter(fish => !def.schoolFish || fish.id === def.schoolFish).map(fish => {
    const choices = matches.filter(m => m.catches.some(c => c.id === fish.id)).map(m => m.id);
    const chance = catchChance(fish.id, pool, school);
    return { ...fish, chance, choices, afterSchool: !!school && !chance && pool.some(c => c.id === fish.id) };
  }).sort((a, b) => b.chance - a.chance || a.level - b.level);
  return { rows, reason: tackleReason(preview, def), school };
}

// Rank by successful casts, before extra catches. Always prefer tackle the
// player has, but keep a shopping suggestion if nothing in the bag works.
export function fishingRecommendation(game, def, spot, chosen, target = '') {
  let best = null;
  const level = game.skills.level('fishing');
  for (const id of tackleIds) {
    const stocked = stock(game, TACKLE[id]) > 0;
    if (best?.stocked && !stocked) continue;
    const pool = selectCatches(def, id, level);
    if (!pool.length) continue;
    const school = spot?.def === def && schoolStatus(game, spot, pool);
    const chance = target ? catchChance(target, pool, school) : 1;
    if (!chance) continue;
    const pace = fishingPace(game, def, id, !!school);
    const perMinute = pace.perMinute * chance;
    if (!best || stocked !== best.stocked || perMinute > best.perMinute || (perMinute === best.perMinute && id === chosen)) {
      best = { id, stocked, chance, perMinute, seconds: pace.seconds };
    }
  }
  return best;
}

function recommendationText(best, target, chosen) {
  if (!best) return target ? 'Wait for the school to pass to catch this fish.' : 'No tackle unlocked here yet.';
  const name = TACKLE[best.id].name;
  if (!best.stocked) return `No matching tackle in your bag. Try ${name}.`;
  if (!target) return `Fastest in bag · ${name}${best.id === chosen ? '' : ' · ' + best.seconds.toFixed(1) + 's'}`;
  return `Best in bag · ${name} · ${dropPercent(best.chance)} per cast · ≈ ${best.perMinute.toFixed(1)} catches/min before extras`;
}

function speciesHTML(game, def, rows, level, chosen, target) {
  // Keep the recommended species in sight when comparing rigs, even if
  // this preview has no chance of catching it.
  const ordered = target ? [...rows].sort((a, b) => Number(b.id === target) - Number(a.id === target)) : rows;
  return ordered.map(fish => {
    const name = fishName(fish.id);
    const reward = fishCatchXp(game, def, fish);
    const xp = game.skills.xpAtLevel?.('fishing', reward, 'resource') ?? reward;
    const night = (fish.night ?? def.night)
      ? (game.isNight?.() ? ' · Night bonus included' : ` · +${Math.round((NIGHT_TREE_BONUS - 1) * 100)}% XP at night`) : '';
    const options = fish.choices.map(id => TACKLE[id].name).join(' · ');
    const risk = fish.chance && lureRisk(chosen, fish.id);
    const locked = fish.afterSchool ? '0% now' : !fish.choices.includes(chosen) ? 'Other tackle' : level < fish.level ? 'Locked' : 'Unavailable';
    const odds = fish.chance ? `<b class="fish-odds">${dropPercent(fish.chance)}</b>` : `<span class="fish-locked">${locked}</span>`;
    return `<li${fish.id === target ? ' class="fish-target-row"' : ''}><span class="fish-art" aria-hidden="true">${itemIconSVG(fish.id, 96)}</span>`
      + `<div><b>${esc(name)}</b><small>Lv ${qty(fish.level)} · <strong>${xpText(xp)} XP</strong>${night}</small>`
      + (risk ? `<small class="fish-risk">Lure risk · ${esc(risk)}</small>` : '')
      + `${!fish.chance && !fish.afterSchool && options ? `<small>${esc(options)}</small>` : ''}</div>${odds}</li>`;
  }).join('');
}

// A menu opens on the current water or a nearby one that works with the
// saved tackle. Only an explicit cast is tied to a particular spot.
function previewSite(game, chosen) {
  const compatible = sites.filter(id => siteLevel(OBJECTS[id], chosen) <= game.skills.level('fishing'));
  return nearestObject(game, compatible)?.objId || compatible[0] || 'kampong_pond';
}

export function openFishingTackle(ui, obj, { back = ui.rememberModal?.(), release = false, siteId, tackleId, targetId } = {}) {
  const game = ui.game, action = game.player?.action;
  const active = action?.type === 'fish' && action.obj;
  let chosen = Object.hasOwn(TACKLE, tackleId) ? tackleId : game.fishingTackle || 'grub';
  let def = obj?.def || OBJECTS[siteId] || active?.def || OBJECTS[previewSite(game, chosen)];
  let target = targetId || '';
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
        <div class="fish-conditions" data-fish-conditions></div>
      </section>
      <section class="fish-choices">
        <header><label for="fish-tackle">Bait or lure</label><small data-equipped></small></header>
        <select id="fish-tackle" aria-describedby="fish-condition fish-detail fish-pace">${rigs}</select>
        <div class="fish-wear" data-lure-wear hidden>
          <div id="fish-condition"></div>
          <button type="button" data-lure-replace hidden>Use a spare</button>
          <div class="fish-replace" role="group" aria-labelledby="fish-replace-question" data-lure-prompt hidden>
            <strong id="fish-replace-question"></strong>
            <div class="fish-actions">
              <button type="button" data-lure-cancel>Keep lure</button>
              <button type="button" data-lure-confirm aria-describedby="fish-replace-question">Discard and replace</button>
            </div>
          </div>
          <div data-lure-result role="status"></div>
        </div>
        <div class="fish-forecast">
          <details data-fish-rate>
            <summary id="fish-pace"></summary>
            <div data-rate-detail></div>
          </details>
          <div class="fish-target">
            <label for="fish-target">Recommend for</label>
            <select id="fish-target" aria-describedby="fish-fast-info"></select>
          </div>
          <div class="fish-fastest">
            <span id="fish-fast-info" data-fast-info role="status"></span>
            <button type="button" data-fastest aria-describedby="fish-fast-info">Preview</button>
          </div>
        </div>
        <div id="fish-detail" role="status"></div>
        <div class="fish-actions">
          <button type="button" data-fish-apply></button>
          <button type="button" data-find-bait>Find item</button>
          <button type="button" data-find-rod hidden>Find rod</button>
          ${!back ? '<button type="button" data-fish-guide>Fishing guide</button>' : ''}
        </div>
        <small>Auto uses your selected tackle. Find item shows shops, recipes and monster drops.${obj ? '' : ' Previewing a water won’t move you.'}</small>
      </section>
      <section class="fish-species">
        <header><strong>Species here</strong><small data-odds-label></small></header>
        <small class="fish-tips">XP per fish includes quiz bonuses. Golden hours, rested XP and streaks add more.</small>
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
    const previewFastest = el('[data-fastest]'), targetSelect = el('#fish-target');
    const updateWear = bindLureWear(game, el, select, () => update());
    let model, lastModel;
    const updateRig = () => {
      if(!game.camera?.view3d?.portrait)return;
      const rig=TACKLE[chosen];
      const wear=lureCondition(game,chosen);
      const damage=wear?.stock?wear.grade:0;
      const key=chosen+'/'+damage;
      if(lastModel===key)return;
      lastModel=key;
      model?.root.remove();
      const captions={line:wear?.damage||rig.name,fresh:'New lure'};
      model=showModel(select,game,{
        type:'gear',id:rig.itemId,name:rig.name,damage,mode:'line',captions,
        modes:damage?[['line','In use'],['fresh','As new']]:null,
      },{angle:.076,tilt:.19,caption:captions.line});
    };
    const previewSpot = () => obj || currentSpot(game);
    const rewardKey = () => [game.skills.level('fishing'), game.isNight?.(), game.jobClass,
      game.skills.xpAtLevel?.('fishing', 1, 'resource')].join('|');
    const supplyKey = () => {
      const spot = previewSpot(), school = spot && game.fishSchools?.at?.(spot);
      const pace = fishingPace(game, def, chosen);
      const supplies = tackleIds.map(id => {
        const w = lureCondition(game, id);
        return w ? [w.stock, w.left, w.damage, w.penalty].join(',') : stock(game, TACKLE[id]);
      });
      return [rewardKey(), game.fishingTackle, currentSpot(game)?.def?.name, pace.weather, pace.period, pace.tide, pace.rate,
        spot?.x, spot?.y, school?.fishId, school?.until, game.hasTool?.('rod'), ...supplies].join('|');
    };
    let last, shownSchool, fastest, lastList, lastWeather, lastDetail, lastTargets;
    const updateTargets = level => {
      // Include fish that need another rig or are temporarily displaced
      // by a school. Changing the preview or consuming bait keeps the target.
      const key = [def.name, def.schoolFish, level].join('|');
      if (key === lastTargets) return;
      lastTargets = key;
      const unlocked = new Set(tackleIds.flatMap(id => selectCatches(def, id, level).map(f => f.id)));
      const targets = [...unlocked].sort((a, b) => fishName(a).localeCompare(fishName(b)));
      if (!unlocked.has(target)) target = '';
      targetSelect.innerHTML = '<option value="">Any fish</option>'
        + targets.map(id => `<option value="${esc(id)}">${esc(fishName(id))}</option>`).join('');
      targetSelect.value = target;
      targetSelect.disabled = !targets.length;
    };
    const countdown = () => {
      if (!shownSchool) return;
      const timer = el('[data-school-remaining]'), text = secondsLeft(game, shownSchool) + 's';
      if (timer.textContent !== text) timer.textContent = text;
    };
    const update = () => {
      last = supplyKey();
      updateRig();
      const rig = TACKLE[chosen], level = game.skills.level('fishing');
      const spot = previewSpot();
      const { rows, reason, school } = fishingPreview(game, def, chosen, spot);
      const current = currentSpot(game)?.def;
      const stops = !obj && !reason && current && chosen !== game.fishingTackle &&
        tackleReason({ skills: game.skills, inventory: game.inventory, fishingTackle: chosen }, current);
      const missingRod = game.hasTool?.('rod') === false;
      const losesSchool = !school && !reason && spot?.def === def && schoolStatus(game, spot);
      const pace = fishingPace(game, def, chosen, !!school);
      const conditions = [pace.period, pace.weather, pace.tide].filter(Boolean).join(' · ');
      if (conditions !== lastWeather) {
        const sky = pace.period === 'Night' ? moonIconSVG(24) : sunIconSVG(24);
        el('[data-fish-conditions]').innerHTML = `<span aria-hidden="true">${sky}</span>${esc(conditions)}`;
        lastWeather = conditions;
      }
      const canBite = rows.some(r => r.chance);
      el('[data-fish-rate]').hidden = !canBite;
      if (canBite) {
        const label = missingRod || !stock(game, rig) ? 'Preview · ' : '';
        const boost = school ? ' · School ×2' : '';
        el('#fish-pace').textContent = `${label}≈ ${pace.seconds.toFixed(1)}s per cast · ${pace.perMinute.toFixed(1)} casts/min${boost}`;
        const factors = pace.factors.map(f => `${f.name} ${signed(f.pct)}`);
        el('[data-rate-detail]').innerHTML = `<b>Cast speed from tackle and conditions ${signed(pace.pct)}</b>`
          + `<div>${esc(factors.join(' · '))}</div>`
          + '<div>Average times include rod and class speed. Extra catches can add more fish.</div>';
      } else el('#fish-pace').textContent = '';
      updateTargets(level);
      fastest = fishingRecommendation(game, def, spot, chosen, target);
      const suggested = fastest && fastest.id !== chosen;
      const info = el('[data-fast-info]'), tip = recommendationText(fastest, target, chosen);
      if (info.textContent !== tip) info.textContent = tip;
      if (!suggested && previewFastest === body.ownerDocument?.activeElement) select.focus?.({ preventScroll: true });
      previewFastest.hidden = !suggested;
      if (suggested) {
        previewFastest.textContent = fastest.stocked ? 'Preview' : 'Find';
        previewFastest.title = `${previewFastest.textContent} ${TACKLE[fastest.id].name}`;
      }
      el('[data-water-kind]').textContent = waters[def.water];
      el('[data-fishing-level]').textContent = `Fishing Lv ${qty(level)}`;
      el('[data-equipped]').textContent = `Selected · ${currentTackleLabel(game)}`;
      const lure = updateWear(chosen);
      el('[data-odds-label]').textContent = stock(game, rig) ? 'Chance per catch' : 'Preview only · Item missing';
      for (const opt of select.options) {
        const tackle = TACKLE[opt.value], min = siteLevel(def, opt.value);
        const wear = lureCondition(game, opt.value);
        const status = !wear ? '1 per cast' : !wear.stock ? 'Empty' : `${wear.pct}%${wear.damage ? ' · ' + wear.damage : ''}`;
        const stockText = `×${qty(stock(game, tackle))} · ${status}`;
        const gate = !Number.isFinite(min) ? ' · No match' : min > level ? ` · Lv ${qty(min)}` : '';
        const label = `${tackle.name} · ${stockText}${gate}`;
        if (opt.textContent !== label) opt.textContent = label;
      }
      const detail = `<small>${esc(rig.description)} ${lure ? 'If it breaks, a matching spare takes over automatically.' : 'Uses one per cast, even on release.'}</small>`
        + (reason ? `<small class="fish-warning">${esc(reason)}</small>` : '')
        + (stops ? `<small class="fish-warning">Switching will stop fishing at ${esc(current.name)}.</small>` : '')
        + (losesSchool ? `<small class="fish-warning">This tackle misses the ${esc(losesSchool.name)} school. Normal cast time and catches apply.</small>` : '')
        + (missingRod ? '<small class="fish-warning">You need a fishing rod to cast.</small>' : '');
      // Avoid re-announcing unchanged instructions or redrawing every fish
      // whenever auto-fishing uses another piece of bait behind this panel.
      if (detail !== lastDetail) {
        el('#fish-detail').innerHTML = detail;
        lastDetail = detail;
      }
      shownSchool = school;
      el('.fish-school').hidden = !school;
      if (school) {
        el('[data-school-species]').textContent = `School · ${school.name} only`;
        countdown();
      }
      const list = [def.name, chosen, target, school?.fishId, rewardKey()].join('|');
      if (list !== lastList) {
        el('[data-fish-list]').innerHTML = speciesHTML(game, def, rows, level, chosen, target);
        lastList = list;
      }
      apply.textContent = release ? 'Catch and release' : obj ? 'Cast here' : stops ? 'Stop & switch' : 'Use for fishing';
      apply.disabled = !!reason || (!!obj && missingRod);
      findRod.hidden = !missingRod;
    };
    el('[data-water]')?.addEventListener('change', e => { def = OBJECTS[e.target.value]; target = ''; update(); });
    select.addEventListener('change', () => { chosen = select.value; update(); });
    targetSelect.addEventListener('change', () => { target = targetSelect.value; update(); });
    previewFastest.addEventListener('click', () => {
      // The weather, school or stock may have changed since the last tick.
      if (last !== supplyKey()) update();
      if (!fastest) return;
      if (!fastest.stocked) return ui.openSkillGuide(null, { itemId: TACKLE[fastest.id].itemId, back: open });
      select.value = chosen = fastest.id;
      select.focus?.({ preventScroll: true });
      update();
    });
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
