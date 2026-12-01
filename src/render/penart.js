// Kampong Keeping's drawn pen (while its painted picture loads, and
// headless): a little wooden fence round a patch of straw, a trough at the
// front, and the animal inside (its painted creature art where it has one:
// sprites.js passes `animal`, a draw call; the duck and the sheep, never
// fought so not bestiary creatures, wear their own pictures from
// assets/creatures/farm/, drawn here, or the shapes below while those load).
// How it is doing: hungry (an empty trough), content (feed in the trough, a
// heart now and then) or ready (what it has for you, shining by the trough).
// Sticker style: navy ink #22304A, pastel fills. A few paths a frame.
const INK = '#22304A';
const PEN_SCALE = 1.3;

function duck(ctx, x, y, t) {
  const bob = Math.sin(t / 300) * 0.8;
  ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INK; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(x, y + bob, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 4.5, y - 4 + bob, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5a030';
  ctx.beginPath(); ctx.moveTo(x + 7, y - 4.6 + bob); ctx.lineTo(x + 10, y - 3.6 + bob); ctx.lineTo(x + 7, y - 2.8 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 5.2, y - 4.6 + bob, 0.6, 0, Math.PI * 2); ctx.fill();
}
function sheep(ctx, x, y, t) {
  const bob = Math.sin(t / 500) * 0.5;
  ctx.fillStyle = '#5a4a40'; ctx.strokeStyle = INK; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.rect(x - 4.5, y + 2, 1.8, 4); ctx.rect(x + 2.7, y + 2, 1.8, 4); ctx.fill();
  ctx.fillStyle = '#f8f4ec';
  for (const [dx, dy] of [[-4, -1], [0, -3], [4, -1], [-2, 1.5], [2, 1.5]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy + bob, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#5a4a40';
  ctx.beginPath(); ctx.ellipse(x + 7, y - 2 + bob, 2.6, 2.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

// The duck's and the sheep's painted pictures (December batch 01, CR-4), 256 px
// like the species art, so drawn at the size the pen gives a creature (sprites.js).
export const FARM_ART = new Set(['kampong_duck', 'sheep']);
const FARM_PICTURE = { ducks: 'kampong_duck', sheep: 'sheep' };
export const farmArtSrc = (id) => (FARM_ART.has(id) ? `assets/creatures/farm/${id}.webp` : null);
const _farmImg = {};
function farmImage(id) {
  if (_farmImg[id]) return _farmImg[id];
  if (typeof Image === 'undefined') return null;   // headless: the drawn animal
  const img = new Image();
  img.src = farmArtSrc(id);
  return (_farmImg[id] = img);
}
const FARM_SIZE = 34 * 0.6;   // creatureArtScale's 34 px at the pen's 0.6
function farmPicture(ctx, img, x, y, t) {
  const bob = Math.sin(t / 400) * 0.4;
  ctx.drawImage(img, x - FARM_SIZE / 2, y + 13.5 * 0.6 - FARM_SIZE + bob, FARM_SIZE, FARM_SIZE);
}

/** The pen's animal, standing about 8 px below (x, y): `animal(ctx, x, y)` for a
 *  painted creature, else the duck's or sheep's picture, else their shapes.
 *  sprites.js calls it on its own over a painted pen, whose middle is left empty. */
export function drawPenAnimal(ctx, x, y, time = 0, farm = null, animal = null) {
  const pic = animal ? null : farmImage(FARM_PICTURE[farm?.id] || 'kampong_duck');
  if (animal) animal(ctx, x, y);
  else if (pic?.complete && pic.naturalWidth) farmPicture(ctx, pic, x, y, time);
  else if (farm?.id === 'sheep') sheep(ctx, x, y - 1, time);
  else duck(ctx, x, y + 1, time);
}

/** A little heart drifting up from (cx, y) now and then: a content pen. */
export function drawPenHeart(ctx, cx, y, time = 0) {
  if (!(Math.sin(time / 700) > 0.6)) return;
  const hy = y - (time / 60) % 6;
  ctx.fillStyle = '#f07a9a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(cx, hy + 3);
  ctx.bezierCurveTo(cx - 4, hy, cx - 2.5, hy - 3, cx, hy - 1); ctx.bezierCurveTo(cx + 2.5, hy - 3, cx + 4, hy, cx, hy + 3);
  ctx.fill(); ctx.stroke();
}

/** A pen at tile centre (cx, cy). `state` is 'hungry', 'content' or 'ready'
 *  (kampongkeeping.js); `farm` its animal's row; `animal(ctx, x, y)` draws a
 *  painted creature, or null for the drawn ones here. */
export function drawPen(ctx, obj, cx, cy, time = 0, state = 'hungry', farm = null, animal = null) {
  const col = farm?.color || '#e8c890';
  ctx.save();
  // A little bigger than a tile, from its foot, so the animal reads on a phone.
  ctx.translate(cx, cy + 10); ctx.scale(PEN_SCALE, PEN_SCALE); ctx.translate(-cx, -(cy + 10));
  ctx.lineJoin = 'round';
  // Straw on the ground, and its shadow.
  ctx.fillStyle = 'rgba(34,48,74,0.14)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 11, 15, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = farm?.id === 'koi' || farm?.id === 'ducks' ? '#8ac8e0' : '#e8d49a';
  ctx.strokeStyle = INK; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(cx, cy + 4, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // The animal (behind the front fence).
  drawPenAnimal(ctx, cx - 2, cy + 2, time, farm, animal);
  // The fence: posts and two rails across the front.
  ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.fillStyle = '#b8865a';
  for (const x of [-14, -5, 5, 14]) { ctx.beginPath(); ctx.rect(cx + x - 1.3, cy + 2, 2.6, 9); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#d8a874';
  for (const y of [4.5, 8]) { ctx.beginPath(); ctx.rect(cx - 15, cy + y, 30, 1.8); ctx.fill(); ctx.stroke(); }
  // The trough, in the farm's colour, at the front right.
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.rect(cx + 6, cy + 9, 9, 3.4); ctx.fill(); ctx.stroke();
  if (state !== 'hungry') {
    ctx.fillStyle = '#e0b84a';
    ctx.beginPath(); ctx.ellipse(cx + 10.5, cy + 9.2, 3.6, 1.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (state === 'content') drawPenHeart(ctx, cx, cy - 10, time);
  if (state === 'ready') {
    // What they have for you, by the trough, with a soft shine.
    ctx.fillStyle = 'rgba(255,226,120,0.35)';
    ctx.beginPath(); ctx.arc(cx - 9, cy + 9, 6 + Math.sin(time / 300), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = farm?.id === 'koi' ? '#f08a4a' : farm?.produce?.includes('milk') ? '#fbfbf6' : col;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx - 9, cy + 9, 3, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
