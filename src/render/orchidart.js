// Orchid Breeding's orchid pot: its painted picture for each stage (December
// batch 03, WO-21), and the drawn pot while that loads, and headless (a clay
// pot of charcoal chunks, its orchid growing in stages: leaves, then a flower
// spike, then sprays of flowers in the orchid's own colours, swaying a little).
// Sticker style: navy ink #22304A, pastel fills. A dozen paths a pot at most,
// so a full orchid house stays cheap.
import { ORCHID_BY_ID } from '../data/orchids.js';
import { resourceArt } from './foliage.js';

const INK = '#22304A';
export const ORCHID_POT_BOX = [30, 40, 12];

/** A potted orchid's stage: 0 empty, 1 leaves, 2 a flower spike, 3 in bloom. */
export function orchidStage(obj) {
  if (!obj?.kind) return 0;
  if (!(obj.growLeft > 0)) return 3;
  const k = obj.growTotal ? 1 - obj.growLeft / obj.growTotal : 0;
  return k >= 0.55 ? 2 : 1;
}

// An ellipse as its own sub-path (ellipse() on its own would join it to the last with a line).
function ell(ctx, x, y, rx, ry, rot) {
  ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

function flower(ctx, x, y, r, petal, lip) {
  ctx.fillStyle = petal; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    ell(ctx, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.62, r * 0.42, a);
  }
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = lip;
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.35, r * 0.45, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

// The painted pot in bloom has neutral, pale flowers; each orchid recolours
// them to its own petal and lip once, baked into a bitmap per kind. Only the top
// of the picture holds flowers (above the leaves), and only its pale-neutral
// pixels are petals and its mid, cool-grey ones lips: the green spike, the tan
// tie and the ink are left alone.
const BLOOM_TOP = 0.36;
const _bloom = new Map();
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function bloomArt(img, o) {
  const key = `${img.src}|${o.id}`;
  if (_bloom.has(key)) return _bloom.get(key);
  let c = null;
  if (typeof document !== 'undefined') {
    try {
      const w = img.naturalWidth, h = img.naturalHeight, top = Math.ceil(h * BLOOM_TOP);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, w, top), px = d.data, petal = rgb(o.petal), lip = rgb(o.lip);
      for (let i = 0; i < px.length; i += 4) {
        if (!px[i + 3]) continue;
        const r = px[i], gr = px[i + 1], b = px[i + 2], mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), l = (mx + mn) / 2;
        if (mx - mn > 70 || (gr > b + 8 && gr > r)) continue;   // the spike, its tie
        const [col, k] = l > 170 ? [petal, l / 235] : l > 85 && b >= gr ? [lip, l / 150] : [null, 0];
        if (!col) continue;
        px[i] = Math.min(255, col[0] * k); px[i + 1] = Math.min(255, col[1] * k); px[i + 2] = Math.min(255, col[2] * k);
      }
      g.putImageData(d, 0, 0);
      c = cv;
    } catch { c = null; }
  }
  _bloom.set(key, c);
  return c;
}

// The pot stands left of the picture's middle (the spike arches off to the
// right), so the picture is placed by the pot, not by its own middle.
export const ORCHID_ART_ANCHOR_X = 64.4 / 159;
// The four paintings share a canvas so the bench stays level as the orchid
// grows. Use the painted area when selecting a pot, including when it's empty.
export const ORCHID_PAINT_BOUNDS = [[1, 90, 129, 199], [1, 78, 129, 199], [1, 17, 131, 199], [1, 1, 158, 199]];
/** A painted orchid pot (`img`, its stage's picture, fitted to `box`: [max w,
 *  max h, foot]) at tile centre (cx, cy). */
function drawPaintedPot(ctx, obj, img, box, cx, cy) {
  const [mw, mh, foot] = box, s = Math.min(mw / img.naturalWidth, mh / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  ctx.fillStyle = 'rgba(34,48,74,0.16)';
  ctx.beginPath(); ctx.ellipse(cx, cy + foot - 1, w * 0.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  const o = orchidStage(obj) === 3 ? ORCHID_BY_ID[obj.kind] : null;
  ctx.drawImage(resourceArt((o && bloomArt(img, o)) || img), cx - w * ORCHID_ART_ANCHOR_X, cy + foot - h, w, h);
}

const SCALE = 1.45;   // drawn small and scaled up round its foot: a pot reads at a glance beside the hero
/** An orchid pot with its front at (cx, cy + foot), at `time` ms (the bloom
 *  sways). `art` is its stage's painted picture and box ({ img, box }) once
 *  loaded (sprites.js), else null: the drawn pot. */
export function drawOrchidPot(ctx, obj, cx0, cy0, time = 0, art = null) {
  if (art?.img) return drawPaintedPot(ctx, obj, art.img, art.box, cx0, cy0);
  const foot = ORCHID_POT_BOX[2];
  ctx.save();
  ctx.translate(cx0, cy0 + foot);
  ctx.scale(SCALE, SCALE);
  const cx = 0, cy = -foot;
  ctx.fillStyle = 'rgba(34,48,74,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy + foot, 11, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  const stage = orchidStage(obj), o = ORCHID_BY_ID[obj?.kind];
  // Leaves first, behind the pot's rim: broad straps, more and longer as it grows.
  if (stage) {
    ctx.fillStyle = '#6ab04a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
    const L = stage === 1 ? 7 : 10;
    ctx.beginPath();
    ell(ctx, cx - 5, cy - 1, L, 2.6, -0.45);
    ell(ctx, cx + 5, cy - 1, L, 2.6, 0.45);
    if (stage > 1) ell(ctx, cx, cy - 3, 2.6, L * 0.8, 0);
    ctx.fill(); ctx.stroke();
  }
  // The flower spike, arching, and in bloom its flowers along it.
  if (stage >= 2 && o) {
    const sway = stage === 3 ? Math.sin(time / 900 + (obj.x || 0) * 1.7) * 1.4 : 0;   // (time 0 in low graphics: still)
    const tip = { x: cx + 7 + sway, y: cy - 20 };
    ctx.strokeStyle = '#4a8a3a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx, cy - 2); ctx.quadraticCurveTo(cx - 1, cy - 18, tip.x, tip.y); ctx.stroke();
    if (stage === 3) {
      for (const [t, r] of [[0.45, 3.6], [0.72, 3.9], [1, 3.4]]) {
        // A point on the spike's curve at t.
        const u = 1 - t, x = u * u * cx + 2 * u * t * (cx - 1) + t * t * tip.x, y = u * u * (cy - 2) + 2 * u * t * (cy - 18) + t * t * tip.y;
        flower(ctx, x, y, r, o.petal, o.lip);
      }
    } else {
      ctx.fillStyle = '#b8d88a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(tip.x, tip.y, 1.8, 2.4, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  // The clay pot, its rim, and the charcoal chunks it holds.
  ctx.fillStyle = '#d8845a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx - 8, cy + 1); ctx.lineTo(cx + 8, cy + 1); ctx.lineTo(cx + 6, cy + foot - 1); ctx.lineTo(cx - 6, cy + foot - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8a070';
  ctx.beginPath(); ctx.rect(cx - 9, cy - 1, 18, 3.4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a3f4a';
  for (const [dx, dy] of [[-5, -1.4], [-1.5, -2], [2.5, -1.6], [5.5, -1.2]]) { ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, 1.6, 1, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
