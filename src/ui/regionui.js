// The Places section of the Codex window: every region of the island, and a
// page for each with its level band, monsters and bosses, resource zones,
// quest givers, shops, MRT stops, your reputation there, a small map and Go.
// The facts come from src/game/regioninfo.js.
//
// The map is drawn once per region from the world's terrain (one pixel a
// tile) and kept as an image, so opening a page again costs nothing. Without
// a DOM (the tests) there is simply no map.
import { regionalMonster } from '../game/regionalLevels.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { TERRAIN } from '../data/world.js';
import { formatNumber } from '../core/utils.js';
import { storyPortrait } from './storyart.js';
import { giverPosition, regionList, regionInfo } from '../game/regioninfo.js';
import { regionFlavour } from '../data/flavour.js';
import { RAIL_BY_NAME, MRT_STATION_ART, stationArtSrc } from '../data/transport.js';
import { ENTRANCES } from '../render/rail/entrances.js';
import { districtArtwork } from '../data/districtVisuals.js';
import { RAIL_LANDMARKS } from '../render/rail/landmarks.js';
import { drawStreetPreview } from '../render/streetArt.js';
import { deferSlotArt, showViewportRows } from './slotgrid.js';
import { playIconHTML, skillIconSVG, tabIconSVG } from '../render/icons.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pctOf = (a, b) => (b ? Math.floor((a / b) * 100) : 0);

// The map's colours: the world's own pastel ground (renderer.js), and its sea.
const MAP_RGB = {
  [TERRAIN.GRASS]: [170, 216, 146], [TERRAIN.DARKGRASS]: [150, 200, 128], [TERRAIN.PATH]: [238, 216, 178],
  [TERRAIN.SAND]: [248, 232, 196], [TERRAIN.STONE]: [222, 214, 200], [TERRAIN.WOOD]: [222, 186, 142], [TERRAIN.WATER]: [122, 190, 232],
};
const MARK = { station: [214, 51, 108], zone: [240, 140, 20] };

/** A region's little map as an image URL (made once, then cached), or null without a DOM. */
export function regionMapSrc(game, r) {
  if (typeof document === 'undefined' || !r?.zone || !game?.world) return null;
  const cache = (game._regionMaps ||= {});
  if (cache[r.name] !== undefined) return cache[r.name];
  cache[r.name] = null;
  try {
    const z = r.zone, w = game.world;
    const W = z.x1 - z.x0 + 1, H = z.y1 - z.y0 + 1;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = MAP_RGB[w.terrainAt(z.x0 + x, z.y0 + y)] || MAP_RGB[TERRAIN.GRASS];
      const i = (y * W + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // Markers grow with the map, so a small town's don't swamp it.
    const k = Math.max(W, H) < 60 ? 0 : 1;
    const dot = (x, y, rgb, s = 1 + k) => { ctx.fillStyle = `rgb(${rgb.join(',')})`; ctx.fillRect(x - z.x0 - s, y - z.y0 - s, s * 2 + 1, s * 2 + 1); };
    for (const q of r.zones) dot(q.x, q.y, MARK.zone, 2 + k);
    for (const q of r.stations) dot(q.x, q.y, MARK.station);
    cache[r.name] = cv.toDataURL('image/png');
  } catch { cache[r.name] = null; }
  return cache[r.name];
}

function placePicture(art, fallback = '', station, large = false) {
  if (!art) return `<span class="ency-place-picture unknown" aria-hidden="true">${fallback}</span>`;
  if (station && RAIL_LANDMARKS[station.id]) {
    const picture = `<span class="ency-place-picture landmark" data-landmark="${esc(station.id)}" aria-hidden="true"></span>`;
    if (!large) return picture;
    return `<button type="button" class="ency-landmark-view" aria-expanded="false" aria-label="${esc(RAIL_LANDMARKS[station.id].label)} artwork">${picture}<span class="ency-zoom">Enlarge</span></button>`;
  }
  return `<span class="ency-place-picture${art.scenery ? ' scenery' : ''}" aria-hidden="true"><img src="${esc(art.scenery || art.src)}" alt="" loading="lazy" decoding="async"></span>`;
}

// The Places grid can have almost two hundred unlocked pictures. Only
// paint the rows on screen. The detail view gets its own larger canvas.
export function showLandmarkArt(root, scope) {
  const rows = scope.querySelectorAll?.('[data-landmark]') || [];
  for (const well of rows) {
    const design = RAIL_LANDMARKS[well.dataset.landmark];
    const button = well.closest('.ency-landmark-view');
    if (button) {
      button.onclick = () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded', String(open));
        button.querySelector('.ency-zoom').textContent = open ? 'Reduce' : 'Enlarge';
      };
    }
    deferSlotArt(well, show => {
      if (!show) return well.replaceChildren();
      if (well.firstChild) return;
      const canvas = well.ownerDocument.createElement('canvas');
      const scale = button ? 6 : 1;
      canvas.width = 128 * scale;
      canvas.height = 92 * scale;
      drawStreetPreview(canvas, design);
      well.appendChild(canvas);
    });
  }
  if (rows.length) showViewportRows(root, scope, rows);
}

/** Every region: name, level band and a picture revealed on the first visit. */
export function regionListHTML(game) {
  const list = regionList(game);
  const seen = list.filter((r) => r.visited).length;
  const groups = [...new Set(list.map((r) => r.group))];
  return `<div class="cx-head"><span class="cx-head-art">${playIconHTML('ui-places', 44)}</span><div class="cx-prog"><span class="cx-prog-label"><span class="cx-prog-what">Visited </span><b>${seen} / ${list.length}</b> · ${pctOf(seen, list.length)}%</span>` +
    `<span class="cx-bar"><i style="width:${pctOf(seen, list.length)}%"></i></span></div></div>` +
    groups.map((g) => `<h4 class="ency-h4">${esc(g)}</h4><div class="ency-place-grid">` + list.filter((r) => r.group === g).map((r) => {
      const art = r.visited ? districtArtwork(r.name) : null;
      const palette = art ? ` style="--district-ink:${art.ink};--district-paper:${art.paper}"` : '';
      return `<button type="button" class="cx-row ency-place-card${r.visited ? '' : ' unseen'}" data-region="${esc(r.name)}"${palette}>` +
        placePicture(art, playIconHTML(r.visited ? 'ui-places' : 'ui-lock', 40), RAIL_BY_NAME.get(r.name)) +
        `<span class="ency-place-copy"><b>${r.visited || r.zone.mrt ? esc(r.name) : '???'}</b>` +
        `<span class="cx-row-sub">${r.band ? `Monsters level ${esc(r.band)}` : 'Peaceful'}</span>` +
        `<span class="ency-place-status">${r.visited ? 'Visited' : 'Not visited'}</span></span></button>`;
    }).join('') + '</div>').join('');
}

const goBtn = (x, y, label = 'Go') => `<button type="button" class="wm-go" data-goxy="${x},${y}">${label}</button>`;
const placeLine = (place, icon, text, action = goBtn(place.x, place.y)) => `<div class="ency-line"><span class="ency-line-copy">${icon}<span>${text}</span></span>${action}</div>`;

/** One region's page. Its name shows even before your first visit (you tapped it). */
export function regionPageHTML(game, name) {
  const r = regionInfo(game, name);
  if (!r) return '<div class="modal-hint">That place is missing.</div>';
  const art = districtArtwork(r.name);
  const station = RAIL_BY_NAME.get(r.name);
  const landmark = station && RAIL_LANDMARKS[station.id];
  const palette = art ? ` style="--district-ink:${art.ink};--district-paper:${art.paper}"` : '';
  const mon = (id) => {
    const d = regionalMonster(game, id, name);
    return `<button type="button" class="cp-chip ency-chip" data-monster="${esc(id)}" data-habitat="${esc(name)}">${game?.kills?.[id] > 0 ? esc(d.name) : '???'} <small>${formatNumber(d.level)}</small></button>`;
  };
  let html = `<div class="cx-entry ency-entry ency-region"><div class="ency-place-hero"${palette}>` +
    (art ? placePicture(art, '', station, true) : '') +
    `<div class="ency-place-heading"><div class="cx-entry-name">${esc(r.name)}</div>` +
    `<div class="cx-entry-lvl">${r.band ? `Monsters level ${esc(r.band)}` : 'Peaceful'} · ${esc(r.group)}${r.visited ? '' : ' · not visited yet'}</div>`;
  if (landmark) {
    html += `<div class="ency-place-landmark">${esc(landmark.label)}</div>` +
      `<div class="cx-entry-lvl">${esc(station.approach)} · ${esc(station.codes.join(' / '))}${station.preview ? ' · Future station' : ''}</div>`;
  } else if (art) html += `<div class="ency-place-landmark">${esc(art.landmark)}</div>`;
  if (r.rep) {
    const n = r.rep.next;
    html += `<div class="ency-rep"><span>Your reputation: <b style="color:${esc(r.rep.rank.colour)}">${esc(r.rep.rank.name)}</b> (${formatNumber(Math.floor(r.rep.points))})</span>` +
      (n ? `<span class="cx-bar"><i style="width:${Math.round(n.frac * 100)}%"></i></span><small>${formatNumber(n.need)} to ${esc(n.next.name)}</small>` : '<small>The highest rank</small>') + '</div>';
  }
  html += '</div></div>';
  const p = game?.player;
  html += `<div class="cx-go-row ency-go-row"><span class="cx-dist">${p ? `${formatNumber(Math.max(Math.abs(r.go.x - p.x), Math.abs(r.go.y - p.y)))} tiles away` : ''}</span>` +
    `<button type="button" class="wm-go cx-map" data-mapxy="${r.go.x},${r.go.y}" data-label="${esc(r.name)}">World map</button>${goBtn(r.go.x, r.go.y)}</div>`;
  // The map, with you on it when you are inside.
  const src = regionMapSrc(game, r);
  const z = r.zone;
  // Keep the cached terrain, but place people afresh on every visit.
  const marker = (point, cls) => point && r.inside(point.x, point.y)
    ? `<i class="${cls}" aria-hidden="true" style="left:${((point.x - z.x0 + 0.5) / (z.x1 - z.x0 + 1) * 100).toFixed(1)}%;top:${((point.y - z.y0 + 0.5) / (z.y1 - z.y0 + 1) * 100).toFixed(1)}%"></i>` : '';
  const you = marker(p, 'ency-you');
  if (src) {
    // At most about 260px tall, whatever the region's shape.
    const W = z.x1 - z.x0 + 1, H = z.y1 - z.y0 + 1;
    const people = r.givers.map(g => marker(giverPosition(game, g.id), 'ency-giver')).join('');
    html += `<div class="ency-map" style="aspect-ratio:${W}/${H};max-width:min(100%, ${Math.round(260 * W / H)}px)"><img src="${src}" alt="Map of ${esc(r.name)}">${people}${you}</div>` +
      '<div class="ency-legend"><span><i class="lg st"></i>MRT</span><span><i class="lg gv"></i>Quest giver</span><span><i class="lg rz"></i>Resource zone</span>' + (you ? '<span><i class="lg you"></i>You</span>' : '') + '</div>';
  }
  const note = regionFlavour(r.name) || station?.blurb;
  if (note) html += `<div class="cx-sec ency-dyk"><h4>Did you know?</h4><p>${esc(note)}</p></div>`;
  const entrance = station && ENTRANCES[station.id];
  if (entrance) {
    const title = station.preview ? 'Future station · Artist’s concept' : 'Station architecture';
    html += `<figure class="cx-sec ency-entrance"><img src="${esc(stationArtSrc(MRT_STATION_ART[station.id]))}" width="360" height="236" loading="lazy" decoding="async" alt="${esc(station.name)} MRT">` +
      `<figcaption><h4>${title}</h4>${esc(entrance[6])}</figcaption></figure>`;
  }
  if (r.stations.length) html += `<div class="cx-sec"><h4>MRT</h4>${r.stations.map((s) => placeLine(s, playIconHTML('ui-mrt', 22), `<b>${esc(s.name)}</b>`)).join('')}</div>`;
  if (r.givers.length) {
    html += `<div class="cx-sec"><h4>Quest givers</h4>` + r.givers.map(g => {
      const portrait = storyPortrait(g.id, 34) || tabIconSVG('quests', 22);
      const action = giverPosition(game, g.id)
        ? `<button type="button" class="wm-go" data-visit-giver="${esc(g.id)}" aria-label="Visit ${esc(g.name)}">Visit</button>` : '';
      return placeLine(g, portrait, `<b>${esc(g.name)}</b> · ${esc(g.quest)} <small>${g.done ? '✓ Complete' : `(fight level ${formatNumber(g.level)})`}</small>`, action);
    }).join('') + '</div>';
  }
  if (r.shops.length) html += `<div class="cx-sec"><h4>Shops</h4>${r.shops.map((s) => placeLine(s, playIconHTML('ui-hawker-stall', 22), `<b>${esc(s.name)}</b>`)).join('')}</div>`;
  if (r.zones.length) {
    html += `<div class="cx-sec"><h4>Resource zones</h4>${r.zones.map((q) => placeLine(q, skillIconSVG(q.skill, 22), `${esc(q.summary)} <small>(<span class="ency-link" role="button" tabindex="0" data-ency="skill:${esc(q.skill)}">${esc(SKILL_BY_ID[q.skill]?.name || q.skill)} guide</span>)</small>`)).join('')}</div>`;
  }
  if (r.bosses.length) html += `<div class="cx-sec"><h4>Bosses</h4><div class="cp-chips">${r.bosses.map(mon).join('')}</div></div>`;
  if (r.monsters.length) html += `<div class="cx-sec"><h4>Creatures <small>(${formatNumber(r.monsters.length)}, level shown)</small></h4><div class="cp-chips">${r.monsters.map(mon).join('')}</div></div>`;
  return html + '</div>';
}
