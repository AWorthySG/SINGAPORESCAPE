import { drawHomeAlbum, drawHomeTextile, drawIslandScarf } from './islandlife.js';
import { drawTravelCues } from './travelCues.js';
import { drawHeritageBank, drawHeritageServiceCue, drawMarketValance, heritageLocations, heritageService, paintHeritageTiles } from './heritagewalk.js';
import { collectCoastalBackdrop, collectMarinaSkyline, drawDistrictFloors, drawDistrictScenery, drawMarinaSkylineReflection, drawTravelPost, visibleDistrictScenery } from './districtscenery.js';
import { collectHomecomingArt } from './homecoming-art.js';
import { wayfindingInfo } from '../game/wayfinding.js';
import { GATHER_SKILL } from '../game/gathering.js';
import { trailArt } from '../data/hiddenTrails.js';
import { trackInfo } from '../game/bossfinder.js';
import { partVisual } from '../game/bossParts.js';
import { preparePartArt } from './bossPartArt.js';
import { drawServedDish, drawTicketAttendant } from './streetlife.js';
import { drawStallShutter, drawNightLamp } from './townlife.js';
import { waveK } from '../game/townlife.js';
import { buildingSun } from './streetdepth.js';
import { collectBoardwalkRails, drawBoardwalkSurface } from './boardwalk.js';
import { gameNow } from '../core/loop-controller.js';
import { drawSiegeStrike } from './siegeStrike.js';
import { drawSiegeFocus } from './siegeArt.js';
import { damageNumber as splatNum } from '../core/utils.js';   // hitsplats: 54000 -> "54K"
import { drawRaidDefence, drawRaidMarker } from './raidMarker.js';
import { MONUMENT_ART_BOX, TILE, TICK_MS } from '../config.js';
import { drawBossGlow } from './hazardart.js';
import { drawAimArrow, drawMarker } from './markerart.js';
import { drawAttackCandidate, drawSkillPreview, drawSkillReticle, includeSkillPreview, skillPreviewLabel } from './skillPreview.js';
import { BOSS_CAST_EXTENT, bossCastHalfWidth, drawBossBlastSparks, drawBossCast, drawBossHazards, drawBossShockwave, drawDangerMark, drawHealerMark, drawHealingBeam } from './bossmechfx.js';
import { drawGateShrine, drawGateShrineHit, gateShrineAlpha, gateShrineObject, gateShrineRow } from './gateshrine.js';
import { TURN_MS } from '../game/character.js';
import { TERRAIN } from '../data/world.js';
import { classAccent } from '../data/classColours.js';
import { drawClassAttack } from './classAttackFx.js';
import { drawAwakening } from './awakeningFx.js';
import { drawRoundImpact } from './roundFx.js';
import { ObjectWindow } from './objectWindow.js';
import { CombatClarity, combatPressure } from './combatClarity.js';
import { memoryLimit } from './artCache.js';

// How each kind of arrow looks in flight: its metal head, fletching, the trail
// it leaves and, for the better arrows, a glow (and a larger, barbed head at the top).
// Hit numbers are drawn at this size (they were crowding the fight), and big
// ones are shortened: 12,345 -> 12.3k, 1,234,567 -> 1.23M.
const SPLAT_SCALE = 0.72;
// How far over your head your own name pill sits (its middle, in px).
const OWN_NAME_Y = 56;

// A name or speech pill loses its usual position if it would cover the hero.
function pillOverHero(pill, dx, dy) {
  return Math.abs(dx) < pill.w / 2 + 14 && dy - pill.h / 2 < 8 && dy + pill.h / 2 > -34;
}

function engagedBoss(player, npcs) {
  const target = player.target?.mechHealer || player.target;
  if (target?.alive && nearBoss(player, target, 10) && target.def.boss) return target;
  return npcs.find(n => n.target === player && n.alive && nearBoss(player, n, 10) && n.def.boss);
}

function nearBoss(n, boss, radius = 7) {
  return Math.max(Math.abs(n.x - boss.x), Math.abs(n.y - boss.y)) <= radius;
}
import { inConversation, worldSpeaker, firstDayContract, compactBystander, labelMode, objectLabelAlpha, npcNameVisible, questNpcIds, foeInBattleStrip, targetTagParts, targetTagY, TAG_H, elementTint } from './worldlabels.js';
import { raceBadgeImage } from './raceart.js';
import { TravelForecast, canPredict, canStreamArt, routeLanding } from './travelForecast.js';
import { districtArtwork } from '../data/districtVisuals.js';
import { warmRegionArt, travelArtPaths, drawCreature, drawPlayer, drawObjectSprite, drawGroundItem, drawMiningRockSprite, miningRockSpriteLayout, drawDiveWorldBed, fishCalm, drawWorldPicture, warmCreatureArt, warmObjectArt, canWarmTravelArt, trimSpriteArt, playerSpriteOptions, worldArtBox, worldArtMax } from './sprites.js';
import { drawMiningGround, rockLayout } from './miningRock.js';
import { heroAnimFrame, drawFishingGear, strikeClock, projectileRelease, SERVE_RELEASE_MS } from './heroanim.js';
import { fieldForecast } from '../game/fieldweather.js';
import { drawRaincapPatch, drawRecordTrophies, drawTidalFlats } from './fieldart.js';
import { petDrawable } from './petsprite.js';
import { babyDrawable } from './baby.js';
import { RARITY } from '../game/loot.js';
// The effects a melee blow spawns that wait for its strike (see _holdForStrike).
const HELD_FX = new Set(['slash', 'cleave', 'swipe', 'lash']);
import { itemIconImage } from './icons.js';
import { filteredArt } from './filteredart.js';
import { composeWashes, buildVignette, vignetteKey, drawScreenPic, ObjectReactions } from './ambience.js';
import { worldMood } from '../game/consequences.js';
import { Critters } from './critters.js';
import { LightPass, regionalDark, skyWashes } from './lighting.js';
import { CosyLight } from './cosylight.js';
import { Atmosphere, timeGrade } from './atmosphere.js';
import { AmbientLife, swayLean } from './ambient.js';
import { FestivalFx } from './festivalfx.js';
import { AirDepth, heatShimmer, shotFlightProgress } from './airdepth.js';
import { drawFlight } from './skills/flight.js';
import { ForegroundLeaves } from './foreground.js';
import { AirMotes } from './airmotes.js';
import { RegionPostcards, titleRoom, arrivalBadge } from './postcard.js';
import { Weather } from './weather.js';
import { fxImage, fxLoop, fxTinted, drawFx, drawStrip, DARK_REGIONS } from './fxart.js';
import { introCurve, titleAlpha, DEATH_FLASH_MS } from '../game/cinematics.js';
import { TerrainFx, growBox, tileHash, paintGroundWash, naturalStone } from './terrainfx.js';
import { sunShadow, drawSunShadow, drawCreatureContact, footfall, heroShadowPose, bossShadowPose } from './shadows.js';
import { actorLight } from './actorlight.js';
import { drawShadowVolley } from './shadowVolley.js';
import { dropArc, dropFx, spawnFx, pickupFx } from './combatfx.js';
import { applySquash, splatMotion, drawCritBurst, drawMissPuff, drawLootGlow, drawCoinGlint, motionOK } from './juice.js';
import { spawnPose, deathPose, windupAge, lionTell, worldCreatureScale, creatureRise, creatureFoot, creatureBarY, HURT_MS } from './creatureanim.js';
import { smooth, seg, arc as arcUp, turnFacing, turnWidth } from './motionkit.js';
import { drawGrave } from './grave.js';
import { drawFishSchool } from './fishschoolfx.js';
import { drawGhostShots, ghostSkillFrame, releaseGhostShots } from './skills/ghost.js';
import { drawRide, hasCab, rideHeight } from './vehicleRide.js';
import { IslandPlayers, drawIslandPlayer, drawIslandShadow, drawIslandLabels } from './islandPlayers.js';
import { playerBarVisible, drawPlayerHp } from './playerhp.js';
import { DIVE_WATER_Y, drawBreathBar, drawDiveMarker, paintDiveShoreTiles } from './diveart.js';
import { divePose, drawDiver } from './diver.js';
import { DIG_SITE_BOX, drawDigGround } from './digart.js';
import { drawSkyKite } from './wauart.js';
import { drawClassEffect, drawClassAuras } from './classfx.js';   // the Priest's and the Zealot's own elements
import { drawJobPositions } from './jobPositions.js';
import { drawClassField, drawConcealedFeet } from './classFieldFx.js';
import { trackProfessionShotTarget } from './professionShots.js';
import { fxFade, fxGlow, fxProgress, fxRing, fxWave, isProfessionShot, isSpellShot, shotContactMs, spellPose } from './fxdepth.js';
import { censerBolt } from './censerSwing.js';   // the bolt leaves the swinging censer
import { namePill, drawPill, pillInView, pillRes, PILL_ROW, textStamp, drawStamp, stampWidth, stampRes, stampLook, STAMP_LOOKS } from './namepill.js';
import { wayfindingSign } from './wayfindingArt.js';
import { CLEARANCE_TOWNS, InteractionClearance, keepsClear } from './interaction-clearance.js';
import { OverheadLayout } from './overheadlayout.js';
import { drawGatherNotices } from './gatherNotices.js';
import { applyRow, applyScreen, makeProjection, projectFlat, rowBoxOff, rowMatrix, setFrame, ctxMatrix } from './projection.js';
import { bakeRelief, reliefTouches, rimOver, traceGroundTile, RELIEF_SPILL } from './relief.js';
import { MAX_LEVEL, RELIEF_STEP, tileLift } from '../game/relief.js';
import { DepthView, DepthGuard, depthTarget, easeTilt, shadowVec } from './depthview.js';
import { arrivalGroundOrigin, IslandGround } from './island-ground.js';
import { portCell, portPage, portSwatch } from './port-ground.js';
import { foliageKind } from './foliage.js';
import { resourceLook } from './resourceLooks.js';
import { IslandWater } from './island-water.js';
import { ISLAND_WATER_DROP } from './island-mesh.js';
import { drawGroundMarks } from './groundmarks.js';
import { drawWarmthAreas } from './firewarmth.js';   // the warm glow round each fire
import { bakeBudget } from './governor.js';
import { mobileDetailDeadline } from './mobileBattle.js';
import { autoLean, phoneBakeBudget } from './phonePerformance.js';

// Gathering actions that show a progress ring over the node, and its colour.
const GATHER_RING = { woodcut: '#4fa04f', mine: '#8a8fa0', fish: '#3a8fd8', hunt: '#d08a3a' };
const GROUND_NODE_RINGS = new Set(['rock', 'dive', 'dig']);
const TRIM_PARTICLE_LIMIT = 36;    // keep the latest sparks and dust when busy
const PERFORMANCE_PARTICLE_LIMIT = 24;
const TRIMMED_GROUND_SCALE = .84;
const PERFORMANCE_GROUND_SCALE = .72;
const FULL_GROUND_HOLD_MS = 1800;
const PAINTED_COMBAT_EFFECTS = new Set([...HELD_FX, 'classAttack', 'classfx', 'blast', 'ring', 'lootfly', 'projectile', 'shadowVolley', 'trailFind', 'awakening', 'roundImpact']);
const BALLISTIC_SHOTS = new Set(['arrow', 'bullet', 'coin', 'shuriken']);

// The hero is painted on a single depth row, even when the hand reaches
// well above its feet. Undo that row's transform (including device scale)
// once at release. Moving the hero or the camera cannot drag a shot along.
export function releaseHeroShots(hands, matrix, ox, oy, row) {
  for (const shot of hands.shots) {
    const hand = hands[shot.shotHand];
    const target = shot.target;
    if (target?.alive !== false && target?.hp > 0 && target.renderCenter) {
      const point = target.renderCenter();
      shot.ex = point.x;
      shot.ey = point.y - 8 + (shot.targetOffsetY || 0);
    }
    if (!matrix?.a || !matrix.d || hand.serial !== shot._launchSerial) continue;
    const dx = shot.ex - shot.x, dy = shot.ey - shot.y;
    shot.x = ox + (hand.x - matrix.e) / matrix.a;
    shot.y = oy + (hand.y - matrix.f) / matrix.d;
    shot._launchRow = row;
    // A long item can already overlap an adjacent enemy. Keep the flash
    // and impact without sending a short tracer backwards into the hand.
    const forward = dx * (shot.ex - shot.x) + dy * (shot.ey - shot.y);
    if (shot.skillFlight && shot.gun !== 'rifle' && (shot.kind === 'bullet' || shot.kind === 'arrow')
        && forward < 5 * Math.hypot(dx, dy)) {
      // A close target can be inside the barrel or bow. Let the tip
      // clear the weapon in the original direction before contact.
      const length = Math.hypot(dx, dy) || 1;
      shot.ex = shot.x + 5 * dx / length;
      shot.ey = shot.y + 5 * dy / length;
    } else if (shot.kind === 'bullet' && forward <= 0) {
      shot._pointBlank = true;
    }
  }
  hands.shots.length = 0;
}

// Aim in the same world coordinates as the two sprites, including
// fractional steps while driving. A preview can omit this displacement.
function rideAim(anim, actor, target) {
  if (anim?.kind !== 'combat' || !target?.renderCenter) return null;
  const from = actor.renderCenter(), to = target.renderCenter();
  return { dx: to.x - from.x, dy: to.y - from.y };
}

function effectCenter(entity, point) {
  if (entity.renderCenter) return entity.renderCenter(point);
  point.x = entity.x * TILE; point.y = entity.y * TILE;
  return point;
}

function combatBoxOff(pj, row, vw, vh, x0, y0, x1, y1) {
  return pj ? rowBoxOff(pj, row, x0, y0, x1, y1)
    : vw > 0 && vh > 0 && (x1 < 0 || x0 > vw || y1 < 0 || y0 > vh);
}

// Allow for a 5x boss body (48 px per scale plus a tile), a step and
// half-tile origin. This also covers the widest boss light (208 px), its
// lift and overheads that reach farther into view than a small creature.
const NPC_VIEW_PAD = Math.ceil(48 * 5 / TILE + 2.5);

// A boss's bar can reach up from below the screen. Its kind is read only for
// a monster within this band under the edge (the biggest boss today is about
// scale 3.8, 34 px a unit), so the off-screen crowd costs no lookups at all.
const BOSS_OVERHANG = 34 * 6;
function overheadInView(x, y, tx, ty, vw, vh, n) {
  if ((x < -90 && tx < -90) || (x > vw + 90 && tx > vw + 90) || (y < -90 && ty < -90)) return false;
  const low = vh + 60;
  if (y <= low || ty <= low) return true;
  if (y > low + BOSS_OVERHANG && ty > low + BOSS_OVERHANG) return false;
  const def = n?.def;
  const bottom = low + (def?.boss ? 34 * worldCreatureScale(def) : 0);
  return !(y > bottom && ty > bottom);
}
// The pill over your head while a boss's signature move holds you: [words, colour].
const PLAYER_DOT_STATUS = { poison: ['Poisoned', '#296d32'], burn: ['Burning', '#ac4317'], bleed: ['Bleeding', '#a01a2a'], chill: ['Chilled', '#246582'] };
const ROOTED_STATUS = ['Rooted', '#6a4a2a'], STUNNED_STATUS = ['Stunned', '#7a5a9a'];

// Base terrain colours (RGB): a bright pastel world in the A-Worthy palette
// (soft sage lawns, warm cream paths, cream paper paving, turquoise water).
const TERRAIN_RGB = {
  [TERRAIN.GRASS]: [160, 195, 123],
  [TERRAIN.DARKGRASS]: [130, 171, 113],
  [TERRAIN.PATH]: [238, 216, 178],
  [TERRAIN.SAND]: [228, 199, 145],
  [TERRAIN.STONE]: [232, 218, 198],
  [TERRAIN.WOOD]: [222, 186, 142],
  [TERRAIN.WATER]: [100, 164, 186],
};
// Pastel tile accents for the paved plazas (design-system chip pastels with
// their marker-pop partners): sun, bloom, sky, grass.
const TILE_POPS = [
  ['#FDF3DE', '#F5B82E'], ['#FDE8EE', '#EF476F'], ['#E6F1FB', '#5FAEE3'], ['#E5F5E9', '#3DAA5C'],
];

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

// Use the current path so the accent hugs the movement that is already drawn.
function strokeAccent(ctx, accent, width, alpha) {
  ctx.strokeStyle = accent.colour;
  ctx.lineWidth = width;
  ctx.globalAlpha = alpha;
  ctx.stroke();
}

// The centre stays opaque over bright paving. A thin ink edge and two
// tapered flecks catch the light at contact without covering the monster.
function contactGlint(ctx, x, y, size, colour, fade) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = fade;
  ctx.fillStyle = '#fff9cb';
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = size * (i % 2 ? .26 : i % 4 ? .72 : 1);
    const ang = i * Math.PI / 4;
    ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.restore();
}

function bladeSweep(ctx, accent, t, dir) {
  const fade = 1 - t * t;
  ctx.scale(1, dir);
  ctx.globalAlpha = fade * .88;
  ctx.fillStyle = accent.colour;
  ctx.strokeStyle = '#233455';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-11, -16);
  ctx.quadraticCurveTo(30, -8, 8, 18);
  ctx.quadraticCurveTo(14 + t * 9, -4, -11, -16);
  ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.fillStyle = '#fffde6';
  ctx.beginPath();
  ctx.moveTo(-5, -14);
  ctx.quadraticCurveTo(27, -4, 9, 16);
  ctx.quadraticCurveTo(21, -3, -5, -14);
  ctx.fill();
  ctx.fillStyle = accent.light;
  for (let side = -1; side <= 1; side += 2) {
    const x = 16 + t * 7, y = side * (4 + t * 6);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y + side * 4);
    ctx.lineTo(x + 1, y + side * 3); ctx.fill();
  }
  contactGlint(ctx, 14, 3 + 8 * t, 6 - 4 * t, accent.colour, fade);
}

// Terrain is baked in square chunks of this many tiles (1024px at 32px tiles);
// up to TERRAIN_CHUNK_CAP chunks are kept (~4MB each; half as many on a phone
// short of memory, artCache.js).
const TERRAIN_CHUNK = 32;
const TERRAIN_CHUNK_CAP = memoryLimit(24);

// These canvases are private to the chunk. Drop their backing stores on
// eviction so Safari needn't wait for a JS collection to reclaim the pixels.
function releaseChunk(cv) {
  if (!cv) return;
  for (const layer of [cv, cv.fx?.foam?.a, cv.fx?.foam?.b]) {
    if (layer) layer.width = layer.height = 0;
  }
  cv.baseJob = cv.fxJob = cv.fx = null;
}

function clearTerrain(cache) {
  if (!cache) return;
  for (const cv of cache.chunks.values()) releaseChunk(cv);
  cache.chunks.clear();
  if (cache.order) cache.order.length = 0;
}

function retireChunk(cache, index) {
  const key = cache.order[index];
  releaseChunk(cache.chunks.get(key));
  cache.chunks.delete(key);
  cache.order.splice(index, 1);
}

// Reserve the whole view before allocating any replacement canvases.
// This also keeps a teleport from holding two full views at the same time.
function reserveTerrain(cache, view, c0x, c0y, c1x, c1y) {
  if (view.c0x === c0x && view.c0y === c0y && view.c1x === c1x && view.c1y === c1y) return;
  view.c0x = c0x; view.c0y = c0y; view.c1x = c1x; view.c1y = c1y;
  const visible = view.visible ||= new Set();
  visible.clear();
  for (let cy = c0y; cy <= c1y; cy++) {
    for (let cx = c0x; cx <= c1x; cx++) visible.add(cx + ',' + cy);
  }
  let room = TERRAIN_CHUNK_CAP - visible.size;
  view.full = room <= 0;
  // Keep the most recent off-screen tiles within the remaining space.
  const order = cache.order;
  for (let i = (order?.length || 0) - 1; i >= 0; i--) {
    if (!visible.has(order[i]) && --room < 0) retireChunk(cache, i);
  }
}
const WARM_ROUTE_TILES = 24, WARM_ROUTE_STRIDE = 8;
const WARM_TRAVEL_MS = 6000;
const WARM_ARRIVAL_MARGIN = 3;
const WARM_ARRIVAL_RADIUS = 32;

/** A few views along the next walking leg, in the order the player will see them. */
export function routeWarmPoints(path, out = []) {
  out.length = 0;
  const count = Math.min(path?.length || 0, WARM_ROUTE_TILES);
  for (let i = WARM_ROUTE_STRIDE - 1; i < count; i += WARM_ROUTE_STRIDE) out.push(path[i]);
  if (count % WARM_ROUTE_STRIDE) out.push(path[count - 1]);
  return out;
}

// Painted ground textures (assets/world/ground-<name>.webp). Each is a seamless
// 128px square that repeats every 4 tiles; until they load (and headless, where
// there's no Image) the ground keeps its drawn colours.
const GROUND_TEX_PX = 128;
const GROUND_TEX = {
  [TERRAIN.GRASS]: 'grass', [TERRAIN.DARKGRASS]: 'darkgrass', [TERRAIN.PATH]: 'path', [TERRAIN.SAND]: 'sand',
  [TERRAIN.STONE]: 'stone', [TERRAIN.WOOD]: 'wood', [TERRAIN.WATER]: 'water',
};
const UPDATED_GROUND = new Set(['grass', 'darkgrass', 'sand', 'water']);
// A big square shows the same 4 x 4 tile block over and over, so the paving
// has variants (an inset Peranakan tile, a worn patch): each 4 x 4 block picks
// one by a stable hash, the plain paving most of the time.
const GROUND_VARIANTS = { [TERRAIN.STONE]: [['stone-2', 0.2], ['stone-3', 0.2]] };
// Where the local stone calls for its own painted texture. These are baked
// into the terrain chunks, like the district and shoreline washes.
export const REGION_GROUND = {
  'Kampong Glam': { [TERRAIN.STONE]: { tex: 'stone-kampong' } },
  Chinatown: { [TERRAIN.STONE]: { tex: 'stone-chinatown' } },
  'Marina Bay': { [TERRAIN.STONE]: { tex: 'stone-marina' } },
  'Kranji Farmlands': { [TERRAIN.STONE]: { tex: 'stone-kranji' } },
  'Tuas Docklands': { [TERRAIN.STONE]: { tex: 'stone-tuas' } },
  'Temasek Ruins': { [TERRAIN.STONE]: { tex: 'stone-temasek' } },
  'Pulau Hantu': { [TERRAIN.STONE]: { tex: 'stone-temasek' } },
  'The Shadow Rift': { [TERRAIN.STONE]: { tex: 'stone-rift' } },
  'The Celestial Peaks': { [TERRAIN.STONE]: { tex: 'stone-peaks' } },
};
const REGION_TERRAINS = new Set(Object.values(REGION_GROUND).flatMap((r) => Object.keys(r).map(Number)));
export const groundTextures = () => new Set([...Object.values(GROUND_TEX),
  ...Object.values(GROUND_VARIANTS).flatMap((v) => v.map(([n]) => n)),
  ...Object.values(REGION_GROUND).flatMap((r) => Object.values(r).map((e) => e.tex).filter(Boolean))]);

const LIT_RGB = [255, 190, 110];   // the warm pool round lamps and fires drawn with them

const ZERO_OFFSET = { x: 0, y: 0 };
const CHAMPION_DASH = [5, 4], LION_GLOW = [255, 193, 72];

function setCreatureStyle(o, n, sc, game) {
  o.facing = n.facing; o.fx = n.faceX; o.scale = sc;
  const d = n.def;
  o.sprite = d.sprite; o.color = d.color; o.boss = d.boss;
  o.family = d.family; o.artFamily = d.artFamily; o.fieldTint = d.fieldTint;
  // The actor options are pooled. Only world foes can carry a break or
  // selection, never the next actor, a pet or a picture in the journal.
  o.partArt = (d.boss || n.champion) && !game.arenaDuel && !game.pvpScene
    ? preparePartArt(game, n, partVisual(n)) : null;
}

// Keep only the order of the fixed scenery, never rendered pixels or poses.
// Original indices break ties exactly like one stable sort of the whole scene.
class FrameDrawList {
  constructor() {
    this.rows = [];
    this.pool = [];
    this.fixed = [];
    this.moving = [];
    this.compare = (i, j) => {
      const a = this.rows[i], b = this.rows[j];
      return a.sortY - b.sortY || a.z - b.z || i - j;
    };
    this.byScenery = (i, j) => this.compare(this.first + i, this.first + j);
  }

  begin() {
    this.used = this.rows.length = 0;
    return this.rows;   // external collectors can still append their own records
  }

  add(sortY, z, lift, draw, item = null, rise = 0, batchable = false) {
    const d = this.pool[this.used++] ||= {};
    d.sortY = sortY; d.z = z; d.lift = lift; d.rise = rise;
    d.draw = draw; d.item = item; d.batchable = batchable;
    this.rows.push(d);
    return d;
  }

  paint(first, end, refresh, ctx, pj, oy, sprites, rims = 0) {
    const { rows, fixed, moving, compare, byScenery } = this;
    // The number of critters before the scenery can change independently.
    this.first = first;
    if (refresh || fixed.length !== end - first) {
      fixed.length = 0;
      for (let i = 0; i < end - first; i++) fixed.push(i);
      fixed.sort(byScenery);
    } else {
      // Rock depletion, festival props and tall off-screen art can change
      // depth even within a single visibility box. Repair only if necessary.
      for (let i = 1; i < fixed.length; i++) {
        if (byScenery(fixed[i - 1], fixed[i]) > 0) { fixed.sort(byScenery); break; }
      }
    }
    moving.length = 0;
    for (let i = 0; i < first; i++) moving.push(i);
    for (let i = end; i < rows.length; i++) moving.push(i);
    moving.sort(compare);
    let f = 0, m = 0;
    while (f < fixed.length || m < moving.length) {
      const takeFixed = m === moving.length || (f < fixed.length && compare(first + fixed[f], moving[m]) < 0);
      const d = rows[takeFixed ? first + fixed[f++] : moving[m++]];
      if (pj) applyRow(ctx, pj, d.sortY * TILE + 12 - oy - (d.lift || 0), d.rise);
      // Terrace edges sample the same surface as the batcher. Keep the
      // original terrain available until the last visible edge is copied.
      if (d.batchable) d.draw(d, rims ? null : sprites);
      else {
        // Hit effects, warnings and any external painter stay exactly
        // where they were in the stable depth order.
        sprites?.flush();
        if (d.item != null) d.draw(d);
        else d.draw();
        if (d.rim) rims--;
      }
    }
    sprites?.flush();
    // Release frame closures and world references even when the game pauses.
    rows.length = 0;
    for (let i = 0; i < this.used; i++) this.pool[i].draw = this.pool[i].item = null;
  }
}

export class Renderer {
  constructor(game, canvas, ctx) {
    this.game = game;
    this.canvas = canvas;
    this.ctx = ctx;
    // Static terrain is expensive to recompute per frame (grass blades, edges),
    // so bake it to offscreen canvases and only animate water on top. The world
    // is too big for one canvas (phones cap canvas size), so it's baked in
    // chunks of TERRAIN_CHUNK tiles, built as they come into view.
    this.terrainCanvas = this._buildTerrainCache();
    this._renderWorld = game.world;
    this._vig = null; // cached vignette (rebuilt on resize)
    // Atmosphere and life (see ambience.js / critters.js): the region's colour
    // mood easing toward the current one, objects reacting to you, critters.
    this._flatSky = skyWashes(0.5);
    this._flatDark = [0, 0, 0, 0];
    this._flatClock = { moon: 0, crisp: 0 };
    this._washes = [];
    this._grade = [0, 0, 0, 0];
    this.react = new ObjectReactions();
    this.clearance = new InteractionClearance();
    this.critters = new Critters();
    this.lights = new LightPass();   // night lighting and the colour grade (lighting.js)
    this.lights.festival = this.fest = new FestivalFx();   // the island dressed for a festival on the real calendar (festivalfx.js)
    this.cosy = new CosyLight();     // golden hour and lantern bloom over it (cosylight.js)
    this.atmos = new Atmosphere();   // region grade across borders, crisp at midday (atmosphere.js)
    this.amb = new AmbientLife();    // breeze, glints, flocks, town birds, cats, steam, leaves (ambient.js)
    this.motes = new AirMotes();     // motes, glow-flies, sea spray and blown sand on the wind (airmotes.js)
    this.air = new AirDepth();       // shots' shadows on the ground, heat shimmer (airdepth.js)
    this.fore = new ForegroundLeaves();   // soft leaves at the screen's edge in the forests (foreground.js)
    this._moodOf = (z) => worldMood(this.game, z);
    this.postcards = new RegionPostcards();   // the arrival postcards (postcard.js)
    this._foeWait = 0;   // ms a foe's blow on you still has to land (see _holdForStrike)
    this._hpShown = -1;  // your overhead bar's share, held while that blow is on its way
    this.weather = new Weather();    // rain, snow, mist, embers (weather.js)
    this._critEnv = { world: null, zone: '', night: 0, px: 0, py: 0, low: false };
    this._lastT = 0;
    this.groundTex = undefined;   // painted terrain only loads when the Canvas path needs it
    this.depth = new DepthView();    // the depth view: tilted ground, cast shadows, haze (depthview.js)
    this.island = new IslandGround((active) => game.bus?.emit?.('terrainBackendChanged', { active }));
    this.islandWater = new IslandWater();
    this.depthGuard = new DepthGuard();   // pauses it on a device that truly can't keep up, and tries again later
    this._pj = null;                 // this frame's projection while tilted (projection.js), else null
    game.bus?.on('mealready', ({ id, station }) => {
      this._meal = { img: itemIconImage(id), station, born: gameNow() };
    });
    game.bus?.on('skillpose', (worked) => {
      if (worked?.id !== 'serve' || !worked.target) return;
      this._nextServe = { img: itemIconImage(worked.prop), station: worked.target, at: gameNow() + SERVE_RELEASE_MS };
    });
    this._travelForecast = new TravelForecast();
    const preview = (kind, tile) => {
      if (tile) this._travelPreview = { ...tile, kind, world: game.world, modal: game.ui?.modal, firstUntil: gameNow() + 1200, until: gameNow() + WARM_TRAVEL_MS };
      else if (this._travelPreview?.kind === kind) this._travelPreview = null;
    };
    game.bus?.on('warm-route', (tile) => preview('route', tile));
    game.bus?.on('warm-mrt', (tile) => preview('mrt', tile));
    game.bus?.on('warm-ferry', (tile) => preview('ferry', tile));
    game.bus?.on('warm-portal', (tile) => preview('portal', tile));
    game.bus?.on('travel-arrived', () => {
      this._travelPreview = this._routeArt = null;
      this._travelForecast.reset();
    });
  }

  /** Start loading the painted ground; once every texture is in, re-bake the
   *  terrain so the painted ground replaces the drawn one. */
  _loadGroundTextures() {
    if (typeof Image === 'undefined' || !this.terrainCanvas) return null;
    const page = this.game?.world?.country && portPage(this.game.world);
    if (page) {
      if (!page.ready) page.image.addEventListener('load', () => {
        if (this.groundTex !== page) return;
        clearTerrain(this.terrainCanvas);
      }, { once: true });
      return page;
    }
    const tex = { variants: {}, region: {} }, ids = Object.keys(GROUND_TEX);
    const own = Object.entries(REGION_GROUND).flatMap(([z, r]) => Object.entries(r).map(([t, e]) => [`${z}|${t}`, e.tex]));
    let left = groundTextures().size;
    tex.ready = false;
    const images = new Map();
    const load = (name) => {
      if (images.has(name)) return images.get(name);
      const img = new Image();
      img.onload = img.onerror = () => {
        if (--left > 0) return;
        tex.ready = true;
        if (this.groundTex && this.groundTex !== tex) return;
        clearTerrain(this.terrainCanvas);
      };
      img.src = `assets/world/ground-${name}.webp${UPDATED_GROUND.has(name) ? '?v=2' : ''}`;
      images.set(name, img);
      return img;
    };
    for (const t of ids) tex[t] = load(GROUND_TEX[t]);
    for (const [t, v] of Object.entries(GROUND_VARIANTS)) tex.variants[t] = v.map(([n, w]) => [load(n), w]);
    for (const [k, n] of own) tex.region[k] = load(n);
    return tex;
  }

  /** Paint one tile's worth of a ground texture; false if it isn't ready. */
  _groundTile(g, t, x, y, sx, sy, span = TILE + 0.5) {
    const tex = this.groundTex;
    if (!tex?.ready) return false;
    const k = GROUND_TEX_PX / TILE;
    if (tex.image) {
      const cell = portCell(this.game.world, t, x, y);
      if (cell == null) return false;
      g.drawImage(tex.image, (cell % 4 * k + x % k) * TILE, (Math.floor(cell / 4) * k + y % k) * TILE,
        TILE, TILE, sx, sy, span, span);
      return true;
    }
    let img = tex[t];
    const vs = tex.variants[t];
    const zone = REGION_TERRAINS.has(t) ? this.game?.world?.zoneAt?.(x, y) : null;
    const own = zone && tex.region?.[`${zone.name}|${t}`];
    if (own && own.naturalWidth !== 0) img = own;
    else if (vs) {   // the block's variant: the same every bake (the variants share the plain one's outer ring of stones)
      let r = tileHash(Math.floor(x / k), Math.floor(y / k), 41);
      for (const [v, w] of vs) { if ((r -= w) < 0) { if (v.naturalWidth !== 0) img = v; break; } }
    }
    if (!img || img.naturalWidth === 0) return false;
    g.drawImage(img, (x % k) * TILE, (y % k) * TILE, TILE, TILE, sx, sy, span, span);
    return true;
  }

  // The shadow pass needs one extra tile. Gather both lists in a single
  // spatial query and reuse their membership until a tile boundary or world
  // revision changes. The objects themselves remain live (depletion, etc).
  _visibleScenery(world, x0, y0, x1, y1) {
    const box = this._sceneryBox ||= { bodies: [], casters: [] };
    const { bodies, casters } = box;
    const rev = world._objRev;
    if (rev != null && box.rev === rev && box.source === world.objects && box.length === world.objects.length &&
        box.x0 === x0 && box.y0 === y0 && box.x1 === x1 && box.y1 === y1) {
      // The previous frame could have appended tall monuments or shopfronts.
      bodies.length = box.bodyCount;
      casters.length = box.casterCount;
      return box;
    }
    if (world.objectsIn) (box.streets ??= new ObjectWindow()).objectsIn(world, x0 - 2, y0 - 1, x1 + 2, y1 + 2, casters);
    else {
      casters.length = 0;
      for (const o of world.objects) {
        if (o.x >= x0 - 2 && o.x <= x1 + 2 && o.y >= y0 - 1 && o.y <= y1 + 2) casters.push(o);
      }
    }
    bodies.length = 0;
    for (const o of casters) if (o.x >= x0 - 1 && o.x <= x1 + 1 && o.y <= y1 + 1) bodies.push(o);
    Object.assign(box, { x0, y0, x1, y1, rev, source: world.objects, length: world.objects.length,
      bodyCount: bodies.length, casterCount: casters.length, orderDirty: true });
    return box;
  }

  // Canvas chunks are keyed by tile coordinates. Two countries can share
  // those coordinates, even when their terrain and inhabitants differ.
  _rebindWorld(world) {
    if (this._renderWorld === world) return;
    if (this._renderWorld?.country !== world.country) {
      this.groundTex = undefined;
      this._groundPats = null;
    }
    this._renderWorld = world;
    clearTerrain(this.terrainCanvas);
    this._visChunks = this._warmCanvasView = null;
    this._travelPreview = this._routeArt = null;
    this._travelForecast.reset();
    this._meal = this._nextServe = null;
    this._foeWait = 0;
    this._hpShown = -1;
    this.tfx = new TerrainFx();
    this.react = new ObjectReactions();
    this.clearance = new InteractionClearance();
    this.critters = new Critters();
    this.amb = new AmbientLife();
    this.postcards = new RegionPostcards();
  }

  // Keep a quick switch back cheap. After twelve seconds of successful 3D
  // frames retire the sleeping 2.5D layers, then one old terrain canvas at
  // a time. The next 2.5D draw lazily prepares only the visible area.
  _restFlatView(now) {
    this._retireFlatAt ??= now + 12000;
    if (now < this._retireFlatAt) return;
    if (!this._flatResting) {
      this._flatResting = true;
      try { this.island.releaseForWorld(); }
      catch (error) { console.warn('Could not release the previous terrain buffer', error); }
      this.depth.releaseForWorld();
      this.islandWater = new IslandWater();
      this._warmShore = this._terrainPj = null;
      this._critEnv.world = null;
      // The scenery window and lamp index each hold a whole map. Other
      // shared systems (weather and ambient life) still drive the 3D view.
      this._sceneryBox = this._districtScenery = this._warmObjects = null;
      this._overheadActors = this._npcsInView = this._npcsForOverheads = this._lightBosses = null;
      this._clarity = this._travelHits = this._drawList = null;
      this._travelPreview = this._routeArt = null;
      this._travelForecast.reset();
      this.lights = new LightPass();
      this.lights.festival = this.fest;
      this.atmos = new Atmosphere();
      this._visChunks = this._warmCanvasView = this._pj = null;
      this._islandFrame = false;
      if (this._waterCache) {
        this._waterCache.cv.width = this._waterCache.cv.height = 0;
        this._waterCache = null;
      }
    }
    const cache = this.terrainCanvas;
    if (cache?.order?.length) retireChunk(cache, 0);
    this._retireFlatAt = cache?.order?.length ? now + 250 : Infinity;
  }

  // Visual time stops during a pause. The warm-up budget uses actual work time.
  render(timeMs, frameStart = performance.now(), sampleDepth = true) {
    const { game } = this;
    const W = game.world;
    this._rebindWorld(W);
    const gateMonument = !W.country && gateShrineObject(game);
    const tallMonuments = gateMonument ? [gateMonument] : game.townMonuments || [];
    if (!gateMonument) this._gateMonumentAlpha = 1;
    if (this._ctxMain && this.ctx === this.depth.g) this.ctx = this._ctxMain;   // a frame that failed mid-ground
    const main = this._ctxMain = this.ctx;
    let ctx = main;
    // Reserve more of a phone frame for input and the player's current
    // pose. Unfinished decoration already has a painted fallback.
    const automatic = game.graphicsProfile === 'automatic';
    const heat = game.photoMode ? 0 : game.heatLevel || 0;
    const constrained = !!game.desktopEco || game.autoRenderStep >= 1 || heat >= 2 || this.mobileLevel > 0;
    const lightFrame = constrained || automatic || game.performanceDepth || game.lowFx || game.graphicsProfile === 'balanced';
    // Reserve the end of a high-refresh frame for compositing and input.
    // Even the smallest budget still lets the first missing picture bake.
    const rasterTargetHz = game.worldFrameTarget || (game.desktopDisplay ? 120 : 60);
    const rasterPeriodMs = 1000 / Math.max(60, rasterTargetHz);
    const busyTicks = automatic && !game.photoMode && game.performanceStats?.hitches?.easing('monsters', frameStart);
    const spriteBudgetMs = busyTicks || this.mobileLevel >= 2 ? 1 : constrained ? 1.5 : lightFrame ? (game.fxTrim || game.lowFx ? 2 : 3) : 6;
    const available = automatic && sampleDepth && !game.photoMode && game.deviceProfile?.detected === 'phone'
      ? phoneBakeBudget(game, rasterPeriodMs, performance.now() - frameStart) : rasterPeriodMs * .36;
    bakeBudget.frame(Math.min(spriteBudgetMs, available));
    const cam = game.camera;
    const rawDt = this._lastT ? timeMs - this._lastT : 0;   // (unclamped: the depth guard tells hitches apart)
    const fdt = this._lastT ? Math.max(0, Math.min(100, rawDt)) : 16;
    this._lastT = timeMs;
    if (this.three && cam.screenW && cam.screenH) {
      try {
        const pose = game.player.alive ? heroAnimFrame(game, timeMs) : null;
        game.sharedIsland?.recordMotion?.(pose);
        this._holdForStrike(timeMs, game.hitStop > 0 ? fdt * .12 : fdt);
        this.three.detailDeadline = sampleDepth ? mobileDetailDeadline(game, frameStart) : 0;
        this.three.draw(main, timeMs, fdt, pose);
      } catch (error) {
        this.leave3D(error);
      }
      if (this.three) {
        trimSpriteArt(true, performance.now() - frameStart < rasterPeriodMs * .65);
        this._restFlatView(timeMs);
        return;
      }
    }
    this._retireFlatAt = null;
    this._flatResting = false;
    // The camera's zoom eases a little in fights (cinematics.js): draw at it.
    if (cam.screenW) ctx.setTransform(cam.dpr * cam.zoom, 0, 0, cam.dpr * cam.zoom, 0, 0);
    // Snap the camera origin to whole pixels. The camera still tracks the player
    // at sub-pixel precision, but drawing the baked terrain (and the sprites laid
    // over it) at fractional offsets makes everything shimmer/crawl as you walk.
    // Rounding the shared origin keeps the world rock-steady while the player
    // sprite — drawn at its own sub-pixel centre minus this origin — stays smooth.
    // Screen shake rides on the origin so the whole world (not the HUD) jolts.
    let shx = 0, shy = 0;
    if (game.shakeT > 0) {
      const k = game.shakeT / game.shakeDur;
      const amp = game.shakeMag * k * k;
      shx = Math.sin(timeMs * 0.11) * amp;
      shy = Math.cos(timeMs * 0.137) * amp;
    }
    // Snap to *device* pixels (not CSS pixels) so on 2x/3x screens the world
    // and the sub-pixel sprites move together without a 1px shimmer.
    const dpr = (ctx.getTransform ? ctx.getTransform().a : 1) || 1;
    let ox = Math.round((cam.originX + shx) * dpr) / dpr, oy = Math.round((cam.originY + shy) * dpr) / dpr;
    let vw = cam.viewW, vh = cam.viewH;
    // The depth view (depthview.js): the tilt eases toward the setting's (flat
    // in low graphics; still with Reduce motion). While tilted, the world is
    // drawn over the wider flat rectangle the tilted screen sees (ox, oy, vw,
    // vh from here on), and the screen's own size and origin are kept apart.
    const svw = vw, svh = vh, fox = ox, foy = oy;
    cam.tilt = easeTilt(cam.tilt || 0, depthTarget(game, cam, !!this.terrainCanvas && !!cam.screenW), fdt, !motionOK(game) || !!game.lowFx);
    let pj = cam.screenW ? cam.proj() : null;
    if (pj) {
      pj = Object.assign(this._pjFrame || (this._pjFrame = {}), pj);
      const dx = Math.floor(pj.fx0 * dpr) / dpr, dy = Math.floor(pj.fy0 * dpr) / dpr;
      ox += dx; oy += dy; vw = pj.fw; vh = pj.fh;
      pj.fcx = svw / 2 - dx; pj.fcy = svh / 2 - dy;   // the flat centre, as this frame draws it
      pj.D = dpr;
    }
    this._pj = pj;
    this._vw = vw; this._vh = vh;
    const night = 1 - game.daylightFactor(); // 0 (noon) .. 1 (midnight) — lights, fireflies
    // Shadows lean and stretch with the sun (shadows.js); low graphics keeps the plain ones.
    const dayPhase = game.dayPhase();
    const sun = sunShadow(dayPhase, this._sun || (this._sun = {}));
    sun.low = !!game.lowFx;
    // The decorative extras (reflections, critters, weather particles, the
    // second foam layer) also step down while frames run slow (governor.js).
    const trim = !!(game.lowFx || game.fxTrim || constrained);
    const calm = !motionOK(game);
    const stillWater = trim || calm;
    // Sample once so the hero and the reflection act on the same clock.
    const heroAnim = game.player.alive ? heroAnimFrame(game, timeMs) : null;
    game.sharedIsland?.recordMotion?.(heroAnim);
    if (heroAnim) {
      // An active Brace lifts the shield, then lets the off hand settle.
      // The same pose reaches the reflection so it moves with the actor.
      const raised = Number(game.braceTicks > 0);
      const previous = this._shieldGuard ?? 0;
      this._shieldGuard = raised + (previous - raised) * Math.exp(-fdt / (raised ? 58 : 105));
      heroAnim.shieldGuard = this._shieldGuard;
    } else {
      this._shieldGuard = 0;
    }
    const heroSprite = game.player.alive ? playerSpriteOptions(game, heroAnim, timeMs, calm) : null;
    if (heroSprite && game.jobClass === 'ninja') heroSprite.concealed = game.ninjaConcealed?.();
    const dive = this._divePose = divePose(game, heroAnim, timeMs, this._divePose);
    if (dive) heroSprite.diving = true;

    // WebGL draws the terrain at any camera angle. A tilted view projects
    // ground effects from a transparent layer; flat effects draw straight over
    // the terrain with no texture upload.
    let island = this.island.ready;
    const gathering = !!(island && game.player.alive && !game.photoMode && !game.player.isMoving &&
      !game.player.path?.length && GATHER_SKILL[game.player.action?.type]);
    if (island) this.island.textureBudget?.(timeMs, heat >= 2 || game.lowFx || game.batteryFrameRate);
    const groundRasterScale = pj && island ? this._groundRasterScale(timeMs) : 1;
    // A trim the player chose (Balanced, Battery saver) or a saver/backdrop
    // eco frame keeps the small trimmed layer; only a slow-frame trim gets the
    // screen-sized cap (depthview.js trimmedFxPixels).
    const leanTrim = game.graphicsProfile === 'balanced' || game.graphicsProfile === 'battery' || !!game.desktopEco;
    const ground = pj ? this.depth.begin(pj, dpr, island ? null : '#16241a', !!game.fxTrim, !!game.performanceDepth,
      island ? this.island.maxTextureSize : Infinity, timeMs < this._fullGroundUntil, leanTrim ? 0 : cam.screenW * cam.screenH) : null;
    if (ground) ctx = this.ctx = ground;
    else if (pj) { pj = this._pj = null; cam.tilt = 0; ox = fox; oy = foy; vw = svw; vh = svh; this._vw = vw; this._vh = vh; }   // no canvas for it: flat, taps too
    let terrainProjection = pj;
    let groundSprites = null;
    if (island && !ground) {
      terrainProjection = this._flatGroundProjection ||= {};
      if (terrainProjection.vw !== vw || terrainProjection.vh !== vh) makeProjection(0, vw, vh, terrainProjection);
      terrainProjection.D = dpr;
      groundSprites = this.island.prepareGroundSprites?.(W, terrainProjection, ox, oy);
      if (groundSprites) groundSprites.surfaceTime = stillWater ? 0 : timeMs;
      const { width, height } = this.canvas;
      island = this.island.warp(ctx, terrainProjection, dpr, width, height, W, ox, oy, null, dpr, 1, groundSprites, gathering);
      if (island) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.depth.strips = 0;
      }
    } else if (island) {
      groundSprites = this.island.prepareGroundSprites?.(W, terrainProjection, ox, oy);
      if (groundSprites) groundSprites.surfaceTime = stillWater ? 0 : timeMs;
    }
    this._terrainPj = island ? terrainProjection : null;
    this.depthGuard.frame(game, !!pj, sampleDepth ? rawDt : 0);
    cam.reliefSlopes = island;
    if (this._islandFrame !== island && this._waterCache) this._waterCache.t = -Infinity;
    this._islandFrame = island;
    if (!island && this.groundTex === undefined) this.groundTex = this._loadGroundTextures();
    if (!ground && !island) {
      ctx.fillStyle = '#16241a';
      ctx.fillRect(0, 0, vw, vh);
    }

    const x0 = Math.max(0, Math.floor(ox / TILE) - 1);
    const y0 = Math.max(0, Math.floor(oy / TILE) - 1);
    const x1 = Math.min(game.world.width - 1, Math.ceil((ox + vw) / TILE) + 1);
    const y1 = Math.min(game.world.height - 1, Math.ceil((oy + vh) / TILE) + 1);
    const waterDrop = island ? ISLAND_WATER_DROP : 0;

    if (island || this.terrainCanvas) {
      // Blit the cached static terrain chunks for the visible slice, then animate water.
      if (island) {
        this.tfx ||= new TerrainFx();
        this._visChunks = this.islandWater.visible(W, x0, y0, x1, y1);
        if (!groundSprites) {
          ctx.save();
          ctx.translate(x0 * TILE - ox, y0 * TILE - oy);
          paintHeritageTiles(ctx, W, x0, y0, x1 + 1, y1 + 1);
          paintDiveShoreTiles(ctx, W, x0, y0, x1 + 1, y1 + 1);
          ctx.restore();
        }
      } else this._drawTerrainChunks(ox, oy, vw, vh);
      if (!island || this._visChunks.length) {
        const wet = this._visChunks;
        if (this.tfx && wet) this.tfx.drawReflections(ctx, game, wet, ox, oy, vw, vh, timeMs, stillWater, heroAnim, heroSprite, waterDrop);
        // Brushstrokes, foam and water plants stay above the reflections.
        const foamDone = this._drawWaterOverlay(x0, y0, x1, y1, ox, oy, timeMs, stillWater, waterDrop, island && !!groundSprites);
        if (this.tfx && wet) this.tfx.drawWater(ctx, wet, ox, oy - waterDrop, vw, vh, timeMs, stillWater, !foamDone, trim);
      }
    } else {
      this._drawTerrain(x0, y0, x1, y1, ox, oy, stillWater ? 0 : timeMs);
    }
    this.weather.update(game, fdt);
    const wx = this.weather.state;
    this.amb.update(game, fdt, timeMs, ox, oy, vw, vh, night, wx, trim, calm);
    this.amb.drawWater(ctx, ox, oy - waterDrop, timeMs);
    drawDistrictFloors(ctx, W, ox, oy, vw, vh, this.groundTex?.[TERRAIN.WOOD], island ? groundSprites?.pavingTiles : null);
    drawMarinaSkylineReflection(ctx, W, ox, oy, vw, vh, waterDrop);
    // Rain rings, tidal flats and footprints sit on the terrain and water.
    // The raised deck covers them but still receives the shadows below.
    this.weather.drawGround(ctx, game, ox, oy, vw, vh, timeMs, fdt, trim, waterDrop);
    drawTidalFlats(ctx, W.tidalRoute, ox, oy, vw, vh);
    if (game.groundMarks) {
      game.groundMarks.wet = wx.wet; game.groundMarks.puddles = wx.wet > 0.03 && !trim && !wx.roofed && !this.weather.small();
      drawGroundMarks(ctx, game.groundMarks, ox, oy, vw, vh, game.playMs || 0, trim, calm);
    }
    drawBoardwalkSurface(ctx, W, x0, y0, x1, y1, ox, oy, waterDrop);
    const look = this.atmos.update(game, this._moodOf, fdt);
    const sky = (1 - wx.gloom * 0.84) * (1 - look.shade * 1.45) * (1 - look.cover);
    sun.sky = sky;
    const characterLight = trim ? null : actorLight(dayPhase, sky);
    const worldSun = !trim && this.depth.ok ? shadowVec(dayPhase, this._worldSun || (this._worldSun = {})) : null;
    const buildingLight = worldSun?.on ? buildingSun(worldSun, sky, this._buildingLight || (this._buildingLight = {})) : null;
    this.depth.shadows = 0;
    const { bodies: visObjs, casters } = this._visibleScenery(W, x0, y0, x1, y1);
    if (worldSun?.on) {
      // A tall object can still cast into the view when its base is off-screen.
      for (const o of tallMonuments) {
        if (o.x < x0 - 2 || o.x > x1 + 2 || o.y < y0 - 1 || o.y > y1 + 2) casters.push(o);
      }
      const lean = calm ? null : (o) => swayLean(o, timeMs, this.amb.wind) + this.react.skew(o, timeMs);
      this.depth.relief = W.relief;   // things on raised ground cast from where they stand (relief.js)
      this.depth.castShadows(ctx, casters, W.landmarks, ox, oy, vw, vh, dayPhase, timeMs, ground ? this.depth.G : dpr, sky, lean);
    }
    if (!W.country) {
      drawHomeAlbum(ctx, game, ox, oy, vw, vh);
      drawHomeTextile(ctx, game, ox, oy, vw, vh);
    }
    const service = !W.country && game.player.alive && heritageService(game.world, game.player);
    if (service && game.hover?.obj !== service) drawHeritageServiceCue(ctx, service, ox, oy);
    // Where each fire's warmth reaches (firewarmth.js), on the ground under everyone.
    drawWarmthAreas(ctx, W, ox, oy, vw, vh, timeMs, !!game.lowFx, calm);
    // Critters move on and objects near you react (bushes sway, tall things fade).
    this.react.update(game, fdt);
    {
      const env = this._critEnv, pc = game.player.renderCenter();
      env.world = game.world; env.zone = game.currentZoneName; env.night = night; env.px = pc.x; env.py = pc.y; env.low = trim; env.calm = calm;
      this.critters.update(fdt, env, ox, oy, vw, vh);
      const mo = this._moteOpts || (this._moteOpts = {});
      mo.low = !!game.lowFx; mo.trim = !!game.fxTrim; mo.calm = calm;
      this.motes.update(game, fdt, timeMs, ox, oy, vw, vh, night, wx, this.amb.wind, mo);
    }

    // Depth-sorted drawables.
    const queue = this._drawList ||= new FrameDrawList();
    const drawables = queue.begin();
    this._travelHitCount = 0;
    if (!W.country && !collectMarinaSkyline(drawables, () => ctx, W, ox, oy, vw, vh, waterDrop)) {
      collectCoastalBackdrop(drawables, () => ctx, W, ox, oy, vw, vh, waterDrop);
    }
    this.critters.collectStanding(main, W, ox, oy, drawables);
    if (this._rimSeen) this._rimSeen.clear(); else this._rimSeen = new Set();   // terrace lips redrawn this frame (_rimOcclude)
    const isLightSource = (o) => o.def.type === 'fire' || o.def.type === 'furnace' || o.def.type === 'range' ||
      (o.def.type === 'scenery' && o.objId === 'lamp');
    // The objects in view, kept for the node labels drawn later
    // this frame (the world holds thousands: its spatial index finds the few in view).
    const { bank, market } = heritageLocations(W);
    // Keep a monument's crown in view when its plaza and the base are off-screen.
    const [monumentWidth, monumentHeight] = MONUMENT_ART_BOX;
    const wide = Math.ceil(monumentWidth / (TILE * 2));
    const tall = Math.ceil(monumentHeight / TILE);
    for (const o of tallMonuments) {
      if (o.x < x0 - wide || o.x > x1 + wide || o.y < y0 - 1 || o.y > y1 + tall) continue;
      if (o.x < x0 - 1 || o.x > x1 + 1 || o.y > y1 + 1) visObjs.push(o);
    }
    // Shopfronts and MRT crests can extend into view from outside the window.
    for (const shop of game.foodCounters || []) {
      if (shop.x < x0 - 2 || shop.x > x1 + 2 || shop.y < y0 - 1 || shop.y > y1 + 2) continue;
      if (shop.x < x0 - 1 || shop.x > x1 + 1 || shop.y > y1 + 1) visObjs.push(shop);
    }
    for (const { x, y } of W.stations || []) {
      if (x < x0 - 2 || x > x1 + 2 || y < y0 - 1 || y > y1 + 3) continue;
      if (x >= x0 - 1 && x <= x1 + 1 && y <= y1 + 1) continue;
      const station = W.objectAt?.(x, y);
      if (station?.def.type === 'transport') visObjs.push(station);
    }
    this.amb.drawDistrictGround(ctx, visObjs, ox, oy);
    this.fest.drawGround(ctx, game, x0, y0, x1, y1, ox, oy, timeMs, trim || calm);   // kolam and oil lamps (festivalfx.js)
    drawClassField(ctx, game.classField, game.tickCount, W.relief, ox, oy, vw, vh);
    drawJobPositions(ctx, game, ox, oy);
    const cues = ground && island && groundRasterScale < 1 && (game.aim || game.hazards?.length)
      ? this._beginCombatCues(pj, ox, oy) : null;
    this._drawGroundDecals(ox, oy, timeMs, cues || ctx);
    this._drawHazards(ox, oy, timeMs, vw, vh, !trim, calm, cues || ctx);
    // Tilted, trees and landmarks stand a touch taller than flat (see the drawables loop).
    const riseTree = pj ? 0.05 * pj.tilt : 0, riseMark = pj ? 0.08 * pj.tilt : 0;
    const firstScenery = drawables.length;
    const scenery = this._districtScenery || (this._districtScenery = []);
    const drawProp = ({ item: prop, lift: lf }, sprites) => {
      const p = game.player;
      const facade = prop.art || prop.design;
      const near = prop.scene ? p.x === prop.x && p.y === prop.y : facade
        ? Math.abs(p.x - prop.x) <= prop.span + 1 && p.y >= prop.y - prop.above && p.y <= prop.y + 1
        : Math.max(Math.abs(p.x - prop.x), Math.abs(p.y - prop.y)) <= 1;
      const cx = (prop.x + .5) * TILE - ox, cy = (prop.y + .5) * TILE - oy - lf;
      const cover = prop.design
        ? this.clearance.alpha(ctx.getTransform?.(), cx, cy + prop.foot - 92 * prop.scale, 128 * prop.scale, 92 * prop.scale)
        : this.clearance.objectAlpha(ctx, prop, cx, cy, timeMs, prop.art ? 1 : prop.scale, prop.foot);
      drawDistrictScenery(ctx, prop, ox, oy + lf, Math.min(cover, near ? .48 : 1), sprites);
    };
    for (const prop of visibleDistrictScenery(W, x0 - 1, y0 - 1, x1 + 1, y1 + 1, scenery, game.npcs, game.quests)) {
      const lf = prop.offshore ? -waterDrop : tileLift(W.relief, prop.x, prop.y);
      const sortY = prop.y + (prop.mounted ? .4 : prop.art || prop.design ? (TILE / 2 + prop.foot - 12) / TILE : .18);
      queue.add(sortY, prop.mounted ? 1.1 : 1, lf, drawProp, prop, 0,
        !prop.scene && !!(prop.art || prop.design || prop.def?.type === 'scenery'));
    }
    if (!W.country) collectHomecomingArt(game, ctx, drawables, x0, y0, x1, y1, ox, oy);
    this.fest.collect(game, () => this.ctx, x0, y0, x1, y1, ox, oy, timeMs, trim || calm, drawables);   // festival strings and poles
    collectBoardwalkRails(drawables, () => this.ctx, W, x0, y0, x1, y1, ox, oy);
    // Shared painters read the current frame's light, camera, fades and
    // animation clocks even when the standing order hasn't changed.
    // Ease the breeze to zero toward the edge. Far foliage then costs a
    // single sprite rather than three separately transformed bands.
    const fullMotion = game.photoMode || (!lightFrame && !heat);
    const swayRange = fullMotion ? Infinity : heat ? 6 : constrained ? 8 : 11;
    const drawStanding = ({ item: o, lift: lf, sortY }, sprites) => {
      const type = o.def.type;
      // Harvest judder: a struck tree wobbles briefly as the resource pops.
      const jx = !calm && o.shakeT > 0 ? Math.sin(o.shakeT * 0.09) * 1.7 * (o.shakeT / 280) : 0;
      const cx = o.x * TILE + TILE / 2 - ox + jx, cy = o.y * TILE + TILE / 2 - oy - lf;
      const lit = night > 0.12 && isLightSource(o);
      const tree = type === 'tree' || o.objId === 'forest_tree';
      const decorative = !o.sign && (type === 'scenery' || (tree && !o.depleted));
      let fade = this.react.alpha(o);
      if (type === 'foodcounter' && Math.abs(game.player.x - o.x) <= 1 && game.player.y <= o.y && game.player.y >= o.y - 2) {
        fade = Math.min(fade, .42);
      }
      const atGateMonument = o === gateMonument;
      if (atGateMonument) {
        const next = gateShrineAlpha(game, o);
        fade = this._gateMonumentAlpha = calm ? next : next + ((this._gateMonumentAlpha ?? 1) - next) * Math.exp(-fdt / 60);
      }
      const upper = (tree && !o.depleted) || type === 'bank';
      const range = Math.max(Math.abs(game.player.x - o.x), Math.abs(game.player.y - o.y));
      const sway = Math.min(1, Math.max(0, (swayRange - range) / 3));
      const lean = trim || calm || !sway ? 0 : (this.react.skew(o, timeMs) + this.amb.lean(o, timeMs)) * sway;
      // A spot's fish stops leaping while a school swirls there (fishCalm keeps when).
      const still = type === 'fishing' && (calm || fishCalm(o, game.fishSchools?.at(o), timeMs));
      const route = !o.art?.startsWith('overseas/') && (o.sign || type === 'transport' || type === 'ferry') && wayfindingInfo(W, o);
      const row = sortY * TILE + 12 - oy - lf;
      if (type !== 'transport' && o.sign && route && this._drawWayfindingSign(o, route, cx, cy, row)) return;
      if (type === 'scenery' && route?.kind && !route.warning && drawTravelPost(ctx, route.kind, cx, cy + 13, 33)) return;
      if (lit) {
        sprites?.flush();
        // A warm light pool blooms outward after dark — fires, furnaces,
        // ranges and street lamps become the island's night-time glow.
        const flick = trim || calm ? 0.85 : 0.85 + Math.sin(timeMs * 0.01 + o.x * 3.1 + o.y) * 0.15;
        const r = (20 + night * 12) * flick;
        this.atmos.pool(ctx, cx, cy - 4, r, LIT_RGB, 0.32 * night);   // a baked sprite, not a gradient a frame
      }
      const cover = decorative ? this.clearance.objectAlpha(ctx, o, cx, cy, timeMs) : 1;
      const alpha = upper ? cover : Math.min(fade, cover);
      if (alpha < 1) {
        ctx.save();
        ctx.globalAlpha *= alpha;
      }
      const closeFishing = type === 'fishing' && W.zoneAt(o.x, o.y)?.name === 'Sentosa Beach'
        && (W.objectAt(o.x - 1, o.y)?.def.type === 'fishing' || W.objectAt(o.x + 1, o.y)?.def.type === 'fishing');
      drawObjectSprite(ctx, o, cx, cy, timeMs, !!game.lowFx || calm, still, upper ? Math.min(1, fade / alpha) : 1, buildingLight, lean, trim || !sway, closeFishing, sprites);
      if (o.siege?.active && !game.photoMode) {
        drawSiegeFocus(ctx, game, o, cx, cy, worldArtBox(o, timeMs, this._siegeBox ||= {}), timeMs, calm || trim);
      }
      if (atGateMonument) drawGateShrineHit(ctx, game, cx, cy, calm);
      if (alpha < 1) ctx.restore();
      if (keepsClear(o)) this.clearance.protectObject(ctx, o, cx, cy, timeMs);
      if (type === 'ferry') drawTicketAttendant(ctx, o, cx, cy, game.player, timeMs, calm);
      if (type === 'stall') drawStallShutter(ctx, o, cx, cy, game.gameHour());   // rolled up at dawn, half down at night (townlife.js)
      if (type === 'transport' && route) {
        const art = worldArtBox(o, timeMs, this._stationArtBox ||= {});
        const fit = !art && worldArtMax(o, timeMs);
        const roof = cy + (art?.foot ?? fit?.[2] ?? 13) - (art?.h ?? fit?.[1] ?? 30);
        this._drawWayfindingSign(o, route, cx + (art?.offsetX || 0), cy, row, roof, art?.roofMounts);
      } else if (type === 'ferry' && route && !this._drawWayfindingSign(o, route, cx + 31, cy + 11, row)) {
        drawTravelPost(ctx, route.kind, cx + 23, cy + 12, 25);
      }
      if (type === 'hawkstall') {
        if (this._nextServe?.at <= timeMs) { this._servedDish = this._nextServe; this._nextServe = null; }
        const tray = this._servedDish;
        if (tray?.station === o && !drawServedDish(ctx, tray.img, cx, cy, timeMs - tray.at, calm)) this._servedDish = null;
      }
      if (o.objId === 'home_trophy') drawRecordTrophies(ctx, game, cx, cy);
      if (o.objId === 'bank_booth' && o.x === bank.x && o.y === bank.y) drawHeritageBank(ctx, cx, cy);
      if (o.objId === 'stall_food' && o.x === market.x && o.y === market.y) drawMarketValance(ctx, cx, cy, timeMs, trim || calm);
    };
    for (const o of visObjs) {
      if (o.def.footprint) continue;   // landmarks: below, by their own list
      const type = o.def.type;
      const lf = tileLift(W.relief, o.x, o.y);   // on raised ground (relief.js) it's drawn lifted, its row too
      if (type === 'raincap') {
        const f = fieldForecast(game.playMs);
        const cx = o.x * TILE + TILE / 2 - ox, cy = o.y * TILE + TILE / 2 - oy - lf;
        const ready = f.damp && game.lastRaincapSlot !== f.slot;
        // The painted trail, bare or sprouted; fieldart.js draws it while that loads.
        queue.add(o.y + 0.4, 1, lf,
          () => drawWorldPicture(ctx, `obj-raincap_patch-${ready ? 1 : 0}`, cx, cy + 13) || drawRaincapPatch(ctx, cx, cy, ready));
        continue;
      }
      if (type === 'rock') {
        const rock = miningRockSpriteLayout(o), cx = o.x * TILE + TILE / 2 - ox, cy = o.y * TILE + TILE / 2 - oy - lf;
        const selected = !o.depleted && (game.hover?.obj === o || game.player.action?.obj === o);
        const reduced = calm || game.lowFx;
        const pulse = selected && !reduced ? 1 + Math.sin(timeMs * 0.006) * 0.065 : 1;
        drawMiningGround(ctx, cx, cy, rock, selected, pulse);
        // The generic drawable transform adds 12px to its sort row. A rock's
        // shape uses exactly the same ground contact as the shadow below it.
        queue.add(o.y + (TILE / 2 + rock.foot - 12) / TILE, 1, lf,
          (_, sprites) => drawMiningRockSprite(ctx, o, cx, cy, reduced, rock, sprites), null, 0, true);
        continue;
      }
      if (type === 'dive' || type === 'dig') {
        const cx = o.x * TILE + TILE / 2 - ox, cy = o.y * TILE + TILE / 2 - oy - lf;
        const selected = game.hover?.obj === o || game.player.action?.obj === o;
        if (type === 'dive') {
          drawDiveWorldBed(ctx, o, cx, cy);
          queue.add(o.y + (TILE / 2 + DIVE_WATER_Y - 12) / TILE, 1, lf,
            () => drawDiveMarker(ctx, o, cx, cy, timeMs, trim || calm, selected));
        } else {
          drawDigGround(ctx, cx, cy, selected);
          queue.add(o.y + (TILE / 2 + DIG_SITE_BOX[2] - 12) / TILE, 1, lf,
            () => drawObjectSprite(ctx, o, cx, cy, timeMs));
        }
        continue;
      }
      const tree = type === 'tree' || o.objId === 'forest_tree';
      if (W.relief) this._rimOcclude(drawables, o.x, o.y, ox, oy);
      const sortY = o.y + (o.def.overhead ? 0.9 : 0.4);
      const plain = !o.sign && !o.waterRoots && o !== gateMonument && o.objId !== 'home_trophy' &&
        (type === 'scenery' || type === 'foodcounter' || !!foliageKind(o));
      queue.add(sortY, 1, lf, drawStanding, o, tree ? riseTree : 0, plain);
    }
    // Landmarks stand on their front-left tile, but their picture spreads across
    // the footprint and well above it, so they are found by the world's short
    // list of them (a few dozen) rather than by the tiles in view.
    for (const o of W.landmarks || []) {
      const [fw] = o.def.footprint;
      const left = o.x * TILE - TILE, right = (o.x + fw + 1) * TILE, base = (o.y + 1) * TILE;
      if (right < ox || left > ox + vw || base < oy || base - fw * TILE * 1.6 - 2 * TILE > oy + vh) continue;
      const cx = o.x * TILE + fw * TILE / 2 - ox, cy = o.y * TILE + TILE / 2 - oy, fade = this.react.alpha(o);
      queue.add(o.y + 0.4, 1, 0, () => {
        const cover = this.clearance.objectAlpha(ctx, o, cx, cy, timeMs);
        if (cover < 1) { ctx.save(); ctx.globalAlpha *= cover; }
        const alpha = Math.min(1, fade / cover);
        drawObjectSprite(ctx, o, cx, cy, timeMs, !!game.lowFx || calm, false, alpha, buildingLight);
        if (cover < 1) ctx.restore();
        if (o.siege?.active && !game.photoMode) {
          // Use this landmark's own tilt and scale for the targeting marks.
          const box = worldArtBox(o, timeMs, this._siegeBox ||= {});
          drawSiegeFocus(ctx, game, o, cx, cy, box, timeMs, calm || trim);
        }
      }, o, riseMark);
    }
    const endScenery = drawables.length;
    const meal = this._meal;
    if (meal) {
      const k = (timeMs - meal.born) / 1120, { x, y } = meal.station;
      if (k >= 1) this._meal = null;
      else if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
        drawables.push({ sortY: y + .68, z: 3, draw: () => {
          this._drawMeal(meal, (x + .5) * TILE - ox, (y + .5) * TILE - oy, k, calm || trim);
        } });
      }
    }
    const fishSchoolTick = (game.tickCount || 0) + Math.max(0, Math.min(1, game.tickAcc / TICK_MS || 0));
    const drawSchool = (o, sc) => {
      if (o.x < x0 - 1 || o.x > x1 + 1 || o.y < y0 - 1 || o.y > y1 + 1) return;
      drawables.push({ sortY: o.y + 0.41, z: 1, draw: () => drawFishSchool(ctx, o.x * TILE + TILE / 2 - ox, o.y * TILE + TILE / 2 - oy, timeMs, sc, fishSchoolTick, !!game.lowFx || calm) });
    };
    for (const sc of game.fishSchools?.list || []) drawSchool(sc.obj, sc);
    const shoal = game.worldEvents?.active?.objs?.[0];
    if (shoal?.eventSchool) drawSchool(shoal, shoal.eventSchool);
    { const gr = game.play?.grave;   // your gravestone, where you last fell (playbalance.js)
      const lf = gr ? tileLift(W.relief, gr.x, gr.y) : 0;
      if (gr && gr.x >= x0 && gr.x <= x1 && gr.y >= y0 && gr.y <= y1) drawables.push({ sortY: gr.y + 0.3, z: 1, lift: lf, draw: () => drawGrave(ctx, gr.x * TILE + TILE / 2 - ox, gr.y * TILE + TILE * 0.8 - oy - lf, timeMs) }); }
    const drawDrop = ({ item: g, lift: lf }) => {
      // (Worked out at draw time, after the hero's clip has noted this frame's blow.)
      if (g.born != null && !g._fx) {
        // First sight: a drop from a blow still being swung waits for the strike; coins sparkle as they land.
        g._fx = true;
        const clk = strikeClock(game);
        if (clk && Math.abs(g.born - clk.blowAt) < 80 && clk.hitTimes[0] > g.born) g.born = clk.hitTimes[0];
        dropFx(game, g, g.x * TILE + TILE / 2 + (g.ox || 0), g.y * TILE + TILE * 0.62 + (g.oy || 0), g.born - timeMs);
      }
      // Fresh drops bounce out of the body in an arc and settle (combatfx.js dropArc).
      const ms = g.born != null ? timeMs - g.born : 1e9;
      if (ms < 0) return;   // still waiting for the blow that dropped it to land
      const arc = dropArc(ms, this._arc || (this._arc = {}));
      const cx = g.x * TILE + TILE / 2 - ox + (g.ox || 0) * arc.k, cy = g.y * TILE + TILE * 0.62 - oy - lf + (g.oy || 0) * arc.k - arc.h;
      // Uncommon and up glow in their rarity's colour; rare and up stand in a
      // beam of light once they've landed, legendary ones sparkle (juice.js).
      drawLootGlow(ctx, g.rarity, cx, cy, ms, timeMs, !!(game.lowFx || game.fxTrim), !motionOK(game));
      if (g.id === 'coins') drawCoinGlint(ctx, cx, cy, timeMs, g.x + g.y);   // coins catch the light now and then
      if (arc.land > 0) {   // a little squash as it touches down
        ctx.save(); ctx.translate(cx, cy + 6); ctx.scale(1 + arc.land * 0.22, 1 - arc.land * 0.22); ctx.translate(-cx, -(cy + 6));
        drawGroundItem(ctx, g.id, cx, cy);
        ctx.restore();
      } else drawGroundItem(ctx, g.id, cx, cy);
    };
    for (const g of game.world.groundItems) {
      if (g.x < x0 || g.x > x1 || g.y < y0 || g.y > y1) continue;
      const lf = tileLift(W.relief, g.x, g.y);
      queue.add(g.y - 0.3, 0, lf, drawDrop, g);
    }
    // Use the full flat camera rectangle, including the wider corners of a
    // tilted view. Final body and label culling still follows the live step.
    const npcs = game.viewportNpcs
      ? game.viewportNpcs(ox / TILE - NPC_VIEW_PAD, oy / TILE - NPC_VIEW_PAD,
        (ox + vw) / TILE + NPC_VIEW_PAD, (oy + vh) / TILE + NPC_VIEW_PAD)
      : game.nearbyNpcs ? game.nearbyNpcs() : game.npcs;
    const near = this._npcsInView ||= [], overhead = this._npcsForOverheads ||= [];
    const lightBosses = this._lightBosses ||= [];
    const focus = game.player.target?.mechHealer || game.player.target;
    const town = CLEARANCE_TOWNS.has(game.currentZoneName);
    near.length = 0;
    overhead.length = 0;
    lightBosses.length = 0;
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      // A building's fighting target shares the landmark's art and HP
      // bar. Projectiles and hitsplats still follow its render centre.
      if (n.siegeBuilding) continue;
      if (!n.alive && !(n.deathT > 0)) continue;
      // Even a boss whose body is off screen can cast light into the view.
      if (n.alive && n.def?.boss) lightBosses.push(n);
      const x = n.x * TILE + TILE / 2 - ox, y = n.y * TILE + TILE / 2 - oy;
      const tx = n.tx * TILE + TILE / 2 - ox, ty = n.ty * TILE + TILE / 2 - oy;
      // Labels have their own margins. Keep them independent of body size.
      if (n.alive && overheadInView(x, y, n.moving ? tx : x, n.moving ? ty : y, vw, vh, n)) overhead.push(n);
      const m = Math.max(40, 48 * worldCreatureScale(n.def)) + TILE;
      if (Math.max(x, tx) < -m || Math.min(x, tx) > vw + m || Math.max(y, ty) < -m || Math.min(y, ty) > vh + m) continue;
      near.push(n);
    }
    const crowd = near.length >= (constrained ? 10 : lightFrame ? 16 : 32);
    const battle = this._combatBusy = combatPressure(game, crowd);
    this._clarity ||= new CombatClarity();
    const trimBystanders = (constrained || heat > 0 || battle) && !game.photoMode;
    // A splash can make the whole street flinch together. Keep the hit
    // reaction, but avoid giving every distant victim a new cast shadow.
    const packed = battle && (crowd || constrained || game.townRaid?.pillage) && game.graphicsProfile !== 'ultra';
    const busyPhone = this.mobileLevel >= 2;
    const idleRadius2 = heat || busyPhone ? 16 : constrained ? 25 : 49;
    const stillRadius2 = heat || busyPhone ? 49 : constrained ? 81 : 169;
    const heroTile = game.player;
    // Store only numbers and flags on the pooled draw rows. Their item
    // holds the actor until paint, then FrameDrawList releases it. Capture
    // the changing canvas context once for the whole crowd, including in
    // tilted views where the ground and actor canvases differ.
    const center = this._actorCenter ||= {}, offset = this._actorOffset ||= {};
    const actorOptions = {}, fallenOptions = {}, tint = {};
    const drawFallen = ({ item: n, pose }) => {
      const { cx, bodyY, sc, pivot } = pose;
      ctx.save();
      ctx.globalAlpha = pose.alpha;
      ctx.translate(cx + pose.slide, pivot);
      ctx.rotate(pose.angle);
      ctx.scale(pose.sx, pose.sy);
      ctx.translate(-cx, -pivot);
      // Keep the same sticker or parts rig through the fall.
      const o = fallenOptions;
      setCreatureStyle(o, n, sc, game);
      o.time = timeMs; o.moving = false; o.turn = undefined; o.hurt = n.hurt;
      o.low = game.lowFx; o.trim = game.fxTrim; o.calm = calm; o.light = characterLight;
      drawCreature(ctx, n.artId || n.npcId, cx, bodyY, o);
      ctx.restore();
      ctx.globalAlpha = 1;
    };
    const drawActor = ({ item: n, pose, lift }, sprites) => {
      const { cx, cy, bodyY, sc, sx, sy, offX, offY, windAge, turn, poseTime, greeting, bystander, stillPose, trimActor } = pose;
      const sp = pose.spawning ? n._spawnPose : null;
      if (firstDayContract(game, n)) {
        drawMarker(ctx, 'hover-friend', cx, cy + creatureFoot(n.def, sc), 22 * sc);
      }
      // A player approaching from behind can stand entirely inside the
      // silhouette. Let them and the floor warnings show through the body.
      let alpha = 1;
      if (n.def.boss && heroSprite) {
        const hero = dive || heroTile.renderCenter();
        const behind = pose.worldY + lift > hero.y + (hero.lift || 0);
        if (behind && hero.y > pose.worldY - 34 * sc && Math.abs(hero.x - pose.worldX) < 18 * sc + 10) alpha = .45;
        else if (game.hazards?.length) alpha = .8;
      }
      if (sp || alpha < 1) {
        ctx.save(); ctx.globalAlpha *= alpha * (sp?.a ?? 1);
        if (sp) { ctx.translate(sx, sy); ctx.scale(sp.sx, sp.sy); ctx.translate(-sx, -sy); }
      }
      if (n.reflectTicks > 0) {
        // Boss buff: a spiky gold ring while reflecting.
        ctx.save();
        const R = 22 * sc, by = bodyY + 2 - 6 * sc;
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#F5B82E'; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2 + timeMs * 0.002, rr2 = R + 4 + (i % 2 ? 5 : 0); ctx.lineTo(cx + Math.cos(a) * rr2, by + Math.sin(a) * rr2); }
        ctx.stroke();
        ctx.restore();
      }
      if (n.champion) {
        // Champion: a spinning gold ring on the ground.
        ctx.save();
        ctx.strokeStyle = '#F5B82E'; ctx.lineWidth = 2.5;
        ctx.setLineDash(CHAMPION_DASH); ctx.lineDashOffset = -timeMs * 0.02;
        ctx.globalAlpha = 0.85 + Math.sin(timeMs * 0.008) * 0.15;
        ctx.beginPath(); ctx.ellipse(cx, cy + 12 * sc, 13 * sc, 5.5 * sc, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      const hurt = this._heldHurt(n, timeMs);
      const castK = n.castT > 0 ? 1 - n.castT / 700 : 0;
      if (!trim && n.npcId === 'lion_of_light' && (windAge >= 0 || castK > 0)) {
        const glow = lionTell(windAge, castK).glow;
        if (glow > 0) this.atmos.pool(ctx, cx + offX, bodyY + 2 + offY - 14 * sc, 21 * sc, LION_GLOW, glow * .42);
      }
      // Struck: squash, stretch and wobble about its feet as the blow lands (juice.js).
      const sq = applySquash(ctx, n, hurt, sx, sy);
      // An Arena ghost (game/arena.js) is drawn as its owner's class hero.
      const hl = n.heroLook;
      if (hl && n.arenaGhost?.mounted) {
        const anim = ghostSkillFrame(n, game.playMs, calm, game.lowFx);
        drawRide(ctx, hl.jobClass, cx + offX, cy + 13 + offY, rideHeight(hl.jobClass),
          n.faceX, timeMs, !calm && n.animMove > 0, anim, rideAim(anim, n, game.player));
      } else if (hl && !n._heroLookFailed) {
        try {
          const anim = ghostSkillFrame(n, game.playMs, calm, game.lowFx);
          drawPlayer(ctx, cx + offX, cy - 2 + offY, {
            anim, ...anim?.launch, calm, light: characterLight, low: game.lowFx, finish: { time: timeMs, still: trim || calm },
            time: timeMs, facing: n.facing, fx: n.faceX, entity: n, hurt, moving: n.isMoving,
            swingK: anim ? anim.kind === 'combat' ? anim.u : -1 : n.swingProgress ? n.swingProgress() : -1,
            ...hl.weapon, weaponType: hl.style, jobClass: hl.jobClass,
            gait: { phase: n.walkPhase, move: n.animMove, run: false, turn },
          });
          if (anim?.launch) releaseGhostShots(n, game, pose, ctx, ox, oy);
        } catch { n._heroLookFailed = true; }   // ...or as a duellist from then on
      } else {
        // Drawing consumes these synchronously. Always overwrite the pose,
        // including the facing and turn that idle townsfolk can change.
        const o = actorOptions;
        setCreatureStyle(o, n, sc, game);
        o.time = poseTime; o.turn = turn; o.entity = n;
        o.moving = n.isMoving; o.walk = n.walkPhase; o.move = n.animMove; o.greet = greeting;
        o.attackK = n.swingProgress ? n.swingProgress() : -1;
        o.hurt = hurt; o.windup = n.windup > 0; o.windAge = windAge; o.castK = castK; o.castCol = n.castCol;
        o.status = elementTint(game, n, timeMs, tint);
        o.low = game.lowFx || bystander || stillPose; o.trim = trimActor;
        o.calm = calm || stillPose; o.light = bystander ? null : characterLight; o.sprites = sprites;
        drawCreature(ctx, n.artId || n.npcId, cx + offX, bodyY + offY, o);
      }
      if (sq) ctx.restore();
      if (sp || alpha < 1) ctx.restore();
      if (town && !n.attackable && !n.ally && !n.temporary && n.def.role && n.def.role !== 'mark') {
        this.clearance.protect(ctx.getTransform?.(), cx + offX, cy + offY - 2 - 25 * sc, 34 * sc, 40 * sc);
      }
      if (night > 0.5 && !n.def.attackable) drawNightLamp(ctx, n, cx + offX, cy + offY, night, timeMs, calm);   // keeping their post after dark
      if (n.mechHealer?.alive) drawHealingBeam(ctx, n, cx + offX, cy + offY, ox, oy, timeMs, pj, !trim, calm);
    };
    for (const n of near) {
      if (!n.alive && !(n.deathT > 0)) continue;
      const c = n.renderCenter(center);
      const cx = c.x - ox, cy = c.y - oy;
      const sc = worldCreatureScale(n.def);
      const bodyY = cy - 2 - creatureRise(n.def, sc), footY = cy + creatureFoot(n.def, sc);
      if (!n.alive) {
        // Death animation: keel over about the feet while fading out.
        const margin = n.def.boss ? 48 * sc : 40;
        if (cx < -margin || cy < -margin || cx > vw + margin || cy > vh + margin) continue;
        if (pj && rowBoxOff(pj, cy - 0.01 * TILE + 12, cx - 56 * sc, cy - 64 * sc, cx + 56 * sc, cy + 40 * sc)) continue;   // tilted, off the screen's side (see below)
        const k = 1 - n.deathT / 420; // 0 -> 1 over the fall
        // It falls away from the killing blow (the way it was knocked), or
        // else backwards: toppling forward dropped it onto the hero's feet.
        const face = (n.faceX ?? ((n.facing && n.facing.dx < 0) ? -1 : 1)) < 0 ? -1 : 1;
        const dir = n.knockDX > 0.2 ? 1 : n.knockDX < -0.2 ? -1 : -face;
        // Topple like a falling body: a jolt as the blow lands, tipping faster
        // and faster while it skids back, a thump on the ground, then fade (creatureanim.js).
        const d = deathPose(k, this._deathPose || (this._deathPose = {}));
        const row = queue.add((c.y + (c.lift || 0)) / TILE - 0.01, 1, c.lift || 0, drawFallen, n);
        const pose = row.pose ||= {};
        pose.cx = cx; pose.bodyY = bodyY; pose.sc = sc; pose.pivot = n.def.boss ? footY : cy + 11 * sc;
        pose.angle = dir * d.rot * Math.PI * 0.5; pose.slide = calm ? 0 : dir * d.slide * 6 * sc;
        pose.sx = d.sx; pose.sy = d.sy; pose.alpha = d.a;
        continue;
      }
      // Skip anything off-screen (with room for big bosses): the world holds
      // over a thousand monsters, and only a few dozen are ever in view.
      const pad = 48 * sc;
      if (cx < -pad || cy < -pad || cx > vw + pad || cy > vh + pad) continue;
      // Tilted, the flat area drawn is as wide as the furthest row, so near
      // you its corners fall off the screen's sides: a third of a crowd in
      // view can stand there. Skip one whose whole box (with room for its
      // rings and lunges) lands off screen at its row, as it would be drawn.
      if (pj && rowBoxOff(pj, cy + 12, cx - pad - 8, cy - pad - 16, cx + pad + 8, cy + pad)) continue;
      // Distant bystanders can use the single painted sprite. Keep nearby
      // attack poses, bosses, telegraphs and the selected target animated.
      const dxTiles = n.x - heroTile.x, dyTiles = n.y - heroTile.y;
      const distance2 = dxTiles * dxTiles + dyTiles * dyTiles;
      const greeting = n.heroLook && !n._heroLookFailed ? -1 : waveK(n, timeMs);
      const actorFocus = n === focus || n === game.player.target || n === game.worldSelection?.ref || n === game.hover?.npc ||
        n === game.aim?.foe || n.def.boss || n.target === heroTile || n.ally || n.windup > 0 || n.telegraph > 0 ||
        n.castT > 0 || n.swing > 0 || greeting >= 0 || distance2 <= 9 || n.raidResident && n.callUntil > game.tickCount ||
        (n.hurt > 0 && (!packed || distance2 <= 25));
      const idleAtRange = !fullMotion && !actorFocus && !(n.hurt > 0) && distance2 > idleRadius2 && !n.isMoving &&
        !(n.turnT > 0 || n.animMove > .01 || n.spawnT > 0 || n.target || n.champion || n.mechHealer);
      const stillPose = idleAtRange && distance2 > stillRadius2;
      // Stagger the remaining idle samples by spawn so the crowd never
      // changes pose all at once. Position and hit tests stay frame accurate.
      const stride = heat ? 100 : 66, stagger = ((n.spawnX || 0) * 7 + (n.spawnY || 0) * 3) % stride;
      const poseTime = idleAtRange ? timeMs - (timeMs + stagger) % stride : timeMs;
      // Drop idle glances and secondary shading first. Walking, turns, waves
      // and every combat tell still use their uninterrupted animation clock.
      const bystander = trimBystanders && !actorFocus && distance2 > 16 && !n.attackable &&
        !n.ally && !n.temporary && !n.heroLook && !(n.spawnT > 0) && !n.mechHealer;
      const simplify = !actorFocus && (bystander || crowd || idleAtRange || (battle && distance2 > 9) || (lightFrame && distance2 > 36));
      const trimActor = simplify || (game.fxTrim && !(actorFocus && lightFrame && !game.performanceDepth));
      const off = n.renderOffset ? n.renderOffset(offset) : ZERO_OFFSET;
      // A fresh respawn pops up out of the ground in a puff of dust, overshooting
      // a little and settling, as it fades in (creatureanim.js).
      const spawn = n.spawnT > 0 ? n.spawnT / 350 : 0;
      // (Once per respawn: a spawn lasts 350ms, so one seen well after the last puff is a new one.)
      if (spawn > 0 && !(timeMs - n._puffT < 400)) { n._puffT = timeMs; spawnFx(game, n); }
      const sp = spawn > 0 ? spawnPose(1 - spawn, n._spawnPose || (n._spawnPose = {})) : null;
      const windAge = windupAge(n, timeMs);
      const turn = (n.turnT || 0) / TURN_MS;
      const land = spawn > 0 && spawn < 0.3 ? Math.sin(spawn / 0.3 * Math.PI) : 0;
      const move = n.animMove ?? (n.isMoving ? 1 : 0);
      const squash = Math.max(footfall(n.walkPhase, move > 0) * move * 0.6, land);
      // Put all character shadows on the terrain so foreground shadows never
      // darken the bodies behind them. Follow footfalls, lunges and knockback.
      const sx = cx + off.x, sy = footY + off.y;
      const face = (n.faceX || n.facing?.dx || 1) < 0 ? -1 : 1;
      const posing = worldSun?.on && !calm && n.def.boss && n === focus
        ? bossShadowPose(n.swingProgress?.(), windAge, n.castT > 0 ? 1 - n.castT / 700 : 0, this._bossShadowPose ||= {}) : null;
      const contactOnly = packed && distance2 > 36 && !n.def.boss && n !== focus && n !== game.player.target &&
        n !== game.aim?.foe && n !== game.worldSelection?.ref && n !== game.hover?.npc;
      const cast = !contactOnly && !simplify && worldSun?.on && this.depth.castCreatureShadow(ctx, n.artId || n.npcId, n.def, sx, sy, sc,
        calm ? face : turnFacing(face, turn), worldSun, sky * (sp?.a ?? 1), posing);
      drawCreatureContact(ctx, sx, sy, sc, n.def, sun, squash, sp, trim || cast || bystander || contactOnly);
      if (n.def.boss) drawBossGlow(ctx, n, sx, sy, sc, timeMs, calm || trim);   // cast glow, heal pulse (hazardart.js)
      // (Sorted by where it stands: c.y is lifted on raised ground, c.lift says by how much.)
      if (W.relief) this._rimOcclude(drawables, Math.round((c.x - TILE / 2) / TILE), Math.round((c.y + (c.lift || 0) - TILE / 2) / TILE), ox, oy);
      const plainPose = !n.heroLook && !n.champion && !(n.reflectTicks > 0) && !n.def.fieldTint &&
        !n.mechHealer?.alive && !(night > .5 && !n.def.attackable) && !(n.castT > 0) && !(windAge >= 0);
      const row = queue.add((c.y + (c.lift || 0)) / TILE, 2, c.lift || 0, drawActor, n, 0, plainPose);
      const pose = row.pose ||= {};
      pose.cx = cx; pose.cy = cy; pose.bodyY = bodyY; pose.worldX = c.x; pose.worldY = c.y;
      pose.sc = sc; pose.sx = sx; pose.sy = sy; pose.offX = off.x; pose.offY = off.y;
      pose.spawning = !!sp; pose.windAge = windAge; pose.turn = turn; pose.poseTime = poseTime;
      pose.greeting = greeting; pose.bystander = bystander; pose.stillPose = stillPose; pose.trimActor = trimActor;
    }
    // Visitors share the scene's depth pass but never enter the NPC index.
    // Paint before the hero at equal depth so standing together stays clear.
    const visitors = game.sharedIsland?.visible();
    if (visitors?.length || this._islandPlayers?.rows.length) {
      const players = this._islandPlayers ||= new IslandPlayers();
      const hero = heroSprite && (dive || heroTile.renderCenter());
      const rows = players.prepare(visitors || [], { time: timeMs, ox, oy, vw, vh, pj, zoom: cam.zoom || 1,
        hero, ride: heroTile.vehicleRide?.cls, hazards: game.hazards?.length, calm, trim, light: characterLight });
      const paint = row => drawIslandPlayer(ctx, row.item);
      for (const s of rows) {
        drawIslandShadow(ctx, s, trim ? null : sun);
        if (W.relief) this._rimOcclude(drawables, Math.round(s.x), Math.round(s.y), ox, oy);
        queue.add(s.y + .5, 2, s.lift, paint, s);
      }
    }
    if (this._rodTip) this._rodTip.x = undefined;
    if (this._professionHand) this._professionHand.serial = undefined;
    if (this._shadowHands) this._shadowHands.main.serial = this._shadowHands.off.serial = undefined;
    if (this._shotHands) {
      const { main, off, shots } = this._shotHands;
      main.serial = off.serial = main.want = off.want = 0;
      shots.length = 0;
    }
    if (dive) {
      // Keep the whole dive in the reef's depth order, without the standing
      // hero's equipment effects, land shadow or reflection on the shore.
      drawables.push({ sortY: (dive.y + dive.lift) / TILE, z: 2, lift: dive.lift, draw: () => {
        drawDiver(ctx, dive.x - ox, dive.y - oy, dive, timeMs, trim, () => {
          drawPlayer(ctx, 0, -2, { ...heroSprite, light: characterLight, low: game.lowFx });
        });
      } });
    } else if (heroSprite) {
      const player = game.player, c = player.renderCenter();
      const cx = c.x - ox, cy = c.y - oy;
      const off = player.renderOffset ? player.renderOffset() : { x: 0, y: 0 };
      const concealed = heroSprite.concealed;
      const ride = player.vehicleRide;
      const cab = hasCab(ride?.cls);
      const shadowClone = game.jobClass === 'ninja' && game.shadowCloneActive?.();
      const al = !concealed && game.alignmentStyle ? game.alignmentStyle() : null;
      const anim = heroAnim;
      const { fx: faceX, gait: { turn }, weaponType: style, mascotView } = heroSprite;
      const plant = anim?.ch?.plant || 0;
      const face = calm || anim?.calm ? faceX : turnFacing(faceX, turn, plant);
      const width = mascotView && mascotView.width < 1 ? Math.min(1, mascotView.width / turnWidth(turn, plant)) : 1;
      const lift = Math.max(0, -(anim?.ch.by ?? 0)) * (1 - plant);
      const reverse = mascotView?.rear && !anim?.ch?.spin;
      const footCentre = (reverse ? -1 : 1) * (anim?.ch?.step || 0) * .5 * (1 - (player.animMove || 0));
      const sx = cx + off.x + face * ((anim?.ch.bx ?? 0) * (1 - plant) + footCentre), sy = cy + 13 + off.y;
      if (ride) {
        drawSunShadow(ctx, cx, sy, cab ? 42 : 18, cab ? 7 : 4, null, 0, 0);
      } else if (!concealed) {
        const posing = worldSun?.on && !calm ? heroShadowPose(anim?.ch, this._heroShadowPose ||= {}) : null;
        if (posing && plant && reverse) posing.lean *= -1;
        const cast = worldSun?.on && this.depth.castHeroShadow(ctx, heroSprite, sx, sy, face * width, worldSun, sky, lift, posing);
        const squash = footfall(player.walkPhase, player.animMove > 0) * player.animMove * (player.running ? 0.8 : 0.5);
        drawSunShadow(ctx, sx, sy, 10, 4.5, trim || cast ? null : sun, squash, lift);
      }
      // Fishing gear out on the water (line, bobber, net, pot, harpoon, the
      // fish flipping in) goes over the hero and over the spot, whichever is nearer.
      if (anim?.fish) {
        const sy = Math.max((c.y + (c.lift || 0)) / TILE, (anim.fish.oy ?? 0) + 0.4) + 0.001;
        drawables.push({ sortY: sy, z: 3, lift: c.lift || 0, draw: () => drawFishingGear(ctx, anim, cx + off.x, cy + off.y, cx, cy) });
      }
      if (W.relief) this._rimOcclude(drawables, Math.round((c.x - TILE / 2) / TILE), Math.round((c.y + (c.lift || 0) - TILE / 2) / TILE), ox, oy);
      drawables.push({ sortY: (c.y + (c.lift || 0)) / TILE, z: 2, lift: c.lift || 0,
        batchable: !ride && !!characterLight && !concealed && !shadowClone && !al?.aura && !heat && !constrained && heroSprite.swingK < 0,
        draw: (_, sprites) => {
        if (ride) {
          drawRide(ctx, ride.cls, cx + off.x, sy, rideHeight(ride.cls), anim?.look?.faceX ?? faceX, timeMs,
            !calm && player.animMove > 0, anim, rideAim(anim, player, anim?.rideTarget), heroSprite?.weaponForms?.[game.weaponType()]);
          return;
        }
        if (concealed) drawConcealedFeet(ctx, sx, sy);
        if (al?.aura) this._auraBack(cx + off.x, cy + off.y, al, timeMs);
        const sk = heroSprite.swingK;
        const weapon = game.weaponType();
        const professionCast = weapon === 'thread_spool' || weapon === 'workbook' || weapon === 'first_aid_kit' || weapon === 'flower_basket' || weapon === 'calculator' || weapon === 'laser_pointer';
        const professionHand = professionCast || weapon === 'rescue_hose' || weapon === 'rescue_net' || weapon === 'selfie_stick' || weapon === 'laptop'
          || weapon === 'flash_camera' || weapon === 'signal_paddle' || weapon === 'parking_coupon_book';
        if (sk >= 0 && style === 'magic' && !professionCast) this._castRing(cx + off.x, cy + 12 + off.y, sk, !trim, calm);
        const castLine = style === 'ranged' && weapon === 'casting_rod'
          && game.effects.some((e) => e.kind === 'rod_hook' && e._showAt <= timeMs);
        const shadowHands = game.jobClass === 'ninja' && sk >= 0 ? (this._shadowHands ||= { main: {}, off: {} }) : null;
        if (shadowHands) {
          shadowHands.x = c.x + off.x;
          shadowHands.y = c.y - 2 + off.y;
          shadowHands.face = face;
        }
        const shotHands = this._shotHands?.shots.length ? this._shotHands : null;
        drawPlayer(ctx, cx + off.x, cy - 2 + off.y, {
          ...heroSprite, light: characterLight, low: game.lowFx, sprites, shadowClone,
          shotHands, shadowHands, shadowCast: game.shadowCast, shadowThrow: game.shadowThrow, shadowTime: game.playMs,
          rodTip: castLine ? (this._rodTip ||= {}) : null,
          professionHand: professionHand ? (this._professionHand ||= {}) : null,
          finish: { time: timeMs, still: trim || calm },
          prayerActive: !concealed && !!game.burstActive?.(),
        });
        if (shotHands) releaseHeroShots(shotHands, ctx.getTransform?.(), ox, oy, c.y + 12);
        if (concealed) return;
        if (game.islandLife?.scarf) drawIslandScarf(ctx, game.islandLife.scarf, cx + off.x, cy + off.y - 6, faceX);
        if (heroSprite.hurt > 0 && !calm) this._hurtFlash(cx + off.x, cy - 2 + off.y, 1, heroSprite.hurt);
        if (al?.halo || al?.eyes) this._auraFront(cx + off.x, cy + off.y, al, timeMs);
      } });
    }
    { const pet = petDrawable(game, main, ox, oy, vw, vh, timeMs); if (pet) drawables.push(pet); }   // your pet (petsprite.js)
    const baby = babyDrawable(game, main, ox, oy, timeMs, calm);
    if (baby) drawables.push(baby);
    const effectDt = game.hitStop > 0 ? fdt * .12 : fdt;
    this._holdForStrike(timeMs, effectDt);
    this.amb.drawGround(ctx, visObjs, ox, oy, timeMs, !!ground);   // flock shadows, cats, town birds (ambient.js)
    this.air.drawShotShadows(ctx, game, ox, oy, timeMs, worldSun, spellPose, vw, vh);   // shadows under arrows and thrown spells
    if (ground) {
      ctx = this.ctx = main;
      this.depth.finish();
      const { width, height } = this.canvas;
      if (island && !this.island.warp(main, pj, dpr, width, height, W, ox, oy, this.depth.buf, this.depth.G, groundRasterScale, groundSprites, gathering)) {
        // Losing WebGL mid-frame should still leave a complete Canvas frame.
        island = this._islandFrame = cam.reliefSlopes = false;
        this._terrainPj = null;
        if (this._waterCache) this._waterCache.t = -Infinity;
        if (this.groundTex === undefined) this.groundTex = this._loadGroundTextures();
        this.ctx = ground;
        ground.save();
        ground.globalCompositeOperation = 'destination-over';
        groundSprites?.paintPavingFallback(ground, ox, oy);
        this._drawTerrainChunks(ox, oy, vw, vh);
        ground.fillStyle = '#16241a';
        ground.fillRect(0, 0, vw, vh);
        ground.restore();
        this.ctx = main;
      }
      if (island) this.depth.strips = 0;
      else this.depth.warp(main, pj, dpr, width, height);
      // Include this frame's cues even if WebGL failed during composition.
      if (cues) this.depth.warpCues(main, pj, height);
      applyScreen(main, pj);
      this.amb.drawStanding(ctx, visObjs, ox, oy, timeMs, pj);   // the cats and town birds, upright (not warped with the ground)
    }
    this.clearance.begin(dpr, svw, svh);
    // Automatic's flat step (phonePerformance.js) draws like Low: no WebGL
    // sprite or spark batches (each costs a copy back to this canvas) and the
    // plain day and night wash for the light pass.
    const leanFrame = autoLean(game);
    const accelerated = island && !game.desktopEco && game.graphicsProfile !== 'battery' && !leanFrame;
    const sprites = accelerated
      ? this.island.beginSprites?.(ctx, near.length >= 6 || drawables.length >= 24 || game.particles?.length >= 24) : null;
    queue.paint(firstScenery, endScenery, this._sceneryBox.orderDirty, ctx, pj, oy, sprites, this._rimSeen?.size || 0);
    this._sceneryBox.orderDirty = false;
    this.amb.drawOver(ctx, visObjs, ox, oy, timeMs, pj);     // steam off the hawker stalls
    if (pj) {
      applyScreen(ctx, pj);
      // The far edge fades into the sky's haze, with wisps drifting over it.
      this.depth.haze(ctx, pj, dayPhase, this.atmos.mood, cam.cx, timeMs, calm, trim, wx, look.haze);
    }

    this._drawClueMarker(ox, oy, vw, vh, timeMs);
    if (this._lairLabel) { const l = this._lairLabel; this._lairLabel = null; this._drawLairLabel(l.text, l.cx, l.cy); }
    this.amb.drawAir(ctx, ox, oy, timeMs, pj);   // leaves, petals and birds, under the grade
    this.motes.drawLow(ctx, ox, oy, pj);          // blown sand and sea spray, under it too
    if (!trim && !calm) this.air.drawShimmer(ctx, game, ox, oy, timeMs, heatShimmer(dayPhase, wx, game.currentZoneName), pj);
    // Age the impacts once before sampling their lights and drawing them.
    game.cfx.update(effectDt);
    // The light pass (lighting.js) paints the grade and the night's darkness
    // with lamps, fires and spells cut out. The simple grade uses the same
    // palette in low graphics and when there is no light buffer.
    const mood = this.atmos.crisp(this.atmos.mood, dayPhase, wx.gloom);
    const effects = accelerated && !game.lowFx ? this.island.effects : null;
    this.island.effects?.begin(!!(effects && game.experimentalWebGPU));
    if (game.lowFx || !this.lights.ok || leanFrame || busyPhone || !this.lights.draw(ctx, game, mood, night, wx, ox, oy, vw, vh, timeMs, pj, look, effects, lightBosses)) this._drawDayNight(svw, svh, night, dayPhase, mood, look, wx);
    else if (!game.fxTrim) this.cosy.draw(ctx, game, this.lights, night, ox, oy, vw, vh, timeMs, pj, wx, look);
    this.weather.drawAir(ctx, fox, foy, svw, svh, timeMs, fdt, trim || battle, sprites, effects);
    // Frames running slow (governor.js) also skip these two full-screen layers:
    // the golden hour's soft-light grade and the vignette are the costliest
    // things left to paint on a phone that can't keep up.
    if (!game.fxTrim) this._drawVignette(svw, svh, night);
    this.fore.draw(ctx, game, svw, svh, cam.cx, cam.cy, timeMs, this.amb.wind, night, trim, calm);   // forest leaves in the foreground
    this.critters.drawAir(ctx, ox, oy, timeMs, pj);   // (each at its own row while tilted)
    if (pj) applyScreen(ctx, pj);
    this.motes.drawGlow(ctx, ox, oy, timeMs, pj);   // sunlit motes and glow-flies, over the night
    this.fest.drawSky(ctx, game, svw, svh, fdt, trim);   // festival fireworks after dark (festivalfx.js)
    const kite = pj && game.player.action?.type === 'wau';
    if (kite) applyRow(ctx, pj, game.player.renderCenter().y + 12 - oy);   // tilted: the string starts at your hands
    drawSkyKite(ctx, game, ox, oy, calm ? 0 : timeMs);   // your kite up on its string while you fly (wauart.js)
    if (kite) applyScreen(ctx, pj);
    this._drawParticles(ox, oy, sprites, effects);
    this._drawProjectiles(ox, oy, calm);
    if (game.townRaid?.strike && !game.photoMode) drawSiegeStrike(ctx, game.townRaid.strike, ox, oy, pj, calm);
    if (game.arenaDuel) drawGhostShots(ctx, game, ox, oy, pj, !trim, calm);
    drawClassAuras(ctx, game, ox, oy, timeMs, pj, dive);   // a Grace ward, stored Wrath, Holy Fire's brands
    if (pj) applyScreen(ctx, pj);
    // Impacts, crit stars, coin sparkles, level-up light (combatfx.js).
    game.cfx.draw(ctx, ox, oy, pj, !trim && !battle, calm, battle, game.ui?.phoneField?.busy);
    if (pj) applyScreen(ctx, pj);
    this._drawOverheads(ox, oy, visObjs, calm, gateMonument, overhead, near);
    if (battle) this._clarity.clear();
    if (pj) applyScreen(ctx, pj);
    this._drawHurtFlash(svw, svh, timeMs);
    if (!calm) game.cfx.drawPulse(ctx, svw, svh);
    this._drawCinematics(svw, svh);
    // Give the visible scene first use of the frame. Leave extra headroom for
    // input and compositing during combat, especially on fast displays.
    const fighting = game.hazards?.length || game.aim || game.player.target || game.cine?.intro;
    const spareUntil = frameStart + rasterPeriodMs * (fighting || constrained ? .65 : .78);
    trimSpriteArt(constrained || !game.desktopDisplay, performance.now() + .5 < spareUntil);
    if (performance.now() >= spareUntil) return;
    const destination = this._warmTravelTile();
    if (!destination && (busyTicks || fighting || game.desktopEco || !canPredict(game))) return;
    // Don't spend a whole empty frame on speculative terrain, or start a
    // GPU upload on the last fraction of a millisecond before the deadline.
    const end = Math.min(spareUntil, performance.now() + (destination ? 2 : 1.5));
    this._warmRouteArt(vw, vh, frameStart, destination, end);
    if (performance.now() + .35 >= end) return;
    if (island) {
      const next = destination || (!trim && this._lookAhead()[0]);
      if (next) this.island.warm(W, next, terrainProjection, destination && this._warmWaterDetail());
    } else if (this.terrainCanvas && this._warmCanvasView) {
      this._warmCanvasRoute(vw, vh, destination, end);
    }
  }

  _groundRasterScale(timeMs) {
    const { game } = this;
    // An attack no longer forces a full-size terrain and effects upload.
    // Keep the full surface during a cinematic and its camera transition.
    if (game.cine?.intro || game.photoMode) {
      this._fullGroundUntil = timeMs + FULL_GROUND_HOLD_MS;
    }
    if (timeMs < this._fullGroundUntil) return 1;
    if (game.performanceDepth) return PERFORMANCE_GROUND_SCALE;
    return game.fxTrim ? TRIMMED_GROUND_SCALE : 1;
  }

  // Fold the region light, sky and weather into one inexpensive flat wash.
  _drawDayNight(vw, vh, night, phase, mood, look, wx) {
    const w = this._washes;
    const sky = skyWashes(phase, this._flatSky, look.dusk, wx.gloom, look.cover);
    const moon = timeGrade(phase, 0, this._flatClock).moon;
    const dark = regionalDark(night, moon, look, this._flatDark);
    dark[3] *= 0.44;
    w.length = 0;
    w.push(mood, ...sky, dark, ...wx.washes, wx.flashWash);
    const g = composeWashes(w, this._grade);
    if (g[3] <= 0.004) return;
    this.ctx.fillStyle = `rgba(${g[0] | 0},${g[1] | 0},${g[2] | 0},${g[3].toFixed(3)})`;
    this.ctx.fillRect(0, 0, vw, vh);
  }

  // ---------------- Alignment aura (alignment.js) ----------------
  // A soft gold glow for the good (a halo too from Virtuous), dark purple smoke
  // for the wicked (and a faint red glint of eyes for a Villain), nothing at
  // Neutral. The glows are painted once into small canvases and stamped each
  // frame with a gentle pulse, so the aura costs a couple of drawImage calls.
  _auraSprite(kind, strength) {
    const cache = this._auraCache || (this._auraCache = {});
    const key = kind + strength;
    if (key in cache) return cache[key];
    if (typeof document === 'undefined') return (cache[key] = null);   // headless: no aura
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 80;
    const g = cv.getContext('2d');
    if (!g) return (cache[key] = null);
    const a = 0.18 + strength * 0.12;
    if (kind === 'holy') {
      const grd = g.createRadialGradient(32, 46, 2, 32, 46, 31);
      grd.addColorStop(0, `rgba(255,226,110,${a})`);
      grd.addColorStop(0.55, `rgba(255,200,60,${a * 0.6})`);
      grd.addColorStop(1, 'rgba(255,210,74,0)');
      g.fillStyle = grd; g.beginPath(); g.ellipse(32, 46, 31, 34, 0, 0, Math.PI * 2); g.fill();
    } else {
      // A few overlapping dark puffs read as smoke.
      for (const [x, y, r] of [[32, 56, 24], [21, 42, 16], [43, 40, 16], [32, 28, 15]]) {
        const grd = g.createRadialGradient(x, y, 1, x, y, r);
        grd.addColorStop(0, `rgba(60,16,96,${a})`);
        grd.addColorStop(0.6, `rgba(96,44,150,${a * 0.5})`);
        grd.addColorStop(1, 'rgba(60,16,96,0)');
        g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
    }
    return (cache[key] = cv);
  }

  /** The glow or smoke behind the hero (cx, cy: the hero's tile centre). */
  _auraBack(cx, cy, al, t) {
    const img = this._auraSprite(al.aura, al.strength);
    if (!img) return;
    const { ctx } = this, low = this.game.lowFx;
    ctx.save();
    if (low) {   // low graphics: one still, fainter stamp
      ctx.globalAlpha = 0.6;
      ctx.drawImage(img, cx - 32, cy - 56);
    } else if (al.aura === 'dark') {
      // Two stamps sway apart and back, so the smoke seems to drift.
      const sway = Math.sin(t * 0.0025) * 3;
      ctx.globalAlpha = 0.85 + Math.sin(t * 0.004) * 0.15;
      ctx.drawImage(img, cx - 32 + sway, cy - 56);
      ctx.globalAlpha *= 0.55;
      ctx.drawImage(img, cx - 32 - sway, cy - 59 + Math.cos(t * 0.003) * 2);
    } else {
      ctx.globalAlpha = 0.8 + Math.sin(t * 0.004) * 0.2;
      ctx.drawImage(img, cx - 32, cy - 56);
    }
    ctx.restore();
  }

  /** In front of the hero: a halo over the head (Virtuous, Paragon) or a
   *  Villain's faint red eyes. */
  _auraFront(cx, cy, al, t) {
    const { ctx } = this, low = this.game.lowFx;
    ctx.save();
    if (al.halo) {
      const hy = cy - 46 + (low ? 0 : Math.sin(t * 0.003) * 1.2);   // just over the hero's head
      ctx.globalAlpha = al.strength >= 3 ? 0.95 : 0.75;
      ctx.strokeStyle = '#8A6205'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(cx, hy, 8, 2.6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = al.strength >= 3 ? '#FFF2A8' : '#FFD24A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, hy, 8, 2.6, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (al.eyes && !low) {
      // Roughly where the hero's eyes are: the painted heroes all face front.
      const k = 0.5 + Math.max(0, Math.sin(t * 0.002)) * 0.4, ey = cy - 21;
      ctx.fillStyle = '#FF2A3A';
      ctx.globalAlpha = k * 0.3;
      for (const ex of [-4.2, 4.2]) { ctx.beginPath(); ctx.arc(cx + ex, ey, 3.4, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = k;
      for (const ex of [-4.2, 4.2]) { ctx.beginPath(); ctx.arc(cx + ex, ey, 1.6, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  // Cinematic overlays in screen space: a boss's entrance banner (its name and
  // level sliding in), a new region's title card, and a boss death's flash.
  _drawCinematics(vw, vh) {
    const cine = this.game.cine;
    if (!cine) return;
    const { ctx } = this;
    if (cine.flash > 0 && motionOK(this.game)) {
      ctx.fillStyle = `rgba(255,252,240,${(0.5 * cine.flash / DEATH_FLASH_MS).toFixed(3)})`;
      ctx.fillRect(0, 0, vw, vh);
    }
    const size = Math.max(16, Math.min(30, vw * 0.042));
    if (cine.intro) {
      const { banner } = introCurve(cine.intro.t);
      if (banner > 0) {
        const y = vh * 0.29, h = size * 1.95;   // below the boss bar and tips at the top, above the fight
        // It slides in from the left, then fades away at the end.
        const entering = cine.intro.t < 400;
        const slide = entering ? (1 - banner) * -vw : 0;
        ctx.save();
        ctx.globalAlpha = entering ? 1 : banner;
        ctx.translate(slide, 0);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        // Like the title cards, kept left of a phone's HUD column (titleRoom),
        // the name set smaller where it would not fit the banner there.
        const room = titleRoom(vw, vh, this.game.camera?.zoom || 1), cx = room.cx;
        const name = cine.intro.name.toUpperCase();
        const bh = h * 1.4, tone = DARK_REGIONS.has(this.game.currentZoneName) ? 'dark' : 'normal';
        // The name and level are stamped from cached pictures (namepill.js):
        // a font set on this canvas had the page's styles worked out mid-frame,
        // each frame of the entrance, just as the boss's bar comes in.
        const m = ctx.getTransform?.(), res = stampRes(m ? Math.hypot(m.a, m.b) : 2);
        const nameLook = (px) => stampLook(900, +px.toFixed(1), '#FFE38A', [[size * 0.22, '#22304A']]);
        let named = textStamp(nameLook(size), name, res);
        const fit = Math.min(1, (room.w * 0.98 - bh * 2.4) / Math.max(1, stampWidth(ctx, named)));
        if (fit < 1) named = textStamp(nameLook(size * Math.max(0.6, fit)), name, res);
        // The painted banner (dark in the grim lands) with its crest on top,
        // sized to the name; a plain navy ribbon with gold rules until it loads.
        if (drawStrip(ctx, 'banner', tone, cx, y, Math.min(room.w * 0.98, stampWidth(ctx, named) + bh * 2.4), bh)) {
          const crest = fxImage('banner-crest');
          if (crest) drawFx(ctx, crest, cx, y - bh * 0.5 - size * 0.25, size * 1.5);
        } else {
          ctx.fillStyle = 'rgba(34,48,74,0.86)';
          ctx.fillRect(0, y - h / 2, vw, h);
          ctx.fillStyle = '#F5B82E';
          ctx.fillRect(0, y - h / 2, vw, 2.5); ctx.fillRect(0, y + h / 2 - 2.5, vw, 2.5);
        }
        drawStamp(ctx, named, cx, y - size * 0.22);
        drawStamp(ctx, textStamp(stampLook(800, +(size * 0.48).toFixed(1), '#FAF6EE'), cine.intro.plate || `Level ${cine.intro.level}`, res), cx, y + size * 0.62);
        ctx.restore();
      }
    }
    const tc = cine.title;
    // A boss entrance takes the stage over a title card; a first visit's grand
    // card is the page's own (ui/cinematicui.js) wherever there is a page.
    if (tc && !cine.intro && !(tc.grand && cine.domTitle)) {
      const a = titleAlpha(tc.t, tc.dur);
      if (a > 0) {
        const y = vh * 0.3 - (1 - a) * 6;   // clear of the region label and tips
        const room = titleRoom(vw, vh, this.game.camera?.zoom || 1), cx = room.cx;   // clear of a phone's HUD column
        ctx.save();
        ctx.globalAlpha = a;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        if (this.postcards.draw(ctx, tc, vw, vh, a, room) || this._titlePlaque(tc, room, y, size)) { ctx.restore(); return; }   // a postcard (postcard.js), else the plaque
        // Gold location lettering edged in navy.
        ctx.font = `900 ${(size * 1.25).toFixed(1)}px Nunito,"Trebuchet MS",sans-serif`;
        ctx.strokeStyle = '#22304A'; ctx.lineWidth = size * 0.22; ctx.strokeText(tc.name, cx, y);
        ctx.fillStyle = '#F5B82E'; ctx.fillText(tc.name, cx, y);
        if (tc.sub) {
          ctx.font = `800 ${(size * 0.5).toFixed(1)}px Nunito,"Trebuchet MS",sans-serif`;
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = size * 0.2; ctx.strokeText(tc.sub, cx, y + size * 1.05);
          ctx.fillStyle = '#22304A'; ctx.fillText(tc.sub, cx, y + size * 1.05);
        }
        ctx.restore();
      }
    }
  }

  // A region's title card on its painted plaque (dark in the grim lands), the
  // region's round badge pinned to its left end. False until the art loads.
  _titlePlaque(tc, room, y, size) {
    const { ctx } = this;
    const dark = DARK_REGIONS.has(tc.name);
    const ph = size * (tc.sub ? 2.9 : 2.4);
    const badge = arrivalBadge(tc.name);
    const bw = badge ? ph * 1.2 : 0;   // the badge overhangs the plaque's left end
    // The lettering shrinks to fit a narrow room (titleRoom) rather than run off the plaque.
    // It is stamped from cached pictures (namepill.js), like the boss banner's:
    // a font set on this canvas had the page's styles worked out mid-frame,
    // each frame the card showed.
    const m = ctx.getTransform?.(), res = stampRes(m ? Math.hypot(m.a, m.b) : 2);
    const nameCol = dark ? '#F3E6FF' : '#22304A', subCol = dark ? '#C9A8E8' : '#8A5A1E';
    const lettering = (k) => [textStamp(stampLook(900, +(size * 1.1 * k).toFixed(1), nameCol), tc.name, res),
      tc.sub ? textStamp(stampLook(800, +(size * 0.5 * k).toFixed(1), subCol), tc.sub, res) : null];
    const textW = ([n, sb]) => Math.max(stampWidth(ctx, n), sb ? stampWidth(ctx, sb) : 0);
    let [named, subbed] = lettering(1);
    let tw = textW([named, subbed]);
    const fit = Math.min(1, (room.w * 0.96 - ph * 1.5 - bw * 0.55) / Math.max(1, tw));
    if (fit < 1) { [named, subbed] = lettering(Math.max(0.6, fit)); tw = textW([named, subbed]); }
    const w = Math.min(room.w * 0.96, tw + ph * 1.5 + bw * 0.55);
    const cx = room.cx + bw * 0.22;
    if (!drawStrip(ctx, 'plaque', dark ? 'dark' : 'normal', cx, y, w, ph)) return false;
    if (badge) {
      const aspect = (badge.naturalWidth || badge.width || 1) / (badge.naturalHeight || badge.height || 1);
      drawFx(ctx, badge, cx - w / 2 + bw * 0.1, y, bw / Math.max(1, aspect));
    }
    const tx = cx + bw * 0.2, ny = tc.sub ? y - size * 0.32 : y;
    drawStamp(ctx, named, tx, ny);
    if (subbed) drawStamp(ctx, subbed, tx, y + size * 0.62);
    return true;
  }

  // A glowing rune circle under the caster's feet while a spell goes off.
  _castRing(cx, cy, k, detail = !this.game.lowFx && !this.game.fxTrim, calm = !motionOK(this.game)) {
    const { ctx, game } = this;
    const a = Math.sin(k * Math.PI);
    const rr = 8 + (1 - (1 - k) ** 2) * 10;
    const accent = detail && classAccent(game.jobClass), col = '#B98AE8';
    ctx.save();
    if (detail) fxGlow(ctx, cx, cy, rr * 1.48, rr * 0.64, accent?.colour || col, a * 0.55);
    if (accent) fxRing(ctx, cx, cy, rr + 2.4, rr * 0.42 + 1.3, accent.colour, 1.35, a * 0.63, false);
    fxRing(ctx, cx, cy, rr, rr * 0.42, col, 2, 0.86 * a, detail);
    ctx.globalAlpha = 0.47 * a; ctx.lineWidth = 1; ctx.strokeStyle = accent?.light || '#E8D6FF';
    ctx.beginPath(); ctx.ellipse(cx, cy, rr * 0.65, rr * 0.27, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#E8D6FF';
    const n = detail ? 6 : 3;
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2 + (calm ? 0 : k * 2.4);
      ctx.beginPath(); ctx.arc(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * 0.42, 1.25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // White impact flash over a struck entity (brightens the sprite briefly).
  _hurtFlash(cx, cy, sc, hurt) {
    const { ctx } = this;
    const a = Math.min(0.55, (hurt / 200) * 0.55);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#ffd6d6';
    ctx.beginPath(); ctx.ellipse(cx, cy, 8 * sc, 11 * sc, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // Red screen edges when the player takes a hit.
  _drawHurtFlash(vw, vh, timeMs = gameNow()) {
    const { game } = this;
    const movingEffects = motionOK(game);
    // Low-health heartbeat: a soft red edge pulse while below a quarter HP.
    if (game.player.alive && game.player.hp / Math.max(1, game.maxHp()) <= 0.25) {
      const a = movingEffects ? 0.10 + (Math.sin(timeMs * 0.005) + 1) * 0.045 : 0.145;
      this._edgeGlow('beat', 0.38, 0.74, '180,0,0', '170,10,10', +a.toFixed(3), vw, vh);
    }
    const h = game.player.strikeWait > 0 ? 0 : game.player.hurt;   // the screen flash waits for the blow too
    if (!h || !game.player.alive || !movingEffects) return;
    const a = Math.min(0.45, (h / 200) * 0.45);
    this._edgeGlow('hurt', 0.32, 0.72, '180,0,0', '170,0,0', a, vw, vh);
  }

  /** A red glow round the screen's edge (r0, r1: where it starts and is
   *  strongest, as shares of the screen's shorter and longer sides), at
   *  strength `a`. Painted once at full strength at the screen's own pixels
   *  and laid on at `a` (a gradient's colour fades the same either way), which
   *  costs a phone far less than a full-screen gradient a frame (ambience.js). */
  _edgeGlow(kind, r0, r1, c0, c1, a, vw, vh) {
    const { ctx } = this, slots = this._glowAt || (this._glowAt = {});
    const paint = (g, W, H) => {
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * r0, W / 2, H / 2, Math.max(W, H) * r1);
      gr.addColorStop(0, `rgba(${c0},0)`); gr.addColorStop(1, `rgba(${c1},1)`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    };
    const m = ctx.getTransform ? ctx.getTransform() : null;
    const ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * a;
    const done = m && m.a === m.d && drawScreenPic(ctx, slots[kind] || (slots[kind] = {}), kind, vw, vh, paint);
    ctx.globalAlpha = ga;
    if (done) return;
    const gr = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * r0, vw / 2, vh / 2, Math.max(vw, vh) * r1);
    gr.addColorStop(0, `rgba(${c0},0)`); gr.addColorStop(1, `rgba(${c1},${a})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, vw, vh);
  }

  // A bobbing golden ✕ over the current treasure-trail dig spot.
  _drawClueMarker(ox, oy, vw, vh, t) {
    const clue = !this.game.world.country && this.game.clue;
    if (!clue) return;
    const spot = clue.spots[clue.step];
    if (!spot) return;
    const x = spot.x * TILE + TILE / 2 - ox;
    const y = spot.y * TILE + TILE / 2 - oy;
    if (x < -40 || y < -40 || x > vw + 40 || y > vh + 40) return;
    const { ctx } = this;
    if (this._pj) applyRow(ctx, this._pj, y);
    const pulse = 0.4 + Math.sin(t * 0.005) * 0.18;
    const bob = Math.sin(t * 0.005) * 4;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.font = '800 18px Nunito,"Trebuchet MS",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#22304A'; ctx.lineWidth = 4; ctx.strokeText('✕', x, y - 18 - bob);
    ctx.fillStyle = '#ffe88a'; ctx.fillText('✕', x, y - 18 - bob);
    if (this._pj) applyScreen(ctx, this._pj);
  }

  /** A melee cleave, drawn the way its weapon moves (see CLEAVE_STYLE in game.js). */
  _drawCleave(e, ox, oy, accent, detail) {
    const { ctx } = this;
    const t = 1 - e.life / e.maxLife, fade = 1 - t;
    const x0 = e.x - ox, y0 = e.y - oy, tx = e.tx - ox, ty = e.ty - oy;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    if (e.style === 'pierce') {
      // A spear thrust: a bright streak that shoots out through the line, its
      // point leading, then a fading trail with a burst on each foe skewered.
      const ex = e.ex - ox, ey = e.ey - oy, dx = ex - x0, dy = ey - y0;
      const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      const head = Math.min(1, t * 3.2), tail = Math.max(0, t * 1.6 - 0.25);
      const hx = x0 + dx * head + ux * 10, hy = y0 + dy * head + uy * 10;
      const sx = x0 + dx * tail, sy = y0 + dy * tail;
      if (accent) ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = fade * 0.45; ctx.strokeStyle = accent?.colour || e.color; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fade; ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
      if (head < 1 || t < 0.5) {   // the spear point
        const nx = -uy, ny = ux;
        ctx.globalAlpha = fade; ctx.fillStyle = '#fff6d8';
        ctx.beginPath(); ctx.moveTo(hx + ux * 8, hy + uy * 8); ctx.lineTo(hx + nx * 4, hy + ny * 4); ctx.lineTo(hx - nx * 4, hy - ny * 4); ctx.closePath(); ctx.fill();
      }
      for (const f of [{ x: e.tx, y: e.ty }, ...e.foes]) {
        const along = ((f.x - e.x) * ux + (f.y - e.y) * uy) / len;
        if (head < along) continue;   // the point hasn't reached it yet
        ctx.globalAlpha = fade * 0.8; ctx.strokeStyle = e.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x - ox, f.y - oy, 5 + t * 10, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (e.style === 'sweep') {
      // A heavy blade: one wide crescent swept around you, through the target
      // and everything beside it, the leading edge brightest.
      const mid = Math.atan2(ty - y0, tx - x0), spread = 1.25;
      const a0 = mid - spread, a1 = mid - spread + 2 * spread * Math.min(1, t * 2.2);
      const r = e.r * 0.9 + 6;
      if (accent) ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = fade * 0.35; ctx.strokeStyle = accent?.colour || e.color; ctx.lineWidth = 14 * fade + 4;
      ctx.beginPath(); ctx.arc(x0, y0, r, a0, a1); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fade; ctx.strokeStyle = '#fff1c4'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(x0, y0, r, Math.max(a0, a1 - 0.6), a1); ctx.stroke();
      ctx.globalAlpha = fade * 0.6; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x0, y0, r - 7, a0, a1); ctx.stroke();
    } else if (e.style === 'slam') {
      // A blunt weapon: a shockwave ring bursting out from the target, with
      // cracks shooting outwards, catching the foes around it.
      const R = Math.max(28, e.foes.reduce((m, f) => Math.max(m, Math.hypot(f.x - e.tx, f.y - e.ty)), 0) + 12);
      fxWave(ctx, tx, ty + 8, R, 0.55, accent?.colour || e.color, t, detail);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fade; ctx.strokeStyle = '#fff1c4'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.4, l = R * Math.min(1, t * 2.5) * 0.8;
        ctx.beginPath(); ctx.moveTo(tx, ty + 8); ctx.lineTo(tx + Math.cos(a) * l, ty + 8 + Math.sin(a) * l * 0.55); ctx.stroke();
      }
    } else if (e.style === 'flurry') {
      // Quick blades: a rapid criss-cross of short cuts on the target and on
      // every foe caught, each cut snapping in after the last.
      for (const [k, f] of [{ x: e.tx, y: e.ty }, ...e.foes].entries()) {
        const fx = f.x - ox, fy = f.y - oy;
        for (let i = 0; i < 3; i++) {
          const d = Math.max(0, Math.min(1, (t - i * 0.12 - k * 0.05) / 0.2));
          if (d <= 0) continue;
          const a = (i % 2 ? 0.7 : -0.7) + k, len = 20;
          const cx = Math.cos(a) * len / 2, cy = Math.sin(a) * len / 2;
          ctx.beginPath(); ctx.moveTo(fx - cx, fy - cy); ctx.lineTo(fx - cx + 2 * cx * d, fy - cy + 2 * cy * d);
          if (accent) {
            ctx.globalCompositeOperation = 'source-over';
            strokeAccent(ctx, accent, 6, fade * 0.4);
            ctx.globalCompositeOperation = 'lighter';
          }
          ctx.globalAlpha = fade; ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 2.5;
          ctx.stroke();
          if (!accent) {
            ctx.globalAlpha = fade * 0.4; ctx.strokeStyle = e.color; ctx.lineWidth = 6; ctx.stroke();
          }
        }
      }
    } else {
      // Swords: a crescent slash across the target and each foe caught.
      for (const [k, f] of [{ x: e.tx, y: e.ty }, ...e.foes].entries()) {
        ctx.save();
        ctx.translate(f.x - ox, f.y - oy);
        ctx.rotate(-0.6 + k * 0.9 + (t - 0.5) * 2.1);
        if (accent) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.beginPath(); ctx.arc(0, 0, 14, -0.55, 0.55);
          strokeAccent(ctx, accent, 7 - t * 4, fade * 0.35);
          ctx.globalCompositeOperation = 'lighter';
        }
        ctx.globalAlpha = fade * 0.9; ctx.strokeStyle = e.color; ctx.lineWidth = 3.2 - t * 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 14, -0.8, 0.8); ctx.stroke();
        if (!accent) {
          ctx.globalAlpha = fade * 0.35; ctx.lineWidth = 7 - t * 4;
          ctx.beginPath(); ctx.arc(0, 0, 14, -0.55, 0.55); ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  // ---------------- Hit feedback on the strike ----------------
  // The game deals a melee blow's damage (its hitsplat, slash, sparks and the
  // foe's flash) the moment the swing starts, but the hero's clip winds up
  // first and lands the weapon later (heroanim.js strikeClock). So the
  // feedback born with a blow waits, unaged, for that blow's strike: the
  // two hands have their own markers, even if their numbers have merged.
  // Effects and particles are throwaway, so the wait is noted on them.
  _holdForStrike(now, effectDt = 0) {
    const game = this.game;
    this._now = now;
    const clock = strikeClock(game);
    if (clock && clock.blowAt !== this._blowSeen) { this._blowSeen = clock.blowAt; this._splatN = 0; }
    // Only what appears with the blow itself (the game deals it as the swing starts).
    const fresh = !!clock && now - clock.blowAt < 60;
    const hits = clock && clock.hitTimes, last = hits ? hits.length - 1 : 0;
    // Freeze each contact once. A fast follow-up can share the pose, but a
    // release marker it has already passed starts that shot's flight now.
    const strikeAt = (strike) => {
      if (strike.at != null) return strike.at;
      const { shot, target, serial, hand } = strike;
      let at = now;
      if (shot) {
        // A dying foe must still show its number before it disappears.
        if (target.alive && target.hp > 0 && shot.life > 0) {
          // A merged splash label can precede the newly queued continuation
          // in the effects list. Its first leg still has to finish.
          const release = shot._showAt ?? projectileRelease(game, shot)?.time;
          const delay = shot._showAt == null ? (shot.shotDelay || 0) : 0;
          if (release != null) at = Math.max(now, release) + delay + (strike.contactMs ?? shotContactMs(shot));
        }
      } else if (clock && serial >= clock.blowFrom && serial <= clock.attackSerial) {
        at = Math.max(now, hits[hand === 'off' ? 1 : 0] ?? clock.firstHitAt);
      }
      const hurt = target._hurtStrike;
      if (strike.landed && hurt?.serial === serial) {
        hurt.pending = false;
        // Keep the imminent reaction when more throws are already in
        // flight. The second hand can lead, so compare the actual times.
        if (hurt.next != null && now >= hurt.at + HURT_MS) {
          hurt.at = hurt.next;
          hurt.next = null;
        }
        if (hurt.at == null || now >= hurt.at + HURT_MS) {
          hurt.at = at;
          hurt.next = null;
        } else if (at < hurt.at) hurt.at = at;
        else if (at >= hurt.at + HURT_MS) hurt.next = Math.min(hurt.next ?? Infinity, at);
      }
      if (strike.breakCue) strike.breakCue.delay = Math.max(0, at - now);
      strike.at = at;
      return at;
    };
    // A foe's blow on you likewise: your number and sparks, born with its
    // swing, wait for the swing to land (Character.strikeWait, motionkit.js).
    const pl = game.player, foeAt = pl.strikeFresh && pl.strikeWait > 0 ? now + pl.strikeWait : 0;
    pl.strikeFresh = false;
    this._foeWait = foeAt ? foeAt - now : 0;
    for (const e of game.effects) {
      if (e.instant) {
        // Skill names, cast gestures and damage numbers remain immediate.
        // A spell's impact picture waits for its visible contact. A beam
        // reaches the target early and a ground circle begins on release.
        if (e.type !== 'classAttack' || e.stage !== 'hit' || e._launched) continue;
        if (e._life0 === undefined) {
          if (e.shot?.skillFlight && e.shot.el) {
            e._showAt = Math.max(now, e.shot._showAt ?? now) + shotContactMs(e.shot);
          } else if (clock && e.attackSerial >= clock.blowFrom && e.attackSerial <= clock.attackSerial && now < clock.firstHitAt) {
            e._showAt = clock.firstHitAt;
          } else {
            e._launched = true;
            continue;
          }
          e._life0 = e.maxLife;
        }
      }
      // The first contact raises the label. Each later contact gives the
      // existing number its own pulse, even if the far hand fired first.
      const strikes = e._strikes;
      if (strikes?.length) {
        if (e._showAt === undefined || e.bumps !== e._bumpSeen) {
          for (const part of strikes) part.at = strikeAt(part.strike);
          strikes.sort((a, b) => a.at - b.at);
          e._showAt = Math.min(e._showAt ?? Infinity, strikes[0].at);
          e._life0 ??= e.life;
          e._bumpSeen = e.bumps;
        }
        // A kill or a crowded fan retiring the label early must still
        // show the total. Melee kills keep their initial contact marker.
        const dead = e.entity.alive === false || e.entity.hp <= 0;
        const finish = e.life <= 120 || (dead && (strikes[0].strike.shot || e._showAt <= now));
        if (finish) e._showAt = Math.min(e._showAt, now);
        while (strikes.length && (finish || strikes[0].at <= now)) {
          const { at } = strikes.shift();
          if (at > e._showAt) e._bumpAt = Math.min(now, at);
        }
        e._heldDmg = e._heldHits = 0;
        for (const part of strikes) {
          e._heldDmg += part.dmg;
          e._heldHits += part.hits;
        }
      }
      if (e._showAt === undefined) {
        e._showAt = 0;
        const shot = (e.type === 'projectile' || e.type === 'shadowVolley') && projectileRelease(game, e);
        if (e.type === 'classAttack' && e.stage === 'hit') {
          // Store one deadline at creation so a fast follow-up cannot steal it.
          const ownSwing = clock && e.attackSerial >= clock.blowFrom && e.attackSerial <= clock.blowSerial;
          e._showAt = e.wait !== undefined ? now + e.wait
            : e.flight !== undefined ? (e.shot?._showAt || projectileRelease(game, e)?.time || now) + e.flight
              : ownSwing ? clock.firstHitAt : now;
          e._life0 = e.maxLife;
        } else if (shot) {
          e._showAt = (e.follows ? Math.max(now, shot.time) : shot.time) + (e.shotDelay || 0);
          e._life0 = e.maxLife;
          e._launchSerial = shot.serial;
        } else if (e.attackSerial && (e.type === 'shadowVolley' ||
            (e.type === 'projectile' && (e.skillFlight || e.gun || e.follows)))) {
          // A long frame can skip the whole pose. Still start the shot,
          // its sound and any continuation together on this frame.
          e._showAt = now + (e.shotDelay || 0);
          e._life0 = e.maxLife;
          e._launchSerial = e.attackSerial;
        } else if (e.type === 'slash' && e.strike) {
          e._showAt = strikeAt(e.strike);
          e._life0 = e.life;
        } else if (fresh && (e.type === 'hitsplat'
          ? !clock.blowOffhand && e.entity === clock.blowAim?.target && !e.secondary && !e.text
          : HELD_FX.has(e.type) && (e.type !== 'slash' || !clock.blowOffhand))) {
          const n = e.type === 'hitsplat' ? this._splatN++ : 0;
          e._showAt = hits[Math.min(n, last)];
          e._life0 = e.life;
        } else if (foeAt && e.entity === pl) { e._showAt = foeAt; e._life0 = e.life; }
      }
      if (e.breakCue && e.breakCue.delay == null && e.type === 'projectile') {
        e.breakCue.delay = Math.max(0, e._showAt - now) + shotContactMs(e);
      }
      if (e._showAt > now) e.life = e._life0;   // held: it doesn't age until shown
      else if ((e._launchSerial || (e.type === 'classAttack' && e._life0)) && !e._launched) {
        e._launched = true;
        e.life = e._life0;
        if (e.follows) {
          // Release can move the first shot's endpoint with a walking foe.
          // Start the next segment at that same pixel and projection row.
          const first = e.follows;
          // Pop Quiz and ricochets travel on to a different foe. Only the origin moves.
          if (e.kind !== 'quiz_paper' && !e.ricochet) { e.ex += first.ex - e.x; e.ey += first.ey - e.y; }
          e.x = first.ex; e.y = first.ey;
          if (first._launchRow !== undefined) e._launchRow = first.ey + 20 - (first.targetOffsetY || 0);
          if (first._pointBlank && e.gun === 'rifle') {
            // The barrel already passed the contact. Start the visible
            // portion at its tip while retaining the true piercing range.
            e.x = first.x; e.y = first.y;
            e._launchRow = first._launchRow;
          }
          e.follows = null;
        }
        if (e.type === 'projectile' && e.fromCaster) this._queueShotHand?.(e);
      }
      // A blow folded into a number already up (game.js addHitsplat) pops it
      // again on its own strike: otherwise the swing showed no number of its
      // own, which read as a miss.
      if (e.bumps !== e._bumpSeen) {
        e._bumpSeen = e.bumps;
        e._bumpAt = fresh && !clock.blowOffhand && e.type === 'hitsplat' && e.entity === clock.blowAim?.target
          ? hits[0] : foeAt && e.entity === pl ? foeAt : now;
      }
    }
    for (const p of game.particles) {
      if (p._showAt === undefined) {
        p._showAt = p.strike ? strikeAt(p.strike) : fresh && !clock.blowOffhand ? clock.firstHitAt : foeAt;
        if (p.strike) p.strike = null;
        if (p._showAt) { p._life0 = p.life; p._x0 = p.x; p._y0 = p.y; p._vy0 = p.vy; }
      }
      if (p._showAt > now) { p.life = p._life0; p.x = p._x0; p.y = p._y0; p.vy = p._vy0; }
    }
    game.cfx?.armFresh?.(fresh && !clock.blowOffhand ? clock.firstHitAt - now : this._foeWait,
      (strike) => strikeAt(strike) - now, effectDt);
  }
  /** A foe's hit flash, held back to the strike of the blow that dealt it. */
  _heldHurt(n, now) {
    const hit = n._hurtStrike;
    if (hit) {
      // If all effects were dropped, the original flinch timer still
      // bounds the wait for the first contact.
      if (hit.next != null && now >= hit.at + HURT_MS) {
        hit.at = hit.next;
        hit.next = null;
      }
      if (hit.at != null) {
        if (now < hit.at) return 0;
        if (now < hit.at + HURT_MS) return HURT_MS - (now - hit.at);
      }
      if (hit.pending && n.hurt > 0) return 0;
      n._hurtStrike = null;
    }
    const clock = n.hurt > 0 ? strikeClock(this.game) : null;
    if (clock?.blowAim?.target !== n || clock.blowOffhand) return n.hurt;
    const t = clock.firstHitAt;
    return now < t ? 0 : Math.min(HURT_MS, n.hurt + (t - clock.blowAt));
  }

  // Called on the first visible frame only, before the actor queue paints.
  // All arrows in a fan use the same hand and keep their own destinations.
  _queueShotHand(e) {
    // Censers and ground-targeted spells already have their own origins.
    const bolt = e.kind === 'bolt' && !e.censer && e.el !== 'judgement' && e.el !== 'sanctuary';
    if (!e.fromCaster || (!bolt && !BALLISTIC_SHOTS.has(e.kind)) || !e.shotHand) return;
    const hands = this._shotHands ||= { main: {}, off: {}, shots: [] };
    // Several damage rolls can share a single animated hand release.
    const hand = hands[e.shotHand];
    if (e.gun && hand.soundSerial !== e._launchSerial) {
      hand.soundSerial = e._launchSerial;
      if (!this.game.skipPresentation && !this.game.backgroundProgress) this.game.bus.emit('sfx', `atk:${e.gun}`);
    }
    hands[e.shotHand].want = e._launchSerial;
    hands.shots.push(e);
  }

  _drawProjectiles(ox, oy, calm = !motionOK(this.game)) {
    const { ctx, game } = this;
    const pj = this._pj, vw = this._vw, vh = this._vh;
    const accents = !game.lowFx && !game.fxTrim && !this._combatBusy;
    for (const e of game.effects) {
      const type = e.type;
      // Hitsplats, ground effects and other passes share this list. Only the
      // effects painted here need a projection and a class accent.
      if (!PAINTED_COMBAT_EFFECTS.has(type) || e._showAt > this._now || e._pointBlank) continue;
      if (type === 'awakening') {
        const caster = e.path === 2 || (e.x === e.ex && e.y === e.ey) ? game.player?.renderCenter?.() : null;
        drawAwakening(ctx, e, ox, oy, pj, !accents, calm, caster);
        continue;
      }
      if (type === 'blast') {
        if (accents && e.primary !== false) drawBossBlastSparks(ctx, e, ox, oy, pj, calm);
        continue;
      }
      if (type === 'classAttack') {
        // A guard or cast belongs to the hero even when they keep walking.
        // The impact stays at the place the skill reached.
        const caster = e.stage !== 'hit' ? game.player?.renderCenter?.() : null;
        if (e.shot && !e.area) {
          e.x = e.shot.ex;
          e.y = e.shot.ey;
          e.shot = null;
        }
        const x = (caster?.x ?? e.x) - ox;
        const y = (caster ? caster.y - (e.stage === 'support' ? 2 : 9) : e.y) - oy;
        if (!caster && combatBoxOff(pj, y + 20, vw, vh, x - 96, y - 96, x + 96, y + 96)) continue;
        if (pj) applyRow(ctx, pj, y + 20);
        drawClassAttack(ctx, e, x, y, fxProgress(e), !accents, calm);
        continue;
      }
      const projectile = type === 'projectile';
      const profession = projectile && isProfessionShot(e);
      if (profession) trackProfessionShotTarget(e);
      const spell = projectile && isSpellShot(e);
      const row = pj && !spell && type !== 'swipe' ? this._fxRow(e, oy, pj) : 0;
      const volley = type === 'shadowVolley';
      if (volley || (projectile && BALLISTIC_SHOTS.has(e.kind))) {
        // Include the complete path, its lift, the body and the trail. A shot
        // can cross the view even when both ends sit outside it.
        const pad = volley || e.shadowClone ? 80 : 40;
        if (combatBoxOff(pj, row, vw, vh, Math.min(e.x, e.ex) - ox - pad,
          Math.min(e.y, e.ey) - oy - pad - (e.arc || 0), Math.max(e.x, e.ex) - ox + pad, Math.max(e.y, e.ey) - oy + pad)) continue;
        const mirror = !!e.shadowClone && e.shadowClone === game.stackBuffs?.shadow_clone && game.shadowCloneActive?.();
        if (volley || mirror) {
          drawShadowVolley(ctx, e, ox, oy, pj, this._shadowHands, calm, accents, mirror);
        }
        if (volley) continue;
      } else if (type === 'slash' || type === 'ring' || type === 'roundImpact') {
        const x = e.x - ox, y = e.y - oy;
        const pad = type === 'ring' ? Math.max(e.r0, e.r1) + 5 : 36;
        if (combatBoxOff(pj, row, vw, vh, x - pad, y - pad, x + pad, y + pad)) continue;
      }
      if (pj && !spell && type !== 'swipe') applyRow(ctx, pj, row);
      if (type === 'roundImpact') {
        drawRoundImpact(ctx, e, fxProgress(e), e.x - ox, e.y - oy, accents, calm);
        continue;
      }
      const accent = accents && e.jobClass ? classAccent(e.jobClass) : null;
      if (e.type === 'classfx') { drawClassEffect(ctx, e, ox, oy, accents); continue; }
      if (e.type === 'slash' && e.thrust) {
        // A spear's thrust: a bright straight streak driving through the target
        // along the line of the attack, shooting forward as it fades.
        const t = fxProgress(e), a = fxFade(t);
        ctx.save();
        ctx.translate(e.x - ox, e.y - oy);
        ctx.rotate(e.ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.strokeStyle = e.color;
        const head = -10 + (1 - (1 - t) ** 2) * 26, tail = head - 22 * (1 - t * 0.6);
        if (accent) {
          // Daylit ground stays visible through the class paint, while the
          // additive core on top still reads as the hit or critical glow.
          ctx.globalCompositeOperation = 'source-over';
          ctx.beginPath(); ctx.moveTo(tail + 6, 0); ctx.lineTo(head, 0);
          strokeAccent(ctx, accent, 7 - t * 4, a * 0.35);
          ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = e.color;
        }
        ctx.globalAlpha = a * 0.9; ctx.lineWidth = 3 - t * 1.6;
        ctx.beginPath(); ctx.moveTo(tail, 0); ctx.lineTo(head, 0); ctx.stroke();
        if (accent && !calm) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = accent.light; ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(tail, -5); ctx.lineTo(head - 3, -2);
          ctx.moveTo(tail + 6, 5); ctx.lineTo(head - 4, 2);
          ctx.stroke();
          contactGlint(ctx, head, 0, 7 - 4 * t, accent.colour, a);
        }
        if (!accent) {
          ctx.globalAlpha = a * 0.35; ctx.lineWidth = 7 - t * 4;
          ctx.beginPath(); ctx.moveTo(tail + 6, 0); ctx.lineTo(head, 0); ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        continue;
      }
      if (e.type === 'slash') {
        // A crescent arc sweeping through the swing, fading as it goes.
        const t = 1 - e.life / e.maxLife;
        ctx.save();
        ctx.translate(e.x - ox, e.y - oy);
        ctx.rotate(e.ang + (calm ? 0 : e.dir * (t - 0.5) * 2.1));
        if (accent && !calm) {
          bladeSweep(ctx, accent, t, e.dir);
          ctx.restore();
          continue;
        }
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        if (accent) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.beginPath(); ctx.arc(0, 0, 13, -0.55, 0.55);
          strokeAccent(ctx, accent, 7 - t * 4, (1 - t) * 0.35);
          ctx.globalCompositeOperation = 'lighter';
        }
        ctx.strokeStyle = e.color;
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.lineWidth = 3.2 - t * 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 13, -0.8, 0.8); ctx.stroke();
        if (!accent) {
          ctx.globalAlpha = (1 - t) * 0.35; ctx.lineWidth = 7 - t * 4;
          ctx.beginPath(); ctx.arc(0, 0, 13, -0.55, 0.55); ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        continue;
      }
      if (e.type === 'cleave') { this._drawCleave(e, ox, oy, accent, accents); continue; }
      if (e.type === 'swipe') {
        // Brawler crit: three claw-like swipe marks raked across the monster,
        // drawn in quickly one after another, then fading.
        const c = effectCenter(e.entity, this._effectPoint ||= {});
        const x = c.x - ox, y = c.y - oy - 8;
        const swipeRow = e.entity.renderCenter ? y + 20 : pj?.fcy;
        if (combatBoxOff(pj, swipeRow, vw, vh, x - 28, y - 28, x + 28, y + 28)) continue;
        if (pj) applyRow(ctx, pj, swipeRow);
        const t = 1 - e.life / e.maxLife;
        const size = e.mega ? 0.95 : 0.75;   // the Brawler's crit swipe marks, kept small too
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.75 + e.ang);
        ctx.scale(size, size);
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const draw = Math.max(0, Math.min(1, (t - i * 0.08) / 0.18));   // each mark sweeps in after the last
          if (draw <= 0) continue;
          const fade = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
          const y = (i - 1) * 7, len = 30 - Math.abs(i - 1) * 6;
          const x0 = -len / 2, x1 = x0 + len * draw;
          ctx.beginPath(); ctx.moveTo(x0, y - 2); ctx.quadraticCurveTo((x0 + x1) / 2, y + 3, x1, y + 2);
          if (accent) strokeAccent(ctx, accent, 8.4, fade * 0.52);
          ctx.globalAlpha = fade;
          ctx.strokeStyle = e.mega ? '#ff1010' : '#c8161b'; ctx.lineWidth = 3.5; ctx.stroke();
          ctx.strokeStyle = '#5a0505'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x0 + 2, y - 1); ctx.quadraticCurveTo((x0 + x1) / 2, y + 3.5, x1 - 1, y + 2.5); ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
        continue;
      }
      if (e.type === 'lash') {
        // A Dancer's whip crack: a wavy line that snaps out to the target, then fades.
        const t = 1 - e.life / e.maxLife;
        const reach = Math.min(1, t * 3);
        const x0 = e.x - ox, y0 = e.y - oy, dx = (e.ex - e.x) * reach, dy = (e.ey - e.y) * reach;
        const len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
        ctx.save();
        ctx.globalAlpha = 1 - t * t;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0);
        for (let i = 1; i <= 12; i++) {
          const f = i / 12, amp = Math.sin(f * Math.PI) * 6 * (1 - t) * Math.sin(f * 9 - t * 20);
          ctx.lineTo(x0 + dx * f + nx * amp, y0 + dy * f + ny * amp);
        }
        if (accent) strokeAccent(ctx, accent, 6.5, (1 - t * t) * 0.58);
        ctx.globalAlpha = 1 - t * t;
        ctx.strokeStyle = '#22304A'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = e.color; ctx.lineWidth = 2; ctx.stroke();
        if (reach >= 1 && t < 0.6) {   // the crack at the tip
          if (accent && !calm) {
            contactGlint(ctx, e.ex - ox, e.ey - oy, 10 * (1 - t), accent.colour, 1 - t * t);
            ctx.restore();
            continue;
          }
          ctx.fillStyle = '#FFE89A';
          ctx.beginPath();
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 2.5 : 7 * (1 - t); ctx.lineTo(e.ex - ox + Math.cos(a) * r, e.ey - oy + Math.sin(a) * r); }
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        continue;
      }
      if (e.type === 'trailFind') {
        // Paint the rare find over the source without changing its stock,
        // footprint or respawn. Its notice and saved visit outlast the glow.
        if (!e.image && typeof Image !== 'undefined') {
          e.image = new Image();
          e.image.src = e.guestId ? trailArt('guest', e.guestId) : trailArt('find', e.findId);
        }
        if (e.image?.complete && e.image.naturalWidth) {
          const t = fxProgress(e);
          const lift = calm ? 0 : 5 * Math.sin(t * Math.PI);
          ctx.save();
          ctx.globalAlpha *= Math.min(1, t * 12, (1 - t) * 5);
          ctx.drawImage(e.image, e.x - ox - 32, e.y - oy - 61 - lift, 64, 64);
          ctx.restore();
        }
        continue;
      }
      if (e.type === 'ring') {
        // A celebratory burst ring (level ups): gold band inside a navy ink line.
        const t = 1 - e.life / e.maxLife, ease = 1 - (1 - t) * (1 - t);
        const r = e.r0 + (e.r1 - e.r0) * ease;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = '#22304A'; ctx.lineWidth = 5 * (1 - t) + 1.5;
        ctx.beginPath(); ctx.arc(e.x - ox, e.y - oy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = e.color; ctx.lineWidth = 3 * (1 - t) + 0.8;
        ctx.beginPath(); ctx.arc(e.x - ox, e.y - oy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        continue;
      }
      if (e.type === 'lootfly') {
        // Loot hops up off the ground (a quick pop, bigger for a moment), then
        // arcs into your pack, shrinking as it goes. It homes on where you are
        // now, so it never lands where you stood when you've walked on.
        if (!e._fx) { e._fx = true; pickupFx(game, e); }   // rare and up sparkle where they lay (combatfx.js)
        const t = 1 - e.life / e.maxLife;
        const ease = smooth(t);
        const pc = game.player.renderCenter();
        const ex = pc.x, ey = pc.y - 10;
        const x = e.x + (ex - e.x) * ease - ox;
        const y = e.y + (ey - e.y) * ease - oy - (calm ? 0 : arcUp(t) * 26);
        const img = itemIconImage(e.id);
        const s = 20 * (1 + (calm ? 0 : 0.22 * arcUp(t / 0.36)) - 0.55 * seg(t, 0.18, 1));
        const rar = RARITY[e.rarity];
        if (rar && rar.rank > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.5 * (1 - t);
          ctx.fillStyle = rar.color;
          ctx.beginPath(); ctx.arc(x, y, s * 0.7, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (img && img.complete && img.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = t > 0.85 ? (1 - t) / 0.15 : 1;
          // A borrowed sticker's tint, baked once (filteredart.js) rather than set on this canvas each frame.
          const pic = filteredArt(img, img.tint);
          if (img.tint && !pic) ctx.filter = img.tint;
          ctx.drawImage(pic || img, x - s / 2, y - s / 2, s, s);
          ctx.restore();
        } else {
          ctx.fillStyle = '#F5B82E'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.3); ctx.fill();
        }
        continue;
      }
      if (!projectile) continue;
      const options = this._shotOptions ||= { targetTracked: true };
      options.calm = calm; options.detail = accents; options.accent = accent;
      options.ox = ox; options.oy = oy;
      if (!spell) {
        options.pose = null;
        options.rodTip = this._rodTip; options.hand = this._professionHand;
        drawFlight(ctx, e, shotFlightProgress(e), options);
        continue;
      }
      const t = fxProgress(e);
      // The bolt waits in the censer until it's flung, then flies from it (censerSwing.js).
      const cz = censerBolt(e, t, game, this._now, ox, oy);
      if (cz && cz.t < 0) continue;
      const shot = cz?.e ?? e, phase = cz?.t ?? t;
      const pose = spellPose(shot, phase, this._spellPose || (this._spellPose = {}));
      if (pj) applyRow(ctx, pj, pose.row - oy);
      options.pose = pose;
      options.game = game;
      drawFlight(ctx, shot, phase, options);
    }
  }

  /** The flat row an effect is drawn at while tilted: the foe or hero it is
   *  on, or where a shot (or a whip's middle) has got to. */
  _fxRow(e, oy, pj) {
    if (e.type === 'roundImpact') return e.y + 20 - (e.targetOffsetY || 0) - oy;
    if (e.entity?.renderCenter && e.type !== 'projectile') return e.entity.renderCenter(this._effectPoint ||= {}).y + 12 - oy;
    if (e.ey !== undefined && e.y !== undefined) {
      const t = e.type === 'lash' ? 0.5 : e.type === 'projectile' ? shotFlightProgress(e) : fxProgress(e);
      if (e._launchRow !== undefined) {
        const endRow = e.ey + 20 - (e.targetOffsetY || 0);
        return e._launchRow + (endRow - e._launchRow) * t - oy;
      }
      return e.y + (e.ey - e.y) * t - oy;
    }
    return e.y !== undefined ? e.y - oy : pj.fcy;
  }

  _drawMeal({ img }, x, y, k, still) {
    const { ctx } = this;
    const lift = still ? 0 : 7 * (1 - (1 - Math.min(1, k * 4)) ** 2);
    const cy = y - 24 - lift;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, (1 - k) * 5);
    ctx.fillStyle = '#283e44';
    ctx.beginPath(); ctx.ellipse(x, cy + 7, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8dfb0';
    ctx.beginPath(); ctx.ellipse(x, cy + 6, 10.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    if (img?.complete && img.naturalWidth) drawFx(ctx, img, x, cy - 2, 24);
    const steam = fxLoop('particle', 'steam', 0, 0, 0, still ? .3 : k);
    if (steam) {
      ctx.globalAlpha *= .8 * (1 - k);
      drawFx(ctx, steam, x + 3, cy - 13 - (still ? 0 : k * 12), 18);
    }
    ctx.restore();
  }

  _drawParticles(ox, oy, sprites, effects) {
    const { ctx, game } = this;
    let particles = game.particles;
    if (!particles?.length) return;
    const pj = this._pj;
    const width = this._vw || game.camera.viewW, height = this._vh || game.camera.viewH;
    // Ambient dust and extra sparks can crowd the frame. Combat impacts,
    // projectile cues and status effects are drawn in their own passes.
    const limit = game.graphicsProfile === 'battery' || game.desktopEco ? 12
      : game.lowFx || game.performanceDepth || game.autoRenderStep >= 1 ? PERFORMANCE_PARTICLE_LIMIT
      : game.fxTrim || game.graphicsProfile === 'automatic' ? TRIM_PARTICLE_LIMIT
      : game.desktopDisplay && game.graphicsProfile !== 'ultra' ? 72 : particles.length;
    if (this._combatBusy && particles.length > Math.min(limit, 48)) {
      particles = this._clarity.select(particles, Math.min(limit, 48), this._now, game, ox, oy, width, height);
    }
    const first = Math.max(0, particles.length - limit);
    const sparks = effects && this._clarity.sparks(effects, ctx, particles, first, this._now, ox, oy, width, height, pj);
    if (particles.length - first < 18) sprites = null;
    for (let i = first; i < particles.length; i++) {
      const p = particles[i];
      if (sparks && p._impactSpark && p.add && !p.art) continue;
      if (p._showAt > this._now) continue;   // waiting for the weapon to land
      const x = p.x - ox, y = p.y - oy, margin = 16 + p.size * 4;
      if (x < -margin || y < -margin || x > width + margin || y > height + margin) continue;
      if (pj) applyRow(ctx, pj, y);
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      // Painted leaves, petals, dust puffs and embers (fxart.js), once loaded.
      const art = p.art && (p.art.startsWith('dust') ? fxTinted(`particle-${p.art}`, p.color) : fxImage(`particle-${p.art}`));
      if (art) {
        // The sticker carries its own glow.
        ctx.save(); ctx.translate(x, y);
        if (p.shape === 'leaf') {
          // Tumbling: turn with the spin and squash one axis to fake a flip.
          ctx.rotate(p.rot || 0);
          ctx.scale(1, Math.abs(Math.cos((p.rot || 0) * 1.7)) * 0.8 + 0.2);
          drawFx(ctx, art, 0, 0, p.size * 5, false, sprites);
        } else if (p.art.startsWith('dust')) {
          ctx.globalAlpha = a * 0.7;   // soft, and swelling as it fades
          drawFx(ctx, art, 0, 0, p.size * (4 + (1 - a) * 2), false, sprites);
        } else drawFx(ctx, art, 0, 0, p.size * 3, false, sprites);
        ctx.restore();
        continue;
      }
      sprites?.flush();
      if (p.add) ctx.globalCompositeOperation = 'lighter';
      if (p.shape === 'ore-chip') {
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot);
        const s = p.size;
        ctx.beginPath(); ctx.moveTo(-s, .4 * s); ctx.lineTo(-.36 * s, -.86 * s);
        ctx.lineTo(.86 * s, -.52 * s); ctx.lineTo(.55 * s, .82 * s); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = '#22304a'; ctx.lineWidth = .65; ctx.stroke();
        ctx.strokeStyle = '#d2b992';
        ctx.beginPath(); ctx.moveTo(-.37 * s, -.58 * s); ctx.lineTo(.55 * s, -.36 * s); ctx.stroke();
        ctx.restore();
      } else if (p.shape === 'confetti' || p.shape === 'leaf') {
        // Flat pieces that tumble: squash one axis with the spin to fake a flip.
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot || 0);
        ctx.scale(1, Math.abs(Math.cos((p.rot || 0) * 1.7)) * 0.8 + 0.2);
        if (p.shape === 'leaf') { ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.7, 0, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.size, -p.size * 0.6, p.size * 2, p.size * 1.2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      if (p.add) ctx.globalCompositeOperation = 'source-over';
    }
    sprites?.flush();
    ctx.globalAlpha = 1;
    if (pj) applyScreen(ctx, pj);
  }

  /** Something stands on tile (tx, ty): where the terrace in front of it
   *  (row ty + 1) rises above it, that terrace's lip is drawn again over it
   *  (sorted between the two rows), so its feet go behind the edge as they
   *  should. Once per tile a frame, and only where something stands. */
  _rimOcclude(drawables, tx, ty, ox, oy) {
    const rel = this.game.world?.relief, seen = this._rimSeen, rim = this._rim || (this._rim = {});
    for (let x = tx - 1; x <= tx + 1; x++) {
      const k = (ty + 1) * rel.w + x;
      if (seen.has(k) || !rimOver(rel, x, ty + 1, rim)) continue;
      seen.add(k);
      const X = x * TILE, top = rim.top, bot = rim.bot, sortY = ty + 0.95;
      drawables.push({ sortY, z: 0, rim: true, lift: sortY * TILE + 12 - bot, draw: () => this._drawRimStrip(X, top, bot, ox, oy) });
    }
  }

  /** Copy a tile-wide strip of baked ground (flat px X.., top..bot) back over the scene. */
  _drawRimStrip(X, top, bot, ox, oy) {
    if (this._islandFrame) {
      const { ctx, _terrainPj: pj } = this;
      const canvas = this.island.canvas;
      const sx = canvas.width / this.canvas.width, sy = canvas.height / this.canvas.height;
      const D = pj.D;
      const point = this._rimPoint ||= {};
      const x = X - ox;
      const y0 = Math.max(0, Math.round(projectFlat(pj, x, top - oy, point).y * D));
      const y1 = Math.min(this.canvas.height, Math.round(projectFlat(pj, x, bot - oy, point).y * D));
      if (y1 <= y0) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const step = pj.tilt > 0 ? 3 : y1 - y0;
      for (let y = y0; y < y1; y += step) {
        const height = Math.min(step, y1 - y);
        const row = projectFlat(pj, x, top - oy + ((y + height / 2 - y0) / (y1 - y0)) * (bot - top), point);
        const left = Math.max(0, Math.round(row.x * D));
        const right = Math.min(this.canvas.width, Math.round((row.x + TILE * row.s) * D));
        const width = right - left;
        if (width > 0) ctx.drawImage(canvas, left * sx, y * sy, width * sx, height * sy, left, y, width, height);
      }
      ctx.restore();
      return;
    }
    const span = TERRAIN_CHUNK * TILE, cx = Math.floor(X / span), chunks = this.terrainCanvas?.chunks;
    if (!chunks) return;
    for (let y = top; y < bot;) {
      const cy = Math.floor(y / span), end = Math.min(bot, (cy + 1) * span);
      const cv = chunks.get(cx + ',' + cy);
      if (cv && !cv.fxJob) this.ctx.drawImage(cv, X - cx * span, y - cy * span, TILE, end - y, X - ox, y - oy, TILE, end - y);
      y = end;
    }
  }

  // Bake all static terrain (everything but the animated water surface) to a
  // full-world offscreen canvas. Returns null in headless/no-DOM environments.
  /** The chunked terrain cache: a map of baked chunks, or null without a DOM. */
  _buildTerrainCache() {
    if (typeof document === 'undefined' || !document.createElement) return null;
    return { chunks: new Map(), order: [] };
  }

  /** Bake one TERRAIN_CHUNK x TERRAIN_CHUNK tile chunk to its own canvas. */
  _bakeChunk(cx0, cy0, ahead = false) {
    const w = this.game.world;
    let cnv, g;
    try {
      cnv = document.createElement('canvas');
      cnv.width = TERRAIN_CHUNK * TILE;
      cnv.height = TERRAIN_CHUNK * TILE;
      g = cnv.getContext('2d');
    } catch { return null; }
    if (!g) return null;
    const tx0 = cx0 * TERRAIN_CHUNK, ty0 = cy0 * TERRAIN_CHUNK;
    const tx1 = Math.min(w.width, tx0 + TERRAIN_CHUNK), ty1 = Math.min(w.height, ty0 + TERRAIN_CHUNK);
    const fx = this.tfx || (this.tfx = new TerrainFx());
    if (ahead) cnv.baseJob = this._paintTileRows(g, tx0, ty0, tx1, ty1);
    else this._paintTiles(g, tx0, ty0, tx1, ty1);
    // Soft edges between grounds, small ground details, contact shadows and
    // the water's extras (terrainfx.js), baked into the chunk once.
    // It runs a few rows at a time over the next frames (see _polishChunk).
    cnv.fx = null;
    const fill = (sg, t) => this._groundFill(sg, t);
    const opts = { low: !!this.game.lowFx, paintEdgeMaterial: (sg, t, x, y, sx, sy) => {
      if (t === TERRAIN.STONE) this._groundTile(sg, t, x, y, sx, sy, TILE);
    } };
    cnv.fxJob = fx.bakeSteps(g, w, tx0, ty0, tx1, ty1, fill, opts);
    // Raised ground (relief.js) goes on last, over the finished flat ground.
    if (reliefTouches(w.relief, tx0, ty0 - 1, tx1, ty1 + RELIEF_SPILL)) cnv.fxJob = this._reliefSteps(cnv.fxJob, g, tx0, ty0, tx1, ty1, fill, opts);
    return cnv;
  }

  /** A chunk's polish, then its raised ground: the flat rows just below it
   *  are baked too (a strip of their own) for its lowest hills to rise from. */
  *_reliefSteps(job, g, tx0, ty0, tx1, ty1, fill, opts) {
    const value = yield* job;
    const w = this.game.world, sy1 = Math.min(w.height, ty1 + RELIEF_SPILL);
    let spill = null;
    if (sy1 > ty1 && reliefTouches(w.relief, tx0, ty1, tx1, sy1)) {
      try {
        spill = document.createElement('canvas');
        spill.width = (tx1 - tx0) * TILE; spill.height = (sy1 - ty1) * TILE;
        const sg = spill.getContext('2d');
        this._paintTiles(sg, tx0, ty1, tx1, sy1);
        yield* this.tfx.bakeSteps(sg, w, tx0, ty1, tx1, sy1, fill, opts);
      } catch { spill = null; }
    }
    bakeRelief(g, spill, w.relief, w, tx0, ty0, tx1, ty1, !!this.game.lowFx);
    return value;
  }

  /** Paint tiles [tx0, tx1) x [ty0, ty1) of flat ground into `g` (its origin at tx0, ty0). */
  _paintTiles(g, tx0, ty0, tx1, ty1, originY = ty0) {
    const w = this.game.world, fx = this.tfx;
    for (let y = ty0; y < ty1; y++) {
      for (let x = tx0; x < tx1; x++) {
        const t = w.terrainAt(x, y);
        const sx = (x - tx0) * TILE, sy = (y - originY) * TILE;
        // Water's painted texture is baked here too: the animated layer over it
        // (_drawWaterOverlay) then only adds the ripples and foam.
        if (!this._groundTile(g, t, x, y, sx, sy)) {
          const base = TERRAIN_RGB[t] || TERRAIN_RGB[TERRAIN.GRASS];
          const h = hash(x, y), j = t === TERRAIN.WATER ? 0 : (h - 0.5) * 10;
          g.fillStyle = `rgb(${clamp8(base[0] + j)},${clamp8(base[1] + j)},${clamp8(base[2] + j)})`;
          g.fillRect(sx, sy, TILE + 1, TILE + 1);
          if (t !== TERRAIN.WATER) this._tileDetail(g, t, x, y, sx, sy, h);
        }
        paintGroundWash(g, w, t, x, y, sx, sy);
        if (t === TERRAIN.WATER) fx.waterDepth.drawBed(g, w, x, y, sx, sy);
        if (t === TERRAIN.STONE && !naturalStone(w, x, y)) this._tileEdges(g, w, t, x, y, sx, sy);
      }
    }
  }

  *_paintTileRows(g, tx0, ty0, tx1, ty1) {
    for (let y = ty0; y < ty1; y++) {
      this._paintTiles(g, tx0, y, tx1, y + 1, ty0);
      yield;
    }
  }

  /** Keep unfinished pre-bakes off the screen until every base row is painted. */
  _baseChunkUntil(cv, end) {
    while (cv.baseJob && performance.now() < end) if (cv.baseJob.next().done) cv.baseJob = null;
    return !cv.baseJob;
  }

  /** Carry on a chunk's polish bake for up to `ms` milliseconds; true once it's done. */
  _polishChunk(cv, ms) {
    const end = performance.now() + ms;
    if (!this._baseChunkUntil(cv, end)) return false;
    if (!cv.fxJob) return true;
    if (performance.now() >= end) return false;
    try {
      let r;
      do r = cv.fxJob.next(); while (!r.done && performance.now() < end);
      if (!r.done) return false;
      cv.fx = r.value;
    } catch (err) { console.warn('terrain polish skipped', err); }
    cv.fxJob = null;
    return true;
  }

  /** The fill for ground type t: its painted texture as a repeating pattern, or its plain colour. */
  _groundFill(g, t) {
    const tex = this.groundTex;
    if (tex?.ready && (tex.image ? GROUND_TEX[t] : tex[t] && tex[t].naturalWidth !== 0) && g.createPattern) {
      const pats = this._groundPats || (this._groundPats = {});
      const p = pats[t] || (pats[t] = g.createPattern(tex.image ? portSwatch(tex, portCell(this.game.world, t)) : tex[t], 'repeat'));
      if (p) return p;
    }
    const c = TERRAIN_RGB[t] || TERRAIN_RGB[TERRAIN.GRASS];
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  _chunk(cx, cy, ahead = false) {
    const cache = this.terrainCanvas;
    // Low graphics bakes a lighter scatter: re-bake when it's switched (or new ground art arrives).
    const sig = (this.tfx ||= new TerrainFx()).signature(this.game.lowFx);
    if (cache.sig !== sig) { if (cache.sig !== undefined) clearTerrain(cache); cache.sig = sig; }
    const k = cx + ',' + cy;
    let cv = cache.chunks.get(k);
    if (!cv) {
      if (ahead && cache.order.length >= TERRAIN_CHUNK_CAP) {
        const live = this._warmCanvasView?.visible;
        const index = cache.order.findIndex(key => !live?.has(key) && cache.chunks.get(key).warmPass !== cache.warmPass);
        if (index < 0) return null;
        retireChunk(cache, index);
      }
      cv = this._bakeChunk(cx, cy, ahead);
      if (!cv) return null;
      cache.chunks.set(k, cv);
      cache.order.push(k);
    } else if (!ahead) {
      this._baseChunkUntil(cv, Infinity);
    }
    return cv;
  }

  /** Blit and polish the visible terrain. Save look-ahead for the frame's end. */
  _drawTerrainChunks(ox, oy, vw, vh) {
    const { ctx, game } = this;
    const span = TERRAIN_CHUNK * TILE;
    const scale = ctx.getTransform?.()?.a || 1;
    const maxCx = Math.ceil(game.world.width / TERRAIN_CHUNK) - 1, maxCy = Math.ceil(game.world.height / TERRAIN_CHUNK) - 1;
    const c0x = Math.max(0, Math.floor(ox / span)), c1x = Math.min(maxCx, Math.floor((ox + vw) / span));
    const c0y = Math.max(0, Math.floor(oy / span)), c1y = Math.min(maxCy, Math.floor((oy + vh) / span));
    const view = this._warmCanvasView ||= {};
    reserveTerrain(this.terrainCanvas, view, c0x, c0y, c1x, c1y);
    // The island renderer reuses its shoreline list between frames. Keep
    // that list intact if a canvas frame is needed during a context change.
    if (this._visChunks === this.islandWater?.inView) this._visChunks = null;
    const vis = this._visChunks ||= [];
    vis.length = 0;
    for (let cy = c0y; cy <= c1y; cy++) {
      for (let cx = c0x; cx <= c1x; cx++) {
        const cv = this._chunk(cx, cy);
        if (!cv) continue;
        vis.push(cv);
        // Copy only the part of the chunk that's on screen.
        const wx = cx * span, wy = cy * span;
        const sx = Math.max(0, ox - wx), sy = Math.max(0, oy - wy);
        const sw = Math.min(span, ox + vw - wx) - sx, sh = Math.min(span, oy + vh - wy) - sy;
        if (sw <= 0 || sh <= 0) continue;
        // Share the same pixel edge with the next chunk so neither blit leaves
        // a sliver of the background showing through at a fractional scale.
        const x = wx + sx - ox, y = wy + sy - oy;
        const left = Math.round(x * scale), top = Math.round(y * scale);
        const right = Math.round((x + sw) * scale), bottom = Math.round((y + sh) * scale);
        ctx.drawImage(cv, sx, sy, sw, sh, left / scale, top / scale, (right - left) / scale, (bottom - top) / scale);
      }
    }
    view.ready = false;
    const allowance = game.desktopEco ? 1 : game.lowFx || game.fxTrim ? 2 : 3;
    const end = performance.now() + Math.min(allowance, 200 / (game.worldFrameTarget || 120));
    for (const cv of vis) if (cv.fxJob && !this._polishChunk(cv, end - performance.now())) return;
    view.ready = true;
  }

  _warmCanvasRoute(vw, vh, destination, end) {
    const { ready, full, c0x, c0y, c1x, c1y } = this._warmCanvasView;
    if (!ready || full) return;
    // A long route cannot evict the earlier part of itself on the same
    // pass, then rebuild those same chunks on every subsequent frame.
    this.terrainCanvas.warmPass = (this.terrainCanvas.warmPass || 0) + 1;
    if (destination && this._warmCanvasAround(destination, vw, vh, end)) return;
    for (const point of this._lookAhead()) if (this._warmCanvasAround(point, vw, vh, end)) return;
    // Preparing a ring larger than the cache repeatedly evicts the opposite
    // edge of an ultrawide view. Only warm complete rings that fit.
    if (destination || this.game.fxTrim || (c1x - c0x + 3) * (c1y - c0y + 3) > TERRAIN_CHUNK_CAP) return;
    // With no new terrain along the route, prepare the usual surrounding ring.
    for (let cy = c0y - 1; cy <= c1y + 1; cy++) {
      for (let cx = c0x - 1; cx <= c1x + 1; cx++) {
        if (this._warmCanvasChunk(cx, cy, end)) return;
      }
    }
  }

  _warmCanvasChunk(cx, cy, end) {
    const { width, height } = this.game.world;
    if (!this.terrainCanvas || cx < 0 || cy < 0 || cx * TERRAIN_CHUNK >= width || cy * TERRAIN_CHUNK >= height) return false;
    const cached = this.terrainCanvas.chunks.get(`${cx},${cy}`);
    if (cached) cached.warmPass = this.terrainCanvas.warmPass;
    if (cached && !cached.fxJob) return false;
    if (performance.now() >= end) return true;
    const next = cached || this._chunk(cx, cy, true);
    if (next) this._polishChunk(next, end - performance.now());
    return true;
  }

  _warmCanvasAround(point, vw, vh, end) {
    const { world } = this.game;
    const span = TERRAIN_CHUNK * TILE;
    const pj = this._arrivalProjection(vw, vh);
    const centreX = Math.floor(point.x / TERRAIN_CHUNK), centreY = Math.floor(point.y / TERRAIN_CHUNK);
    if (this._warmCanvasChunk(centreX, centreY, end)) return true;
    const { x, y } = arrivalGroundOrigin(world, point, pj, this._warmGroundOrigin ||= {});
    for (let cy = Math.floor(y / span); cy <= Math.floor((y + pj.fh) / span); cy++) {
      for (let cx = Math.floor(x / span); cx <= Math.floor((x + pj.fw) / span); cx++) {
        if (this._warmCanvasChunk(cx, cy, end)) return true;
      }
    }
    return false;
  }

  _warmTravelTile() {
    const { player, world, ui, teleports, waves } = this.game;
    const pending = this._travelPreview;
    if (pending && (!player.alive || pending.world !== world || pending.modal !== ui?.modal || pending.until <= gameNow())) {
      this._travelPreview = null;
    }
    if (!player.alive) return null;
    const action = player.action;
    if (action?.type === 'travelboard' && action.warmArrival) return action.warmArrival;
    const ferry = action?.type === 'ferry' && action.obj?.destination;
    if (ferry) return this.game._nearestFree(ferry.x, ferry.y);
    if (teleports?.cast?.warmArrival) return teleports.cast.warmArrival;
    if (waves && action?.type === 'gate' && action.obj?.objId === 'wave_exit' && waves.active) {
      const at = waves.ret;
      return (at && this.game._nearestFree(at.x, at.y)) || world.respawnPoint;
    }
    if (waves && !waves.active && action?.type === 'gate') return waves.arena.start;
    if (!this._travelPreview) return null;
    if (pending.kind === 'route' && !canPredict(this.game)) return null;
    return routeLanding(world, pending, gameNow());
  }

  _arrivalProjection(vw, vh) {
    return this._terrainPj || this._pj || makeProjection(0, vw, vh, this._warmFlatProjection ||= {});
  }

  _warmWaterDetail() { return this._warmShore ||= this.islandWater.warm.bind(this.islandWater); }

  /** Quiet travel menus can prepare a destination without repainting the world. */
  warmTravelPreview() {
    if (this.three) return;
    const destination = this._warmTravelTile();
    if (!destination) return;
    const { world, camera } = this.game;
    const pj = this._arrivalProjection(camera.viewW, camera.viewH);
    const { fw: vw, fh: vh } = pj;
    const start = performance.now();
    this._warmRouteArt(vw, vh, start, destination, start + 2);
    if (performance.now() - start >= 1.65) return;
    if (this._islandFrame) this.island.warm(world, destination, pj, this._warmWaterDetail());
    else if (this.terrainCanvas && !this._warmCanvasView?.full) {
      this.terrainCanvas.warmPass = (this.terrainCanvas.warmPass || 0) + 1;
      this._warmCanvasAround(destination, vw, vh, start + 2);
    }
  }

  _lookAhead() {
    const p = this.game.player;
    const out = this._warmPoints ||= [];
    if (p.stick && canPredict(this.game)) {
      return this._travelForecast.freeWalk(p, this.game.world, gameNow(), out);
    }
    return routeWarmPoints(p.alive && !p.stick ? p.path : null, out);
  }

  /** Load a few painted bodies and objects per frame, through their draw caches.
   *  Give the landing and its nearest surroundings first use of the budget. */
  _warmRouteArt(vw, vh, frameStart, destination, deadline = Infinity) {
    const { game } = this, { world } = game;
    const trim = game.lowFx || game.fxTrim;
    if (typeof Image === 'undefined' || !world.objectsIn || game.cine?.held ||
        !canWarmTravelArt() || !canStreamArt() || game.batteryFrameRate ||
        game.desktopDisplay?.power === 'saver' || game.heatLevel >= 2) return;
    const forecast = this._travelForecast;
    if (!destination && frameStart < forecast.nextImage) return;
    const start = performance.now(), frameEnd = Math.min(deadline, frameStart + (trim ? 20 : 12));
    if (start >= frameEnd) return;
    const points = !destination && this._lookAhead();
    const point = destination || points[1] || points[0];
    if (!point) { this._routeArt = null; return; }
    const snap = destination ? 1 : 4;
    const x = Math.floor(point.x / snap) * snap, y = Math.floor(point.y / snap) * snap;
    const radius = WARM_ARRIVAL_RADIUS, margin = WARM_ARRIVAL_MARGIN;
    let left = x - Math.min(radius, Math.ceil(vw / (2 * TILE)) + margin), right = 2 * x - left;
    let top = y - Math.min(radius, Math.ceil(vh / (2 * TILE)) + margin), bottom = 2 * y - top;
    if (destination) {
      const pj = this._arrivalProjection(vw, vh);
      const { x: ox, y: oy } = arrivalGroundOrigin(world, point, pj, this._warmArtOrigin ||= {});
      left = Math.max(x - radius, Math.floor(ox / TILE) - margin);
      right = Math.min(x + radius, Math.ceil((ox + pj.fw) / TILE) + margin);
      top = Math.max(y - radius, Math.floor(oy / TILE) - margin);
      bottom = Math.min(y + radius, Math.ceil((oy + pj.fh) / TILE) + margin);
    }
    const id = `${!!destination}:${x},${y}:${left},${top},${right},${bottom}`;
    let job = this._routeArt;
    if (!job || job.world !== world || job.id !== id) {
      const objects = world.objectsIn(left, top, right, bottom, this._warmObjects ||= []);
      const npcs = (destination ? game.npcsNearTile(x, y, radius) : game.nearbyNpcs?.()) || [];
      if (destination) {
        const distance = (o) => Math.max(Math.abs(o.x - x), Math.abs(o.y - y));
        const priority = (o) => distance(o) - (o.def.type === 'transport' || o.def.type === 'ferry' ? 4 : o.def.footprint ? 2 : 0);
        objects.sort((a, b) => priority(a) - priority(b));
        npcs.sort((a, b) => distance(a) - distance(b));
      }
      const zone = world.zoneAt?.(x, y)?.name;
      const landmark = zone && zone !== game.currentZoneName && districtArtwork(zone)?.src;
      game.prioritisePackRegion?.(x, y, objects, travelArtPaths(objects, npcs));
      this._routeArt = job = { id, world, objects, npcs, obj: 0, npc: 0, landmark };
    }
    if (performance.now() >= frameEnd) return;
    if (!destination) forecast.nextImage = frameStart + (trim ? 150 : 75);
    // Share the normal draw caches and decode cap. Each walking slice may
    // queue one picture only. A committed landing can use both slots.
    let requests = trim || !destination ? 1 : 2;
    const end = Math.min(start + 1, frameEnd);
    const decode = !!destination || !trim;
    if (job.landmark) {
      if (warmRegionArt(job.landmark, decode)) requests--;
      job.landmark = null;
    }
    if (job.obj >= job.objects.length && job.npc >= job.npcs.length) return;
    for (let checked = 0; requests && checked < 96 && performance.now() < end; checked++) {
      if (decode && !canWarmTravelArt()) break;
      const o = job.objects[job.obj++];
      if (o && warmObjectArt(o, decode)) requests--;
      const n = requests && (!decode || canWarmTravelArt()) && job.npcs[job.npc++];
      if (n?.alive && !n.siegeBuilding && n.x >= left && n.x <= right && n.y >= top && n.y <= bottom && warmCreatureArt(n.artId || n.npcId, n.def, decode)) requests--;
      if (job.obj >= job.objects.length && job.npc >= job.npcs.length) break;
    }
  }

  _drawWaterOverlay(x0, y0, x1, y1, ox, oy, timeMs, still = false, waterDrop = 0, gpuRipples = false) {
    const { ctx, game } = this;
    const w = game.world;
    const surfaceTime = still ? 0 : timeMs;
    if (gpuRipples && !this.islandWater.hasShore) return true;
    // The shimmer is slow, so redraw it into an offscreen layer ~11 times a
    // second (or when the view crosses a tile) and blit that layer every frame.
    // The shoreline foam (terrainfx.js) is painted into the same layer: drawn
    // straight to the screen it cost two more full-screen blits every frame.
    // Returns true when the foam went in.
    if (typeof document !== 'undefined' && document.createElement) {
      const scale = (ctx.getTransform ? ctx.getTransform().a : 1) || 1;
      // In the adaptive trim, soften only the ripple/foam layer and refresh
      // it less often. The painted ground and hero keep the main canvas's scale.
      const adaptive = game.desktopEco || (game.fxTrim && !game.lowFx);
      const dpr = adaptive ? Math.min(scale, 1) : scale;
      const refreshMs = adaptive ? 260 : 90;
      const cols = x1 - x0 + 1, rows = y1 - y0 + 1, layerWidth = cols * TILE, layerHeight = rows * TILE + waterDrop;
      const wc = this._waterCache || (this._waterCache = { cv: document.createElement('canvas'), t: -1e9 });
      const g = wc.cv.getContext && wc.cv.getContext('2d');
      if (g) {
        // The mesh's still shoreline is ready with its chunk. The Canvas
        // path refreshes even while still so it picks up newly baked foam.
        const expired = (!still || !waterDrop) && timeMs - wc.t >= refreshMs;
        if (wc.terrain !== w.terrain || wc.waterDrop !== waterDrop || wc.gpuRipples !== gpuRipples || wc.x0 !== x0 || wc.y0 !== y0 || wc.cols !== cols || wc.rows !== rows
          || wc.dpr !== dpr || wc.still !== still || expired || timeMs < wc.t) {
          const W = Math.ceil(layerWidth * dpr), H = Math.ceil(layerHeight * dpr);
          // Only the box that holds water or foam is cleared, painted and
          // copied to the screen: away from the sea that is a shoreline's
          // strip, not a full-screen layer redrawn ~11 times a second.
          const old = wc.box, box = (wc.box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
          // The view's width in tiles flickers by one as the camera scrolls and
          // the zoom eases in fights: resizing the layer to fit each time remade
          // it (on a phone, a fresh GPU surface) on most frames of a fight. So it
          // is made a couple of tiles roomier and only remade when too small (or
          // far too big); a new size or scale just wipes it. Only its top-left
          // W x H is ever used.
          const cv = wc.cv;
          if (cv.width < W || cv.height < H || cv.width * cv.height > 2 * W * H) {
            const pad = Math.ceil(2 * TILE * dpr);
            cv.width = W + pad; cv.height = H + pad;
          } else if (wc.W !== W || wc.H !== H || wc.dpr !== dpr) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
          else if (old && old.x1 > old.x0) {
            // A box that reached the layer's right or bottom edge also clears the
            // spare room past it: the quay foam's 1px overlap lands there and,
            // left to build up, would show as a line at the screen's edge (the
            // copy's smoothing reads one pixel past its source) at the world's edge.
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.clearRect(old.x0, old.y0, (old.x1 >= layerWidth ? cv.width / dpr : old.x1) - old.x0, (old.y1 >= layerHeight ? cv.height / dpr : old.y1) - old.y0);
          }
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          wc.any = false;
          if (gpuRipples) {
            this.islandWater.drawBanks(g, x0 * TILE, y0 * TILE - waterDrop, layerWidth, layerHeight, box);
          } else for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              if (w.terrainAt(x, y) !== TERRAIN.WATER) continue;
              const sx = (x - x0) * TILE, sy = (y - y0) * TILE + waterDrop;
              this._water(g, w, x, y, sx, sy, surfaceTime, true);
              growBox(box, sx, sy, TILE + 1, TILE + 1);
              wc.any = true;
            }
          }
          if (waterDrop) this.islandWater.drawFoam(g, x0 * TILE, y0 * TILE - waterDrop, layerWidth, layerHeight, surfaceTime, still, gpuRipples ? box : null);
          else if (this.tfx && this._visChunks && this.tfx.drawFoam(g, this._visChunks, x0 * TILE, y0 * TILE, layerWidth, layerHeight, surfaceTime, still, box)) wc.any = true;
          if (gpuRipples) wc.any = box.x1 > box.x0 && box.y1 > box.y0 && box.x0 < layerWidth && box.y0 < layerHeight && box.x1 > 0 && box.y1 > 0;
          // A pixel of slack all round (the foam overlaps by one, smoothing
          // reaches a little further), kept inside the layer.
          if (wc.any) {
            box.x0 = Math.max(0, Math.floor(box.x0) - 2); box.y0 = Math.max(0, Math.floor(box.y0) - 2);
            box.x1 = Math.min(layerWidth, Math.ceil(box.x1) + 2); box.y1 = Math.min(layerHeight, Math.ceil(box.y1) + 2);
          }
          Object.assign(wc, { terrain: w.terrain, waterDrop, gpuRipples, x0, y0, cols, rows, dpr, t: timeMs, W, H, still });
        }
        const b = wc.box;
        if (wc.any && b && b.x1 > b.x0 && b.y1 > b.y0) {
          // Same mapping as copying the whole layer, just a part of it
          // (of the W x H corner that was painted: the canvas itself is a little roomier).
          const kx = wc.W / layerWidth, ky = wc.H / layerHeight;
          ctx.drawImage(wc.cv, b.x0 * kx, b.y0 * ky, (b.x1 - b.x0) * kx, (b.y1 - b.y0) * ky,
            x0 * TILE - ox + b.x0, y0 * TILE - oy + b.y0, b.x1 - b.x0, b.y1 - b.y0);
        }
        return true;
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (w.terrainAt(x, y) !== TERRAIN.WATER) continue;
        this._water(ctx, w, x, y, Math.round(x * TILE - ox), Math.round(y * TILE - oy + waterDrop), surfaceTime, !!waterDrop);
      }
    }
    if (!waterDrop) return false;
    this.islandWater.drawFoam(ctx, ox, oy - waterDrop, (x1 - x0 + 1) * TILE, (y1 - y0 + 1) * TILE, surfaceTime, still);
    return true;
  }

  // ---------------- Terrain ----------------
  _drawTerrain(x0, y0, x1, y1, ox, oy, timeMs) {
    const { ctx, game } = this;
    const w = game.world;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = w.terrainAt(x, y);
        const sx = Math.round(x * TILE - ox), sy = Math.round(y * TILE - oy);
        if (t === TERRAIN.WATER) { this._water(ctx, w, x, y, sx, sy, timeMs); continue; }
        const base = TERRAIN_RGB[t] || TERRAIN_RGB[TERRAIN.GRASS];
        const h = hash(x, y);
        const j = (h - 0.5) * 10;
        ctx.fillStyle = `rgb(${clamp8(base[0] + j)},${clamp8(base[1] + j)},${clamp8(base[2] + j)})`;
        ctx.fillRect(sx, sy, TILE + 1, TILE + 1);
        this._tileDetail(ctx, t, x, y, sx, sy, h);
        this._tileEdges(ctx, w, t, x, y, sx, sy);
      }
    }
  }

  _tileDetail(ctx, t, x, y, sx, sy, h) {
    if (t === TERRAIN.GRASS || t === TERRAIN.DARKGRASS) {
      // Low-frequency patchiness so large areas of grass aren't flat.
      const lf = hash(Math.floor(x / 4), Math.floor(y / 4));
      ctx.fillStyle = lf > 0.62 ? 'rgba(255,255,230,0.16)' : lf < 0.38 ? 'rgba(90,150,90,0.10)' : 'rgba(0,0,0,0)';
      if (lf > 0.62 || lf < 0.38) ctx.fillRect(sx, sy, TILE + 1, TILE + 1);
      for (let i = 0; i < 3; i++) {
        const hx = hash(x * 7 + i, y * 13 - i), hy = hash(x * 3 - i, y * 11 + i);
        const px = sx + hx * (TILE - 6) + 3, py = sy + hy * (TILE - 6) + 3;
        ctx.fillStyle = 'rgba(70,140,80,0.32)';
        ctx.fillRect(px, py - 3, 1.4, 3);
        ctx.fillRect(px + 1.6, py - 4, 1.4, 4);
        ctx.fillStyle = 'rgba(240,255,220,0.6)'; // sunlit blade tip
        ctx.fillRect(px + 1.6, py - 4, 1.4, 1.3);
      }
      // tiny pastel wildflowers in the marker-pop colours
      if (h > 0.9) {
        ctx.fillStyle = ['#EF476F', '#F5B82E', '#5FAEE3', '#FFFFFF'][Math.floor(h * 97) % 4];
        ctx.beginPath(); ctx.arc(sx + 8 + h * 12, sy + 10, 1.6, 0, 6.3); ctx.fill();
      }
    } else if (t === TERRAIN.PATH || t === TERRAIN.SAND) {
      ctx.fillStyle = t === TERRAIN.PATH ? 'rgba(190,160,120,0.45)' : 'rgba(210,186,140,0.45)';
      for (let i = 0; i < 4; i++) {
        const px = sx + hash(x * 5 + i, y) * TILE, py = sy + hash(x, y * 5 + i) * TILE;
        ctx.fillRect(px, py, 2, 2);
      }
      if (t === TERRAIN.SAND && h > 0.8) { // occasional pebble + shell fleck
        ctx.fillStyle = 'rgba(120,108,86,0.55)';
        ctx.beginPath(); ctx.arc(sx + 6 + h * 14, sy + 18 - h * 8, 1.6, 0, 6.3); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,238,0.5)';
        ctx.beginPath(); ctx.arc(sx + 20 - h * 10, sy + 8 + h * 6, 1, 0, 6.3); ctx.fill();
      }
    } else if (t === TERRAIN.STONE) {
      // Pastel Peranakan floor tiles: cream paving with soft grout, and on a
      // checkerboard a small four-petal motif in one of the marker pastels.
      // Mostly plain cream, a gentle warm checker, and every third tile in each
      // direction a small four-petal motif in one of the marker pastels.
      if ((x + y) % 2 === 0) { ctx.fillStyle = 'rgba(250,230,205,0.45)'; ctx.fillRect(sx, sy, TILE + 1, TILE + 1); }
      if (x % 3 === 0 && y % 3 === 0) {
        const [bg, pop] = TILE_POPS[Math.floor(hash(x, y) * TILE_POPS.length)];
        const c = TILE / 2;
        ctx.fillStyle = bg; ctx.fillRect(sx + 4, sy + 4, TILE - 8, TILE - 8);
        ctx.fillStyle = pop; ctx.globalAlpha = 0.45;
        for (const [dx, dy] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) { ctx.beginPath(); ctx.ellipse(sx + c + dx, sy + c + dy, dx ? 3.4 : 2, dy ? 3.4 : 2, 0, 0, 6.3); ctx.fill(); }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(sx + c, sy + c, 1.8, 0, 6.3); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(34,48,74,0.10)'; ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, TILE, TILE);
    } else if (t === TERRAIN.WOOD) {
      ctx.strokeStyle = 'rgba(60,40,20,0.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, sy + TILE / 2); ctx.lineTo(sx + TILE, sy + TILE / 2); ctx.stroke();
    }
  }

  // Crisp the edge of paths/stone against grass.
  _tileEdges(ctx, w, t, x, y, sx, sy) {
    if (t !== TERRAIN.PATH && t !== TERRAIN.STONE) return;
    ctx.fillStyle = 'rgba(34,48,74,0.12)';
    const grassy = (tt) => tt === TERRAIN.GRASS || tt === TERRAIN.DARKGRASS;
    if (grassy(w.terrainAt(x, y - 1))) ctx.fillRect(sx, sy, TILE + 1, 2);
    if (grassy(w.terrainAt(x, y + 1))) ctx.fillRect(sx, sy + TILE - 1, TILE + 1, 2);
    if (grassy(w.terrainAt(x - 1, y))) ctx.fillRect(sx, sy, 2, TILE + 1);
    if (grassy(w.terrainAt(x + 1, y))) ctx.fillRect(sx + TILE - 1, sy, 2, TILE + 1);
  }

  _water(ctx, w, x, y, sx, sy, timeMs, soft = false) {
    const water = TERRAIN.WATER;
    // The animated layer sits over the painted, region-tinted water. Only
    // the fallback renderer has to draw the water itself here.
    if (!soft) {
      if (!this._groundTile(ctx, water, x, y, sx, sy)) {
        ctx.fillStyle = `rgb(${TERRAIN_RGB[water].join(',')})`;
        ctx.fillRect(sx, sy, TILE + 1, TILE + 1);
      }
      paintGroundWash(ctx, w, water, x, y, sx, sy);
    }
    // A few soft brushstroke ripples drift over the grain. Tinting the whole
    // square as it swelled made the game grid show through in open water.
    const seed = tileHash(x, y, 165);
    if (seed > 0.58) {
      const flow = timeMs * 0.00115 + seed * 2.7 + x * 0.46 + y * 0.37;
      const lift = Math.sin(flow);
      const yy = sy + 8 + seed * 13 + lift * 2.2;
      const x0 = sx + 2 + Math.cos(flow) * 1.8, x1 = sx + TILE - 3;
      ctx.fillStyle = swellFill(1, 0.075 + lift * 0.035);
      ctx.beginPath();
      ctx.moveTo(x0 + 2, yy + 2.2);
      ctx.quadraticCurveTo(sx + 13, yy - 0.8, x1, yy + 1.3);
      ctx.quadraticCurveTo(sx + 14, yy + 0.9, x0 + 2, yy + 2.2);
      ctx.fill();
      ctx.fillStyle = swellFill(0, 0.13 + lift * 0.075);
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.quadraticCurveTo(sx + 12, yy - 3.7, x1, yy - 0.8);
      ctx.quadraticCurveTo(sx + 15, yy - 1.1, x0, yy);
      ctx.fill();
    }
    // Natural banks already have a feathered baked waterline. A dock or
    // quay casts a shallow shadow into the water and catches a broken sheen.
    const bank = (bx, by) => {
      if (w.inBounds?.(bx, by) === false) return false;
      const t = w.terrainAt(bx, by);
      return soft ? t === TERRAIN.WOOD || (t === TERRAIN.STONE && !naturalStone(w, bx, by)) : t !== water;
    };
    for (let edge = 0; edge < 4; edge++) {
      const across = edge < 2, far = (edge & 1) !== 0, direction = far ? 1 : -1;
      if (!bank(x + (across ? 0 : direction), y + (across ? direction : 0))) continue;
      const side = (across ? sy : sx) + (far ? TILE : 0), along = across ? sx : sy;
      const start = along + 3 + seed * 7, length = 9 + seed * 10;
      ctx.fillStyle = 'rgba(24,57,69,0.18)';
      if (across) ctx.fillRect(along, side - (far ? 3 : 0), TILE, 3);
      else ctx.fillRect(side - (far ? 3 : 0), along, 3, TILE);
      ctx.fillStyle = 'rgba(179,224,218,0.29)';
      if (across) ctx.fillRect(start, side + (far ? -3 : 2), length, 0.8);
      else ctx.fillRect(side + (far ? -3 : 2), start, 0.8, length);
    }
  }

  /** Bound the active warnings in flat world pixels, before the depth warp.
   *  Include lifted tiles, painted arrowheads and the meteor's entire descent. */
  _beginCombatCues(pj, ox, oy) {
    const { game } = this;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const include = (x, y, rx, ry = rx, above = ry) => {
      x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx);
      y0 = Math.min(y0, y - above); y1 = Math.max(y1, y + ry);
    };
    const lift = game.world.relief ? (MAX_LEVEL + 1) * RELIEF_STEP : 0;
    for (const h of game.hazards || []) {
      const x = (h.cx + .5) * TILE, y = (h.cy + .5) * TILE;
      const r = (h.r + .5) * TILE;
      const pad = h.kind === 'line' ? 2 * TILE : 6;
      include(x, y, r + pad, r + pad, Math.max(r + pad, 24 / pj.c) + lift);
      if (h.kind === 'meteors') include(x, y, 2 * r, r, 6 * r / pj.c);
      if (h.safe) {
        const s = h.safe, size = (s.r + .5) * TILE + 6;
        include((s.cx + .5) * TILE, (s.cy + .5) * TILE, size, size, size + lift);
      }
    }
    const aim = game.aim;
    if (aim?.skill && game.player.alive) {
      includeSkillPreview(game, include, lift);
    } else if (aim && game.player.alive && (aim.spot || aim.dir)) {
      const c = game.player.renderCenter();
      include(c.x, c.y + 8, 16);
      if (aim.spot) {
        const { x, y } = aim.spot;
        include((x + .5) * TILE, (y + .5) * TILE - tileLift(game.world.relief, x, y), ((aim.radius || 3) + .5) * TILE + 6);
      } else {
        const len = Math.min(10, Math.max(4, game.attackRange())) * TILE;
        include(c.x + aim.dir.x * len, c.y + 8 + aim.dir.y * len * .8, 24);
      }
      if (aim.foe?.alive) {
        const f = aim.foe.renderCenter(), sc = worldCreatureScale(aim.foe.def);
        include(f.x, f.y + creatureFoot(aim.foe.def, sc), 19 * sc + 6);
      }
    }
    return this.depth.beginCues(pj, x0 - ox, y0 - oy, x1 - ox, y1 - oy);
  }

  /** Boss warnings and the part of each explosion that travels along the floor. */
  _drawHazards(ox, oy, timeMs, vw, vh, detail, calm, cueContext = this.ctx) {
    const { ctx, game } = this;
    for (const e of game.effects) {
      if (e.type !== 'blast' || e._showAt > timeMs) continue;
      const r = e.r * 1.2 + 6, x = e.x - ox, y = e.y - oy;
      if (x < -r || x > vw + r || y < -r || y > vh + r) continue;
      drawBossShockwave(ctx, e, ox, oy, detail && e.primary !== false, calm);
    }
    // (Painted where the art has loaded; the badges stand back up in the depth view.)
    if (game.hazards?.length) drawBossHazards(cueContext, game.hazards, ox, oy, timeMs, detail, calm,
      this._pj ? 1 / this._pj.c : 1, game.world.relief, this._islandFrame);
  }

  /** A faint dashed ring under the foe auto battle will turn to next. */
  _nextMark(cx, cy, sc) {
    const ctx = this.ctx;
    if (drawMarker(ctx, 'next-target', cx, cy, 34 * sc)) return;   // painted (markerart.js); the dashes until it loads
    ctx.save();
    ctx.globalAlpha = 0.55; ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 2;
    ctx.setLineDash?.([4, 4]);
    ctx.beginPath(); ctx.ellipse(cx, cy, 14 * sc, 6 * sc, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  /** The locked-on ring on the ground under the foe you're fighting. */
  _lockOn(cx, cy, sc, timeMs, calm) {
    const img = this._lockImg || (typeof Image !== 'undefined' ? (this._lockImg = Object.assign(new Image(), { src: 'assets/icons/ui-lockon.webp' })) : null);
    if (!img || !img.complete || !img.naturalWidth) {
      if (this.game?.aim?.basic) drawSkillReticle(this.ctx, cx, cy, sc);
      return;
    }
    const pulse = calm ? 1 : 1 + Math.sin(timeMs * 0.008) * 0.05;
    const w = 40 * sc * pulse, h = w * img.naturalHeight / img.naturalWidth;
    this.ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  }

  _drawAim(ctx, ox, oy) {
    const { game } = this;
    if (game.aim?.skill && game.player.alive) return drawSkillPreview(ctx, game, ox, oy);
    // Aiming a skill (dragging off its button): an arrow on the ground the way
    // it's pointed, and a ring on the foe it will go for.
    const aim = game.aim;
    // An aimed area skill: an arrow to the spot, and a gold ring the size of
    // the area on the ground there.
    if (aim && aim.spot && game.player.alive) {
      const c = game.player.renderCenter();
      const sx = c.x - ox, sy = c.y - oy + 8;
      const px = aim.spot.x * TILE + TILE / 2 - ox, py = aim.spot.y * TILE + TILE / 2 - oy - tileLift(game.world?.relief, aim.spot.x, aim.spot.y);
      const r = ((aim.radius || 3) + 0.5) * TILE;
      ctx.save();
      const d = Math.hypot(px - sx, py - sy);
      if (d > 24 && !drawAimArrow(ctx, sx, sy, px, py, 22)) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,214,120,0.9)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,214,120,0.16)';
      ctx.strokeStyle = 'rgba(245,184,46,0.95)'; ctx.lineWidth = 3;
      ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      const foe = aim.foe && aim.foe.alive ? aim.foe : null;
      if (foe) {
        const fc = foe.renderCenter(), fsc = worldCreatureScale(foe.def);
        const fy = fc.y - oy + creatureFoot(foe.def, fsc);
        if (!drawMarker(ctx, 'aim-ring', fc.x - ox, fy, 38 * fsc)) {
          ctx.strokeStyle = '#C0392B'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(fc.x - ox, fy, 15 * fsc, 6.5 * fsc, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
    } else if (aim && aim.dir && game.player.alive) {
      const c = game.player.renderCenter();
      const sx = c.x - ox, sy = c.y - oy + 8;
      const len = Math.min(10, Math.max(4, game.attackRange())) * TILE;
      const ex = sx + aim.dir.x * len, ey = sy + aim.dir.y * len * 0.8;
      const foe = aim.foe && aim.foe.alive ? aim.foe : null;
      ctx.save();
      // Painted once loaded (markerart.js): the arrow, and the red ring on its foe.
      const fc = foe && foe.renderCenter(), fsc = worldCreatureScale(foe?.def);
      const fy = foe && fc.y - oy + creatureFoot(foe.def, fsc);
      const painted = drawAimArrow(ctx, sx, sy, ex + aim.dir.x * 10, ey + aim.dir.y * 8, 22)
        && (!foe || drawMarker(ctx, 'aim-ring', fc.x - ox, fy, 38 * fsc));
      if (!painted) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(34,48,74,0.35)'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,214,120,0.9)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        const a = Math.atan2(ey - sy, ex - sx);
        ctx.fillStyle = 'rgba(255,214,120,0.95)';
        ctx.beginPath();
        ctx.moveTo(ex + Math.cos(a) * 12, ey + Math.sin(a) * 12);
        ctx.lineTo(ex + Math.cos(a + 2.4) * 12, ey + Math.sin(a + 2.4) * 12);
        ctx.lineTo(ex + Math.cos(a - 2.4) * 12, ey + Math.sin(a - 2.4) * 12);
        ctx.closePath(); ctx.fill();
        if (foe) {
          ctx.strokeStyle = '#C0392B'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(fc.x - ox, fy, 15 * fsc, 6.5 * fsc, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  _drawGroundDecals(ox, oy, timeMs = gameNow(), cueContext = this.ctx) {
    const { ctx, game } = this;
    // The raid ring stays on the ground, outside the red lock-on marker.
    // Aim guides and hazard warnings still draw over it.
    const raidFoe = game.townRaid?.foe;
    if (raidFoe?.alive && raidFoe.hp > 0 && game.player.alive && !game.photoMode) {
      drawRaidMarker(ctx, game.townRaid.objective, ox, oy);
      const c = raidFoe.renderCenter(this._actorCenter ||= {});
      const sc = worldCreatureScale(raidFoe.def), radius = Math.max(24, 24 * sc);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(c.x - ox, c.y - oy + creatureFoot(raidFoe.def, sc), radius, radius * .42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#14202b'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
    if (game.aim) this._drawAim(cueContext, ox, oy);
    const speaking = inConversation(game);
    if (!speaking && game.input && game.input.inside) {
      const tile = game.camera.screenToTile(game.input.mx, game.input.my, game.world?.relief);
      if (game.world.inBounds(tile.x, tile.y)) {
        this._drawHoverTile(tile, ox, oy);
      }
    }
    // Briefly emphasise the chosen target, then retain its normal focus ring.
    const selected = game.selectedWorldTarget?.();
    const last = game.actionPulse;
    const intent = speaking ? null : selected || (last && game.playMs - last.at < 460 ? last : null);
    const speaker = speaking && worldSpeaker(game);
    const hv = speaking ? (speaker ? { npc: speaker } : null) : intent ? (intent.kind === 'npc' ? { npc: intent.ref } : { obj: intent.ref }) : game.hover;
    if (hv && !hv.npc?.siegeBuilding && !hv.obj?.siege?.active) {
      const still = !motionOK(game);
      const emphasis = intent ? Math.max(0, 1 - (game.playMs - intent.at) / 460) : 0;
      const pulse = still ? 1 + (intent ? 0.2 : 0) : intent
        ? 1.18 + emphasis * 0.24 : 1 + Math.sin(timeMs * 0.008) * 0.12;
      let cx, cy, rx, col;
      if (hv.npc && hv.npc.alive) {
        const c = hv.npc.renderCenter();
        const sc = worldCreatureScale(hv.npc.def);
        cx = c.x - ox; cy = c.y - oy + creatureFoot(hv.npc.def, sc); rx = 11 * sc * pulse;
        col = speaker ? '#ffd053' : hv.npc.attackable ? 'rgba(255,122,90,0.85)' : 'rgba(127,224,208,0.85)';
      } else if (hv.obj && !hv.obj.depleted && (intent || !GROUND_NODE_RINGS.has(hv.obj.def?.type))) {
        cx = hv.obj.x * TILE + TILE / 2 - ox; cy = hv.obj.y * TILE + TILE * 0.72 - oy - tileLift(game.world?.relief, hv.obj.x, hv.obj.y);
        rx = 12 * pulse; col = 'rgba(255,215,115,0.8)';
      }
      // Painted rings (markerart.js), the plain ones while they load.
      const mark = hv.npc ? (hv.npc.attackable ? 'hover-foe' : 'hover-friend') : 'hover-object';
      if (col && drawMarker(ctx, mark, cx, cy, rx * 2.5)) col = null;
      if (col) {
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.25; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    const p = game.player;
    drawTravelCues(ctx, game, ox, oy);
    if (p.path.length) {   // a clicked route (joystick steering has no destination)
      const dest = p.path[p.path.length - 1];
      const cx = dest.x * TILE + TILE / 2 - ox;
      const cy = dest.y * TILE + TILE / 2 - oy - tileLift(game.world.relief, dest.x, dest.y);
      const pulse = 4 + Math.sin(timeMs * 0.012) * 1.5;
      if (!drawMarker(ctx, 'move-target', cx, cy, 26 + pulse * 2)) {
        ctx.strokeStyle = '#ffe66a'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - pulse, cy - pulse); ctx.lineTo(cx + pulse, cy + pulse);
        ctx.moveTo(cx + pulse, cy - pulse); ctx.lineTo(cx - pulse, cy + pulse);
        ctx.stroke();
      }
    }
    // The boss you set off for (Go in the Boss Finder): a gold ring under it,
    // or on its lair while it is coming back, so an empty lair is still easy
    // to find. Only while tracking (a find over ~80 lairs, bossfinder.js).
    const bt = game.bossTrack && trackInfo(game);
    if (bt && Math.abs(bt.x - p.x) <= 14 && Math.abs(bt.y - p.y) <= 14) {
      const cx = bt.x * TILE + TILE / 2 - ox, cy = bt.y * TILE + TILE * 0.7 - oy - tileLift(game.world?.relief, bt.x, bt.y);
      const rx = 30 + Math.sin(timeMs * 0.006) * 3;
      ctx.strokeStyle = 'rgba(34,48,74,0.55)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.5; ctx.stroke();
      const st = bt.status;
      // Its label stands up off the ground: tilted, it waits for the warp
      // (drawn upright at the ring's row by _drawLairLabel), not squashed with it.
      if (st?.state === 'respawning') {
        const text = `Boss lair · back in ${st.secs}s`;
        if (this._pj) this._lairLabel = { text, cx, cy };
        else this._drawLairLabel(text, cx, cy);
      }
    }
  }

  _drawHoverTile({ x, y }, ox, oy) {
    const { ctx, game: { world } } = this;
    const drop = this._islandFrame && world.terrainAt(x, y) === TERRAIN.WATER && !world.boardwalkAt?.(x, y) ? ISLAND_WATER_DROP : 0;
    ctx.beginPath();
    traceGroundTile(ctx, world.relief, x, y, ox, oy - drop, 1.5, this._islandFrame);
    ctx.fillStyle = 'rgba(255,240,150,0.12)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,235,130,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  }

  _drawLairLabel(text, cx, cy) {
    const { ctx } = this;
    if (this._pj) applyRow(ctx, this._pj, cy);
    ctx.save();
    ctx.font = '800 12px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = 'rgba(34,48,74,0.85)'; ctx.fillRect(cx - w / 2, cy - 30, w, 18);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(text, cx, cy - 21);
    ctx.restore();
    if (this._pj) applyScreen(ctx, this._pj);
  }

  _drawVignette(vw, vh, night = 0) {
    // Baked once per viewport size (a small canvas stretched to fit), and a
    // little deeper after dark.
    // (Its shape alone decides it, so a fight's zoom doesn't remake it.)
    const key = vignetteKey(vw, vh);
    if (!this._vig || this._vig.key !== key) this._vig = { key, img: buildVignette(vw, vh), at: {} };
    // After dark the light pass lays it into its light map instead (lighting.js);
    // the flag is used up here, so a low graphics frame never misses it.
    const inMap = this.lights.vignetted;
    this.lights.vignetted = false;
    if (!this._vig.img || inMap) return;
    const { ctx } = this, img = this._vig.img;
    ctx.globalAlpha = 0.5 + 0.45 * night;
    // Copied from one stretched to the screen's own pixels once (ambience.js drawScreenPic).
    if (!drawScreenPic(ctx, this._vig.at, key, vw, vh, (g, W, H) => g.drawImage(img, 0, 0, W, H))) ctx.drawImage(img, 0, 0, vw, vh);
    ctx.globalAlpha = 1;
  }

  // ---------------- Overhead UI (bars, hitsplats, name) ----------------
  _drawNodeLabels(ox, oy, objs = this.game.world.objects) {
    const { ctx, game } = this;
    const vw = this._vw || game.camera.viewW, vh = this._vh || game.camera.viewH;
    // Settings > World labels: in Smart mode only the hovered, worked and
    // nearest workable nodes get a pill (see worldlabels.js); Off draws none.
    const mode = labelMode(game);
    for (const o of mode === 'off' ? [] : objs) {
      const t = o.def.type;
      if (t !== 'tree' && t !== 'rock' && t !== 'fishing') continue;
      if (o.depleted || !o.def.label) continue;
      const rock = t === 'rock' ? rockLayout(o) : null;
      const cx = o.x * TILE + TILE / 2 - ox + (rock?.dx || 0);
      const cy = o.y * TILE + TILE / 2 - oy - tileLift(game.world?.relief, o.x, o.y);   // (lifted on raised ground, relief.js)
      if (cx < -30 || cx > vw + 30 || cy < -20 || cy > vh + 20) continue;
      const alpha = objectLabelAlpha(game, o, mode);
      if (alpha <= 0) continue;
      this._overheadRow(cy + (rock?.foot ?? 13));
      const yy = cy + (rock?.labelY ?? (t === 'tree' ? 15 - 45 * (resourceLook(o)?.sy ?? 1) : -16));
      const focused = game.hover?.obj === o || game.player.action?.obj === o;
      const pill = namePill(ctx, o.def.label, focused ? `${t}Focus` : t, this._pillRes);
      const hw = pill.w / 2 + 1, hh = (pill.h + 1) / 2;
      const y = this._openLabelY(cx, yy - 3.5, hw, hh, -1, focused ? 2 : 0);
      if (y == null) continue;
      this._place(cx, y, hw, hh);
      ctx.globalAlpha = alpha;
      drawPill(ctx, pill, cx, y);
      ctx.globalAlpha = 1;
    }
  }

  /** Paint a standing sign or rooftop crest and align its tap target. */
  _drawWayfindingSign(obj, route, cx, cy, row, roof = null, roofMounts = null) {
    const { ctx, game } = this;
    const sign = wayfindingSign(ctx, obj, route);
    if (!sign) return false;
    const crest = roof !== null;
    // Seat the two mounting brackets just into the roof. The lettering remains above it.
    const top = crest ? roof + 1.5 - sign.h : cy + sign.foot - sign.h;
    if (roofMounts) {
      ctx.save();
      ctx.fillStyle = '#23383e';
      ctx.fillRect(cx - 11.6, roof - 1, 3.2, roofMounts[0] + 2.5);
      ctx.fillRect(cx + 7.4, roof, 3.2, roofMounts[1] + 1.5);
      ctx.fillRect(cx - 13, roof + roofMounts[0], 6, 1.5);
      ctx.fillRect(cx + 6, roof + roofMounts[1], 6, 1.5);
      ctx.restore();
    }
    ctx.drawImage(sign.img, cx - sign.w / 2, top, sign.w, sign.h);
    const m = ctx.getTransform?.();
    if (!m) return true;
    const dpr = game.camera.dpr || 1;
    const faceH = sign.boardH ?? sign.h;
    this.clearance?.protect(m, cx, top, sign.w, faceH);
    const y = top + faceH / 2;
    const hits = this._travelHits || (this._travelHits = []);
    const hit = hits[this._travelHitCount] || (hits[this._travelHitCount] = {});
    this._travelHitCount++;
    hit.x = (cx * m.a + y * m.c + m.e) / dpr;
    hit.y = (cx * m.b + y * m.d + m.f) / dpr;
    hit.faceHalfWidth = (sign.w * Math.abs(m.a) + faceH * Math.abs(m.c)) / (2 * dpr);
    hit.faceHalfHeight = (sign.w * Math.abs(m.b) + faceH * Math.abs(m.d)) / (2 * dpr);
    hit.half = Math.max(22, hit.faceHalfWidth);
    const tapHeight = Math.max(44, hit.faceHalfHeight * 2);
    // Extra tap room goes above the crest so the roof and steps still respond to Travel.
    hit.bottom = hit.y + (crest ? hit.faceHalfHeight : tapHeight / 2);
    hit.top = hit.bottom - tapHeight;
    hit.obj = obj;
    hit.cx = cx;
    hit.cy = y;
    hit.row = row;
    hit.faceW = sign.w;
    hit.faceH = faceH;
    return true;
  }

  /** Use the last painted CSS pixel bounds. A name is an explicit selection,
   *  while a body can be covered by a nearer station, tree or creature. */
  islandPlayerAt(x, y) {
    if (this.three) return this.three.view.match(this.three.view.visitors, x, y, 6);
    const hit = this._islandPlayers?.pick(x, y);
    if (!hit || this.game.photoMode || this.wayfindingAt(x, y, true)) return null;
    if (hit.label) return hit.id;
    const { game } = this;
    const tile = game.camera.screenToTile(x, y, game.world.relief);
    const target = game._projectedWorldTarget(x, y, tile.x, tile.y, game.nearbyNpcs());
    if (target) {
      const { ref, kind } = target;
      if (kind === 'npc') {
        const c = ref.renderCenter();
        if ((c.y + (c.lift || 0)) / TILE >= hit.depth) return null;
      } else if (ref.y + (ref.def.overhead ? .9 : .4) >= hit.depth) return null;
    }
    return hit.id;
  }

  wayfindingAt(x, y, faceOnly = false) {
    if (this.three) return this.three.view.match(this.three.view.signs, x, y, faceOnly ? 0 : 7);
    let best = null, distance = Infinity;
    for (let i = 0; i < this._travelHitCount; i++) {
      const hit = this._travelHits[i], dx = x - hit.x, dy = y - hit.y;
      if (faceOnly ? (Math.abs(dx) > hit.faceHalfWidth || Math.abs(dy) > hit.faceHalfHeight)
        : (Math.abs(dx) > hit.half || y < hit.top || y > hit.bottom)) continue;
      const d = dx * dx + dy * dy;
      if (d < distance) { best = hit.obj; distance = d; }
    }
    return best;
  }

  /** Draw and reserve each label at the row of the actor or object it follows. */
  _overheadRow(y) {
    const pj = this._pj;
    if (!pj) return;
    const row = this._overhead?.at(y);
    if (!row) { applyRow(this.ctx, pj, y); return; }
    const D = pj.D || 1;
    this.ctx.setTransform(D * row.a, 0, 0, D * row.d, D * row.e, D * row.f);
  }

  _place(x, y, hw, hh = PILL_ROW / 2) {
    this._overhead?.reserve(x, y, hw, hh);
  }

  _placeHits(x, y, hw, hh = PILL_ROW / 2, checkEdges = false) {
    return this._overhead?.blocked(x, y, hw, hh, checkEdges) || false;
  }

  /** The first clear line near a label's home, or null when it has to yield. */
  _openLabelY(x, y, hw, hh, direction, steps) {
    for (let i = 0; i <= steps; i++, y += direction * PILL_ROW) {
      if (!this._placeHits(x, y, hw, hh, true)) return y;
    }
    return null;
  }

  /** Your name over your head (a white sticker pill, namepill.js), with your
   *  alignment and Codex titles above it. */
  _drawOwnName(px, py, status) {
    const { ctx, game } = this;
    drawPill(ctx, namePill(ctx, game.player.name, 'own', this._pillRes), px, py - OWN_NAME_Y);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    // Your alignment title ("the Paragon", "the Villain") sits just above the
    // name in its tier's colour; nothing while you are Neutral.
    const al = game.alignmentStyle ? game.alignmentStyle() : null;
    let ty = py - 69;
    // Both titles are stamped from cached pictures (namepill.js), as the hit
    // numbers are: with All labels on they were the one font set on this
    // canvas every frame, each having the page's styles worked out mid-frame.
    const m = !status && ctx.getTransform?.(), res = stampRes(m ? Math.hypot(m.a, m.b) : this._pillRes || 1);
    if (al?.label && !status) {
      const st = textStamp(STAMP_LOOKS.alignment, al.label, res, al.color);
      drawStamp(ctx, st, px, py - 67);
      if (this._gatherRows?.length) this._place(px, py - 70, stampWidth(ctx, st) / 2 + 2, 7);
      ty = py - 78;
    }
    // A Codex title (from a mastered topic) sits above the name, in gold.
    const title = game.learning?.titleText() || game.collection?.titleText() || game.economy?.titleText();   // or a Collection log or landmark title
    if (title && !status) {   // a status badge takes that spot while it lasts
      const st = textStamp(STAMP_LOOKS.title, `« ${title} »`, res);
      drawStamp(ctx, st, px, ty);
      if (this._gatherRows?.length) this._place(px, ty - 3, stampWidth(ctx, st) / 2 + 2, 7);
    }
  }

  _drawOverheads(ox, oy, objs, calm = !motionOK(this.game), gateMonument = null, npcs, visible) {
    const { ctx, game } = this;
    const now = this._now ?? gameNow();
    this._pillRes = pillRes(game.camera);
    const vw = this._vw || game.camera.viewW, vh = this._vh || game.camera.viewH, pj = this._pj;
    if (!npcs) {
      const near = (game.nearbyNpcs?.() || game.npcs).filter(n => !n.siegeBuilding);
      visible ??= this._npcsInView || near;
      npcs = near.filter((n) => {
        if (!n.alive) return false;
        const x = n.x * TILE + TILE / 2 - ox, y = n.y * TILE + TILE / 2 - oy;
        const tx = n.moving ? n.tx * TILE + TILE / 2 - ox : x;
        const ty = n.moving ? n.ty * TILE + TILE / 2 - oy : y;
        return overheadInView(x, y, tx, ty, vw, vh, n);
      });
    }
    const layout = this._overhead ||= new OverheadLayout();
    layout.begin(pj, vw, vh, game.camera.zoom, game.photoMode ? null : game.overheadHud);
    for (let i = 0; i < this._travelHitCount; i++) {
      const hit = this._travelHits[i];
      layout.at(hit.row);
      layout.reserve(hit.cx, hit.cy, hit.faceW / 2, hit.faceH / 2);
    }
    const mode = labelMode(game);
    const speaking = inConversation(game);
    const talker = speaking && worldSpeaker(game);
    // Hit numbers go down first, so the names, bars and tags drawn after them
    // always sit on top and stay readable in a crowded fight.
    this._drawSplats(ox, oy);
    if (gateMonument) drawGateShrine(ctx, game, gateMonument, ox, oy, layout, calm);
    // Your own name: Smart labels leave it off (you know who you are, and it
    // sat in the thick of every fight); All and Off keep it, and so does
    // postcard mode, for the picture.
    const ownName = game.player.alive && (mode !== 'smart' || !!game.photoMode);
    // Status from a boss's signature move: poisoned, burning, rooted...
    const status = !game.player.alive ? null : game.playerDot ? PLAYER_DOT_STATUS[game.playerDot.kind]
      : game.playerRoot > 0 ? ROOTED_STATUS : game.playerStun > 0 ? STUNNED_STATUS : null;
    // Your name and status pill (drawn later, over everyone) hold their spots
    // first, so a name standing by you steps aside instead of printing over them.
    const pc = game.player.alive ? this._divePose || game.player.renderCenter() : null;
    const smart = mode === 'smart';
    const target = game.player.target;
    const fight = smart && pc && !game.photoMode ? engagedBoss(game.player, visible) : null;
    const showPlayerBar = pc && playerBarVisible(game);
    const breathY = this._divePose ? (showPlayerBar ? 36 : 42) : (showPlayerBar ? 58 : 48);
    let ambientBubbles = 0;
    if (pc) {
      this._overheadRow(pc.y - oy + 12);
      if (showPlayerBar) this._place(pc.x - ox, pc.y - oy - (game.player.vehicleRide ? 57 : 47), 24);
      if (this._divePose) this._place(pc.x - ox, pc.y - oy - breathY + 2, 25, 6);
      if (ownName) this._place(pc.x - ox, pc.y - oy - OWN_NAME_Y, namePill(ctx, game.player.name, 'own', this._pillRes).w / 2 + 1);
      if (status) this._place(pc.x - ox, pc.y - oy - 71, stampWidth(ctx, this._statusStamp(status)) / 2 + 5);
    }
    const actors = this._overheadActors ||= [];
    let count = 0;
    for (const n of npcs) {
      if (!n.alive) continue;
      const boss = n.def.boss;
      const targeted = n === target;
      const inBattleStrip = foeInBattleStrip(game, n, mode);
      const incidental = fight && !targeted && n.attackable && !boss && nearBoss(n, fight);
      const moral = n.def.moral && game.moralPending(n);   // a moral choice still waiting for you
      const named = npcNameVisible(game, n, mode);
      if (!boss && n.combatLatch <= 0 && n.telegraph <= 0 && !targeted && n.chatTimer <= 0 && !moral && !named) continue;
      const a = actors[count] ||= {};
      const c = n.renderCenter(a.point ||= {});
      // A lifted or lunging sprite can still draw outside the view.
      const sc = worldCreatureScale(n.def);
      if (c.x - ox < -90 || c.x - ox > vw + 90 || c.y - oy < -90 || c.y - oy > vh + 60 + (boss ? 34 * sc : 0)) continue;
      const yo = creatureBarY(n.def, sc);
      const focusedTown = speaking ? talker === n : smart && !n.attackable && game.hover?.npc === n;
      const required = boss || targeted || focusedTown || moral || (named && questNpcIds(game).has(n.npcId));
      count++;
      a.n = n; a.c = c; a.sc = sc; a.yo = yo; a.boss = boss;
      a.targeted = targeted; a.incidental = incidental; a.moral = moral;
      a.named = named; a.focusedTown = focusedTown; a.required = required;
      a.pass = targeted ? 0 : required ? 1 : 2;

      // These cues must keep their space even when another creature is drawn first.
      const x = c.x - ox, y = c.y - oy;
      const idleBoss = boss && n.hp >= n.maxHp && !(n.telegraph > 0 || n.combatLatch > 0) && compactBystander(game, n, mode);
      if (!inBattleStrip && !idleBoss && (boss || targeted || (!incidental && n.combatLatch > 0))) {
        this._overheadRow(y + 12);
        this._place(x, y + yo + 3, boss ? 31 : 16, 4);
        this._healthBar(x, y + yo, n.hp / n.maxHp, boss);
      }
      if (moral || n.telegraph > 0) {
        this._overheadRow(y + 12);
        if (n.telegraph > 0) {
          this._place(x, y + yo - 17, 12, n.townRaid ? 12 : PILL_ROW / 2);
          drawDangerMark(ctx, x, y + yo - 17);
        } else {
          const py = y + yo - 8 + Math.sin(now * 0.005) * 1.5;
          this._place(x, py - 6, 6);
          // Stamped from a cached picture: no font is set on the game's canvas.
          const t = ctx.getTransform?.();
          drawStamp(ctx, textStamp(STAMP_LOOKS.bang, '!', stampRes(t ? Math.hypot(t.a, t.b) : this._pillRes)), x, py);
        }
      }
    }
    this._drawBossCasts(visible, ox, oy, vw, vh);
    this._drawCombatCues(visible, target, ox, oy, vw, vh, calm);

    // Target first, then bosses and quest NPCs, then the crowd.
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < count; i++) {
      const a = actors[i];
      if (pass !== a.pass) continue;
      const { n, c, sc, yo, boss, targeted, incidental, moral, named, focusedTown, required } = a;
      this._overheadRow(c.y - oy + 12);
      const ambient = smart && !boss && !targeted && n.target !== game.player;
      let talking = false;
      if (!speaking && !incidental && (!named || !required) && n.chatTimer > 0 && n.chatText && (!ambient || ambientBubbles < 2)) {
        const px = c.x - ox, py = c.y - oy + yo - 18.5;
        const bubble = namePill(ctx, n.chatText, 'speech', this._pillRes);
        const hw = bubble.w / 2;
        const overHero = pc && pillOverHero(bubble, c.x - pc.x, py + oy - pc.y);
        if ((!ambient || !overHero) && !this._placeHits(px, py, hw, PILL_ROW / 2, true)) {
          this._place(px, py, hw);
          drawPill(ctx, bubble, px, py);
          talking = true;
          if (ambient) ambientBubbles++;
        }
      }
      if (named && !talking) {
        const px = c.x - ox;
        let py = c.y - oy + yo - 2 - (moral ? 14 : 0);
        const pill = namePill(ctx, n.name, focusedTown ? 'townFocus' : 'town', this._pillRes);
        if (focusedTown && pc && pillOverHero(pill, c.x - pc.x, py + oy - pc.y)) {
          py = Math.max(c.y - oy + 16 * sc + 9, pc.y - oy + 8 + pill.h / 2);
        }
        // Move crowded townsfolk names down a line or leave them off.
        const hw = pill.w / 2 + 1, hh = pill.h / 2 + 1;
        const open = this._openLabelY(px, py, hw, hh, 1, required ? 4 : 2);
        if (open == null && !required) continue;
        py = open ?? this._openLabelY(px, py - PILL_ROW, hw, hh, -1, 2) ?? py;
        this._place(px, py, hw, hh);
        drawPill(ctx, pill, px, py);
      }
      if (targeted && !foeInBattleStrip(game, n, mode)) {
        const centre = c.x - ox, feet = c.y - oy + creatureFoot(n.def, sc) + 4 * sc + TAG_H / 2 + 3;
        // The race and matchup tag keeps clear of warnings and names. The
        // portrait and Codex still carry the full target details (foeDetails).
        let home = c.y - oy + targetTagY(sc, yo, n.def.sprite);
        const tag = targetTagParts(game, n);
        const art = raceBadgeImage(tag.race);
        const style = tag.matchup === 'strong' ? 'tagStrong' : tag.matchup === 'weak' ? 'tagWeak' : 'tagEven';
        const pill = namePill(ctx, art ? tag.text : tag.fallback, style, this._pillRes, art);
        const hw = pill.w / 2 + 1, hh = pill.h / 2 + 1;
        if (n.telegraph > 0 || moral) home = Math.min(home, c.y - oy + yo - 27 - TAG_H / 2);
        let px = centre;
        let py = this._openLabelY(px, home, hw, hh, -1, 4)
          ?? this._openLabelY(px, feet, hw, hh, 1, 4);
        // Alongside the target when its overhead and feet are too crowded.
        for (const offset of [-1, 1]) {
          if (py != null) break;
          const side = centre + offset * (hw + Math.max(26, 30 * sc));
          const beside = this._openLabelY(side, c.y - oy, hw, hh, -1, 2);
          if (beside != null) { px = side; py = beside; }
        }
        py ??= home;
        this._place(px, py, hw, hh);
        drawPill(ctx, pill, px, py);
      }
    }
    if (game.player.alive) {
      const px = pc.x - ox, py = pc.y - oy;
      this._overheadRow(py + 12);
      // Your own bar, in a fight or while hurt (not only with a target), with
      // a drain trail on each loss (playerhp.js). A foe's blow still on its
      // way leaves the bar as it was until the blow lands, like your flinch.
      const hpf = game.player.hp / game.maxHp();
      if (!(game.player.strikeWait > 0) || !(this._hpShown >= 0)) this._hpShown = hpf;
      if (showPlayerBar) drawPlayerHp(ctx, px, py - (game.player.vehicleRide ? 58 : 48), this._hpShown, this._hpTrail || (this._hpTrail = {}), this._now || 0, game.colourBlind);
      if (game.player.action?.type === 'dive') drawBreathBar(ctx, game, px + 4, py - breathY, this._now || 0);
      if (status) drawStamp(ctx, this._statusStamp(status), px, py - 71);
      if (ownName) this._drawOwnName(px, py, status);
      if (game.aim?.skill && !game.photoMode) this._drawAimLabel(game.aim, px, py);
    }
    this._drawGatherRing(ox, oy);
    if (pc && this._gatherRows?.length && !game.photoMode) {
      this._overheadRow(pc.y - oy + 12);
      drawGatherNotices(ctx, layout, pc.x - ox, pc.y - oy, this._gatherRows, calm);
    }
    if (game.peekLabels && !game.photoMode) game.peekNearby?.(this, ox, oy, objs);
    if (pc && !game.photoMode && game.townRaid) {
      if (game.townRaid.foe?.alive && game.townRaid.foe.hp > 0) this._drawRaidFlag(game.townRaid, pc, ox, oy);
      drawRaidDefence(this, npcs, pc, ox, oy, calm);
    }
    this._drawNodeLabels(ox, oy, objs);
    drawIslandLabels(this, this._islandPlayers?.rows, mode, pc, ox, oy, calm);
  }

  /** Keep the district number upright beside the enemy. Try the side away
   *  from the player first and yield to health bars, nameplates and casts. */
  _drawRaidFlag({ foe, district }, player, ox, oy) {
    const { ctx, game } = this;
    const c = foe.renderCenter(this._actorCenter ||= {}), sc = worldCreatureScale(foe.def);
    this._overheadRow(c.y - oy + 12);
    const zoom = (game.camera.zoom || 1) * this._overhead.row.a;
    const size = Math.min(2, Math.max(.8, 1.15 / zoom));
    const dx = Math.max(24, 24 * sc) + 11 * size;
    const y = c.y - oy + creatureFoot(foe.def, sc) - 15 * size;
    const hw = 15 * size, hh = 16 * size;
    let side = c.x < player.x ? -1 : 1;
    for (let i = 0; i < 2; i++, side = -side) {
      const x = c.x - ox + side * dx;
      const clear = this._openLabelY(x, y, hw, hh, -1, 2);
      if (clear == null) continue;
      this._place(x, clear, hw, hh);
      ctx.save();
      ctx.translate(x, clear);
      ctx.scale(side * size, size);
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.strokeStyle = '#14202b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-11, 13); ctx.lineTo(-11, -13); ctx.stroke();
      ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(13, -11);
      ctx.lineTo(9, -2); ctx.lineTo(13, 7); ctx.lineTo(-11, 7); ctx.closePath();
      ctx.fillStyle = '#ffd24a'; ctx.fill();
      ctx.strokeStyle = '#14202b'; ctx.lineWidth = 2; ctx.stroke();
      ctx.scale(side, 1);
      drawStamp(ctx, textStamp(STAMP_LOOKS.danger, String(district + 1), stampRes(this._pillRes * size)), 0, -2);
      ctx.restore();
      break;
    }
  }

  _drawAimLabel(aim, x, y) {
    const { ctx, game } = this;
    const style = aim.cancel || aim.invalid ? 'warningSign' : 'mrt';
    const pill = namePill(ctx, skillPreviewLabel(aim), style, this._pillRes);
    let scale = Math.min(2.2, Math.max(1, 1.24 / (game.camera.zoom || 1)));
    const matrix = aim.basic && ctx.getTransform?.();
    if (matrix?.a > 0 && ctx.canvas?.width > 16) {
      scale = Math.min(scale, (ctx.canvas.width - 16) / (matrix.a * (pill.w + 2)));
      x = pillInView(x, pill.w * scale, matrix.a, matrix.e, ctx.canvas.width, 4);
    }
    const hw = pill.w * scale / 2 + 2, hh = pill.h * scale / 2 + 2;
    const below = y + (game.player.vehicleRide ? 30 : 21) + hh;
    const above = y - (game.player.vehicleRide ? 69 : 56) - hh;
    const clear = (up) => this._openLabelY(x, up ? above : below, hw, hh, up ? -1 : 1, 2);
    const up = aim.dir?.y > .25;
    const cy = clear(up) ?? clear(!up) ?? below;
    this._place(x, cy, hw, hh);
    ctx.save();
    ctx.translate(x, cy); ctx.scale(scale, scale);
    drawPill(ctx, pill, 0, 0);
    ctx.restore();
  }

  /** Lock-on and mechanic cues sit above the particles, with room reserved for the names. */
  _drawCombatCues(npcs, target, ox, oy, vw, vh, calm) {
    const { ctx, game } = this;
    const time = this._now || 0;
    const preview = game.aim?.skill && game.player.alive && !game.aim.cancel ? game.aim : null;
    const candidate = preview?.basic && !preview.invalid && preview.foe?.alive ? preview.foe : null;
    const skillFoe = preview?.basic ? null : preview?.foe;
    const next = game.autoBattle && game.autoNextFoe !== target ? game.autoNextFoe : null;   // auto battle's next foe (autoflow.js)
    for (const n of npcs) {
      if (!n.alive) continue;
      const selected = n === target, healer = n.mechHealer?.alive;
      if (!selected && !healer && n !== next && n !== skillFoe) continue;
      const c = n.renderCenter(this._actorCenter ||= {}), x = c.x - ox, y = c.y - oy;
      if (x < -60 || x > vw + 60 || y < -40 || y > vh + 75) continue;
      const sc = worldCreatureScale(n.def), fy = y + creatureFoot(n.def, sc);
      this._overheadRow(y + 12);
      if (n === skillFoe) drawSkillReticle(ctx, x, fy, sc, preview.invalid ? '#ff786f' : undefined);
      else if (selected && n !== candidate && !skillFoe) this._lockOn(x, fy, sc, time, calm);
      else if (n === next && !preview) this._nextMark(x, fy, sc);
      if (healer) {
        let hy = y + targetTagY(sc, creatureBarY(n.def, sc), n.def.sprite);
        for (let k = 0; k < 3 && this._placeHits(x, hy, 8); k++) hy -= PILL_ROW;
        if (this._placeHits(x, hy, 8, PILL_ROW / 2, true)) {
          hy = fy + 2 * sc + 10;
          for (let k = 0; k < 3 && this._placeHits(x, hy, 8); k++) hy += PILL_ROW;
        }
        this._place(x, hy, 8);
        drawHealerMark(ctx, x, hy, selected);
      }
    }
    // Draw last so the committed lock cannot cover the candidate at close range.
    if (candidate && !candidate.siegeBuilding) {
      const c = candidate.renderCenter(this._actorCenter ||= {});
      this._overheadRow(c.y - oy + 12);
      drawAttackCandidate(ctx, c.x - ox, c.y - oy, candidate.def);
    }
  }

  /** Place the cast's badge, name and meter together in a gap between the labels. */
  _drawBossCasts(npcs, ox, oy, vw, vh) {
    const { ctx, game } = this, pj = this._pj;
    const time = this._now || 0, detail = !game.lowFx && !game.fxTrim, calm = !motionOK(game);
    const { above, below } = BOSS_CAST_EXTENT;
    const mid = (below - above) / 2, hh = (above + below) / 2;
    for (const n of npcs) {
      if (!n.alive || n.mech?.type !== 'cast') continue;
      const c = n.renderCenter(this._actorCenter ||= {}), x = c.x - ox, y = c.y - oy;
      const sc = worldCreatureScale(n.def);
      if (x < -60 || x > vw + 60 || y < -40 || y > vh + 34 * sc + 12) continue;
      const hw = bossCastHalfWidth(ctx, n.mech.md.name);
      // Use this creature's projected row when checking the screen edges.
      this._overheadRow(y + 12);
      const row = pj && this._overhead.row;
      const minY = (row ? (2 - row.f) / row.d : 2) + above;
      const maxY = (row ? (pj.vh - 2 - row.f) / row.d : vh - 2) - below;
      const near = Math.min(maxY, y - 34 * sc - 10);
      let cy = near;
      while (cy >= minY && this._placeHits(x, cy + mid, hw, hh)) cy -= PILL_ROW;
      if (cy < minY) {
        // Near the top, move under the boss's feet rather than off screen.
        cy = Math.max(minY, y + creatureFoot(n.def, sc) + 4 * sc + above + 12);
        while (cy <= maxY && this._placeHits(x, cy + mid, hw, hh)) cy += PILL_ROW;
      }
      // In a packed fight the interrupt cue takes priority over a label.
      if (cy > maxY) cy = Math.max(minY, near);
      this._place(x, cy + mid, hw, hh);
      drawBossCast(ctx, n.mech, x, cy, time, detail, calm);
    }
  }

  /** Hit numbers (drawn before the names and bars, which sit over them). */
  _drawSplats(ox, oy) {
    const { ctx, game } = this;
    const notices = this._gatherRows ||= [];
    notices.length = 0;
    const rows = this._combatBusy ? this._clarity.labels(game, this._now) : game.effects;
    // Each number is stamped from a cached picture of itself (namepill.js
    // textStamp: no font is set on this canvas, which would force the page's
    // styles to be worked out mid-frame) in its own frame, set in one go: its
    // row's transform (or the canvas's own when flat) moved to the number,
    // popped and tilted, rather than a save, translate, scale and restore each.
    const pj = this._pj;
    let m0 = null;
    for (const e of rows) {
      if (e.type !== 'hitsplat' || e._showAt > this._now) continue;
      if (e.gatherNotice) { if (e.life > 0) notices.push(e); continue; }
      const c = e.entity === game.player && this._divePose ? this._divePose
        : effectCenter(e.entity, this._effectPoint ||= {});
      if (pj) m0 = rowMatrix(pj, e.entity.shrine ? gateShrineRow(e.entity.y, oy) : c.y - oy + 12, this._splatRow ||= {});
      else m0 ||= ctxMatrix(ctx, this._splatRow ||= {});
      // Keep instant skill numbers and their crit or miss stamps still until expiry.
      const age = e.instant ? 0 : e.maxLife - e.life;
      // Rise from above the head and fan out sideways so rapid hits don't stack
      // into one blob over the face. Back-to-back numbers also alternate
      // between two rows (e.row), so they never overlap before rising apart.
      // Each number springs in, hops sideways in a little arc and fades as it rises (juice.js).
      const m = splatMotion(e, age, this._splatM || (this._splatM = {}));
      let px = c.x - ox + splatSide(e) * 13 + m.dx, py = c.y - oy - 26 - (e.row || 0) * 11 + m.dy;
      // Start a little higher on a large boss, without sending the damage
      // numbers off a small screen when its head is already above the view.
      if (e.entity.def?.boss) py -= Math.min(Math.max(0, py - 36), 14 * (worldCreatureScale(e.entity.def) - 1));
      // A class's kill line (professionQuips.js) sits under the hero's feet and
      // drifts a little lower, clear of the XP counter that docks under the
      // minimap on phones: rising from the head, it ran into that counter.
      if (e.below) { px = c.x - ox; py = c.y - oy + 26 - m.dy * 0.3; }
      const hit = e.dmg > 0;
      const pop = e.instant ? 1 : m.scale * splatBump(e, this._now);
      const r = e.crit ? 10 : 8;
      setFrame(ctx, m0, px, py, pop * SPLAT_SCALE, m.rot);
      ctx.globalAlpha = m.alpha;
      // Device pixels a unit at rest; while a number pops past full size it
      // takes a larger stamp, so the spring never shows a stretched picture.
      const scale = Math.hypot(m0.a, m0.b) * SPLAT_SCALE;
      const res = stampRes(scale * (pop > 1.04 ? 1.5 : 1));
      if (e.secondary) {
        const damage = (e.critX ? '✦ ' : '') + splatNum(e.dmg - (e._heldDmg || 0));
        const label = e.secondary === 'splash' && e.hits - (e._heldHits || 0) > 1 ? `Splash ${damage}` : damage;
        ctx.globalAlpha *= 0.85;
        const st = textStamp(STAMP_LOOKS.secondary, label, res);
        drawStamp(ctx, st, 0, 16);
        this._hitBadge(e, stampWidth(ctx, st) / 2, 18);
        continue;
      }
      if (!hit && !e.text) {
        // A blow that didn't land: a soft "miss" puff rather than a zero.
        drawMissPuff(ctx, age, scale);
        continue;
      }
      if (e.text) {
        // A word instead of a number (e.g. "Dodged!"): a white sticker label.
        drawStamp(ctx, textStamp(STAMP_LOOKS.word, e.text, res));
        continue;
      }
      if (e.aoe && hit) {
        // Splash and area damage (cleaves, sweeps, ricochets, spell splash):
        // set apart from the main hit. A small white tag outlined in the
        // effect's colour, with the number in that colour, rising lower and
        // to the side, so the big red disc always reads as your main blow.
        const st = textStamp(e.critX ? STAMP_LOOKS.aoeCrit : STAMP_LOOKS.aoe, (e.critX ? '✦' : '') + splatNum(e.dmg), res, e.tint || '#ffb347');
        drawStamp(ctx, st, 10, 14);
        this._hitBadge(e, 10 + (stampWidth(ctx, st) + 9) / 2, 18);
        continue;
      }
      // Hit the monster's weakness: a small green "weak!" tag over the number,
      // on the first such number on each foe only (on every hit it piled up
      // into a column of "weak!"s; the arrow in the target tag says it too).
      if (e.weak && hit && (e.entity._weakTag ||= e) === e) drawStamp(ctx, textStamp(STAMP_LOOKS.weak, 'weak!', res), 0, -r - 4);
      if (e.critX) {
        // Critical hit: just a red number, a touch smaller for x2 and a touch bigger for x4 (a mega crit).
        const mega = e.critX >= 4;
        // Kept small (they used to dwarf the fight): a touch bigger than a plain hit, x4 a touch more.
        const label = splatNum(e.dmg - (e._heldDmg || 0));
        drawCritBurst(ctx, (mega ? 19 : 16) + label.length * 1.2, age * 0.0016, mega);   // a sticker star-burst behind it
        const st = textStamp(mega ? STAMP_LOOKS.megaCrit : STAMP_LOOKS.crit, label, res);
        drawStamp(ctx, st);
        if (e.hits >= 1.5) this._hitBadge(e, stampWidth(ctx, st) / 2 + 1, (mega ? 16 : 13.5) * 0.45);
        continue;
      }
      // Splat body: gold for a max hit, red for a hit, blue for a block/miss.
      const st = textStamp(e.crit ? STAMP_LOOKS.splatCrit : STAMP_LOOKS.splat, splatNum(e.dmg - (e._heldDmg || 0)), res,
        e.tint && hit ? e.tint : e.crit ? '#f2c029' : hit ? '#c81e1e' : '#39557d');
      drawStamp(ctx, st);
      const nw = stampWidth(ctx, st);
      this._hitBadge(e, nw > r * 1.6 ? nw / 2 + 4 : r, r - 2);
    }
    if (!m0) return;
    // Leave the canvas as a save and restore per number did: at the last
    // number's row when tilted, else at its own transform, at full opacity.
    ctx.setTransform(m0.a, m0.b, m0.c, m0.d, m0.e, m0.f);
    ctx.globalAlpha = 1;
  }

  /** Your status pill ("Poisoned" on its colour), stamped from a cached
   *  picture at the scale your row is drawn at. */
  _statusStamp(status) {
    const t = this.ctx.getTransform?.();
    return textStamp(STAMP_LOOKS.status, status[0], stampRes(t ? Math.hypot(t.a, t.b) : this._pillRes || 1), status[1]);
  }

  /** A number that stands for several hits (merged, or a volley) wears a small
   *  navy "×N" badge just right of `edge`, its middle `dy` below the number's.
   *  The badge is a cached pill (namepill.js), so it costs one drawImage. */
  _hitBadge(e, edge, dy) {
    const n = Math.round((e.hits || 1) - (e._heldHits || 0));
    if (n < 2) return;
    const { ctx } = this;
    const pill = namePill(ctx, `×${n >= 1000 ? splatNum(n) : n}`, 'hits', this._pillRes || pillRes(this.game.camera));
    drawPill(ctx, pill, edge + pill.w / 2 - 1, dy);
  }

  /** While you gather, a ring over the node fills once per attempt (each game
   *  tick), so you can see the work happening between items. */
  _drawGatherRing(ox, oy) {
    const { ctx, game } = this;
    const a = game.player.action;
    if (!a || !a.obj || !GATHER_RING[a.type] || game.player.isMoving || a.obj.depleted) return;
    const o = a.obj;
    if (Math.max(Math.abs(o.x - game.player.x), Math.abs(o.y - game.player.y)) > 1) return;
    const t = Math.max(0, Math.min(1, game.tickAcc / TICK_MS));
    const rock = o.def.type === 'rock' ? rockLayout(o) : null;
    const cx = o.x * TILE + TILE / 2 - ox + (rock?.dx || 0);
    const midY = o.y * TILE + TILE / 2 - oy;
    const label = rock && objectLabelAlpha(game, o, labelMode(game)) > 0;
    const cy = rock ? midY + (label ? rock.labelY - 22 : rock.progressY)
      : o.y * TILE - oy - (o.def.type === 'tree' ? 26 + 57 * ((resourceLook(o)?.sy ?? 1) - 1) : 4);
    ctx.save();
    if (this._pj) applyRow(ctx, this._pj, midY + (rock?.foot ?? 13));
    if (this._gatherRows?.length) {
      this._overhead?.at(midY + (rock?.foot ?? 13));
      this._place(cx, cy, 11, 11);
    }
    ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.strokeStyle = '#22304A'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = GATHER_RING[a.type]; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, 5.5, -Math.PI / 2, -Math.PI / 2 + t * Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  _healthBar(cx, cy, frac, boss) {
    const { ctx } = this;
    const w = boss ? 60 : 30, h = boss ? 6 : 5;
    frac = Math.max(0, Math.min(1, frac));
    const x = cx - w / 2;
    // frame (the navy ink, as every outline)
    ctx.fillStyle = 'rgba(34,48,74,0.75)'; ctx.fillRect(x - 1, cy - 1, w + 2, h + 2);
    // empty track + filled portion (green→amber→red by remaining health)
    ctx.fillStyle = '#5a1212'; ctx.fillRect(x, cy, w, h);
    const hue = Math.round(120 * frac); // 120 green -> 0 red
    ctx.fillStyle = `hsl(${hue},75%,46%)`;
    ctx.fillRect(x, cy, w * frac, h);
    // top gloss + a darker base line for a rounded look
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, cy, w * frac, 1.5);
    ctx.fillStyle = 'rgba(34,48,74,0.3)'; ctx.fillRect(x, cy + h - 1, w, 1);
    // boss bars get segment ticks
    if (boss) {
      ctx.fillStyle = 'rgba(34,48,74,0.45)';
      for (let i = 1; i < 4; i++) ctx.fillRect(x + (w / 4) * i, cy, 1, h);
    }
  }
}

// The swell's wash colours, one string per alpha step (to 0.001, as written
// before), made once rather than for every water tile on every redraw.
const SWELL_RGB = ['255,255,255', '30,90,140'];
const _swell = [new Map(), new Map()];
export function swellFill(dark, a) {
  const k = Math.round(a * 1000), m = _swell[dark];
  let s = m.get(k);
  if (s === undefined) { s = `rgba(${SWELL_RGB[dark]},${(k / 1000).toFixed(3)})`; m.set(k, s); }
  return s;
}

/** Where a hit number sits across (in steps of 13px from the middle). The
 *  middle column over a head belongs to its health bar, target tag and name,
 *  so numbers keep at least SPLAT_SIDE steps to the left or right of it (the
 *  same side their hop drifts to, juice.js), rather than covering them. */
export const SPLAT_SIDE = 1.25;
export function splatSide(e) {
  const fan = e.fan || 0;
  if (Math.abs(fan) >= SPLAT_SIDE) return fan;
  const dir = fan > 0 ? 1 : fan < 0 ? -1 : (e.row ? -1 : 1);
  return dir * SPLAT_SIDE;
}

/** A merged hitsplat's quick re-pop (1 when not bumping): up by a third and back over 160ms. */
const BUMP_MS = 160;
export function splatBump(e, now) {
  const t = e._bumpAt === undefined ? -1 : now - e._bumpAt;
  return t >= 0 && t < BUMP_MS ? 1 + 0.35 * Math.sin((t / BUMP_MS) * Math.PI) : 1;
}

function clamp8(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }
