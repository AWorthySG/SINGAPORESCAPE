import { bakeBudget } from './governor.js';
import { SourceArtCache } from './artCache.js';

// One elliptical light across the volume of each actor. The face keeps
// its painted colours, with shade rolling around the flanks and a little
// reflected light below. Everything is clipped to the existing silhouette.
const LIGHT = {
  dawn:   [[255,221,168,0.21], [61,70,113,0.20], 1],
  day:    [[255,241,195,0.17], [44,65,103,0.17], 0],
  dusk:   [[255,200,138,0.22], [74,58,106,0.21], -1],
  cloud:  [[222,239,246,0.13], [47,72,108,0.12], 0],
  night:  [[180,216,255,0.24], [47,54,100,0.19], -1],
};

// Both rendering paths measure the radius in the actor's own coordinates.
// The hero's extra space for a swinging weapon never moves the key light.
export const FORM = { width: 0.81, y: 0.16, peak: 0.08, clear: 0.35, shade: 0.82, bounce: 0.42 };
export const lightCentre = (side, face) => 0.5 + side * (face < 0 ? -0.23 : 0.23);
const palettes = {};
function components([r, g, b, alpha]) {
  return new Float32Array([r / 255, g / 255, b / 255, alpha]);
}
const rgba = ([r, g, b, a], scale = 1) => `rgba(${r},${g},${b},${a * scale})`;
export function actorStops(light) {
  if (!light || !LIGHT[light]) return null;
  const [top, shade, side] = LIGHT[light];
  return palettes[light] ||= {
    top: components(top), shade: components(shade), side,
    key: rgba(top), mid: rgba(top, 0), low: rgba(shade, 0),
    shadow: rgba(shade), bounce: rgba(shade, FORM.bounce),
  };
}

export function actorLight(phase, sky) {
  if (phase < 0.26 || phase > 0.75) return 'night';
  if (sky < 0.66) return 'cloud';
  if (phase < 0.39) return 'dawn';
  if (phase > 0.61) return 'dusk';
  return 'day';
}

function paintLight(g, light, face, { x, y, w, h }, bounds = { x, y, w, h }) {
  const stops = actorStops(light);
  const from = lightCentre(stops.side, face);
  const rounded = g.createRadialGradient && g.transform && g.save && g.restore;
  let ray;
  if (rounded) {
    g.save();
    g.transform(w * FORM.width, 0, 0, h, x + from * w, y + FORM.y * h);
    ray = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  } else {
    ray = g.createLinearGradient(x + from * w, y, x + (1 - from) * w, y + h);
  }
  ray.addColorStop(FORM.peak, stops.key);
  ray.addColorStop(FORM.clear, stops.mid);
  ray.addColorStop(FORM.clear, stops.low);
  ray.addColorStop(FORM.shade, stops.shadow);
  ray.addColorStop(1, stops.bounce);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = ray;
  if (rounded) {
    const width = w * FORM.width;
    g.fillRect((bounds.x - x - from * w) / width, (bounds.y - y) / h - FORM.y, bounds.w / width, bounds.h / h);
    g.restore();
  } else {
    g.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
    g.globalCompositeOperation = 'source-over';
  }
}

function canvas(w, h) {
  if (typeof document === 'undefined') return null;
  try {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    return g?.createLinearGradient ? { cv, g } : null;
  } catch { return null; }
}

// The regular actors still draw one image per part. Cache the two most recent
// looks per picture so turning around reuses a bake and crowds stay cheap.
const colours = new WeakMap();
const lights = new SourceArtCache({
  release(entry) {
    entry.looks.delete(entry.key);
    entry.image.close?.();
  },
});

export function releaseActorLights(img) {
  const looks = colours.get(img);
  if (!looks) return;
  for (const entry of looks.values()) if (entry) lights.delete(entry);
  colours.delete(img);
}

export function litActor(img, light, face) {
  if (!img || !light || typeof document === 'undefined') return img;
  const key = LIGHT[light][2] && face < 0 ? light + '-' : light;
  let looks = colours.get(img);
  const cached = looks?.get(key);
  if (cached !== undefined) return cached ? lights.get(cached).image : img;
  if (!bakeBudget.ok()) return img;
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  if (!w || !h) return img;
  const image = bakeBudget.run(() => {
    const layer = canvas(w, h);
    if (!layer) return null;
    const { cv, g } = layer;
    g.drawImage(img, 0, 0);
    paintLight(g, light, face, { x: 0, y: 0, w, h });
    return cv;
  });
  if (!looks) { looks = new Map(); colours.set(img, looks); }
  if (looks.size === 2) {
    const first = looks.keys().next().value;
    if (!lights.delete(looks.get(first))) looks.delete(first);
  }
  if (!image) { looks.set(key, null); return img; }
  const entry = { image, looks, key };
  looks.set(key, entry);
  lights.set(entry, entry, w * h * 4);
  if (typeof createImageBitmap === 'function') {
    createImageBitmap(image).then(bitmap => {
      if (looks.get(key) === entry) entry.image = bitmap;
      else bitmap.close?.();
    }).catch(() => {});
  }
  return image;
}

// The player has one composed light pass for their whole pose, so both arms
// and equipment catch the same light. Attack trails and halos draw outside it.
const HERO_LAYER = { x: -92, y: -94, w: 184, h: 148 };
const HERO_BODY = { x: -23, y: -43, w: 46, h: 58 };
let heroLayer, echoLayer;
export function beginHeroLight(light, ctx, compose = false) {
  if (!light && !compose) return null;
  const { x, y, w, h } = HERO_LAYER;
  const wanted = ctx.getTransform?.().d > 2.25 ? 3 : 2;
  if (!heroLayer || heroLayer.cv.width < w * wanted) heroLayer = canvas(w * wanted, h * wanted) || heroLayer;
  if (!heroLayer) return null;
  heroLayer.screen = ctx;
  const { g } = heroLayer, res = heroLayer.cv.width / w;
  g.setTransform(res, 0, 0, res, -x * res, -y * res);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(x, y, w, h);
  return g;
}

// Local to the mirrored, bobbing player. The two sets of projectiles leave
// the same moving grips in their respective poses.
export const SHADOW_CLONE_X = -31, SHADOW_CLONE_Y = -6;
export function captureShadowHand(ctx, x, y, out) {
  if (ctx !== heroLayer?.g || !ctx.getTransform) return false;
  const m = ctx.getTransform(), res = heroLayer.cv.width / HERO_LAYER.w;
  out.x = (m.a * x + m.c * y + m.e) / res + HERO_LAYER.x;
  out.y = (m.b * x + m.d * y + m.f) / res + HERO_LAYER.y;
  return true;
}

// A tight crescent around the moving fist makes the release legible against
// the terrain. A skill adds a second edge. No particles or extra animation loop.
function shadowRelease(ctx, grip, skill, u, calm) {
  ctx.save();
  ctx.translate(grip?.x ?? 15, grip?.y ?? -6);
  ctx.globalAlpha *= Math.min(1, (1 - u) * 3);
  ctx.rotate(calm ? 0 : (u - .45) * 2);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 5, -1.8, 1.1);
  if (skill) { ctx.moveTo(0, -8); ctx.arc(0, 0, 8, -Math.PI / 2, .6); }
  ctx.lineWidth = 3.3; ctx.strokeStyle = '#5933a8'; ctx.stroke();
  ctx.lineWidth = 1.6; ctx.strokeStyle = skill ? '#8ffaff' : '#f2d6ff'; ctx.stroke();
  ctx.restore();
}

// Keep the free-hand seal separate from the throwing hand. Smoke Bomb can
// strike and conceal in one frame, while a heal can fire between attacks.
function shadowSeal(ctx, cast, u, calm) {
  const smoke = cast.id === 'smoke_bomb', heal = cast.kind === 'heal', guard = cast.kind === 'guard';
  ctx.save();
  ctx.translate(-12, -4 - (calm ? 0 : 5 * u));
  ctx.globalAlpha *= Math.min(1, (1 - u) * 3);
  ctx.fillStyle = '#39265c';
  ctx.strokeStyle = heal ? '#90ffc8' : smoke ? '#ded9ff' : guard ? '#82eaff' : '#ffcbff';
  ctx.lineWidth = 1.4; ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle;
  ctx.beginPath();
  if (smoke) {
    ctx.arc(0, 0, 4.25, .15, Math.PI * 1.5);
    ctx.bezierCurveTo(4, -4, 4, 2, 1, 2); ctx.quadraticCurveTo(-2, 2, -1, -.7);
    ctx.stroke();
  } else if (heal) {
    ctx.fillRect(-1.3, -4, 2.6, 8); ctx.fillRect(-4, -1.3, 8, 2.6);
  } else if (guard) {
    ctx.moveTo(0, -4); ctx.lineTo(3.6, -3); ctx.quadraticCurveTo(4, 2, 0, 4.5);
    ctx.quadraticCurveTo(-4, 2, -3.6, -3); ctx.closePath(); ctx.stroke();
  } else {
    ctx.moveTo(0, -4.5); ctx.lineTo(3, 0); ctx.lineTo(0, 4.5); ctx.lineTo(-3, 0); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}

// Reuse the painted hero including its exact arm motion, equipment and turn.
function drawShadowClone(ctx, opts, visibility) {
  const { x, y, w, h } = HERO_LAYER;
  if (!echoLayer) {
    echoLayer = canvas(w * 2, h * 2);
    if (!echoLayer) return;
    const { g } = echoLayer;
    g.scale(2, 2);
    const violet = g.createLinearGradient(0, -y - 46, 0, -y + 16);
    violet.addColorStop(0, 'rgba(209,167,255,.58)');
    violet.addColorStop(.48, 'rgba(134,74,231,.52)');
    violet.addColorStop(1, 'rgba(51,28,122,.83)');
    g.fillStyle = violet;
  }
  const { g, cv } = echoLayer;
  g.globalCompositeOperation = 'copy';
  g.drawImage(heroLayer.cv, 0, 0, w, h);
  g.globalCompositeOperation = 'source-atop';
  g.fillRect(0, 0, w, h);
  const { shadowTime, shadowThrow, shadowCast, shadowHands } = opts;
  const t = shadowThrow ? (shadowTime - shadowThrow.at) / shadowThrow.duration : 1;
  const u = shadowCast ? (shadowTime - shadowCast.at) / 460 : 1;
  const throwing = t >= 0 && t < 1, casting = u >= 0 && u < 1;
  const calm = opts.calm || opts.anim?.calm;
  ctx.save();
  ctx.translate(SHADOW_CLONE_X, SHADOW_CLONE_Y);
  if (casting && !throwing && !calm) {
    // Settle onto the feet to cast, without shifting a live throw's origin.
    const dip = Math.sin(u * Math.PI);
    ctx.translate(0, 14); ctx.scale(1 + .04 * dip, 1 - .09 * dip); ctx.translate(0, -14);
  }
  ctx.globalAlpha *= .73;
  ctx.drawImage(cv, x, y, w, h);
  // Reveal only the brief cast marks through smoke, never the hidden body.
  ctx.globalAlpha = visibility;
  if (throwing) {
    const main = shadowHands?.main, off = shadowHands?.off;
    shadowRelease(ctx, main?.serial === shadowThrow.serial ? main : null, shadowThrow.skill, t, calm);
    if (off?.serial === shadowThrow.serial) shadowRelease(ctx, off, shadowThrow.skill, t, calm);
  }
  if (casting) shadowSeal(ctx, shadowCast, u, calm);
  ctx.restore();
}

export function finishHeroLight(ctx, light, face, sprites = null, clone = false, visibility = ctx.globalAlpha) {
  const { x, y, w, h } = HERO_LAYER;
  if (clone || !sprites?.hero(heroLayer.cv, HERO_LAYER, HERO_BODY, light, face)) {
    if (clone) drawShadowClone(ctx, clone, visibility);
    if (light) paintLight(heroLayer.g, light, face, HERO_BODY, HERO_LAYER);
    ctx.drawImage(heroLayer.cv, x, y, w, h);
  }
  heroLayer.screen = null;
}

/** Where a point on the hero actually goes on screen, including through the light layer. */
export function heroCanvasPoint(ctx, x, y, out) {
  const m = ctx.getTransform();
  out.x = m.a * x + m.c * y + m.e;
  out.y = m.b * x + m.d * y + m.f;
  if (ctx === heroLayer?.g && heroLayer.screen?.getTransform) {
    const s = heroLayer.screen.getTransform();
    const res = heroLayer.cv.width / HERO_LAYER.w;
    const lx = out.x / res + HERO_LAYER.x, ly = out.y / res + HERO_LAYER.y;
    out.x = s.a * lx + s.c * ly + s.e;
    out.y = s.b * lx + s.d * ly + s.f;
  }
  return out;
}
