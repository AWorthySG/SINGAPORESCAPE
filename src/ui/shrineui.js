// Prayer, bone offerings and the goods list at the A-Worthy Monument.
import { getItem } from '../data/items.js';
import { isBone, boneXp } from '../data/bones.js';
import { formatNumber } from '../core/utils.js';
import { xpText } from '../game/skillset.js';
import { itemIconSVG } from '../render/icons.js';
import { GOODS_KINDS, GOODS_RATE, goodsKind, shrineGoods, goodsRefusal, goodsPoints, offerGoods, pointsText, bulkGoods, offerAllGoods } from '../game/offerings.js';
import { button, confirmBox } from './salvageui.js';
import { maxAffordable } from '../game/shrine.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const name = (id) => esc(getItem(id).name);

/** Prayer offerings use the same actions as the bag. Bones on the separate
 *  Offer items page instead buy shrine points, like any other goods. */
export function monumentPrayerSection(g, body, st, rerender) {
  const mult = g.altarMult();
  const stacks = g.inventory.slots.filter((s) => s && isBone(s.id));
  const total = stacks.reduce((sum, s) => sum + s.qty, 0);
  const status = st.prayed ? 'Prayer restored your health and Faith.' : 'Pray to restore your health and Faith.';
  body.insertAdjacentHTML('beforeend', `<div class="gear-intro" role="status"><p>${status}</p>${st.result ? `<p>${esc(st.result)}</p>` : ''}</div>`);
  if (!st.prayed) body.appendChild(button('Pray', () => {
    st.prayed = g.prayAtMonument();
    st.result = st.prayed ? '' : 'Move closer to the monument to pray.';
    rerender();
  }, 'active'));
  body.insertAdjacentHTML('beforeend', '<div class="ench-head shrine-head">Offer bones for Prayer XP</div>'
    + `<div class="modal-hint">Earn <b>${mult}×</b> the XP from burying bones. For shrine points instead, choose <b>Offer items</b>.</div>`);
  if (!total) {
    body.insertAdjacentHTML('beforeend', '<div class="modal-hint">Bring bones in your bag to offer them here.</div>');
    return;
  }
  const offer = (id, n) => {
    // Resolve the stack again in case the bag changed while the window was open.
    const index = id && g.inventory.slots.findIndex((s) => s?.id === id);
    const count = !id ? g.buryAllBones(true) : index < 0 ? 0 : g.buryBones(index, n, true);
    st.result = count ? `Offered ${formatNumber(count)} ${count === 1 ? 'bone' : 'bones'} for Prayer XP.` : 'No bones offered.';
    rerender();
  };
  if (stacks.length > 1) body.appendChild(button(`Offer all bones (${formatNumber(total)})`, () => offer(), 'salvage-bulk'));
  const list = document.createElement('div');
  list.className = 'gear-list feed-list';
  for (const { id, qty } of stacks) {
    const xp = g.skills.xpAtLevel('prayer', boneXp(id) * mult);
    const row = document.createElement('div');
    row.className = 'gear-row feed-row';
    row.innerHTML = `<span class="gear-ic">${itemIconSVG(id, 28)}</span>`
      + `<div class="gear-info"><div class="gear-name"><b>${name(id)}</b><span class="gear-tag">×${formatNumber(qty)}</span></div>`
      + `<div class="gear-stats" title="Before temporary bonuses and the XP cap">${xpText(xp)} Prayer XP each</div></div>`;
    const btns = document.createElement('div');
    btns.className = 'qty-btns';
    for (const [label, n] of [['Offer', 1], ['10', 10], ['All', Infinity]]) {
      if ((n === 10 && qty <= 10) || (n === Infinity && qty === 1)) continue;
      const b = button(label, () => offer(id, n), 'small');
      b.setAttribute('aria-label', `Offer ${n === Infinity ? 'all' : n} × ${getItem(id).name} for Prayer XP`);
      btns.appendChild(b);
    }
    row.appendChild(btns);
    list.appendChild(row);
  }
  body.appendChild(list);
}

/** Ask (in the window) to offer up to `qty` of a good. */
export function askGoods(ui, st, id, qty) {
  const g = ui.game, why = goodsRefusal(g, id);
  if (why) { st.result = esc(why); return; }
  const n = Math.min(qty, g.inventory.count(id));
  if (n <= 0) return;
  st.pending = {
    html: `Offer ${formatNumber(n)} x <b>${name(id)}</b> for <b>${pointsText(n * goodsPoints(id))} shrine points</b>?`,
    warn: GOODS_KINDS[goodsKind(id)]?.bulk === false ? 'you may still need it' : '',
    label: 'Offer',
    go: () => { const pts = offerGoods(g, id, n); return `Offered ${formatNumber(n)} x ${name(id)}: <b>+${formatNumber(pts)} shrine points</b>.`; },
  };
}

/** Draw the goods list and the "Offer all…" buttons into `body`. `st`: this part's { pending, result }.
 *  `hot(id, n)`: what a hotkey on a row does (shrinehot.js). */
export function shrineGoodsSection(ui, body, st, rerender, hot = null) {
  const g = ui.game;
  body.insertAdjacentHTML('beforeend', '<div class="ench-head shrine-head">Offer other items</div>'
    + `<div class="modal-hint">Earn 1 shrine point per ${formatNumber(GOODS_RATE)} coins of value. Coins, tokens and items needed for quests stay in your bag.</div>`);
  confirmBox(body, st, rerender);
  const list = document.createElement('div');
  list.className = 'gear-list feed-list salvage-list';
  const opts = shrineGoods(g);
  if (!opts.length) list.innerHTML = '<div class="modal-hint">You have no other items to offer.</div>';
  for (const o of opts) {
    const row = document.createElement('div');
    row.className = 'gear-row feed-row salvage-row' + (hot ? ' hot' : '');
    if (hot) row._hot = (n) => hot(o.id, n);
    row.innerHTML = `<span class="gear-ic">${itemIconSVG(o.id, 28)}</span>`
      + `<div class="gear-info"><div class="gear-name"><b>${name(o.id)}</b><span class="gear-tag">x${formatNumber(o.count)}</span><span class="gear-tag">${esc(GOODS_KINDS[o.kind].name)}</span></div>`
      + `<div class="gear-stats">${pointsText(o.per)} points each (${pointsText(o.per * o.count)} for all)${o.kind === 'bone' ? ' · No Prayer XP' : ''}</div></div>`;
    const btns = document.createElement('div');
    btns.className = 'qty-btns';
    const keepBack = !GOODS_KINDS[o.kind].bulk;   // tools and enchanting supplies: always ask first
    for (const [label, n] of [['Offer', 1], ['10', 10], ['All', o.count]]) {
      if (label === '10' ? o.count <= 10 : label === 'All' && o.count === 1) continue;
      btns.appendChild(button(label, () => {
        // One tap offers (shrinehot.js); without `hot`, the old rules.
        if (hot) return hot(o.id, n);
        if (keepBack || label === 'All') askGoods(ui, st, o.id, n);
        else offerGoods(g, o.id, n);
        rerender();
      }, 'small' + (n === 1 ? ' shrine-offer' : '')));
    }
    row.appendChild(btns);
    list.appendChild(row);
  }
  body.appendChild(list);

  // Offer all of a kind, keeping back a few of each if asked.
  body.insertAdjacentHTML('beforeend', '<div class="ench-head salvage-head">Offer all…</div>');
  const f = ui._shrineGoodsFilter || (ui._shrineGoodsFilter = { keep: 5 });
  const box = document.createElement('div');
  box.className = 'salvage-filters';
  box.innerHTML = 'Keep back <select>' + [[0, 'none'], [1, '1 of each'], [5, '5 of each'], [28, '28 of each'], [100, '100 of each']]
    .map(([v, t]) => `<option value="${v}"${f.keep === v ? ' selected' : ''}>${t}</option>`).join('') + '</select>'
    + '<div class="modal-hint">Never gear (it has its own "Offer all spare gear"), tools, enchanting supplies, or anything a quest needs.</div>';
  box.querySelector('select').addEventListener('change', (e) => { f.keep = Number(e.target.value); rerender(); });
  body.appendChild(box);
  const kinds = document.createElement('div');
  kinds.className = 'shrine-bulk';
  for (const kind of ['material', ...Object.keys(GOODS_KINDS).filter((k) => GOODS_KINDS[k].bulk)]) {
    const picks = bulkGoods(g, kind, f);
    if (!picks.length) continue;
    const items = picks.reduce((t, p) => t + p.n, 0), pts = picks.reduce((t, p) => t + p.points, 0);
    const label = kind === 'material' ? 'Materials' : GOODS_KINDS[kind].name;
    kinds.appendChild(button(`${label}<br><span>${formatNumber(items)} for +${pointsText(pts)}</span>`, () => {
      st.pending = {
        html: `Offer <b>${formatNumber(items)} ${esc(label.toLowerCase())}</b> (${picks.length} kind${picks.length > 1 ? 's' : ''}${f.keep ? `, keeping ${f.keep} of each` : ''}) for <b>${pointsText(pts)} shrine points</b>?`,
        warn: kind === 'bone' ? 'these bones give points only. Choose Prayer & bones for Prayer XP' : '',
        label: 'Offer all',
        go: () => { const r = offerAllGoods(g, kind, f); return `Offered <b>${formatNumber(r.items)}</b> ${esc(label.toLowerCase())}: <b>+${formatNumber(r.points)} shrine points</b>.`; },
      };
      rerender();
    }, 'small shrine-bulk-kind'));
    kinds.lastChild.dataset.kind = kind;
  }
  if (!kinds.children.length) kinds.innerHTML = '<div class="modal-hint">Nothing to offer in bulk.</div>';
  body.appendChild(kinds);
}

/** The "Max" button beside a blessing's rank-up button: spends every point
 *  the blessing can take, showing what that buys ("Max +7 ranks", 12,340 pts).
 *  Disabled when not even one rank is affordable. `done` redraws the window. */
export function shrineMaxButton(g, track, done) {
  const { ranks, cost } = maxAffordable(g.shrine, track);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'gear-tab shrine-up shrine-max' + (ranks ? ' active' : '');
  b.innerHTML = ranks ? `Max +${formatNumber(ranks)} rank${ranks > 1 ? 's' : ''}<br><span>${formatNumber(cost)} pts</span>`
    : 'Max<br><span class="short">+0 ranks</span>';
  b.title = ranks ? `Spend ${formatNumber(cost)} shrine points on ${formatNumber(ranks)} rank${ranks > 1 ? 's' : ''}` : 'Not enough points for a rank';
  b.disabled = !ranks;
  b.addEventListener('click', () => { g.shrineRankUpMax(track); done?.(); });
  return b;
}
