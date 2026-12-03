import { itemIconImage, METAL_PAL } from './icons.js';
import { drawGearFinish } from './gearFinish.js';

// Keep each sticker attached to the rig in game units. Foot and hand art is
// painted as pairs, so the limb follows one piece instead of dragging both.
const LIMB = [0, 0, .55, 1];
const BRACELET = [.02, .16, .66, .61];
const HOOD_OPENING = [-2, 3, 5.8, 6.8];
const INK = '#22304a';
const HOOD_CLOTH = {
  bronze: '#895638', iron: '#5d565e', steel: '#b8a6b1', mithril: '#3d4c9e', adamant: '#405044', rune: '#344458',
  dragon: '#8c3233', obsidian: '#473947', orichalcum: '#b58061', jade: '#466d5a', starmetal: '#3c4780', celestial: '#84628c',
  eternal: '#64457f', aworthy: '#354466', coif: '#637080', dragonhide: '#245a33', starhide: '#343452', eternalhide: '#ac7b40',
};

function readyItem(id) {
  const image = id && itemIconImage(id);
  return image?.complete && image.naturalWidth ? image : null;
}

function headOutline(ctx) {
  ctx.beginPath();
  ctx.moveTo(-9.5, -16);
  ctx.lineTo(-9.5, -25.5);
  ctx.arc(0, -25.5, 9.5, Math.PI, 0);
  ctx.lineTo(9.5, -16);
  ctx.quadraticCurveTo(9.5, -10, 4, -10);
  ctx.quadraticCurveTo(0, -9.2, -4, -10);
  ctx.quadraticCurveTo(-9.5, -10, -9.5, -16);
  ctx.closePath();
}

function mascotHead(ctx, x, y, rear, expression) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = ctx.lineJoin = 'round';
  headOutline(ctx);
  ctx.fillStyle = '#fbf5e6'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.ellipse(-9.3, -21, 3.7, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e9c9a0'; ctx.fill(); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  headOutline(ctx); ctx.stroke();
  if (!rear) {
    ctx.beginPath(); ctx.moveTo(-.5, -27); ctx.lineTo(2.5, -27);
    ctx.moveTo(1, -28.5); ctx.lineTo(1, -25.5); ctx.stroke();
    for (const eye of [-1.8, 3.8]) {
      ctx.beginPath();
      if (expression === 'blink') { ctx.moveTo(eye - 1.15, -22.6); ctx.lineTo(eye + 1.15, -22.6); }
      else if (expression === 'hurt') { ctx.moveTo(eye - 1.15, -23.3); ctx.lineTo(eye + 1.15, -22.4); }
      else ctx.arc(eye, -22.2, 1.25, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
    ctx.fillStyle = '#ec73917d';
    for (const cheek of [-3.6, 5.6]) {
      ctx.beginPath(); ctx.ellipse(cheek, -20, 1.5, 1.05, 0, 0, Math.PI * 2); ctx.fill();
    }
    const smile = expression === 'victory' ? 2.65 : 1.95;
    ctx.beginPath(); ctx.fillStyle = INK;
    if (expression === 'hurt') ctx.ellipse(1, -19.5, 1.5, 1.05, 0, 0, Math.PI * 2);
    else ctx.arc(1, -20.6, smile, 0, Math.PI);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1, -19.15, .87, .43, 0, 0, Math.PI * 2); ctx.fillStyle = '#ef476f'; ctx.fill();
  }
  ctx.restore();
}

function rearShell(ctx, id, hood) {
  const tier = id.split('_', 1)[0], pearl = tier === 'aworthy';
  const [colour, light] = pearl ? ['#b6b0a8', '#e7d9b7'] : METAL_PAL[tier] || ['#545d72', '#bcc5d2'];
  ctx.save();
  if (hood) {
    // The icon is painted from the front. Close its opening with the cloth
    // of the matching tier, keeping the original hood, collar and trim.
    if (pearl) { ctx.translate(-2.8, .7); ctx.scale(.80, .93); }
    ctx.beginPath(); ctx.moveTo(-9.5, -3.8);
    ctx.quadraticCurveTo(-5.8, -10.1, .5, -9.7);
    ctx.quadraticCurveTo(6.5, -8.7, 8.5, -3.2);
    ctx.quadraticCurveTo(9.4, 2.9, 4.1, 8.5);
    ctx.quadraticCurveTo(-3.8, 11, -8, 5.9);
    ctx.quadraticCurveTo(-10.5, 2, -9.5, -3.8); ctx.closePath();
    const scales = id === 'aworthy_hide_coif';
    ctx.fillStyle = scales ? '#35656a' : HOOD_CLOTH[tier] || '#605972'; ctx.fill();
    ctx.strokeStyle = '#19243b70'; ctx.lineWidth = .75; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#161f4560'; ctx.beginPath();
    ctx.moveTo(2.7, -10); ctx.quadraticCurveTo(1.3, 1.3, 4.1, 10);
    ctx.lineTo(12, 10); ctx.lineTo(12, -10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fbf6df60'; ctx.lineWidth = .53;
    if (scales) {
      for (const y of [-5, -1, 3, 7]) for (const x of [-9 + (y % 3), -4 + (y % 3), 1 + (y % 3), 6 + (y % 3)]) {
        ctx.beginPath(); ctx.moveTo(x, y - 1.8); ctx.quadraticCurveTo(x + 2.3, y + 2.2, x + 4.5, y - 1.8); ctx.stroke();
      }
    } else {
      ctx.beginPath(); ctx.moveTo(.5, -8.7); ctx.quadraticCurveTo(-1.2, -.5, 2.3, 7.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5.6, -5); ctx.quadraticCurveTo(-6.5, 1, -3.8, 5.9); ctx.stroke();
    }
    ctx.restore();
  } else {
    // Behind the visor the helmet is a curved plate. The sticker still
    // supplies its crest, flared neck and silhouette.
    ctx.beginPath(); ctx.moveTo(-8.9, -3.9);
    ctx.quadraticCurveTo(0, -6.8, 8.9, -3.9);
    ctx.quadraticCurveTo(9.5, 3.5, 6.2, 9.4);
    ctx.quadraticCurveTo(0, 12.2, -6.2, 9.4);
    ctx.quadraticCurveTo(-9.5, 3.5, -8.9, -3.9); ctx.closePath();
    ctx.fillStyle = colour; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = .7; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(2, -6); ctx.quadraticCurveTo(5.4, 2, 1.5, 11);
    ctx.lineTo(10, 11); ctx.lineTo(11, -6); ctx.closePath(); ctx.fillStyle = '#22304a40'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-5.7, -3.2); ctx.quadraticCurveTo(-6.2, 2.5, -3.7, 7.9);
    ctx.strokeStyle = light; ctx.lineWidth = 1.25; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1.4, -3.9); ctx.quadraticCurveTo(3.4, 2.5, 1.8, 9.4);
    ctx.strokeStyle = '#22304a85'; ctx.lineWidth = .7; ctx.stroke();
    ctx.fillStyle = light;
    for (const x of [-6.3, 6.3]) { ctx.beginPath(); ctx.arc(x, 6.2, .67, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}

/** Preserve the original class clothes until the exact piece can paint.
 * Once it can, keep the complementary half of the original body plate. */
export function drawWornAvatarBase(ctx, look, x, y, drawBase, rear = false, face = 'body', includesFeet = face === 'fallback') {
  const head = readyItem(look?.head), body = readyItem(look?.body);
  const feet = includesFeet && readyItem(look?.feet);
  if (!head && !body && !feet) { drawBase(); return; }
  const fallback = face === 'fallback';
  const collar = y - (fallback ? 5 : 10.5);
  const lower = includesFeet && body && !feet;
  if (!head || !body || lower) {
    ctx.save();
    ctx.beginPath();
    if (!head || !body) {
      const top = head ? collar : collar - 90;
      const bottom = body ? collar : y + (feet ? 7 : 75);
      ctx.rect(x - 80, top, 160, bottom - top);
    }
    // Puppet plates also have feet, unlike the separate-limb class rigs.
    if (lower) ctx.rect(x - 80, y + (readyItem(look?.legs) ? 9 : 5), 160, 40);
    ctx.clip();
    drawBase();
    ctx.restore();
  }
  // A sealed helmet supplies the entire head silhouette on its own.
  if (head && !/(?:_full_helm|slayer_helmet)$/.test(look.head)) mascotHead(ctx, x, y + (fallback ? 4 : 0), rear, face);
}

function garment(ctx, id, x, y, w, h, { angle = 0, mirror = false, crop, opening, shell, finish, phase = 0 } = {}) {
  const image = readyItem(id);
  if (!image) return false;
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  if (mirror) ctx.scale(-1, 1);
  if (opening) {
    // Hoods have a dark painted opening in the icon. Let the existing face
    // through the opening when the clothing is worn.
    ctx.beginPath();
    ctx.rect(-w / 2, -h / 2, w, h);
    ctx.ellipse(...opening, -0.23, 0, Math.PI * 2);
    ctx.clip('evenodd');
  }
  if (crop) {
    const [u, v, uw, vh] = crop;
    const iw = image.naturalWidth, ih = image.naturalHeight || iw;
    ctx.drawImage(image, u * iw, v * ih, uw * iw, vh * ih, -w / 2, -h / 2, w, h);
  } else ctx.drawImage(image, -w / 2, -h / 2, w, h);
  if (shell) rearShell(ctx, id, shell === 'hood');
  if (finish && id.startsWith('aworthy_')) drawGearFinish(ctx, finish, w * .23, -h * .22, w * .16, phase);
  ctx.restore();
  return true;
}

export function drawWornTorso(ctx, id, x, y, rear = false) {
  if (!id) return false;
  const long = /(?:robe|mystic_top)/.test(id);
  return garment(ctx, id, x, y + (long ? 2 : 0), 24, long ? 26 : 21, { mirror: rear });
}

export function drawWornLegs(ctx, id, x, y, rear = false) {
  if (!id) return false;
  const skirt = /(?:skirt|robe|mystic_bottom)/.test(id);
  return garment(ctx, id, x, y, skirt ? 24 : 18, skirt ? 16 : 17, { mirror: rear });
}

export function drawWornBoot(ctx, id, x, y, side, rear = false) {
  return garment(ctx, id, x, y - 5.5, 10, 11, { crop: LIMB, mirror: (side > 0) !== rear });
}

export function drawWornGlove(ctx, id, x, y, side, angle = 0) {
  if (!id) return false;
  const bracelet = id.endsWith('_bangles');
  return garment(ctx, id, x, y, bracelet ? 8.2 : 8.5, bracelet ? 5.4 : 9.5,
    { angle, crop: bracelet ? BRACELET : LIMB, mirror: side > 0 });
}

export function drawWornFaceGear(ctx, id, x, y, rear, finish) {
  if (!id) return false;
  const crown = /(?:headdress|halo)$/.test(id), hat = id.endsWith('_hat'), hood = /(?:hood|coif)$/.test(id);
  const helm = /helm(?:et)?$/.test(id);
  const shell = rear && (hood ? 'hood' : helm ? 'helm' : null);
  return garment(ctx, id, x, y - (hat ? 12.5 : crown ? 6.5 : helm ? .2 : 1.5), crown ? 25 : 30, crown ? 15 : hat ? 24 : 27,
    { mirror: hood ? !rear : rear, opening: hood && !rear ? HOOD_OPENING : null, shell, finish, phase: 1050 });
}

export const drawWornNeck = (ctx, id, x, y) => garment(ctx, id, x, y, 8.4, 11);
export const drawWornRing = (ctx, id, x, y) => garment(ctx, id, x, y, 5.3, 4.7);

export function drawWornShield(ctx, id, x, y, angle, finish) {
  if (!id) return false;
  const tome = id.endsWith('_tome'), buckler = id.endsWith('_buckler');
  return garment(ctx, id, x, y, tome ? 16 : buckler ? 19 : 22, tome || buckler ? 19 : 25,
    { angle, finish, phase: 1650 });
}

export const drawWornQuiver = (ctx, id, x, y, angle, finish) => (
  garment(ctx, id, x, y, 18, 28, { angle, finish, phase: 2950 })
);

export const drawWornCape = (ctx, id, x, y, angle, rear, finish) => (
  garment(ctx, id, x, y, rear ? 35 : 27, 37, { angle, mirror: rear, finish, phase: 3350 })
);
