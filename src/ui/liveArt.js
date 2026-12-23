// Painted art for the live battleground (src/arena/liveMap.js). The ground,
// canals, bridges, paving, the hawker centre floor and the shadows under
// cover are baked once into an offscreen canvas; each frame only copies the
// part the camera sees. Buildings, pillars and stalls stand up from the
// ground, so they are drawn every frame, sorted by depth with the fighters.
//
// Everything uses art already in assets/: the painted ground textures the
// world renderer uses (GROUND_TEX in renderer.js) and the world object
// stickers (WORLD_ART in sprites.js). Until a picture has loaded, or where
// there is no Image at all (the headless tests), the plain shapes stand in.
import { PICKUPS } from '../arena/liveCombat.js';
import { getLiveMap } from '../arena/liveMap.js';

const INK = '#14202b', CREAM = '#fffaf0', TAU = Math.PI * 2;
const world = key => `assets/world/${key}.webp`;
const icon = key => `assets/icons/${key}.webp`;

export const LIVE_ART = {
  grass: world('ground-grass'), darkgrass: world('ground-darkgrass'), path: world('ground-path'),
  paving: world('ground-stone-kampong'), tiles: world('ground-stone-2'), water: world('ground-water'),
  wood: world('ground-wood'),
  hdb: world('obj-hdb_block'), station: world('obj-mrt_station'), stall: world('obj-hawker_stall_drinks'),
  shop0: world('obj-shophouse_row_mint'), shop1: world('obj-shophouse_row_peach'),
  shop2: world('obj-shophouse_row_butter'), shop3: world('obj-shophouse_row_lilac'),
  tree0: world('tree-rain_tree'), tree1: world('tree-angsana'), tree2: world('tree-tembusu'),
  bush0: world('obj-bush'), bush1: world('obj-bush-1'), bush2: world('obj-bush-2'),
  tuft: world('detail-tuft'), tuftDark: world('detail-tuft_dark'), flower0: world('detail-flower_pink'),
  flower1: world('detail-flower_yellow'), flower2: world('detail-flower_white'), pebble: world('detail-pebble'),
  parasol: world('obj-kopitiam_parasol'),
  // Pickups wear the matching item's sticker.
  food: icon('item-chicken_rice'), shield: icon('item-aworthy_folding_umbrella'), sp: icon('item-teh_tarik'),
};

// Ring colours for the pickups, also used on the minimap.
export const PICKUP_TINT = { food: '#ffcf73', shield: '#94e8ff', sp: '#c9a6ff' };

// Plain colours for cover while its sticker loads (and on the minimap).
export const SOLID_LOOK = {
  hdb: ['#f1d9b5', '#c99f74', 46], shophouse: ['#ffc4a8', '#d98c74', 30], station: ['#cfe4ef', '#87a9bc', 36],
  pillar: ['#dcd6cf', '#a59c92', 40], stall: ['#ffe28c', '#d5a648', 10],
};

// A small seeded generator, so the scattered grass details never move.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bridges are the gaps between the water segments of one canal.
export function canalBridges(map) {
  const columns = new Map();
  for (const r of map.water) {
    const key = r.x + ':' + r.w;
    if (!columns.has(key)) columns.set(key, []);
    columns.get(key).push(r);
  }
  const bridges = [];
  for (const list of columns.values()) {
    list.sort((a, b) => a.y - b.y);
    for (let i = 1; i < list.length; i++) {
      const top = list[i - 1].y + list[i - 1].h, bottom = list[i].y;
      if (bottom > top) bridges.push({ x: list[i].x, w: list[i].w, y: top, h: bottom - top });
    }
  }
  return bridges;
}

// The viaduct pillar lines: one shaded band under each row of pillars.
export function viaducts(map) {
  const rows = new Map();
  for (const r of map.solids) {
    if (r.kind !== 'pillar' || !/viaduct/i.test(r.name || '')) continue;
    const row = rows.get(r.y) || { x0: Infinity, x1: -Infinity, y: r.y, h: r.h };
    row.x0 = Math.min(row.x0, r.x);
    row.x1 = Math.max(row.x1, r.x + r.w);
    rows.set(r.y, row);
  }
  return [...rows.values()];
}

// Where each piece of cover's sticker goes, in field units: the picture's
// key, the footprint's front edge (its depth for sorting) and the copies
// that make up a long row. Pure, so the tests can check it without art.
export function coverLayout(map, sx, sy) {
  return map.solids.map((r, i) => {
    const front = r.y + r.h, wide = r.w * sx, deep = r.h * sy;
    const piece = { rect: r, front, kind: r.kind, sprites: [] };
    if (r.kind === 'hdb') {
      // A slab seen end-on reads as two blocks, one behind the other.
      const rows = deep > wide * 1.2 ? 2 : 1;
      for (let k = 0; k < rows; k++) {
        piece.sprites.push({ key: 'hdb', cx: r.x + r.w / 2, base: r.y + r.h * (k + 1) / rows, width: wide * 1.06 });
      }
    } else if (r.kind === 'shophouse') {
      const count = Math.max(1, Math.round(wide / 108));
      for (let k = 0; k < count; k++) {
        piece.sprites.push({ key: 'shop' + ((i + k) % 4), cx: r.x + r.w * (k + .5) / count, base: front, width: wide / count * 1.06 });
      }
    } else if (r.kind === 'station') {
      piece.sprites.push({ key: 'station', cx: r.x + r.w / 2, base: front, width: wide * 1.5 });
    } else if (r.kind === 'stall') {
      piece.sprites.push({ key: 'stall', cx: r.x + r.w / 2, base: front, width: wide * 1.1 });
    }
    return piece;
  });
}

// Draw a pattern of a ground texture, 128px tiles shown `size` units wide.
function textured(ctx, img, size, fallback) {
  if (img?.complete && img.naturalWidth && typeof ctx.createPattern === 'function') {
    const pattern = ctx.createPattern(img, 'repeat');
    if (pattern) {
      try { pattern.setTransform?.(new DOMMatrix().scale(size / img.naturalWidth)); } catch { /* An older browser keeps the full-size tile. */ }
      return pattern;
    }
  }
  return fallback;
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

// A viaduct pier or a hawker centre column, drawn once and then copied: an
// ink edge, the white sticker border the rest of the art has, and a little
// shading. A viaduct pier is a concrete post under a wide T-shaped cap; a
// hawker column is painted red with a gold band, on a plinth.
export function pillarShape(w, hawker) {
  const h = hawker ? 74 : 92;
  const post = w * (hawker ? .62 : .58);
  const cap = hawker ? w * .9 : w * 1.45;
  return { w, h, post, cap, width: Math.max(cap, w) + 10, height: h + 10 };
}

function pillarSticker(doc, w, hawker) {
  const shape = pillarShape(w, hawker), { h, post, cap } = shape;
  const c = doc.createElement('canvas');
  const scale = 2;
  c.width = Math.ceil(shape.width * scale);
  c.height = Math.ceil(shape.height * scale);
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(scale, scale);
  g.translate(shape.width / 2, 5);
  g.lineJoin = 'round';
  const capH = hawker ? 10 : 17, baseH = hawker ? 9 : 6;
  const outline = grow => {
    g.beginPath();
    if (g.roundRect) {
      g.roundRect(-cap / 2 - grow, -grow, cap + grow * 2, capH + grow * 2, 4 + grow);
      g.roundRect(-post / 2 - grow, capH - 2, post + grow * 2, h - capH - baseH + 4, 3 + grow);
      g.roundRect(-post / 2 - 4 - grow, h - baseH - grow, post + 8 + grow * 2, baseH + grow * 2, 3 + grow);
    } else {
      g.rect(-cap / 2 - grow, -grow, cap + grow * 2, capH + grow * 2);
      g.rect(-post / 2 - grow, capH - 2, post + grow * 2, h - capH - baseH + 4);
      g.rect(-post / 2 - 4 - grow, h - baseH - grow, post + 8 + grow * 2, baseH + grow * 2);
    }
  };
  // The sticker's white border, then the ink, then the paint.
  outline(4); g.fillStyle = '#ffffff'; g.fill();
  outline(1.5); g.fillStyle = INK; g.fill();
  const body = g.createLinearGradient(-post / 2, 0, post / 2, 0);
  body.addColorStop(0, hawker ? '#e2604f' : '#eeeae3');
  body.addColorStop(.5, hawker ? '#c8463a' : '#d6cfc5');
  body.addColorStop(1, hawker ? '#8e2f2a' : '#a99f92');
  g.fillStyle = body;
  g.fillRect(-post / 2, capH, post, h - capH - baseH);
  g.fillStyle = hawker ? '#fff1cf' : '#f4f0ea';
  g.fillRect(-cap / 2, 0, cap, capH);
  g.fillRect(-post / 2 - 4, h - baseH, post + 8, baseH);
  g.fillStyle = '#14202b33';
  g.fillRect(-cap / 2, capH - 4, cap, 4);
  g.fillRect(-post / 2, capH, post, 4);
  if (hawker) {
    g.fillStyle = '#ffdb75';
    g.fillRect(-post / 2, h * .3, post, 6);
  } else {
    // The estate's mint line round each pier.
    g.fillStyle = '#8fdcac';
    g.fillRect(-post / 2, h * .66, post, 5);
  }
  g.fillStyle = '#ffffff66';
  g.fillRect(-post / 2 + post * .16, capH + 4, Math.max(2, post * .12), h - capH - baseH - 8);
  return c;
}

/**
 * The painted battleground. Returns null for maps without cover (the court
 * keeps its own backdrop) or where there is no document to draw with.
 * sx, sy: the stage's projection scale; feet: where a field point's ground is
 * drawn below its projected point; detail: false in low graphics.
 */
export function createLiveArt(mapId, { sx, sy, feet, detail = true, calm = false } = {}) {
  const map = getLiveMap(mapId);
  if (!map.solids.length || typeof document === 'undefined' || typeof Image === 'undefined') return null;
  const doc = document;
  const images = {};
  const ok = img => img?.complete && img.naturalWidth > 0;
  // Cover and pickups draw straight from their images. Their arrival should
  // never repaint the entire estate and all of its blurred shadows.
  const groundKeys = new Set(['grass', 'darkgrass', 'path', 'paving', 'tiles', 'water', 'wood',
    'tree0', 'tree1', 'tree2', 'bush0', 'bush1', 'bush2']);
  if (detail) for (const key of ['tuft', 'tuftDark', 'flower0', 'flower1', 'flower2', 'pebble']) groundKeys.add(key);
  let pending = groundKeys.size, groundRevision = 0;
  for (const [key, src] of Object.entries(LIVE_ART)) {
    const img = new Image();
    img.decoding = 'async';
    if (groundKeys.has(key)) img.onload = img.onerror = () => {
      pending--;
      if (ok(img)) groundRevision++;
    };
    img.src = src;
    images[key] = img;
  }
  const layout = coverLayout(map, sx, sy);
  const bridges = canalBridges(map), rows = viaducts(map);
  const pillars = new Map();
  // Margins of the baked picture beyond the field, in screen units. The
  // camera can show up to 40 beside the field and 124 above it.
  const PAD = { l: 70, r: 70, t: 140, b: 60 };
  const fieldW = map.width * sx, fieldH = map.height * sy;
  let bake = null, bakedWith = -1, bakeScale = 1, lastBake = 0;

  const loaded = () => Object.values(images).filter(ok).length;
  const P = (x, y) => [PAD.l + x * sx, PAD.t + y * sy];

  function paintGround(g) {
    const W = fieldW + PAD.l + PAD.r, H = fieldH + PAD.t + PAD.b;
    // Beyond the estate: deep green with a darker lawn.
    g.fillStyle = '#2f5d4f';
    g.fillRect(0, 0, W, H);
    g.fillStyle = textured(g, images.darkgrass, 70, '#3f7259');
    g.globalAlpha = .55;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    const [fx, fy] = P(0, 0);
    // The lawn, with a kerb around it.
    g.fillStyle = textured(g, images.grass, 64, '#9fc77b');
    g.fillRect(fx, fy, fieldW, fieldH);
    const rect = r => { const [x, y] = P(r.x, r.y); return [x, y, r.w * sx, r.h * sy]; };
    // The hawker avenue runs east to west through the middle bridges.
    const avenue = { x: 0, y: map.objective.y - 46, w: map.width, h: 92 };
    g.fillStyle = textured(g, images.path, 56, '#e9c98f');
    g.fillRect(...rect(avenue));
    // Each bridge has an approach path on both banks.
    for (const b of bridges) g.fillRect(...rect({ x: b.x - 170, y: b.y + 6, w: b.w + 340, h: b.h - 12 }));
    // Paving: void deck plazas, the five-foot ways and the station forecourt.
    g.fillStyle = textured(g, images.paving, 52, '#e8cdb0');
    for (const r of map.solids) {
      if (r.kind === 'stall' || (r.kind === 'pillar' && !/viaduct/i.test(r.name || ''))) continue;
      const pad = r.kind === 'pillar' ? 16 : r.kind === 'shophouse' ? 30 : 34;
      const [x, y, w, h] = rect({ x: r.x - pad, y: r.y - pad * .6, w: r.w + pad * 2, h: r.h + pad * 1.6 });
      rounded(g, x, y, w, h, 10);
      g.fill();
    }
    // The hawker centre floor and its painted edge.
    const zone = map.objective;
    const [zx, zy] = P(zone.x, zone.y);
    g.save();
    g.beginPath();
    g.ellipse(zx, zy, zone.r * sx, zone.r * sy, 0, 0, TAU);
    g.fillStyle = textured(g, images.tiles, 44, '#f1d1b9');
    g.fill();
    g.lineWidth = 9; g.strokeStyle = '#1f4a4f'; g.stroke();
    g.setLineDash([16, 12]);
    g.lineWidth = 4; g.strokeStyle = '#ffdb75'; g.stroke();
    g.setLineDash([]);
    g.restore();
    // Shade beneath the viaducts.
    for (const row of rows) {
      const [x, y] = P(row.x0 - 30, row.y - 8);
      const shade = g.createLinearGradient(0, y, 0, y + (row.h + 16) * sy);
      shade.addColorStop(0, '#14202b00'); shade.addColorStop(.5, '#14202b30'); shade.addColorStop(1, '#14202b00');
      g.fillStyle = shade;
      g.fillRect(x, y, (row.x1 - row.x0 + 60) * sx, (row.h + 16) * sy);
    }
    // Canals: a stone bank, the painted water, then a wooden bridge.
    const waterTile = textured(g, images.water, 48, '#5aa6c9');
    for (const r of map.water) {
      const [x, y, w, h] = rect(r);
      g.fillStyle = '#c9c3b8';
      g.fillRect(x - 7, y, w + 14, h);
      g.fillStyle = INK;
      g.fillRect(x - 7, y, 2, h); g.fillRect(x + w + 5, y, 2, h);
      g.fillStyle = waterTile;
      g.fillRect(x, y, w, h);
      const deep = g.createLinearGradient(x, 0, x + w, 0);
      deep.addColorStop(0, '#0d3b5266'); deep.addColorStop(.25, '#0d3b5200');
      deep.addColorStop(.75, '#0d3b5200'); deep.addColorStop(1, '#0d3b5244');
      g.fillStyle = deep;
      g.fillRect(x, y, w, h);
    }
    const woodTile = textured(g, images.wood, 40, '#c89b62');
    for (const b of bridges) {
      const [x, y, w, h] = rect({ x: b.x - 12, y: b.y, w: b.w + 24, h: b.h });
      g.fillStyle = '#14202b40';
      g.fillRect(x + 4, y + h, w, 6);
      g.fillStyle = woodTile;
      g.fillRect(x, y, w, h);
      g.strokeStyle = INK; g.lineWidth = 2;
      g.strokeRect(x, y, w, h);
      // Railings with posts along both edges.
      for (const ry of [y + 3, y + h - 3]) {
        g.beginPath(); g.moveTo(x, ry); g.lineTo(x + w, ry);
        g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = '#fff1cf'; g.stroke();
        for (let px = x + 6; px < x + w; px += 18) {
          g.beginPath(); g.arc(px, ry, 2.6, 0, TAU);
          g.fillStyle = '#9a6a3a'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
        }
      }
    }
    // Shadows cast by cover, falling to the south-east of each footprint.
    g.save();
    if (detail && 'filter' in g) g.filter = 'blur(5px)';
    g.fillStyle = '#14202b38';
    for (const r of map.solids) {
      const [x, y, w, h] = rect(r);
      const fall = r.kind === 'stall' ? 6 : r.kind === 'pillar' ? 9 : 16;
      g.beginPath();
      g.moveTo(x, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w + fall * 1.6, y + h + fall * .45);
      g.lineTo(x + w + fall * 1.6, y + fall); g.lineTo(x + w, y);
      g.closePath(); g.fill();
      g.fillRect(x - 2, y - 2, w + 4, h + 4);
    }
    g.restore();
    // Grass details, kept off roads, water, plazas and the hawker centre.
    if (detail) {
      const random = seeded(map.width * 31 + map.height);
      const keys = ['tuft', 'tuft', 'tuftDark', 'flower0', 'flower1', 'flower2', 'pebble'];
      const clear = (x, y) => Math.hypot(x - zone.x, y - zone.y) > zone.r + 60 && Math.abs(y - map.objective.y) > 80
        && !map.solids.some(r => x > r.x - 60 && x < r.x + r.w + 60 && y > r.y - 50 && y < r.y + r.h + 60)
        && !map.water.some(r => x > r.x - 40 && x < r.x + r.w + 40)
        && !bridges.some(b => y > b.y - 20 && y < b.y + b.h + 20 && Math.abs(x - b.x) < 260);
      for (let n = 0; n < 220; n++) {
        const x = 30 + random() * (map.width - 60), y = 30 + random() * (map.height - 60);
        const img = images[keys[Math.floor(random() * keys.length)]];
        if (!ok(img) || !clear(x, y)) continue;
        const size = 13 + random() * 9;
        const [px, py] = P(x, y);
        g.drawImage(img, px - size / 2, py - size, size, size * img.naturalHeight / img.naturalWidth);
      }
    }
    // The estate's edge: a kerb, then trees and bushes outside it.
    g.lineWidth = 6; g.strokeStyle = INK;
    g.strokeRect(fx - 3, fy - 3, fieldW + 6, fieldH + 6);
    g.lineWidth = 3; g.strokeStyle = '#f3ead8';
    g.strokeRect(fx - 3, fy - 3, fieldW + 6, fieldH + 6);
    const trees = ['tree0', 'tree1', 'tree2'].map(k => images[k]).filter(ok);
    const bushes = ['bush0', 'bush1', 'bush2'].map(k => images[k]).filter(ok);
    const place = (img, cx, base, width) => {
      const h = width * img.naturalHeight / img.naturalWidth;
      g.drawImage(img, cx - width / 2, base - h, width, h);
    };
    if (trees.length) {
      for (let x = -10, i = 0; x < fieldW + 40; x += 64, i++) place(trees[i % trees.length], fx + x, fy - 8, 76 + (i % 3) * 8);
    }
    if (bushes.length) {
      for (let y = 10, i = 0; y < fieldH + 30; y += 46, i++) {
        place(bushes[i % bushes.length], fx - 34, fy + y, 52);
        place(bushes[(i + 1) % bushes.length], fx + fieldW + 34, fy + y, 52);
      }
      for (let x = 10, i = 0; x < fieldW; x += 56, i++) place(bushes[i % bushes.length], fx + x, fy + fieldH + 52, 50);
    }
  }

  function rebake(resolution) {
    const scale = detail ? Math.min(resolution, 1.1) : Math.min(resolution, .7);
    // Images arrive one by one: repaint at most twice a second until all are in.
    if (bake && scale === bakeScale && (groundRevision === bakedWith || (pending && Date.now() - lastBake < 500))) return;
    const W = fieldW + PAD.l + PAD.r, H = fieldH + PAD.t + PAD.b;
    bake ??= doc.createElement('canvas');
    // Keep the backing store while the textures stream in. The first fill
    // covers the full scene, so only a real size change needs a resize.
    const w = Math.ceil(W * scale), h = Math.ceil(H * scale);
    if (bake.width !== w) bake.width = w;
    if (bake.height !== h) bake.height = h;
    const g = bake.getContext('2d');
    if (!g) return;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    paintGround(g);
    bakeScale = scale;
    bakedWith = groundRevision;
    lastBake = Date.now();
  }

  // The ground under the camera. ox, oy: the screen point of field (0, 0).
  function ground(ctx, ox, oy, viewW, viewH, resolution) {
    rebake(resolution);
    const left = ox - PAD.l, top = oy + feet - PAD.t;
    // The baked lawn is opaque. Only clear the viewport when its edge
    // could show around the lawn, including a pixel for sampling.
    if (!bake?.width || left > -1 || top > -1 || left + fieldW + PAD.l + PAD.r < viewW + 1
        || top + fieldH + PAD.t + PAD.b < viewH + 1) {
      ctx.fillStyle = '#2f5d4f';
      ctx.fillRect(0, 0, viewW, viewH);
    }
    if (!bake?.width) return;
    // Copy only the visible part, at whole bake pixels.
    const sx0 = Math.max(0, -left), sy0 = Math.max(0, -top);
    const sw = Math.min(bake.width / bakeScale - sx0, viewW - Math.max(0, left));
    const sh = Math.min(bake.height / bakeScale - sy0, viewH - Math.max(0, top));
    if (sw <= 0 || sh <= 0) return;
    ctx.drawImage(bake, sx0 * bakeScale, sy0 * bakeScale, sw * bakeScale, sh * bakeScale,
      Math.max(0, left), Math.max(0, top), sw, sh);
  }

  // Light glinting on the canals, drifting with the flow.
  function water(ctx, X, Y, now, viewW, viewH) {
    if (!detail || calm) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (const r of map.water) {
      const x = X(r.x), y = Y(r.y) + feet, w = r.w * sx, h = r.h * sy;
      if (x > viewW || x + w < 0 || y > viewH || y + h < 0) continue;
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.save(); ctx.clip();
      for (let k = 0; k < h / 26; k++) {
        const t = ((now / 2600) + k * .37) % 1;
        const gy = y + ((k * 26 + now / 40) % h);
        const gx = x + w * (.2 + .6 * ((k * .618) % 1));
        ctx.globalAlpha = .55 * Math.sin(t * Math.PI);
        ctx.beginPath(); ctx.moveTo(gx - 8, gy); ctx.lineTo(gx + 8, gy);
        ctx.strokeStyle = '#eafcff'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function pillarArt(r) {
    const hawker = !/viaduct/i.test(r.name || '');
    const w = r.w * sx, key = hawker ? -w : w;
    if (!pillars.has(key)) pillars.set(key, { img: pillarSticker(doc, w, hawker), ...pillarShape(w, hawker) });
    return pillars.get(key);
  }

  // Each piece of cover as a drawable for the stage's depth sort. `fade`
  // says when a fighter is hidden behind it, so it can turn see-through.
  function cover(ctx, piece, X, Y, fade) {
    const r = piece.rect;
    const x = X(r.x), y = Y(r.y) + feet, w = r.w * sx, h = r.h * sy;
    ctx.save();
    if (fade) ctx.globalAlpha = .42;
    if (r.kind === 'pillar') {
      const { img, width, height } = pillarArt(r);
      if (img) ctx.drawImage(img, x + w / 2 - width / 2, y + h - height + 8, width, height);
      ctx.restore();
      return;
    }
    let drawn = 0;
    for (const s of piece.sprites) {
      const img = images[s.key];
      if (!ok(img)) continue;
      const pw = s.width, ph = pw * img.naturalHeight / img.naturalWidth;
      ctx.drawImage(img, X(s.cx) - pw / 2, Y(s.base) + feet - ph + 6, pw, ph);
      drawn++;
    }
    if (!drawn) {
      const [top, side, lift] = SOLID_LOOK[r.kind] || SOLID_LOOK.hdb;
      ctx.fillStyle = side;
      ctx.fillRect(x, y + h - lift, w, lift);
      ctx.fillStyle = top;
      ctx.fillRect(x, y - lift, w, h);
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.strokeRect(x, y - lift, w, h + lift);
    }
    ctx.restore();
  }

  // How far a piece of cover rises above its footprint's front edge, so the
  // stage can tell when it hides a fighter.
  function height(piece) {
    if (piece.kind === 'pillar') return pillarArt(piece.rect).h;
    const s = piece.sprites[0], img = s && images[s.key];
    if (!s) return 40;
    return s.width * (ok(img) ? img.naturalHeight / img.naturalWidth : .9);
  }

  // A pickup: the item's sticker bobbing on a coloured disc, or a faded
  // disc with a clock filling up until it comes back.
  function pickup(ctx, p, x, y, now) {
    const ready = p.readyAt <= now, img = images[p.kind], tint = PICKUP_TINT[p.kind] || CREAM;
    const bob = ready && !calm ? Math.sin(now / 320 + p.id) * 3 : 0;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(x, y + 3, 20, 7, 0, 0, TAU);
    ctx.fillStyle = '#14202b40'; ctx.fill();
    ctx.globalAlpha = ready ? 1 : .55;
    ctx.beginPath(); ctx.ellipse(x, y - 12 + bob, 19, 19, 0, 0, TAU);
    ctx.fillStyle = ready ? CREAM : '#e6dccb'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = tint; ctx.stroke();
    if (ready) {
      if (ok(img)) ctx.drawImage(img, x - 15, y - 27 + bob, 30, 30);
      else {
        ctx.font = '900 12px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = INK; ctx.fillText(p.kind === 'sp' ? 'SP' : p.kind[0].toUpperCase(), x, y - 12);
      }
    } else {
      const respawn = PICKUPS[p.kind]?.respawn || 30000;
      const k = Math.max(0, Math.min(1, 1 - (p.readyAt - now) / respawn));
      ctx.beginPath(); ctx.moveTo(x, y - 12);
      ctx.arc(x, y - 12, 14, -Math.PI / 2, -Math.PI / 2 + TAU * k);
      ctx.closePath(); ctx.fillStyle = tint; ctx.fill();
      if (ok(img)) { ctx.globalAlpha = .35; ctx.drawImage(img, x - 12, y - 24, 24, 24); }
    }
    ctx.restore();
  }

  return {
    map, layout, ground, water, cover, height, pickup, loaded,
    destroy() {
      for (const key of groundKeys) images[key].onload = images[key].onerror = null;
      if (bake) bake.width = bake.height = 0;
      bake = null;
      pillars.clear();
    },
  };
}
