import { ArtCache, LOW_MEMORY, onArtTrim } from './artCache.js';

// Painted art for the world's small touches (assets/fx/): ambient critters,
// drifting particles (dust, leaves, petals, sparks), the boss entrance banner,
// the region title plaque and each region's round badge. Every picture loads
// on first use; until it has loaded (and always when there is no `Image`, as in
// the tests) the callers keep drawing their simple canvas shapes instead.

export const CRITTER_ART = ['butterfly', 'butterfly_half', 'butterfly_shut', 'swallowtail', 'sparrow', 'sparrow_peck', 'sparrow_up',
  'sparrow_down', 'myna', 'myna_peck', 'myna_up', 'myna_down', 'cicak_green', 'cicak_sand', 'firefly', 'dragonfly', 'kingfisher'];
// (The sheet's splash and sparkle are not used yet, so they are not shipped.)
export const PARTICLE_ART = ['dust_s', 'dust_m', 'dust_l', 'leaf_green', 'leaf_lime', 'leaf_dry', 'petal_pink', 'frangipani',
  'petal_red', 'ember'];
// Four-frame loops (numbered from 0, like the campfire): birds in flight, the
// hawker cat, a pecking pigeon, a bluebottle, and glows, steam, sparkles,
// ripples and tumbling leaves and petals.
export const CRITTER_LOOPS = ['pigeon_fly', 'egret_fly', 'myna_fly', 'sunbird_fly', 'cat_curl', 'cat_tail', 'pigeon_peck', 'bluebottle', 'kingfisher_fly'];
export const PARTICLE_LOOPS = ['firefly_glow', 'steam', 'sparkle', 'ripple', 'leaf_tumble', 'petal_tumble'];
const LOOP_FRAMES = 4;
// The banner and the plaque come in three pieces (two ends and a middle that
// stretches to fit the name), in a normal and a dark tone.
const PIECES = ['normal', 'dark'].flatMap((t) => ['left', 'middle', 'right'].map((p) => `${t}-${p}`));
// Each region's badge, by the region's name as world.js spells it.
export const REGION_BADGES = ['Kampong Glam', 'Chinatown', 'Marina Bay', 'Bukit Timah', 'Jurong Forest', 'Mandai Rainforest',
  'MacRitchie Reservoir', 'Punggol Waterway', 'Sungei Buloh Wetlands', 'Sentosa Beach', 'Changi Coast', 'Southern Islands',
  'Pulau Ubin', 'Coney Island', 'Gardens by the Bay', 'Kranji Farmlands', 'Tuas Docklands', 'Temasek Ruins',
  'The Celestial Peaks', 'The Wilderness', 'Pulau Hantu', 'Tekong Badlands', 'The Shadow Rift', 'Transit Road, Nee Soon Camp'];
// The grim lands get the dark plaque and banner.
export const DARK_REGIONS = new Set(['The Wilderness', 'Pulau Hantu', 'Tekong Badlands', 'The Shadow Rift']);
const BADGE_ALIASES = { 'Transit Road, Nee Soon Camp': 'Kranji Farmlands' };
export const badgeKey = (region) => `badge-${(BADGE_ALIASES[region] || region).toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
// Painted combat effects (assets/fx/fx-<name>.webp): the crit star-burst, the
// miss puff, confetti, the level-up ribbon, element hits, the loot beam
// (tinted by rarity) and the ultimate burst. Each caller keeps its canvas
// drawing as the fallback while the picture loads (and in the tests).
export const EFFECT_ART = ['crit-burst', 'miss-puff', 'confetti', 'levelup-ribbon', 'hit-ice', 'hit-lightning', 'hit-nature',
  'hit-poison', 'hit-holy', 'hit-shadow', 'loot-beam', 'ultimate-burst', 'hit-fire', 'hit-water', 'hit-earth', 'hit-wind',
  'hit-chaos', 'hit-blood', 'hit-radiance', 'hit-grace', 'hit-judgement', 'hit-sanctuary',
  'hit-holyfire', 'hit-wrath', 'hit-ash', 'hit-bloodprice'];
// Boss warnings painted on the ground (assets/fx/fx-hazard-<name>.webp): the
// danger tile, the lane strip and its end (the strip repeats end to end), the
// safe circle, the blast circle and the fill that grows inside it, the falling
// meteor and its shadow, the cross, the ring (donut), the quake cracks and the
// '!' badge. Drawn by bossmarks.js; the canvas squares stay as the fallback.
export const HAZARD_ART = ['tile', 'lane', 'lane_end', 'safe', 'circle', 'meteor', 'meteor_shadow', 'cross', 'ring', 'quake',
  'fill', 'warning'];
// A boss's cast glow (charging, then full; pale gold, tinted to the boss) and
// the cast bar and its interrupt marker. A healer has a beacon, a repeating
// beam and a pulse on the boss it mends.
export const BOSS_CAST_ART = ['cast-glow', 'cast-glow_full', 'cast-interrupt', 'heal-beacon', 'heal-tether', 'heal-pulse', 'cast-bar'];
// The Zealot's censer chain (censerSwing.js), at the rig's own 6 px a unit: a
// face-on link, an edge-on link, a four-link segment and the swivel hook.
export const CENSER_CHAIN_ART = ['censer-link', 'censer-link_edge', 'censer-chain', 'censer-hook'];
// The painted firework bursts (FX-3), one opening where each shell breaks.
// festivalfx.js loads them itself, the first time a show starts.
export const FIREWORK_ART = [1, 2, 3, 4, 5, 6].map((i) => `firework-${i}`);

/** Every file name (without .webp) in assets/fx/, for the lock-step test. */
export const fxArt = () => new Set([
  ...CRITTER_ART.map((k) => `critter-${k}`), ...PARTICLE_ART.map((k) => `particle-${k}`),
  ...CRITTER_LOOPS.flatMap((k) => [0, 1, 2, 3].map((i) => `critter-${k}-${i}`)), ...PARTICLE_LOOPS.flatMap((k) => [0, 1, 2, 3].map((i) => `particle-${k}-${i}`)),
  ...PIECES.flatMap((p) => [`banner-${p}`, `plaque-${p}`]), 'banner-crest', ...REGION_BADGES.map(badgeKey),
  ...EFFECT_ART.map((k) => `fx-${k}`), ...HAZARD_ART.map((k) => `fx-hazard-${k}`), ...BOSS_CAST_ART.map((k) => `fx-${k}`),
  ...CENSER_CHAIN_ART, ...FIREWORK_ART,
]);

/**
 * Which painted leaf a tree lets fall: a dry one in `autumn`, a red petal from
 * an angsana, pink from a rain tree, a frangipani flower from a tembusu, else a
 * green or a yellow-green leaf (picked by the tree's spot and `n`, so it costs
 * no random roll).
 */
export function leafArt(tree, autumn, n = 0) {
  if (autumn) return 'leaf_dry';
  const id = tree && tree.objId;
  if (id === 'angsana') return 'petal_red';
  if (id === 'rain_tree') return 'petal_pink';
  if (id === 'tembusu') return 'frangipani';
  return ((tree ? tree.x + tree.y : 0) + n) % 2 ? 'leaf_lime' : 'leaf_green';
}

const _img = {};
/** The loaded picture for `key`, or null while it loads (or headless). */
export function fxImage(key) {
  let img = _img[key];
  if (img === undefined) {
    if (typeof Image === 'undefined') { _img[key] = null; return null; }
    img = _img[key] = new Image();
    img.src = `assets/fx/${key}.webp`;
  }
  if (_bossFxAsked && !_bossFxUsed && BOSS_SHEETS.has(key)) _bossFxUsed = true;   // (see retireBossFx)
  return img && img.complete && img.naturalWidth ? img : null;
}

/**
 * One frame of a four-frame loop (`kind` 'critter' or 'particle'), stepping on
 * every `ms` from `phase` (ms); or by `f`, 0..1 through the loop, when given.
 * Null until that frame has loaded, so callers keep their drawn version. All
 * four frames are asked for together, so a loop never stutters while one loads.
 */
const _loopReady = new Set();
export function fxLoop(kind, id, t, ms, phase = 0, f = -1) {
  const k = `${kind}-${id}`;
  if (!_loopReady.has(k)) {
    let ok = true;
    for (let i = 0; i < LOOP_FRAMES; i++) if (!fxImage(`${k}-${i}`)) ok = false;
    if (!ok) return null;
    _loopReady.add(k);
  }
  const n = f >= 0 ? Math.min(LOOP_FRAMES - 1, Math.floor(f * LOOP_FRAMES)) : Math.floor((t + phase) / ms) % LOOP_FRAMES;
  return fxImage(`${k}-${n < 0 ? n + LOOP_FRAMES : n}`);
}

// The boss-only pictures (ground warnings, cast glows, healer beams and the
// censer chain): about 2 MB, so they wait until a boss is near rather than
// coming with everything else at the start. Their canvas fallbacks cover the
// moment they take to arrive.
export const bossFxArt = () => [...HAZARD_ART.map((k) => `fx-hazard-${k}`), ...BOSS_CAST_ART.map((k) => `fx-${k}`), ...CENSER_CHAIN_ART];
/** Tiles from a boss at which its effects start loading: a little beyond the
 *  screen's edge, ten seconds' walk (bosses stand close together in places,
 *  so a wider ring would load them in the starting town). */
export const BOSS_FX_RANGE = 18;

/** Start loading every picture now, so the first title card or region banner
 *  doesn't fall back to its plain version while its art downloads. The boss
 *  effects are left for preloadBossFx, and the fireworks for their first show. */
export function preloadFx() {
  const later = new Set([...bossFxArt(), ...FIREWORK_ART]);
  for (const k of fxArt()) if (!later.has(k)) fxImage(k);
}

/** Whether the boss effects are needed soon: a boss (or world boss) within
 *  BOSS_FX_RANGE tiles, a boss's entrance under way, or warnings already on
 *  the ground. Only reads the game, so it runs headless. */
export function bossFxDue(game) {
  if (game.hazards?.length || game.cine?.intro) return true;
  const p = game.player;
  if (!p) return false;
  const near = game.nearbyNpcs ? game.nearbyNpcs() : game.npcs || [];
  for (const n of near) {
    if (n.alive && (n.def?.boss || n.worldBoss) && Math.abs(n.x - p.x) <= BOSS_FX_RANGE && Math.abs(n.y - p.y) <= BOSS_FX_RANGE) return true;
  }
  return false;
}

let _bossFxAsked = false;
/** Start loading the boss effects (once). Returns true the first time. */
export function preloadBossFx() {
  if (_bossFxAsked) return false;
  _bossFxAsked = true;
  for (const k of bossFxArt()) fxImage(k);
  return true;
}
/** Whether preloadBossFx has run. */
export const bossFxAsked = () => _bossFxAsked;

// On a phone short of memory (artCache.js) the boss warnings and cast art,
// about 13 MB once decoded, are let go after two minutes of play in which none
// was asked for. preloadBossFx (main.js) fetches them again as soon as a boss
// is within BOSS_FX_RANGE, seconds before its first warning, as at the first
// meeting. (The censer chain stays: it is tiny, and the Zealot draws it.)
export const BOSS_FX_IDLE_MS = 120000;
const BOSS_SHEETS = new Set([...HAZARD_ART.map((k) => `fx-hazard-${k}`), ...BOSS_CAST_ART.map((k) => `fx-${k}`)]);
let _bossFxUsed = false, _bossFxSeen = 0;
/** Let the boss sheets go when none has been asked for in BOSS_FX_IDLE_MS of
 *  play (`now`: the art caches' clock). True when they were let go. */
export function retireBossFx(now) {
  if (!_bossFxAsked) return false;
  if (_bossFxUsed) { _bossFxUsed = false; _bossFxSeen = now; return false; }
  if (now - _bossFxSeen < BOSS_FX_IDLE_MS) return false;
  for (const k of BOSS_SHEETS) delete _img[k];
  _bossFxAsked = false;
  return true;
}
if (LOW_MEMORY) onArtTrim(retireBossFx);

// Tinted copies of a white picture (the plain butterfly), baked once per colour
// on a small canvas so drawing one costs no more than any other picture.
const _tinted = new ArtCache(96);
export function fxTinted(key, colour) {
  const id = `${key}|${colour}`;
  const cached = _tinted.get(id);
  if (cached) return cached;
  const img = fxImage(key);
  if (!img || typeof document === 'undefined') return img;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  // Multiply keeps the ink lines dark and turns the white wings the colour.
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = colour; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(img, 0, 0);
  return _tinted.set(id, c);
}

/** Draw a picture centred on (x, y), `h` pixels tall (its width to suit). */
export function drawFx(ctx, img, x, y, h, flip = false, sprites = null) {
  const w = h * (img.width || img.naturalWidth) / (img.height || img.naturalHeight);
  if (flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  } else if (!sprites?.draw(img, x - w / 2, y - h / 2, w, h)) ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
}

/**
 * A three-piece strip (the boss banner or the region plaque) `h` high and at
 * least `minW` wide, centred on (cx, cy): the two ends at their own shape and
 * the middle stretched between them. False if its pictures aren't loaded yet.
 */
export function drawStrip(ctx, kind, tone, cx, cy, minW, h) {
  const l = fxImage(`${kind}-${tone}-left`), m = fxImage(`${kind}-${tone}-middle`), r = fxImage(`${kind}-${tone}-right`);
  if (!l || !m || !r) return false;
  const k = h / l.naturalHeight;
  const lw = l.naturalWidth * k, rw = r.naturalWidth * k;
  const mw = Math.max(0, minW - lw - rw);
  const x0 = Math.round(cx - (lw + mw + rw) / 2), y0 = Math.round(cy - h / 2);
  // The middle overlaps each end by a pixel so no seam shows.
  ctx.drawImage(m, x0 + lw - 1, y0, mw + 2, h);
  ctx.drawImage(l, x0, y0, lw, h);
  ctx.drawImage(r, x0 + lw + mw, y0, rw, h);
  return true;
}
