import { bakeBudget } from './governor.js';
import { SourceArtCache } from './artCache.js';

// Warm key light and a cooler underside, clipped to the painted silhouette.
// The sky chooses the palette. The facing controls which side of the source
// faces the light when the sprite is mirrored.
const LIGHT = {
  dawn:   ['rgba(255,221,168,0.24)', 'rgba(70,78,122,0.21)', 1],
  day:    ['rgba(255,241,195,0.20)', 'rgba(53,75,111,0.16)', 0],
  dusk:   ['rgba(255,200,138,0.25)', 'rgba(82,65,116,0.23)', -1],
  cloud:  ['rgba(222,239,246,0.18)', 'rgba(47,72,108,0.15)', 0],
  night:  ['rgba(180,216,255,0.27)', 'rgba(47,54,100,0.22)', -1],
};

// The sprite shader uses the same colours as the Canvas fallback.
const linearStops = {};
function components(css) {
  const [r, g, b, alpha] = css.slice(5, -1).split(',').map(Number);
  return new Float32Array([r / 255, g / 255, b / 255, alpha]);
}
export function actorStops(light) {
  if (!light || !LIGHT[light]) return null;
  const [top, shade, side] = LIGHT[light];
  return linearStops[light] ||= { top: components(top), shade: components(shade), side };
}

export function actorLight(phase, sky) {
  if (phase < 0.26 || phase > 0.75) return 'night';
  if (sky < 0.66) return 'cloud';
  if (phase < 0.39) return 'dawn';
  if (phase > 0.61) return 'dusk';
  return 'day';
}

function paintLight(g, light, face, { x, y, w, h }, bounds = { x, y, w, h }) {
  const [top, shade, side] = LIGHT[light];
  const from = 0.5 + side * (face < 0 ? -0.42 : 0.42);
  const ray = g.createLinearGradient(x + from * w, y, x + (1 - from) * w, y + h);
  ray.addColorStop(0, top);
  ray.addColorStop(0.45, 'rgba(255,255,255,0)');
  ray.addColorStop(0.66, 'rgba(47,60,95,0.045)');
  ray.addColorStop(1, shade);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = ray;
  g.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
  g.globalCompositeOperation = 'source-over';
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

// Reuse the painted hero, including the exact grip, equipment and turn this
// frame. The double never samples the animation clock or draws its own FX.
function drawShadowClone(ctx) {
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
  ctx.save();
  ctx.globalAlpha *= .73;
  ctx.drawImage(cv, x - 31, y - 6, w, h);
  ctx.restore();
}

export function finishHeroLight(ctx, light, face, sprites = null, clone = false) {
  const { x, y, w, h } = HERO_LAYER;
  if (!sprites?.hero(heroLayer.cv, HERO_LAYER, HERO_BODY, light, face)) {
    if (clone) drawShadowClone(ctx);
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
