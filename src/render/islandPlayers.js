// The island feed describes an activity and facing, never game actions. Keep
// the pose clocks, turn history and hand markers entirely on the drawing side.
import { TILE, TICK_MS } from '../config.js';
import { REACTIONS } from '../arena/islandProtocol.js';
import { CLASS_BY_ID, starterWeapon } from '../data/classes.js';
import { canDualWield, starterOffhand } from '../game/equipment.js';
import { sharedAppearance, sharedMove } from '../game/islandOutfit.js';
import { onGround, TURN_MS } from '../game/character.js';
import { HERO_CLIPS, attachFishing, blendHeroFrame, drawFishingGear, sampleActiveSkill, sampleHeroClip, weaponClipId } from './heroanim.js';
import { drawPlayer } from './sprites.js';
import { drawRide, hasCab, rideHeight } from './vehicleRide.js';
import { vehiclePassive } from '../data/abilities.js';
import { drawSunShadow, footfall } from './shadows.js';
import { rowBoxOff, rowTransform } from './projection.js';
import { namePill, drawPill } from './namepill.js';
import { itemIconImage } from './icons.js';

const WORK = {
  mine: ['mine', 'bronze_pickaxe'], chop: ['woodcut', 'bronze_axe'],
  fish: ['fish_rod', 'fishing_rod'], gather: ['forage', 'butterfly_pea'],
};
const FLAT = { a: 1, d: 1, e: 0, f: 0 };

function newAvatar(p, time) {
  const weaponId = starterWeapon(p.cls), dualWield = canDualWield(weaponId, p.cls);
  const offhandWeaponId = dualWield ? starterOffhand(p.cls) : null;
  const cls = CLASS_BY_ID[p.cls];
  const look = sharedAppearance(p);
  const gear = look?.gear || { weaponId, offhandWeaponId, dualWield, hasWeapon: !!weaponId };
  return {
    id: p.id, visual: p.visual, blend: {}, body: {}, label: {}, transform: {}, time, age: 0,
    // People already standing at a busy stop should breathe independently.
    idleOffset: parseInt(String(p.id).slice(0, 4), 16) || 0,
    opts: {
      jobClass: p.cls, entity: {}, weaponType: cls.style, ...gear,
      costume: look?.outfit, outfitClass: look?.outfitClass, weaponTint: look?.weaponTint,
      facing: {}, fx: p.dx < 0 ? -1 : 1, hurt: 0, finish: {}, gait: { phase: 0, move: 0, turn: 0, run: false },
    },
    clip: { jobClass: p.cls, weapon: look?.weapon || cls.weapon, dual: gear.dualWield, offhand: gear.offhandWeaponId },
  };
}

// Show the rod animation with its generic silver fish. No catch or damage
// events from a visitor enter the local player's game.
function fishingFrame(s) {
  const cast = HERO_CLIPS.fish_rod_cast.dur, wait = HERO_CLIPS.fish_rod.dur, haul = HERO_CLIPS.fish_rod_reel.dur;
  const n = Math.floor(s.age / (cast + wait + haul)), t = s.age % (cast + wait + haul);
  const phase = t < cast ? 'cast' : t < cast + wait ? 'wait' : 'haul';
  const id = phase === 'cast' ? 'fish_rod_cast' : phase === 'wait' ? 'fish_rod' : 'fish_rod_reel';
  const k = t < cast ? t / cast : t < cast + wait ? (t - cast) / wait : (t - cast - wait) / haul;
  const { facing, fx } = s.opts;
  if (s.cast !== n) { s.cast = n; s.flight = {}; }
  return attachFishing(sampleHeroClip(id, k, s.clip), {
    tool: 'rod', phase, k, t, n, face: fx, tx: facing.dx * TILE, ty: facing.dy * TILE, flight: s.flight,
  });
}

function motion(s, p) {
  const { opts, clip, age, activity } = s;
  const work = Object.hasOwn(WORK, activity) && WORK[activity];
  clip.tool = work ? work[1] : null;
  clip.kind = work ? 'skill' : activity === 'fight' ? 'combat' : 'pose';
  if (activity === 'fish') return fishingFrame(s);
  if (work) return sampleHeroClip(work[0], (age % TICK_MS) / TICK_MS, clip);
  const move = sharedMove(p);
  if (move) {
    const frame = sampleActiveSkill(move.skill.id, move.u, clip);
    frame.look = { facing: opts.facing, faceX: opts.fx, elevation: opts.facing.dy * .7 };
    return frame;
  }
  if (activity === 'fight') {
    const serial = Math.floor(age / 900);
    const id = weaponClipId(clip.weapon, clip.dual, serial);
    const frame = sampleHeroClip(id, (age % 900) / 900, clip);
    frame.attackSerial = serial;
    frame.look = { facing: opts.facing, faceX: opts.fx, elevation: opts.facing.dy * .7 };
    return frame;
  }
  if (s.emote === 'cheer' && !opts.calm && s.emoteAge < HERO_CLIPS.cheer.dur) {
    return sampleHeroClip('cheer', s.emoteAge / HERO_CLIPS.cheer.dur, clip);
  }
  if (opts.moving) return sampleHeroClip('walk', 0, clip);
  const idle = HERO_CLIPS.idle.dur;
  return sampleHeroClip('idle', opts.calm ? 0 : ((age + s.idleOffset) % idle) / idle, clip);
}

function update(s, p, frame) {
  const { time, calm, trim, light } = frame, { opts } = s, { gait, facing } = opts;
  const dt = Math.max(0, time - s.time);
  s.time = time;
  s.age = s.activity === p.activity ? s.age + dt : 0;
  s.emoteAge = s.emote === p.emote ? s.emoteAge + dt : 0;
  s.emote = REACTIONS.includes(p.emote) ? p.emote : '';
  s.activity = p.activity;
  if (p.activity !== 'fish') s.cast = null;
  const distance = s.x == null ? 0 : Math.hypot(p.x - s.x, p.y - s.y);
  s.x = p.x; s.y = p.y;
  // Use actual interpolated travel for each footfall. Teleporting across
  // regions mustn't play dozens of steps or turn the character backwards.
  const stepping = distance > .0001 && distance < 1.5;
  if (stepping) gait.phase += distance;
  const walk = stepping || p.activity === 'walk';
  gait.move += ((walk ? 1 : 0) - gait.move) * (1 - Math.exp(-dt / 82));
  gait.run = stepping && distance * 400 > dt;
  gait.turn = calm ? 0 : Math.max(0, gait.turn - dt / TURN_MS);
  const face = Math.sign(p.dx) || opts.fx;
  if (face !== opts.fx && !calm) gait.turn = 1 - gait.turn;
  opts.fx = face;
  facing.dx = p.dx; facing.dy = p.dy;
  opts.moving = walk;
  opts.time = opts.finish.time = time;
  opts.finish.still = trim || calm;
  opts.light = light;
  opts.calm = s.clip.calm = calm;
  opts.low = s.clip.low = trim;
  opts.anim = blendHeroFrame(s.blend, motion(s, p), time);
  opts.swingK = opts.anim.kind === 'combat' ? opts.anim.u : -1;
  s.mounted = opts.anim.kind !== 'skill' && !!vehiclePassive(p.cls);
  s.cab = s.mounted && hasCab(p.cls);
}

// CSS pixel bounds use the very same upright row as the sprite and its name.
// The screen is already in CSS pixels after zoom, regardless of device DPR.
function bounds(box, row, zoom, x, y, hw, hh) {
  box.x = (row.a * x + row.e) * zoom;
  box.y = (row.d * y + row.f) * zoom;
  box.hw = hw * row.a * zoom;
  box.hh = hh * row.d * zoom;
}

function inside(box, x, y) {
  return box && Math.abs(x - box.x) <= box.hw && Math.abs(y - box.y) <= box.hh;
}

export class IslandPlayers {
  constructor() {
    this.actors = new Map();
    this.rows = [];
    this.local = {};
    this.point = {};
    this.frame = 0;
  }

  prepare(people, frame) {
    const { ox, oy, vw, vh, pj, hero, zoom } = frame;
    this.frame++;
    this.rows.length = 0;
    this.hasHero = !!hero;
    if (hero) {
      const x = hero.x - ox, y = hero.y - oy;
      const row = pj ? rowTransform(pj, y + 12) : FLAT;
      bounds(this.local, row, zoom, x, y - 11, hasCab(frame.ride) ? 45 : frame.ride ? 26 : 16, 26);
    }
    for (const p of people) {
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Object.hasOwn(CLASS_BY_ID, p.cls)) continue;
      const x = (p.x + .5) * TILE, y = (p.y + .5) * TILE;
      const cx = x - ox;
      if (cx < -80 || cx > vw + 80) continue;
      const point = this.point;
      point.x = x; point.y = y; point.lift = 0;
      const cy = onGround(point).y - oy;
      if (cy < -64 || cy > vh + 100 || (pj && rowBoxOff(pj, cy + 12, cx - 80, cy - 100, cx + 80, cy + 64))) continue;
      let s = this.actors.get(p.id);
      if (!s || s.opts.jobClass !== p.cls || s.visual !== p.visual) {
        s = newAvatar(p, frame.time);
        this.actors.set(p.id, s);
      }
      s.frame = this.frame;
      s.cx = cx; s.cy = cy; s.lift = point.lift;
      s.name = p.name; s.selected = p.selected;
      s.hasLabel = false;
      update(s, p, frame);
      const row = pj ? rowTransform(pj, cy + 12, 0, s.transform) : FLAT;
      s.hw = s.cab ? 44 : s.mounted ? 24 : 14;
      s.hh = s.mounted ? 26 : 24;
      bounds(s.body, row, zoom, cx, cy - 11, s.hw, s.hh);
      const shared = hero && Math.abs(s.body.x - this.local.x) < s.body.hw + this.local.hw &&
        Math.abs(s.body.y - this.local.y) < s.body.hh + this.local.hh;
      s.alpha = shared ? .4 : frame.hazards ? .72 : 1;
      this.rows.push(s);
    }
    for (const [id, s] of this.actors) if (s.frame !== this.frame) this.actors.delete(id);
    return this.rows;
  }

  pick(x, y) {
    let front = null;
    for (const s of this.rows) {
      if (s.hasLabel && inside(s.label, x, y)) return { id: s.id, label: true };
      if (inside(s.body, x, y) && (!front || s.y >= front.y)) front = s;
    }
    if (!front || (this.hasHero && inside(this.local, x, y))) return null;
    return { id: front.id, depth: front.y + .5 };
  }
}

export function drawIslandShadow(ctx, s, sun) {
  const { cx, cy, cab, mounted, selected, opts } = s;
  const { gait, anim } = opts;
  if (mounted) drawSunShadow(ctx, cx, cy + 13, cab ? 42 : 18, cab ? 7 : 4, null, 0, 0);
  else drawSunShadow(ctx, cx, cy + 13, 10, 4.5, sun, footfall(gait.phase, gait.move > 0) * gait.move * .5, Math.max(0, -anim.ch.by));
  if (!selected) return;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy + 13, cab ? 46 : mounted ? 24 : 17, cab ? 10 : 7, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#21354a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#ffe18b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

export function drawIslandPlayer(ctx, s) {
  const { opts, cx, cy } = s;
  ctx.save();
  ctx.globalAlpha *= s.alpha;
  if (s.mounted) {
    drawRide(ctx, opts.jobClass, cx, cy + 13, rideHeight(opts.jobClass), opts.fx, opts.time, opts.moving && !opts.calm, opts.anim);
  } else {
    drawPlayer(ctx, cx, cy - 2, opts);
    if (opts.anim.fish) drawFishingGear(ctx, opts.anim, cx, cy);
  }
  ctx.restore();
}

// A little die-cut sticker instead of a system emoji so each reaction keeps
// its shape and colour on desktop, iOS and Android.
export function drawIslandSticker(ctx, emote, x, y, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = '#21354a'; ctx.lineWidth = 1.25;
  ctx.fillStyle = '#fffbed';
  ctx.beginPath(); ctx.arc(0, 0, 11, .65 * Math.PI, 2.35 * Math.PI);
  ctx.lineTo(0, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (emote === 'wave') {
    ctx.rotate(-.28 + .26 * Math.sin(t / 108));
    ctx.fillStyle = '#ffcd75';
    ctx.beginPath(); ctx.moveTo(-4, 5); ctx.lineTo(-7, 0);
    ctx.quadraticCurveTo(-8, -3, -5, -2); ctx.lineTo(-4, -.5);
    ctx.lineTo(-4, -5); ctx.quadraticCurveTo(-3, -8, -1.5, -5);
    ctx.lineTo(-1.5, -2); ctx.lineTo(-1.5, -7); ctx.quadraticCurveTo(0, -9, 1, -7);
    ctx.lineTo(1, -2); ctx.lineTo(1, -5); ctx.quadraticCurveTo(2.5, -8, 3.5, -5);
    ctx.lineTo(3.5, -1); ctx.lineTo(3.5, -3); ctx.quadraticCurveTo(5, -5, 6, -3);
    ctx.lineTo(6, 1); ctx.quadraticCurveTo(5, 9, -4, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(1, 1, 8.3, -1, -.42); ctx.stroke();
  } else if (emote === 'heart') {
    const k = 1 + .09 * Math.sin(t / 130);
    ctx.scale(k, k);
    ctx.fillStyle = '#ff8095';
    ctx.beginPath(); ctx.moveTo(0, 6.5);
    ctx.bezierCurveTo(-14, -3, -4, -10, 0, -4);
    ctx.bezierCurveTo(4, -10, 14, -3, 0, 6.5); ctx.fill(); ctx.stroke();
  } else if (emote === 'cheer') {
    ctx.rotate(.19 * Math.sin(t / 140));
    ctx.fillStyle = '#ffd152'; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5, r = i % 2 ? 4.1 : 8;
      ctx.lineTo(r * Math.sin(angle), -r * Math.cos(angle));
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.translate(0, Math.sin(t / 145));
    ctx.fillStyle = '#65dfbb';
    ctx.beginPath(); ctx.arc(0, -2, 5.5, .78 * Math.PI, 2.22 * Math.PI);
    ctx.lineTo(0, 7.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#21354a'; ctx.beginPath(); ctx.arc(0, -2, 2, 0, 2 * Math.PI); ctx.fill();
  }
  ctx.restore();
}

function reaction(r, x, y, emote, calm) {
  const top = r._openLabelY(x, y, 12, 14, -1, 2);
  if (top == null) return;
  r._place(x, top, 12, 14);
  drawIslandSticker(r.ctx, emote, x, top, calm ? 0 : r._now);
}

// Draw after combat warnings, taking the same screen-space reservations as
// the other labels. A visitor's tag always yields to your body and HUD.
export function drawIslandLabels(r, rows, mode, hero, ox, oy, calm) {
  const { game, ctx } = r;
  const local = game.sharedIsland?.myEmote;
  if (game.photoMode || (!rows?.length && !local)) return;
  if (hero) {
    const x = hero.x - ox, y = hero.y - oy, ride = game.player.vehicleRide;
    r._overheadRow(y + 12);
    r._place(x, y - 11, hasCab(ride?.cls) ? 45 : ride ? 26 : 16, 26);
    if (REACTIONS.includes(local)) reaction(r, x, y - (ride ? 59 : 53), local, calm);
  }
  if (!rows?.length) return;
  // A row of people at a station should never put a name over a face.
  for (const s of rows) {
    r._overhead.at(s.cy + 12);
    r._place(s.cx, s.cy - 11, s.hw, s.hh);
  }
  // Give a selected traveller or a brief greeting the first clear line.
  for (let priority = 2; priority >= 0; priority--) for (const s of rows) {
    if ((s.selected ? 2 : s.emote ? 1 : 0) !== priority) continue;
    const { cx, cy, emote } = s;
    r._overheadRow(cy + 12);
    let y = cy - (s.mounted ? 52 : 46);
    if (mode !== 'off') {
      const icon = s.clip.tool || (s.activity === 'fight' ? s.opts.weaponId : null);
      const img = icon && itemIconImage(icon);
      const pill = namePill(ctx, s.name, s.selected ? 'tagStrong' : 'tagEven', r._pillRes, img?.naturalWidth ? img : null);
      const hw = pill.w / 2 + 1, hh = (pill.h + 2) / 2;
      const line = r._openLabelY(cx, y, hw, hh, -1, priority ? 3 : 1);
      if (line != null) {
        r._place(cx, line, hw, hh);
        drawPill(ctx, pill, cx, line);
        bounds(s.label, r._overhead.row, game.camera.zoom || 1, cx, line, hw, hh);
        s.hasLabel = true;
        y = line - hh - 15;
      }
    }
    if (emote) reaction(r, cx, y, emote, calm);
  }
}
