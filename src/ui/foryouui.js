// The "For you" section of the Codex window: where to train each life skill
// at your level (with its XP per minute), monsters your weapon is strong
// against, the regions with the most monsters at your level, and gear you
// could wear now that beats what you have on. The facts come from
// src/game/foryou.js; the buttons are handled by encyclopediaui.js.
import { previewXpRate } from '../game/playbalance.js';
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { formatNumber, shortNumber } from '../core/utils.js';
import { itemIconSVG } from '../render/icons.js';
import { bestSpotsFor, gatherXpUnit, recipeXpUnit } from '../game/skillguide.js';
import { TRAIN_SKILLS, ACTIONS_PER_MINUTE, trainingFor, preyFor, strongRaces, weaponName, gearUpgrades } from '../game/foryou.js';
import { xpText } from '../game/skillset.js';
import { maxLevelFor } from '../data/xp.js';
import { coinNotes } from '../game/economy.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const where = (zs, n = 2) => (zs.length ? esc(zs.slice(0, n).join(', ')) + (zs.length > n ? ` +${zs.length - n}` : '') : '');

function trainingXp(game, s) {
  const unit = s.island ? 'per run' : s.recipe ? recipeXpUnit(s.recipe) : gatherXpUnit[s.skill];
  const each = `${s.skill === 'fishing' ? 'avg ' : ''}${xpText(s.each)} xp ${unit || 'each'}`;
  const tending = s.repeat != null && s.repeat !== s.each ? ` · ${xpText(s.repeat)} xp per added log` : '';
  if (s.xpm == null) return each + ' · lap bonus separate';
  const volume = s.recipe ? ` at ${formatNumber(ACTIONS_PER_MINUTE)} ${s.recipe.kind === 'burn' ? 'logs' : s.recipe.output?.qty > 1 ? 'batches' : 'crafts'}` : '';
  return `${each}${tending} · ≈ ${shortNumber(Math.round(previewXpRate(game, s.skill, s.xpm)))} XP/min${volume}`;
}

/** The whole For you page. */
export function forYouHTML(game) {
  if (!game?.skills) return '<div class="modal-hint">Nothing to suggest yet.</div>';
  let html = '<div class="cp-intro">XP/min estimates steady play at your level with current golden hours, rested XP and Focus. Per-action XP excludes those effects. Gathering assumes nearby nodes and enough supplies. Island rates assume steady manual practice. '
    + 'Instant crafting uses the example quantities shown. Rates include perfect cooks and roaring fires where possible.</div>';
  // ---- Training ----
  html += '<section class="cx-sec"><h3 class="ency-h3">Train your skills</h3>';
  for (const skill of TRAIN_SKILLS) {
    const lvl = game.skills.level(skill);
    const capped = lvl >= maxLevelFor(skill);
    const s = !capped && trainingFor(game, skill, 1)[0];
    html += `<div class="ency-line ency-train"><span><b><span class="ency-link" role="button" tabindex="0" data-ency="skill:${esc(skill)}">${esc(SKILL_BY_ID[skill]?.name || skill)}</span> ${formatNumber(lvl)}</b>` +
      (s ? ` · ${esc(s.name)} <small>(lvl ${formatNumber(s.level)} · ${esc(trainingXp(game, s))}${s.regions.length ? ` · ${where(s.regions)}` : ''})</small>`
        : capped ? ' <small>Max level · XP capped</small>' : skill === 'fishing' ? ' <small>Try a different bait or lure in Fishing.</small>' : ' <small>nothing at this level yet</small>') + '</span>' +
      (s?.objIds ? `<button type="button" class="wm-go" data-go="${esc(s.objIds.join(','))}">Go</button>` : s?.npcId ? `<button type="button" class="wm-go" data-npc="${esc(s.npcId)}">Go</button>` : '') + '</div>';
  }
  html += '</section>';
  // ---- Hunting ----
  const races = strongRaces(game);
  const fight = game.fightLevel?.() || 1;
  const spots = bestSpotsFor(game, fight, 3);
  const prey = preyFor(game, 8, spots);
  html += `<section class="cx-sec"><h3 class="ency-h3">Hunt at fight level ${formatNumber(fight)}</h3>`;
  if (races.length) html += `<div class="cx-note">Your ${esc(weaponName(game))} is strong against ${races.map((r) => `${r.icon} ${esc(r.name)}`).join(', ')}.</div>`;
  html += prey.length ? prey.map((m) => `<div class="ency-line"><span><button type="button" class="cp-chip ency-chip" data-monster="${esc(m.id)}" data-habitat="${esc(m.region)}">${game.kills?.[m.id] > 0 ? esc(m.name) : `${esc(m.race.icon)} An unknown ${esc(m.race.name.toLowerCase())}`}</button> <small>lvl ${formatNumber(m.level)} · ${esc(m.region)}</small></span>` +
    `<button type="button" class="wm-go" data-npc="${esc(m.id)}" data-region="${esc(m.region)}">Go</button></div>`).join('')
    : '<div class="modal-hint">No match for your weapon in these training grounds.</div>';
  if (spots.length) {
    html += `<h4 class="ency-h4">Where to train</h4><div class="cp-chips">${spots.map((s) =>
      `<button type="button" class="cp-chip ency-chip" data-region="${esc(s.region)}">${esc(s.region)} <small>Lvl ${formatNumber(s.lo)}–${formatNumber(s.hi)}</small></button>`).join('')}</div>`;
  }
  html += '</section>';
  // ---- Gear ----
  const ups = gearUpgrades(game);
  html += '<section class="cx-sec"><h3 class="ency-h3">Gear you could wear now</h3>';
  html += ups.length ? ups.map((u) => `<div class="ency-line ency-gear"><button type="button" class="sgx-item" data-item="${esc(u.id)}">${itemIconSVG(u.id, 28)}<span>${esc(getItem(u.id).name)}</span></button>` +
    `<span class="ency-gear-why"><small>${esc(u.slot)}: +${formatNumber(u.gain)} base rating${u.worn ? ` over ${esc(getItem(u.worn).name)}` : ' (slot empty)'}` +
    (u.source ? ` · ${{ node: 'gather', shop: 'buy from', drop: 'drops from' }[u.source.kind]} ${esc(u.source.label)}` : u.make ? ` · make it (${esc(SKILL_BY_ID[u.make.skill]?.name || u.make.skill)} ${formatNumber(u.make.level)})` : '') + '</small></span></div>').join('')
    : '<div class="modal-hint">Nothing you can wear yet beats your gear. Well kitted out!</div>';
  html += '</section>';
  // ---- Coins (economy.js) ----
  const coins = coinNotes(game);
  if (coins.length) {
    html += '<section class="cx-sec"><h3 class="ency-h3">Coins worth saving</h3>' + coins.map((c) => `<div class="ency-line"><span>${esc(c.text)}</span>`
      + `<button type="button" class="wm-go" data-purse="${esc(c.tab)}">${esc(c.go)}</button></div>`).join('') + '</section>';
  }
  return html;
}
