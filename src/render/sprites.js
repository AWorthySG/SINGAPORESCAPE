// Vector sprite library — cohesive hand-drawn art for creatures and world objects,
// replacing the old emoji rendering. Everything is drawn relative to a centre
// point (cx, cy) with the entity's "feet" near cy + 13.
import { BESTIARY_ART_REVISION, MONUMENT_ART_BOX } from '../config.js';
import { OVERSEAS_CREATURES } from '../data/overseasCreatures.js';
import { WATCH_ART } from '../data/raidWatch.js';
import { ArtCache, SourceArtCache, memoryLimit } from './artCache.js';
import { SHOPFRONTS } from './shopfronts.js';
import { STATION_MOUNTS } from './rail/roofMounts.js';
import { districtVisual } from '../data/districtVisuals.js';
import { stationArtSrc } from '../data/transport.js';
import { drawStreetArt } from './streetArt.js';
import { drawContactShade, SHADOW_RGB } from './contactShade.js';
import { facadeArt } from './paintRelief.js';
import { drawBuildingSun, drawLayeredObject } from './streetdepth.js';
import { drawSiegeBuilding } from './siegeArt.js';
import { drawFoliage, foliageArt, foliageKind, resourceArt, FOLIAGE_BASE_PIXELS } from './foliage.js';
import { resourceBounds, resourceLook, tileHash } from './resourceLooks.js';
import { rasterDensity } from './raster.js';
import { fireScale } from '../game/bonfire.js';   // bonfires are drawn bigger
import { TURN_MS } from '../game/character.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { lifePose } from '../game/creaturelife.js';   // a monster asleep, grazing, basking...
import { itemIconImage } from './icons.js';
import { CROPS, DURIAN_CULTIVARS, farmProgress } from '../data/trades.js';
import { classAccent } from '../data/classColours.js';
import { CLASSES, classHeadwear, classPortrait } from '../data/classRoster.js';
import { drawHeroRig } from './heroRig.js';
import { drawRangedHeroRig } from './rangedHeroRig.js';
import { drawHeroArm, drawPictureTool, drawWeaponTrail, heroLocalPoint } from './heroanim.js';
import { drawHeroBack, drawRearHand, heroBackReady } from './heroAnimArt.js';
import { heroLit, bakeRim } from './herolight.js';
import { beginHeroLight, finishHeroLight, litActor, releaseActorLights } from './actorlight.js';
import { drawEquippedArms } from './appearanceart.js';
import { PROFESSION_RIG_CLASSES, drawProfessionRig } from './professionArt.js';
import { drawMascotHero, mascotBodyImage, mascotBodySrc, mascotFootImage } from './mascotHero.js';
import { outfitOptions } from '../game/personal.js';
import { equippedOffhand, exactWeapons, releasedItem, supportsGrip } from './heldWeapons.js';
import { fxGlow, fxRing } from './fxdepth.js';
import { poseBlender } from './poseBlend.js';
import { swingBeats, turnWidth, turnFacing, turnHop, spinWidth, lookAround, breath, heroCarry, heroWalk, heroView, smooth, travelPhase } from './motionkit.js';
import { animSeed, animTempo, bossBrace, bossRecoil, bossRelease, creatureGait, creatureKinetics, stepLift, stepRock, fidget, hitFlash, flinch, telegraphGlow, telegraphShake, telegraphCrouch, fidgetLand, townGesture } from './creatureanim.js';
import { CREATURE_RIGS, TOWN_IDLE, beginCreatureRigCarry, bossRig, carryCreatureJoint, followThrough, stride, gaitPhase, strikeFrom } from './creatureRigs.js';
import { drawBossAccents } from './bossAccents.js';
import { breakPose, placeParts, poseLayer, posePiece } from './bossPartArt.js';
import { paintPartCues, paintPartDamage } from './bossPartPaint.js';
import { ARMOUR, WEAPON, SOURCE } from '../game/bossPartRules.js';
import { RIG_INK, rigSize, inkPart, inkRig, releaseRigArt, detailedRigPart, shadeCreatureBody, SMALL_RIG_PARTS, shrinkRigPart } from './rigink.js';
import { worldCutout } from './worldcutout.js';
import { asPicture, canDecodeOffThread, decodeFile } from './offthread.js';
import { bakeBudget } from './governor.js';
import { REGION_GIVERS } from '../data/regionQuests.js';
import { RESIDENTS } from '../data/consequences.js';
import { TOWN_RESIDENTS } from '../data/townResidents.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';
import { CREATURE_FITS, PORTRAIT_CROPS } from '../data/portraitcrops.js';
import { BESTIARY_SPECIES, BESTIARY_BOSSES } from '../data/bestiary.js';
import { WILDLIFE, WILDLIFE_BOSSES } from '../data/wildlife.js';
import { COMMUNITY_GARDENS, FORAGE_PATCHES, TRADE_MINERALS, TRADE_WORKSHOPS } from '../data/islandTrades.js';
import { ISLAND_GATHERING } from '../data/islandGathering.js';
import { PORT_RESOURCES } from '../data/portResources.js';
import { RAID_VILLAGES } from '../data/raidVillages.js';
import { GENERATION_ONLY_SCENERY, HERITAGE_FACADES, OBJECTS } from '../data/objects.js';
import { PORT_SIGHTS, PORT_BOXES, PORT_TREES, PORT_ORES, PORT_REEFS, PORT_CROPS, COUNTRY_PLANTS,
  portArtKey, portArtSrc, worksiteKey } from '../data/portArchitecture.js';
import { DIVE_BED_BOX, drawDiveBed, drawDiveMarker } from './diveart.js';
import { DIG_SITE_BOX, drawDigSite, drawRestoreBench } from './digart.js';
import { drawOrchidPot, orchidStage, ORCHID_ART_ANCHOR_X, ORCHID_PAINT_BOUNDS } from './orchidart.js';
import { drawHive } from './hiveart.js';
import { drawPen, drawPenAnimal, drawPenHeart } from './penart.js';
import { FARMS, FARM_BY_ID, HOME_PEN } from '../data/kampongkeeping.js';
import { APIARIES, HOME_HIVE } from '../data/beekeeping.js';
import { FIELD_BOSS_IDS, getNpc } from '../data/npcs.js';
import { FIELD_BOSS_ART, FIELD_SPECIES_ART } from '../data/fieldEncounters.js';
import { MONSOON_BOSSES, MONSOON_MONSTERS } from '../data/monsoonHunts.js';
import { PARADE_BOSSES, PARADE_MONSTERS } from '../data/paradeHunts.js';
import { SUMMIT_BOSSES, SUMMIT_BY_ID } from '../data/summitHunts.js';
import { SUMMIT_TRAITS, drawSummitWake, drawSummitTraits } from './summitArt.js';
import { SUMMIT_JOINTS } from './summitJoints.js';
import { drawWindsock, drawWauBench, drawKitePole, drawWau } from './wauart.js';
import { drawBirdHook, drawBirdCorner, drawHookBird, drawHookNote } from './birdart.js';
import { drawReclaimSite } from './reclaimart.js';
import { RECLAIM_SITES } from '../data/freeganism.js';
import { drawMiningRock, rockLayout } from './miningRock.js';
import { fishingWaterArt } from './fishingwater.js';

const CROP_COLORS = Object.fromEntries(CROPS.map((c) => [c[0], c[9]]));

const OUTLINE = 'rgba(34,48,74,0.6)';   // A-Worthy navy ink

// Lazy-loaded brand logo for the floating emblem above smaller shrines.
const _logoCache = {};
function logoImage(name) {
  if (_logoCache[name] !== undefined) return _logoCache[name];
  if (typeof Image === 'undefined') { _logoCache[name] = null; return null; }
  const img = new Image();
  img.src = `assets/${name}.svg`;
  _logoCache[name] = img;
  return img;
}
function drawLogo(ctx, name, x, y, w, h) {
  const img = logoImage(name);
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h);
  return !!(img && img.complete && img.naturalWidth);
}

function path(ctx, fn) { ctx.beginPath(); fn(); }
function fill(ctx, color) { ctx.fillStyle = color; ctx.fill(); }
function line(ctx, color = OUTLINE, w = 2) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

// Shared per-draw animation state. `stride` is a -1..1 leg-swing phase that
// bipedal draw functions read to animate a walk cycle; 0 when standing still.
const _anim = { stride: 0 };

// Run `draw` centred at (cx,cy), mirrored if facing left, with a vertical bob
// and (when moving) a leg-swing phase exposed to the draw function. Creatures
// without drawn legs pass opts.rock to get a gait-suggesting body rock instead.
function staged(ctx, cx, cy, opts, draw, planted = false, npcId = null, arch = null) {
  const t = opts.time || 0;
  const calm = opts.calm || opts.anim?.calm;
  // Walking blends in and out with the character's eased walk weight (opts.move),
  // so the hop, bob and rock fade rather than switching on and off as it
  // starts and stops. Callers without one fall back to the moving flag.
  const m = opts.move ?? (opts.moving ? 1 : 0);
  // Its own phase (creatureanim.js), not its place on screen: that made idle
  // bodies flicker while the camera panned. A walker with a walk phase lifts
  // as a foot swings through and drops as it plants, in step with its feet.
  const sd = animSeed(opts.entity, cx), w = typeof opts.walk === 'number' ? opts.walk : null;
  const stride = w !== null ? stepRock(w) : Math.sin(t * 0.018 + sd);
  let bob = -(w !== null ? stepLift(w) : stride * stride) * m * (calm ? 0.7 : 1.8);
  if (!calm) bob += Math.sin(t * 0.004 + sd) * 0.6 * (1 - m);
  _anim.stride = opts.moving ? stride : 0;
  const s = opts.scale || 1;
  // Moving straight up or down keeps the last left/right facing (opts.fx)
  // rather than flipping to face right for the length of the climb.
  let fx = opts.fx ? (opts.fx < 0 ? -1 : 1) : (opts.facing && opts.facing.dx < 0) ? -1 : 1;
  const g = opts.gait;
  if (g) {
    // Step-synced: the body rises as a foot swings through and dips as it
    // lands, easing in and out as walking starts and stops.
    bob = -stepLift(g.phase) * g.move * (calm ? 0.6 : 1.7);
  }
  if (planted) bob = 0;
  // Turning round: squash through edge-on rather than snapping to the mirror
  // image. A cosine, like a card spun about its edge: full width for longer,
  // and only a moment edge-on, with a little hop so it reads as a step round
  // (motionkit.js).
  const turn = g ? g.turn : opts.turn;
  if (turn > 0 && !calm) {
    const plant = opts.anim?.ch?.plant || 0;
    fx = turnFacing(fx, turn, plant);
    bob -= turnHop(turn) * (1 - plant);
  }
  if (opts.shadowHands) opts.shadowHands.bob = bob;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(fx * s, s);
  if (opts.rock && m > 0.001 && !calm) ctx.rotate(stride * 0.055 * m);
  draw(ctx, fx, opts, cx, npcId, arch);
  ctx.restore();
}

// ---------------- Ground shadow ----------------
// Shadows are the navy ink thinned out, never black (the sticker style's one dark).
export { SHADOW_RGB };
function shadowFade(g) {
  g.addColorStop(0, `rgba(${SHADOW_RGB},0.35)`);
  g.addColorStop(0.25, `rgba(${SHADOW_RGB},0.27)`);
  g.addColorStop(0.68, `rgba(${SHADOW_RGB},0.07)`);
  g.addColorStop(1, `rgba(${SHADOW_RGB},0)`);
}
export function drawShadow(ctx, cx, cy, rx = 11, ry = 5) {
  // One soft shadow is drawn once, then stretched to each entity's size.
  const img = cachedBitmap('shadow', SHADOW_BOX, (c) => {
    const sg = c.createRadialGradient(0, 0, 0, 0, 0, 12);
    shadowFade(sg);
    c.fillStyle = sg; circle(c, 0, 0, 12); c.fill();
  });
  if (img) { ctx.drawImage(img, cx - rx, cy - ry, rx * 2, ry * 2); return; }
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
  shadowFade(g);
  ctx.fillStyle = g;
  ellipse(ctx, cx, cy, rx, ry);
  ctx.fill();
}

const SHADOW_BOX = { x0: -12, y0: -12, w: 24, h: 24 };

// ================= CREATURES =================
// The nine showcase paintings and their close-ups keep their existing cache keys.
const PAINTED_SPECIES_V9 = new Set(['rat', 'goblin', 'mud_crab', 'swamp_slime', 'smooth_otter', 'tiger_cub']);
const SHOWCASE_BOSSES_V8 = new Set(['chilli_crab', 'merlion', 'eternal_wyrm']);
// A repaint replaces the body, its articulated parts and its battle portrait
// together. Other creatures can keep using their cached art.
const HUNT_PAINTINGS = new Set([...MONSOON_MONSTERS, ...MONSOON_BOSSES, ...PARADE_MONSTERS, ...PARADE_BOSSES].map(m => m.id));
function monsterArtRevision(id) {
  if (Object.hasOwn(WATCH_ART, id)) return '?v=port-mascot';
  if (HUNT_PAINTINGS.has(id)) return '?v=11';
  if (PAINTED_SPECIES_V9.has(id)) return '?v=9';
  if (SHOWCASE_BOSSES_V8.has(id)) return '?v=8';
  return BESTIARY_ART_REVISION;
}

// The overseas roster uses the same original picture for portraits, shadows
// and actors. Keep its cache key and revision consistent on all three paths.
function creatureArtSrc(group, id) {
  return (WATCH_ART[id] || OVERSEAS_CREATURES[id]?.art || `assets/creatures/${group}/${id}.webp`) + monsterArtRevision(id);
}

export function bossPortraitSrc(id) {
  if (OVERSEAS_CREATURES[id]) return creatureArtSrc('bosses', id);
  const revision = SHOWCASE_BOSSES_V8.has(id) ? '?v=3' : monsterArtRevision(id);
  return `assets/creatures/boss-portraits/${id}.webp${revision}`;
}

// Archetypes shipped as painted PNG art (assets/creatures/<sprite>.png). When the
// image has loaded these replace the vector archetype for every monster of that
// sprite; until then (and in headless tests) the vector drawing is used.
const CREATURE_PNGS = new Set(['crab', 'fowl', 'serpent', 'spider']);
const _creatureImg = new SourceArtCache({ release: releaseActorLights });
// On a cold phone the scene competes with speculative travel pictures and
// a background pack install. Set the browser's priority *before* src.
function sceneImage(priority) {
  const img = new Image();
  img.decoding = 'async';
  img.fetchPriority = priority;
  return img;
}
// A scene picture is decoded off the main thread (offthread.js) and takes its
// record's place once ready: drawn first as an <img>, it froze the frame that
// first showed it while it decoded. Until then an <img> with no source holds
// the record, which every caller reads as still loading (as does the title's
// loading bar, title.js LoadTracker). Where that can't be done, or fails, the
// <img> loads the picture as before.
function scenePicture(cache, key, src, priority) {
  const img = sceneImage(priority);
  if (canDecodeOffThread()) {
    Object.defineProperty(img, 'complete', { value: false, configurable: true, writable: true });
    decodeFile(src, null, priority).then((bitmap) => {
      img.complete = true;
      if (!cache.swap(key, img, asPicture(bitmap, src))) bitmap.close();
    }, () => {
      delete img.complete;   // (the <img>'s own from here)
      if (cache.peek(key) === img) img.src = src;   // (weighed once it loads: store listens for that)
    });
  } else img.src = src;
  return cache.store(key, img);
}

function creatureImage(sprite, priority = 'high') {
  const hit = _creatureImg.get(sprite);
  if (hit) return hit;
  if (typeof Image === 'undefined' || !CREATURE_PNGS.has(sprite)) return null;
  return scenePicture(_creatureImg, sprite, `assets/creatures/${sprite}.png?v=3`, priority);
}
// Exposed so tests can assert the set stays in lock-step with assets/creatures/.
export const creaturePngs = () => new Set(CREATURE_PNGS);

// Painted art for individual monster species (assets/creatures/species/<family>.webp).
// Every rank of a species (Young, Wild, Feral...) and its champions share it, and
// it takes priority over the archetype art above.
const SPECIES_ART = new Set([
  ...MONSOON_MONSTERS.map(m => m.id),
  ...PARADE_MONSTERS.map(m => m.id),
  ...FIELD_SPECIES_ART,
  ...WILDLIFE.map((w) => w.family),
  'bandit', 'box_jellyfish', 'chicken', 'civet', 'forest_drake', 'fruit_bat', 'giant_crab', 'goblin',
  'hornbill', 'imp', 'jungle_spider', 'king_cobra', 'macaque', 'monitor_lizard', 'mosquito',
  'mud_crab', 'outlaw', 'pangolin', 'rat', 'reef_shark', 'saltwater_crocodile', 'sambar_deer',
  'sand_scorpion', 'sea_snake', 'sea_turtle', 'skeleton', 'smooth_otter', 'stone_golem',
  'swamp_slime', 'vampire_bat', 'wild_boar', 'wild_dog', 'will_o_wisp', 'wraith',
  'reticulated_python', 'komodo_dragon', 'river_otter',
  'scarecrow', 'storm_drake', 'bronze_warrior', 'grey_heron', 'water_buffalo', 'mudskipper', 'water_monitor',
  'carnivorous_plant', 'tarantula', 'stray_dog', 'praying_mantis', 'pink_dolphin', 'kingfisher', 'flying_fox',
  'pontianak', 'toyol', 'horseshoe_crab', 'jungle_wraith', 'hantu_raya', 'pocong', 'cursed_pirate', 'penanggal',
  'house_crow', 'field_rat', 'banded_leaf_monkey', 'sun_bear', 'clouded_leopard', 'bunian', 'dock_rat', 'rust_golem',
  'smuggler', 'drowned_sailor', 'temasek_guardian', 'ancient_naga', 'ruin_wraith', 'celestial_qilin', 'jinn', 'garuda_fledgling',
  'malayan_tapir', 'wild_hornet', 'kelong_crab', 'dugong', 'merlion_whelp', 'weaver_ant', 'tiger_cub', 'orchid_mantis',
  'kancil', 'mangrove_terrapin', 'kunang_kunang',   // the first house-style creatures (sheet B1 of the art brief)
  'javan_myna', 'lumpur_slime', 'moon_jellyfish', 'colugo', 'slow_loris', 'shore_pit_viper',   // sheets B2 and B3
  'forest_scorpion', 'coconut_crab', 'estuarine_stingray',   // sheet B4
  'pitcher_plant', 'polong', 'mambang_kuning', 'rift_wyvern',   // sheets B5 and B6
  'langsuir', 'black_panther', 'oarfish', 'jenglot',
  // The bestiary expansion's own art (art packs 02 and 03): these stop borrowing a tinted relative.
  'pelesit', 'blackwater_ghoul', 'hantu_laut', 'ghost_crab', 'hantu_kum_kum',
  'archerfish', 'mud_lobster', 'milky_stork', 'runaway_cassowary', 'malayan_porcupine',
  'slag_slime', 'common_birdwing', 'oriental_whip_snake', 'changeable_lizard', 'hermit_crab',
  'spotted_seahorse', 'white_bellied_sea_eagle', 'rock_pigeon', 'kopitiam_cockroach', 'laksa_slime',
  // Art packs 04 to 07.
  'tunnel_centipede', 'mud_golem', 'bunker_bat', 'jembalang', 'spitting_cobra',
  'supertree_vine', 'atlas_moth', 'crimson_sunbird', 'coney_island_cow', 'spotted_wood_owl',
  'casuarina_dryad', 'banded_krait', 'giant_clam', 'hawksbill_turtle', 'duyung',
  'rift_toyol', 'minyak_shade', 'void_eel', 'wild_arowana',
  'asian_koel', 'hyacinth_tangle', 'dairy_goat', 'bullfrog', 'paddy_locust',
  'binturong', 'orangutan', 'great_argus', 'rebar_golem',
  'concrete_golem', 'excavator_crab', 'typhoon_wisp', 'majapahit_revenant', 'todak',
  'keris_spirit', 'cloud_koi', 'jade_hare', 'phoenix_chick',
  // The last of the bestiary expansion's borrowers (sheets P01-S1 and P01-S2).
  'plantain_squirrel', 'red_junglefowl', 'strangler_fig', 'paradise_tree_snake', 'toman_snakehead',
  'hantu_air', 'fiddler_crab', 'sentosa_peafowl', 'sandcastle_golem', 'bajang',
  'puddle_wisp', 'lantern_moth', 'verge_boar',   // Rain-Tree Verge off Transit Road (December batch 01, CR-6)
  // The wildlife variants' own paintings (December artwork part 4, MO-1), by their `artFamily`.
  'dusktail_civet', 'violet_snapper_shrimp', 'orchard_stinkguard', 'emberwing_darter', 'reef_plateback',
  'thunderwindow_spirit', 'breakwater_shellback', 'galecrest_tern', 'pineveil_moth', 'goldshell_lantern_beetle',
  'ironroot_pangolin', 'astral_quill', 'knobclaw_pistol_shrimp', 'dusky_reef_squid', 'amberfoot_glider',
]);
// Newer species without painted art yet borrow a close relative's art until
// theirs arrives (remove the line when the file is added).
const SPECIES_ALIAS = {};
// ...recoloured by a CSS filter so a borrowed picture still reads as its own creature.
const SPECIES_TINT = {};
// The bestiary expansion's species (bestiary.js) borrow this way until their art arrives.
const slugName = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
for (const b of BESTIARY_SPECIES) { const f = slugName(b.name); if (!SPECIES_ART.has(f)) { SPECIES_ALIAS[f] = b.borrow; SPECIES_TINT[f] = b.tint; } }
const speciesFile = (family) => (SPECIES_ART.has(family) || OVERSEAS_CREATURES[family] || WATCH_ART[family] ? family : SPECIES_ALIAS[family] || null);
// The species a monster (a def, or drawCreature's options) is drawn as: a variant's
// own painting and parts (def.artFamily) where it has them, else its family's.
const artFamilyOf = (d) => d.artFamily || d.family;
const _speciesImg = new SourceArtCache({ release: releaseActorLights });
function speciesImage(family, priority = 'high') {
  const file = family && speciesFile(family);
  if (!file) return null;
  const hit = _speciesImg.get(file);
  if (hit) return hit;
  if (typeof Image === 'undefined') return null;
  return scenePicture(_speciesImg, file, creatureArtSrc('species', file), priority);
}
export const speciesArt = () => new Set(SPECIES_ART);

// Painted art for individual bosses (assets/creatures/bosses/<npcId>.webp).
// It already wears its own crown, so the drawn crown insignia is skipped.
const BOSS_ART = new Set([
  ...SUMMIT_BOSSES.map(b => b.id),
  ...MONSOON_BOSSES.map(b => b.id),
  ...PARADE_BOSSES.map(b => b.id),
  ...FIELD_BOSS_ART,
  ...WILDLIFE_BOSSES.map((b) => b.id),
  'bone_colossus', 'chilli_crab', 'demon_lord', 'durian_behemoth', 'lion_of_light', 'molten_golem',
  'orang_minyak', 'sand_scorpion_king', 'sentosa_kraken', 'shadow_sovereign', 'wilderness_warlord', 'kusu_tortoise', 'rift_tyrant', 'coney_behemoth', 'supertree_guardian', 'eternal_wyrm', 'kranji_buffalo_king',
  'merlion', 'the_garuda', 'ancient_tembusu', 'reservoir_serpent', 'boar_king', 'tualang_treant', 'night_safari_tiger',
  'tuas_crane_colossus', 'harimau_jadian', 'punggol_lantern_spirit', 'bunian_queen', 'drowned_admiral',
  'changi_phantom', 'pulau_hantu_djinn', 'singa_of_temasek', 'spirit_of_badang', 'goblin_warchief', 'spider_queen',
  'macaque_alpha', 'timah_drake', 'bedok_bandit_lord', 'mangrove_hydra', 'hungry_ghost_king',
  'bandit_kingpin', 'coral_leviathan', 'rune_golem', 'sentosa_megalodon', 'bukit_brown_revenant', 'dragon_kiln_wyrm',
  'celestial_garuda', 'jade_dragon',
  'nian_beast', 'kelong_king_crab', 'langsuir_matriarch', 'shadow_panther', 'abyssal_oarfish', 'jenglot_sovereign',
  'ubin_stone_frog',   // the first house-style boss (sheet B1 of the art brief)
  'buaya_putih', 'hantu_tinggi',   // sheet B7
  // The bestiary expansion's own boss art (art packs 08 and 09): these stop borrowing a tinted boss.
  'toman_tyrant', 'ubin_quarry_python', 'kopitiam_roach_queen', 'bakau_mud_lobster', 'strangler_fig_mother',
  'kranji_bullfrog_emperor', 'sea_eagle_sovereign', 'slag_titan', 'arowana_emperor', 'toyol_kingpin',
  'atlas_moth_empress', 'jembalang_lord', 'krait_matriarch', 'duyung_queen', 'great_argus_monarch',
  'typhoon_mother', 'void_eel_leviathan', 'todak_king', 'jade_moon_hare', 'fenghuang',
  // BS-01: the six starter bosses.
  'jago_rooster_king', 'datin_berang', 'sergeant_ketam', 'kenyalang_ubin', 'biawak_besar', 'gagak_hawker_boss',
]);
// Newer bosses borrow another boss's art until its own art arrives (remove the line when the file is added).
const BOSS_ALIAS = {};
const BOSS_TINT = {};
for (const b of BESTIARY_BOSSES) { BOSS_ALIAS[b.id] = b.borrow; BOSS_TINT[b.id] = b.tint; }
const FIELD_BOSS_RIG = Object.fromEntries(FIELD_BOSS_IDS.filter((id) => !FIELD_BOSS_ART.has(id)).map((id) => [id, getNpc(id).fieldParent]));
for (const [id, base] of Object.entries(FIELD_BOSS_RIG)) {
  BOSS_ALIAS[id] = BOSS_ART.has(base) ? base : BOSS_ALIAS[base];
}
const bossFile = (id) => (BOSS_ART.has(id) || OVERSEAS_CREATURES[id]?.boss ? id : BOSS_ALIAS[id] || null);
/** The CSS filter a borrowed picture is drawn with (none once a creature has its own art). */
const artTint = (npcId, def) => def.fieldTint || (def.boss && bossFile(npcId) ? (BOSS_ART.has(npcId) ? null : BOSS_TINT[npcId])
  : SPECIES_ART.has(artFamilyOf(def)) ? null : SPECIES_TINT[artFamilyOf(def)]) || null;
const _bossImg = new SourceArtCache({ release: releaseActorLights });
function bossImage(id, priority = 'high') {
  const file = id && bossFile(id);
  if (!file) return null;
  const hit = _bossImg.get(file);
  if (hit) return hit;
  if (typeof Image === 'undefined') return null;
  return scenePicture(_bossImg, file, creatureArtSrc('bosses', file), priority);
}
export const bossArt = () => new Set(BOSS_ART);

// Painted art for townsfolk roles (assets/creatures/townsfolk/<npcId>.webp),
// used in place of the drawn mascot + prop when present.
const TOWN_ART = new Set([
  ...Object.keys(OVERSEAS_RESIDENTS),
  'banker', 'fletcher', 'guide', 'hawker', 'light_priestess', 'mage', 'shopkeeper', 'slayer_master',
  'skills_tutor', 'shadow_broker', 'farmer', 'villager',
  'mercenary_sellsword', 'mercenary_bruiser', 'mercenary_spear_guard', 'mercenary_duellist',
  'aworthling',   // the Merchant's follower: a copy of the Merchant's own in-game picture (hero/mascot/merchant.webp), drawn smaller
  // The living world's residents (data/consequences.js RESIDENTS), drawn by their own id.
  'life_faridah', 'life_ah_huat', 'life_auntie_kim', 'life_ubin_mum', 'life_ubin_dad', 'life_hiker', 'life_lucky',
  'life_pagoda_keeper', 'life_pagoda_scout', 'moral_stray_dog',
  // The region quest givers (data/regionQuests.js REGION_GIVERS), and the world
  // event's lost merchant (worldevents.js draws him by this id, `artId`).
  'rq_zainab', 'rq_madam_tan', 'rq_ranger_siti', 'rq_uncle_seng', 'rq_rajoo', 'rq_mei_ling', 'rq_darren', 'rq_rosnah',
  'rq_kumar', 'rq_keeper_hui', 'rq_wei_jie', 'rq_monk', 'rq_osman', 'rq_priya', 'rq_hafiz', 'rq_diver_kai',
  'rq_ranger_boon', 'rq_aisha', 'rq_ah_peng', 'rq_kamal', 'rq_goh', 'rq_nadia', 'rq_lin',
  'event_merchant',
  'pest_officer', 'marina_high_roller', 'jade_merchant',
  'story_messenger',   // the story's messenger, drawn by this id (`artId`, story.js)
  'museum_curator',   // Curator Siti, beside Archaeology's restoration bench (digsites.js)
  // Transit Road's three: Uncle Ravi, Mei Lin and Nur Aisyah (December batch 01, NP-5).
  'transit_hawker', 'transit_caretaker', 'transit_mapmaker',
  // The 52 named town residents (December artwork part 2, TF-01 to TF-10): their own paintings,
  // so they stop borrowing another townsperson's picture (the TOWN_RESIDENTS alias loop skips them).
  'town_changi_adeline', 'town_changi_dev', 'town_changi_jasmine', 'town_changi_noreen', 'town_changi_suresh', 'town_chinatown_aifong',
  'town_chinatown_beng', 'town_chinatown_hock', 'town_chinatown_jia_min', 'town_chinatown_xiu', 'town_kampong_faris', 'town_kampong_hana',
  'town_kampong_rahim', 'town_kampong_rani', 'town_kampong_salma', 'town_kranji_hoon', 'town_kranji_iman', 'town_kranji_jit',
  'town_kranji_muthu', 'town_kranji_nasreen', 'town_marina_celia', 'town_marina_imran', 'town_marina_jolene', 'town_marina_maya',
  'town_marina_wei', 'town_punggol_elaine', 'town_punggol_fen', 'town_punggol_han', 'town_punggol_meena', 'town_punggol_samir',
  'town_rift_esme', 'town_rift_halimah', 'town_rift_idris', 'town_rift_linette', 'town_rift_yusuf', 'town_temasek_farah',
  'town_temasek_meiqi', 'town_temasek_ming', 'town_temasek_prakash', 'town_temasek_suraya', 'town_transit_arun', 'town_transit_daniel',
  'town_transit_leena', 'town_transit_mala', 'town_transit_suhana', 'town_ubin_aminah', 'town_ubin_hassan', 'town_ubin_kenny',
  'town_ubin_lina', 'town_ubin_mariam', 'town_ubin_salleh', 'town_ubin_siew',
]);
// Newer townsfolk borrow another's picture, recoloured, until their own art
// arrives (remove the line when the file is added).
const TOWN_ALIAS = {};
const TOWN_TINT = {};
// A region quest giver without a picture of their own borrows one the same way (regionQuests.js).
for (const [id, g] of Object.entries(REGION_GIVERS)) if (!TOWN_ART.has(id)) { TOWN_ALIAS[id] = g.art; TOWN_TINT[id] = g.tint; }
// A living-world resident without a picture of their own wears the one they borrow (`art`).
for (const [id, r] of Object.entries(RESIDENTS)) if (!TOWN_ART.has(id) && TOWN_ART.has(r.art)) TOWN_ALIAS[id] = r.art;
for (const [id, r] of Object.entries(TOWN_RESIDENTS)) if (!TOWN_ART.has(id)) { TOWN_ALIAS[id] = r.art; TOWN_TINT[id] = r.tint; }
const townFile = (id) => (TOWN_ART.has(id) ? id : TOWN_ALIAS[id] || null);
// Keep a resident's new portrait and idle layers together in the offline cache.
const REPAINTED_TOWN_ART = new Set(['banker', 'guide', 'hawker', 'pest_officer', 'shopkeeper', 'skills_tutor']);
// (The A-Worthling's picture became a copy of the Merchant's in December 2026.)
// (The Duellist, every hired mercenary's look, took up a feathered tricorn.)
const townArtRevision = (id) => Object.hasOwn(OVERSEAS_RESIDENTS, id) || id === 'life_lucky'
  ? '?v=port-mascot' : REPAINTED_TOWN_ART.has(id) ? '?v=3' : id === 'aworthling' ? '?v=merchant' : id === 'mercenary_duellist' ? '?v=tricorn' : '';
export const townArtSrc = (id) => TOWN_ART.has(id) ? `assets/creatures/townsfolk/${id}.webp${townArtRevision(id)}` : null;
export function townPortrait(id) {
  const src = townArtSrc(townFile(id));
  return src ? { src, filter: TOWN_ART.has(id) ? '' : TOWN_TINT[id] || '' } : null;
}
const _townImg = new SourceArtCache({ release: releaseActorLights });
function townImage(id, priority = 'high') {
  const file = townFile(id);
  const hit = _townImg.get(file);
  if (hit) return hit;
  const src = townArtSrc(file);
  if (!src || typeof Image === 'undefined') return null;
  return scenePicture(_townImg, file, src, priority);
}
export const townArt = () => new Set(TOWN_ART);
// ---------------- Creature animation ----------------
// The painted monsters and bosses are single pictures, so they are brought to
// life by moving and stretching the whole sticker about its feet (y = 13).
const FLOATERS = new Set(['ghost', 'wisp', 'bat', 'jellyfish', 'insect']);
// Some species use an archetype for combat but have a different body plan.
const FAMILY_MOTION = {
  my_jetty_roller: { puppet: 'wings' },
  my_resin_stag: { puppet: 'scuttle', grounded: true },
  batik_sunbird: { puppet: 'wings' },
  lantern_snail: { puppet: 'slither', grounded: true },
  rainveil_colugo: { puppet: 'wings' },
  jade_leaf_insect: { puppet: 'scuttle', grounded: true },
  monsoon_kite: { puppet: 'wings' },
  moonvine_empress: { puppet: 'slither' },
  weaver_ant: { puppet: 'scuttle', grounded: true },
  kopitiam_cockroach: { puppet: 'legs', grounded: true },
  paddy_locust: { puppet: 'legs', grounded: true },
  colugo: { puppet: null },
  giant_clam: { puppet: null },
};
export const creatureFloats = (sprite, family) => FLOATERS.has(sprite) && !FAMILY_MOTION[family]?.grounded;
const FEET = 13;
// The attack lunge eases across a swing that restarts part-way (poseBlend.js).
const blendCreature = poseBlender();
const CREATURE_BLEND = ['dx', 'rot', 'sx', 'sy'];
const _lunge = { dx: 0, rot: 0, sx: 0, sy: 0 };
const _creatureGait = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
function creaturePose(c, opts, t, seed) {
  const ak = opts.attackK ?? -1;
  const damage = opts.partArt?.marks;
  const floats = creatureFloats(opts.sprite, opts.family);
  const motion = creatureKinetics(opts.sprite, opts.family, CREATURE_RIGS[artFamilyOf(opts)]?.plan, opts.boss);
  let { dx, dy, rot, sx, sy } = creatureGait(opts, t, seed, motion, floats, _creatureGait);
  const m = opts.move ?? (opts.moving ? 1 : 0);
  const quiet = opts.calm || opts.still;
  // Light bodies hop. Heavy ones get a small shift in the shoulders, and
  // things rooted in place don't spring away from their feet.
  if (!floats && ak < 0 && !quiet && !opts.low && !opts.trim && !opts.windup && !(opts.castK > 0) && m < .99) {
    const idle = (1 - m) * Math.min(1, motion.lift / 2);
    const hop = fidget(t, seed) * idle, land = fidgetLand(t, seed) * idle;
    dy -= hop * 1.8; sy += hop * .045 - land * .05; sx += land * .035 - hop * .03;
  }
  // Asleep, or a little idle habit of its own (sniffing, grazing, basking: creaturelife.js).
  const lp = ak < 0 && opts.entity ? lifePose(opts.entity, t) : null;
  if (lp) { dx += lp.dx; dy += lp.dy; rot += lp.rot; sx *= lp.sx; sy *= lp.sy; }
  const a = _lunge;
  a.dx = 0; a.rot = 0; a.sx = 0; a.sy = 0;
  const b = swingBeats(ak);
  if (b) {
    // Gather (lean back and crouch, squashed), whip into the blow (stretched
    // long toward the foe), hold it a beat, then settle with a little bump.
    // The strike peaks on the shared beat (motionkit.js), with the body's
    // slide and the hero's flinch.
    const weight = (quiet ? .57 : 1) * (damage?.[WEAPON].broken ? .56 : 1);
    const squash = .064 + motion.flex;
    a.dx = weight * (-motion.draw * b.wind + motion.reach * b.hit);
    a.rot = weight * (-.11 * b.wind + .13 * b.hit);
    a.sy = weight * squash * (-b.wind + b.hit - .42 * b.settle);
    a.sx = -a.sy * .68;
  }
  blendCreature(opts.entity, a, t, ak, CREATURE_BLEND);
  dx += a.dx; rot += a.rot; sx += a.sx; sy += a.sy;
  // Trembling as a heavy blow charges, harder as it nears, and sinking back
  // into a crouch, gathering itself (eased back out as the blow is let go).
  if (opts.windup && !quiet && !opts.low && !opts.trim) dx += Math.sin(t * 0.06) * 0.8 * (opts.windAge >= 0 ? telegraphShake(opts.windAge) : 1);
  const cr = telegraphCrouch(opts.entity, !!opts.windup, opts.windAge, t);
  if (cr > 0) {
    const brace = cr * (quiet ? .68 : 1);
    dx -= 2.2 * brace; rot -= .07 * brace; sy -= .10 * brace; sx += .063 * brace;
  }
  if (opts.hurt > 0) {   // flinch when struck: a shudder and a stagger back, easing out
    const hk = flinch(opts.hurt) * (opts.boss ? .7 : 1);
    dx += Math.sin(t * 0.11) * hk * (quiet || opts.low || opts.trim ? 0 : 1.8) - hk * 1.5;
    rot -= hk * (quiet ? .032 : .075);
  }
  if (opts.castK > 0) {
    if (opts.boss) {
      const gain = (quiet ? .42 : 1) * (damage?.[SOURCE].broken ? .6 : 1);
      const release = bossRelease(opts.castK) * gain, recoil = bossRecoil(opts.castK) * gain;
      dx += release * 2.3 - recoil * 1.65;
      dy -= release * 1.9;
      rot -= release * .066 - recoil * .033;
      sy *= 1 + release * .11 - recoil * .037;
      sx *= 1 - release * .045 + recoil * .025;
    } else {
      // For ground-attacking monsters this timer marks preparation; tile
      // warnings carry the actual release. Pull up and gather over the feet.
      const gather = Math.sin(opts.castK * Math.PI) * (quiet ? .53 : 1);
      dx -= 1.2 * gather; rot -= .056 * gather; sy *= 1 + .057 * gather;
    }
  }
  c.translate(dx, dy + FEET); c.rotate(rot); c.scale(sx, sy);
  if (opts.partArt?.plan.count) breakPose(c, opts.partArt, quiet);
  c.translate(0, -FEET);
}
// A boss's signature move: a burst of its ability colour from the ground up.
function castBurst(c, k, col, detail, calm, boss) {
  const glow = Math.sin(k * Math.PI);
  const a = boss ? bossRelease(k) * .76 + glow * .24 : glow;
  const r = calm ? 20 : 9 + (1 - (1 - k) ** 2) * 22;
  c.save();
  if (detail && !calm) {
    fxGlow(c, 0, FEET, r * 1.16, r * 0.51, col, a * 0.58);
    fxGlow(c, 0, FEET - r * 0.9, r * 0.65, r * 1.23, col, a * 0.46);
  }
  fxRing(c, 0, FEET, r, r * 0.37, col, 2.5, a * 0.88, detail && !calm);
  if (detail && !calm) {
    c.globalAlpha *= a * 0.65;
    c.strokeStyle = '#fff1ca'; c.lineWidth = 1.3; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const ang = i * Math.PI * 0.4 + k * 1.4;
      const x = Math.cos(ang) * r * 0.89, y = FEET + Math.sin(ang) * r * 0.31 - k * 24;
      c.moveTo(x, y); c.lineTo(x * 1.05, y - 4 - k * 6);
    }
    c.stroke();
  }
  c.restore();
}
// A flat-colour copy of a sticker's silhouette, for hit and charge flashes.
const _tints = new WeakMap();   // let the tint go when its sticker leaves the cache
function monsterTint(sticker, col) {
  const key = sticker;
  let m = _tints.get(key);
  if (!m) { m = {}; _tints.set(key, m); }
  if (m[col]) return m[col];
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = sticker.width; cv.height = sticker.height;
  const g = cv.getContext('2d'); if (!g) return null;
  g.drawImage(sticker, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height);
  m[col] = cv;
  return cv;
}

// ---------------- Rigged bosses ----------------
// A few showpiece bosses are cut into layers (assets/creatures/bosses/rig/<id>_<part>.webp,
// all on one shared 320px canvas) so their parts move on their own. `piv` is each
// part's joint as a fraction of the canvas; `swing(t, o)` gives its angle in radians.
const ease = (x) => 1 - (1 - x) * (1 - x);
// The shared beats of a blow (motionkit.js): every rig's limbs land together.
const atkPhase = swingBeats;
// Walking legs for four-legged species rigs: diagonal pairs swing together
// (near-front with far-back), in step with the ground covered, settling as it stops (creatureRigs.js).
const leg = (pair, amp = 0.42) => stride(pair, amp);
const RIGS = {
  // The neck and striking joint are cut to each painting. Short arcs keep
  // the pieces seated during the wind-up and follow-through.
  ...Object.fromEntries(Object.entries(SUMMIT_JOINTS).map(([id, [neck, joint]]) => [
    id, bossRig(id, {
      order: ['base', 'limb', 'head'], amp: { head: .62, limb: .32 },
      piv: { base: [.5, .8], head: neck.map(n => n / 100), limb: joint.map(n => n / 100) },
    }),
  ])),
  // Monster species with moving parts (assets/creatures/species/rig/<family>_<part>.webp).
  rat: {
    kind: 'species', fit: 1,
    order: ['tail', 'back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    parts: {
      tail: { piv: [0.2333, 0.8444], swing: (t, o) => Math.sin(travelPhase(t, o.walk, .005, .012)) * (.10 + .06 * (o.move ?? (o.moving ? 1 : 0))) + followThrough(o, .20) },
      back_far: { piv: [0.4389, 0.775], swing: leg(1) },
      front_far: { piv: [0.6889, 0.7833], swing: leg(0) },
      back_near: { piv: [0.325, 0.7778], swing: leg(0) },
      front_near: { piv: [0.5111, 0.7861], swing: leg(1) },
      head: { piv: [0.5611, 0.7], swing: (t, o) => {
        const m = o.move ?? (o.moving ? 1 : 0);   // a sniffing nod, in step when walking; a snap forward to bite
        const rest = Math.sin(gaitPhase(t, o, 0.022)) * 0.05 * m + Math.sin(t * 0.004) * 0.035 * (1 - m);
        return strikeFrom(atkPhase(o.attackK ?? -1), rest, 0.12, -0.16);
      } },
    },
  },
  eternal_wyrm: {
    order: ['tail', 'claw', 'base', 'head'],
    parts: {
      tail: { piv: [0.4152, 0.7822], swing: (t, o) => Math.sin(travelPhase(t, o.walk, .0045, .009)) * .12 + followThrough(o, .19) },
      claw: { piv: [0.6989, 0.6441], swing: (t, o) => strikeFrom(atkPhase(o.attackK ?? -1), Math.sin(t * 0.0035 + 1) * 0.05, -0.14, 0.12) },
      head: { piv: [0.4571, 0.3255], swing: (t, o) => {
        const roar = (-.10 * bossRelease(o.castK) + .05 * bossRecoil(o.castK) + .045 * bossBrace(o.windAge)) * (o.calm ? .48 : 1);
        return strikeFrom(atkPhase(o.attackK ?? -1), Math.sin(t * .0021) * .035, -.06, .07) + roar;
      } },
    },
  },
  // The species and bosses cut from the animation-parts sheets (see creatureRigs.js).
  ...CREATURE_RIGS,
  // Boss rigs D7 (RB61–RB66): measured from the parts sheets like creatureRigs.js, with its boss motions.
  // RB61: the crown is baked onto both heads so it stays on when he roars.
  singa_of_temasek: bossRig('singa_of_temasek', { fit: 0.846,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { tail: [0.1204, 0.8745], limb2: [0.2372, 0.8086], base: [0.4013, 0.8498], limb: [0.5728, 0.7263], head: [0.4378, 0.6481], head_roar: [0.4378, 0.6481], limb_strike: [0.5728, 0.7263] } }),
  // RB62: the arm under the boulder heaves it; the sash is the "tail" and hangs in front (no striking picture: the draft threw it backwards).
  spirit_of_badang: bossRig('spirit_of_badang', { fit: 0.922, amp: { limb: 0.5 },
    order: ['limb2', 'base', 'tail', 'limb', 'head'],
    piv: { limb2: [0.728, 0.5381], base: [0.546, 0.6722], tail: [0.6317, 0.6969], limb: [0.372, 0.5691], head: [0.6129, 0.5299], head_roar: [0.6129, 0.5299] } }),
  // RB63: the "limb" is paw, pestle and mortar in one, so it only rocks; the jade crest is baked onto both heads.
  jade_moon_hare: bossRig('jade_moon_hare', { fit: 0.809, amp: { limb: 0.25 },
    order: ['base', 'limb2', 'limb', 'head'],
    piv: { base: [0.4558, 0.8399], limb2: [0.2762, 0.8399], limb: [0.7252, 0.9539], head: [0.5905, 0.5768], head_roar: [0.5905, 0.5768], limb_strike: [0.7252, 0.9539] } }),
  // RB64: the wings are the limbs; the tiara is baked onto both heads (no striking picture: the draft wing faced the wrong way).
  celestial_garuda: bossRig('celestial_garuda', { fit: 0.698,
    order: ['tail', 'limb2', 'limb', 'base', 'head'],
    piv: { tail: [0.3665, 0.8245], limb2: [0.7052, 0.5781], limb: [0.4104, 0.6033], base: [0.5657, 0.8245], head: [0.5657, 0.5982], head_roar: [0.5657, 0.5982] } }),
  // RB65: the far wing is the near wing mirrored (the draft drew it facing the wrong way).
  fenghuang: bossRig('fenghuang', { fit: 0.758,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { tail: [0.4359, 0.6975], limb2: [0.7702, 0.5576], base: [0.6009, 0.7381], limb: [0.5586, 0.5688], head: [0.6263, 0.5576], head_roar: [0.6263, 0.5576], limb_strike: [0.5586, 0.5688] } }),
  // RB66: front and hind paws; the coil and antlers stay on the body and head.
  jade_dragon: bossRig('jade_dragon', { fit: 0.721,
    order: ['limb2', 'base', 'limb', 'head'],
    piv: { limb2: [0.2455, 0.8073], base: [0.5171, 0.7533], limb: [0.7787, 0.8515], head: [0.6177, 0.6061], head_roar: [0.6177, 0.6061], limb_strike: [0.7787, 0.8515] } }),
  // Boss rigs D4 (RB31–RB40): measured from the parts sheets like D7, with the shared boss motions.
  shadow_sovereign: bossRig('shadow_sovereign', { fit: 0.830, amp: { tail: 0.5 },
    order: ['limb2', 'base', 'limb', 'head', 'tail', 'gem'],
    piv: { base: [0.5095, 0.8054], head: [0.5126, 0.621], limb: [0.506, 0.8028], limb2: [0.5978, 0.7856], tail: [0.5097, 0.6936], gem: [0.5198, 0.2055], head_roar: [0.5126, 0.621], limb_strike: [0.506, 0.8028] } }),
  coral_leviathan: bossRig('coral_leviathan', { fit: 0.796,
    order: ['limb2', 'base', 'tail', 'limb', 'head', 'gem'],
    piv: { base: [0.5452, 0.6373], head: [0.5249, 0.5684], limb: [0.3737, 0.7276], limb2: [0.7398, 0.8719], tail: [0.3208, 0.5748], gem: [0.4466, 0.3622], head_roar: [0.5249, 0.5684], limb_strike: [0.3737, 0.7276] } }),
  jembalang_lord: bossRig('jembalang_lord', { fit: 0.776,
    order: ['limb2', 'base', 'limb', 'head'],
    piv: { base: [0.4567, 0.5228], head: [0.4805, 0.5042], limb: [0.3851, 0.5422], limb2: [0.6715, 0.6201], head_roar: [0.4805, 0.5042], limb_strike: [0.3851, 0.5422] } }),
  changi_phantom: bossRig('changi_phantom', { fit: 0.907, amp: { tail: 0.6 },
    order: ['tail', 'limb2', 'head', 'base', 'limb'],
    piv: { base: [0.5245, 0.6571], head: [0.5251, 0.553], limb: [0.3733, 0.6436], limb2: [0.6871, 0.6472], tail: [0.5291, 0.7686], head_roar: [0.5251, 0.553], limb_strike: [0.3733, 0.6436] } }),
  demon_lord: bossRig('demon_lord', { fit: 0.775, amp: { tail: 0.5 },
    order: ['limb2', 'base', 'tail', 'limb', 'head', 'gem'],
    piv: { base: [0.5093, 0.7159], head: [0.5178, 0.5627], limb: [0.4527, 0.7661], limb2: [0.6595, 0.8237], tail: [0.5117, 0.6512], gem: [0.5295, 0.1869], head_roar: [0.5178, 0.5627], limb_strike: [0.4527, 0.7661] } }),
  // RB36: a coiled snake with no limbs; the far-coil draft did not line up with cell 1, so it is left out.
  krait_matriarch: bossRig('krait_matriarch', { fit: 0.851,
    order: ['tail', 'head', 'base', 'gem'],
    piv: { base: [0.4907, 0.7154], head: [0.4941, 0.7152], tail: [0.2892, 0.488], gem: [0.612, 0.1706], head_roar: [0.4941, 0.7152] } }),
  // RB37: the head, arm and crown drafts were drawn smaller than cell 1 and re-fitted by hand.
  pulau_hantu_djinn: bossRig('pulau_hantu_djinn', { fit: 0.948, amp: { tail: 0.35 },
    order: ['tail', 'limb', 'base', 'limb2', 'head', 'gem'],
    piv: { base: [0.4732, 0.5834], head: [0.5782, 0.4019], limb: [0.6044, 0.5077], limb2: [0.3954, 0.4032], tail: [0.4636, 0.5968], gem: [0.697, 0.225], head_roar: [0.5782, 0.4019], limb_strike: [0.6044, 0.5077] } }),
  // RB38: the far wing is the near wing's draft mirrored; the far-wing draft did not line up with cell 1.
  the_garuda: bossRig('the_garuda', { fit: 0.787,
    order: ['tail', 'limb2', 'limb', 'base', 'head', 'gem'],
    piv: { base: [0.5523, 0.7461], head: [0.5563, 0.5762], limb: [0.4056, 0.6135], limb2: [0.6203, 0.6416], tail: [0.3498, 0.7642], gem: [0.5648, 0.273], head_roar: [0.5563, 0.5762], limb_strike: [0.4056, 0.6135] } }),
  // RB39: the lantern is the striking limb.
  bukit_brown_revenant: bossRig('bukit_brown_revenant', { fit: 0.816,
    order: ['base', 'limb2', 'limb', 'head'],
    piv: { base: [0.4694, 0.7215], head: [0.4708, 0.6554], limb: [0.6784, 0.6821], limb2: [0.4048, 0.7425], head_roar: [0.4708, 0.6554], limb_strike: [0.6784, 0.6821] } }),
  // RB40: the far fist was placed by hand; the draft's sat over the chest.
  rune_golem: bossRig('rune_golem', { fit: 0.770,
    order: ['base', 'limb2', 'limb', 'head', 'gem'],
    piv: { base: [0.5265, 0.5445], head: [0.6343, 0.3373], limb: [0.3272, 0.5521], limb2: [0.6932, 0.5342], gem: [0.6314, 0.7148], head_roar: [0.6343, 0.3373], limb_strike: [0.3272, 0.5521] } }),
  // end of boss rigs D4
  // Boss rigs D5 (RB41–RB50): measured from the parts sheets like D7, with the shared boss motions.
  // RB41: head only: the sheet's arms are slices of the ring sash and tear the trunk when they swing.
  supertree_guardian: bossRig('supertree_guardian', { fit: 0.872,
    order: ['base', 'head'],
    piv: { base: [0.4895, 0.7512], head: [0.4925, 0.6315], head_roar: [0.4925, 0.6315] } }),
  langsuir_matriarch: bossRig('langsuir_matriarch', { fit: 0.811, amp: { tail: 0.4 },
    order: ['tail', 'limb2', 'head', 'base', 'limb', 'gem'],
    piv: { base: [0.4876, 0.7896], head: [0.3944, 0.6566], limb: [0.4563, 0.7875], limb2: [0.5621, 0.7385], tail: [0.4876, 0.7894], gem: [0.5121, 0.2328], head_roar: [0.3944, 0.6566], limb_strike: [0.4563, 0.7875] } }),
  sentosa_megalodon: bossRig('sentosa_megalodon', { fit: 0.778,
    order: ['tail', 'base', 'limb2', 'limb', 'head'],
    piv: { base: [0.5398, 0.57], head: [0.5285, 0.4883], limb: [0.4813, 0.6282], limb2: [0.4345, 0.209], tail: [0.2187, 0.5613], head_roar: [0.5285, 0.4883], limb_strike: [0.4813, 0.6282] } }),
  // RB44: head, leg and tail drafts were re-fitted by hand.
  dragon_kiln_wyrm: bossRig('dragon_kiln_wyrm', { fit: 0.789,
    order: ['tail', 'limb', 'base', 'limb2', 'head'],
    piv: { base: [0.6137, 0.6598], head: [0.6346, 0.4022], limb: [0.6128, 0.6588], limb2: [0.5318, 0.5295], tail: [0.4918, 0.7275], head_roar: [0.6346, 0.4022], limb_strike: [0.6128, 0.6588] } }),
  // RB45: every moving part was re-fitted; the draft placed them on the wrong side of the body.
  shadow_panther: bossRig('shadow_panther', { fit: 0.820,
    order: ['tail', 'limb2', 'limb', 'base', 'head', 'gem'],
    piv: { base: [0.4936, 0.6949], head: [0.6809, 0.493], limb: [0.7046, 0.7612], limb2: [0.429, 0.7445], tail: [0.4272, 0.517], gem: [0.8147, 0.2968], head_roar: [0.6809, 0.493], limb_strike: [0.7046, 0.7612] } }),
  duyung_queen: bossRig('duyung_queen', { fit: 0.903, strikeJoin: -0.35,
    order: ['tail', 'limb2', 'limb', 'base', 'head', 'gem'],
    piv: { base: [0.5373, 0.6687], head: [0.4853, 0.5777], limb: [0.7111, 0.6825], limb2: [0.6049, 0.5143], tail: [0.553, 0.6942], gem: [0.5522, 0.2087], head_roar: [0.4853, 0.5777], limb_strike: [0.7111, 0.6825] } }),
  coney_behemoth: bossRig('coney_behemoth', { fit: 0.790,
    order: ['tail', 'limb2', 'limb', 'base', 'head', 'gem'],
    piv: { base: [0.4705, 0.6856], head: [0.5079, 0.639], limb: [0.4626, 0.6866], limb2: [0.4615, 0.6901], tail: [0.219, 0.5285], gem: [0.4163, 0.741], head_roar: [0.5079, 0.639], limb_strike: [0.4626, 0.6866] } }),
  orang_minyak: bossRig('orang_minyak', { fit: 0.996, amp: { tail: 0.4 },
    order: ['limb2', 'base', 'tail', 'limb', 'head', 'gem'],
    piv: { base: [0.6124, 0.7033], head: [0.6782, 0.4485], limb: [0.6123, 0.7033], limb2: [0.608, 0.6992], tail: [0.5536, 0.6617], gem: [0.6996, 0.1738], head_roar: [0.6782, 0.4485], limb_strike: [0.6123, 0.7033] } }),
  great_argus_monarch: bossRig('great_argus_monarch', { fit: 0.782, amp: { tail: 0.5 },
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.6569, 0.6904], head: [0.7241, 0.5788], limb: [0.6493, 0.6805], limb2: [0.657, 0.6904], tail: [0.6401, 0.6294], gem: [0.686, 0.2378], head_roar: [0.7241, 0.5788], limb_strike: [0.6493, 0.6805] } }),
  kusu_tortoise: bossRig('kusu_tortoise', { fit: 0.841,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.4401, 0.5476], head: [0.7031, 0.5734], limb: [0.6869, 0.6995], limb2: [0.4215, 0.5767], tail: [0.3953, 0.6598], head_roar: [0.7031, 0.5734], limb_strike: [0.6869, 0.6995] } }),
  // end of boss rigs D5
  // Boss rigs D6 (RB51–RB60): measured from the parts sheets like D7, with the shared boss motions.
  harimau_jadian: bossRig('harimau_jadian', { fit: 0.759,
    order: ['tail', 'limb', 'base', 'limb2', 'head'],
    piv: { base: [0.4209, 0.6409], head: [0.5197, 0.4688], limb: [0.6812, 0.6669], limb2: [0.4998, 0.6806], tail: [0.207, 0.5516], head_roar: [0.5197, 0.4688], limb_strike: [0.6812, 0.6669] } }),
  // RB53: the far hand was placed by hand.
  bunian_queen: bossRig('bunian_queen', { fit: 0.852, amp: { tail: 0.4 },
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4956, 0.6194], head: [0.5025, 0.553], limb: [0.4954, 0.6195], limb2: [0.5115, 0.5937], tail: [0.4921, 0.6787], gem: [0.5087, 0.2076], head_roar: [0.5025, 0.553], limb_strike: [0.4954, 0.6195] } }),
  typhoon_mother: bossRig('typhoon_mother', { fit: 0.798, amp: { tail: 0.4 },
    order: ['tail', 'limb2', 'limb', 'base', 'head', 'gem'],
    piv: { base: [0.5006, 0.4942], head: [0.5007, 0.4912], limb: [0.4879, 0.6012], limb2: [0.5266, 0.6999], tail: [0.5306, 0.6098], gem: [0.4728, 0.3602], head_roar: [0.5007, 0.4912], limb_strike: [0.4879, 0.6012] } }),
  void_eel_leviathan: bossRig('void_eel_leviathan', { fit: 0.813,
    order: ['tail', 'limb2', 'limb', 'base', 'head'],
    piv: { base: [0.4822, 0.5574], head: [0.4519, 0.5247], limb: [0.5764, 0.718], limb2: [0.3553, 0.5773], tail: [0.6309, 0.1053], head_roar: [0.4519, 0.5247], limb_strike: [0.5764, 0.718] } }),
  rift_tyrant: bossRig('rift_tyrant', { fit: 0.788,
    order: ['tail', 'base', 'limb2', 'limb', 'head'],
    piv: { base: [0.4502, 0.6093], head: [0.4705, 0.5601], limb: [0.5142, 0.6924], limb2: [0.5285, 0.6892], tail: [0.3448, 0.5938], head_roar: [0.4705, 0.5601], limb_strike: [0.5142, 0.6924] } }),
  tuas_crane_colossus: bossRig('tuas_crane_colossus', { fit: 0.791,
    order: ['tail', 'limb2', 'limb', 'base', 'head'],
    piv: { base: [0.4988, 0.5069], head: [0.4988, 0.5068], limb: [0.6123, 0.6686], limb2: [0.2866, 0.6703], tail: [0.5257, 0.3052], head_roar: [0.4988, 0.5068], limb_strike: [0.6123, 0.6686] } }),
  drowned_admiral: bossRig('drowned_admiral', { fit: 0.886, amp: { tail: 0.5 },
    order: ['tail', 'limb', 'base', 'limb2', 'head'],
    piv: { base: [0.4797, 0.6831], head: [0.5567, 0.4796], limb: [0.6414, 0.5832], limb2: [0.3875, 0.5975], tail: [0.4796, 0.6831], head_roar: [0.5567, 0.4796], limb_strike: [0.6414, 0.5832] } }),
  // RB59: the far hand was placed by hand on the throne arm; the hair is the tail and barely stirs.
  jenglot_sovereign: bossRig('jenglot_sovereign', { fit: 0.849, amp: { tail: 0.35 },
    order: ['tail', 'limb2', 'limb', 'gem', 'base', 'head'],
    piv: { base: [0.4574, 0.6476], head: [0.4098, 0.5999], limb: [0.4574, 0.6473], limb2: [0.6852, 0.6122], tail: [0.4551, 0.6484], gem: [0.5315, 0.1994], head_roar: [0.4098, 0.5999], limb_strike: [0.4574, 0.6473] } }),
  todak_king: bossRig('todak_king', { fit: 0.879, amp: { tail: 0.15 },
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4092, 0.5963], head: [0.4866, 0.4723], limb: [0.3688, 0.5164], limb2: [0.2881, 0.5393], tail: [0.4377, 0.7323], gem: [0.5039, 0.1878], head_roar: [0.4866, 0.4723], limb_strike: [0.3688, 0.5164] } }),
  // end of boss rigs D6
};
// Limit the number of complete layered sets even during rapid travel.
// Releasing a set also frees its ink crops and cancels queued conversions.
const _rigImg = new SourceArtCache({ limit: 128, layered: true, release: entry => releaseRigArt(entry.imgs) });
const rigDir = (kind) => (kind === 'species' ? 'species/rig' : kind === 'town' ? 'townsfolk/idle' : 'bosses/rig');
// Every layer file a rig uses: its drawn parts plus alternate pictures (open mouth, blink...).
const rigFiles = (rig) => rig.files || rig.order;
// A layer in: a loaded picture, or the smaller bitmap a phone swapped it for.
const layerReady = (p) => p.complete !== false && (p.naturalWidth || p.width) > 0;
// A phone decodes a monster's parts smaller (rigink.js SMALL_RIG_PARTS). A
// boss drawn on its species' parts (`full`) is three times the size, so it
// keeps the full pictures, as a set of its own; elsewhere there is one set.
function rigLayers(id, rig = RIGS[id], full = false) {
  if (!rig || typeof Image === 'undefined') return null;
  const small = SMALL_RIG_PARTS && rig.kind === 'species';
  const key = small && full ? `${id}|full` : id;
  let entry = _rigImg.get(key);
  if (!entry) {
    const revision = rig.kind === 'town' ? townArtRevision(id) : monsterArtRevision(id);
    const imgs = Object.fromEntries(rigFiles(rig).map((n) => {
      const img = new Image();
      img.src = `assets/creatures/${rigDir(rig.kind)}/${id}_${n}.webp${revision}`;
      return [n, img];
    }));
    _rigImg.set(key, entry = { imgs, ready: false, shrinking: 0 }, 0);
    for (const [n, img] of Object.entries(imgs)) {
      _rigImg.include(key, img);
      // Once in, the part is swapped for a copy decoded off the main thread
      // (smaller on a phone, except in a boss's own full set) and the picture
      // let go. The set waits for every swap, so its fit and ink outlines are
      // only ever worked out from the pictures it keeps.
      entry.shrinking++;
      shrinkRigPart(img, (copy) => {
        if (copy && !_rigImg.replace(key, entry, img, copy)) return copy.close();   // (retired meanwhile)
        if (copy) entry.imgs[n] = copy;
        entry.shrinking--;
      }, small && !full);
    }
  }
  entry.ready ||= !entry.shrinking && rigFiles(rig).every((n) => layerReady(entry.imgs[n]));
  return entry.ready ? entry.imgs : null;
}

// A long route can visit hundreds of different rigs, each with several
// decoded layers. Retire a few cold entries at a time during spare frames.
// Use the bake timer to schedule work, but age entries by active play time.
// Switching windows must not force the scene to rebuild on the next frame.
const releaseBitmap = entry => {
  releaseActorLights(entry.img);
  entry.img.close?.();
};
let nextTrimAt = 0;
export function trimSpriteArt(compact, spare) {
  const now = bakeBudget.at;
  // A struggling device may have no spare frames for minutes. In that case
  // retire only one entry per cache after allowing three seconds of grace.
  if (now < nextTrimAt || (!spare && now < nextTrimAt + 3000)) return;
  nextTrimAt = now + 2000;
  const age = compact ? 60000 : 150000;
  const budget = spare ? 8 : 1;
  _rigImg.trim(age, spare ? 3 : 1);
  _stickers.trim(age, budget);
  _bitmaps.trim(age, budget);
  _townFrames.trim(age, budget);
}
export const rigIds = () => Object.keys(RIGS);
export const rigParts = (id) => RIGS[id] && [...rigFiles(RIGS[id])];
export const rigKind = (id) => {
  const rig = RIGS[FIELD_BOSS_RIG[id] || id];
  return rig && (rig.kind || 'boss');
};
// A rig's drawn layers (back to front) and its fit against the still picture (for tests and tools).
export const rigInfo = (id) => RIGS[id] && { kind: RIGS[id].kind || 'boss', fit: RIGS[id].fit || 1, order: [...RIGS[id].order] };
// A part's joint (fraction of the layer canvas); an alternate picture turns about its part's joint.
export const rigPivot = (id, n) => RIGS[id] && (RIGS[id].parts[n] || Object.values(RIGS[id].parts).find((p) => p.alt === n))?.piv;
// Townsfolk with idle parts, and the layer files each one ships.
export const townIdleIds = () => Object.keys(TOWN_IDLE);
export const townIdleParts = (id) => TOWN_IDLE[id] && Object.keys(TOWN_IDLE[id].piv);
const _rigFrames = new Map();   // one scratch pair per density tier
const _rigBox = { x0: 0, y0: 0, x1: 0, y1: 0 };   // the area the posed layers cover (reused each frame)
const RIG_RES = 6;   // one showpiece boss at a time, so it can afford a sharper canvas than the cached stickers
const SPECIES_RIG_RES = 3;   // a pack of monsters can be on screen at once, so theirs is lighter
// Grow `box` (local units) by a layer's rectangle turned by `a` and scaled by
// `s` about (px, py): the scratch canvas only copies and tints that much.
function growRigBox(box, x0, y0, w, h, px, py, a, s, shift = 0) {
  const co = Math.cos(a) * s, si = Math.sin(a) * s;
  for (let i = 0; i < 4; i++) {
    const dx = (i & 1 ? x0 + w : x0) - px, dy = (i & 2 ? y0 + h : y0) - py;
    const x = px + co * dx - si * dy, y = py + si * dx + co * dy + shift;
    if (x < box.x0) box.x0 = x;
    if (x > box.x1) box.x1 = x;
    if (y < box.y0) box.y0 = y;
    if (y > box.y1) box.y1 = y;
  }
}
// Each layer, posed for this frame, onto `g` (the screen or the scratch canvas),
// noting the area the posed layers cover in `box` when one is given. With
// `res`, each layer's navy copy goes down first in the same pose, so the body
// gets the stickers' ink line round its outside (rigink.js).
// Each part is posed once (its swing worked out once, not once a pass) and
// drawn with one setTransform from the matrix it already stands in, rather
// than a save, three or four transform steps and a restore round each
// drawImage: a pack of rigged monsters on screen made thousands of those calls
// a frame. The matrix is the one the steps built, so the picture is the same.
const _rigPose = { img: [], k: [], m: new Float64Array(6 * 12), gr: new Float64Array(12), a: new Float64Array(12), shift: new Float64Array(12) };
export function drawRigParts(g, rig, imgs, opts, t, x0, y0, w, h, box = null, res = 0, lightFace = 1, sprites = null, marks = null) {
  const order = rig.order, n = order.length, P = _rigPose;
  if (n > P.a.length) { P.m = new Float64Array(n * 6); P.gr = new Float64Array(n); P.a = new Float64Array(n); P.shift = new Float64Array(n); }
  const carry = beginCreatureRigCarry(rig, opts, t);
  const M = P.m;
  // The matrix the monster stands in. (A context that can't say, as some
  // tools' stand-ins can't, gets each part's own matrix applied over it.)
  const B = g.getTransform ? g.getTransform() : null;
  const ba = B ? B.a : 1, bb = B ? B.b : 0, bc = B ? B.c : 0, bd = B ? B.d : 1, be = B ? B.e : 0, bf = B ? B.f : 0;
  const sharp = B && !opts.low && !opts.trim, bakedDensity2 = res * res;
  for (let i = 0; i < n; i++) {
    const name = order[i], part = rig.parts[name];
    // Some parts swap to another picture for a moment (a mouth opening to bite, a claw opening).
    const alternate = part?.alt && part.swap(opts, t);
    const img = alternate ? imgs[part.alt] : imgs[name];
    P.img[i] = img; P.k[i] = res > 0 ? inkPart(img, w, h, res) : null;
    // The part turned by `a` and grown by `gr` about its joint (px, py):
    // translate(px, py) rotate(a) scale(gr) translate(-px, -py), after B.
    let la = 1, lb = 0, lc = 0, ld = 1, le = 0, lf = 0, a = 0, gr = 1, shift = 0;
    if (part) {
      const px = x0 + part.piv[0] * w, py = y0 + part.piv[1] * h;
      gr = part.grow ? part.grow(t, opts) : 1;   // a crown or gem pulsing
      a = part.swing ? part.swing(t, opts) : 0;
      shift = part.shift ? part.shift(t, opts) : 0;
      if (marks && name !== 'base') {
        // Shorten the damaged joint's arc without losing the alignment
        // correction built into wide alternate strike drawings.
        for (const m of marks) if (m.broken && m.layer === name) {
          const hold = m.index === WEAPON ? .42 : m.index === SOURCE ? .58 : .81;
          const join = alternate ? part.strikeJoin || 0 : 0;
          a = join + (a - join) * hold;
          if (part.swing && m.index !== ARMOUR) a += Math.sign(m.homeX - px) * .068;
          gr = 1 + (gr - 1) * hold;
          shift *= hold;
        }
      }
      if (carry) {
        // Carry the visible angle between the alternate drawing and the
        // resting drawing. A few wide boss swings have a measured join.
        const join = alternate ? part.strikeJoin || 0 : 0;
        a = carryCreatureJoint(carry, i * 3, a - join) + join;
        gr = carryCreatureJoint(carry, i * 3 + 1, gr);
        shift = carryCreatureJoint(carry, i * 3 + 2, shift);
      }
      const co = part.swing ? Math.cos(a) : 1, si = part.swing ? Math.sin(a) : 0;
      la = co * gr; lb = si * gr; lc = -si * gr; ld = co * gr;
      le = px - la * px - lc * py; lf = py - lb * px - ld * py + shift;
    }
    if (marks) poseLayer(marks, name, alternate, la, lb, lc, ld, le, lf);
    P.a[i] = a; P.gr[i] = gr; P.shift[i] = shift;
    const o = i * 6;
    M[o] = ba * la + bc * lb; M[o + 1] = bb * la + bd * lb;
    M[o + 2] = ba * lc + bc * ld; M[o + 3] = bb * lc + bd * ld;
    M[o + 4] = ba * le + bc * lf + be; M[o + 5] = bb * le + bd * lf + bf;
  }
  for (let pass = res > 0 ? 0 : 1; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const img = P.img[i], k = P.k[i];
    if (!pass && !k) continue;
    // What this pass draws: the navy copy, the painted box of the layer, or the whole layer.
    const dx = pass ? (k && k.sw > 0 ? x0 + k.ax : x0) : x0 + k.x, dy = pass ? (k && k.sw > 0 ? y0 + k.ay : y0) : y0 + k.y;
    const dw = pass ? (k && k.sw > 0 ? k.aw : w) : k.w, dh = pass ? (k && k.sw > 0 ? k.ah : h) : k.h;
    if (box) {
      const part = rig.parts[order[i]];
      if (part) growRigBox(box, dx, dy, dw, dh, x0 + part.piv[0] * w, y0 + part.piv[1] * h, P.a[i], P.gr[i], P.shift[i]);
      else growRigBox(box, dx, dy, dw, dh, 0, 0, 0, 1);
    }
    const o = i * 6;
    let picture = pass ? img : k.cv;
    if (pass && k?.art) {
      const detailed = sharp && (M[o] ** 2 + M[o + 1] ** 2 > bakedDensity2 || M[o + 2] ** 2 + M[o + 3] ** 2 > bakedDensity2);
      const art = detailed ? detailedRigPart(img, k, bakeBudget) : k.art;
      if (sprites?.actor(art, dx, dy, dw, dh, opts.light, lightFace, M, o)) continue;
      picture = litActor(art, opts.light, lightFace);
    }
    const crop = pass && !k?.art && k?.sw > 0;
    if (crop) sprites?.flush();
    else if (!(pass && k?.art) && sprites?.draw(picture, dx, dy, dw, dh, M, o)) continue;
    if (B) g.setTransform(M[o], M[o + 1], M[o + 2], M[o + 3], M[o + 4], M[o + 5]);
    else { g.save(); g.transform(M[o], M[o + 1], M[o + 2], M[o + 3], M[o + 4], M[o + 5]); }
    if (crop) g.drawImage(img, k.sx, k.sy, k.sw, k.sh, dx, dy, dw, dh);
    else g.drawImage(picture, dx, dy, dw, dh);
    if (!B) g.restore();
  }
  if (B) g.setTransform(ba, bb, bc, bd, be, bf);
  P.img.length = 0; P.k.length = 0;   // (no pictures held between frames)
}

// A rig's drawn size (local units) and its parts' drawing resolution.
const _fits = new WeakMap();   // a rig's (loaded) pictures -> their fit, worked out once
function rigFit(id, imgs) {
  let f = _fits.get(imgs);
  if (f) return f;
  const rig = RIGS[id];
  const base = imgs[rig.order[0]];   // every layer shares one canvas size
  // (A phone's layers are smaller bitmaps, rigink.js: the same fit, from their own size.)
  const bw = base.naturalWidth || base.width, bh = base.naturalHeight || base.height;
  // Sized to cover the same area as the monster's single picture (rigink.js rigSize).
  const s = Math.min(34 / bh, 64 / bw) * (rig.fit || 1) * rigSize(id);
  f = { w: bw * s, h: bh * s, res: rig.kind === 'species' ? SPECIES_RIG_RES : RIG_RES };
  _fits.set(imgs, f);
  return f;
}
// The rig's pictures once all their ink outlines are baked (a few a frame, rigink.js inkRig), else null.
function rigInked(id, imgs) {
  if (!imgs) return null;
  const f = rigFit(id, imgs);
  return inkRig(imgs, rigFiles(RIGS[id]), f.w, f.h, f.res, bakeBudget) ? imgs : null;
}

// Draw the layers (posed for this frame): straight onto the screen, or composed
// on a scratch canvas first when the frame needs a hit flash or see-through.
function drawRig(c, id, imgs, opts, t, flash, flashCol, lightFace, tint = null) {
  const rig = RIGS[id];
  // (A rig whose canvas keeps air under the feet says where on it the creature stands.)
  const { w, h, res } = rigFit(id, imgs), x0 = -w / 2, y0 = 13.5 - h * (rig.ground || 1);
  // Most frames (no hit flash, fully opaque) the parts go straight onto the
  // screen: composing them on a scratch canvas first cost a clear and an extra
  // full copy per monster per frame. The scratch canvas is kept for a flash
  // (which needs the whole silhouette), for see-through draws, where
  // overlapping parts would otherwise show through each other, and for a
  // field form's tint (`tint`, a CSS filter: see filteredRigFrame).
  const marks = opts.partArt && placeParts(opts.partArt, id, true, x0, y0, w, h);
  if (!marks && !(flash > 0.01) && c.globalAlpha >= 0.999 && !tint) {
    c.save();
    const b0 = rig.body && rig.body(t, opts);
    if (b0) c.transform(b0.sx, 0, -b0.lean, b0.sy, 13.5 * b0.lean, 13.5 * (1 - b0.sy) + b0.dy);
    drawRigParts(c, rig, imgs, opts, t, x0, y0, w, h, null, res, lightFace, opts.sprites);
    c.restore();
    return;
  }
  opts.sprites?.flush();   // flash and transparency use a mutable scratch canvas
  const wanted = rasterDensity(c), step = wanted > 6 ? 8 : wanted > 4 ? 6 : wanted > 3 ? 4 : 3;
  // Low graphics and slow frames (governor.js) compose at the screen's own
  // detail, never above the rig's: a boss's sharper parts (RIG_RES) on a
  // phone were composed at twice to three times the pixels the screen shows,
  // over half its frames (hit flashes, see-through), then scaled back down.
  const frameRes = opts.low || opts.trim ? Math.min(res, step) : Math.max(res, step);
  let frame = _rigFrames.get(frameRes);
  if (!frame) {
    frame = { cv: stCanvas(MONSTER_BOX, frameRes), tint: null };
    _rigFrames.set(frameRes, frame);
  }
  const { cv } = frame;
  const g = cv.getContext('2d');
  // Only the area the last composition covered is cleared, and only the area
  // this one covers is copied out (and tinted for a flash): the rest of the
  // canvas is empty, and a boss's canvas is mostly air round the picture. (In
  // a profiled boss fight the boss came through here on over half the frames,
  // its hits flashing, and its pose took about a seventh of the canvas, yet
  // the whole canvas was cleared and copied each time.) Outside that area
  // both canvases are clear, so the picture is the same.
  g.setTransform(1, 0, 0, 1, 0, 0);
  const used = frame.used ||= { x: 0, y: 0, w: cv.width, h: cv.height };
  if (used.w > 0 && used.h > 0) g.clearRect(used.x, used.y, used.w, used.h);
  g.setTransform(frameRes, 0, 0, frameRes, -ST_X0 * frameRes, -ST_Y0 * frameRes);
  // Snakes, swimmers and plants also sway, bob and lean as a whole, about the ground line (creatureRigs.js BODY).
  const b = rig.body && rig.body(t, opts);
  if (b) g.transform(b.sx, 0, -b.lean, b.sy, 13.5 * b.lean, 13.5 * (1 - b.sy) + b.dy);
  const box = _rigBox;
  box.x0 = box.y0 = Infinity; box.x1 = box.y1 = -Infinity;
  drawRigParts(g, rig, imgs, opts, t, x0, y0, w, h, box, res, lightFace, null, marks);
  if (marks) paintPartDamage(g, opts.partArt, opts.calm || opts.still);
  // The posed layers' box, through the body's sway, in scratch pixels with a
  // little slack for smoothing.
  let sx0 = Infinity, sy0 = Infinity, sx1 = -Infinity, sy1 = -Infinity;
  for (let i = 0; i < 4; i++) {
    let x = i & 1 ? box.x1 : box.x0, y = i & 2 ? box.y1 : box.y0;
    if (b) { const xb = b.sx * x - b.lean * y + 13.5 * b.lean; y = b.sy * y + 13.5 * (1 - b.sy) + b.dy; x = xb; }
    x = (x - ST_X0) * frameRes; y = (y - ST_Y0) * frameRes;
    if (x < sx0) sx0 = x;
    if (x > sx1) sx1 = x;
    if (y < sy0) sy0 = y;
    if (y > sy1) sy1 = y;
  }
  const sx = Math.max(0, Math.floor(sx0) - 2), sy = Math.max(0, Math.floor(sy0) - 2);
  const sw = Math.min(cv.width, Math.ceil(sx1) + 2) - sx, sh = Math.min(cv.height, Math.ceil(sy1) + 2) - sy;
  const drawn = sw > 0 && sh > 0;
  used.x = sx; used.y = sy; used.w = drawn ? sw : 0; used.h = drawn ? sh : 0;
  if (!drawn) return;   // nothing posed: nothing to show, nor to flash
  // A tinted copy of this frame, for the hit flash. (Species rigs no longer get a
  // white border traced round them: monsters go without one, see MONSTER_BOX.)
  // The colour goes on 'source-atop', the same as 'source-in' for an opaque
  // colour, but it works on that box alone where 'source-in' works over the whole canvas.
  const tinted = (col) => {
    const tc = frame.tint ||= stCanvas(MONSTER_BOX, frameRes);
    const tg = tc.getContext('2d');
    const was = frame.tintUsed ||= { x: 0, y: 0, w: tc.width, h: tc.height };
    tg.globalCompositeOperation = 'source-over'; tg.clearRect(was.x, was.y, was.w, was.h);
    tg.drawImage(cv, sx, sy, sw, sh, sx, sy, sw, sh);
    tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = col; tg.fillRect(sx, sy, sw, sh);
    was.x = sx; was.y = sy; was.w = sw; was.h = sh;
    return tc;
  };
  const dx = ST_X0 + sx / frameRes, dy = ST_Y0 + sy / frameRes, dw = sw / frameRes, dh = sh / frameRes;
  c.drawImage(tint ? filteredRigFrame(frame, frameRes, cv, tint) : cv, sx, sy, sw, sh, dx, dy, dw, dh);
  if (flash > 0.01) {
    // Preserve the silhouette's fade while a player stands behind a boss.
    const opacity = c.globalAlpha;
    c.globalAlpha = opacity * flash;
    const flashed = tinted(flashCol);
    c.drawImage(tint ? filteredRigFrame(frame, frameRes, flashed, tint) : flashed, sx, sy, sw, sh, dx, dy, dw, dh);
    c.globalAlpha = opacity;
  }
  if (marks) {
    c.save();
    if (b) c.transform(b.sx, 0, -b.lean, b.sy, 13.5 * b.lean, 13.5 * (1 - b.sy) + b.dy);
    paintPartCues(c, opts);
    c.restore();
  }
}

// A field form's tint, put on a composed rig frame (or its flash) by copying it
// through one more scratch canvas that keeps the filter set. Set on the
// screen's canvas, the filter was parsed and resolved through the page's
// styles every frame for every tinted monster in view (a forced style
// recalculation on a slow phone), and it filtered each part, and each part's
// ink line, as a separate layer. Here the filter is set again only when a
// different tint comes along, on a canvas that is never in the page, and the
// frame takes one filtered copy. The field tints (hue-rotate, saturate, sepia)
// work pixel by pixel, so the frame filtered whole matches its parts filtered
// one by one, and a flash in the tinted colour as before.
function filteredRigFrame(frame, frameRes, src, tint) {
  const fc = frame.filtered ||= stCanvas(MONSTER_BOX, frameRes);
  const fg = fc.getContext('2d');
  if (fg.filter !== tint) fg.filter = tint;   // (as set, unless a lost context was reset)
  fg.clearRect(0, 0, fc.width, fc.height);
  fg.drawImage(src, 0, 0);
  return fc;
}

// Draw a painted creature sprite centred horizontally with its feet on the tile.
export const creatureArtScale = (img) => Math.min(34 / img.naturalHeight, 64 / img.naturalWidth);
function drawCreaturePng(c, img, pic = null) {
  // Fit within 34 units tall and 64 wide (long bodies like crocodiles stay in their sticker box).
  // (`pic`: the picture's tinted copy, the same size, drawn in its place.)
  const s = creatureArtScale(img);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  c.drawImage(pic || worldCutout(img), -w / 2, 13.5 - h, w, h);
}

// ---------------- Monster stickers ----------------
// The lit monster body and its thin navy edge are baked once into a canvas,
// cached per sprite/colour/stride pose so a still body costs one drawImage.
const ST_X0 = -40, ST_Y0 = -50, ST_W = 80, ST_H = 76;   // local box monster art fits in
const ST_RES = 2;                                       // baseline raster and puppet coordinates
const ST_PIXEL_LIMIT = memoryLimit(700 * ST_W * ST_H * ST_RES ** 2);   // (half on a phone short of memory)
const ST_INK = '#22304A';
const MONSTER_BOX = { x0: ST_X0, y0: ST_Y0, w: ST_W, h: ST_H, ink: RIG_INK };   // (rigs draw the same line, rigink.js)
const _stickers = new ArtCache(memoryLimit(700), { maxWeight: ST_PIXEL_LIMIT, manualTrim: true, release: releaseBitmap });
const _stScratch = {};
function stickerResolution(ctx, img, opts) {
  if (!img || opts.low || (opts.trim && !opts.boss) || !ctx.getTransform) return ST_RES;
  const { a, b, c, d } = ctx.getTransform();
  // The transform includes backing-store density, camera zoom and creature size.
  // Use a few tiers so walking through the depth view reuses the same bakes.
  const wanted = Math.min(opts.trim ? 4 : 8, 1 / creatureArtScale(img), Math.max(Math.hypot(a, b), Math.hypot(c, d)));
  return wanted > 6 ? 8 : wanted > 4 ? 6 : wanted > 2 ? 4 : ST_RES;
}
function stCanvas(box, res) {
  const cv = document.createElement('canvas');
  cv.width = box.w * res; cv.height = box.h * res;
  return cv;
}
function stRing(dst, src, r, res) {
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    dst.drawImage(src, Math.cos(a) * r * res, Math.sin(a) * r * res);
  }
}
// Bake `drawBody` (drawn in local units inside `box`) with a navy ink line.
// Returns an ImageBitmap/canvas to draw at
// (box.x0, box.y0, box.w, box.h), or null without a DOM.
function bakeSticker(key, box, drawBody, res, budget) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  if (!budget.ok()) return null;
  return budget.run(() => makeSticker(key, box, drawBody, res));
}
function makeSticker(key, box, drawBody, res) {
  const sk = `${box.w}x${box.h}@${res}`;
  if (!_stScratch[sk]) _stScratch[sk] = { art: stCanvas(box, res), ink: stCanvas(box, res) };
  const { art, ink } = _stScratch[sk];
  const a = art.getContext('2d');
  if (!a) return null;
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, art.width, art.height);
  a.setTransform(res, 0, 0, res, -box.x0 * res, -box.y0 * res);
  a.imageSmoothingQuality = 'high';
  drawBody(a);
  if (box === MONSTER_BOX) shadeCreatureBody(a, box.x0, box.y0, box.w, box.h, -20.5, 13.5);
  a.setTransform(1, 0, 0, 1, 0, 0);
  const g = ink.getContext('2d');
  g.clearRect(0, 0, ink.width, ink.height);
  g.drawImage(art, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = ST_INK; g.fillRect(0, 0, ink.width, ink.height);
  g.globalCompositeOperation = 'source-over';
  const out = stCanvas(box, res);
  const o = out.getContext('2d');
  stRing(o, ink, box.ink, res);     // navy ink line
  o.drawImage(art, 0, 0);
  // Canvas-to-canvas draws are slow on many GPUs/phones; an ImageBitmap is
  // uploaded once and then blits cheaply every frame. Use the canvas until
  // the bitmap resolves.
  const entry = { img: out };
  if (typeof createImageBitmap === 'function') {
    createImageBitmap(out).then((bm) => {
      if (_stickers.peek(key) === entry) { releaseActorLights(out); entry.img = bm; }
      else bm.close();
    }).catch(() => {});
  }
  _stickers.set(key, entry, out.width * out.height);
  return entry.img;
}

// ---- Automatic animation for painted monsters ----
// Species without a hand-made parts rig still move: their sticker is drawn in
// strips that shift with the body type. Walkers step their feet in turn (the
// bottom band split at the gap between front and back legs), crawlers scuttle,
// fliers flap the top of the picture, snakes slither and fish swish in a
// travelling wave, ghosts ripple, slimes wobble and plants sway. The look is
// untouched: it's the same painted sticker, just in pieces.
const PUPPET_KIND = {
  beast: 'legs', hound: 'legs', primate: 'legs', rodent: 'legs', reptile: 'legs', humanoid: 'legs', greenman: 'legs',
  undead: 'legs', golem: 'legs', demon: 'legs', turtle: 'legs', mantis: 'legs', fowl: 'legs',
  spider: 'scuttle', crab: 'scuttle', scorpion: 'scuttle',
  bat: 'wings', drake: 'wings', insect: 'wings',
  serpent: 'slither', seacreature: 'swim',
  ghost: 'float', wisp: 'float', jellyfish: 'float',
  slime: 'squish', plant: 'sway',
};
// Walkers whose head sits on top (people, goblins, skeletons, golems, demons,
// birds, mantises) rather than out in front; and those with a tail to swish.
const HEAD_TOP = new Set(['humanoid', 'greenman', 'undead', 'golem', 'demon', 'fowl', 'mantis', 'primate']);
const TAILED = new Set(['beast', 'hound', 'rodent', 'reptile']);
export const puppetKinds = () => ({ ...PUPPET_KIND });
export const creaturePuppetKind = (sprite, family) => (FAMILY_MOTION[family] ? FAMILY_MOTION[family].puppet : PUPPET_KIND[sprite]);

// Use the actual painting, including a field form's borrowed art. Each rank
// keeps its own world scale. Missing entries already match the target framing.
function monsterFit(npcId, def) {
  const boss = def.boss && bossFile(npcId);
  if (boss) return CREATURE_FITS.bosses[boss];
  const species = speciesFile(artFamilyOf(def));
  return species ? CREATURE_FITS.species[species] : CREATURE_FITS.fallback[def.sprite];
}

/** The sprite's rest silhouette for its ground shadow, shared with the drawing cache. */
export function creatureCastImage(npcId, def) {
  return (def.boss && bossImage(npcId)) || speciesImage(artFamilyOf(def)) || creatureImage(def.sprite);
}

const travelDecodeAsked = new WeakSet();
let travelDecodes = 0;
const travelDecodeLimit = globalThis.matchMedia?.('(pointer: coarse)')?.matches ? 2 : 4;

/** Leave room for the pictures on screen while preparing another district. */
export function canWarmTravelArt() { return travelDecodes < travelDecodeLimit; }

function warmCachedArt(cache, key, load, id, decode) {
  // A hit on the next stretch of a route renews the same protection as a
  // visible draw, even when the picture has already finished decoding.
  const cached = cache.get(key);
  const img = cached || load(id, decode ? 'auto' : 'low');
  // (A picture decoding off the main thread, scenePicture, is an <img> with no
  // source until it's ready, and needs no decode asked for.)
  if (decode && img?.decode && img.src && canWarmTravelArt() && !travelDecodeAsked.has(img)) {
    travelDecodeAsked.add(img);
    travelDecodes++;
    const settled = () => { travelDecodes--; };
    img.decode().then(settled, settled);
    return true;
  }
  return !cached && !!img;
}

/** Ask for the creature's painted body through the same cache used to draw it. */
export function warmCreatureArt(npcId, def, decode = false) {
  const family = artFamilyOf(def);
  const town = townFile(npcId), boss = def.boss && bossFile(npcId), species = speciesFile(family);
  if (town) return warmCachedArt(_townImg, town, townImage, npcId, decode);
  if (boss) return warmCachedArt(_bossImg, boss, bossImage, npcId, decode);
  if (species) return warmCachedArt(_speciesImg, species, speciesImage, family, decode);
  return warmCachedArt(_creatureImg, def.sprite, creatureImage, def.sprite, decode);
}

/** The same painted body and fit used to draw an actor, for its cast shadow. */
export function creatureCastArt(npcId, def, out) {
  const town = (!def.attackable || OVERSEAS_RESIDENTS[npcId]) && townImage(npcId);
  const img = town?.naturalWidth ? town : creatureCastImage(npcId, def);
  if (!img?.complete || !img.naturalWidth) return null;
  out.img = img;
  out.fit = img === town ? townArtScale(img) : creatureArtScale(img);
  // The picking rectangle uses the original fit, even for a narrow silhouette.
  out.bodyFit = img === town ? null : monsterFit(npcId, def);
  return out;
}

/** A creature's painted portrait and optional close-up framing for other UI. */
export function portraitFor(npcId, def) {
  const boss = def.boss && bossFile(npcId);
  const file = boss || speciesFile(artFamilyOf(def));
  if (!file && CREATURE_PNGS.has(def.sprite)) {
    return { src: `assets/creatures/${def.sprite}.png?v=3`, pos: '50% 50%', size: 'contain', tint: def.fieldTint || null };
  }
  if (!file) return null;
  const key = `${boss ? 'bosses' : 'species'}/${file}`;
  const src = creatureArtSrc(boss ? 'bosses' : 'species', file);
  if (OVERSEAS_CREATURES[file] || WATCH_ART[file]) return { src, pos: '50% 50%', size: 'contain', tint: null };
  const tint = artTint(npcId, def);
  return { src, ...portraitFrame(key, def), tint };
}

/** A live actor can wear a class portrait or borrow another NPC's painted art. */
export function actorPortrait(npc) {
  if (npc.siegeBuilding?.art) return { src: portArtSrc(npc.siegeBuilding.art), pos: '50% 50%', size: 'contain', tint: null };
  const hero = !npc._heroLookFailed && heroArtSrc(npc.heroLook?.jobClass);
  if (hero) return { src: hero, tint: null };
  const id = npc.artId || npc.npcId;
  const town = townPortrait(id);
  if (town) return { src: town.src, tint: town.filter || null };
  return portraitFor(id, npc.def);
}

/** Where a round portrait looks on a creature picture, as CSS background
 *  `pos` and `size`: from its measured painted area (portraitcrops.js), so the
 *  circle is filled by the creature itself. Pictures not yet measured fall
 *  back to the old guess. */
export function portraitFrame(key, def = {}) {
  const c = PORTRAIT_CROPS[key];
  if (!c) {
    const top = HEAD_TOP.has(def.sprite) || ['ghost', 'wisp', 'slime', 'plant', 'jellyfish', 'serpent'].includes(def.sprite);
    return { pos: top ? '50% 8%' : '88% 22%', size: '165%' };
  }
  const [cx, cy, sw, sh] = c;
  // A background bigger than its box puts p% of the picture at p% of the box,
  // so the square's left edge (cx - sw/2) lands on the box's left edge when
  // p = (cx - sw/2) / (1 - sw); likewise down.
  const at = (m, s) => (s >= 1 ? 50 : Math.max(0, Math.min(100, ((m - s / 2) / (1 - s)) * 100)));
  return { pos: `${at(cx, sw).toFixed(1)}% ${at(cy, sh).toFixed(1)}%`, size: `${(100 / sw).toFixed(1)}% ${(100 / sh).toFixed(1)}%` };
}
const _puppetInfo = new Map();
/** The painted area in baseline raster coordinates. Measure once per look so
 *  a new raster density keeps the same joints and strip cuts. */
function puppetInfo(key, sticker) {
  if (_puppetInfo.has(key)) return _puppetInfo.get(key);
  if (!bakeBudget.ok()) return null;
  const info = bakeBudget.run(() => measurePuppet(sticker));
  _puppetInfo.set(key, info);
  return info;
}
function measurePuppet(sticker) {
  let inf = null;
  try {
    const W = ST_W * ST_RES, H = ST_H * ST_RES;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(sticker, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 > x0 && y1 > y0) {
      const cut = Math.round(y1 - (y1 - y0) * 0.24);
      const cols = new Float64Array(W);
      for (let y = cut; y <= y1; y++) for (let x = x0; x <= x1; x++) cols[x] += d[(y * W + x) * 4 + 3];
      let split = (x0 + x1) >> 1, best = Infinity;
      for (let x = Math.round(x0 + (x1 - x0) * 0.3); x < Math.round(x0 + (x1 - x0) * 0.7); x++) if (cols[x] < best) { best = cols[x]; split = x; }
      // The actual legs: runs of filled columns along the very bottom (the feet),
      // with small gaps closed and slivers dropped.
      const foot = Math.round(y1 - (y1 - y0) * 0.1), fc = new Float64Array(W);
      for (let y = foot; y <= y1; y++) for (let x = x0; x <= x1; x++) if (d[(y * W + x) * 4 + 3] > 120) fc[x]++;
      const runs = [];
      for (let x = x0; x <= x1; x++) {
        if (fc[x] < 2) continue;
        const last = runs[runs.length - 1];
        if (last && x - last[1] <= 3) last[1] = x; else runs.push([x, x]);
      }
      const minW = (x1 - x0) * 0.04;
      const legs = runs.filter(([a, b]) => b - a >= minW);
      inf = { x0, y0, x1: x1 + 1, y1: y1 + 1, cut, split, legs: legs.length >= 2 && legs.length <= 6 ? legs : null };
    }
  } catch { inf = null; }
  return inf;
}
// Moving pieces (head, tail, claws) are copied once into their own small
// canvases. Drawing a sub-rectangle of the sticker directly, then nudging it,
// let the smoothing pick up neighbouring pixels and left hairline seams.
const _pieces = new WeakMap();
function piece(src, x, y, w, h) {
  let m = _pieces.get(src);
  if (!m) { m = new Map(); _pieces.set(src, m); }
  const k = `${x},${y},${w},${h}`;
  let cv = m.get(k);
  if (cv === undefined) {
    try {
      cv = document.createElement('canvas'); cv.width = w + 4; cv.height = h + 4;
      cv.getContext('2d').drawImage(src, x, y, w, h, 2, 2, w, h);
    } catch { cv = null; }
    m.set(k, cv);
  }
  return cv;
}
function drawPuppet(c, src, kind, inf, opts, t, seed, marks = null) {
  const R = ST_RES;
  const res = src.width / ST_W, ratio = res / R;
  // A moving piece, from its own canvas (see piece()).
  const mover = (sx, sy, sw, sh, dx = 0, dy = 0) => {
    if (sw <= 0 || sh <= 0) return;
    const cv = piece(src, sx * ratio, sy * ratio, sw * ratio, sh * ratio);
    if (!cv) return blit(sx, sy, sw, sh, dx, dy);
    if (marks) posePiece(marks, ST_X0 + sx / R, ST_Y0 + sy / R, sw / R, sh / R, dx, dy);
    c.drawImage(cv, ST_X0 + sx / R - 2 / res + dx, ST_Y0 + sy / R - 2 / res + dy, cv.width / res, cv.height / res);
  };
  // Copy a pixel rectangle of the sticker to where it normally sits, nudged by (dx, dy) local units.
  const blit = (sx, sy, sw, sh, dx = 0, dy = 0) => {
    if (sw <= 0 || sh <= 0) return;
    if (marks) posePiece(marks, ST_X0 + sx / R, ST_Y0 + sy / R, sw / R, sh / R, dx, dy);
    c.drawImage(src, sx * ratio, sy * ratio, sw * ratio, sh * ratio, ST_X0 + sx / R + dx, ST_Y0 + sy / R + dy, sw / R, sh / R);
  };
  const { x0, y0, x1, y1, cut, split } = inf;
  const reach = opts.partArt?.marks[WEAPON].broken ? .48 : 1;
  const m = opts.move ?? (opts.moving ? 1 : 0);
  const p = (opts.walk ?? 0) % 2;           // one footstep per tile walked (opts.gait is the hero's)
  const ph = seed * 0.37;
  if (kind === 'legs') {
    const sw = Math.sin(p * Math.PI);
    const step = (ph2) => { const v = ph2 ? -sw : sw; return { lift: Math.max(0, v) * m, fwd: v * m }; };
    // Feet: each detected leg steps, diagonal pairs together (back-far with front-near);
    // the belly between them stays put. Without clear legs, front and back halves step.
    const legs = inf.legs;
    if (legs) {
      const n = legs.length, pad = 2;
      let at = x0;
      legs.forEach(([a, b], i) => {
        const la = Math.max(at, a - pad), lb = Math.min(x1, b + pad + 1);
        blit(at, cut, la - at, y1 - cut);                       // the stretch before this leg
        const phase = n === 2 ? i : (i < n / 2 ? i % 2 : 1 - (i % 2));
        const s2 = step(phase);
        blit(la, cut, lb - la, y1 - cut, s2.fwd * 1.1, -s2.lift * 2.4);
        at = lb;
      });
      blit(at, cut, x1 - at, y1 - cut);
    } else {
      const back = Math.max(0, sw) * m, front = Math.max(0, -sw) * m;
      blit(x0, cut, split - x0, y1 - cut, (back - front) * 1.2, -back * 2.4);
      blit(split, cut, x1 - split, y1 - cut, (front - back) * 1.2, -front * 2.4);
    }
    // Body, with the head and tail cut out so they can move on their own.
    const top = HEAD_TOP.has(opts.sprite);
    const bw = x1 - x0, bh = cut - y0;
    const head = top
      ? { x: Math.round(x0 + bw * 0.28), y: y0, w: Math.round(bw * 0.44), h: Math.round(bh * 0.42) }
      : { x: Math.round(x0 + bw * 0.66), y: y0, w: x1 - Math.round(x0 + bw * 0.66), h: Math.round(bh * 0.72) };
    const tail = TAILED.has(opts.sprite) ? { x: x0, y: Math.round(y0 + bh * 0.1), w: Math.round(bw * 0.2), h: Math.round(bh * 0.75) } : null;
    // The whole body goes down first and the head and tail are redrawn on top,
    // nudged. Cutting holes for them instead left hairline seams where the
    // edges were smoothed; small nudges over the full body leave none.
    blit(x0, y0, bw, bh + 1);
    if (tail) {
      const sway = Math.sin(travelPhase(t, opts.walk, 0.004, 0.012) + ph) * (0.6 + m * 0.5);
      mover(tail.x, tail.y, tail.w, tail.h, -Math.abs(sway) * 0.3, sway);
    }
    // Head: nods with each step, glances about when idle, lunges forward to bite.
    const a = atkPhase(opts.attackK ?? -1);
    const glance = smooth((Math.sin(t * 0.0011 + ph) - 0.55) / 0.2);
    const idleLook = Math.sin(t * 0.004 + ph) * 0.7 * glance;
    let hx = idleLook * (1 - m), hy = -Math.abs(sw) * 1.1 * m + Math.sin(t * 0.0026 + ph) * 0.35 * (1 - m);
    if (a) { hx += reach * ((top ? 0.8 : 2.4) * a.hit - 0.9 * a.wind); hy += reach * (0.9 * a.wind - 0.6 * a.hit); }
    mover(head.x, head.y, head.w, head.h, hx, hy);
  } else if (kind === 'scuttle') {
    const c2 = Math.round(y1 - (y1 - y0) * 0.32), n = 4, w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const lift = m * Math.max(0, Math.sin(p * Math.PI * 2 + i * Math.PI / 2)) * 2;
      blit(Math.floor(x0 + i * w), c2, Math.ceil(w) + 1, y1 - c2, 0, -lift);
    }
    // The front third (claws, fangs) rears up and snaps down on an attack.
    const a = atkPhase(opts.attackK ?? -1);
    const fx = Math.round(x0 + (x1 - x0) * 0.66);
    blit(x0, y0, fx - x0 + 5, c2 - y0 + 1);   // a little past the joint, so no gap opens
    mover(fx, y0, x1 - fx, c2 - y0 + 1, a ? reach * 1.6 * a.hit : 0, a ? reach * (-2 * a.wind + a.hit) : Math.sin(t * 0.003 + ph) * 0.3);
  } else if (kind === 'wings') {
    // The top of the picture (the wings) stretches up and down about the back.
    const flap = opts.sprite === 'insect' ? t * 0.05 : opts.sprite === 'bat' ? t * 0.02 : travelPhase(t, opts.walk, 0.006, 0.012);
    const hb = Math.round((y1 - y0) * 0.45), yb = y0 + hb;
    blit(x0, yb, x1 - x0, y1 - yb);
    const sy = 1 + Math.sin(flap + ph) * (opts.partArt?.marks[SOURCE].broken ? .11 : .2);
    if (marks) posePiece(marks, ST_X0 + x0 / R, ST_Y0 + y0 / R, (x1 - x0) / R, hb / R, 0, 0, sy);
    c.drawImage(src, x0 * ratio, y0 * ratio, (x1 - x0) * ratio, hb * ratio,
      ST_X0 + x0 / R, ST_Y0 + yb / R - (hb / R) * sy, (x1 - x0) / R, (hb / R) * sy);
  } else if (kind === 'slither' || kind === 'swim') {
    // A wave travels head to tail (the tail end, on the left, swings most when swimming).
    // Snakes get finer strips and a gentler wave, so their outline stays smooth.
    const sn = kind === 'slither', n = sn ? 16 : 10, w = (x1 - x0) / n;
    const wave = travelPhase(t, opts.walk, 0.005, 0.012) + ph;
    const amp = (0.9 + m * 0.7) * (sn ? 0.75 : 1);
    for (let i = 0; i < n; i++) {
      const k = kind === 'swim' ? 1 - i / n : 1;
      blit(Math.floor(x0 + i * w), y0, Math.ceil(w) + 1, y1 - y0, 0, Math.sin(wave - i * (sn ? 0.47 : 0.75)) * amp * k);
    }
  } else if (kind === 'float' || kind === 'sway') {
    // Horizontal ripples: ghosts trail more at the bottom, plants sway more at the top.
    const n = 10, h = (y1 - y0) / n;
    for (let j = 0; j < n; j++) {
      const dx = kind === 'float'
        ? Math.sin(t * 0.005 + ph - j * 0.6) * 1.5 * Math.pow(j / n, 1.2)
        : Math.sin(t * 0.0025 + ph) * 1.6 * (1 - j / n) + Math.sin(t * 0.006 + ph - j * 0.5) * 0.3;
      blit(x0, Math.floor(y0 + j * h), x1 - x0, Math.ceil(h) + 1, dx, 0);
    }
  } else if (kind === 'squish') {
    const k = Math.sin(t * 0.006 + ph) * 0.06;
    if (marks) for (const m of marks) {
      m.x = m.homeX * (1 + k); m.y = FEET + (m.homeY - FEET) * (1 - k);
      m.rx *= 1 + k; m.ry *= 1 - k;
    }
    c.save(); c.translate(0, FEET); c.scale(1 + k, 1 - k); c.translate(0, -FEET);
    c.drawImage(src, ST_X0, ST_Y0, ST_W, ST_H);
    c.restore();
  } else c.drawImage(src, ST_X0, ST_Y0, ST_W, ST_H);
}

// Plain bitmap cache: draw vector art once into an offscreen canvas (local
// units inside `box`), then blit it every frame instead of re-tracing every
// path. Used for townsfolk, the hero's body, trees and static scenery.
// Returns null without a DOM (headless tests), so callers draw directly.
const BMP_RES = 2;
const _bitmaps = new ArtCache(500, { maxWeight: 500, manualTrim: true, release: releaseBitmap });
function cachedBitmap(key, box, draw, res = BMP_RES) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  const cacheKey = res === BMP_RES ? key : `${key}@${res}`;
  const hit = _bitmaps.get(cacheKey);
  if (hit) return hit.img;
  if (res === BMP_RES) return makeBitmap(cacheKey, box, draw, res);
  if (!bakeBudget.ok()) return cachedBitmap(key, box, draw);
  return bakeBudget.run(() => makeBitmap(cacheKey, box, draw, res));
}
function makeBitmap(key, box, draw, res) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(box.w * res); cv.height = Math.ceil(box.h * res);
  const g = cv.getContext('2d');
  if (!g) return null;
  g.setTransform(res, 0, 0, res, -box.x0 * res, -box.y0 * res);
  draw(g);
  const entry = { img: cv };
  if (typeof createImageBitmap === 'function') createImageBitmap(cv).then((bm) => {
    if (_bitmaps.peek(key) === entry) { releaseActorLights(cv); entry.img = bm; }
    else bm.close();
  }).catch(() => {});
  _bitmaps.set(key, entry, (res / BMP_RES) ** 2);
  return entry.img;
}
// Measured extents (plus a margin) of the cached art.
const MASCOT_BOX = { x0: -19, y0: -34, w: 38, h: 54 };
const TOWN_ART_H = 40, TOWN_ART_FEET = 15;
const townArtScale = (img) => Math.min(TOWN_ART_H / img.naturalHeight, MASCOT_BOX.w / img.naturalWidth);
const OBJ_BOX = { x0: -33, y0: -45, w: 66, h: 68 };
// Walk poses are snapped to 5 steps so a handful of bitmaps covers the cycle.
const strideKey = () => (Math.round(_anim.stride * 2) / 2);
function drawCached(ctx, key, box, draw) {
  const img = cachedBitmap(key, box, draw);
  if (img) ctx.drawImage(img, box.x0, box.y0, box.w, box.h);
  else draw(ctx);
}

// Townsfolk are all A-Worthy mascots; shirts come from the design system's
// marker pops and subject accents so each role reads at a glance.
const TOWN = {
  banker: { top: '#1F6FA8', apron: '#E6F1FB', acc: 'coins' },
  shopkeeper: { top: '#D2691E', apron: '#FDEEE0', acc: 'sack' },
  hawker: { top: '#E05040', hat: '#FFFFFF', apron: '#FFFFFF', acc: 'ladle' },
  guide: { top: '#3DAA5C', hat: '#8A6205', acc: 'map' },
  mage: { top: '#9B52AD', hat: '#6A3678', acc: 'stars' },
  fletcher: { top: '#6E8B1E', hat: '#52690F', acc: 'bow' },
  slayer_master: { top: '#2B2A27', apron: '#962D22', acc: 'scar' },
  skills_tutor: { top: '#F5B82E', hat: '#8A6205', apron: '#FDF3DE', acc: 'scroll' },
  light_priestess: { top: '#FDF3DE', hat: '#F5B82E', apron: '#FFFFFF', acc: 'halo' },
  shadow_broker: { top: '#2B2A27', hat: '#1C1B19', acc: 'hood' },
  villager: { top: '#12907F' },
  farmer: { top: '#5A8A3A', hat: '#E0C070', apron: '#C8A070', acc: 'sack' },
};

// One reusable surface per sticker resolution. Keep local break ink out
// of the shared sticker and apply it after the puppet's pieces have moved.
const partSurfaces = new Map();
function partSurface(res) {
  let g = partSurfaces.get(res);
  if (!g) {
    g = stCanvas(MONSTER_BOX, res).getContext('2d');
    partSurfaces.set(res, g);
  }
  g.setTransform(res, 0, 0, res, -ST_X0 * res, -ST_Y0 * res);
  g.clearRect(ST_X0, ST_Y0, ST_W, ST_H);
  return g;
}

// A single stage painter serves the entire pack. Only a sticker cache
// miss needs a bake callback. Cached art and rigged actors draw directly.
function paintMonster(c, face, opts, cx, npcId, arch) {
  const bimg = opts.boss ? bossImage(npcId) : null;
  const art = artFamilyOf(opts);   // its species picture and parts: a variant's own (opts.artFamily)
  const simg = bimg || speciesImage(art);
  const pimg = simg || creatureImage(opts.sprite);
  const col = opts.color || '#8a8a8a';
  const t = opts.time || 0;
  const sd = animSeed(opts.entity, cx);
  const quiet = opts.calm || opts.still;
  const partTime = quiet ? sd * 7 : opts.boss ? t : t + sd * 7;
  if (opts.boss || opts.castK > 0) opts.sprites?.flush();
  const summit = opts.boss && SUMMIT_BY_ID[npcId];
  if (opts.boss && !opts.pet) {
    bossAura(c, quiet ? 0 : t, col);
    // Keep the accents planted while the creature lunges or recoils.
    if (summit) drawSummitWake(c, summit, opts, t);
  }
  if (opts.castK > 0) castBurst(c, opts.castK, opts.castCol || col, !opts.low && !opts.trim, quiet, opts.boss);
  creaturePose(c, opts, t, sd);
  const trait = !opts.boss && !opts.pet && SUMMIT_TRAITS[npcId];
  // Apply the same correction to every pose, before choosing a rig or a
  // sticker. Rigs already have their own measured ground line.
  const fit = !opts.pet && monsterFit(npcId, opts);
  if (fit && fit[0] !== 1) c.transform(fit[0], 0, 0, fit[0], 0, 13.5 * (1 - fit[0]));
  // A crisp white flash as a blow lands; a slow red pulse building while a heavy blow charges.
  const charge = opts.windup ? (quiet ? .24 : opts.windAge >= 0 ? telegraphGlow(opts.windAge) : .18 + Math.sin(t * .03) * .12) : 0;
  let flash = Math.max(hitFlash(opts.hurt), charge);
  let flashCol = opts.windup && !(opts.hurt > 0) ? '#ff5040' : '#ffffff';
  // An element's effect (opts.status: burning, chilled...) washes the body in its colour between flashes.
  if (opts.status && flash < opts.status.a) { flash = opts.status.a; flashCol = opts.status.col; }
  // A showpiece boss with moving parts, or a species whose parts sheet is in.
  // Low graphics keeps monster packs on the cheaper single-sticker path, and
  // so do slow frames (each pack member's parts are composed afresh every frame).
  const fullParts = !opts.low && !opts.trim;
  // A boss with its own painting but no rig uses the single-sticker animation.
  const bossRigId = FIELD_BOSS_RIG[npcId] || npcId;
  const rigId = opts.boss && (RIGS[bossRigId] || bimg) ? (RIGS[bossRigId] ? bossRigId : null) : (fullParts && RIGS[art]?.kind === 'species' ? art : null);
  // (Its parts' ink outlines are baked a few a frame: until they all are, the sticker.
  // A boss on its species' parts asks for them at full size, see rigLayers.)
  const rig = rigId ? rigInked(rigId, rigLayers(rigId, undefined, opts.boss && !opts.pet)) : null;
  // A species rig's parts run on the clock, so each member of a pack runs a few
  // seconds apart from the next and they never swing in lock-step.
  if (rig) {
    // A field form's tint goes on in drawRig's scratch canvases (and on the
    // accents' colours), never as a filter on the screen's canvas: that one was
    // parsed and resolved through the page's styles every frame for every
    // tinted monster in view (filteredart.js).
    const tint = 'filter' in c ? opts.fieldTint || null : null;
    if (trait) drawSummitTraits(c, trait, RIGS[rigId], partTime, opts);
    drawRig(c, rigId, rig, opts, partTime, flash, flashCol, face, tint);
    if (opts.boss) {
      opts.sprites?.flush();
      drawBossAccents(c, rigId, opts, t, RIGS[rigId], _rigPose.a, tint);
    }
    if (opts.boss && !summit && !bimg && !opts.pet) bossCrownOn(c, quiet ? 0 : t);
    return;
  }
  const painted = pimg?.complete && pimg.naturalWidth;
  if (painted && fit?.[1]) c.translate(0, fit[1] / fit[0]);
  const ready = !pimg || painted;
  // Only the procedural turtle poses its legs during the bake.
  const pose = !painted && opts.sprite === 'turtle' ? Math.round(_anim.stride * 2) : 0;
  const look = bimg ? `boss:${npcId}` : simg ? `species:${art}` : `${opts.sprite}|${col}|${pimg ? 'p' : 'v'}`;
  const key = `${look}|${pose}|${opts.fieldTint || ''}${trait ? '|' + npcId : ''}`;
  const res = stickerResolution(c, painted ? pimg : null, opts);
  const screen = c;
  const batch = opts.partArt ? null : opts.sprites;
  let marks = null;
  if (opts.partArt) {
    opts.sprites?.flush();
    const scale = painted ? creatureArtScale(pimg) : 1;
    const w = painted ? pimg.naturalWidth * scale : 28, h = painted ? pimg.naturalHeight * scale : 30;
    marks = placeParts(opts.partArt, painted && bimg ? bossFile(npcId) : null, false, -w / 2, 13.5 - h, w, h);
    c = partSurface(res);
    c.save();
  }
  const cacheKey = ready ? `${key}|${res}` : null;
  let sticker = cacheKey && _stickers.get(cacheKey)?.img;
  if (!sticker) {
    const drawBody = (g) => {
      // Bake the pack's details once so low-graphics crowds stay batched.
      if (trait) drawSummitTraits(g, trait);
      if (painted) {
        const tint = simg ? artTint(npcId, { boss: !!bimg, family: art, fieldTint: opts.fieldTint }) : null;
        // A borrowed picture, recoloured: drawn from its tinted copy (tintedArt,
        // baked once) rather than through a filter. Painted straight onto the
        // screen while a bake slot is awaited, the filter was set and resolved
        // through the page's styles there every frame.
        const tinted = tint && 'filter' in g ? tintedArt(pimg, tint) : null, filter = tint && !tinted && 'filter' in g;
        if (filter) g.filter = tint;
        drawCreaturePng(g, pimg, tinted);    // painted art carries its own shading
        if (filter) g.filter = 'none';
      } else {
        arch(g, col);
        // Soft upper sheen for volume, kept on the body (source-atop) so it
        // never leaks past the silhouette the sticker border is traced from.
        const sg = g.createRadialGradient(-3, -5, 0, -3, -5, 10);
        sg.addColorStop(0, 'rgba(255,255,255,0.16)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = sg; circle(g, -3, -5, 10); g.fill();
        g.globalCompositeOperation = 'source-over';
      }
    };
    sticker = ready ? bakeSticker(cacheKey, MONSTER_BOX, drawBody, res, bakeBudget) : null;
    if (!sticker) {
      opts.sprites?.flush();
      drawBody(c);   // paint directly while waiting for a bake slot
    }
  }
  if (sticker) {
    // Packs keep their body bob and lunges in low graphics with a single sticker.
    const kind = (bimg || simg) && !opts.still && (opts.boss || fullParts) ? creaturePuppetKind(opts.sprite, opts.family) : null;
    const inf = kind ? puppetInfo(key, sticker) : null;
    if (inf) {
      opts.sprites?.flush();
      drawPuppet(c, litActor(sticker, opts.light, face), kind, inf, opts, quiet ? 0 : t, sd, marks);
    } else if (!batch?.actor(sticker, ST_X0, ST_Y0, ST_W, ST_H, opts.light, face)) {
      c.drawImage(litActor(sticker, opts.light, face), ST_X0, ST_Y0, ST_W, ST_H);
    }
    // A white flash over the body when struck, a red pulse while a heavy blow charges.
    if (flash > 0.01) {
      const tint = monsterTint(sticker, flashCol);
      if (tint) {
        const alpha = c.globalAlpha;
        c.globalAlpha = alpha * flash;
        if (inf) drawPuppet(c, tint, kind, inf, opts, quiet ? 0 : t, sd);
        else if (!batch?.draw(tint, ST_X0, ST_Y0, ST_W, ST_H)) c.drawImage(tint, ST_X0, ST_Y0, ST_W, ST_H);
        c.globalAlpha = alpha;
      }
    }
  }
  if (marks) {
    c.restore();
    paintPartDamage(c, opts.partArt, quiet);
    screen.drawImage(c.canvas, ST_X0, ST_Y0, ST_W, ST_H);
    c = screen;
    paintPartCues(c, opts);
  }
  if (opts.boss) opts.sprites?.flush();
  if (opts.boss && !summit && !bimg && !opts.pet) bossCrownOn(c, quiet ? 0 : t);
}

// Monsters render via colour-tinted archetypes (def.sprite + def.color). Townsfolk
// keep their own mascot outfits. Bosses get an aura + crown and are scaled by the caller.
export function drawCreature(ctx, npcId, cx, cy, opts = {}) {
  // A story character can borrow a creature's stats. While its own art
  // streams in, draw the mascot fallback, never the monster underneath.
  const arch = opts.sprite && !townFile(npcId) && ARCH[opts.sprite];
  if (arch) return staged(ctx, cx, cy, opts, paintMonster, true, npcId, arch);
  const p = TOWN[npcId] || TOWN.villager;
  const timg = townImage(npcId);
  // Townsfolk with idle parts blink, breathe and now and then wave (not in low
  // graphics). The parts are asked for with the picture, not once it is in:
  // one round trip instead of two while the game loads.
  const idle = timg && !opts.low && !opts.trim && TOWN_IDLE[npcId] ? rigLayers(npcId, townRig(npcId)) : null;
  if (timg && timg.complete && timg.naturalWidth) {
    // One picture and no parts: it breathes, and now and then glances the
    // other way and back (motionkit.js), each on its own clock. Not while
    // walking, in low graphics, under Reduce motion, or in a portrait (no entity).
    const still = !idle && !!opts.entity && !opts.low && !opts.calm && !opts.moving && !(opts.move > 0.01) && !opts.pet;
    const sd = animSeed(opts.entity, cx);
    if (still && !(opts.turn > 0)) {
      const lk = lookAround(opts.time || 0, sd);
      if (lk.side < 0 || lk.turn > 0) {
        opts.fx = (opts.fx ? (opts.fx < 0 ? -1 : 1) : (opts.facing && opts.facing.dx < 0) ? -1 : 1) * lk.side;
        opts.turn = lk.turn;
      }
    }
    return staged(ctx, cx, cy, opts, (c, face) => {
      // Same footprint as the drawn mascot: feet on the tile, about mascot height.
      const s = townArtScale(timg);
      const w = timg.naturalWidth * s, h = timg.naturalHeight * s;
      if (idle && drawTownIdle(c, npcId, idle, h, sd, opts, face)) return;
      if (still) { const b = breath(opts.time || 0, sd, animTempo(sd)); c.translate(0, TOWN_ART_FEET); c.scale(1 - b * 0.5, 1 + b); c.translate(0, -TOWN_ART_FEET); }
      // A borrowed picture, recoloured (baked once, see tintedArt).
      const pic = TOWN_TINT[npcId] && 'filter' in c ? tintedArt(timg, TOWN_TINT[npcId]) || timg : timg;
      if (!opts.sprites?.actor(pic, -w / 2, TOWN_ART_FEET - h, w, h, opts.light, face)) {
        c.drawImage(litActor(pic, opts.light, face), -w / 2, TOWN_ART_FEET - h, w, h);
      }
    });
  }
  opts.sprites?.flush();
  return staged(ctx, cx, cy, opts, (c) => {
    const q = strideKey();
    const was = _anim.stride; _anim.stride = q;
    drawCached(c, `town|${TOWN[npcId] ? npcId : 'villager'}|${q}`, MASCOT_BOX, (g) => human(g, p));
    _anim.stride = was;
  });
}

// ---- Townsfolk idle ----
// The body, optional blink and near arm (hanging, or raised to wave) are
// composed into a frame (no white sticker rim: just the navy ink line), and each frame
// is cached, so a frame costs one blit; breathing is a gentle stretch at draw time.
const _townRigs = {};
const townRig = (id) => _townRigs[id] || (_townRigs[id] = { kind: 'town', files: Object.keys(TOWN_IDLE[id].piv) });
// Visiting more districts should not keep every pose (and its lighting copies)
// alive for the entire session. Keep the most recently used poses warm.
const _townFrames = new ArtCache(256, { manualTrim: true, release: releaseBitmap });
const TOWN_RIM = 0.03;   // margin round a townsfolk frame (once their white rim), as a share of their height
function townFrame(id, d, imgs, h, blink, arm, ang) {
  const key = `${id}|${h}|${blink}|${arm}|${ang}`;
  const hit = _townFrames.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null;
  const u = (h * (1 - 2 * TOWN_RIM)) / (d.ref[3] - d.ref[1]);   // local units per layer pixel
  const q = u * BMP_RES, rim = Math.max(1, Math.round(h * TOWN_RIM * BMP_RES));
  const W = Math.ceil(d.W * q) + rim * 2, H = Math.ceil(d.H * q) + rim * 2;
  const art = document.createElement('canvas'); art.width = W; art.height = H;
  const a = art.getContext('2d');
  if (!a) return null;
  a.translate(rim, rim); a.scale(q, q);
  a.drawImage(imgs[blink ? 'body_blink' : 'body'], 0, 0, d.W, d.H);
  if (arm) {   // some townsfolk hold everything in their body picture and have no loose arm
    const [px, py] = d.piv[arm];
    a.save(); a.translate(px * d.W, py * d.H); a.rotate(ang); a.translate(-px * d.W, -py * d.H);
    a.drawImage(imgs[arm], 0, 0, d.W, d.H);
    a.restore();
  }
  // No white rim any more (the owner removed the white border from everything
  // in the world): the frame is the art alone, with the old margin kept round it.
  const out = art;
  const entry = { img: out, x: (-d.ref[0] - (d.ref[2] - d.ref[0]) / 2) * u - rim / BMP_RES, y: TOWN_ART_FEET - h * TOWN_RIM - d.ref[3] * u - rim / BMP_RES, w: W / BMP_RES, h: H / BMP_RES };
  _townFrames.set(key, entry);
  if (typeof createImageBitmap === 'function') createImageBitmap(out).then((bm) => {
    if (_townFrames.peek(key) === entry) { releaseActorLights(out); entry.img = bm; }
    else bm.close?.();
  }).catch(() => {});
  return entry;
}
function drawTownIdle(c, id, imgs, h, seed, opts, face) {
  const d = TOWN_IDLE[id];
  const t = opts.time || 0, move = opts.move ?? (opts.moving ? 1 : 0);
  const step = stepRock(opts.walk || 0) * move;
  const ph = Math.abs(seed * 37) % 10000;   // each townsperson on their own rhythm
  const acting = opts.entity && !opts.calm ? townGesture(id, t, ph, opts.walk || 0, move) : null;
  const blink = !!d.piv.body_blink && (t + ph) % 4300 < 150;
  // Every so often a friendly wave (or, without a loose arm, a little nod of
  // the whole body); otherwise the arm hangs, stirring a little.
  // (A wave the town asked for as you came up, townlife.js, plays in the same window.)
  const w = opts.greet >= 0 ? opts.greet : ((t + ph * 1.3) % 12000) / 1800;
  const greet = !opts.calm && w < 1 ? stepLift(w) * (1 - move) : 0;
  const waving = !acting?.work && greet > 0.02 && move < 0.06 && d.piv.arm_wave;
  const sway = opts.calm ? 0 : Math.sin(t * 0.0021 + ph) * 0.05 * (1 - move) + step * 0.15 + (acting?.arm || 0);
  const ang = waving ? Math.round(Math.sin(w * Math.PI * 4) * greet * 0.24 / 0.04) * 0.04
    : Math.round(sway / 0.025) * 0.025;
  const arm = waving ? 'arm_wave' : d.piv.arm ? 'arm' : null;
  const f = townFrame(id, d, imgs, Math.round(h * 4) / 4, blink, arm, arm ? ang : 0);
  if (!f) return false;
  const b = opts.calm ? 0 : Math.sin(t * 0.0026 + ph) * 0.012 * (1 - move);
  const nod = opts.calm ? 0 : step * 0.025 + (acting?.rock || 0) + (d.piv.arm_wave ? 0 : Math.sin(w * Math.PI * 2) * greet * 0.05);
  c.save(); c.translate(0, TOWN_ART_FEET - (acting?.lift || 0)); c.rotate(nod); c.scale(1 - b * 0.5, 1 + b); c.translate(0, -TOWN_ART_FEET);
  if (!opts.sprites?.actor(f.img, f.x, f.y, f.w, f.h, opts.light, face)) {
    c.drawImage(litActor(f.img, opts.light, face), f.x, f.y, f.w, f.h);
  }
  c.restore();
  return true;
}

// Tint helper: k in [-1,1] darkens/lightens a #rrggbb colour.
function shade(hex, k) {
  if (typeof hex !== 'string' || hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (k < 0) { const f = 1 + k; r *= f; g *= f; b *= f; }
  else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

// Colour (hex or rgb()) to an rgba() string at alpha a.
function rgba(c, a) {
  if (typeof c === 'string' && c[0] === '#') {
    const n = parseInt(c.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  if (typeof c === 'string' && c.startsWith('rgb(')) return c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
  return c;
}

// A lively eye: white sclera, dark pupil, tiny catchlight.
function eyeW(ctx, x, y, r = 1.6, pupil = '#22304A') {
  ctx.fillStyle = '#f8f6ee'; circle(ctx, x, y, r); ctx.fill();
  ctx.fillStyle = pupil; circle(ctx, x + 0.25, y + 0.1, r * 0.56); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; circle(ctx, x - r * 0.32, y - r * 0.34, r * 0.26); ctx.fill();
}
// A short fang/claw triangle.
function fang(ctx, x, y, w, h, color = '#f4efe0') {
  ctx.fillStyle = color; path(ctx, () => { ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); }); ctx.fill();
}

// ---- shared detail helpers (used by the archetype detail pass) ----
// A soft top rim-light arc traced over a body ellipse, for volume.
function rimLight(ctx, x, y, rx, ry, col, k = 0.42) {
  ctx.save();
  ctx.strokeStyle = shade(col, k); ctx.lineWidth = 1.1; ctx.globalAlpha = 0.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx - 0.7), Math.max(0.5, ry - 0.7), 0, Math.PI * 1.1, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
}
// Scattered darker dapples/markings: pts = [[x,y,r],...].
function speckle(ctx, col, pts, k = -0.17) {
  ctx.fillStyle = shade(col, k);
  for (const [x, y, r] of pts) { circle(ctx, x, y, r); ctx.fill(); }
}
// Short fur/scale ticks: segs = [[x1,y1,x2,y2],...].
function ticks(ctx, col, segs, k = -0.22, w = 0.7) {
  ctx.strokeStyle = shade(col, k); ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); for (const [x1, y1, x2, y2] of segs) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); } ctx.stroke();
  ctx.lineCap = 'butt';
}

function bossAura(ctx, time = 0, col = '#ff5a46') {
  const pulse = 1 + Math.sin(time * 0.004) * 0.12;
  // heavy dark contact shadow for weight
  ctx.fillStyle = 'rgba(28,0,0,0.26)'; ellipse(ctx, 0, 13, 16.5, 5.6); ctx.fill();
  // a slowly-rotating summoning glyph ring on the ground, tinted by the boss
  const drawRing = (c) => {
    c.strokeStyle = rgba(shade(col, 0.4), 0.5); c.lineWidth = 1.3;
    c.beginPath(); c.arc(0, 0, 15.5, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); c.stroke(); }
  };
  ctx.save();
  ctx.translate(0, 12.5); ctx.scale(1, 0.34); ctx.rotate((time * 0.0005) % (Math.PI * 2));
  drawCached(ctx, `aura-ring|${col}`, AURA_RING_BOX, drawRing);
  ctx.restore();
  // colour-tinted menacing glow (icy, fiery, necrotic… per the boss palette),
  // drawn once per colour and scaled with the pulse
  const drawGlow = (c) => {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 30);
    g.addColorStop(0, rgba(shade(col, 0.45), 0.36));
    g.addColorStop(0.55, rgba(col, 0.20));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; circle(c, 0, 0, 30); c.fill();
  };
  const glow = cachedBitmap(`aura-glow|${col}`, AURA_GLOW_BOX, drawGlow);
  if (glow) ctx.drawImage(glow, -30 * pulse, -2 - 30 * pulse, 60 * pulse, 60 * pulse);
  else { ctx.save(); ctx.translate(0, -2); ctx.scale(pulse, pulse); drawGlow(ctx); ctx.restore(); }
}
const AURA_RING_BOX = { x0: -18, y0: -18, w: 36, h: 36 };
const AURA_GLOW_BOX = { x0: -30, y0: -30, w: 60, h: 60 };
const CROWN_BOX = { x0: -10, y0: -31, w: 20, h: 14 };
// Fallback for a boss without its own painting: sit the crown on its painted head.
function bossCrownOn(ctx, time) { ctx.save(); ctx.translate(0, 6); bossCrown(ctx, time); ctx.restore(); }
// The boss insignia: rising embers, an ornate jewelled crown, and a soft halo.
function bossCrown(ctx, time = 0) {
  ctx.fillStyle = 'rgba(255,190,110,0.85)';
  for (let i = 0; i < 5; i++) {
    const ph = ((time * 0.0016) + i * 0.37) % 1;
    const ex = Math.sin(i * 2.3 + time * 0.0025) * 11;
    circle(ctx, ex, 12 - ph * 32, (1 - ph) * 0.9 + 0.3); ctx.fill();
  }
  drawCached(ctx, 'crown', CROWN_BOX, (ctx) => {
  ctx.fillStyle = '#ffd24a';
  path(ctx, () => { ctx.moveTo(-8, -19); ctx.lineTo(-8, -24.5); ctx.lineTo(-4.5, -21); ctx.lineTo(-2.2, -28.5); ctx.lineTo(0, -22.5); ctx.lineTo(2.2, -28.5); ctx.lineTo(4.5, -21); ctx.lineTo(8, -24.5); ctx.lineTo(8, -19); });
  ctx.fill(); line(ctx, OUTLINE, 1);
  ctx.fillStyle = '#fff3b0'; rr(ctx, -8, -20.4, 16, 1.7, 0.8); ctx.fill();
  ctx.fillStyle = 'rgba(255,224,130,0.22)'; circle(ctx, 0, -22, 5.5); ctx.fill();
  // jewels
  ctx.fillStyle = '#d8566f'; circle(ctx, 0, -23, 1.2); ctx.fill();
  ctx.fillStyle = '#5ad1ff'; circle(ctx, -5, -22.6, 0.9); ctx.fill(); circle(ctx, 5, -22.6, 0.9); ctx.fill();
  ctx.fillStyle = '#fff'; circle(ctx, -0.4, -23.4, 0.4); ctx.fill();
  });
}

// ---- IMPROVED ARCHETYPES (ctx, col) ----

function beast(ctx, col) {
  // Improved: Better quadruped stance, more versatile for boar/tiger/otter/deer, stronger volume
  // back legs
  ctx.fillStyle = shade(col, -0.35); rr(ctx, -9, 7, 4, 6.5, 1.2); ctx.fill();
  ctx.fillStyle = shade(col, -0.22); rr(ctx, 3, 7, 4, 6.5, 1.2); ctx.fill();
  // front legs (lighter)
  ctx.fillStyle = shade(col, -0.28); rr(ctx, -5.5, 7.5, 3.8, 6, 1); ctx.fill();
  ctx.fillStyle = shade(col, -0.12); rr(ctx, 5, 7.5, 3.8, 6, 1); ctx.fill();
  // tail
  ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 2.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, 2); ctx.quadraticCurveTo(-18, -1, -15, -8); ctx.stroke(); ctx.lineCap = 'butt';
  // body - more substantial
  ellipse(ctx, -0.5, 1.5, 11.5, 7.5); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.2); ellipse(ctx, -0.5, 5, 9.5, 3.8); ctx.fill(); // belly
  ctx.fillStyle = shade(col, 0.18); ellipse(ctx, -1.5, -2.5, 8, 2.8); ctx.fill(); // back highlight
  rimLight(ctx, -0.5, 1.5, 11.5, 7.5, col);
  speckle(ctx, col, [[-6, 0, 1.1], [-1.5, 1.5, 0.9], [3, -0.5, 0.85], [-3.5, 4, 0.8]]);
  ticks(ctx, col, [[-7, 4.5, -5.5, 7], [-2.5, 5, -1, 7.5], [2.5, 4.5, 4, 7]], -0.18);
  // shaggy spine / mane tufts (better flow)
  ctx.fillStyle = shade(col, -0.38);
  path(ctx, () => { ctx.moveTo(-10, -4); ctx.lineTo(-8, -11); ctx.lineTo(-5, -4); ctx.lineTo(-2, -10); ctx.lineTo(1, -4); ctx.lineTo(4, -9); ctx.lineTo(7, -4); }); ctx.fill();
  // head
  circle(ctx, 9.5, -0.5, 5.8); fill(ctx, col); line(ctx);
  // ear
  ctx.fillStyle = shade(col, -0.32); path(ctx, () => { ctx.moveTo(6, -5); ctx.lineTo(5, -11); ctx.lineTo(10, -6); }); ctx.fill();
  // snout
  ctx.fillStyle = shade(col, 0.2); ellipse(ctx, 14.5, 0.5, 3.4, 2.8); ctx.fill();
  ctx.fillStyle = '#22304A'; circle(ctx, 16, 0.3, 0.65); ctx.fill(); // nostril
  // tusk
  fang(ctx, 13.8, 2.8, 1.2, 2.6);
  eyeW(ctx, 10.5, -2.2, 1.15);
}

function rodent(ctx, col) {
  // Improved: cuter but still rat-like, better tail curl, clearer buck tooth, whiskers
  ctx.strokeStyle = shade(col, 0.25); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-9, 5); ctx.quadraticCurveTo(-20, 2, -15, -8); ctx.stroke(); ctx.lineCap = 'butt';
  // feet
  ctx.fillStyle = shade(col, 0.3); circle(ctx, -4, 9.5, 1.7); ctx.fill(); circle(ctx, 4.5, 9.5, 1.7); ctx.fill();
  // body - rounder
  ellipse(ctx, 0, 2.5, 9.5, 6.5); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.32); ellipse(ctx, 1.5, 5, 5.5, 3); ctx.fill(); // pale belly
  ctx.fillStyle = shade(col, 0.15); ellipse(ctx, 0.5, 0.5, 6.5, 3); ctx.fill();
  rimLight(ctx, 0, 2.5, 9.5, 6.5, col);
  ticks(ctx, col, [[-6, 0, -4.5, 2.5], [-3, -1, -1.5, 1.5], [-7, 4, -5.5, 6]], -0.16);
  // head
  circle(ctx, 8.5, -0.5, 5); fill(ctx, col); line(ctx);
  // big ear
  circle(ctx, 7, -5.5, 3.2); fill(ctx, shade(col, 0.28)); line(ctx, OUTLINE, 1.2);
  ctx.fillStyle = shade(col, 0.42); circle(ctx, 7, -5.5, 1.6); ctx.fill();
  // snout + buck teeth
  path(ctx, () => { ctx.moveTo(12.5, -1); ctx.lineTo(16, 1); ctx.lineTo(12.5, 3); }); fill(ctx, shade(col, 0.25));
  ctx.fillStyle = '#22304A'; circle(ctx, 15.8, 0.8, 0.65); ctx.fill();
  // prominent buck tooth
  ctx.fillStyle = '#f4f0e8'; rr(ctx, 13.2, 2.2, 1.6, 2.2, 0.3); ctx.fill();
  // whiskers
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.moveTo(12.8, 0.8); ctx.lineTo(18.5, 0); ctx.moveTo(12.8, 1.6); ctx.lineTo(18.5, 2.2); ctx.stroke();
  eyeW(ctx, 10.2, -1.5, 1.05, '#8a1010');
}

function primate(ctx, col) {
  // Improved: better ape proportions, longer arms, clearer face patch, expressive
  ctx.strokeStyle = shade(col, -0.12); ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, 5); ctx.quadraticCurveTo(-20, 3, -16, -10); ctx.stroke(); ctx.lineCap = 'butt';
  // legs
  ctx.fillStyle = shade(col, -0.25); rr(ctx, -7, 5.5, 4.2, 8, 2); ctx.fill(); rr(ctx, 2, 5.5, 4.2, 8, 2); ctx.fill();
  // long reaching arms
  ctx.strokeStyle = shade(col, -0.08); ctx.lineWidth = 4.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-7, -1); ctx.quadraticCurveTo(-13, 5, -9, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -1); ctx.quadraticCurveTo(12, 5, 8, 10); ctx.stroke(); ctx.lineCap = 'butt';
  // body
  ellipse(ctx, 0, 0.5, 8, 9); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.2); ellipse(ctx, 0, 1.5, 4.2, 6); ctx.fill(); // bare chest
  rimLight(ctx, 0, 0.5, 8, 9, col);
  // pectoral / ab definition
  ctx.strokeStyle = shade(col, -0.18); ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(0, -2.5); ctx.lineTo(0, 6); ctx.moveTo(-3, -1); ctx.quadraticCurveTo(0, 0.5, 3, -1); ctx.stroke();
  ticks(ctx, col, [[-7, -2, -5.5, 0.5], [5.5, -2, 7, 0.5], [-6.5, 4, -5, 6]], -0.16);
  // head + face patch
  circle(ctx, 0.5, -10.5, 6.2); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.28); circle(ctx, -5.5, -10.5, 2.1); ctx.fill(); circle(ctx, 6.5, -10.5, 2.1); ctx.fill();
  // face patch (lighter)
  ellipse(ctx, 0.5, -9.5, 4.8, 5.2); fill(ctx, shade(col, 0.38));
  // brow ridge
  ctx.fillStyle = shade(col, -0.32); rr(ctx, -3, -14, 7, 1.8, 0.9); ctx.fill();
  eyeW(ctx, -1.5, -10.8, 1.05); eyeW(ctx, 2.8, -10.8, 1.05);
}

function reptile(ctx, col) {
  // Improved: more lizard/croc feel, better tail, clearer dorsal ridge, tongue
  ctx.strokeStyle = shade(col, -0.22); ctx.lineWidth = 4.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, 3); ctx.quadraticCurveTo(-26, 6, -22, -5); ctx.stroke(); ctx.lineCap = 'butt';
  // sprawled legs
  ctx.fillStyle = shade(col, -0.28); rr(ctx, -7, 6, 5.2, 5.5, 2); ctx.fill(); rr(ctx, 2.5, 6, 5.2, 5.5, 2); ctx.fill();
  // body
  ellipse(ctx, 0, 1.5, 12.5, 7); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.24); ellipse(ctx, 0, 4.5, 10.5, 2.8); ctx.fill(); // belly shadow
  ctx.fillStyle = shade(col, 0.16); ellipse(ctx, -1.5, -1.5, 8, 2.6); ctx.fill(); // back sheen
  rimLight(ctx, 0, 1.5, 12.5, 7, col);
  speckle(ctx, col, [[-7, 0.5, 0.9], [-3, 1.5, 0.9], [1, 0.5, 0.85], [5, 1.5, 0.8], [-5, 3.5, 0.7], [3, 3.5, 0.7]], -0.22);
  // dorsal ridge (more pronounced)
  ctx.fillStyle = shade(col, -0.38);
  for (const x of [-8, -4, 0, 4]) {
    path(ctx, () => { ctx.moveTo(x, -4.5); ctx.lineTo(x + 1.3, -8); ctx.lineTo(x + 2.6, -4.5); }); ctx.fill();
  }
  // head
  ellipse(ctx, 12, -0.5, 7, 4.8); fill(ctx, col); line(ctx);
  // jaw line + tongue
  ctx.strokeStyle = '#22304A'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(14.5, 1.8); ctx.lineTo(19.5, 1.4); ctx.stroke();
  ctx.strokeStyle = '#d8324a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(19.5, 1.5); ctx.lineTo(23, 1.1); ctx.stroke();
  eyeW(ctx, 13.5, -2.5, 1.1, '#22304A');
}

function serpent(ctx, col) {
  // Improved: more dynamic coil, better hood for cobra, clearer scale suggestion, forked tongue
  ctx.strokeStyle = col; ctx.lineWidth = 6.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, 10); ctx.quadraticCurveTo(8, 7, -5, -1); ctx.quadraticCurveTo(-15, -7, 3, -9); ctx.stroke();
  ctx.lineWidth = 3.2; ctx.strokeStyle = shade(col, 0.26); ctx.beginPath(); ctx.moveTo(-12, 10); ctx.quadraticCurveTo(8, 7, -5, -1); ctx.stroke();
  // scale suggestion ticks
  ctx.lineWidth = 1.1; ctx.strokeStyle = shade(col, -0.32);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const t = i / 5; ctx.moveTo(-10 + t*13, 8.5 - t*8.5); ctx.lineTo(-8 + t*13, 10.5 - t*8.5); }
  ctx.stroke(); ctx.lineCap = 'butt';
  // hooded head (more cobra-like)
  path(ctx, () => { ctx.moveTo(4, -10); ctx.quadraticCurveTo(-1, -8, 1, -3); ctx.quadraticCurveTo(5, -2, 9, -3); ctx.quadraticCurveTo(11, -8, 4, -10); }); fill(ctx, col); line(ctx, OUTLINE, 1.2);
  circle(ctx, 5, -8.5, 3.6); fill(ctx, col); line(ctx, OUTLINE, 1.2);
  // eye + slit pupil
  ctx.fillStyle = '#ffe24a'; ellipse(ctx, 6.2, -9.2, 1.35, 0.95); ctx.fill();
  ctx.fillStyle = '#22304A'; rr(ctx, 5.9, -10, 0.7, 1.7, 0.25); ctx.fill();
  // forked tongue
  ctx.strokeStyle = '#d8324a'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8.5, -8.2); ctx.lineTo(12.5, -8.8); ctx.moveTo(12.5, -8.8); ctx.lineTo(13.8, -9.8); ctx.moveTo(12.5, -8.8); ctx.lineTo(13.8, -7.8); ctx.stroke(); ctx.lineCap = 'butt';
}

function crab(ctx, col) {
  // Improved: better domed shell, more convincing jointed legs, bigger characterful pincers
  // walking legs (more jointed look)
  ctx.strokeStyle = shade(col, -0.32); ctx.lineWidth = 1.9; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (const i of [0, 1, 2]) {
    ctx.beginPath(); ctx.moveTo(s * 5.5, 3.5); ctx.lineTo(s * (9.5 + i * 2.2), 5.5 + i); ctx.lineTo(s * (12 + i * 2.2), 10.5); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // domed shell
  ellipse(ctx, 0, 1.5, 11.5, 7); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.22); ellipse(ctx, -1.5, -1.2, 7.5, 3.2); ctx.fill();
  ctx.fillStyle = shade(col, -0.2); ellipse(ctx, 0, 4.5, 9.5, 2.8); ctx.fill();
  // shell rim lines
  ctx.strokeStyle = shade(col, -0.35); ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(-5.5, 0.5); ctx.lineTo(-4, 3.5); ctx.moveTo(0, 0.5); ctx.lineTo(0, 3.5); ctx.moveTo(5.5, 0.5); ctx.lineTo(4, 3.5); ctx.stroke();
  // big pincer claws (more menacing)
  for (const s of [-1, 1]) {
    ctx.fillStyle = col; ellipse(ctx, s * 11.5, -1.5, 4.2, 3.6); ctx.fill(); line(ctx, OUTLINE, 1.2);
    ctx.fillStyle = shade(col, -0.22); path(ctx, () => { ctx.moveTo(s * 13.5, -3.5); ctx.lineTo(s * 17, -1.5); ctx.lineTo(s * 12.5, -1.5); }); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(s * 9.5, -1.5); ctx.lineTo(s * 14.5, -1.5); ctx.stroke();
  }
  // eyestalks
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-2.8, -6); ctx.lineTo(-2.8, -10.5); ctx.moveTo(2.8, -6); ctx.lineTo(2.8, -10.5); ctx.stroke();
  eyeW(ctx, -2.8, -10.5, 1.35); eyeW(ctx, 2.8, -10.5, 1.35);
}

function fowl(ctx, col) {
  // Improved: better chicken/hornbill/kingfisher versatility, nicer tail, clearer comb/wattle
  ctx.strokeStyle = '#d98a2b'; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3.5, 7.5); ctx.lineTo(-3.5, 13); ctx.moveTo(-5, 13); ctx.lineTo(-2, 13);
  ctx.moveTo(3, 7.5); ctx.lineTo(3, 13); ctx.moveTo(1.5, 13); ctx.lineTo(4.5, 13); ctx.stroke(); ctx.lineCap = 'butt';
  // body
  ellipse(ctx, 0, 1.5, 8.5, 7.5); fill(ctx, col); line(ctx);
  // layered tail feathers (more dynamic)
  path(ctx, () => { ctx.moveTo(-7.5, -1.5); ctx.lineTo(-15, -9); ctx.lineTo(-7.5, 4); }); fill(ctx, shade(col, -0.2)); line(ctx);
  path(ctx, () => { ctx.moveTo(-7, 0.5); ctx.lineTo(-13, -4); ctx.lineTo(-7, 4); }); fill(ctx, shade(col, 0.1));
  // folded wing
  ctx.fillStyle = shade(col, -0.14); ellipse(ctx, -1.5, 1.5, 5, 5); ctx.fill();
  ctx.strokeStyle = shade(col, -0.35); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-4.5, 0.5); ctx.lineTo(1.5, 3.5); ctx.stroke();
  // head + comb + wattle + beak
  circle(ctx, 6.5, -7, 4.8); fill(ctx, shade(col, 0.1)); line(ctx);
  ctx.fillStyle = '#d23b2e'; circle(ctx, 5.5, -11.5, 1.5); ctx.fill(); circle(ctx, 7.8, -11.5, 1.5); ctx.fill();
  ctx.fillStyle = '#c2302a'; ellipse(ctx, 6.5, -4, 1.3, 1.9); ctx.fill();
  path(ctx, () => { ctx.moveTo(10, -7); ctx.lineTo(15, -6.2); ctx.lineTo(10, -4.5); }); fill(ctx, '#f0a93b');
  eyeW(ctx, 7.8, -8, 1.05);
}

function greenman(ctx, col) {
  // Improved: more goblin/leafy character, better ear shape, clearer snaggle teeth
  ctx.fillStyle = shade(col, -0.22); rr(ctx, -5.5, 6, 4.2, 8, 2); ctx.fill(); rr(ctx, 0.8, 6, 4.2, 8, 2); ctx.fill();
  rr(ctx, -7.5, -4.5, 15, 13, 5); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.18); ellipse(ctx, -1.5, 0.5, 4.2, 5.5); ctx.fill(); // pot belly highlight
  ctx.fillStyle = shade(col, 0.16); rr(ctx, -6.5, -4, 13, 1.8, 1); ctx.fill(); // shoulder rim
  speckle(ctx, col, [[3.5, -1, 1], [4.5, 2.5, 0.8], [-5, 3, 0.8], [2, 5, 0.7]], -0.24); // warts
  // loincloth
  ctx.fillStyle = '#7a5a2a'; rr(ctx, -7.5, 6, 15, 5, 2); ctx.fill();
  ctx.fillStyle = '#5a4220'; rr(ctx, -7.5, 6, 15, 1.5, 1); ctx.fill();
  // arms
  ctx.fillStyle = col; rr(ctx, -10.5, -3.5, 4, 9.5, 2); ctx.fill(); rr(ctx, 6, -3.5, 4, 9.5, 2); ctx.fill();
  // head
  circle(ctx, 0, -10.5, 6.8); fill(ctx, shade(col, 0.08)); line(ctx);
  // pointy ears
  path(ctx, () => { ctx.moveTo(-6, -11); ctx.lineTo(-12.5, -14.5); ctx.lineTo(-6, -7); }); fill(ctx, shade(col, 0.08)); line(ctx, OUTLINE, 1.2);
  path(ctx, () => { ctx.moveTo(6, -11); ctx.lineTo(12.5, -14.5); ctx.lineTo(6, -7); }); fill(ctx, shade(col, 0.08)); line(ctx, OUTLINE, 1.2);
  // brow, nose, teeth
  ctx.fillStyle = shade(col, -0.32); rr(ctx, -5.5, -13.5, 11, 1.7, 0.8); ctx.fill();
  ctx.fillStyle = shade(col, -0.16); ellipse(ctx, 0.3, -8.8, 1.7, 2.5); ctx.fill();
  ctx.fillStyle = '#f4efe0';
  path(ctx, () => { ctx.moveTo(-2.8, -6.2); ctx.lineTo(-1.6, -4.2); ctx.lineTo(-0.4, -6.2); }); ctx.fill();
  path(ctx, () => { ctx.moveTo(1.2, -6.2); ctx.lineTo(2.4, -4.2); ctx.lineTo(3.6, -6.2); }); ctx.fill();
  eyeW(ctx, -2.8, -11, 1.2, '#7a1010'); eyeW(ctx, 3.2, -11, 1.2, '#7a1010');
}

function spider(ctx, col) {
  // Improved: cleaner 8 legs with better articulation, stronger hourglass/abdomen mark, cluster eyes
  ctx.strokeStyle = shade(col, -0.15); ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (const i of [0, 1, 2, 3]) {
    const ky = -3.5 + i * 3.5;
    ctx.beginPath(); ctx.moveTo(0, 1.5); ctx.lineTo(s * (6.5 + i * 2.5), ky); ctx.lineTo(s * (11 + i * 2.7), ky + 4.5); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // abdomen
  ellipse(ctx, 0, 3.5, 7.5, 6.5); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.32); path(ctx, () => { ctx.moveTo(0, -1.5); ctx.lineTo(2.4, 4.5); ctx.lineTo(0, 8.5); ctx.lineTo(-2.4, 4.5); }); ctx.fill();
  // cephalothorax
  circle(ctx, 0, -4.5, 4.3); fill(ctx, shade(col, -0.18)); line(ctx);
  // fangs
  fang(ctx, -1.5, -1, 0.95, 2.1, shade(col, -0.42)); fang(ctx, 1.5, -1, 0.95, 2.1, shade(col, -0.42));
  // eye cluster (classic spider)
  ctx.fillStyle = '#ff2a2a';
  for (const [ex, ey] of [[-2.1, -5.2], [2.1, -5.2], [-0.9, -6.6], [0.9, -6.6], [-2.8, -6.3], [2.8, -6.3]]) {
    circle(ctx, ex, ey, 0.85); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, -2.4, -5.5, 0.28); ctx.fill(); circle(ctx, 1.8, -5.5, 0.28); ctx.fill();
}

function slime(ctx, col) {
  // Improved: more organic wobble shape, better drips, cuter/more readable face
  ctx.globalAlpha = 0.9;
  path(ctx, () => { ctx.moveTo(-10.5, 9.5); ctx.quadraticCurveTo(-13, -7, 0, -7.5); ctx.quadraticCurveTo(13, -7, 10.5, 9.5); }); fill(ctx, col); line(ctx);
  ctx.globalAlpha = 1;
  // drips
  ctx.fillStyle = col; circle(ctx, -5.5, 9.5, 2.2); ctx.fill(); circle(ctx, 5, 9.5, 1.8); ctx.fill();
  // glossy highlight
  ctx.fillStyle = shade(col, 0.38); ellipse(ctx, -3.5, -2.5, 3.2, 4.2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -4.5, -4, 1.4, 2); ctx.fill(); // bright specular
  // inner bubbles
  ctx.fillStyle = shade(col, 0.18); circle(ctx, 4, 3.5, 1.5); ctx.fill(); circle(ctx, -5.5, 4.5, 1.1); ctx.fill(); circle(ctx, 6, -0.5, 0.9); ctx.fill();
  // face - more expressive
  eyeW(ctx, -3.2, 0.5, 1.45); eyeW(ctx, 3.3, 0.5, 1.45);
  ctx.strokeStyle = '#22304A'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0.2, 3.8, 2.1, 0.25, Math.PI - 0.25); ctx.stroke();
}

function ghost(ctx, col) {
  // Improved: better flowing sheet silhouette, more haunting eyes/mouth, subtle aura already in engine but enhanced here lightly
  const g = ctx.createRadialGradient(0, -4.5, 2.5, 0, -4.5, 15); g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; circle(ctx, 0, -4.5, 15); ctx.fill();
  ctx.globalAlpha = 0.78;
  path(ctx, () => { ctx.moveTo(-8.5, 9.5); ctx.lineTo(-8.5, -6.5); ctx.quadraticCurveTo(-8.5, -14.5, 0, -14.5); ctx.quadraticCurveTo(8.5, -14.5, 8.5, -6.5); ctx.lineTo(8.5, 9.5); ctx.lineTo(5, 6.5); ctx.lineTo(2, 9.5); ctx.lineTo(-1, 6.5); ctx.lineTo(-4, 9.5); ctx.lineTo(-8.5, 6.5); }); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.28); ellipse(ctx, -3.2, -6.5, 2.3, 3.8); ctx.fill();
  ctx.globalAlpha = 1;
  // hollow eyes
  ctx.fillStyle = '#16141f'; ellipse(ctx, -3.2, -7.5, 1.55, 2.15); ctx.fill(); ellipse(ctx, 3.2, -7.5, 1.55, 2.15); ctx.fill();
  ctx.fillStyle = 'rgba(170,205,255,0.92)'; circle(ctx, -3.2, -7.9, 0.55); ctx.fill(); circle(ctx, 3.2, -7.9, 0.55); ctx.fill();
  // wailing mouth
  ctx.fillStyle = '#16141f'; ellipse(ctx, 0, -2.2, 1.6, 2.3); ctx.fill();
  // drifting ectoplasm motes
  ctx.fillStyle = 'rgba(205,225,255,0.7)';
  circle(ctx, -10, -9.5, 0.85); ctx.fill(); circle(ctx, 9.5, -11.5, 0.65); ctx.fill(); circle(ctx, 8, 2, 0.55); ctx.fill();
}

function demon(ctx, col) {
  // Improved: more menacing bat wings, better horn curve, scarier fanged grin, stronger torso
  ctx.fillStyle = shade(col, -0.42);
  path(ctx, () => { ctx.moveTo(-6.5, -3.5); ctx.lineTo(-16.5, -10); ctx.lineTo(-13, -3.5); ctx.lineTo(-16.5, 1); ctx.lineTo(-7.5, 3); }); ctx.fill();
  path(ctx, () => { ctx.moveTo(6.5, -3.5); ctx.lineTo(16.5, -10); ctx.lineTo(13, -3.5); ctx.lineTo(16.5, 1); ctx.lineTo(7.5, 3); }); ctx.fill();
  // hooved legs
  ctx.fillStyle = shade(col, -0.22); rr(ctx, -5.5, 6, 4.2, 8, 2); ctx.fill(); rr(ctx, 0.8, 6, 4.2, 8, 2); ctx.fill();
  ctx.fillStyle = '#1a120e'; rr(ctx, -5.5, 12.2, 4.2, 2.5, 1); ctx.fill(); rr(ctx, 0.8, 12.2, 4.2, 2.5, 1); ctx.fill();
  // torso
  rr(ctx, -7.5, -4.5, 15, 12.5, 4); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.2); ellipse(ctx, 0, 3.5, 5.2, 4.2); ctx.fill();
  ctx.fillStyle = shade(col, 0.16); rr(ctx, -6.5, -4, 13, 2, 1); ctx.fill(); // shoulder rim light
  ctx.fillStyle = shade(col, 0.12); ellipse(ctx, -2.8, -1.5, 2.8, 3.8); ctx.fill();
  // chest / ab muscle lines
  ctx.strokeStyle = shade(col, -0.34); ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(0, -2.5); ctx.lineTo(0, 6); ctx.moveTo(-4, -1.5); ctx.quadraticCurveTo(0, 0.5, 4, -1.5); ctx.moveTo(-3.5, 2); ctx.lineTo(3.5, 2); ctx.stroke();
  ctx.fillStyle = col; rr(ctx, -11.5, -3.5, 4.2, 9.5, 2); ctx.fill(); rr(ctx, 7, -3.5, 4.2, 9.5, 2); ctx.fill();
  // head + curved horns
  circle(ctx, 0, -10.5, 6.2); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.32);
  path(ctx, () => { ctx.moveTo(-6, -13.5); ctx.lineTo(-9.5, -21); ctx.lineTo(-3, -14.5); }); ctx.fill();
  path(ctx, () => { ctx.moveTo(6, -13.5); ctx.lineTo(9.5, -21); ctx.lineTo(3, -14.5); }); ctx.fill();
  // fanged grin
  ctx.fillStyle = '#f4efe0';
  for (const x of [-3.2, -1.4, 0.4, 2.2]) {
    path(ctx, () => { ctx.moveTo(x - 0.65, -6.8); ctx.lineTo(x + 0.65, -6.8); ctx.lineTo(x, -5); }); ctx.fill();
  }
  // glowing eyes
  ctx.fillStyle = '#ffd24a'; circle(ctx, -2.4, -10.5, 1.35); ctx.fill(); circle(ctx, 2.4, -10.5, 1.35); ctx.fill();
  ctx.fillStyle = '#fff7d0'; circle(ctx, -2.4, -10.5, 0.45); ctx.fill(); circle(ctx, 2.4, -10.5, 0.45); ctx.fill();
}

function golem(ctx, col) {
  // Improved: chunkier stone feel, better facet shading, stronger glowing runes, clearer cracks
  ctx.fillStyle = shade(col, -0.28); rr(ctx, -6.5, 6, 4.8, 8, 1.2); ctx.fill(); rr(ctx, 1.2, 6, 4.8, 8, 1.2); ctx.fill();
  ctx.fillStyle = col; rr(ctx, -13.5, -4.5, 5.2, 11.5, 2); ctx.fill(); rr(ctx, 8, -4.5, 5.2, 11.5, 2); ctx.fill();
  ctx.fillStyle = shade(col, -0.32); rr(ctx, -14, 5, 5.8, 3.2, 1); ctx.fill(); rr(ctx, 8, 5, 5.8, 3.2, 1); ctx.fill();
  // boulder torso with facets
  rr(ctx, -9.5, -6.5, 19, 14.5, 3); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.14); path(ctx, () => { ctx.moveTo(-9.5, -6.5); ctx.lineTo(2, -6.5); ctx.lineTo(-4.5, 0.5); ctx.lineTo(-9.5, 0.5); }); ctx.fill();
  ctx.fillStyle = shade(col, 0.26); rr(ctx, -8.5, -6, 16, 1.6, 0.8); ctx.fill(); // top rim light
  // patches of moss
  ctx.fillStyle = 'rgba(74,128,58,0.55)'; circle(ctx, -7, 5, 1.6); ctx.fill(); circle(ctx, 6.5, 4, 1.3); ctx.fill(); circle(ctx, -5.5, 6, 1); ctx.fill();
  ctx.fillStyle = shade(col, -0.22); path(ctx, () => { ctx.moveTo(9, 7.5); ctx.lineTo(2, 7.5); ctx.lineTo(7, 0.5); ctx.lineTo(9, 0.5); }); ctx.fill();
  // cracks
  ctx.strokeStyle = shade(col, -0.42); ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(-9, -0.5); ctx.lineTo(-2.5, 0.5); ctx.lineTo(2.5, -3.5); ctx.moveTo(3, 7.5); ctx.lineTo(5, 1.5); ctx.stroke();
  // head with runes
  rr(ctx, -5.5, -15.5, 11, 9.5, 2); fill(ctx, shade(col, 0.06)); line(ctx);
  ctx.fillStyle = '#ffce4a'; rr(ctx, -3.6, -12.5, 2.7, 2.7, 1); ctx.fill(); rr(ctx, 0.7, -12.5, 2.7, 2.7, 1); ctx.fill();
  ctx.fillStyle = '#fff3c0'; rr(ctx, -3.6, -12.5, 2.7, 1.1, 0.5); ctx.fill(); rr(ctx, 0.7, -12.5, 2.7, 1.1, 0.5); ctx.fill();
}

function undead(ctx, col) {
  // Improved: more skeletal, better ribcage detail, skull with full teeth row, glowing sockets
  ctx.strokeStyle = col; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3.5, 7.5); ctx.lineTo(-3.5, 13); ctx.moveTo(3.5, 7.5); ctx.lineTo(3.5, 13);
  ctx.moveTo(-5.5, -1.5); ctx.lineTo(-9.5, 4.5); ctx.moveTo(5.5, -1.5); ctx.lineTo(9.5, 4.5); ctx.stroke(); ctx.lineCap = 'butt';
  // ribcage
  rr(ctx, -5.5, -3.5, 11, 11.5, 2); fill(ctx, shade(col, -0.08)); line(ctx);
  ctx.strokeStyle = shade(col, -0.48); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(0, 7.5); ctx.stroke();
  for (const yy of [-1.5, 1.5, 4.5]) { ctx.beginPath(); ctx.moveTo(-4.5, yy); ctx.quadraticCurveTo(0, yy + 1.7, 4.5, yy); ctx.stroke(); }
  // skull
  circle(ctx, 0, -10.5, 5.8); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.2); ellipse(ctx, -2, -12.5, 2.6, 1.6); ctx.fill(); // cranium sheen
  ctx.strokeStyle = shade(col, -0.4); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(1.5, -14.5); ctx.lineTo(2.6, -12.5); ctx.lineTo(1.8, -11.5); ctx.stroke(); // hairline crack
  ctx.fillStyle = '#22304A'; ellipse(ctx, -2.5, -11, 1.65, 2); ctx.fill(); ellipse(ctx, 2.5, -11, 1.65, 2); ctx.fill();
  ctx.fillStyle = '#7a1414'; circle(ctx, -2.5, -11, 0.75); ctx.fill(); circle(ctx, 2.5, -11, 0.75); ctx.fill();
  // nose cavity
  ctx.fillStyle = '#22304A'; path(ctx, () => { ctx.moveTo(0, -9); ctx.lineTo(-1.1, -7.2); ctx.lineTo(1.1, -7.2); }); ctx.fill();
  // jaw + teeth
  ctx.fillStyle = shade(col, -0.12); rr(ctx, -3.2, -6.5, 6.4, 2.6, 0.6); ctx.fill();
  ctx.strokeStyle = shade(col, -0.45); ctx.lineWidth = 0.75;
  ctx.beginPath(); ctx.moveTo(-1.6, -6.3); ctx.lineTo(-1.6, -4); ctx.moveTo(0, -6.3); ctx.lineTo(0, -4); ctx.moveTo(1.6, -6.3); ctx.lineTo(1.6, -4); ctx.stroke();
}

function insect(ctx, col) {
  // Improved: more mosquito-like (long proboscis), better wing blur, spindly legs
  ctx.globalAlpha = 0.5; ctx.fillStyle = '#d4f0ff'; ellipse(ctx, -6.5, -3.5, 7.5, 3.2); ctx.fill(); ellipse(ctx, 6.5, -3.5, 7.5, 3.2); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(180,220,235,0.65)'; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-11, -3.5); ctx.lineTo(-2.5, -2.5); ctx.moveTo(11, -3.5); ctx.lineTo(2.5, -2.5); ctx.stroke();
  // legs (very spindly)
  ctx.strokeStyle = shade(col, -0.22); ctx.lineWidth = 0.95; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (const i of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(s * 2.2, 2.5 + i*0.8); ctx.lineTo(s * 6.5, 8 + i * 1.6); ctx.stroke(); }
  ctx.lineCap = 'butt';
  // segmented body
  ellipse(ctx, 0, 3.5, 4.8, 6.5); fill(ctx, col); line(ctx);
  ctx.strokeStyle = shade(col, -0.35); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-4, 2.5); ctx.lineTo(4, 2.5); ctx.moveTo(-4, 5.5); ctx.lineTo(4, 5.5); ctx.stroke();
  circle(ctx, 0, -5.5, 3.2); fill(ctx, shade(col, -0.2)); line(ctx);
  // proboscis
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-2.2, -8.5); ctx.lineTo(-4.5, -13); ctx.moveTo(2.2, -8.5); ctx.lineTo(4.5, -13); ctx.stroke();
  ctx.fillStyle = '#9b1e1e'; circle(ctx, -1.6, -5.8, 1.1); ctx.fill(); circle(ctx, 1.6, -5.8, 1.1); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; circle(ctx, -1.9, -6.2, 0.35); ctx.fill(); circle(ctx, 1.3, -6.2, 0.35); ctx.fill();
}

function scorpion(ctx, col) {
  // Improved: more threatening tail curl + stinger, better pincer grasp, segmented body clearer
  ctx.strokeStyle = shade(col, -0.22); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (const i of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(i * 3, 6.5); ctx.lineTo(i * 3 - 4, 10.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 3, 6.5); ctx.lineTo(i * 3 + 4, 10.5); ctx.stroke(); }
  // tail + stinger (more curved and dangerous)
  ctx.strokeStyle = col; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(7.5, 5.5); ctx.quadraticCurveTo(19, 3, 14.5, -8.5); ctx.stroke();
  ctx.lineWidth = 2.1; ctx.strokeStyle = shade(col, -0.26); ctx.beginPath(); ctx.moveTo(8.5, 4.5); ctx.quadraticCurveTo(18, 2, 14.5, -8); ctx.stroke(); ctx.lineCap = 'butt';
  fang(ctx, 14.5, -10.5, 1.35, 3.2, shade(col, -0.38));
  // body
  ellipse(ctx, 0, 3.5, 8.5, 5); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.22); ellipse(ctx, -1, 1.5, 5, 1.9); ctx.fill(); // carapace sheen
  rimLight(ctx, 0, 3.5, 8.5, 5, col);
  ctx.strokeStyle = shade(col, -0.32); ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(-3.2, -0.5); ctx.lineTo(-3.2, 7); ctx.moveTo(2.2, -0.5); ctx.lineTo(2.2, 7); ctx.stroke();
  // pincers
  for (const [px, py] of [[-10.5, 0.5], [-12.5, 4]]) {
    ctx.fillStyle = col; ellipse(ctx, px, py, 3.2, 2.3); ctx.fill(); line(ctx, OUTLINE, 1.1);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(px - 2.2, py); ctx.lineTo(px + 2.2, py); ctx.stroke();
  }
  eyeW(ctx, 2.8, 2, 0.85, '#22304A');
}

function bat(ctx, col) {
  // Improved: more detailed scalloped wings with finger bones, fuzzier body, cuter but creepy face
  ctx.fillStyle = col;
  path(ctx, () => { ctx.moveTo(-3.5, -0.5); ctx.lineTo(-15.5, -8); ctx.lineTo(-12, -1.5); ctx.lineTo(-15.5, 0.5); ctx.lineTo(-11, 2.5); ctx.lineTo(-14.5, 4.5); ctx.lineTo(-4.5, 3.5); }); ctx.fill(); line(ctx, OUTLINE, 1.1);
  path(ctx, () => { ctx.moveTo(3.5, -0.5); ctx.lineTo(15.5, -8); ctx.lineTo(12, -1.5); ctx.lineTo(15.5, 0.5); ctx.lineTo(11, 2.5); ctx.lineTo(14.5, 4.5); ctx.lineTo(4.5, 3.5); }); ctx.fill(); line(ctx, OUTLINE, 1.1);
  ctx.strokeStyle = shade(col, -0.32); ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(-4.5, 0.5); ctx.lineTo(-13.5, -6); ctx.moveTo(4.5, 0.5); ctx.lineTo(13.5, -6); ctx.stroke();
  // body
  circle(ctx, 0, -0.5, 4.8); fill(ctx, shade(col, 0.1)); line(ctx);
  ctx.fillStyle = shade(col, 0.32); ellipse(ctx, 0, 1, 2.6, 2.1); ctx.fill(); // furry belly
  ticks(ctx, col, [[-2.5, -1.5, -1.8, 0], [0, -2, 0, -0.3], [2.5, -1.5, 1.8, 0]], 0.22, 0.6); // chest fluff
  // ears
  ctx.fillStyle = shade(col, -0.22); path(ctx, () => { ctx.moveTo(-3.2, -4.5); ctx.lineTo(-4.2, -9); ctx.lineTo(-1, -5.5); }); ctx.fill();
  path(ctx, () => { ctx.moveTo(3.2, -4.5); ctx.lineTo(4.2, -9); ctx.lineTo(1, -5.5); }); ctx.fill();
  // eyes + tiny fangs
  ctx.fillStyle = '#ffe24a'; circle(ctx, -1.8, -1, 0.95); ctx.fill(); circle(ctx, 1.8, -1, 0.95); ctx.fill();
  ctx.fillStyle = '#22304A'; circle(ctx, -1.8, -1, 0.38); ctx.fill(); circle(ctx, 1.8, -1, 0.38); ctx.fill();
  fang(ctx, -1.1, 2, 0.65, 1.3); fang(ctx, 1.1, 2, 0.65, 1.3);
}

function seacreature(ctx, col) {
  // Improved: more versatile for shark/dolphin/Merlion/kraken — sleeker body, better fin placement, stronger tail
  path(ctx, () => { ctx.moveTo(-12.5, 1.5); ctx.quadraticCurveTo(0, -9.5, 14, 0.5); ctx.quadraticCurveTo(0, 10.5, -12.5, 1.5); }); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.28); path(ctx, () => { ctx.moveTo(-10.5, 2.5); ctx.quadraticCurveTo(1.5, 8.5, 12, 1); ctx.quadraticCurveTo(0, 6.5, -10.5, 2.5); }); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; path(ctx, () => { ctx.moveTo(-7, -3); ctx.quadraticCurveTo(2, -6, 9, -1.5); ctx.quadraticCurveTo(2, -3.5, -7, -3); }); ctx.fill(); // top sheen
  ticks(ctx, col, [[5, -2.5, 4.5, 2.5], [7, -2, 6.5, 2.5], [9, -1, 8.5, 2]], -0.3, 0.7); // gill-ish lateral lines
  // tail fluke
  path(ctx, () => { ctx.moveTo(-12.5, 1.5); ctx.lineTo(-18.5, -4.5); ctx.lineTo(-15, 1.5); ctx.lineTo(-18.5, 7.5); }); fill(ctx, shade(col, -0.18)); line(ctx, OUTLINE, 1.1);
  // dorsal fin
  ctx.fillStyle = shade(col, -0.2); path(ctx, () => { ctx.moveTo(0.5, -6.5); ctx.lineTo(5, -14.5); ctx.lineTo(8, -5.5); }); ctx.fill();
  // pectoral
  path(ctx, () => { ctx.moveTo(-1.5, 3.5); ctx.lineTo(-4.5, 9.5); ctx.lineTo(2.5, 5); }); ctx.fill();
  // gills + jaw
  ctx.strokeStyle = shade(col, -0.32); ctx.lineWidth = 0.85; ctx.beginPath(); ctx.moveTo(5.5, -3.5); ctx.lineTo(4.5, 2.5); ctx.moveTo(7.5, -3.5); ctx.lineTo(6.5, 2.5); ctx.stroke();
  ctx.strokeStyle = '#22304A'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10.5, 1.5); ctx.lineTo(15, 1); ctx.stroke();
  eyeW(ctx, 8.5, -1.5, 1.15);
}

function plant(ctx, col) {
  // Improved: more menacing flytrap, better stem, more detailed teeth + lure, clearer leaf veins
  ctx.strokeStyle = shade(col, -0.22); ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -2.5); ctx.stroke(); ctx.lineCap = 'butt';
  // leaves
  for (const s of [-1, 1]) {
    ctx.fillStyle = shade(col, -0.08);
    path(ctx, () => { ctx.moveTo(0, 4.5); ctx.quadraticCurveTo(s * 12.5, 3.5, s * 9.5, -3.5); ctx.quadraticCurveTo(s * 4, 0.5, 0, 4.5); }); ctx.fill(); line(ctx, OUTLINE, 0.85);
    ctx.strokeStyle = shade(col, -0.32); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, 3.5); ctx.lineTo(s * 8.5, -2.5); ctx.stroke();
  }
  // flytrap maw (more open and toothy)
  ctx.fillStyle = col; path(ctx, () => { ctx.moveTo(-7.5, -5.5); ctx.quadraticCurveTo(0, -17.5, 7.5, -5.5); ctx.quadraticCurveTo(0, -9.5, -7.5, -5.5); }); ctx.fill(); line(ctx, OUTLINE, 1.1);
  ctx.fillStyle = '#6a0f1c'; ellipse(ctx, 0, -7, 4.2, 2.8); ctx.fill();
  // upper teeth
  ctx.fillStyle = '#f4f0e8';
  for (const x of [-4.5, -2.2, 0, 2.2, 4.5]) { path(ctx, () => { ctx.moveTo(x, -9); ctx.lineTo(x + 0.85, -6.8); ctx.lineTo(x - 0.85, -6.8); }); ctx.fill(); }
  // lower teeth
  for (const x of [-3.5, -1.2, 1.2, 3.5]) { path(ctx, () => { ctx.moveTo(x, -5); ctx.lineTo(x + 0.85, -7); ctx.lineTo(x - 0.85, -7); }); ctx.fill(); }
  // lure bulb
  ctx.fillStyle = shade(col, 0.28); circle(ctx, -3.5, -9.5, 1.15); ctx.fill();
}

function drake(ctx, col) {
  // Improved: more dragon-like, better wing membrane with ribs, stronger dorsal spines, better snout/horn
  ctx.fillStyle = shade(col, -0.24);
  path(ctx, () => { ctx.moveTo(-2.5, -2.5); ctx.lineTo(-17.5, -11.5); ctx.lineTo(-13, -3.5); ctx.lineTo(-17.5, 0); ctx.lineTo(-12, 0.5); ctx.lineTo(-15.5, 3.5); ctx.lineTo(-4.5, 1.5); }); ctx.fill(); line(ctx, OUTLINE, 1.1);
  ctx.strokeStyle = shade(col, -0.42); ctx.lineWidth = 0.85; ctx.beginPath(); ctx.moveTo(-3.5, -1.5); ctx.lineTo(-15.5, -10); ctx.moveTo(-3.5, -1.5); ctx.lineTo(-14.5, -1.5); ctx.stroke();
  // spiked tail
  ctx.strokeStyle = col; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6.5, 5.5); ctx.quadraticCurveTo(-18, 8.5, -13.5, -0.5); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = col; path(ctx, () => { ctx.moveTo(-13.5, 0.5); ctx.lineTo(-16.5, -3.5); ctx.lineTo(-11, -1.5); }); ctx.fill();
  // legs + body
  ctx.fillStyle = shade(col, -0.22); rr(ctx, -6.5, 5, 4.2, 8, 2); ctx.fill(); rr(ctx, 1.8, 5, 4.2, 8, 2); ctx.fill();
  ellipse(ctx, 0, 0.5, 8.5, 7.5); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.26); ellipse(ctx, 0.5, 4, 4.4, 3.4); ctx.fill(); // pale belly
  ctx.fillStyle = shade(col, -0.2); ellipse(ctx, 0, 5.5, 4.8, 2); ctx.fill();
  ticks(ctx, col, [[-3, 2.5, 3, 2.5], [-3.2, 4, 3.2, 4], [-2.8, 5.5, 2.8, 5.5]], -0.12, 0.7); // belly scutes
  rimLight(ctx, 0, 0.5, 8.5, 7.5, col);
  speckle(ctx, col, [[-5, -1.5, 0.85], [-6, 2, 0.75], [5, -1, 0.8]], -0.24);
  // dorsal spines
  ctx.fillStyle = shade(col, -0.32); for (const x of [-4.5, -1, 2.5]) { path(ctx, () => { ctx.moveTo(x, -6.5); ctx.lineTo(x + 1.3, -10.5); ctx.lineTo(x + 2.6, -6.5); }); ctx.fill(); }
  // head + horn + snout
  circle(ctx, 8.5, -3.5, 4.8); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.32); path(ctx, () => { ctx.moveTo(6.5, -7.5); ctx.lineTo(5.5, -13.5); ctx.lineTo(9.5, -8.5); }); ctx.fill();
  ctx.fillStyle = shade(col, 0.16); ellipse(ctx, 12.5, -2.5, 3.2, 2.2); ctx.fill();
  ctx.fillStyle = '#22304A'; circle(ctx, 14, -2.8, 0.55); ctx.fill();
  fang(ctx, 12, -0.5, 0.95, 1.9, '#f4efe0');
  eyeW(ctx, 9.8, -4.5, 1.1, '#7a1010');
}

function wisp(ctx, col) {
  // Improved: a proper will-o-wisp — soft aura, a flickering flame tail, a glowing
  // body with a white-hot core, and a few orbiting motes for life.
  const g = ctx.createRadialGradient(0, -1, 1, 0, -1, 13.5);
  g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; circle(ctx, 0, -1, 13.5); ctx.fill();
  // trailing flame tail
  ctx.fillStyle = col;
  path(ctx, () => { ctx.moveTo(-3.2, 0); ctx.quadraticCurveTo(0, 11, 3.2, 0); ctx.quadraticCurveTo(0, 4.5, -3.2, 0); }); ctx.fill();
  // glowing body
  const g2 = ctx.createRadialGradient(-1.5, -3, 0.5, 0, -1.5, 6.8);
  g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.45, shade(col, 0.5)); g2.addColorStop(1, col);
  ctx.fillStyle = g2; circle(ctx, 0, -1.5, 6.8); ctx.fill();
  // white-hot core
  ctx.fillStyle = '#ffffff'; circle(ctx, -0.8, -2.2, 2.3); ctx.fill();
  // orbiting motes
  ctx.fillStyle = shade(col, 0.55);
  circle(ctx, 8.5, -5.5, 1.3); ctx.fill(); circle(ctx, -8, 1.5, 1); ctx.fill(); circle(ctx, 5.5, 6, 0.85); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, 8.2, -5.8, 0.5); ctx.fill();
}

function humanoid(ctx, col) {
  // Improved: better cloak flow and hood shape, more threatening dagger pose, clearer face glow
  ctx.fillStyle = shade(col, -0.42); rr(ctx, -5.5, 6, 4.2, 8, 2); ctx.fill(); rr(ctx, 0.8, 6, 4.2, 8, 2); ctx.fill();
  ctx.fillStyle = '#1a120c'; rr(ctx, -5.8, 11.8, 5.2, 2.5, 1); ctx.fill(); rr(ctx, 0.4, 11.8, 5.2, 2.5, 1); ctx.fill();
  // hooded cloak
  rr(ctx, -7.5, -5.5, 15, 13.5, 4); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.12); rr(ctx, -7.5, -5.5, 3.6, 13.5, 4); ctx.fill();
  ctx.fillStyle = shade(col, -0.28); rr(ctx, 4.2, -5.5, 2.8, 13.5, 3); ctx.fill();
  // cloak folds + belt clasp
  ctx.strokeStyle = shade(col, -0.36); ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(-2.5, -2.5); ctx.lineTo(-3.5, 7.5); ctx.moveTo(1.5, -2.5); ctx.lineTo(2.5, 7.5); ctx.stroke();
  ctx.fillStyle = '#caa15a'; rr(ctx, -2.2, 3.5, 4.4, 1.7, 0.7); ctx.fill(); ctx.fillStyle = '#fff3c0'; rr(ctx, -2, 3.7, 4, 0.6, 0.3); ctx.fill();
  ctx.fillStyle = col; rr(ctx, -10.5, -3.5, 4.2, 9.5, 2); ctx.fill(); rr(ctx, 6, -3.5, 4.2, 9.5, 2); ctx.fill();
  ctx.fillStyle = '#d8a578'; circle(ctx, -8.5, 5.5, 2); ctx.fill(); circle(ctx, 8, 5.5, 2); ctx.fill();
  // hood
  circle(ctx, 0, -11.5, 6.3); fill(ctx, shade(col, -0.48)); line(ctx);
  ctx.fillStyle = col; path(ctx, () => { ctx.arc(0, -12.5, 6.6, Math.PI, Math.PI * 2); ctx.lineTo(6.6, -9.5); ctx.quadraticCurveTo(0, -13.5, -6.6, -9.5); }); ctx.fill();
  ctx.fillStyle = shade(col, -0.22); path(ctx, () => { ctx.moveTo(0, -18.5); ctx.lineTo(5, -10.5); ctx.lineTo(-5, -10.5); }); ctx.fill();
  // eyes in shadow
  ctx.fillStyle = '#ffe24a'; circle(ctx, -2.3, -11, 0.85); ctx.fill(); circle(ctx, 2.3, -11, 0.85); ctx.fill();
  // dagger (more dynamic angle)
  ctx.strokeStyle = '#e9edf2'; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(9.5, 8.5); ctx.lineTo(13.5, -6); ctx.stroke();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(11.5, 5.5); ctx.stroke();
}

function hound(ctx, col) {
  // Improved: more dog-like (less generic beast), better ear flop, snout, bushy tail
  ctx.strokeStyle = shade(col, -0.12); ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-9.5, 2.5); ctx.quadraticCurveTo(-17, -2.5, -12.5, -9); ctx.stroke(); ctx.lineCap = 'butt';
  // legs
  ctx.fillStyle = shade(col, -0.25); rr(ctx, -7.5, 6, 3.7, 7.2, 1); ctx.fill(); rr(ctx, 2.8, 6, 3.7, 7.2, 1); ctx.fill();
  ctx.fillStyle = shade(col, -0.08); rr(ctx, -4.5, 6.8, 3.5, 6.2, 1); ctx.fill(); rr(ctx, 5.2, 6.8, 3.5, 6.2, 1); ctx.fill();
  // body
  ellipse(ctx, -1, 1.5, 10.5, 6.2); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, -0.22); ellipse(ctx, -1, 4.5, 8.5, 2.8); ctx.fill(); // underbelly shadow
  ctx.fillStyle = shade(col, 0.12); ellipse(ctx, -2, -1.5, 6.5, 2.2); ctx.fill();
  rimLight(ctx, -1, 1.5, 10.5, 6.2, col);
  ticks(ctx, col, [[-8, -2, -6.5, 1], [-5, 5, -3.5, 7.5], [1.5, 5, 3, 7.5], [4.5, -1.5, 5.5, 1]], -0.2);
  speckle(ctx, col, [[-6, 2, 0.9], [-1, 3, 0.8]]);
  // leather collar
  ctx.strokeStyle = '#6a3f1e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4.5, -4); ctx.quadraticCurveTo(6, 1, 4, 3.5); ctx.stroke();
  ctx.fillStyle = '#e6b34a'; circle(ctx, 4.8, 1.5, 0.9); ctx.fill();
  // head
  circle(ctx, 8.5, -2.5, 5.2); fill(ctx, col); line(ctx);
  // ear
  path(ctx, () => { ctx.moveTo(5.5, -6.5); ctx.lineTo(4.5, -12.5); ctx.lineTo(9, -7.5); }); fill(ctx, shade(col, -0.28));
  // snout
  path(ctx, () => { ctx.moveTo(12.5, -1.5); ctx.lineTo(16.5, 0.8); ctx.lineTo(12.5, 3); }); fill(ctx, shade(col, 0.18));
  ctx.fillStyle = '#22304A'; circle(ctx, 16, 0.6, 0.6); ctx.fill();
  fang(ctx, 13.2, 2.8, 0.95, 1.7);
  eyeW(ctx, 9.8, -3.5, 1.05, '#3a1010');
}

function jellyfish(ctx, col) {
  // Improved: prettier bell curve, more elegant trailing tentacles, better internal highlight
  // soft bioluminescent glow
  const gg = ctx.createRadialGradient(0, -4, 1, 0, -4, 13);
  gg.addColorStop(0, 'rgba(255,255,255,0.18)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gg; circle(ctx, 0, -4, 13); ctx.fill();
  ctx.globalAlpha = 0.82;
  path(ctx, () => { ctx.moveTo(-9.5, 1.5); ctx.quadraticCurveTo(-9.5, -10.5, 0, -10.5); ctx.quadraticCurveTo(9.5, -10.5, 9.5, 1.5); ctx.quadraticCurveTo(4, 4.5, 0, 1.5); ctx.quadraticCurveTo(-4, 4.5, -9.5, 1.5); }); fill(ctx, col); line(ctx);
  ctx.globalAlpha = 1;
  ctx.fillStyle = shade(col, 0.28); ellipse(ctx, -3, -5.5, 2.4, 3.3); ctx.fill();
  // tentacles
  ctx.strokeStyle = col; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  for (const x of [-6.5, -2, 2, 6.5]) { ctx.beginPath(); ctx.moveTo(x, 1.5); ctx.quadraticCurveTo(x + 2.2, 7.5, x - 1.2, 13); ctx.stroke(); }
  ctx.lineCap = 'butt';
}

function mantis(ctx, col) {
  // Improved: more recognizable praying mantis — better raptorial arms, triangular head, big eyes
  ctx.fillStyle = shade(col, -0.22); rr(ctx, -4.5, 6, 3.2, 7.2, 1); ctx.fill(); rr(ctx, 0.8, 6, 3.2, 7.2, 1); ctx.fill();
  // folded wing case
  ctx.fillStyle = shade(col, -0.16); ellipse(ctx, -3, 1.5, 4, 6.5); ctx.fill();
  ellipse(ctx, -2, 0.5, 5.8, 7.5); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.22); ellipse(ctx, -3.5, -2, 2.4, 3.2); ctx.fill(); // sheen
  rimLight(ctx, -2, 0.5, 5.8, 7.5, col);
  ticks(ctx, col, [[-6.5, 1.5, 1.5, 1.5], [-6.5, 3.5, 1.5, 3.5], [-6, 5.5, 1, 5.5]], -0.2, 0.55); // wing veins
  // raptorial forelegs (more mantis-like)
  ctx.strokeStyle = shade(col, -0.12); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2.5, -2); ctx.lineTo(9.5, -6.5); ctx.lineTo(7.5, -10.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2.5, 0.5); ctx.lineTo(10.5, -2.5); ctx.lineTo(9, -6.5); ctx.stroke(); ctx.lineCap = 'butt';
  // head (more triangular/insect)
  circle(ctx, 1.8, -9.5, 3.4); fill(ctx, col); line(ctx);
  ctx.fillStyle = '#22304A'; circle(ctx, 0.4, -10.2, 0.95); ctx.fill(); circle(ctx, 3.2, -10.2, 0.95); ctx.fill();
}

function turtle(ctx, col) {
  // Improved: better domed shell with clearer scute pattern, nicer flippers, head proportion
  ctx.fillStyle = shade(col, -0.26); rr(ctx, -10.5, 6, 4.2, 4.2, 2); ctx.fill(); rr(ctx, 5.8, 6, 4.2, 4.2, 2); ctx.fill();
  path(ctx, () => { ctx.moveTo(-11.5, 0.8); ctx.lineTo(-15.5, 1.8); ctx.lineTo(-11.5, 3.8); }); ctx.fill();
  // head
  circle(ctx, 10.5, 0.5, 3.8); fill(ctx, shade(col, 0.2)); line(ctx);
  eyeW(ctx, 11.8, -0.2, 0.95, '#22304A');
  // shell
  ellipse(ctx, 0, 0.8, 11.5, 8); fill(ctx, col); line(ctx);
  ctx.fillStyle = shade(col, 0.15); ellipse(ctx, 0, -1.8, 4.8, 3.2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ellipse(ctx, -3.5, -3.5, 2.6, 1.6); ctx.fill(); // gloss
  rimLight(ctx, 0, 0.8, 11.5, 8, col, 0.34);
  // scute lines (hex-like)
  ctx.strokeStyle = shade(col, -0.35); ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-5, -3.2); ctx.lineTo(5, -3.2);
  ctx.moveTo(-7, 1.8); ctx.lineTo(7, 1.8);
  ctx.moveTo(-5, 5.5); ctx.lineTo(5, 5.5);
  ctx.moveTo(-5, -3.2); ctx.lineTo(-7, 1.8); ctx.lineTo(-5, 5.5);
  ctx.moveTo(0, -3.2); ctx.lineTo(0, 5.5);
  ctx.moveTo(5, -3.2); ctx.lineTo(7, 1.8); ctx.lineTo(5, 5.5);
  ctx.stroke();
}

const ARCH = {
  beast, rodent, primate, reptile, serpent, crab, fowl, greenman, spider, slime,
  ghost, demon, golem, undead, insect, scorpion, bat, seacreature, plant, drake, wisp, humanoid,
  hound, jellyfish, mantis, turtle,
};

function chicken(ctx) {
  // legs
  ctx.strokeStyle = '#d98a2b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-3, 13); ctx.moveTo(3, 8); ctx.lineTo(3, 13); ctx.stroke();
  // body
  ellipse(ctx, 0, 2, 9, 8); fill(ctx, '#f3f0e6'); line(ctx);
  // tail
  path(ctx, () => { ctx.moveTo(-7, -2); ctx.lineTo(-14, -8); ctx.lineTo(-7, 4); }); fill(ctx, '#e6e0cf'); line(ctx);
  // head
  circle(ctx, 7, -7, 5); fill(ctx, '#f7f4ea'); line(ctx);
  // comb + beak
  circle(ctx, 7, -12, 2.2); fill(ctx, '#d23b2e');
  path(ctx, () => { ctx.moveTo(11, -7); ctx.lineTo(15, -6); ctx.lineTo(11, -4); }); fill(ctx, '#f0a93b');
  // eye
  circle(ctx, 8.5, -8, 1); fill(ctx, '#22304A');
}

function rat(ctx) {
  // tail
  ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(-18, 2, -14, -6); ctx.strokeStyle = '#caa6a0'; ctx.lineWidth = 2.5; ctx.stroke();
  // body
  ellipse(ctx, 0, 3, 10, 7); fill(ctx, '#8f8f93'); line(ctx);
  // head
  circle(ctx, 9, 0, 5); fill(ctx, '#9a9a9e'); line(ctx);
  // ear
  circle(ctx, 8, -5, 3); fill(ctx, '#c79a98'); line(ctx, OUTLINE, 1.5);
  // snout + eye
  path(ctx, () => { ctx.moveTo(13, -1); ctx.lineTo(16, 1); ctx.lineTo(13, 3); }); fill(ctx, '#c79a98');
  circle(ctx, 11, -1, 1); fill(ctx, '#22304A');
}

function goblin(ctx) {
  // legs
  ctx.fillStyle = '#3f7a35'; rr(ctx, -5, 6, 4, 8, 2); ctx.fill(); rr(ctx, 1, 6, 4, 8, 2); ctx.fill();
  // body
  rr(ctx, -7, -4, 14, 13, 5); fill(ctx, '#4f9a3f'); line(ctx);
  // loincloth
  ctx.fillStyle = '#7a5a2a'; rr(ctx, -7, 6, 14, 5, 2); ctx.fill();
  // arms
  ctx.fillStyle = '#4f9a3f'; rr(ctx, -10, -3, 4, 9, 2); ctx.fill(); rr(ctx, 6, -3, 4, 9, 2); ctx.fill();
  // head
  circle(ctx, 0, -10, 7); fill(ctx, '#58a847'); line(ctx);
  // ears
  path(ctx, () => { ctx.moveTo(-6, -11); ctx.lineTo(-12, -14); ctx.lineTo(-6, -7); }); fill(ctx, '#58a847'); line(ctx, OUTLINE, 1.5);
  path(ctx, () => { ctx.moveTo(6, -11); ctx.lineTo(12, -14); ctx.lineTo(6, -7); }); fill(ctx, '#58a847'); line(ctx, OUTLINE, 1.5);
  // eyes
  circle(ctx, -2.5, -10, 1.4); fill(ctx, '#ffe24a'); circle(ctx, 3, -10, 1.4); fill(ctx, '#ffe24a');
  circle(ctx, -2.5, -10, 0.6); fill(ctx, '#22304A'); circle(ctx, 3, -10, 0.6); fill(ctx, '#22304A');
}

function macaque(ctx) {
  // tail
  ctx.beginPath(); ctx.moveTo(-7, 6); ctx.quadraticCurveTo(-18, 4, -15, -8); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3; ctx.stroke();
  // legs/arms
  ctx.fillStyle = '#6e4f33'; rr(ctx, -6, 5, 4, 8, 2); ctx.fill(); rr(ctx, 2, 5, 4, 8, 2); ctx.fill();
  // body
  ellipse(ctx, 0, 1, 9, 9); fill(ctx, '#7a5a3a'); line(ctx);
  // head
  circle(ctx, 1, -10, 6.5); fill(ctx, '#7a5a3a'); line(ctx);
  // face
  ellipse(ctx, 1, -9, 4.2, 5); fill(ctx, '#d9b48f');
  circle(ctx, -1, -10, 1); fill(ctx, '#22304A'); circle(ctx, 3, -10, 1); fill(ctx, '#22304A');
}

function lizard(ctx) {
  // tail
  ctx.beginPath(); ctx.moveTo(-9, 4); ctx.quadraticCurveTo(-24, 6, -20, -4);
  ctx.strokeStyle = '#5f7a3a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
  // legs
  ctx.fillStyle = '#52692f'; rr(ctx, -6, 6, 5, 5, 2); ctx.fill(); rr(ctx, 3, 6, 5, 5, 2); ctx.fill();
  // body
  ellipse(ctx, 0, 2, 13, 7); fill(ctx, '#6b8a42'); line(ctx);
  // spots
  ctx.fillStyle = 'rgba(40,55,20,0.55)';
  circle(ctx, -4, 0, 1.6); ctx.fill(); circle(ctx, 2, 3, 1.6); ctx.fill(); circle(ctx, 6, -1, 1.4); ctx.fill();
  // head
  ellipse(ctx, 12, 0, 7, 5); fill(ctx, '#6b8a42'); line(ctx);
  circle(ctx, 14, -2, 1.1); fill(ctx, '#22304A');
  // forked tongue
  ctx.strokeStyle = '#c83b3b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(18, 1); ctx.lineTo(22, 1); ctx.stroke();
}

function guard(ctx) {
  // legs
  ctx.fillStyle = '#3a3f4a'; rr(ctx, -5, 6, 4, 9, 2); ctx.fill(); rr(ctx, 1, 6, 4, 9, 2); ctx.fill();
  // spear
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, -18); ctx.lineTo(10, 14); ctx.stroke();
  ctx.fillStyle = '#cfd6dd'; path(ctx, () => { ctx.moveTo(10, -22); ctx.lineTo(7, -16); ctx.lineTo(13, -16); }); ctx.fill();
  // body armour
  rr(ctx, -7, -5, 14, 13, 4); fill(ctx, '#8a929c'); line(ctx);
  ctx.fillStyle = '#6f7780'; rr(ctx, -7, 0, 14, 3, 1); ctx.fill();
  // head + helm
  circle(ctx, 0, -11, 6.5); fill(ctx, '#e3b187'); line(ctx);
  ctx.fillStyle = '#9aa3ad'; path(ctx, () => { ctx.moveTo(-7, -11); ctx.quadraticCurveTo(0, -22, 7, -11); ctx.lineTo(7, -13); ctx.quadraticCurveTo(0, -20, -7, -13); }); ctx.fill(); line(ctx, OUTLINE, 1.5);
  circle(ctx, -2, -11, 0.9); fill(ctx, '#22304A'); circle(ctx, 2, -11, 0.9); fill(ctx, '#22304A');
}

// ================= A-WORTHY MASCOT =================
// The procedural A-Worthy mascot is a tall
// cream capsule with a small cross on its forehead, happy-arc eyes, pink
// blush and an open smile, outlined in navy ink.
// Body shape is the brand; a shirt colour, hat or prop tells characters apart.
const M_INK = '#22304A';
const M_CREAM = '#FBF5E6';
const M_EDGE = '#E9C9A0';

function capsulePath(c, w = 7, top = -19, bot = 12) {
  c.beginPath();
  c.moveTo(-w, bot - 4);
  c.lineTo(-w, top + w);
  c.arc(0, top + w, w, Math.PI, 0);
  c.lineTo(w, bot - 4);
  c.quadraticCurveTo(w, bot, w - 4, bot);
  c.lineTo(-w + 4, bot);
  c.quadraticCurveTo(-w, bot, -w, bot - 4);
  c.closePath();
}

function mascot(c, o = {}) {
  const st = _anim.stride * 1.6;
  const asw = _anim.stride * 1.4;
  c.lineJoin = 'round'; c.lineCap = 'round';
  // little feet (one lifts while walking)
  for (const [fx, lift] of [[-3.3, Math.max(0, st)], [3.3, Math.max(0, -st)]]) {
    ellipse(c, fx, 12.6 - lift, 2.6, 1.6); fill(c, '#ffffff'); line(c, M_INK, 1.2);
  }
  capsulePath(c); fill(c, M_CREAM);
  c.save();
  capsulePath(c); c.clip();
  // warm tan shading down the left edge, as on the stickers
  c.fillStyle = M_EDGE; ellipse(c, -7.6, -2, 3.4, 19); c.fill();
  if (o.shirt) {
    path(c, () => {
      c.moveTo(-8, -3); c.lineTo(-3.2, -3); c.quadraticCurveTo(0, -0.6, 3.2, -3);
      c.lineTo(8, -3); c.lineTo(8, 13); c.lineTo(-8, 13); c.closePath();
    });
    fill(c, o.shirt);
    c.fillStyle = shade(o.shirt, -0.18); c.fillRect(4, -3, 4, 16);
    c.fillStyle = shade(o.shirt, 0.14); c.fillRect(-8, -3, 2.4, 16);
    if (o.apron) {
      c.fillStyle = o.apron; rr(c, -4.5, 0.5, 9, 12, 1.5); c.fill();
      c.strokeStyle = shade(o.apron, -0.25); c.lineWidth = 0.6; c.stroke();
    }
    path(c, () => { c.moveTo(-8, -3); c.lineTo(-3.2, -3); c.quadraticCurveTo(0, -0.6, 3.2, -3); c.lineTo(8, -3); });
    line(c, M_INK, 0.9);
  }
  c.restore();
  capsulePath(c); line(c, M_INK, 1.5);
  // face: forehead cross, happy-arc eyes, blush, open smile
  if (!o.noCross) {
    c.strokeStyle = M_INK; c.lineWidth = 1.2; c.beginPath();
    c.moveTo(-1.6, -14.8); c.lineTo(1.6, -14.8); c.moveTo(0, -16.4); c.lineTo(0, -13.2); c.stroke();
  }
  c.strokeStyle = o.eyeColor || M_INK; c.lineWidth = 1.1;
  c.beginPath(); c.arc(-2.7, -10.2, 1.3, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  c.beginPath(); c.arc(2.7, -10.2, 1.3, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  c.fillStyle = 'rgba(239,71,111,0.38)'; circle(c, -4.4, -8.6, 1.25); c.fill(); circle(c, 4.4, -8.6, 1.25); c.fill();
  path(c, () => { c.arc(0, -8.6, 1.8, 0, Math.PI); c.closePath(); }); fill(c, M_INK);
  c.fillStyle = '#EF476F'; ellipse(c, 0, -7.4, 0.95, 0.5); c.fill();
  // stick arms with white mitten hands, counter-swinging while walking
  for (const [sx, hx, hy] of [[-6.8, -10, 4 + asw], [6.8, 10, 4 - asw]]) {
    c.beginPath(); c.moveTo(sx, -1.5); c.quadraticCurveTo(hx * 1.02, -0.5, hx, hy); line(c, M_INK, 1.3);
    circle(c, hx, hy, 1.8); fill(c, '#ffffff'); line(c, M_INK, 1);
  }
  // hat sits on the crown of the capsule
  if (o.hat) {
    rr(c, -5, -25, 10, 6, 2.2); fill(c, o.hat); line(c, M_INK, 1);
    rr(c, -8, -19.8, 16, 2.8, 1.4); fill(c, o.hat); line(c, M_INK, 1);
    c.fillStyle = 'rgba(255,255,255,0.3)'; rr(c, -4, -24.2, 2.4, 4.4, 1); c.fill();
  }
  c.lineCap = 'butt'; c.lineJoin = 'miter';
}

function human(ctx, p) {
  mascot(ctx, { shirt: p.top, apron: p.apron, hat: p.hat, noCross: !!p.hat && p.acc === 'hood' });
  if (p.acc) townAcc(ctx, p);
}

// Small role-distinguishing props drawn over the base townsfolk figure.
function townAcc(ctx, p) {
  switch (p.acc) {
    case 'coins': // banker — a stack of gold coins in hand
      for (let i = 0; i < 3; i++) { ctx.fillStyle = '#e6b34a'; ellipse(ctx, 10.5, 2.4 - i * 1.1, 2, 0.9); ctx.fill(); ctx.fillStyle = '#ffd773'; ellipse(ctx, 10.5, 2.1 - i * 1.1, 1.2, 0.4); ctx.fill(); }
      break;
    case 'sack': // shopkeeper — a goods sack
      ctx.fillStyle = '#b89a5a'; circle(ctx, 11.5, 6.5, 2.6); ctx.fill(); ctx.fillStyle = shade('#b89a5a', -0.18); rr(ctx, 9.5, 3, 4, 1.6, 0.6); ctx.fill();
      break;
    case 'ladle': // hawker — a soup ladle
      ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(12.5, -4.5); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#cfd6dd'; circle(ctx, 12.9, -5, 1.8); ctx.fill(); ctx.fillStyle = '#aab4be'; ellipse(ctx, 12.9, -4.4, 1.3, 0.7); ctx.fill();
      break;
    case 'map': // guide — a rolled map
      ctx.fillStyle = '#efe6cf'; rr(ctx, -13.5, 2.5, 5.5, 4.5, 0.9); ctx.fill();
      ctx.strokeStyle = '#b8893f'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-12.5, 4); ctx.lineTo(-9.5, 4); ctx.moveTo(-12.5, 5.3); ctx.lineTo(-9, 5.3); ctx.stroke();
      ctx.fillStyle = '#c0392b'; circle(ctx, -10.5, 5.8, 0.6); ctx.fill();
      break;
    case 'stars': { // mage — arcane sparkles on the robe
      ctx.fillStyle = '#ffe24a';
      for (const [sx, sy, r] of [[-3, 1, 1.3], [2.5, 4, 1], [3, -1.5, 0.9]]) {
        path(ctx, () => { ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * 0.4, sy); ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r * 0.4, sy); }); ctx.fill();
        path(ctx, () => { ctx.moveTo(sx - r, sy); ctx.lineTo(sx, sy + r * 0.4); ctx.lineTo(sx + r, sy); ctx.lineTo(sx, sy - r * 0.4); }); ctx.fill();
      }
      break;
    }
    case 'bow': // fletcher — a bow slung over the shoulder
      ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-9.5, -0.5, 7, Math.PI * 1.58, Math.PI * 0.42); ctx.stroke();
      ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-4.6, -5.4); ctx.lineTo(-4.6, 4.4); ctx.stroke();
      break;
    case 'scar': // slayer master — an eye scar
      ctx.strokeStyle = '#9a5a4a'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(2.9, -12.6); ctx.lineTo(2.3, -8.8); ctx.stroke();
      break;
    case 'scroll': // skills tutor — a scroll in hand
      ctx.fillStyle = '#efe6cf'; rr(ctx, 10.6, -0.5, 2.4, 6.5, 1); ctx.fill(); ctx.fillStyle = '#d8c089'; rr(ctx, 10.6, -0.5, 2.4, 1, 0.5); ctx.fill(); rr(ctx, 10.6, 5, 2.4, 1, 0.5); ctx.fill();
      break;
    case 'halo': // light priestess — a glowing halo
      ctx.fillStyle = 'rgba(255,236,150,0.45)'; ellipse(ctx, 0, -22.5, 5.5, 1.8); ctx.fill();
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -22.5, 5, 1.5, 0, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'hood': // shadow broker — a dark cowl shadow over the brow
      ctx.fillStyle = 'rgba(8,6,14,0.55)'; path(ctx, () => { ctx.arc(0, -12, 6.6, Math.PI, 0); ctx.lineTo(6.6, -11.8); ctx.quadraticCurveTo(0, -13.6, -6.6, -11.8); }); ctx.fill();
      ctx.fillStyle = '#8a5ad0'; circle(ctx, -2.7, -10.6, 0.6); ctx.fill(); circle(ctx, 2.7, -10.6, 0.6); ctx.fill(); // glowing eyes
      break;
  }
}

// ================= PLAYER =================
// Painted A-Worthy hero art, one per combat style (assets/creatures/hero/<style>.webp):
// a knight for melee (and bare hands), an archer for bows, a wizard for staves.
// Job classes with their own painted hero (assets/creatures/hero/<classId>.webp)
// use it in place of their style's art.
export const HERO_STYLES = ['melee', 'ranged', 'magic'];
export const CLASS_HERO_ART = new Set(CLASSES.map(({ id }) => id));
export function heroArtSrc(classId) {
  if (!CLASS_HERO_ART.has(classId)) return null;
  return 'assets/' + classPortrait(classId);
}
const _heroImg = new SourceArtCache({ release: releaseActorLights });
function heroImage(style) {
  const hit = _heroImg.get(style);
  if (hit) return hit;
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.src = heroArtSrc(style) || `assets/creatures/hero/${style}.webp`;
  return _heroImg.store(style, img);
}
const HERO_ART_H = 56, HERO_ART_W = 60, HERO_ART_FEET = 15;
const heroBodyImage = (jobClass, style) => CLASS_HERO_ART.has(jobClass) ? heroImage(jobClass) : HERO_STYLES.includes(style) ? heroImage(style) : null;
const heroArtScale = (img) => Math.min(HERO_ART_H / img.naturalHeight, HERO_ART_W / img.naturalWidth);
export function heroCastArt(opts, cache) {
  const view = opts.mascotView;
  // In a work pose the held items are actively trading places with a tool.
  // Keep the contact shadow until the regular stance returns.
  if (!view || opts.anim?.ch?.mix > 0.01) return null;
  const { jobClass, shieldId } = opts;
  const main = opts.weaponId, off = equippedOffhand(opts, main);
  const weaponId = releasedItem(main, opts) ? null : main;
  const offhandWeaponId = releasedItem(off, opts, 'off') ? null : off;
  const key = `${jobClass}:${view.rear}:${weaponId}:${offhandWeaponId}:${shieldId}`;
  if (cache.has(key)) return cache.get(key);
  const footwear = mascotFootImage(jobClass);
  if (footwear && (!footwear.complete || !footwear.naturalWidth)) return null;
  for (const id of [weaponId, offhandWeaponId, shieldId]) {
    if (!id) continue;
    const image = itemIconImage(id);
    if (!image?.complete || !image.naturalWidth) return null;
  }
  // Draw the same body, two feet and actual equipment into a reusable outline.
  // The bottom centre is the point from which the sun projects the shadow.
  const img = { width: 112, height: 72 };
  const paint = (ctx) => {
    ctx.save();
    ctx.translate(img.width / 2, img.height);
    drawMascotHero(ctx, view.body, { jobClass, weaponId, offhandWeaponId, shieldId, calm: true, shadow: true }, 0, 1, view.rear);
    ctx.restore();
  };
  const art = { img, fit: 1, paint };
  if (cache.size >= 8) cache.delete(cache.keys().next().value);
  cache.set(key, art);
  return art;
}
// These heroes have complete paintings. Live equipment uses the unarmed
// plates from the same outfit, with the actual items attached at the hands.
export const PUPPET_HEROES = new Set(['ninja', 'sniper']);
// The work plates keep the same clothes and planted feet. The near and far
// sleeves attach at their own joints when the hero puts its weapon away.
const PUPPET_WORK = {
  ninja: { front: [11, -9, '#302647'], back: [-9, -10, '#332853'] },
  sniper: { front: [8, -9, '#697932'], back: [-10, -8, '#516328'] },
};

// ---- Puppet animation for the painted hero ----
// The picture is cut once into a body and two feet (the bottom band, split at
// the gap between the feet). Walking lifts each foot in turn and swings it
// forward, the body leans into the walk and squashes a touch as each foot
// lands; standing still, the hero breathes. Without a DOM it draws whole.
const PUPPET_FEET = 0.2;   // the bottom share of the picture that holds the feet
const _puppets = new WeakMap();
function heroRig(img) {
  if (_puppets.has(img)) return _puppets.get(img);
  let rig = null;
  try {
    const W = img.naturalWidth, H = img.naturalHeight;
    // Cut from the picture with its rim light baked in (herolight.js).
    const cnv = bakeRim(img, W, H);
    const g = cnv.getContext('2d');
    const cut = Math.round(H * (1 - PUPPET_FEET));
    // Split where the feet band is emptiest, in the middle half of the picture.
    const band = g.getImageData(0, cut, W, H - cut).data;
    const cols = new Float64Array(W);
    for (let y = 0; y < H - cut; y++) for (let x = 0; x < W; x++) cols[x] += band[(y * W + x) * 4 + 3];
    let split = W >> 1, best = Infinity;
    for (let x = Math.round(W * 0.25); x < Math.round(W * 0.75); x++) if (cols[x] < best) { best = cols[x]; split = x; }
    const part = (sx, sy, sw, sh) => {
      const c = document.createElement('canvas'); c.width = Math.max(1, sw); c.height = Math.max(1, sh);
      c.getContext('2d').drawImage(cnv, sx, sy, sw, sh, 0, 0, sw, sh); return c;
    };
    // A small overlap at the cut lets a boot tuck under the hem as it moves.
    const overlap = Math.round(H * 0.025);
    rig = { W, H, cut, split, overlap, body: part(0, 0, W, cut + overlap), back: part(0, cut, split, H - cut), front: part(split, cut, W - split, H - cut) };
  } catch { rig = null; }
  _puppets.set(img, rig);
  return rig;
}
function heroPuppet(c, img, w, h, g = {}, t, calm, rear, drawPose) {
  const m = g.move || 0;
  const rig = m > 0.001 && typeof document !== 'undefined' ? heroRig(img) : null;
  const top = HERO_ART_FEET - h, k = w / (rig ? rig.W : img.naturalWidth);
  const walk = heroWalk(g, calm);
  const breathe = calm ? 0 : (1 - m) * Math.sin(t * 0.0032) * 0.013;
  // Standing, the weight shifts slowly from foot to foot (a sway about the
  // feet, out of step with the breath), so a one-picture hero never stands frozen.
  const sway = calm ? 0 : (1 - m) * (Math.sin(t * 0.0011) * 0.014 + Math.sin(t * 0.0029 + 1.3) * 0.005);
  if (rig) {
    const fy = top + rig.cut * k, fh = (rig.H - rig.cut) * k, bw = rig.split * k;
    c.drawImage(rig.back, -w / 2 + walk.backX, fy - walk.liftB, bw, fh);
    c.drawImage(rig.front, -w / 2 + bw + walk.frontX, fy - walk.liftF, w - bw, fh);
  }
  c.save();
  // The painted face and the moving equipment share one body transform.
  heroCarry(c, walk, rear);
  c.translate(0, HERO_ART_FEET - walk.rise);
  c.rotate(sway);
  c.scale(1 - breathe * 0.5, 1 + breathe);
  c.translate(0, -HERO_ART_FEET);
  if (rig) c.drawImage(rig.body, -w / 2, top, w, (rig.cut + rig.overlap) * k);
  else c.drawImage(heroLit(img), -w / 2, top, w, h);
  drawPose();
  c.restore();
}

// Attack choreography for the painted hero. k runs 0..1 through one attack;
// +x is always "toward the foe" (staged() mirrors the hero when facing left).
const easeOut = (x) => 1 - (1 - x) * (1 - x);
const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
// Fallback for the old single-picture poses. The playable bodies take
// their motion directly from the sampled clip, including the wrists.
function heroAttackPose(style, k) {
  const ranged = style === 'ranged';
  const beat = ranged ? .55 : style === 'magic' ? .6 : .47;
  const load = smooth(seg(k, 0, beat * .6));
  const reach = smooth(seg(k, beat * .6, beat));
  const settle = 1 - smooth(seg(k, beat + .07, 1));
  const drive = (reach * (ranged ? -.55 : 1.45) - load * .45) * settle;
  return { dx: drive * 3.4, dy: 0, rot: drive * .15, sx: 1, sy: 1 };
}

// A small reflection at the moving source of the spell. The projectile
// and skill artwork carry the rest of the effect in the world.
function castGlint(c, point, age, accent) {
  const [x, y] = point;
  const fade = 1 - smooth(age / .18);
  c.save();
  c.globalAlpha *= fade * .75;
  const light = c.createRadialGradient(x, y, 0, x, y, 8);
  light.addColorStop(0, '#fff9da');
  light.addColorStop(.4, accent?.colour || '#c896ff');
  light.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = light; c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
  c.restore();
}

// The whole-body attack pose eases across a restarted swing (poseBlend.js).
const blendHero = poseBlender();
const HERO_BLEND = ['dx', 'dy', 'rot', 'sx', 'sy'];
const _heroBody = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
function puppetEquipment(ctx, opts, rear, alpha) {
  const { front, back } = PUPPET_WORK[opts.jobClass];
  if (!rear) {
    drawEquippedArms(ctx, opts, front[0], front[1], back[0], back[1], alpha, false, true);
    return;
  }
  const main = opts.weaponId;
  const off = equippedOffhand(opts, main);
  const braceWeapon = !off && supportsGrip(main);
  const step = heroWalk(opts.gait, opts.calm || opts.anim?.calm).step;
  if (!braceWeapon) drawRearHand(ctx, opts, off, 'off', -back[0], back[1], 1, step);
  drawRearHand(ctx, opts, main, 'main', -front[0], front[1], -1, step, braceWeapon);
}

// A hit recoil: a quick lean back away from the blow, then an eased return,
// over the 200ms the hit flash lasts. 0 when not hurt.
export function heroFlinch(hurt) {
  if (!(hurt > 0)) return 0;
  const u = 1 - Math.min(1, hurt / 200);
  return u < 0.15 ? easeOut(u / 0.15) : 1 - smoothstep01((u - 0.15) / 0.85);
}
const smoothstep01 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

function heroLooksNorth(opts, working) {
  return opts.facing?.dx === 0 && opts.facing.dy < 0 && !working;
}

function heroTurn(opts, rear, workMix, working) {
  const { anim } = opts;
  // A work pose already in progress and tethered props need their front hand now.
  const frontNow = working && (workMix >= 0.99 || anim?.fish || anim?.kite);
  return heroView(opts.gait ? opts.entity : null, rear, opts.time || 0, opts.calm || anim?.calm || frontNow, anim?.turnMs);
}

function heroMascotView(opts) {
  const dress = opts.outfitClass || opts.jobClass;
  const body = mascotBodyImage(dress);
  if (!body) return null;
  const workMix = Math.min(1, opts.anim?.ch?.mix || 0);
  const working = opts.anim?.kind === 'skill' || workMix > 0.01;
  const north = heroLooksNorth(opts, working);
  const spin = !opts.calm && !opts.anim?.calm && opts.anim?.ch?.spin;
  // Wait for the back before turning, keeping the dressed front while it loads.
  const back = north || spin || (opts.entity && opts.gait) ? mascotBodyImage(dress, true) : null;
  const view = heroTurn(opts, north && !!back, workMix, working);
  const plant = opts.anim?.ch?.plant || 0;
  view.width += (1 - view.width) * .68 * plant;
  view.rise *= 1 - plant;
  // During the far half of a pirouette show the actual reverse view. Apply
  // this after heroTurn so the spin never changes the walking direction.
  if (spin > .25 && spin < .75) view.rear = !view.rear;
  view.rear &&= !!back;
  view.body = view.rear ? back : body;
  return view;
}

/** A single visual sample for the hero and the copies painted on the ground. */
export function playerSpriteOptions(game, anim, time, calm) {
  const player = game.player, look = anim?.look;
  const opts = {
    anim, time, calm, entity: player, jobClass: game.jobClass,
    ...outfitOptions(game),
    facing: look?.facing ?? player.facing, fx: look?.faceX ?? player.faceX,
    // Wait until the foe's swing has landed to show the hero's recoil.
    moving: player.isMoving, hurt: player.strikeWait > 0 ? 0 : player.hurt,
    swingK: anim ? anim.kind === 'combat' ? anim.u : -1 : player.swingProgress?.() ?? -1,
    ...equippedWeaponAppearance(game.equipment, game.jobClass), weaponType: game.combatMode?.() || 'melee',
    weaponForms: game.equipment?.weaponGrowth?.forms,
    shieldGuard: anim?.shieldGuard,
    gait: { phase: player.walkPhase, move: player.animMove, run: player.running, turn: look?.turn ?? player.turnT / TURN_MS },
  };
  opts.mascotView = heroMascotView(opts);
  return opts;
}

export function drawPlayer(ctx, cx, cy, opts = {}) {
  const style = opts.hasWeapon && (opts.weaponType === 'ranged' || opts.weaponType === 'magic' || opts.weaponType === 'dance') ? opts.weaponType : 'melee';
  const anim = opts.anim, calm = opts.calm || anim?.calm;
  const accent = classAccent(opts.jobClass || anim?.jobClass);
  const exact = exactWeapons(opts);
  const fancy = !opts.low && !anim?.low && !calm;
  const profession = PROFESSION_RIG_CLASSES.includes(opts.jobClass);
  const hasMascot = !!mascotBodySrc(opts.jobClass);
  const mascotView = hasMascot ? opts.mascotView ?? heroMascotView(opts) : null;
  const himg = hasMascot || (exact && !profession) ? null : heroBodyImage(opts.jobClass, style);
  const canPaint = hasMascot ? !!mascotView : exact ? CLASS_HERO_ART.has(opts.jobClass) && typeof Image !== 'undefined'
    : himg?.complete && himg.naturalWidth;
  if (!canPaint || opts.prayerActive) opts.sprites?.flush();
  staged(ctx, cx, cy, opts, (c, face) => {
    // Apply concealment once to the composed pose and its shadow double.
    const visibility = c.globalAlpha;
    if (opts.concealed) c.globalAlpha *= .16;
    // A soft golden halo while any prayer is active — the only in-world sign
    // of it otherwise living entirely in the HUD's prayer orb/panel.
    if (opts.prayerActive) {
      const t = opts.time || 0;
      const pulse = calm ? 1 : 1 + Math.sin(t * 0.004) * 0.08;
      const g = c.createRadialGradient(0, -2, 2, 0, -2, 15 * pulse);
      g.addColorStop(0, 'rgba(255,226,150,0.30)');
      g.addColorStop(0.6, 'rgba(255,214,120,0.14)');
      g.addColorStop(1, 'rgba(255,214,120,0)');
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = g; c.beginPath(); c.arc(0, -2, 15 * pulse, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    if (canPaint) {
      // Each attack moves the whole hero through a wind-up, strike and recovery.
      const clip = accent && anim?.kind === 'combat' && Number.isFinite(anim.u) ? anim : null;
      const k = clip?.u ?? opts.swingK ?? -1;
      const pose = !anim && k >= 0 ? heroAttackPose(style, k) : null;
      const t = opts.time || 0;
      const screen = c;
      const layer = beginHeroLight(opts.light, screen, opts.shadowClone || opts.concealed);
      if (layer) c = layer;
      else opts.sprites?.flush();
      c.save();
      const b = _heroBody;
      // An animation clip (heroanim.js: per weapon type, life skill, idle)
      // moves the whole body; it blends itself, so it skips blendHero.
      if (anim) {
        const ch = anim.ch;
        b.dx = ch.bx; b.dy = ch.by; b.rot = ch.lean; b.sy = 1 - ch.squash; b.sx = 1 + ch.squash * 0.6;
        // The Dancer is round in profile. Ease to a readable width on each
        // side and let the painted back carry the middle of the turn.
        if (ch.spin && !calm) {
          b.sx *= spinWidth(ch.spin);
          // A simultaneous change of direction already narrowed the canvas
          // in staged(). Let the pirouette control its own width throughout.
          const turn = opts.gait ? opts.gait.turn : opts.turn;
          if (turn > 0) c.scale(1 / turnWidth(turn, ch.plant), 1);
        }
      } else {
        b.dx = pose ? pose.dx : 0; b.dy = pose ? pose.dy : 0; b.rot = pose ? pose.rot : 0; b.sx = pose ? pose.sx : 1; b.sy = pose ? pose.sy : 1;
        blendHero(opts.entity, b, t, k, HERO_BLEND);
      }
      const plant = hasMascot ? anim?.ch?.plant || 0 : 0;
      const fl = calm ? 0 : heroFlinch(opts.hurt);
      if (fl > 0) {
        b.dx -= fl * 2.5; b.rot -= fl * .12;
        b.sx += fl * .04; b.sy -= fl * .05;
      }
      if (!plant && (pose || anim || fl > 0 || b.dx || b.rot)) {
        c.translate(b.dx, b.dy);
        c.translate(0, HERO_ART_FEET); c.rotate(b.rot); c.scale(b.sx, b.sy); c.translate(0, -HERO_ART_FEET);
      }
      const g = opts.gait;
      const puppet = !hasMascot && PUPPET_HEROES.has(opts.jobClass);
      const workMix = Math.min(1, anim?.ch?.mix || 0);
      const working = anim?.kind === 'skill' || workMix > 0.01;
      const north = heroLooksNorth(opts, working);
      const back = puppet && (exact || g || north) ? heroImage(`puppet/${opts.jobClass}-${exact ? 'unarmed-back' : 'back'}`) : null;
      const work = puppet && (exact || opts.entity || working) ? heroImage(`puppet/${opts.jobClass}-work`) : null;
      const backReady = back?.complete && back.naturalWidth > 0;
      const workReady = work?.complete && work.naturalWidth > 0;
      const view = mascotView || heroTurn(opts, north && (puppet ? backReady : heroBackReady(opts.jobClass, opts)), workMix, working);
      const rear = view.rear;
      if (view.width < 1 && !(anim?.ch?.spin && !calm)) {
        const turn = g?.turn ?? opts.turn;
        c.translate(0, -Math.max(0, view.rise - turnHop(turn) * (1 - plant)));
        c.scale(Math.min(1, view.width / turnWidth(turn, plant)), 1);
      }
      const puppetPlate = puppet && (rear ? backReady && back : (working || exact) && workReady && work);
      const pic = puppetPlate || (himg?.complete && himg.naturalWidth ? himg : null);
      const mascotRear = mascotView?.rear;
      // Capture the actual painted hands through the lit body transform.
      // Convert back only after restoring the foreground's facing below.
      const meleeTrail = fancy && anim?.trail && style !== 'ranged' && style !== 'magic';
      const tracing = meleeTrail && (anim.ch?.impact || anim.ch?.trail < 1 || (anim.trail2 && anim.ch?.trail2 < 1));
      const castAge = style === 'magic' && clip ? k - clip.hits?.[0] : -1;
      const contact = hasMascot && fancy && !opts.concealed && (tracing || (castAge >= 0 && castAge < .18))
        ? { magic: style === 'magic' } : null;
      const layered = hasMascot || (!puppetPlate && ((rear && !puppet && drawHeroBack(c, { ...opts, backView: true }))
        || !puppet && (drawHeroRig(c, opts) || drawRangedHeroRig(c, opts) || drawProfessionRig(c, opts, HERO_ART_FEET, face))));
      if (hasMascot) {
        drawMascotHero(c, mascotView.body, opts, HERO_ART_FEET, face, mascotRear, contact, plant ? b : null);
      } else if (!layered && pic) {
        const s = heroArtScale(pic);
        const w = pic.naturalWidth * s, h = pic.naturalHeight * s;
        const gait = g ?? (opts.moving ? { phase: t * .007, move: 1 } : undefined);
        heroPuppet(c, pic, w, h, gait, t, calm, rear, () => {
          if (exact && puppet) puppetEquipment(c, opts, rear, rear || anim?.theft ? 1 : 1 - workMix);
          if (!rear && working && workReady && (!exact || (!anim.theft && workMix > 0.01))) {
            const joints = PUPPET_WORK[opts.jobClass];
            c.save();
            if (exact) c.globalAlpha *= workMix;
            drawHeroArm(c, anim, 'back', -11, joints.back);
            drawHeroArm(c, anim, 'front', -11, joints.front);
            c.restore();
          } else if (!rear && !exact && anim && !profession) drawPictureTool(c, anim);
        });
      }
      c.restore();
      if (layer) { finishHeroLight(screen, opts.light, face, opts.sprites, opts.shadowClone && opts, visibility); c = screen; }
      if (layered || pic) {
        if (opts.concealed) return;
        // A melee clip draws its own weapon's swoosh in place of the generic crescent.
        const mirrorTrail = mascotRear || (exact && rear && opts.jobClass === 'swordsman');
        if (mirrorTrail) { c.save(); c.scale(-1, 1); }
        const main = contact && heroLocalPoint(c, contact.main);
        if (meleeTrail) drawWeaponTrail(c, anim, accent, main, contact && heroLocalPoint(c, contact.off));
        else if (main && contact.magic) castGlint(c, main, castAge, accent);
        if (mirrorTrail) c.restore();
        return;
      }
    }
    // While class art loads, the A-Worthy mascot wears its rust tunic.
    const dancer = style === 'dance';
    // Drawn at the painted heroes' size: the mascot is scaled up from the feet.
    if (dancer) { c.translate(0, 13); c.scale(1.3, 1.3); c.translate(0, -13); }
    const headwear = classHeadwear(opts.outfitClass || opts.jobClass);
    const showArmour = headwear !== 'work' && !exact && opts.hasBody;
    const body = dancer ? '#EF8AB4' : showArmour ? '#b9c2cc' : '#C0392B';
    const q = strideKey();
    const was = _anim.stride; _anim.stride = q;
    // cape (behind everything), sways with motion
    if (!exact && opts.hasCape) {
      const sw = Math.sin((opts.time || 0) * 0.012) * 1.4;
      c.fillStyle = '#8a2f44';
      path(c, () => { c.moveTo(-6, -4); c.lineTo(6, -4); c.lineTo(8 + sw, 13); c.lineTo(-8 + sw, 13); });
      c.fill();
      c.fillStyle = '#a83a52'; rr(c, -6, -5, 12, 3, 1); c.fill();
      c.strokeStyle = '#6e2436'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2, -3); c.lineTo(-3 + sw, 12); c.moveTo(2, -3); c.lineTo(3 + sw, 12); c.stroke();
    }
    // The hero's body (capsule, armour, helm) is cached per look and walk pose;
    // the cape, weapon and halo stay live because they animate continuously.
    const showHelm = headwear === 'plate' || (headwear !== 'work' && !exact && opts.hasHelm);
    drawCached(c, `hero|${dancer ? 'd' : showArmour ? 1 : 0}|${showHelm ? 1 : 0}|${q}`, MASCOT_BOX, (c) => {
    mascot(c, { shirt: body });
    if (dancer) {
      // A flared silk skirt with a gold waistband, and a feathered headdress.
      path(c, () => { c.moveTo(-6.5, 5); c.lineTo(6.5, 5); c.quadraticCurveTo(10, 10, 10.5, 13); c.quadraticCurveTo(0, 15.5, -10.5, 13); c.quadraticCurveTo(-10, 10, -6.5, 5); });
      fill(c, '#FFD6E6'); line(c, M_INK, 1);
      c.strokeStyle = 'rgba(239,138,180,0.7)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-3, 6); c.lineTo(-5, 13.4); c.moveTo(3, 6); c.lineTo(5, 13.4); c.moveTo(0, 6); c.lineTo(0, 14); c.stroke();
      rr(c, -7, 3.6, 14, 2.2, 1); fill(c, '#F5B82E'); line(c, M_INK, 0.8);
      if (showHelm) {
        path(c, () => { c.moveTo(-6, -15); c.quadraticCurveTo(0, -18.5, 6, -15); c.lineTo(5.5, -13.6); c.quadraticCurveTo(0, -16.6, -5.5, -13.6); });
        fill(c, '#F5B82E'); line(c, M_INK, 0.8);
        c.fillStyle = '#EF8AB4';
        for (const [fx, ang] of [[-4, -0.85], [-1.6, -0.3], [1.6, 0.3], [4, 0.85]]) { c.save(); c.translate(fx, -16.4); c.rotate(ang); c.beginPath(); c.ellipse(0, -2, 1.3, 2.4, 0, 0, Math.PI * 2); c.fill(); line(c, M_INK, 0.7); c.restore(); }
        c.fillStyle = '#9adcff'; circle(c, 0, -15.6, 1); c.fill();
      }
    } else if (showArmour) {
      // plated armour over the capsule: pauldrons, chest seam + rivets
      c.fillStyle = shade(body, 0.08); circle(c, -6.2, -2.2, 2.6); c.fill(); line(c, M_INK, 1); circle(c, 6.2, -2.2, 2.6); c.fill(); line(c, M_INK, 1);
      c.strokeStyle = shade(body, -0.3); c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, 10); c.stroke();
      c.fillStyle = '#eef2f6'; for (const [rx, ry] of [[-3, 0.5], [3, 0.5], [-3, 4], [3, 4]]) { circle(c, rx, ry, 0.55); c.fill(); }
    } else {
      // a small gold sun pip on the tunic, the brand's marker pop
      c.fillStyle = '#F5B82E'; circle(c, -3.4, 2.2, 1.3); c.fill(); line(c, M_INK, 0.7);
    }
    if (showHelm && !dancer) {
      path(c, () => { c.arc(0, -16.9, 7.7, Math.PI, 0); c.closePath(); }); fill(c, '#879fc0'); line(c, M_INK, 1.2);
      for (const x of [-8.2, 5.8]) {
        rr(c, x, -18.1, 2.4, 6.5, 1); fill(c, '#9db3d2'); line(c, M_INK, .8);
        circle(c, x + 1.2, -14.3, .65); fill(c, '#ffd275');
      }
      rr(c, -8.2, -18.8, 16.4, 1.9, .8); fill(c, '#dfecd9'); line(c, M_INK, .8);
      rr(c, -.95, -25, 1.9, 6.8, .7); fill(c, '#e3f0ff'); line(c, M_INK, .65);
      circle(c, 0, -18.4, 1.33); fill(c, '#C0392B'); line(c, M_INK, .65);
    }
    });
    _anim.stride = was;
    // weapon, held in the right mitten, animated through each attack
    // (opts.swingK: 0..1 progress of the current swing, or -1 when idle).
    const k = opts.swingK ?? -1;
    if (exact && anim?.kind === 'skill') drawPictureTool(c, anim);
    else if (exact) drawEquippedArms(c, opts, 7.5, -5, -7.5, -5, 1, false, true);
    const showWeapon = !exact && opts.hasWeapon;
    if (showWeapon && opts.weaponType === 'ranged') {
      // Bow: the string draws back with an arrow nocked, then snaps on release.
      const draw = k < 0 ? 0 : k < 0.55 ? Math.sin((k / 0.55) * Math.PI / 2) : 0;
      const twang = k >= 0.55 ? Math.sin((k - 0.55) * 40) * (1 - k) * 2.2 : 0;
      const sx = 11.6 - draw * 6.5 + twang;
      c.lineCap = 'round';
      c.strokeStyle = M_INK; c.lineWidth = 3; c.beginPath(); c.arc(8.5, 1, 10, -Math.PI * 0.42, Math.PI * 0.42); c.stroke();
      c.strokeStyle = '#B07D2A'; c.lineWidth = 1.7; c.beginPath(); c.arc(8.5, 1, 10, -Math.PI * 0.42, Math.PI * 0.42); c.stroke();
      c.strokeStyle = '#F0EEE8'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(11.6, -8.3); c.lineTo(sx, 1); c.lineTo(11.6, 10.3); c.stroke(); // string
      if (draw > 0.05) {   // nocked arrow
        c.strokeStyle = '#8A5A2B'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(sx, 1); c.lineTo(sx + 13, 1); c.stroke();
        c.fillStyle = '#cfd6dd'; path(c, () => { c.moveTo(sx + 15.5, 1); c.lineTo(sx + 12.5, -0.9); c.lineTo(sx + 12.5, 2.9); }); c.fill();
      }
      c.lineCap = 'butt';
      circle(c, sx - 1.5 + (draw > 0.05 ? 0 : 3), 3 + (draw > 0.05 ? -2 : 1), 1.8); fill(c, '#ffffff'); line(c, M_INK, 1);
    } else if (showWeapon && opts.weaponType === 'magic') {
      // Staff: tips toward the foe while the orb swells and flares.
      const flare = k < 0 ? 0 : Math.sin(k * Math.PI);
      c.save(); c.translate(10.8, 4); c.rotate(flare * 0.45); c.translate(-10.8, -4);
      c.lineCap = 'round';
      c.strokeStyle = M_INK; c.lineWidth = 3; c.beginPath(); c.moveTo(10.4, 12); c.lineTo(12.6, -14); c.stroke();
      c.strokeStyle = '#8A5A2B'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(10.4, 12); c.lineTo(12.6, -14); c.stroke();
      c.lineCap = 'butt';
      if (fancy && flare > 0) {
        c.fillStyle = `rgba(${accent?.rgb || '200,150,255'},${(0.45 * flare).toFixed(3)})`; circle(c, 12.8, -16, 5 + flare * 5); c.fill();
      }
      circle(c, 12.8, -16, 2.8 + flare * 1.6); fill(c, flare > 0.4 ? '#C890F0' : '#9B52AD'); line(c, M_INK, 1.1);
      c.fillStyle = 'rgba(255,255,255,0.7)'; circle(c, 12, -16.9, 0.9 + flare); c.fill();
      c.restore();
      circle(c, 10.8, 4, 1.8); fill(c, '#ffffff'); line(c, M_INK, 1);
    } else if (showWeapon && dancer) {
      // Whip: coiled at rest; on an attack it winds back, then snaps out in a
      // travelling wave and cracks at the tip.
      const t = opts.time || 0;
      const reach = k < 0 ? 0 : k < 0.25 ? -0.3 * (k / 0.25) : k < 0.55 ? -0.3 + 1.3 * ((k - 0.25) / 0.3) : 1 - (k - 0.55) / 0.45;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const pts = [];
      if (reach <= 0.02) {
        // idle: a loose loop hanging from the hand, swaying gently
        const sw = Math.sin(t * 0.004) * 0.8;
        pts.push([10.6, 4], [13.5 + sw, 8], [12 + sw, 12], [9 + sw, 11], [10 + sw, 8.5], [14 + sw, 10]);
      } else {
        const len = 6 + reach * 30, seg = 7;
        for (let i = 0; i <= seg; i++) {
          const f = i / seg;
          pts.push([10.6 + f * len, 4 - f * 3 + Math.sin(f * 7 - (k || 0) * 18) * (2.5 * f) * (1.2 - reach * 0.6)]);
        }
      }
      const stroke = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; c.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); }
        c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); c.stroke(); };
      stroke(2.6, M_INK); stroke(1.3, '#8A5A2B');
      if (fancy && reach > 0.85) {   // the crack: a little starburst at the tip
        const [tx, ty] = pts[pts.length - 1];
        c.fillStyle = '#FFE89A';
        c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 1.4 : 4; c.lineTo(tx + Math.cos(a) * r, ty + Math.sin(a) * r); } c.closePath(); c.fill();
        line(c, accent?.colour || M_INK, accent ? 1.2 : 0.6);
      }
      c.restore();
      rr(c, 8.8, 2.4, 3.6, 4, 1.4); fill(c, '#5A3A1E'); line(c, M_INK, 0.8);   // handle
      circle(c, 10.6, 4, 1.8); fill(c, '#ffffff'); line(c, M_INK, 1);
    } else if (showWeapon) {
      // Sword: wind up behind, sweep through the strike, follow through, recover.
      const ease = (t) => 1 - (1 - t) * (1 - t);
      const ang = k < 0 ? 0
        : k < 0.3 ? -1.0 * ease(k / 0.3)
        : k < 0.62 ? -1.0 + 2.4 * ease((k - 0.3) / 0.32)
        : 1.4 * (1 - ease((k - 0.62) / 0.38));
      c.save(); c.translate(10, 4); c.rotate(ang); c.translate(-10, -4);
      if (fancy && k > 0.3 && k < 0.7) {   // motion smear behind the blade
        c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath(); c.arc(10, 4, 17, -Math.PI / 2 - 0.9, -Math.PI / 2 - 0.15);
        if (accent) {
          c.strokeStyle = `rgba(${accent.rgb},0.75)`; c.stroke();
          c.strokeStyle = accent.light; c.lineWidth = 2;
        }
        c.stroke();
      }
      c.strokeStyle = M_INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10.6, 2); c.lineTo(14.6, -16); c.stroke();
      c.strokeStyle = '#e9edf2'; c.lineWidth = 2; c.beginPath(); c.moveTo(10.6, 2); c.lineTo(14.6, -16); c.stroke();
      c.fillStyle = '#ffffff'; circle(c, 14, -14, 0.7); c.fill(); // tip glint
      c.strokeStyle = M_INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(8.6, 1); c.lineTo(13.2, 2.4); c.stroke();
      c.strokeStyle = '#F5B82E'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(8.6, 1); c.lineTo(13.2, 2.4); c.stroke(); // crossguard
      c.lineCap = 'butt';
      c.restore();
      circle(c, 10, 4, 1.8); fill(c, '#ffffff'); line(c, M_INK, 1); // mitten over the grip
    }
    // off-hand dagger when dual wielding: a short blade in the left mitten that
    // jabs on the follow-up beat of each swing
    if (!exact && opts.dualWield) {
      const ease = (t) => 1 - (1 - t) * (1 - t);
      const jab = k < 0.35 ? 0 : k < 0.7 ? ease((k - 0.35) / 0.35) : 1 - ease((k - 0.7) / 0.3);
      c.save(); c.translate(-10, 4); c.rotate(0.5 - jab * 1.3); c.translate(10, -4);
      c.lineCap = 'round';
      c.strokeStyle = M_INK; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-10.4, 2); c.lineTo(-12.8, -9); c.stroke();
      c.strokeStyle = '#e9edf2'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-10.4, 2); c.lineTo(-12.8, -9); c.stroke();
      c.strokeStyle = M_INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-12.6, 1.2); c.lineTo(-8.4, 2.4); c.stroke();
      c.strokeStyle = '#F5B82E'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-12.6, 1.2); c.lineTo(-8.4, 2.4); c.stroke();
      c.lineCap = 'butt';
      c.restore();
      circle(c, -10, 4, 1.8); fill(c, '#ffffff'); line(c, M_INK, 1);
    }
    // shield, strapped to the off-hand
    if (!exact && opts.hasShield) {
      const sx = -12, sy = 3;
      path(c, () => {
        c.moveTo(sx, sy - 7); c.lineTo(sx + 4, sy - 5); c.lineTo(sx + 4, sy + 3);
        c.quadraticCurveTo(sx + 4, sy + 8, sx, sy + 10);
        c.quadraticCurveTo(sx - 4, sy + 8, sx - 4, sy + 3); c.lineTo(sx - 4, sy - 5);
      });
      fill(c, '#8a96a2'); line(c, OUTLINE, 1.1);
      c.fillStyle = 'rgba(255,255,255,0.32)';
      path(c, () => { c.moveTo(sx - 3, sy - 4); c.lineTo(sx - 1, sy - 4); c.lineTo(sx - 1, sy + 6); c.lineTo(sx - 3, sy + 4); }); c.fill();
      c.fillStyle = '#e6b34a'; circle(c, sx, sy, 1.7); c.fill(); // boss/emblem
      c.fillStyle = '#fff3c0'; circle(c, sx - 0.5, sy - 0.7, 0.6); c.fill();
    }
  }, canPaint && !!opts.gait);
}

// ================= OBJECTS =================
// Objects that never animate are cached as bitmaps; trees too, with their
// sway applied as a gentle lean about the trunk base.
const CACHED_OBJECTS = new Set(['tree', 'anvil', 'craft', 'bank', 'rest', 'agility', 'stall', 'transport', 'scenery', 'restore', 'reclaim']);

// Painted world art (assets/world/<key>.webp): trees and their stumps, ore
// rocks, stations, stalls, agility obstacles, scenery, fishing spots and Hunter
// traps. Each entry is [max width, max height, feet below the tile centre] in
// pixels; the picture is fitted inside and stood on that line. The drawn
// sprites are still used while their pictures load and in headless tests.
const TREE_IDS = ['tree', 'oak', 'willow', 'rain_tree', 'yew_tree', 'magic_tree', 'bamboo', 'angsana', 'teak', 'mangrove', 'mahogany', 'tembusu',
  'seraya_tree', 'meranti_tree', 'chengal_tree', 'starfall_banyan', 'moonlit_kapok', 'keramat_tree', 'gelam_tree', 'sea_apple_tree', 'simpoh_tree', 'nyatoh_tree',
  'jelutong_tree', 'keruing_tree', 'empyrean_fig', 'rhu_tree', 'damar_tree', 'paper_mulberry',
  ...PORT_RESOURCES.filter(r => r.node.type === 'tree').map(r => r.id),
  ...ISLAND_GATHERING.map(row => row.tree)];
const ORDINARY_ROCK_IDS = ['copper', 'tin', 'iron', 'coal', 'mithril', 'adamantite', 'runite', 'gold', 'clay', 'limestone', 'silver', 'sandstone', 'gem', 'granite', 'laterite', 'quartz', 'shale', 'quartzite'].map((o) => `${o}_rock`);
const ROCK_IDS = [...ORDINARY_ROCK_IDS,
  ...PORT_RESOURCES.filter(r => r.node.type === 'rock').map(r => r.id),
  ...ISLAND_GATHERING.map(row => row.rock),
  'obsidian_vein', 'orichalcum_rock', 'jade_seam', 'fallen_star', 'skyglass_crystal', 'eternal_lode',
  'ochre_clay_bank', 'moonstone_vein', 'empyrean_lode', 'brine_clay_seam', 'mandai_garnet_seam',
  'essence_crystal'];   // Enchanting's crystal (December batch 03): it never runs dry, so it has no spent picture
const DIVE_ART = ['shell_shallows', 'sea_glass_cove', 'oyster_bed', 'coral_garden', 'cowrie_reef', 'pearl_oyster_reef', 'sunken_junk',
  'black_coral_reef', 'dragon_coral_reef', 'abyssal_pearl_bed', 'moonlit_lagoon', 'star_coral_trench', 'rift_reef', 'sunken_palace',
  'sea_lettuce_bed', 'empyrean_reef', 'grape_sea_garden', 'abalone_shelf', 'kelp_channel', 'sapphire_grotto'];
const DIG_ART = ['kampong_ruins', 'coastal_midden', 'river_godowns', 'ubin_dig', 'fort_canning_dig', 'kelong_dig', 'plantation_dig',
  'porcelain_wharf_dig', 'dragon_kiln_dig',
  'hermit_camp', 'old_shipyard', 'stargazer_terrace', 'buried_courtyard', 'temasek_palace_dig', 'changi_village_dig', 'mandai_kiln_dig', 'empyrean_archive', 'kampong_ruins-1', 'ubin_netmakers_dig'];
const FARM_BED_BOX = [42, 36, 15];
// A tall plant adds 25 px above the 180 × 155 bed. Both pictures keep the
// same fit and ground line, so the bed stays put through planting and harvest.
const FARM_TALL_BOX = [42, 36 * 180 / 155, 15];
const FARM_TALL_CROPS = new Set(['rambutan', 'mangosteen', 'durian', 'torch_ginger', 'black_nutmeg', 'golden_durian',
  'peach_of_immortality', 'sunfruit', ...DURIAN_CULTIVARS.map(([id]) => id)]);
const RUN_ART_FRAME = [0, 40, 116, 74];   // the painted water inside the tall source canvas
const WORLD_ART_FRAMES = { 'obj-ubin_grunter_run': RUN_ART_FRAME, 'obj-changi_squid_run': RUN_ART_FRAME };
const FARM_GENERIC_FRAMES = [0, 1, 2, 3, 4].map((stage) => `obj-farm_patch-${stage}`);
const FARM_CROP_FRAMES = new Map(CROPS.map(([crop]) => [crop, [FARM_GENERIC_FRAMES[0], FARM_GENERIC_FRAMES[1],
  ...[2, 3, 4].map((stage) => `obj-farm_patch-${crop}-${stage}`)]]));
const farmArtFrames = (crop) => FARM_CROP_FRAMES.get(crop) ?? FARM_GENERIC_FRAMES;
const MRT_FALLBACK = 'obj-mrt_station';
// Shared counters reuse the source's dimensions, hit area and cache revision.
const WORKSHOP_ART = Object.values(TRADE_WORKSHOPS).filter(({ art }) => !art).map(({ objId }) => `obj-${objId}`);
// Distance from the painted roof crown to each nameplate bracket's seat.
const MRT_ROOF_MOUNTS = {
  ...STATION_MOUNTS,
  'obj-mrt-bugis': [14, 4], 'obj-mrt-changi': [7, 4], 'obj-mrt-chinatown': [13, 9],
  'obj-mrt-elevated': [7, 3], 'obj-mrt-garden': [4, 6], 'obj-mrt-marina': [21, 11],
  'obj-mrt-punggol': [4, 1], 'obj-mrt-sentosa': [5, 1], 'obj-mrt-stadium': [7, 3],
  'obj-mrt-tropical': [5, 1],
};
const WORLD_ART = {
  ...Object.fromEntries(PORT_RESOURCES.filter(r => !['tree', 'rock'].includes(r.node.type))
    .map(({ id, node }) => [`obj-${id}`, node.type === 'dive' ? DIVE_BED_BOX : node.type === 'dig' ? DIG_SITE_BOX : [48, 43, 14]])),
  ...Object.fromEntries(Object.keys(STATION_MOUNTS).map(key => [key, [120, 80, 16]])),
  ...Object.fromEntries(Object.keys(HERITAGE_FACADES).map(id => [`obj-${id}`, [128, 128, 16]])),
  ...Object.fromEntries(TREE_IDS.flatMap((t) => [[`tree-${t}`, [66, 74, 15]], [`stump-${t}`, [34, 28, 14]]])),
  ...Object.fromEntries([...ROCK_IDS, ...TRADE_MINERALS.map((m) => m.objId)].map((r) => [`rock-${r}`, [38, 34, 14]])),
  ...Object.fromEntries([...FORAGE_PATCHES, ...COMMUNITY_GARDENS].filter(({ art }) => !art)
    .map(({ objId }) => [`obj-${objId}`, [48, 43, 14]])),
  ...Object.fromEntries(WORKSHOP_ART.map((key) => [key, [62, 55, 16]])),
  ...Object.fromEntries(RECLAIM_SITES.map(({ objId }) => [`obj-${objId}`, [40, 42, 14]])),
  'rock-empty': [36, 32, 14],
  'obj-furnace': [50, 50, 16], 'obj-anvil': [40, 38, 15], 'obj-range': [50, 46, 16], 'obj-crafting_table': [52, 42, 16],
  'obj-apothecary_table': [52, 42, 16], 'obj-fletching_bench': [52, 42, 16], 'obj-bank_booth': [56, 54, 16],
  'obj-shrine': MONUMENT_ART_BOX, 'obj-gate_shrine': [54, 56, 16], 'obj-mascot_statue': [48, 54, 16],
  [MRT_FALLBACK]: [96, 66, 16],
  'obj-mrt-sentosa': [118, 76, 16], 'obj-mrt-chinatown': [110, 84, 16], 'obj-mrt-garden': [114, 82, 16],
  'obj-mrt-marina': [118, 84, 16], 'obj-mrt-punggol': [112, 74, 16], 'obj-mrt-changi': [118, 78, 16],
  'obj-mrt-bugis': [112, 86, 16], 'obj-mrt-elevated': [116, 84, 16], 'obj-mrt-tropical': [110, 78, 16],
  'obj-mrt-stadium': [118, 80, 16],
  // Render-only district vistas (districtscenery.js), each fitted to its local ground or waterline.
  'obj-region-palawan': [160, 103, 4], 'obj-region-changi-shade': [116, 83, 15],
  'obj-region-coney': [114, 101, 15], 'obj-region-chek-jawa': [92, 128, 14],
  'obj-region-st-johns': [110, 75, 4], 'obj-region-hantu': [126, 57, 3],
  'obj-region-rail-cottage': [115, 84, 15], 'obj-region-macritchie': [126, 81, 15],
  'obj-region-buloh-pod': [95, 72, 14], 'obj-region-jurong-rasau': [124, 72, 14],
  'obj-region-tuas-containers': [129, 95, 15], 'obj-region-punggol-lookout': [116, 78, 13],
  'obj-stall_food': [56, 50, 16], 'obj-stall_market': [56, 50, 16], 'obj-stall_gem': [56, 50, 16],
  'obj-stall_spice': [56, 50, 16], 'obj-stall_textile': [56, 50, 16], 'obj-stall_produce': [56, 50, 16],
  'obj-stall_seafood': [56, 50, 16], 'obj-stall_goldsmith': [56, 50, 16],
  'obj-agility_course': [60, 48, 16], 'obj-agility_balance': [50, 34, 15], 'obj-agility_net': [46, 46, 16],
  'obj-agility_rope': [44, 46, 16], 'obj-agility_ledge': [44, 42, 16], 'obj-agility_zip': [48, 46, 16],
  'obj-wall': [40, 36, 15], 'obj-fence': [40, 34, 15], 'obj-bush': [34, 30, 14],
  'obj-flower': [28, 26, 13], ...Object.fromEntries([1, 2, 3].flatMap((n) => [[`obj-flower-${n}`, [28, 26, 13]], [`obj-bush-${n}`, [34, 30, 14]]])),
  'obj-palm': [50, 66, 15], 'obj-lamp': [24, 54, 15], 'obj-sign': [28, 38, 15],
  'obj-fishing_spot': [42, 30, 12], 'obj-rod_spot': [42, 34, 12], 'obj-sea_rod_spot': [42, 34, 12],
  'obj-fishing_cage': [42, 36, 12], 'obj-grouper_spot': [42, 32, 12], 'obj-harpoon_spot': [42, 34, 12],
  // The one-fish spots' own pictures (FISH_SPOTS in objects.js), so they stop borrowing a tool spot's.
  ...Object.fromEntries(['sardine', 'mackerel', 'salmon', 'tilapia', 'perch', 'keli', 'goby', 'pike', 'peacock_bass', 'belida', 'eel',
    'temensis', 'snakehead', 'arapaima', 'milkfish', 'barramundi', 'mangrove_jack', 'queenfish', 'red_drum',
    'golden_snapper', 'threadfin', 'pomfret', 'tenggiri', 'longfin', 'coral_trout', 'diamond_trevally', 'cobia', 'hybrid_grouper',
    'giant_trevally', 'swordfish', 'stingray', 'shark', 'manta', 'asian_arowana'].map((k) => [`obj-${k}_spot`, [42, 34, 12]])),
  'obj-gourami_spot': [42, 34, 12], 'obj-striped_mullet_spot': [42, 34, 12], 'obj-rabbitfish_spot': [42, 34, 12],
  'obj-tiger_barb_spot': [42, 34, 12], 'obj-sand_whiting_spot': [42, 34, 12],
  'obj-ubin_grunter_run': [42, 34, 12], 'obj-changi_squid_run': [42, 34, 12],
  'obj-glass_perchlet_spot': [42, 34, 12], 'obj-flower_crab_spot': [42, 36, 12], 'obj-empyrean_voidfin_spot': [42, 34, 12],
  'obj-quail_covey': [40, 34, 14], 'obj-bird_snare': [40, 34, 14], 'obj-squirrel_trap': [40, 34, 14], 'obj-lizard_snare': [40, 34, 14],
  'obj-mousedeer_trail': [40, 34, 14], 'obj-boar_pit': [42, 34, 14], 'obj-python_trap': [44, 34, 14],
  'obj-crocodile_trap': [44, 32, 14], 'obj-hornbill_nest': [40, 40, 14], 'obj-qilin_trail': [40, 34, 14],
  // A resource zone's signpost wears its skill's sign (world.js gives it `art`).
  ...Object.fromEntries(['mining', 'woodcutting', 'fishing', 'hunter'].map((k) => [`obj-sign-${k}`, [34, 44, 15]])),
  // Story objects (story.js, lore.js): a hidden lore note and a turned-over stall.
  'obj-lore_scroll': [30, 32, 14], 'obj-ransacked_stall': [56, 50, 16],
  // Gameplay pack: the endgame fishing spots, Hunter grounds, Thieving chests and
  // agility obstacles, the Endless Gate, the kampong home and the gravestone.
  ...Object.fromEntries(['dorado_spot', 'bluefin_spot', 'sailfish_spot', 'moonfish_spot', 'rift_eel_spot'].map((k) => [`obj-${k}`, [44, 34, 12]])),
  'obj-arowana_pool': [46, 38, 12],
  ...Object.fromEntries(['pangolin_burrow', 'colugo_trap', 'tiger_trail', 'garuda_nest', 'naga_track', 'phoenix_roost',
    'civet_trail', 'sunbird_nest', 'simurgh_perch', 'tailorbird_thicket', 'dragonfly_pool', 'flying_fox_roost',
    'kingfisher_bank', 'otter_holt', 'fiddler_crab_flat', 'weaver_colony', 'porcupine_den', 'owl_hollow',
    'orchid_mantis_patch', 'cloud_leopard_ledge', 'moon_hare_glade'].map((k) => [`obj-${k}`, [44, 38, 14]])),
  ...Object.fromEntries(['temple_vault', 'observatory_chest', 'smugglers_hold', 'rift_treasury'].map((k) => [`obj-${k}`, [50, 46, 16]])),
  ...Object.fromEntries(Object.entries({
    supertree_skyway: ['stairs', 'bridge', 'vines', 'zipline'], container_yard_run: ['stack', 'gap', 'crane', 'ropes', 'chute'],
    canopy_course: ['rope_bridge', 'vine_swing', 'treetop_walk', 'log_slide'], cloud_steps: ['ledge', 'stepping_stones', 'rock_climb', 'cloud_bridge', 'glide'],
    wraith_run: ['gravestones', 'broken_pier', 'lantern_swing', 'ghost_bridge'], rift_leap: ['chasm', 'floating_rocks', 'chain_climb', 'void_bridge', 'portal_dive'],
  }).flatMap(([c, parts]) => parts.map((p) => [`obj-${c}_${p}`, [56, 50, 16]]))),
  'obj-wave_gate': [52, 54, 16], 'obj-wave_exit': [50, 52, 16],
  'obj-home_plot': [40, 38, 15], 'obj-home_chest': [44, 38, 15], 'obj-home_trophy': [46, 44, 16],
  'obj-gravestone': [28, 34, 14],   // where you last fell (grave.js)
  // New-skills pack (WO-3 to WO-5): Diving's reefs, Archaeology's dig sites and
  // restoration bench, the lumber yards' stations, the home builds and your hawker stall.
  ...Object.fromEntries(DIVE_ART.map((id) => [`obj-${id}`, DIVE_BED_BOX])),
  ...Object.fromEntries(DIG_ART.map((id) => [`obj-${id}`, DIG_SITE_BOX])),
  'obj-restoration_bench': [52, 42, 16],
  'obj-sawmill': [52, 44, 16], 'obj-kiln': [50, 50, 16], 'obj-workbench': [52, 42, 16], 'obj-home_workbench': [52, 44, 16],
  'obj-batik_loom': [44, 49, 16], 'obj-busker_stage': [52, 50, 16], 'obj-sailing_landing': [49, 48, 16],
  'obj-home_parlour': [56, 46, 16], 'obj-home_bed': [56, 44, 16], 'obj-home_altar': [46, 50, 16], 'obj-home_bank': [46, 40, 15],
  'obj-home_portal': [52, 54, 16], 'obj-hawker_counter': [64, 56, 16], 'obj-ferry_landing': [63, 65, 2],
  // A world event's node (worldevents.js): the rare shoal, the meteorite and the ancient tree.
  'obj-event_shoal': [48, 36, 12], 'rock-meteorite': [42, 36, 14], 'tree-ancient': [72, 78, 15],
  // Animated campfires and farm patches. Sowing and empty soil look the same for every crop.
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`obj-fire-${i}`, [32, 42, 14]])),
  ...Object.fromEntries(FARM_GENERIC_FRAMES.map((frame) => [frame, FARM_BED_BOX])),
  ...Object.fromEntries([...FARM_CROP_FRAMES].flatMap(([crop, frames]) => frames.slice(2)
    .map((frame) => [frame, FARM_TALL_CROPS.has(crop) ? FARM_TALL_BOX : FARM_BED_BOX]))),
  // The raincap trail (fieldweather.js), bare and sprouted after rain: the renderer picks the state.
  ...Object.fromEntries([0, 1].map((i) => [`obj-raincap_patch-${i}`, [36, 24, 13]])),
  // Landmarks (landmarks.js): drawn across their footprint, a little wider than it.
  ...Object.fromEntries([
    ...Object.entries(OBJECTS).filter(([id, d]) => d.footprint && !d.portFacade && !GENERATION_ONLY_SCENERY.has(id)),
    ['ubin_kampong_house', OBJECTS.stilt_house], ['changi_hawker_front', OBJECTS.stilt_house],
    ['temasek_conservation_house', OBJECTS.stilt_house], ['transit_road_flats', OBJECTS.hdb_block],
  ].map(([id, d]) => [`obj-${id}`, [d.footprint[0] * 32 * (d.artScale || 1.1), 999, 16]])),
  // Set dressing: one-tile props, most fitted in a 40 px box, a few taller or smaller.
  ...Object.fromEntries(Object.entries(OBJECTS).filter(([, d]) => d.prop).map(([id]) => [`obj-${id}`, [40, 40, 15]])),
  ...Object.fromEntries(Object.entries({
    heritage_lamp: [30, 54], lantern_post: [44, 52], bollard_light: [22, 32], trail_marker: [22, 36], trail_signpost: [32, 46],
    ghost_lantern: [38, 50], cloud_lantern: [38, 48], prayer_flags: [40, 52], leaning_palm: [50, 60], beach_umbrella_red: [46, 50],
    beach_umbrella_teal: [46, 50], rusty_tank: [42, 54], hawker_stall_noodle: [50, 52], hawker_stall_satay: [50, 52], hawker_stall_drinks: [50, 52],
    hawker_stall_fruit: [50, 50], fish_stall: [50, 48], bird_hide: [46, 46], kelong_stilts: [40, 46], stone_lion: [36, 44], roadside_shrine: [34, 46],
    signboard: [32, 44], incense_urn: [32, 40], kopitiam_stool: [34, 28], sampan: [46, 38], boardwalk: [42, 36], boardwalk_corner: [42, 36],
    peranakan_fountain: [64, 56], kopitiam_parasol: [52, 60], lantern_tree: [40, 64], tiled_planter: [62, 44], mural_board: [60, 52], birdcage_pole: [44, 64],
  }).map(([k, [w, h]]) => [`obj-${k}`, [w, h, 15]])),
  // Animated set dressing: washing on a laundry pole, and a lantern swaying overhead.
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`obj-laundry_pole-${i}`, [52, 40, 15]])),
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`obj-five_foot_lantern-${i}`, [30, 34, -12]])),
  // The seven life skills' world objects (December batch 03, WO-14 to WO-21).
  // Each apiary's hive and each farm's pen (and the home's) in three states,
  // which share one crop and foot so a change of state never jumps: a hive
  // empty, filling or full; a pen hungry, content or ready (its animal is drawn
  // in its empty middle). The orchid pot's four stages are drawn by orchidart.js.
  ...Object.fromEntries([...APIARIES.map((a) => a.hive), HOME_HIVE].flatMap((id) => [0, 1, 2].map((i) => [`obj-${id}-${i}`, [40, 46, 14]]))),
  ...Object.fromEntries([...FARMS.map((f) => f.pen), HOME_PEN].flatMap((id) => [0, 1, 2].map((i) => [`obj-${id}-${i}`, [56, 46, 15]]))),
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`obj-orchid_pot-${i}`, [44, 58, 12]])),
  'obj-orchid_board': [40, 48, 15], 'obj-kite_field': [36, 64, 15], 'obj-wau_bench': [52, 46, 16], 'obj-wau_pole': [30, 72, 15],
  'obj-bird_hook': [40, 64, 15], 'obj-bird_corner': [40, 48, 15], 'obj-enchanting_table': [50, 50, 16], 'obj-tinker_bench': [52, 46, 16],
};
// Register dimensions without requesting any pictures until travel.
for (const town of Object.keys(PORT_SIGHTS)) {
  for (const [role, box] of Object.entries(PORT_BOXES)) WORLD_ART[portArtKey(town, role)] = box;
}
for (const { id, buildings } of RAID_VILLAGES) {
  for (const role of Object.keys(buildings)) WORLD_ART[portArtKey(id, role)] = PORT_BOXES[role];
}
for (const id of PORT_TREES) WORLD_ART[worksiteKey(id)] = [72, 80, 15];
for (const id of PORT_ORES) WORLD_ART[worksiteKey(id)] = [42, 36, 14];
for (const id of PORT_REEFS) WORLD_ART[worksiteKey(id)] = DIVE_BED_BOX;
for (const id of PORT_CROPS) WORLD_ART[worksiteKey(id)] = [46, 50, 15];
WORLD_ART[worksiteKey('stump')] = [34, 28, 15];
WORLD_ART[worksiteKey('kelong_dig')] = [36, 25, 14];
WORLD_ART[worksiteKey('bird_snare')] = [40, 34, 15];
for (const country of ['Malaysia', 'Indonesia']) {
  WORLD_ART[worksiteKey(country + '_fish')] = [42, 32, 12];
  for (const id of COUNTRY_PLANTS) WORLD_ART[worksiteKey(country + '_' + id)] = id === 'bamboo' ? [70, 78, 15] : [50, 52, 15];
}

const FIRE_FRAME_MS = 110;
/** A farm patch's growth stage: 0 empty, 1 planted, 2 sprouting, 3 growing, 4 ripe. */
function farmStage(obj) {
  if (!obj.crop) return 0;
  const k = farmProgress(obj);
  return k >= 1 ? 4 : k >= 0.5 ? 3 : k >= 0.15 ? 2 : 1;
}
// World events add an ordinary spot, rock or tree with a def of their own; each
// kind wears its event picture instead (untinted).
const EVENT_ART = { fishing: 'obj-event_shoal', rock: 'rock-meteorite', tree: 'tree-ancient' };
const EVENT_KEYS = new Set(Object.values(EVENT_ART));
/** The painted-art key for a world object, or null to keep its drawn sprite. */
function worldArtKey(obj, time = 0) {
  const t = obj.def.type;
  if (obj.art?.startsWith('overseas/')) return t === 'tree' && obj.depleted ? worksiteKey('stump') : obj.art;
  if (t === 'fire') return `obj-fire-${Math.floor(time / FIRE_FRAME_MS + obj.x * 3 + obj.y) % 4}`;   // each fire on its own beat
  if (t === 'farm') return farmArtFrames(obj.crop)[farmStage(obj)];
  if (t === 'orchid') return ORCHID_POT_KEYS[orchidStage(obj)];
  if (t === 'hive') return `obj-${obj.objId}-${!obj.frame ? 0 : obj.fillLeft > 0 ? 1 : 2}`;   // empty, filling, full (as drawHive)
  if (t === 'pen') return `obj-${obj.objId}-${!obj.fed ? 0 : obj.readyLeft > 0 ? 1 : 2}`;     // hungry, content, ready (as drawKeepPen)
  if (obj.def.frames) return `obj-${obj.objId}-${Math.floor(time / obj.def.frameMs + obj.x * 3 + obj.y) % obj.def.frames}`;   // a looping prop
  if (t === 'rock') return obj.worldEvent ? EVENT_ART.rock : `rock-${obj.def.borrow || obj.objId}`;
  if (obj.worldEvent && !obj.weatherSite && !obj.depleted && EVENT_ART[t]) return EVENT_ART[t];   // a world event's node
  // Palms keep their original crowns while standing, then use the tree stump.
  if (t === 'tree' && !obj.depleted && obj.art && WORLD_ART[obj.art]) return obj.art;
  // A tree without its own picture yet may borrow another's (`borrow`), recoloured by its `tint`.
  if (t === 'tree') return obj.depleted ? `stump-${obj.def.borrow || obj.objId}` : `tree-${obj.def.borrow || obj.objId}`;
  if (obj.art && WORLD_ART[obj.art]) return obj.art;   // one object's own picture (a resource zone's signpost)
  if (t === 'scenery' && BED_LOOKS[obj.objId]) return bedLook(obj).key;   // a flowerbed's own look
  return obj.def.art || `obj-${obj.objId}`;   // an object may borrow another's picture
}
// Flowerbeds and shrubs line the town plazas tile after tile, and one sticker
// repeated forty times reads as wallpaper. So each takes its look from its
// tile: now and then the other plant, one of four pictures of its kind (the
// first now and then in another colour), a touch bigger or smaller (within
// 8%), mirrored or not. Only the drawing changes: the object, and what it says
// when examined, stay as they are. Each tint is baked once (tintedArt), so a
// look costs nothing more per frame.
const BED_VARIANTS = 4;   // obj-flower, obj-flower-1 ... obj-flower-3 (and the same for bush)
const BED_LOOKS = {
  flower: { swap: 0.14, other: 'obj-bush' },
  bush: { swap: 0.18, other: 'obj-flower' },
};
const BED_TINTS = {
  'obj-flower': [[null, 0.48], ['hue-rotate(-40deg)', 0.2], ['hue-rotate(24deg) saturate(1.05)', 0.18], ['saturate(0.3) brightness(1.1)', 0.14]],
  'obj-bush': [[null, 0.6], ['hue-rotate(-14deg) brightness(1.04)', 0.24], ['hue-rotate(10deg) brightness(0.95)', 0.16]],
};
/** The look of the flowerbed or shrub `obj`: { key, tint, s, flip }, the same every time for its tile.
 *  (Worked out once per bed: it was asked for several times a frame for each bed in view.) */
const _bedLooks = new WeakMap();
export function bedLook(obj) {
  const kept = _bedLooks.get(obj);
  if (kept && kept.x === obj.x && kept.y === obj.y && kept.objId === obj.objId) return kept.look;
  const look = bedLookOf(obj);
  _bedLooks.set(obj, { x: obj.x, y: obj.y, objId: obj.objId, look });
  return look;
}
function bedLookOf(obj) {
  const b = BED_LOOKS[obj.objId];
  const kind = tileHash(obj.x, obj.y, 61) < b.swap ? b.other : `obj-${obj.objId}`;
  const v = Math.floor(tileHash(obj.x, obj.y, 65) * BED_VARIANTS);
  const key = v ? `${kind}-${v}` : kind;
  let r = tileHash(obj.x, obj.y, 62), tint = null;
  if (!v) for (const [f, n] of BED_TINTS[kind]) { r -= n; if (r <= 0) { tint = f; break; } }   // the new pictures keep their own colours
  return { key, tint, s: 0.92 + tileHash(obj.x, obj.y, 63) * 0.16, flip: tileHash(obj.x, obj.y, 64) < 0.5 };
}
const _worldImg = new SourceArtCache();
const _worldFrameSets = new Map();
const _preloadedFarmArt = new Set();
// Replaced art gets a new URL so the offline cache serves the current sprite.
const revisedWorldArt = new Set(['obj-heritage_lamp', 'obj-lantern_post', 'obj-fishing_spot', 'obj-rod_spot', 'obj-harpoon_spot', 'obj-hawker_counter',
  ...ROCK_IDS.map((id) => `rock-${id}`), 'rock-meteorite',
  ...[...DIVE_ART, ...DIG_ART, 'restoration_bench'].map((id) => `obj-${id}`)]);
const restoredWorldArt = new Set([
  ...CROPS.flatMap(([id]) => [2, 3, 4].map((stage) => `obj-farm_patch-${id}-${stage}`)),
  ...WORKSHOP_ART,
  ...TRADE_MINERALS.map(({ objId }) => `rock-${objId}`),
]);
const harvestArt = new Set([
  ...[...FORAGE_PATCHES, ...COMMUNITY_GARDENS, ...RECLAIM_SITES].map(({ objId }) => `obj-${objId}`),
  ...ISLAND_GATHERING.flatMap(({ tree }) => [`tree-${tree}`, `stump-${tree}`]),
  ...['gelam_tree', 'simpoh_tree', 'jelutong_tree', 'paper_mulberry', 'rhu_tree', 'nyatoh_tree', 'keruing_tree', 'damar_tree']
    .flatMap(id => [`tree-${id}`, `stump-${id}`]),
  ...['calamansi', 'lemon_balm'].flatMap(id => farmArtFrames(id).slice(2)),
]);
function worldArtSrc(key) {
  if (key.startsWith('overseas/')) return portArtSrc(key);
  if (STATION_MOUNTS[key]) return stationArtSrc(key);
  const version = key === 'obj-shrine' ? '?v=6' : harvestArt.has(key) ? '?v=4'
    : restoredWorldArt.has(key) ? '?v=3' : revisedWorldArt.has(key) ? '?v=2' : '';
  return `assets/world/${key}.webp${version}`;
}
/** Preview a ready harvest without spawning or mutating a world object. */
export function catalogueNodeArt(objId, crop) {
  const def = OBJECTS[objId];
  if (!def?.type) return null;
  let key;
  switch (def.type) {
    case 'raincap': key = 'obj-raincap_patch-1'; break;
    case 'farm': key = farmArtFrames(crop)[4]; break;
    case 'orchid': key = ORCHID_POT_KEYS[3]; break;
    case 'hive': case 'pen': key = `obj-${objId}-2`; break;
    default: key = worldArtKey({ objId, def, x: 0, y: 0 });
  }
  return WORLD_ART[key] ? { src: worldArtSrc(key), tint: def.tint || '' } : null;
}
function worldImage(key, priority = 'high') {
  if (!WORLD_ART[key]) return null;
  const hit = _worldImg.get(key);
  if (hit) return hit;
  if (typeof Image === 'undefined') return null;
  return scenePicture(_worldImg, key, worldArtSrc(key), priority);
}
const readyArt = (img) => img?.complete && img.naturalWidth;

/** Reuse the station painting already on the map for the arrival stamp. */
export function stationSticker(name) {
  const file = districtVisual(name)?.[3];
  if (!file?.startsWith('obj-mrt-entry-')) return null;
  const art = worldImage(file.slice(0, -5), 'low');
  return readyArt(art) ? art : null;
}

/** Use a loaded stand-in while the requested variant or frame decodes. */
function readyWorldArtKey(obj, key) {
  if (key?.startsWith('overseas/')) return key;
  const type = obj.def.type;
  if (obj.objId === 'mrt_station' && key !== MRT_FALLBACK) return readyArt(worldImage(key)) ? key : MRT_FALLBACK;
  if (type === 'farm') {
    const frames = farmArtFrames(obj.crop);
    if (!_preloadedFarmArt.has(frames) || !_worldImg.peek(key)) {
      _preloadedFarmArt.add(frames);
      for (const frame of frames) worldImage(frame);
    }
    // Do not wrap around while loading a younger plant or an empty bed.
    for (let stage = Number(key.at(-1)); stage >= 0; stage--) {
      const frame = frames[stage];
      if (readyArt(worldImage(frame))) return frame;
    }
    return null;
  }
  const count = type === 'fire' ? 4 : type === 'hive' || type === 'pen' ? 3 : obj.def.frames;
  if (!count) return key;
  const split = key.lastIndexOf('-') + 1;
  const prefix = key.slice(0, split);
  let keys = _worldFrameSets.get(prefix);
  if (!keys || !_worldImg.peek(key)) {
    if (!keys) {
      keys = Array.from({ length: count }, (_, i) => prefix + i);
      _worldFrameSets.set(prefix, keys);
    }
    for (const frame of keys) worldImage(frame);
  }
  const current = Number(key.slice(split));
  for (let step = 0; step < count; step++) {
    const frame = keys[(current - step + count) % count];
    if (readyArt(worldImage(frame))) return frame;
  }
  return null;
}
export const worldArt = () => new Set(Object.keys(WORLD_ART).filter(key => !key.startsWith('overseas/')));
function worldLook(obj) {
  return obj.def.type === 'scenery' && BED_LOOKS[obj.objId] ? bedLook(obj) : resourceLook(obj);
}

/** A world object's painted picture fitted to its box ({ img, w, h, foot }),
 *  for the depth view's cast shadows (depthview.js); null while it loads or headless. */
export function worldArtBox(obj, time = 0, out = {}, picking = false) {
  const key = readyWorldArtKey(obj, worldArtKey(obj, time));
  const img = key && worldImage(key);
  if (!readyArt(img)) return null;
  const [mw, mh, foot] = WORLD_ART[key], frame = WORLD_ART_FRAMES[key];
  const look = worldLook(obj);
  const width = frame?.[2] ?? img.naturalWidth, height = frame?.[3] ?? img.naturalHeight;
  const s = Math.min(mw / width, mh / height) * (look?.s ?? 1);
  out.img = img; out.w = width * s * (look?.sx ?? 1); out.h = height * s * (look?.sy ?? 1); out.foot = foot;
  if (obj.def.type === 'transport') out.roofMounts = MRT_ROOF_MOUNTS[key];
  out.offsetX = 0;
  if (obj.def.type === 'orchid') {
    const anchor = width * ORCHID_ART_ANCHOR_X;
    out.offsetX = (width / 2 - anchor) * s;
    if (picking) {
      const [left, top, right, bottom] = ORCHID_PAINT_BOUNDS[orchidStage(obj)];
      out.w = (right - left) * s;
      out.h = (bottom - top) * s;
      out.foot -= (height - bottom) * s;
      out.offsetX = ((left + right) / 2 - anchor) * s;
    }
  }
  out.flip = !!look?.flip;
  if (obj.def.type === 'rock') {
    const rock = rockLayout(obj, img);
    out.w = rock.width; out.h = rock.height; out.foot = rock.foot;
    out.offsetX = rock.dx; out.flip = !!(rock.seed >>> 31);
  }
  out.submerged = rootWaterDepth(obj);
  return out;
}
/** The box a world object's picture is fitted to ([w, h, foot], world px),
 *  known before the picture loads, so the depth view can pass over one far
 *  out of view without asking for it. Null when it has no picture. */
export function worldArtMax(obj, time = 0) {
  if (obj.def?.type === 'reclaim') return [40, 42, 14];
  if (obj.def?.type === 'foodcounter') return obj.compact ? [80, 58, 12] : [102, 74, 12];
  const key = worldArtKey(obj, time);
  return resourceBounds(obj, (key && WORLD_ART[key]) || null);
}
/** Draw a world picture by its key, standing on (cx, footY), fitted to its box.
 *  False while it is still loading (or headless), so the caller draws its own. */
export function drawWorldPicture(ctx, key, cx, footY, sprites = null) {
  const img = worldImage(key);
  if (!img || !img.complete || !img.naturalWidth) return false;
  const [mw, mh] = WORLD_ART[key], frame = WORLD_ART_FRAMES[key];
  const width = frame?.[2] ?? img.naturalWidth, height = frame?.[3] ?? img.naturalHeight;
  const s = Math.min(mw / width, mh / height), w = width * s, h = height * s;
  const original = worldCutout(img);
  const cutout = frame ? original : key.startsWith('obj-raincap_patch-') ? resourceArt(original) : facadeArt(original);
  const x = cx - w / 2, y = footY - h;
  if (frame) {
    if (!sprites?.crop(cutout, ...frame, x, y, w, h)) ctx.drawImage(cutout, ...frame, x, y, w, h);
  } else if (!sprites?.draw(cutout, x, y, w, h)) ctx.drawImage(cutout, x, y, w, h);
  return true;
}
// A borrowed world picture recoloured by its `tint` (a CSS filter), baked once
// per picture and tint. A canvas filter set at draw time costs a layer and a
// filter pass on every draw: a bay of tinted fishing spots did that each frame.
// Bound full-resolution tint canvases by area and count. Different fishing
// grounds and colour variants share a 24 MiB raw-pixel allowance (12 on a
// phone short of memory, artCache.js).
const TINT_PIXEL_LIMIT = memoryLimit(6 * 1024 * 1024);
const _tinted = new ArtCache(memoryLimit(128), { maxWeight: TINT_PIXEL_LIMIT });
export function tintedArt(img, tint, fishing = false) {
  if (!img || !img.naturalWidth) return null;   // not loaded yet: nothing to bake
  const key = `${img.src}|${tint}|${fishing}`;
  let c = _tinted.get(key);
  if (c !== undefined) return c;
  c = null;
  if (typeof document !== 'undefined') {
    try {
      const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const g = cv.getContext('2d');
      if (g && 'filter' in g) {
        g.filter = tint;
        const art = worldCutout(img);
        g.drawImage(fishing ? fishingWaterArt(art) : art, 0, 0);
        c = cv;
      }
    } catch { c = null; }
  }
  _tinted.set(key, c, c ? c.width * c.height : 0);
  return c;
}
function rootWaterDepth(obj) {
  if (!obj.waterRoots) return 0;
  if (obj.depleted) return 0.22;
  return obj.objId === 'mangrove' ? 0.17 : 0.14;
}

function drawRootWater(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,91,99,0.28)';
  ellipse(ctx, x, y + 3, Math.min(w * 0.28, 14), 3.8); ctx.fill();
  ctx.restore();
}

// Draw the broken highlights over the lower roots, at their actual waterline.
// Keeping them within the water tile separates the surface from the dry bank.
function drawRootWake(ctx, x, y, w) {
  const r = Math.min(w * 0.29, 13);
  ctx.save();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = 'rgba(179,229,213,0.54)';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.78, 2.15, 0, Math.PI * 0.06, Math.PI * 0.76);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(149,210,201,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 1.8, r, 2.9, 0, Math.PI * 0.23, Math.PI * 0.61); ctx.stroke();
  ctx.restore();
}

const HEN_THATCH = [null, 'hue-rotate(-19deg) saturate(.94)', 'hue-rotate(13deg) saturate(.9)'];

// Keep a translucent contact stamp immediately before its prop, so a row
// of planters or benches shares one submission even when a hero passes by.
function propShade(ctx, cx, cy, rx, ry, sprites) {
  if (drawContactShade(ctx, cx, cy, rx, ry, sprites)) return;
  sprites?.flush();
  ctx.fillStyle = 'rgba(34,48,74,.16)';
  ellipse(ctx, cx, cy, rx, ry);
  ctx.fill();
}

function drawWorldArt(ctx, obj, img, key, cx, cy, time, upperAlpha, light, bend, smallRaster, closeFishing = false, sprites = null) {
  const [mw, mh, foot] = WORLD_ART[key], frame = WORLD_ART_FRAMES[key];
  const t = obj.def.type;
  const look = worldLook(obj);
  // A bonfire (more logs on one fire, bonfire.js) stands bigger, from its base, as the drawn one did.
  const width = frame?.[2] ?? img.naturalWidth, height = frame?.[3] ?? img.naturalHeight;
  // Leave a channel of open water between adjacent spots. The fish, hit
  // areas and touch targets keep their usual size.
  const s = Math.min((closeFishing ? 29 : mw) / width, mh / height) * (look?.s ?? 1) * (t === 'fire' ? fireScale(obj) : 1);
  const w = width * s * (look?.sx ?? 1), h = height * s * (look?.sy ?? 1);
  const plant = foliageKind(obj);
  const depth = rootWaterDepth(obj);
  const waterY = cy + foot - h * depth;
  if (depth) { sprites?.flush(); drawRootWater(ctx, cx, waterY, w); }
  else if (!obj.def.footprint && !plant && t !== 'fishing' && t !== 'dive' && foot > 0) {   // plants and landmarks have soft shadows in the ground layer
    const wide = t === 'transport' || t === 'bank' || t === 'stall' || obj.siege;
    propShade(ctx, cx, cy + foot - 1, wide ? w * .5 : Math.min(w * .42, 22), Math.min(h * .12, wide ? 8 : 5), sprites);
  }
  ctx.save();
  // Spent stalls, traps and fishing spots fade back; trees and rocks swap pictures instead.
  if (obj.depleted && t !== 'tree' && t !== 'rock' && t !== 'garden' && t !== 'forage' && t !== 'reclaim') ctx.globalAlpha *= 0.5;
  // Vary the thatch and the side of the pen with the trough. The animal
  // is drawn separately and still eats, and lays, in the same place.
  const hen = obj.objId === 'pen_hens';
  const flip = (!plant && look?.flip) || (hen && (Math.floor(obj.x / 2) + Math.floor(obj.y / 2)) % 2);
  if (flip) {
    ctx.translate(2 * cx, 0); ctx.scale(-1, 1);
  }
  const tint = obj.def.backdrop ? 'saturate(.72) contrast(.88)' : (!EVENT_KEYS.has(key) && obj.def.tint) || look?.tint
    || (hen && HEN_THATCH[Math.floor(obj.x / 2) % 3]);
  const fishing = t === 'fishing';
  const cutout = worldCutout(img);
  img = (tint && 'filter' in ctx && tintedArt(img, tint, fishing)) || (fishing ? fishingWaterArt(cutout) : cutout);
  if (!plant && (obj.def.skill || fishing || t === 'tree' || t === 'range')) {
    const pixels = smallRaster ? FOLIAGE_BASE_PIXELS : Math.max(w, h) * rasterDensity(ctx);
    img = resourceArt(img, flip, frame ? Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height) : pixels);
  } else if (!plant && !frame && !obj.def.frames && t !== 'fire') {
    img = facadeArt(img);
  }
  if (plant) {
    img = foliageArt(img, smallRaster ? FOLIAGE_BASE_PIXELS : Math.max(w, h) * rasterDensity(ctx), look?.crown, look?.flip);
    ctx.translate(cx, cy + foot);
    if (look?.flip) ctx.scale(-1, 1);
    drawFoliage(ctx, img, -w / 2, -h, w, h, look?.flip ? -bend : bend, upperAlpha, depth, sprites);
  } else if (depth) {
    drawFoliage(ctx, img, cx - w / 2, cy + foot - h, w, h, 0, 1, depth);
  } else if (t === 'fishing') {
    // Fishing spots bob on the swell.
    const bob = Math.sin(time * 0.003 + obj.x + obj.y * 0.7) * (look?.swell ?? 1.2);
    const x = cx - w / 2, y = cy + foot - h + bob;
    if (frame) ctx.drawImage(img, ...frame, x, y, w, h);
    else ctx.drawImage(img, x, y, w, h);
  } else {
    const x = cx - w / 2, y = cy + foot - h;
    if ((t === 'garden' || t === 'forage') && bend && !obj.depleted) {
      // Keep the lower soil and wood frame still while leaves move over them.
      drawFoliage(ctx, img, x, y, w, h, (flip ? -bend : bend) * .65, 1, 0, sprites, t === 'garden' ? .5 : .69);
    } else if (t === 'farm' && obj.crop && look) {
      // Vary only the shoots above the soil. The lower half of each
      // planted bed keeps the empty plot's exact ground line and size.
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      const top = Math.floor(ih / 2), base = height * s * (ih - top) / ih;
      const split = cy + foot - base;
      if (bend) {
        const shear = flip ? -bend : bend;
        ctx.save();
        ctx.transform(1, 0, shear, 1, -split * shear, 0);
      }
      ctx.drawImage(img, 0, 0, iw, top, x, y, w, h - base);
      if (bend) ctx.restore();
      ctx.drawImage(img, 0, top, iw, ih - top, x, split, w, base);
    } else if (upperAlpha < 1) {
      sprites?.flush();
      drawLayeredObject(ctx, img, x, y, w, h, upperAlpha, 0.34);
    } else if (!sprites?.draw(img, x, y, w, h)) ctx.drawImage(img, x, y, w, h);
    if (light && (obj.def.footprint || t === 'stall' || t === 'bank' || t === 'transport')) {
      sprites?.flush();
      drawBuildingSun(ctx, img, x, y, w, h, light, upperAlpha);
    }
  }
  ctx.restore();
  if (depth) drawRootWake(ctx, cx, waterY, w);
}

export function drawMiningRockSprite(ctx, obj, cx, cy, reduced, layout, sprites = null) {
  const art = worldImage(worldArtKey(obj));
  drawMiningRock(ctx, obj, readyArt(art) ? art : null, cx, cy, reduced, layout, sprites);
}

export function miningRockSpriteLayout(obj) {
  const art = worldImage(worldArtKey(obj));
  return rockLayout(obj, readyArt(art) ? art : null);
}

/** Reef paint goes on the ground plane, below the separate floating marker. */
export function drawDiveWorldBed(ctx, obj, cx, cy) {
  const art = worldImage(worldArtKey(obj));
  drawDiveBed(ctx, obj, cx, cy, readyArt(art) ? art : null);
}

// The objects drawn in code until their picture loads, and that picture.
const STANDS_IN = { kitefield: 'obj-kite_field', waubench: 'obj-wau_bench', waupole: 'obj-wau_pole', birdhook: 'obj-bird_hook', birdcorner: 'obj-bird_corner' };
/** Where a loaded world picture lands when drawn at (cx, cy) ({ x, y, w, h }), to place what the code adds to it. */
function artRect(img, key, cx, cy) {
  const [mw, mh, foot] = WORLD_ART[key], s = Math.min(mw / img.naturalWidth, mh / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  return { x: cx - w / 2, y: cy + foot - h, w, h };
}
// The painted kite pole's clip, and the painted hook's perch (where the bird
// sits, its feet on it), as fractions of their pictures.
const POLE_CLIP = [0.77, 0.12];
const HOOK_PERCH = [0.68, 0.55], HOOK_BIRD = 1.35;
function hookBird(ctx, obj, r, time, note) {
  ctx.save();
  ctx.translate(r.x + r.w * HOOK_PERCH[0], r.y + r.h * HOOK_PERCH[1]); ctx.scale(HOOK_BIRD, HOOK_BIRD);
  if (note) drawHookNote(ctx, obj, 0, -8, time);
  else drawHookBird(ctx, obj, 0, -8, time, false);   // (it sits about 6 px below its point: on the perch)
  ctx.restore();
}
const ORCHID_POT_KEYS = [0, 1, 2, 3].map((i) => `obj-orchid_pot-${i}`);
// Resolve actual art names for the district downloader, including borrowed
// bodies, local tree variants and workshop signs. This never starts a load.
export function travelArtPaths(objects, npcs) {
  const paths = new Set();
  for (let i = 0; i < objects.length && i < 32; i++) {
    const o = objects[i];
    const key = STANDS_IN[o.def.type] || worldArtKey(o);
    if (key && WORLD_ART[key]) paths.add(worldArtSrc(key));
  }
  for (let i = 0; i < npcs.length && i < 24; i++) {
    const npc = npcs[i];
    if (!npc.alive || !npc.def || npc.siegeBuilding) continue;
    const id = npc.artId || npc.npcId;
    if (OVERSEAS_CREATURES[id] || WATCH_ART[id]) {
      paths.add(WATCH_ART[id] || OVERSEAS_CREATURES[id].art);
      continue;
    }
    const town = townFile(id), boss = npc.def.boss && bossFile(id);
    const species = !town && !boss && speciesFile(artFamilyOf(npc.def));
    const path = town ? 'townsfolk/' + town : boss ? 'bosses/' + boss : species && 'species/' + species;
    if (path) paths.add('assets/creatures/' + path + '.webp');
  }
  return paths;
}

export function warmRegionArt(path, decode) {
  const key = path?.match(/^assets\/world\/([\w-]+)\.webp(?:\?v=[\w.-]+)?$/)?.[1]
    || path?.match(/^assets\/(overseas\/[\w-]+\/[\w-]+)\.webp$/)?.[1];
  return !!key && warmCachedArt(_worldImg, key, worldImage, key, decode);
}

/** Ask for the current painted picture. The visible sprite can request the rest of a loop. */
export function warmObjectArt(obj, decode = false) {
  const type = obj.def.type;
  const key = STANDS_IN[type] || worldArtKey(obj);
  return warmCachedArt(_worldImg, key, worldImage, key, decode);
}

/** An orchid pot's painted picture for its stage, { img, box }, once loaded (all
 *  four are asked for together, so a pot never flickers back to the drawn one
 *  as it grows); null meanwhile and headless. */
function orchidPotArt(obj) {
  const imgs = ORCHID_POT_KEYS.map(key => worldImage(key));
  const i = orchidStage(obj), img = imgs[i];
  return readyArt(img) ? { img, box: WORLD_ART[ORCHID_POT_KEYS[i]] } : null;
}

// `low` (low graphics) and `still` (a school swirling there) change how a
// fishing spot's fish shows (drawCatchBadge).
export function drawObjectSprite(ctx, obj, cx, cy, time = 0, low = false, still = false, upperAlpha = 1, light = null, bend = 0, smallRaster = low, closeFishing = false, sprites = null) {
  const t = obj.def.type;
  if (t === 'foodcounter') return drawStreetArt(ctx, SHOPFRONTS[obj.def.chain], cx, cy + 12, 116, 84, obj.compact ? .69 : .88, sprites);
  if (t === 'rock') return drawMiningRockSprite(ctx, obj, cx, cy, low);
  if (t === 'dive') {
    drawDiveWorldBed(ctx, obj, cx, cy);
    return drawDiveMarker(ctx, obj, cx, cy, time, low);
  }
  if (t === 'orchid') return drawOrchidPot(ctx, obj, cx, cy, low ? 0 : time, orchidPotArt(obj));   // its stage's picture, or drawn (orchidart.js)
  // Wau Kite-making's windsock, bench and kite pole, and Songbird Keeping's
  // cage hooks and board: their pictures once loaded, drawn till then (wauart.js, birdart.js).
  const stand = STANDS_IN[t];
  if (stand && !readyArt(worldImage(stand))) {
    if (t === 'kitefield') return drawWindsock(ctx, cx, cy, low ? 0 : time);
    if (t === 'waubench') return drawWauBench(ctx, cx, cy);
    if (t === 'waupole') return drawKitePole(ctx, obj, cx, cy, low ? 0 : time);
    if (t === 'birdhook') return drawBirdHook(ctx, obj, cx, cy, low ? 0 : time);
    return drawBirdCorner(ctx, cx, cy);
  }
  const key = readyWorldArtKey(obj, worldArtKey(obj, time));
  const art = key && worldImage(key);
  if (t === 'dig') {
    ctx.save();
    if (resourceLook(obj)?.flip) ctx.transform(-1, 0, 0, 1, 2 * cx, 0);
    drawDigSite(ctx, obj, cx, cy, readyArt(art) ? resourceArt(art, resourceLook(obj)?.flip) : null);
    ctx.restore();
    return;
  }
  if (readyArt(art)) {
    if (obj.siege && (obj.siege.active || obj.siege.hp < 100 || obj.siege.burning || obj.siege.rebuilding)) {
      sprites?.flush();
      drawSiegeBuilding(ctx, obj.siege, facadeArt(worldCutout(art)), key, artRect(art, key, cx, cy),
        time, low || still, upperAlpha, light, cachedBitmap);
      return;
    }
    const r = t === 'pen' || t === 'waupole' || t === 'birdhook' ? artRect(art, key, cx, cy) : null;
    if (t === 'birdhook') hookBird(ctx, obj, r, low ? 0 : time, false);   // behind the cage's bars
    if ((t === 'forage' || t === 'garden' || t === 'reclaim') && obj.depleted) {
      ctx.save();
      ctx.globalAlpha *= .45;
      drawWorldArt(ctx, obj, art, key, cx, cy, time, upperAlpha, light, bend, smallRaster);
      ctx.restore();
    } else drawWorldArt(ctx, obj, art, key, cx, cy, time, upperAlpha, light, bend, smallRaster, closeFishing, sprites);
    if (t === 'garden') gardenStake(ctx, cx, cy);
    else if (t === 'fishing') drawCatchBadge(ctx, obj, cx, cy, time, low, still);
    else if (t === 'pen') drawPenLife(ctx, obj, r, time);
    else if (t === 'waupole' && obj.kite) {
      // The kite you hung, from the clip at the end of the pole's arm.
      drawWau(ctx, obj.kite, r.x + r.w * POLE_CLIP[0], r.y + r.h * POLE_CLIP[1] + 8.4, 12, low ? 0 : Math.sin(time / 1300 + cx) * 0.08);
    } else if (t === 'birdhook') hookBird(ctx, obj, r, low ? 0 : time, true);
    return;
  }
  if (obj.art?.startsWith('overseas/')) return;
  sprites?.flush();   // procedural stand-in while the picture loads
  if (obj.def.footprint) return;   // a landmark has no drawn stand-in: it appears once its picture loads
  const look = (t === 'tree' || obj.objId === 'forest_tree') && resourceLook(obj);
  if (!look) return drawStandIn(ctx, obj, cx, cy, time, bend, smallRaster);
  ctx.save();
  ctx.translate(cx, cy + 12);
  ctx.scale(look.flip ? -look.sx : look.sx, look.sy);
  drawStandIn(ctx, obj, 0, -12, time, look.flip ? -bend : bend, smallRaster);
  ctx.restore();
}

function drawStandIn(ctx, obj, cx, cy, time, bend, smallRaster) {
  const t = obj.def.type;
  if (!obj.depleted && (obj.art === 'obj-palm' || obj.art === 'obj-leaning_palm')) {
    return scenery(ctx, 'palm', cx, cy, time);
  }
  if (obj.waterRoots) {
    const level = obj.depleted ? 6 : 8, w = obj.depleted ? 30 : 46;
    drawRootWater(ctx, cx, cy + level, w);
    ctx.save();
    ctx.beginPath(); ctx.rect(cx - 34, cy - 48, 68, 48 + level); ctx.clip();
    drawObjectRaw(ctx, obj, cx, cy, time);
    ctx.restore();
    drawRootWake(ctx, cx, cy + level, w);
    return;
  }
  if (CACHED_OBJECTS.has(t)) {
    const key = `obj|${t}|${obj.objId}|${obj.def.ore || ''}|${obj.depleted ? 1 : 0}`;
    const density = smallRaster ? BMP_RES : rasterDensity(ctx);
    const res = density > 4 ? 6 : density > BMP_RES ? 4 : BMP_RES;
    const img = cachedBitmap(key, OBJ_BOX, (g) => drawObjectRaw(g, obj, 0, 0, 0), res);
    if (img) {
      if (t === 'tree' && !obj.depleted && bend) {
        ctx.save();
        ctx.translate(cx, cy + 12);
        ctx.transform(1, 0, bend, 1, 0, 0);
        ctx.drawImage(img, OBJ_BOX.x0, OBJ_BOX.y0 - 12, OBJ_BOX.w, OBJ_BOX.h);
        ctx.restore();
      } else ctx.drawImage(img, cx + OBJ_BOX.x0, cy + OBJ_BOX.y0, OBJ_BOX.w, OBJ_BOX.h);
      return;
    }
  }
  return drawObjectRaw(ctx, obj, cx, cy, time);
}

// Show a sample of the local species, changing while the fish is underwater.
// The painted item icon
// lies half-sunk in the water, bobbing, and every five to seven
// seconds ducks under and leaps out in a short arc, turning with it and
// heading the other way each time, with rings where it leaves and lands. Each
// spot keeps its own beat (from its tile), so a bay never leaps together. Low
// graphics keeps the little round badge; a world event's shoal and a spot
// still loading go without.
export const CATCH_BADGE = 15;   // px across: the low-graphics badge
export const CATCH_FISH = 22;    // px across: the fish
// The top of a leap, in px. A spot is drawn over whoever stands on the tile
// above it, so a higher leap would cover their feet.
export const FISH_LEAP = 12;
export const FISH_LEAP_EVERY = [5000, 7000];   // ms from one leap to the next
const FISH_AT = [2, 5];   // its resting place in the water, from the tile's centre
const FISH_AT_OWN = { arowana_pool: [2, 0], celestial_tarns: [2, 0] };   // (a walled pond holds its water higher)
const LEAP_SPAN = 7;      // px it carries along
const LEAP_MS = 520;      // ms in the air; its arc runs on a quarter of that under water at each end
const LEAP_UNDER = 0.25;
// ms: coming back up in its place, ducking under before a leap, staying under
// after it, and a splash's rings spreading.
const RISE_MS = 500, DIP_MS = 260, UNDER_MS = 600, SPLASH_MS = 450;
// The way a raw fish's sticker faces (its head), so it leaps head first; any
// not listed face right. A repainted sticker may face another way: update it here.
export const FISH_FACING = {
  ...Object.fromEntries(['anchovy', 'arapaima', 'arowana', 'barramundi', 'belida', 'bluefin_tuna', 'climbing_perch', 'cobia', 'coral_trout',
    'diamond_trevally', 'dragon_arowana', 'giant_snakehead', 'giant_trevally', 'grouper', 'ikan_keli', 'lobster', 'longfin_trevally',
    'mackerel', 'marble_goby', 'milkfish', 'moonfish', 'peacock_bass', 'pike', 'queenfish', 'rift_eel', 'sailfish', 'salmon', 'sardine',
    'shark', 'speckled_temensis', 'stingray', 'swordfish', 'tenggiri', 'threadfin', 'tilapia', 'trout', 'tuna'].map((f) => [`raw_${f}`, 'left'])),
  raw_red_snapper: 'up', raw_manta_ray: 'up',
  raw_gourami: 'left', raw_striped_mullet: 'left', raw_rabbitfish: 'left', raw_tiger_barb: 'left', raw_sand_whiting: 'left',
  raw_glass_perchlet: 'left', raw_empyrean_voidfin: 'left',
};
/**
 * Where the fish at the spot on tile (x, y) is at `time` (ms), from its
 * resting place: `dx` along, `lift` up (below 0 it is going under, and at
 * -CATCH_FISH / 2 it is out of sight), `turn` in radians (nose up below 0, for
 * a fish heading right), `dir` the way it leaps (1 right, -1 left, 0 resting
 * as drawn), and a splash `ring` 0..1 (-1 for none) at `rx` along. `still`
 * (a school swirling there) keeps it resting: `true` always, or the spot's
 * calm `{ from, to }` (fishCalm) for any leap that would begin within it.
 */
export function fishLeap(x, y, time, still = false, out = {}) {
  const every = FISH_LEAP_EVERY[0] + (FISH_LEAP_EVERY[1] - FISH_LEAP_EVERY[0]) * tileHash(x, y, 1);
  const T = time + every * tileHash(x, y, 2), n = Math.floor(T / every), u = T - n * every;
  out.cycle = n;
  const bob = Math.sin(time * 0.004 + x * 2.3 + y) * 0.8;
  out.dx = 0; out.lift = bob; out.turn = Math.sin(time * 0.0021 + x + y * 1.7) * 0.05; out.dir = 0; out.ring = -1; out.rx = 0;
  if (still === true) return out;
  const half = CATCH_FISH / 2, go = every - DIP_MS - LEAP_MS * (1 + 2 * LEAP_UNDER) - UNDER_MS;
  if (still) {
    // A leap and the rise after it play whole or not at all, judged by when the
    // leap began: one already under way when a school arrives finishes, and once
    // it has gone the next begins from rest, so the fish never pops in or out.
    const began = time - u + (u < RISE_MS ? go - every : go);
    if (began >= still.from && began <= still.to) return out;
  }
  if (u < RISE_MS) {   // back up in its place after the last leap
    const k = 1 - u / RISE_MS;
    out.lift = bob - (half + bob) * k * k;
  } else if (u >= go) {
    const v = u - go;
    if (v < DIP_MS) { const k = v / DIP_MS; out.lift = bob - (half + bob) * k * k; }   // ducking under
    else {
      // Out along an arc: nose up, level at the top, nose down; the other way each time.
      const dir = n & 1 ? -1 : 1, t = (v - DIP_MS) / LEAP_MS - LEAP_UNDER;
      if (t <= 1 + LEAP_UNDER) {
        out.dir = dir; out.dx = dir * LEAP_SPAN * t; out.lift = FISH_LEAP * 4 * t * (1 - t);
        out.turn = Math.atan2(-4 * FISH_LEAP * (1 - 2 * t), LEAP_SPAN) * 0.55;   // (not quite as steep as the arc)
      } else out.lift = -CATCH_FISH;   // under, swimming back to its place
      // Rings where it leaves the water, then where it lands.
      const sp = SPLASH_MS / LEAP_MS;
      if (t >= -0.1 && t < sp - 0.1) out.ring = (t + 0.1) / sp;
      else if (t >= 0.95 && t < 0.95 + sp) { out.ring = (t - 0.95) / sp; out.rx = dir * LEAP_SPAN; }
    }
  }
  return out;
}
/**
 * The spot's calm, kept on the object as the renderer sees it: `{ from, to }`,
 * the first and last frame (ms) a school was there, for fishLeap; null if none
 * has been. A school back within a leap's time of the last continues one calm.
 */
export function fishCalm(obj, school, time) {
  const c = obj._calm;
  if (!school) { if (c) c.on = false; return c || null; }
  if (!c) return (obj._calm = { from: time, to: time, on: true });
  if (!c.on && time - c.to > FISH_LEAP_EVERY[1]) c.from = time;
  c.to = time; c.on = true;
  return c;
}
const _fish = {};
function drawCatchBadge(ctx, obj, cx, cy, time, low = false, still = false) {
  const catches = obj.def.catches;
  if (obj.worldEvent || !catches?.length) return;
  const f = low ? null : fishLeap(obj.x, obj.y, time, still, _fish);
  // Keep the same badge in reduced motion and during a visiting school.
  if (!low && still !== true && !still?.on) obj._fishCycle = f.cycle;
  const index = ((obj._fishCycle + obj.x + obj.y) >>> 0) % catches.length;
  const id = obj.schoolFish || catches[index].id;
  const img = id && itemIconImage(id);
  if (!img || !img.complete || !img.naturalWidth) return;
  // A borrowed fish sticker's tint is baked once (tintedArt, the picture's own
  // size) rather than set on the screen's canvas for every spot every frame.
  const tinted = img.tint && 'filter' in ctx ? tintedArt(img, img.tint) : null, filter = img.tint && !tinted;
  const fish = tinted || worldCutout(img);
  ctx.save();
  if (low) {   // a still badge beside the spot
    const bob = Math.sin(time * 0.003 + obj.x * 1.3 + obj.y) * 1.5;
    const s = CATCH_BADGE, x = cx + 9, y = cy - 6 + bob;
    ctx.fillStyle = 'rgba(213,237,232,0.85)'; ctx.strokeStyle = '#223b4a'; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(x, y, s * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (filter) ctx.filter = img.tint;
    ctx.drawImage(fish, x - s / 2, y - s / 2, s, s);
    ctx.restore();
    return;
  }
  const s = CATCH_FISH;
  // Its place in the water, riding the swell with the spot's picture (drawWorldArt).
  const at = FISH_AT_OWN[obj.objId] || FISH_AT;
  const x = cx + at[0], w = cy + at[1] + Math.sin(time * 0.003 + obj.x + obj.y * 0.7) * 1.2;   // w: the water line
  const fx = x + f.dx, fy = w - f.lift, a = ctx.globalAlpha;
  ctx.strokeStyle = '#c6e5e6'; ctx.lineWidth = 1;
  if (f.ring >= 0) {   // a splash: two rings spreading
    const r = 2 + 7 * f.ring, sx = x + f.rx;
    ctx.globalAlpha = a * 0.67 * (1 - f.ring);
    ctx.beginPath(); ctx.ellipse(sx, w, r, r * 0.38, 0, 0, Math.PI * 2);
    ctx.moveTo(sx + r * 0.55, w); ctx.ellipse(sx, w, r * 0.55, r * 0.21, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = a;
  }
  if (f.dir) {
    // In the air it heads the way it leaps and turns with the arc; leaving and
    // entering the water, the water line hides the rest of it.
    ctx.beginPath(); ctx.rect(fx - s, w - s * 2, s * 2, s * 2); ctx.clip();
    const face = FISH_FACING[id];
    ctx.translate(fx, fy); ctx.scale(f.dir, 1);
    ctx.rotate(face === 'up' ? f.turn + Math.PI / 2 : f.turn);
    if (face === 'left') ctx.scale(-1, 1);
    if (filter) ctx.filter = img.tint;
    ctx.drawImage(fish, -s / 2, -s / 2, s, s);
  } else {
    const shown = Math.min(1, 0.5 + f.lift / s);   // the share of it above the water line
    if (shown > 0) {
      if (f.ring < 0) {   // a ripple round it where it sits
        ctx.globalAlpha = a * 0.32;
        ellipse(ctx, fx, w, s * 0.36, 1.6); ctx.stroke();
        ctx.globalAlpha = a;
      }
      // Only what is above the water: the sticker's top rows (it barely tilts).
      ctx.translate(fx, fy); ctx.rotate(f.turn);
      if (filter) ctx.filter = img.tint;
      ctx.drawImage(fish, 0, 0, img.naturalWidth, img.naturalHeight * shown, -s / 2, -s / 2, s, s * shown);
    }
  }
  ctx.restore();
}

// A Kampong Keeping pen's animal: the creature's painted art, small and calm,
// where it has one (penart.js draws the rest). { f, state, animal }.
function keepPenAnimal(obj, time) {
  const f = FARM_BY_ID[obj.def.farm || obj.animal] || null;
  const state = !obj.fed ? 'hungry' : obj.readyLeft > 0 ? 'content' : 'ready';
  let def = null;
  try { def = f?.npc ? getNpc(f.npc) : null; } catch { def = null; }
  const animal = def ? (c, x, y) => drawCreature(c, f.npc, x, y, { time, still: true, pet: true, calm: true, low: true, scale: 0.6,
    sprite: def.sprite, color: def.color, family: def.family, artFamily: def.artFamily, fieldTint: def.fieldTint }) : null;
  return { f, state, animal };
}
// A drawn pen with its animal inside, while its picture loads (and headless).
function drawKeepPen(ctx, obj, cx, cy, time) {
  const { f, state, animal } = keepPenAnimal(obj, time);
  return drawPen(ctx, obj, cx, cy, time, state, f, animal);
}
// A painted pen leaves its middle empty on purpose: its animal stands there,
// feet on the floor in front of the shed or pond (PEN_FLOOR, a fraction of the
// picture), a touch smaller than in the drawn pen to fit the painted floor,
// with a heart now and then while content.
const PEN_FLOOR = [0.5, 0.68];
const PEN_ANIMAL = 1.15;
function drawPenLife(ctx, obj, r, time) {
  const { f, state, animal } = keepPenAnimal(obj, time);
  ctx.save();
  const faceLeft = obj.objId === 'pen_hens' && Math.floor(obj.x / 2) % 2;
  ctx.translate(r.x + r.w * PEN_FLOOR[0], r.y + r.h * PEN_FLOOR[1]);
  ctx.scale(faceLeft ? -PEN_ANIMAL : PEN_ANIMAL, PEN_ANIMAL);
  drawPenAnimal(ctx, 0, -8, time, f, animal);   // (it stands about 8 px below its point)
  if (state === 'content') drawPenHeart(ctx, 0, -24, time);
  ctx.restore();
}

function drawObjectRaw(ctx, obj, cx, cy, time) {
  const t = obj.def.type;
  switch (t) {
    case 'tree': return tree(ctx, obj.objId, obj.depleted, cx, cy, time);
    case 'reclaim': return drawReclaimSite(ctx, obj, cx, cy);
    case 'fishing': return fishing(ctx, cx, cy, time);
    case 'fire': {
      // A bonfire (more logs piled on, bonfire.js) is drawn bigger, from its base.
      const s = fireScale(obj);
      if (s === 1) return fire(ctx, cx, cy, time);
      ctx.save(); ctx.translate(cx, cy + 10); ctx.scale(s, s); fire(ctx, 0, -10, time); ctx.restore(); return;
    }
    case 'range': return range(ctx, cx, cy, time);
    case 'furnace': return furnace(ctx, cx, cy, time);
    case 'anvil': return anvil(ctx, cx, cy);
    case 'islandworkshop':
    case 'craft': return craftTable(ctx, cx, cy);
    case 'garden':
      farmPatch(ctx, obj, cx, cy, time);
      return gardenStake(ctx, cx, cy);
    case 'farm': return farmPatch(ctx, obj, cx, cy, time);
    case 'hive': return drawHive(ctx, obj, cx, cy, time, !obj.frame ? 'empty' : obj.fillLeft > 0 ? 'filling' : 'full');   // Beekeeping (hiveart.js)
    case 'pen': return drawKeepPen(ctx, obj, cx, cy, time);   // Kampong Keeping (penart.js)
    case 'herblore': return apothecaryTable(ctx, cx, cy, time);
    case 'tinker': return tinkerBench(ctx, cx, cy, time);
    case 'enchant': return enchantTable(ctx, cx, cy, time);
    case 'fletch': return fletchingBench(ctx, cx, cy);
    case 'hunt': return huntTrap(ctx, obj, cx, cy);
    case 'restore': return drawRestoreBench(ctx, cx, cy);
    case 'bank': return bank(ctx, cx, cy);
    case 'gate_shrine': return logoMonument(ctx, cx, cy);
    case 'shrine': return obj.objId === 'shrine' ? logoMonument(ctx, cx, cy) : shrine(ctx, cx, cy, time);
    case 'rest': return mascotStatue(ctx, cx, cy);
    case 'agility': return agilityCourse(ctx, cx, cy);
    case 'stall': return stall(ctx, obj.objId, obj.depleted, cx, cy);
    case 'transport': {
      // While the generic sticker loads, keep the drawn station at the same ground anchor.
      ctx.save();
      ctx.translate(cx, cy + WORLD_ART[MRT_FALLBACK][2]);
      ctx.scale(2.15, 2.15);
      mrtStation(ctx, 0, -13);
      ctx.restore();
      return;
    }
    case 'scenery':
      if (obj.objId === 'forest_tree') return tree(ctx, obj.art?.slice(5), false, cx, cy, time);
      return scenery(ctx, obj.objId, cx, cy, time);
    default: return;
  }
}

// Per-species tree profiles so each resource tree reads distinctly.
const TREES = {
  // Pastel canopies: soft greens with a lighter top, warm caramel trunks.
  tree: { shape: 'round', base: '#7cc68a', dark: '#5aa86c', r: 15, trunk: '#b58a5e' },
  oak: { shape: 'round', base: '#6fbf7e', dark: '#4f9f62', r: 19, trunk: '#a87e55', tw: 8 },
  willow: { shape: 'droop', base: '#b4dc8c', dark: '#90c270', r: 16, trunk: '#b08c62' },
  rain_tree: { shape: 'umbrella', base: '#86cf8e', dark: '#62b270', r: 20, trunk: '#b58a5e' },
  yew_tree: { shape: 'conifer', base: '#6aae86', dark: '#4e9270', r: 16, trunk: '#9a744e' },
  magic_tree: { shape: 'round', base: '#9fdcef', dark: '#74c0dc', r: 16, trunk: '#b8a8d0', glow: '#c8f0ff' },
  bamboo: { shape: 'bamboo', base: '#b2d47a', dark: '#90b85e', trunk: '#b8d080' },
  angsana: { shape: 'umbrella', base: '#a2d880', dark: '#80bc64', r: 19, trunk: '#b8905e' },
  teak: { shape: 'round', base: '#92cc7c', dark: '#70b062', r: 18, trunk: '#c0905e' },
  mangrove: { shape: 'mangrove', base: '#8cc0a0', dark: '#6aa284', r: 15, trunk: '#a08460' },
  mahogany: { shape: 'round', base: '#7fc483', dark: '#5ea666', r: 18, trunk: '#b8725a' },
  tembusu: { shape: 'umbrella', base: '#86c894', dark: '#64aa76', r: 21, trunk: '#a8905e' },
};
function leafyBlob(ctx, cxx, cyy, r, base, dark) {
  ctx.fillStyle = dark;
  circle(ctx, cxx - r * 0.55, cyy + 3, r * 0.72); ctx.fill();
  circle(ctx, cxx + r * 0.55, cyy + 3, r * 0.72); ctx.fill();
  circle(ctx, cxx, cyy - 3, r * 0.8); ctx.fill();
  ctx.fillStyle = base; circle(ctx, cxx, cyy - 1, r * 0.85); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  circle(ctx, cxx + r * 0.3, cyy - r * 0.1, r * 0.26); ctx.fill();
  circle(ctx, cxx - r * 0.1, cyy + r * 0.25, r * 0.22); ctx.fill();
  ctx.fillStyle = 'rgba(40,90,60,0.12)'; circle(ctx, cxx + r * 0.4, cyy + r * 0.35, r * 0.22); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,235,0.32)'; circle(ctx, cxx - r * 0.38, cyy - r * 0.5, r * 0.38); ctx.fill();
  ctx.strokeStyle = 'rgba(34,48,74,0.45)'; ctx.lineWidth = 1.8; circle(ctx, cxx, cyy - 1, r * 0.85); ctx.stroke();
}
function tree(ctx, variant, depleted, cx, cy, time) {
  if (depleted) {
    ctx.fillStyle = '#6b4a2a'; rr(ctx, cx - 5, cy + 2, 10, 9, 2); ctx.fill();
    ctx.fillStyle = '#7d5a36'; ellipse(ctx, cx, cy + 2, 6, 2.5); ctx.fill();
    line(ctx, OUTLINE, 1.5);
    return;
  }
  const sway = Math.sin(time * 0.0012 + cx) * 1.4;
  const t = TREES[variant] || TREES.tree;
  const trunk = t.trunk, tw = t.tw || 7, r = t.r || 15;
  const cxx = cx + sway, cyy = cy - 9;
  // magic aura behind the canopy
  if (t.glow) {
    const g = ctx.createRadialGradient(cxx, cyy, 2, cxx, cyy, r * 1.6);
    g.addColorStop(0, rgba(t.glow, 0.4)); g.addColorStop(1, rgba(t.glow, 0));
    ctx.fillStyle = g; circle(ctx, cxx, cyy, r * 1.6); ctx.fill();
  }

  // ---- Bamboo: a clump of segmented stalks, no trunk/canopy ----
  if (t.shape === 'bamboo') {
    for (const [ox, h, w] of [[-5, 26, 2.6], [0, 32, 3], [5, 24, 2.4]]) {
      const sx = cx + ox + sway * (h / 32);
      ctx.fillStyle = ox === 0 ? t.base : shade(t.base, ox < 0 ? -0.12 : 0.1);
      rr(ctx, sx - w / 2, cy + 12 - h, w, h, 1.2); ctx.fill(); line(ctx, OUTLINE, 1);
      ctx.strokeStyle = shade(t.base, -0.3); ctx.lineWidth = 0.8;
      for (let yy = cy + 12 - h + 4; yy < cy + 11; yy += 6) { ctx.beginPath(); ctx.moveTo(sx - w / 2, yy); ctx.lineTo(sx + w / 2, yy); ctx.stroke(); }
      // leaf blades near the top
      ctx.strokeStyle = t.dark; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, cy + 12 - h + 2); ctx.lineTo(sx - 6, cy + 12 - h - 4); ctx.moveTo(sx, cy + 12 - h + 4); ctx.lineTo(sx + 6, cy + 12 - h - 2); ctx.stroke(); ctx.lineCap = 'butt';
    }
    return;
  }

  // trunk
  ctx.fillStyle = trunk; rr(ctx, cx - tw / 2, cy - 2, tw, 16, 2); ctx.fill(); line(ctx, OUTLINE, 1.5);
  ctx.fillStyle = shade(trunk, -0.2); rr(ctx, cx + tw / 2 - 2, cy - 2, 2, 16, 1); ctx.fill();
  ctx.fillStyle = shade(trunk, 0.18); rr(ctx, cx - tw / 2, cy - 2, 1.4, 16, 0.7); ctx.fill();
  // mangrove prop roots splayed from the base
  if (t.shape === 'mangrove') {
    ctx.strokeStyle = shade(trunk, -0.08); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 1.5, cy + 4); ctx.quadraticCurveTo(cx + s * 6, cy + 8, cx + s * 7.5, cy + 14); ctx.stroke(); }
    ctx.lineCap = 'butt';
  }

  if (t.shape === 'umbrella') {
    // broad flattened parasol canopy in two layers
    ctx.fillStyle = t.dark; ellipse(ctx, cxx, cyy + 1, r * 1.25, r * 0.62); ctx.fill();
    ctx.fillStyle = t.base; ellipse(ctx, cxx, cyy - 2, r * 1.15, r * 0.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,0.22)'; ellipse(ctx, cxx - r * 0.4, cyy - 3.5, r * 0.5, r * 0.2); ctx.fill();
    ctx.fillStyle = 'rgba(20,45,18,0.16)'; ellipse(ctx, cxx + r * 0.3, cyy + 2.5, r * 0.6, r * 0.22); ctx.fill();
    ctx.strokeStyle = 'rgba(34,48,74,0.32)'; ctx.lineWidth = 1.8; ellipse(ctx, cxx, cyy + 1, r * 1.25, r * 0.62); ctx.stroke();
  } else if (t.shape === 'conifer') {
    // stacked dark tiers
    for (let i = 0; i < 3; i++) {
      const ty = cyy + 4 - i * 6, tw2 = r * (1 - i * 0.22);
      ctx.fillStyle = i % 2 ? t.base : t.dark;
      path(ctx, () => { ctx.moveTo(cxx - tw2, ty); ctx.lineTo(cxx, ty - 9); ctx.lineTo(cxx + tw2, ty); }); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,180,0.18)'; path(ctx, () => { ctx.moveTo(cxx - 2, cyy - 11); ctx.lineTo(cxx, cyy - 14); ctx.lineTo(cxx + 1.5, cyy - 11); }); ctx.fill();
  } else {
    // round canopy (default / oak / teak / mahogany / mangrove)
    leafyBlob(ctx, cxx, cyy, r, t.base, t.dark);
    if (t.shape === 'droop') {
      // willow: drooping fronds beneath the canopy
      ctx.strokeStyle = t.dark; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        const fx = cxx + i * (r * 0.42);
        ctx.beginPath(); ctx.moveTo(fx, cyy + 2); ctx.quadraticCurveTo(fx + 1.5, cyy + 9, fx - 1, cyy + 14 + Math.abs(i)); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
  }
  // magic sparkles
  if (t.glow) {
    ctx.fillStyle = '#fff';
    for (const [sx, sy] of [[cxx - 4, cyy - 6], [cxx + 6, cyy], [cxx + 2, cyy - 10]]) { circle(ctx, sx, sy, 0.9); ctx.fill(); }
  }
}

function fishing(ctx, cx, cy, time) {
  const phase = time * 0.004;
  ctx.strokeStyle = 'rgba(199,237,237,0.5)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const k = (phase + i * 0.9) % 2.4;
    ctx.globalAlpha = Math.max(0, 0.55 - k / 4);
    circle(ctx, cx, cy, 4 + k * 6); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // little fish hint
  ctx.fillStyle = 'rgba(180,220,255,0.9)';
  ellipse(ctx, cx + 4, cy - 1, 3, 1.6); ctx.fill();
  path(ctx, () => { ctx.moveTo(cx + 1, cy - 1); ctx.lineTo(cx - 2, cy - 3); ctx.lineTo(cx - 2, cy + 1); }); ctx.fill();
}

function glow(ctx, cx, cy, r, color) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; circle(ctx, cx, cy, r); ctx.fill();
}

function fire(ctx, cx, cy, time) {
  glow(ctx, cx, cy - 2, 26, 'rgba(255,150,40,0.30)');
  // logs
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 7, cy + 8); ctx.lineTo(cx + 7, cy + 6);
  ctx.moveTo(cx - 7, cy + 6); ctx.lineTo(cx + 7, cy + 8); ctx.stroke(); ctx.lineCap = 'butt';
  const f = 1 + Math.sin(time * 0.02) * 0.12;
  const f2 = 1 + Math.sin(time * 0.027 + 1) * 0.14;
  ctx.fillStyle = '#e8521f';
  path(ctx, () => { ctx.moveTo(cx - 7 * f, cy + 6); ctx.quadraticCurveTo(cx - 9, cy - 6 * f, cx, cy - 16 * f); ctx.quadraticCurveTo(cx + 9, cy - 6 * f, cx + 7 * f, cy + 6); }); ctx.fill();
  ctx.fillStyle = '#f7a519';
  path(ctx, () => { ctx.moveTo(cx - 4 * f2, cy + 5); ctx.quadraticCurveTo(cx - 5, cy - 4, cx, cy - 11 * f2); ctx.quadraticCurveTo(cx + 5, cy - 4, cx + 4 * f2, cy + 5); }); ctx.fill();
  ctx.fillStyle = '#ffe07a';
  path(ctx, () => { ctx.moveTo(cx - 2, cy + 3); ctx.quadraticCurveTo(cx - 2, cy - 3, cx, cy - 7 * f2); ctx.quadraticCurveTo(cx + 2, cy - 3, cx + 2, cy + 3); }); ctx.fill();
}

function range(ctx, cx, cy, time) {
  drawShadow(ctx, cx, cy + 11, 14, 5);
  // stone body
  ctx.fillStyle = '#7c7468'; rr(ctx, cx - 13, cy - 6, 26, 18, 3); ctx.fill(); line(ctx, OUTLINE, 2);
  ctx.fillStyle = '#8c8478'; rr(ctx, cx - 13, cy - 6, 26, 4, 3); ctx.fill();
  // fire mouth
  ctx.fillStyle = '#1c1410'; rr(ctx, cx - 9, cy + 1, 18, 9, 2); ctx.fill();
  const f = 1 + Math.sin(time * 0.02) * 0.15;
  ctx.fillStyle = '#e8521f'; path(ctx, () => { ctx.moveTo(cx - 6, cy + 9); ctx.quadraticCurveTo(cx - 4, cy + 2 * f, cx, cy + 1); ctx.quadraticCurveTo(cx + 4, cy + 2 * f, cx + 6, cy + 9); }); ctx.fill();
  ctx.fillStyle = '#ffce4a'; path(ctx, () => { ctx.moveTo(cx - 3, cy + 9); ctx.quadraticCurveTo(cx, cy + 3 * f, cx + 3, cy + 9); }); ctx.fill();
  // pot
  ctx.fillStyle = '#3a3a40'; rr(ctx, cx - 7, cy - 12, 14, 8, 3); ctx.fill(); line(ctx, OUTLINE, 1.5);
}

function furnace(ctx, cx, cy, time) {
  drawShadow(ctx, cx, cy + 13, 15, 5);
  ctx.fillStyle = '#7a4a36'; path(ctx, () => { ctx.moveTo(cx - 13, cy + 12); ctx.lineTo(cx - 10, cy - 12); ctx.lineTo(cx + 10, cy - 12); ctx.lineTo(cx + 13, cy + 12); }); ctx.fill(); line(ctx, OUTLINE, 2);
  // brick lines
  ctx.strokeStyle = 'rgba(34,48,74,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx - 11, cy - 2); ctx.lineTo(cx + 11, cy - 2); ctx.moveTo(cx - 12, cy + 5); ctx.lineTo(cx + 12, cy + 5); ctx.stroke();
  // glowing opening
  glow(ctx, cx, cy + 3, 16, 'rgba(255,140,40,0.4)');
  ctx.fillStyle = '#1c1208'; rr(ctx, cx - 7, cy + 1, 14, 10, 3); ctx.fill();
  const f = 1 + Math.sin(time * 0.03) * 0.2;
  ctx.fillStyle = '#ff9a2e'; rr(ctx, cx - 5, cy + 4, 10, 6 * f, 2); ctx.fill();
  ctx.fillStyle = '#ffe07a'; rr(ctx, cx - 2.5, cy + 5, 5, 4 * f, 1); ctx.fill();
  // chimney
  ctx.fillStyle = '#6b4030'; rr(ctx, cx + 4, cy - 18, 6, 7, 1); ctx.fill();
}

function craftTable(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 12, 14, 4.5);
  // workbench top + legs
  ctx.fillStyle = '#7a5230'; rr(ctx, cx - 12, cy - 2, 24, 6, 2); ctx.fill(); line(ctx, OUTLINE, 1.4);
  ctx.fillStyle = '#5a3a1c'; rr(ctx, cx - 10, cy + 4, 3, 9, 1); ctx.fill(); rr(ctx, cx + 7, cy + 4, 3, 9, 1); ctx.fill();
  line(ctx, OUTLINE, 1.2);
  // tools/wares on the bench
  ctx.fillStyle = '#c9603a'; rr(ctx, cx - 9, cy - 7, 5, 5, 1); ctx.fill(); line(ctx, OUTLINE, 1); // little pot
  ctx.fillStyle = '#e6b34a'; circle(ctx, cx + 2, cy - 4, 2.4); ctx.fill(); line(ctx, OUTLINE, 1);  // gold
  ctx.fillStyle = '#7aa6ff'; circle(ctx, cx + 7, cy - 4, 1.8); ctx.fill(); line(ctx, OUTLINE, 0.9); // gem
}

// The planted marker stays inside the tile and remains visible during regrowth.
function gardenStake(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx + 8, cy + 3);
  ctx.rotate(.12);
  ctx.fillStyle = '#b67945'; rr(ctx, -1.3, 2, 2.6, 7, 1); ctx.fill(); line(ctx, OUTLINE, 1);
  ctx.fillStyle = '#ffe3a2'; rr(ctx, -6, -4.5, 12, 9, 2); ctx.fill(); line(ctx, OUTLINE, 1.3);
  ctx.fillStyle = '#27724d';
  ctx.fillRect(-.7, -.6, 1.4, 3.4);
  ellipse(ctx, -1.7, -.5, 2.1, 1.3); ctx.fill();
  ellipse(ctx, 1.6, -1.6, 2, 1.4); ctx.fill();
  ctx.restore();
}

// Farm patch: a bed of tilled soil; a planted crop sprouts, grows and ripens.
function farmPatch(ctx, obj, cx, cy, time) {
  ctx.fillStyle = '#7a5230'; rr(ctx, cx - 14, cy - 4, 28, 18, 4); ctx.fill(); line(ctx, OUTLINE, 1.2);
  ctx.strokeStyle = 'rgba(34,48,74,0.35)'; ctx.lineWidth = 1;
  for (const dy of [0, 5, 10]) { ctx.beginPath(); ctx.moveTo(cx - 11, cy + dy); ctx.lineTo(cx + 11, cy + dy); ctx.stroke(); }
  if (!obj.crop) return;
  const def = CROP_COLORS[obj.crop] || '#5aa04a';
  const k = farmProgress(obj);
  const sway = Math.sin(time * 0.003 + obj.x) * 0.8;
  for (const [px, py] of [[-8, 1], [0, 1], [8, 1], [-4, 7], [4, 7]]) {
    const h = 3 + k * 8;
    ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx + px, cy + py); ctx.lineTo(cx + px + sway, cy + py - h); ctx.stroke();
    ctx.fillStyle = '#5cb04e'; ellipse(ctx, cx + px + sway - 1.8, cy + py - h * 0.6, 2, 1); ctx.fill(); ellipse(ctx, cx + px + sway + 1.8, cy + py - h * 0.75, 2, 1); ctx.fill();
    if (k >= 1) { ctx.fillStyle = def; circle(ctx, cx + px + sway, cy + py - h - 1, 2.2); ctx.fill(); line(ctx, OUTLINE, 0.8); }
  }
  if (k >= 1) { ctx.fillStyle = 'rgba(255,240,150,0.5)'; circle(ctx, cx + 11, cy - 10 + Math.sin(time * 0.006) * 1.5, 1.6); ctx.fill(); }
}

// Apothecary table: a bench with a mortar, a bubbling flask and herbs.
function apothecaryTable(ctx, cx, cy, time) {
  drawShadow(ctx, cx, cy + 12, 14, 4.5);
  ctx.fillStyle = '#6a4a2a'; rr(ctx, cx - 12, cy - 2, 24, 6, 2); ctx.fill(); line(ctx, OUTLINE, 1.4);
  ctx.fillStyle = '#4a321a'; rr(ctx, cx - 10, cy + 4, 3, 9, 1); ctx.fill(); rr(ctx, cx + 7, cy + 4, 3, 9, 1); ctx.fill(); line(ctx, OUTLINE, 1.2);
  ctx.fillStyle = '#b8b0a0'; rr(ctx, cx - 10, cy - 7, 6, 5, 2); ctx.fill(); line(ctx, OUTLINE, 1);   // mortar
  ctx.fillStyle = '#e8f4ff'; circle(ctx, cx + 3, cy - 5, 3.4); ctx.fill(); line(ctx, OUTLINE, 1);     // flask
  ctx.fillStyle = '#5fd08a'; circle(ctx, cx + 3, cy - 4.4, 2.4); ctx.fill();
  ctx.fillStyle = 'rgba(160,255,190,0.7)'; circle(ctx, cx + 3 + Math.sin(time * 0.005), cy - 10 - ((time * 0.01) % 4), 1); ctx.fill();
  ctx.fillStyle = '#3f8a3a'; ellipse(ctx, cx + 9, cy - 3.5, 2.6, 1.2); ctx.fill();                 // herbs
}

// Enchanting table (enchanting.js): a round teak table with a ring of little
// stars inlaid in its top, a violet essence crystal on a stand, and two
// sparkles drifting up from it (drawn until its painted picture arrives).
function enchantTable(ctx, cx, cy, time) {
  drawShadow(ctx, cx, cy + 12, 15, 4.5);
  ctx.fillStyle = '#7a5230'; rr(ctx, cx - 2.5, cy + 2, 5, 10, 1.5); ctx.fill(); line(ctx, OUTLINE, 1.2);            // pedestal
  ctx.fillStyle = '#6a4626'; ellipse(ctx, cx, cy + 12, 8, 2.4); ctx.fill(); line(ctx, OUTLINE, 1.1);
  ctx.fillStyle = '#c8905a'; ellipse(ctx, cx, cy, 15, 5.5); ctx.fill(); line(ctx, OUTLINE, 1.4);                     // round top
  ctx.fillStyle = '#e0b07a'; ellipse(ctx, cx, cy - 0.8, 11.5, 3.8); ctx.fill();
  ctx.fillStyle = '#ffe08a';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; circle(ctx, cx + Math.cos(a) * 9.6, cy - 0.6 + Math.sin(a) * 3.2, 0.9); ctx.fill(); }   // the inlaid stars
  ctx.fillStyle = '#b8a6ff';                                                                                           // the crystal
  ctx.beginPath(); ctx.moveTo(cx, cy - 15); ctx.lineTo(cx + 4, cy - 8); ctx.lineTo(cx + 2.5, cy - 1.5); ctx.lineTo(cx - 2.5, cy - 1.5); ctx.lineTo(cx - 4, cy - 8); ctx.closePath();
  ctx.fill(); line(ctx, OUTLINE, 1.2);
  ctx.strokeStyle = '#efe8ff'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy - 2); ctx.stroke();
  for (let i = 0; i < 2; i++) {                                                                                       // drifting sparkles
    const k = ((time * 0.0007) + i * 0.5) % 1;
    ctx.fillStyle = `rgba(255,236,160,${(1 - k).toFixed(2)})`;
    circle(ctx, cx + (i ? 6 : -6) + Math.sin(time * 0.003 + i) * 1.5, cy - 10 - k * 12, 1.3); ctx.fill();
  }
}

// Tinker's bench (tinkering.js): a workbench with a vice, two cogs that turn
// slowly and a little red toolbox (drawn until its painted picture arrives).
function tinkerBench(ctx, cx, cy, time) {
  drawShadow(ctx, cx, cy + 12, 15, 4.5);
  ctx.fillStyle = '#8a6a4a'; rr(ctx, cx - 13, cy - 2, 26, 6, 2); ctx.fill(); line(ctx, OUTLINE, 1.4);
  ctx.fillStyle = '#5a4430'; rr(ctx, cx - 11, cy + 4, 3, 9, 1); ctx.fill(); rr(ctx, cx + 8, cy + 4, 3, 9, 1); ctx.fill(); line(ctx, OUTLINE, 1.2);
  ctx.fillStyle = '#8a96a8'; rr(ctx, cx - 11, cy - 7, 6, 5, 1.2); ctx.fill(); line(ctx, OUTLINE, 1);        // the vice
  ctx.fillStyle = '#e8462e'; rr(ctx, cx + 5, cy - 6, 7, 4, 1); ctx.fill(); line(ctx, OUTLINE, 1);          // the toolbox
  const turn = time * 0.0015;
  for (const [x, y, r, col, dir] of [[cx - 1, cy - 7, 4, '#c8d0dc', 1], [cx + 3.6, cy - 10, 2.6, '#f5c84a', -1.5]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(turn * dir);
    ctx.fillStyle = col;
    for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-0.8, -r - 1.4, 1.6, 2); }
    circle(ctx, 0, 0, r); ctx.fill(); line(ctx, OUTLINE, 1);
    ctx.fillStyle = '#5a4430'; circle(ctx, 0, 0, r * 0.35); ctx.fill();
    ctx.restore();
  }
}

// Fletching bench: a bench with a strung bow and a bundle of arrows.
function fletchingBench(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 12, 14, 4.5);
  ctx.fillStyle = '#9a6a3a'; rr(ctx, cx - 12, cy - 2, 24, 6, 2); ctx.fill(); line(ctx, OUTLINE, 1.4);
  ctx.fillStyle = '#6a4626'; rr(ctx, cx - 10, cy + 4, 3, 9, 1); ctx.fill(); rr(ctx, cx + 7, cy + 4, 3, 9, 1); ctx.fill(); line(ctx, OUTLINE, 1.2);
  ctx.strokeStyle = '#7a4a1a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.strokeStyle = '#efe6cf'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(cx - 8.8, cy - 6); ctx.lineTo(cx + 2.8, cy - 6); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = '#c8a070'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx + 5 + i * 1.6, cy - 1); ctx.lineTo(cx + 7 + i * 1.6, cy - 9); ctx.stroke();
    ctx.fillStyle = '#e04a2a'; ellipse(ctx, cx + 5.2 + i * 1.6, cy - 1.5, 0.9, 1.6); ctx.fill();
  }
}

// Hunter trap: a ring of pegs and rope; it shows a sprung snare once emptied.
function huntTrap(ctx, obj, cx, cy) {
  const col = obj.def.color || '#caa15a';
  ctx.fillStyle = 'rgba(60,40,20,0.25)'; ellipse(ctx, cx, cy + 8, 11, 4); ctx.fill();
  ctx.strokeStyle = '#d8c090'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 8, 3, 0, 0, Math.PI * 2); ctx.stroke();
  for (const a of [0, 1.6, 3.2, 4.7]) {
    const px = cx + Math.cos(a) * 8, py = cy + 6 + Math.sin(a) * 3;
    ctx.fillStyle = '#7a5230'; rr(ctx, px - 1, py - 5, 2, 6, 0.8); ctx.fill();
  }
  if (obj.depleted) { ctx.strokeStyle = '#a08060'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - 5, cy + 6); ctx.lineTo(cx + 5, cy + 2); ctx.stroke(); return; }
  // A little lure in the trap's own colour.
  ctx.fillStyle = col; circle(ctx, cx, cy + 4, 2.6); ctx.fill(); line(ctx, OUTLINE, 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; circle(ctx, cx - 0.8, cy + 3.2, 0.8); ctx.fill();
}

function anvil(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 11, 13, 4);
  // stump
  ctx.fillStyle = '#6b4a2a'; rr(ctx, cx - 7, cy + 4, 14, 9, 2); ctx.fill(); line(ctx, OUTLINE, 1.5);
  // anvil body
  ctx.fillStyle = '#3a3d44';
  path(ctx, () => {
    ctx.moveTo(cx - 11, cy - 4); ctx.lineTo(cx + 8, cy - 4); ctx.lineTo(cx + 12, cy - 1);
    ctx.lineTo(cx + 5, cy - 1); ctx.lineTo(cx + 5, cy + 1); ctx.lineTo(cx + 3, cy + 4);
    ctx.lineTo(cx - 3, cy + 4); ctx.lineTo(cx - 3, cy - 1); ctx.lineTo(cx - 11, cy - 1);
  });
  ctx.fill(); line(ctx, OUTLINE, 1.5);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, cx - 10, cy - 4, 17, 1.6, 1); ctx.fill();
}

// Thieving market stall: striped awning on posts over a goods counter.
// Awning colour signals the stall type; goods disappear briefly when depleted.
function stall(ctx, objId, depleted, cx, cy) {
  drawShadow(ctx, cx, cy + 12, 15, 5);
  // posts
  ctx.fillStyle = '#6b4524';
  rr(ctx, cx - 13, cy - 14, 3, 26, 1); ctx.fill();
  rr(ctx, cx + 10, cy - 14, 3, 26, 1); ctx.fill();
  line(ctx, OUTLINE, 1);
  // counter
  ctx.fillStyle = '#7a5230'; rr(ctx, cx - 14, cy + 2, 28, 12, 2); ctx.fill(); line(ctx, OUTLINE, 2);
  ctx.fillStyle = '#8a6038'; rr(ctx, cx - 14, cy, 28, 4, 2); ctx.fill();
  // striped awning, coloured per stall type
  const cols = {
    stall_food: '#d8566f', stall_market: '#2f7bbf', stall_gem: '#7a4a9a',
    stall_spice: '#b84927', stall_textile: '#434f83', stall_produce: '#7d9659', stall_seafood: '#53a0c6', stall_goldsmith: '#236571',
  };
  const a = cols[objId] || '#d8566f';
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? a : '#f0e7d4'; rr(ctx, cx - 15 + i * 5, cy - 16, 5, 7, 0); ctx.fill(); }
  line(ctx, OUTLINE, 1);
  // scalloped hem
  ctx.fillStyle = a;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cx - 12.5 + i * 5, cy - 9, 2.5, 0, Math.PI); ctx.fill(); }
  // goods on the counter (hidden while restocking)
  if (!depleted) {
    ctx.fillStyle = objId === 'stall_gem' ? '#9adcff' : '#ffd773';
    circle(ctx, cx - 6, cy + 3, 2); ctx.fill();
    circle(ctx, cx, cy + 3, 2); ctx.fill();
    circle(ctx, cx + 6, cy + 3, 2); ctx.fill();
  }
}

function bank(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 12, 15, 5);
  // counter
  ctx.fillStyle = '#7a5230'; rr(ctx, cx - 13, cy - 2, 26, 14, 2); ctx.fill(); line(ctx, OUTLINE, 2);
  ctx.fillStyle = '#8a6038'; rr(ctx, cx - 13, cy - 4, 26, 4, 2); ctx.fill();
  // booth top sign
  ctx.fillStyle = '#caa15a'; rr(ctx, cx - 11, cy - 16, 22, 9, 2); ctx.fill(); line(ctx, OUTLINE, 1.5);
  ctx.fillStyle = '#5a3a1c'; ctx.font = '900 8px Nunito,"Trebuchet MS",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('BANK', cx, cy - 11); ctx.textBaseline = 'alphabetic';
  // posts
  ctx.fillStyle = '#6b4524'; rr(ctx, cx - 12, cy - 16, 3, 16, 1); ctx.fill(); rr(ctx, cx + 9, cy - 16, 3, 16, 1); ctx.fill();
}

// Outline the recessed shrine and its stone flank while the painting loads.
function logoMonument(ctx, cx, cy) {
  ctx.save();
  const [width, height, foot] = MONUMENT_ART_BOX;
  ctx.translate(cx - width / 2, cy + foot - height);
  ctx.scale(width / 76, height / 196);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, 188); ctx.lineTo(2, 46);
  ctx.bezierCurveTo(2, 25, 20, 4, 41, 2);
  ctx.bezierCurveTo(58, 0, 74, 17, 74, 40);
  ctx.lineTo(74, 183); ctx.lineTo(60, 194); ctx.closePath();
  fill(ctx, '#585e70'); line(ctx, '#343c58', 1.5);
  ctx.beginPath();
  ctx.moveTo(2, 188); ctx.lineTo(2, 46);
  ctx.bezierCurveTo(2, 24, 17, 10, 32, 10);
  ctx.bezierCurveTo(49, 10, 60, 29, 60, 50);
  ctx.lineTo(60, 194); ctx.closePath();
  fill(ctx, '#95929a'); line(ctx, '#696873', 1.5);
  ctx.beginPath();
  ctx.moveTo(10, 181); ctx.lineTo(10, 46);
  ctx.bezierCurveTo(10, 29, 20, 19, 32, 19);
  ctx.bezierCurveTo(45, 19, 52, 32, 52, 50);
  ctx.lineTo(52, 186); ctx.closePath();
  fill(ctx, '#f8eddb');
  line(ctx, '#77706a', 2.5);
  ctx.beginPath();
  ctx.moveTo(14, 55); ctx.quadraticCurveTo(30, 69, 48, 58);
  line(ctx, '#545866', 4);
  rr(ctx, 23, 34, 18, 5, 2.5); fill(ctx, '#545866');
  rr(ctx, 29.5, 27.5, 5, 18, 2.5); fill(ctx, '#545866');
  ctx.restore();
}

function shrine(ctx, cx, cy, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1.85, 1.85);
  shrineBody(ctx, 0, 0);
  const bob = Math.sin(time * 0.0022) * 1.2;
  glow(ctx, 0, -58 + bob, 13, 'rgba(200,206,214,0.30)');
  drawLogo(ctx, 'logo', -7, -69 + bob, 14, 21);
  ctx.restore();
}

function shrineBody(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 13, 17, 5);
  const ink = '#3f4650', inkDk = '#2c3138';
  // soft ambient aura, sized to wrap the whole (now much taller) arch
  glow(ctx, cx, cy - 20, 36, 'rgba(180,190,200,0.22)');
  // stone plinth
  ctx.fillStyle = '#8a8378'; rr(ctx, cx - 13, cy + 6, 26, 9, 2); ctx.fill(); line(ctx, OUTLINE, 1.5);
  ctx.fillStyle = '#9a948a'; rr(ctx, cx - 10, cy + 3, 20, 4, 2); ctx.fill();
  // Two slender rounded legs joined by a tall dome.
  const legTopY = cy - 24, peakY = cy - 44;
  const arch = () => {
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 4); ctx.lineTo(cx - 8, legTopY);
    ctx.quadraticCurveTo(cx - 8, peakY, cx, peakY);
    ctx.quadraticCurveTo(cx + 8, peakY, cx + 8, legTopY);
    ctx.lineTo(cx + 8, cy + 4);
  };
  ctx.lineCap = 'round';
  ctx.strokeStyle = inkDk; ctx.lineWidth = 8; arch(); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 5.6; arch(); ctx.stroke();
  ctx.lineCap = 'butt';
  // circle badge + plus at the crown, and a subtle crease beneath it
  const badgeY = peakY + 2;
  ctx.fillStyle = ink; circle(ctx, cx, badgeY, 6.6); ctx.fill();
  ctx.strokeStyle = inkDk; ctx.lineWidth = 0.8; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(cx - 4.7, badgeY + 5); ctx.quadraticCurveTo(cx, badgeY + 8.5, cx + 4.7, badgeY + 5); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f5f6f7';
  rr(ctx, cx - 3.3, badgeY - 1.3, 6.6, 2.5, 1.1); ctx.fill();
  rr(ctx, cx - 1.25, badgeY - 3.3, 2.5, 6.6, 1.1); ctx.fill();
  // glint
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  circle(ctx, cx - 3.6, badgeY - 2.5, 1.05); ctx.fill();
}

// A-Worthy Mascot Statue — the mascot sticker, twice life size, on a stone plinth.
function mascotStatue(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 14, 14, 5);
  glow(ctx, cx, cy - 10, 26, 'rgba(245,184,46,0.16)');
  // plinth
  rr(ctx, cx - 12, cy + 5, 24, 9, 2.5); fill(ctx, '#d8d0bf'); line(ctx, '#22304A', 1.4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, cx - 11, cy + 6, 22, 2, 1); ctx.fill();
  ctx.save();
  ctx.translate(cx, cy - 4);
  ctx.scale(1.15, 1.15);
  const st = _anim.stride; _anim.stride = 0;
  mascot(ctx, { shirt: '#C0392B' });
  _anim.stride = st;
  ctx.restore();
}

// MRT station: a sleek train cab beside a red station pylon.
function mrtStation(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 13, 15, 5);
  // platform
  ctx.fillStyle = '#9a948a'; rr(ctx, cx - 15, cy + 8, 30, 5, 2); ctx.fill(); line(ctx, OUTLINE, 1.2);
  // train body
  ctx.fillStyle = '#e8eef2'; rr(ctx, cx - 13, cy - 8, 20, 17, 4); ctx.fill(); line(ctx, OUTLINE, 1.3);
  ctx.fillStyle = '#c0392b'; rr(ctx, cx - 13, cy - 8, 20, 4, 4); ctx.fill();            // red stripe (roof)
  ctx.fillStyle = '#2f6f9e'; rr(ctx, cx - 10, cy - 3, 14, 6, 1.5); ctx.fill();          // windscreen
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; rr(ctx, cx - 9, cy - 2.5, 5, 5, 1); ctx.fill();
  ctx.fillStyle = '#3a3530'; circle(ctx, cx - 8, cy + 9, 2); ctx.fill(); circle(ctx, cx + 2, cy + 9, 2); ctx.fill();
  // station pylon with "M"
  ctx.fillStyle = '#3a3530'; rr(ctx, cx + 10, cy - 14, 2.4, 24, 1); ctx.fill();
  ctx.fillStyle = '#c0392b'; rr(ctx, cx + 6, cy - 16, 11, 8, 2); ctx.fill(); line(ctx, OUTLINE, 1.1);
  ctx.fillStyle = '#fff'; ctx.font = '900 7px Nunito,"Trebuchet MS",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('M', cx + 11.5, cy - 11.5);
  ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
}

// Agility course: two posts with a row of climbing ropes.
function agilityCourse(ctx, cx, cy) {
  drawShadow(ctx, cx, cy + 12, 14, 5);
  ctx.fillStyle = '#7a5530'; rr(ctx, cx - 13, cy - 14, 3, 26, 1); ctx.fill(); rr(ctx, cx + 10, cy - 14, 3, 26, 1); ctx.fill();
  ctx.strokeStyle = '#9a734a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx - 12, cy - 12); ctx.lineTo(cx + 12, cy - 12); ctx.stroke();
  ctx.strokeStyle = '#caa46a'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const x = cx - 9 + i * 4.6; ctx.beginPath(); ctx.moveTo(x, cy - 12); ctx.lineTo(x, cy - 3); ctx.stroke(); }
  ctx.lineCap = 'butt';
}

function scenery(ctx, objId, cx, cy, time) {
  switch (objId) {
    case 'wall': {
      ctx.fillStyle = '#9a948a'; rr(ctx, cx - 15, cy - 12, 30, 26, 2); ctx.fill(); line(ctx, OUTLINE, 1.5);
      ctx.strokeStyle = 'rgba(34,48,74,0.4)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx - 15, cy - 3); ctx.lineTo(cx + 15, cy - 3); ctx.moveTo(cx - 15, cy + 6); ctx.lineTo(cx + 15, cy + 6);
      ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy - 3); ctx.moveTo(cx - 8, cy - 3); ctx.lineTo(cx - 8, cy + 6); ctx.moveTo(cx + 8, cy + 6); ctx.lineTo(cx + 8, cy + 14); ctx.stroke();
      return;
    }
    case 'fence': {
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 10, cy + 10); ctx.lineTo(cx - 10, cy - 4); ctx.moveTo(cx + 10, cy + 10); ctx.lineTo(cx + 10, cy - 4); ctx.stroke();
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#7d5836';
      ctx.beginPath(); ctx.moveTo(cx - 13, cy - 1); ctx.lineTo(cx + 13, cy - 1); ctx.moveTo(cx - 13, cy + 6); ctx.lineTo(cx + 13, cy + 6); ctx.stroke(); ctx.lineCap = 'butt';
      return;
    }
    case 'bush': {
      ctx.fillStyle = '#7cc68a'; circle(ctx, cx - 5, cy + 2, 7); ctx.fill(); circle(ctx, cx + 5, cy + 2, 7); ctx.fill(); circle(ctx, cx, cy - 3, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(34,48,74,0.4)'; ctx.lineWidth = 1.4; circle(ctx, cx, cy - 3, 8); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,235,0.35)'; circle(ctx, cx - 2, cy - 4, 3); ctx.fill();
      ctx.fillStyle = '#EF476F'; circle(ctx, cx - 4, cy, 1.6); ctx.fill(); ctx.fillStyle = '#F5B82E'; circle(ctx, cx + 5, cy - 2, 1.6); ctx.fill();
      return;
    }
    case 'flower': {
      ctx.strokeStyle = '#3d7a3a'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      for (const dx of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(cx + dx, cy + 9); ctx.lineTo(cx + dx, cy - 2); ctx.stroke(); }
      ctx.fillStyle = '#3d7a3a'; for (const dx of [-5, 0, 5]) { ellipse(ctx, cx + dx - 2, cy + 4, 2, 1); ctx.fill(); }
      ctx.lineCap = 'butt';
      const cols = ['#EF476F', '#F5B82E', '#5FAEE3'];   // bloom, sun, sky
      [-5, 0, 5].forEach((dx, i) => {
        ctx.fillStyle = cols[i];
        for (let a = 0; a < 5; a++) { const ang = a / 5 * Math.PI * 2; circle(ctx, cx + dx + Math.cos(ang) * 2.2, cy - 3 + Math.sin(ang) * 2.2, 1.5); ctx.fill(); }
        ctx.fillStyle = '#fff7d0'; circle(ctx, cx + dx, cy - 3, 1.4); ctx.fill();
      });
      return;
    }
    case 'palm': {
      ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.quadraticCurveTo(cx + 3, cy - 2, cx - 1, cy - 14); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#2f8a4a';
      for (let a = 0; a < 6; a++) {
        const ang = -Math.PI / 2 + (a - 2.5) * 0.5;
        ctx.save(); ctx.translate(cx - 1, cy - 14); ctx.rotate(ang);
        ctx.beginPath(); ctx.ellipse(13, 0, 13, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = '#8a6a2a'; circle(ctx, cx - 1, cy - 14, 3); ctx.fill();
      return;
    }
    case 'lamp': {
      glow(ctx, cx, cy - 12, 22, 'rgba(255,210,120,0.22)');
      ctx.fillStyle = '#3a3530'; rr(ctx, cx - 1.5, cy - 12, 3, 24, 1); ctx.fill();
      ctx.fillStyle = '#2a2620'; rr(ctx, cx - 4, cy + 10, 8, 3, 1); ctx.fill();
      ctx.fillStyle = '#ffd86a'; rr(ctx, cx - 4, cy - 18, 8, 8, 2); ctx.fill(); line(ctx, OUTLINE, 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; circle(ctx, cx - 1, cy - 15, 1.4); ctx.fill();
      return;
    }
    case 'sign': {
      ctx.fillStyle = '#6b4a2a'; rr(ctx, cx - 1.5, cy - 2, 3, 14, 1); ctx.fill();
      ctx.fillStyle = '#caa15a'; rr(ctx, cx - 11, cy - 12, 22, 11, 2); ctx.fill(); line(ctx, OUTLINE, 1.5);
      ctx.strokeStyle = 'rgba(90,58,28,0.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - 7, cy - 8); ctx.lineTo(cx + 7, cy - 8); ctx.moveTo(cx - 7, cy - 5); ctx.lineTo(cx + 5, cy - 5); ctx.stroke();
      return;
    }
    default: {
      ctx.fillStyle = '#2f6e30'; circle(ctx, cx, cy, 7); ctx.fill();
    }
  }
}

// ================= GROUND ITEMS =================
const _groundIcons = new ArtCache(384);
function groundIcon(id, img, s) {
  let c = _groundIcons.get(id);
  if (c !== undefined) return c;
  c = null;
  if (typeof document !== 'undefined') {
    const px = s * 2;   // twice the size, so it stays sharp on high-DPI screens
    c = document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d');
    if (img.tint) g.filter = img.tint;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, px, px);
  }
  _groundIcons.set(id, c);
  return c;
}
const GROUND_GLOW_BOX = { x0: -12, y0: -12, w: 24, h: 24 };
export function drawGroundItem(ctx, id, cx, cy) {
  // Soft pickup disc and the same icon used in the inventory.
  // The disc is one soft glow drawn once and blitted, like the shadows: a pile
  // of drops was building a fresh gradient for each of them every frame.
  const disc = cachedBitmap('ground-glow', GROUND_GLOW_BOX, (g) => glow(g, 0, 0, 12, 'rgba(255,225,140,0.22)'));
  if (disc) ctx.drawImage(disc, cx - 12, cy - 12, 24, 24);
  else glow(ctx, cx, cy, 12, 'rgba(255,225,140,0.22)');
  ctx.fillStyle = `rgba(${SHADOW_RGB},0.2)`; ellipse(ctx, cx, cy + 7, 9, 3.2); ctx.fill();
  const img = itemIconImage(id);
  if (img && img.complete && img.naturalWidth) {
    const s = 22;
    // Cache the scaled, tinted image so piles of drops stay cheap to draw.
    const small = groundIcon(id, img, s);
    if (small) ctx.drawImage(small, cx - s / 2, cy - s / 2 - 1, s, s);
    else {
      if (img.tint) ctx.filter = img.tint;
      ctx.drawImage(img, cx - s / 2, cy - s / 2 - 1, s, s);
      if (img.tint) ctx.filter = 'none';
    }
  } else {
    ctx.fillStyle = 'rgba(255,235,170,0.6)'; circle(ctx, cx, cy, 5); ctx.fill();
  }
}

