// Songbird Keeping's drawn pictures (while the painted ones load, and headless): a cage hook (a tall
// pole with a round bamboo cage hung from it; while one of your birds trains
// there it sits inside in its own colours, bobbing, with a note now and then)
// and the bird corner's board. Sticker style: navy ink #22304A, pastel fills.
// A dozen paths at most, so a row of hooks stays cheap.
import { BIRD_BY_ID } from '../data/songbirds.js';

const INK = '#22304A';
const _birdPictures = new Map();

function birdPicture(id) {
  if (typeof Image === 'undefined') return null;
  let picture = _birdPictures.get(id);
  if (!picture) {
    picture = new Image();
    picture.src = `assets/icons/bird-${id}.webp`;
    _birdPictures.set(id, picture);
  }
  return picture.complete && picture.naturalWidth ? picture : null;
}

function pole(ctx, cx, cy, h) {
  ctx.fillStyle = 'rgba(34,48,74,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 12, 8, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy - h); ctx.lineTo(cx + 9, cy - h); ctx.stroke();
  ctx.strokeStyle = '#b08a5a'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(cx, cy + 11); ctx.lineTo(cx, cy - h + 1); ctx.lineTo(cx + 8, cy - h + 1); ctx.stroke();
}

/** A cage hook at tile centre (cx, cy); `obj.bird` is the kind singing there now (or none: an empty cage). */
export function drawBirdHook(ctx, obj, cx, cy, time = 0) {
  ctx.save();
  pole(ctx, cx, cy, 30);
  const x = cx + 9, y = cy - 18;
  // The cage: a domed bamboo cage on a short hook.
  ctx.strokeStyle = INK; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, cy - 29); ctx.lineTo(x, cy - 26); ctx.stroke();
  ctx.fillStyle = 'rgba(248,240,216,0.55)';
  ctx.beginPath(); ctx.moveTo(x - 7, y + 8); ctx.lineTo(x - 7, y - 2); ctx.quadraticCurveTo(x, y - 10, x + 7, y - 2); ctx.lineTo(x + 7, y + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  drawHookBird(ctx, obj, x, y, time);
  // The cage's bars over the bird, and its base.
  ctx.strokeStyle = '#9a7a4a'; ctx.lineWidth = 0.7;
  ctx.beginPath(); for (const dx of [-4, -1.4, 1.4, 4]) { ctx.moveTo(x + dx, y + 8); ctx.lineTo(x + dx, y - 3 - (4 - Math.abs(dx)) * 0.9); } ctx.stroke();
  ctx.fillStyle = '#c8945a'; ctx.strokeStyle = INK; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.rect(x - 8, y + 7, 16, 2.6); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** The bird training on a cage hook, sitting about 3 px below (x, y), with a
 *  note drifting up now and then while it sings (unless `note` is false);
 *  nothing for an empty cage. sprites.js draws the bird behind a painted
 *  hook's cage, so its bars come in front, and the note after it. */
export function drawHookBird(ctx, obj, x, y, time = 0, note = true) {
  const k = BIRD_BY_ID[obj?.bird];
  if (!k) return;
  const bob = Math.sin(time / 180) * 0.8;
  const picture = birdPicture(k.id);
  if (picture) {
    // Keep the face below the cage's domed roof and the twig on its perch.
    ctx.drawImage(picture, x - 3.5, y + 2 + bob, 7, 7);
  } else {
    ctx.strokeStyle = INK;
    const [body, breast] = k.colours;
    ctx.fillStyle = body; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(x, y + 3 + bob, 3.6, 2.8, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 2.6, y + 0.4 + bob, 1.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = breast;
    ctx.beginPath(); ctx.ellipse(x + 1, y + 4 + bob, 1.8, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0b84a';
    ctx.beginPath(); ctx.moveTo(x + 4.4, y + 0.2 + bob); ctx.lineTo(x + 6, y + 0.8 + bob); ctx.lineTo(x + 4.4, y + 1.2 + bob); ctx.fill();
  }
  if (note) drawHookNote(ctx, obj, x, y, time);
}

/** A note drifting up from the singing bird at (x, y) now and then. */
export function drawHookNote(ctx, obj, x, y, time = 0) {
  if (!BIRD_BY_ID[obj?.bird]) return;
  const ph = (time / 1400 + (obj.x || 0) * 0.37) % 1;
  if (ph < 0.6) {
    ctx.globalAlpha = 1 - ph / 0.6;
    ctx.fillStyle = INK;
    const nx = x + 9 + ph * 6, ny = y - 4 - ph * 14;
    ctx.beginPath(); ctx.ellipse(nx, ny, 1.6, 1.2, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(nx + 1.1, ny - 5, 0.8, 5);
    ctx.globalAlpha = 1;
  }
}

/** The bird corner's board at (cx, cy): a signboard with a little bird on top. */
export function drawBirdCorner(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = 'rgba(34,48,74,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 12, 12, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.fillStyle = '#9a6a44';
  ctx.beginPath(); ctx.rect(cx - 9, cy - 2, 3, 14); ctx.rect(cx + 6, cy - 2, 3, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath(); ctx.rect(cx - 13, cy - 16, 26, 15); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a9ab0';
  ctx.beginPath(); ctx.ellipse(cx - 3, cy - 9, 4.4, 3, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 1.6, cy - 11, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0b84a';
  ctx.beginPath(); ctx.moveTo(cx + 3.6, cy - 11.6); ctx.lineTo(cx + 6, cy - 11); ctx.lineTo(cx + 3.6, cy - 10.2); ctx.fill();
  ctx.restore();
}
