// Render a single shelf at a time. Only a few visible cards need artwork,
// even with a complete album and a long list of sale certificates.
import { GRADES, PREMIUM, LIFE_IDS, measurements } from '../../game/lifePlay.js';
import { SKILLS } from '../../data/skills.js';
import { ITEMS } from '../../data/items.js';
import { WATER_SITES } from '../../data/fishingWaters.js';
import { itemIconSVG, skillIconSVG } from '../../render/icons.js';

const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const number = n => n.toLocaleString('en-SG');
const weight = grams => grams < 1000 ? grams + ' g' : number(grams / 1000) + ' kg';
const size = fish => `${fish.cm.toFixed(1)} cm · ${weight(fish.grams)}`;
const titles = ['Fish album', 'Skill bests', 'Museum', 'Certificates'];
const skills = SKILLS.filter(s => LIFE_IDS.has(s.id));
const book = new WeakMap();
const view = game => book.get(game) || { shelf: 0, page: 0 };
const muted = text => `<div class="lp-muted">${esc(text)}</div>`;
const tag = text => `<span class="lp-tag">${esc(text)}</span>`;
const playButton = (id, title = 'Play again') => `<button type="button" class="lp-action" data-record-play="${esc(id)}">${esc(title)}</button>`;
function display(game, text) {
  const trophy = text.slice(0, 64);
  const selected = game.lifePlay.showcase === trophy;
  return `<button type="button" class="lp-action" data-trophy="${esc(trophy)}" aria-pressed="${selected}">${selected ? '✓ On wall' : 'Show at home'}</button>`;
}
function cards(game, list, draw, perPage = 4) {
  const pages = Math.ceil(list.length / perPage);
  if (!pages) return '';
  const page = Math.min(pages - 1, view(game).page);
  return `<div class="lp-grid">${list.slice(page * perPage, (page + 1) * perPage).map(draw).join('')}</div>` +
    (pages <= 1 ? '' : `<div class="lp-row">
      <button type="button" class="lp-action" data-record-page="${page - 1}" ${page ? '' : 'disabled'}>← Prev</button>
      <b>${page + 1} / ${pages}</b>
      <button type="button" class="lp-action" data-record-page="${page + 1}" ${page + 1 === pages ? 'disabled' : ''}>Next →</button>
    </div>`);
}

const waters = Object.values(WATER_SITES);
const species = [...new Set(waters.flatMap(site => site.fish))].filter(id => ITEMS[id]);
// These are fictional local challengers. Derive a fixed, achievable target
// from the same size ranges as real casts, without touching the game's RNG.
function rival(id) {
  let seed = 0;
  for (const c of id) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const site = waters.find(w => w.fish.includes(id));
  const name = site?.water === 'freshwater' ? 'Osman' : 'Auntie Rosnah';
  return { name, site, ...measurements(id, .8 + (seed % 175) / 1000) };
}

// A postcard with the actual item artwork. Pick the skyline by the zone of
// the recorded catch. The preview for an undiscovered species uses its habitat.
function snapshot(id, zone, caught) {
  const city = /marina|bay|gardens/i.test(zone);
  const trees = /reservoir|mandai|pulau ubin|kranji|punggol|pond|forest|buloh|kampong/i.test(zone);
  const shore = city
    ? `<path d="M2 43V26H9V42M14 43V20H21V43M34 43V24H43V43M105 43V20H114V43M121 43V20H130V43M137 43V20H146V43" fill="#748da6"/>
       <path d="M101 19q8 -7 23 -6h27l-6 7h-43Z" fill="#fff3c9"/><circle cx="29" cy="23" r="13" fill="none"/><path d="M21 44L29 23L36 44" fill="none"/>`
    : trees
      ? `<path d="M0 47V25Q4 13 12 25Q8 9 27 13Q37 12 39 31Q49 24 53 41L104 42Q123 20 135 29Q138 10 152 19L160 14V48Z" fill="#449779"/>
         <path d="M0 33Q12 30 17 41Q32 27 49 44L116 43Q132 33 143 40L163 31V48H0Z" fill="#9ccd77"/>`
      : `<path d="M0 41Q17 24 35 37Q41 32 55 43H0Z" fill="#639986"/>
         <path d="M114 49V34H143V49M125 49V34M134 34V49M104 38H158" stroke="#754c41" stroke-width="2"/>
         <path d="M108 34L126 21L149 34Z" fill="#f88257"/><path d="M6 46H38L31 51H13Z" fill="#ffefd6"/>`;
  return `<div aria-hidden="true" style="position:relative;display:grid;place-items:center;overflow:hidden;border-radius:9px;height:78px;background:#ffe6ac">
    <svg viewBox="0 0 160 76" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" stroke="#315265" stroke-width="1.35" stroke-linejoin="round">
      <circle cx="27" cy="19" r="13" fill="#ffac5e" stroke="none"/>
      <path d="M0 42H160V76H0Z" fill="${trees ? '#65beb5' : '#5db8cf'}"/>${shore}
      <path d="M6 60h15m8 -5h14M113 63h14m6 -6h19M30 68h21m50 2h12" stroke="#d4fff0" stroke-linecap="round"/>
      <circle cx="80" cy="38" r="34" fill="#fff5d9" stroke="#fff" opacity=".87"/>
    </svg>
    <span style="position:relative;opacity:${caught ? '1' : '.55'}">${itemIconSVG(id, 56)}</span>
  </div>`;
}
function album(game) {
  const { album } = game.lifePlay;
  const caught = Object.keys(album).sort((a, b) => Number(album[b].trophy) - Number(album[a].trophy)
    || album[b].grams - album[a].grams);
  const all = [...caught, ...species.filter(id => !album[id])];
  const wins = caught.filter(id => album[id].grams > rival(id).grams).length;
  const trophies = caught.filter(id => album[id].trophy).length;
  return `<div class="lp-row">${tag(`${caught.length}/${all.length} species`)}${tag(`${trophies} trophies`)}${tag(`${wins} NPC records beaten`)}</div>
    ${muted('Fish at a water to save your heaviest catch, even if you release it. Beat the Singapore NPC record by weight. Practice casts do not count.')}
    ${cards(game, all, id => {
      const fish = album[id], target = rival(id);
      const name = ITEMS[id].name.replace(/^raw (.)/i, (_, c) => c.toUpperCase());
      const zone = fish?.zone || target.site?.name || 'Singapore';
      const result = !fish ? '' : fish.grams > target.grams ? 'Record beaten' : fish.grams === target.grams ? 'Tied' : 'To beat';
      return `<article class="lp-card">
        ${snapshot(id, zone, !!fish)}
        <strong>${esc(name)}</strong> ${fish?.trophy ? tag('★ Trophy') : ''}
        ${fish ? `<div>Your best<br><b>${size(fish)}</b></div>
          ${muted(`${zone} · Day ${fish.day}${fish.released ? ' · Released' : ''}`)}
          ${muted(`${number(fish.count)} measured`)}` : muted(`Try ${zone}`)}
        <div>Island NPC · ${target.name}</div>
        <b>${size(target)}</b>
        ${result ? tag(result) : ''}
        ${fish ? display(game, `${name} · ${size(fish)} · ${zone}`) : ''}
      </article>`;
    })}
    ${playButton('fishing', 'Practise casting')}`;
}


function scores(game, museum) {
  const { entries } = game.lifePlay;
  const ranked = skills.filter(s => museum ? entries[s.id]?.masterpiece : entries[s.id]?.rounds)
    .sort((a, b) => entries[b.id].best - entries[a.id].best);
  const rounds = ranked.reduce((total, s) => total + entries[s.id].rounds, 0);
  const heading = museum ? 'Masterpiece gallery' : 'Personal bests';
  const details = museum ? 'Earn 98 or more to exhibit your latest masterpiece for each skill.'
    : `${number(rounds)} rounds played. Choose a skill to improve your best score out of 100.`;
  return `<div class="lp-row"><strong>${heading}</strong> ${tag(`${ranked.length}/${skills.length} skills`)}</div>
    ${muted(details)}
    ${cards(game, museum ? ranked : [...ranked, ...skills.filter(s => !entries[s.id]?.rounds)], ({ id, name }) => {
      const s = entries[id];
      const title = museum ? s.masterpiece : s?.record;
      const trophy = `${name} · ${museum ? 'Masterpiece' : `${s?.best}/100`}${title ? ' · ' + title : ''}`;
      return `<article class="lp-card">
        <div class="lp-row">${skillIconSVG(id, 34)} <strong>${esc(name)}</strong></div>
        ${s?.rounds ? `${tag(GRADES[s.grade])} <b>Best ${s.best}/100</b>
          ${title ? `<div>${esc(title)}</div>` : ''}
          ${muted(`Last ${s.last}/100 · ${number(s.rounds)} played`)}
          ${display(game, trophy)}` : muted('No rounds yet')}
        ${playButton(id, s?.rounds ? 'Play again' : 'Try it')}
      </article>`;
    })}
    ${museum && !ranked.length ? playButton('cooking', 'Try a cooking challenge') : ''}`;
}

function certificates(game) {
  const { stamps, entries } = game.lifePlay;
  const pending = skills.filter(s => entries[s.id]?.pending && entries[s.id].until > game.playMs);
  const ids = Object.keys(stamps).sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name));
  const total = ids.reduce((sum, id) => sum + stamps[id].reduce((n, count) => n + count, 0), 0);
  return `<div class="lp-row"><strong>Product grades</strong>${tag(`${number(total)} ready to sell`)}</div>
    <div class="lp-grid">${[40, 65, 85, 98].map((score, i) =>
      `<div class="lp-card"><b>${GRADES[i + 1]}</b> ${tag(`${score}+`)}<br>+${PREMIUM[i + 1]}% sale price</div>`).join('')}</div>
    ${muted('Score at least 40 and produce an eligible item in that skill while the bonus lasts. Each applied bonus can certify one unit. Replays do not stack.')}
    ${pending.length ? `<div class="lp-card"><strong>Waiting for your next product</strong>
      ${pending.map(s => `<div class="lp-row">${esc(s.name)} ${tag(GRADES[entries[s.id].pending])}</div>`).join('')}</div>` : ''}
    <strong>Available certificates</strong>
    ${muted('Sell the matching item at a shop to redeem one certificate per unit, highest grade first. Equipment uses its own quality system.')}
    ${cards(game, ids, id => `<article class="lp-card">
      <div class="lp-row">${itemIconSVG(id, 34)}<strong>${esc(ITEMS[id].name)}</strong></div>
      ${[4, 3, 2, 1].map(i => stamps[id][i] ? `<div>${stamps[id][i]} × ${GRADES[i]} ${tag(`+${PREMIUM[i]}%`)}</div>` : '').join('')}
    </article>`, 6) || muted('No unredeemed certificates.')}
    ${playButton('cooking', 'Practise cooking')}`;
}

export function recordsHTML(game) {
  const { shelf } = view(game);
  const { showcase } = game.lifePlay;
  const render = [album, g => scores(g, false), g => scores(g, true), certificates][shelf];
  return `<section data-record-book style="overflow-wrap:anywhere">
    <div class="lp-card">
      <div class="lp-row"><strong>Home trophy wall</strong>${showcase ? '<button type="button" class="lp-action" data-trophy="">Clear</button>' : ''}</div>
      ${showcase ? `<b>★ ${esc(showcase)}</b>` : muted('Choose a catch, skill record or masterpiece to display at home.')}
    </div>
    <div class="lp-grid">${titles.map((title, i) => `<button type="button" class="lp-action" data-record-shelf="${i}" aria-pressed="${i === shelf}">${i === shelf ? '✓ ' : ''}${title}</button>`).join('')}</div>
    <div aria-live="polite">${render(game)}</div>
  </section>`;
}

export function bindRecords(root, game, { play, refresh }) {
  const section = root.querySelector('[data-record-book]');
  if (!section) return;
  section.onclick = event => {
    const button = event.target.closest('button');
    if (!button || button.disabled || !section.contains(button)) return;
    const { recordShelf, recordPage, recordPlay, trophy } = button.dataset;
    if (recordPlay && LIFE_IDS.has(recordPlay)) return play(recordPlay);
    if (recordShelf != null && titles[Number(recordShelf)]) book.set(game, { shelf: Number(recordShelf), page: 0 });
    else if (recordPage != null) book.set(game, { shelf: view(game).shelf, page: Math.max(0, Number(recordPage) || 0) });
    else if (trophy != null) game.lifePlay.showcase = trophy.slice(0, 64);
    else return;
    refresh();
  };
}
