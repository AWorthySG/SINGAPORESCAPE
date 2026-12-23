// Port raids use the town's own painted facade throughout. Cache only the
// discrete damage states in the regular sprite cache, never the moving parts.
import { drawBuildingSun, drawLayeredObject } from './streetdepth.js';
import { TILE } from '../config.js';

const INK = '#302533', GOLD = '#ffdb77', FALL_MS = 680;

function stroke(c, colour, width) {
  c.strokeStyle = colour; c.lineWidth = width; c.stroke();
}

function oval(c, colour, x, y, rx, ry) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  c.fillStyle = colour; c.fill();
}

function shape(c, colour, points, outline = 0) {
  c.beginPath(); c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath(); c.fillStyle = colour; c.fill();
  if (outline) stroke(c, INK, outline);
}

function timber(c, x, y, u, v, fresh = false) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(u, v);
  stroke(c, INK, 5); stroke(c, fresh ? '#c58342' : '#735046', 3);
  c.save(); c.translate(0, -.8);
  stroke(c, fresh ? '#ffdc87' : '#d48e59', 1); c.restore();
}

function scaffold(c) {
  for (const x of [12, 50]) {
    timber(c, x, 89, x + 38, 53, true);
    timber(c, x, 53, x + 38, 89, true);
  }
  for (const x of [12, 50, 88]) timber(c, x, 94, x, 30, true);
  for (const y of [38, 57, 87]) {
    timber(c, 7, y, 93, y, true);
    for (const x of [12, 50, 88]) {
      c.beginPath(); c.moveTo(x - 2, y - 2); c.lineTo(x + 2, y + 2);
      stroke(c, INK, 4); stroke(c, '#ffeda2', 2);
    }
  }
  // A short ladder leads to the planked work deck.
  for (let i = 0; i < 6; i++) timber(c, 63 + i, 62 + 6 * i, 73 + i, 62 + 6 * i, true);
  for (const x of [62, 74]) timber(c, x, 55, x + 7, 96, true);
}

// A jagged course of original masonry, then tumbled beams and roof tiles.
// Coordinates in the cache are fractions of the source picture (0–100).
function wreck(c, img, rebuilding, seed) {
  oval(c, '#30233274', 50, 87, 49, 12);
  c.save();
  c.beginPath(); c.moveTo(0, 100);
  for (let i = 0; i <= 14; i++) {
    const height = rebuilding ? 43 : 23;
    const notch = 8 * Math.sin(i * 2 + seed) + 5 * Math.cos(i * 4.2 + seed);
    c.lineTo(i * 100 / 14, 100 - height + notch);
  }
  c.lineTo(100, 100); c.clip();
  c.drawImage(img, 0, 0, 100, 100);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = rebuilding ? '#5a344530' : '#271e30ac'; c.fillRect(0, 0, 100, 100);
  c.restore();
  if (rebuilding) return scaffold(c);
  timber(c, 18, 88, 44, 65); timber(c, 51, 84, 87, 73); timber(c, 33, 82, 72, 92);
  for (let i = 0; i < 23; i++) {
    const x = 8 + (i * 37 + seed) % 84;
    const y = 77 + i * .76 + Math.sin(i + seed) * 2;
    const s = .5 + .38 * (1 + Math.sin(i * 3.8 + seed));
    c.save(); c.translate(x, y); c.rotate(Math.sin(i + seed) * .65); c.scale(s, s);
    shape(c, i % 3 ? '#766471' : '#b75739', [-6,2, -4,-3, 2,-5, 6,-2, 5,3, -3,4], 1.5);
    shape(c, i % 3 ? '#c2a499' : '#ffac64', [-4,-2, 2,-4, 5,-2, 1,-1]);
    c.restore();
  }
}

// Keep the soot and fissures inside the painted silhouette, including when
// the target is a bridge or an open-sided market.
function damage(c, img, stage, seed) {
  c.save();
  if (stage >= 3) {
    const x = 28 + seed % 39;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(x - 13, 0); c.lineTo(x - 6, 31);
    c.lineTo(x + 1, 28); c.lineTo(x + 3, 43); c.lineTo(x + 16, 0);
    c.lineTo(100, 0); c.lineTo(100, 100); c.lineTo(0, 100); c.clip();
  }
  c.drawImage(img, 0, 0, 100, 100);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = ['','#361c241a','#361c2440','#28192c72'][stage];
  c.fillRect(0, 0, 100, 100);
  for (let i = 0; i < stage; i++) {
    c.save(); c.translate(22 + (seed + 23 * i) % 57, 27 + (seed + 17 * i) % 33);
    if (i % 2) c.scale(-1, 1);
    const soot = c.createRadialGradient(0, 9, 1, 0, 9, 19);
    soot.addColorStop(0, '#251c2aeb'); soot.addColorStop(1, '#301c2600');
    c.fillStyle = soot; c.fillRect(-20, -11, 40, 40);
    shape(c, INK, [-8,-9, 3,4, -1,10, 11,8, 1,13, 6,18, -1,32, 2,18, -7,11, -1,4]);
    shape(c, '#fc9956', [-2,0, 1,4, -3,10, 1,15, -5,10, 0,4]);
    c.restore();
  }
  c.restore();
}

function bakedFacade(cache, key, img, w, h, stage, seed) {
  if (!stage) return img;
  return cache('siege/' + key + '/' + stage, { x0: 0, y0: 0, w, h }, c => {
    c.scale(w / 100, h / 100);
    c.lineCap = c.lineJoin = 'round';
    if (stage >= 4) wreck(c, img, stage === 5, seed);
    else damage(c, img, stage, seed);
  }) || img;
}

function flame(c, x, y, size, t) {
  c.save(); c.translate(x, y);
  const wave = Math.sin(t * 8);
  c.scale(size, size * (1 + wave * .11));
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-.5, -.06, -.23, -.36, -.32, -.6);
    c.quadraticCurveTo(-.19, -.55, -.15, -.38);
    c.bezierCurveTo(-.18, -.7, .1 + wave * .22, -.73, wave * .15, -1);
    c.quadraticCurveTo(.29, -.8, .16, -.42);
    c.quadraticCurveTo(.26, -.47, .29, -.56);
    c.quadraticCurveTo(.48, -.11, 0, 0);
    c.fillStyle = i === 0 ? '#ee481c' : i === 1 ? '#ffaf20' : '#fff598'; c.fill();
    if (i === 0) stroke(c, '#842527', .05);
    c.scale(.64, .69);
  }
  c.restore();
}

function fire(c, w, h, stage, t, calm) {
  const ruin = stage === 4, size = Math.min(w, h) * (ruin ? .22 : .31);
  const n = ruin ? 3 : Math.min(4, 1 + stage);
  for (let i = 0; i < n; i++) {
    const x = w * (.5 + (i - (n - 1) / 2) * .21);
    const y = h * (ruin ? .89 : .53 + Math.sin(i * 4) * .15);
    const phase = t + 3.2 * i;
    if (!calm) {
      for (let j = 0; j < 3; j++) {
        const p = (phase * .77 + j / 3) % 1, r = (p + .35) * size * .23;
        c.save(); c.globalAlpha *= (1 - p) * .65;
        oval(c, '#473745', x + p * size * .4, y - size * (.7 + p), r, r);
        c.restore();
        oval(c, GOLD, x + size * .21 * Math.sin(phase * 3 + j), y - size * (.6 + p), 1 - p, 2 - p);
      }
    }
    flame(c, x, y, size * (i % 2 ? .81 : 1), phase);
  }
}

// Each section of the actual facade slips, tips and falls into the footprint.
// The ground clip retains the fallen roofline behind the static debris.
function collapse(c, img, w, h, p) {
  c.save(); c.beginPath(); c.rect(0, 0, w, h * .94); c.clip();
  for (let i = 0; i < 4; i++) {
    const q = Math.max(0, p * 1.35 - (i * 3 % 4) * .08), x = w * (i + .5) / 4;
    c.save(); c.translate(x, h * (.55 + q * q)); c.rotate((1.5 - i) * q * .42);
    c.beginPath(); c.rect(-w / 8, -.55 * h, w / 4, h); c.clip();
    c.drawImage(img, -x, -.55 * h, w, h); c.restore();
  }
  c.restore();
  for (let i = 0; i < 8; i++) {
    const x = w * (.5 + (i - 3.5) * .12 * p), r = h * (.05 + .12 * p);
    c.save(); c.globalAlpha *= Math.sin(p * Math.PI) * .76;
    oval(c, i % 2 ? '#b5876e' : '#dfbf94', x, h * (.86 - (i % 3) * p * .09), r, r * .84);
    c.restore();
  }
}

function splinters(c, w, h, p, seed) {
  for (let i = 0; i < 8; i++) {
    const dx = Math.sin(seed + i * 4.5), lift = .21 + .21 * Math.cos(i * 5);
    c.save(); c.translate(w * (.5 + dx * p * .46), h * (.53 - lift * p + .46 * p * p));
    c.rotate(dx * p * 7); c.globalAlpha *= 1 - p * p;
    shape(c, i % 3 ? '#f4ad5d' : '#df5b33', [-2,-4, 2,-2, 1,4, -1,2], 1);
    c.restore();
  }
}

function targetBar(c, w, hp) {
  c.save(); c.translate(w / 2, -12);
  c.beginPath();
  if (c.roundRect) c.roundRect(-44, -9, 88, 18, 8);
  else c.rect(-44, -9, 88, 18);
  c.fillStyle = '#192638'; c.fill(); stroke(c, GOLD, 1.5);
  c.fillStyle = '#703742'; c.fillRect(-39, -4, 43, 8);
  c.fillStyle = hp > 30 ? '#ffa930' : '#ff5140'; c.fillRect(-39, -4, .43 * hp, 8);
  c.fillStyle = '#fff6b4'; c.fillRect(-39, -4, .43 * hp, 2);
  c.fillStyle = '#192638';
  for (let i = 1; i < 5; i++) c.fillRect(-39 + i * 8.6, -4, 1, 8);
  c.fillStyle = '#fff7df'; c.font = '900 12px Nunito,sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.ceil(hp) + '%', 24, .8);
  shape(c, GOLD, [-5,9, 5,9, 0,14]);
  c.restore();
}

// A creature's lock ring would sit behind the doorway. Frame the full
// building instead, with the same cyan preview and red lock as combat.
export function drawSiegeFocus(c, game, obj, cx, cy, box, time, calm) {
  const target = obj.siege?.target;
  if (!target?.alive || target.siegeBuilding !== obj) return;
  const preview = !game.aim?.cancel && game.aim?.foe === target;
  const locked = game.player.target === target;
  const hover = game.hover?.npc === target || game.hover?.obj === obj || game.worldSelection?.ref === target;
  if (!preview && !locked && !hover) return;
  const colour = preview ? (game.aim.invalid ? '#ff786f' : '#64f4ef') : locked ? '#ff5445' : GOLD;
  const w = box?.w ?? (obj.def.footprint?.[0] || 1) * TILE;
  const h = box?.h ?? (obj.def.footprint?.[1] || 1) * TILE;
  const gap = calm ? 2 : 2 + 1.8 * Math.sin(time * .008);
  c.save();
  c.translate(cx, cy + (box?.foot ?? TILE / 2) - h / 2);
  c.lineJoin = c.lineCap = 'round';
  c.beginPath();
  for (let dx = -1; dx <= 1; dx += 2) {
    for (let dy = -1; dy <= 1; dy += 2) {
      const x = dx * (w / 2 + gap), y = dy * (h / 2 + gap);
      c.moveTo(x - dx * 15, y);
      c.lineTo(x, y);
      c.lineTo(x, y - dy * 15);
    }
  }
  stroke(c, INK, 7); stroke(c, colour, 4); stroke(c, '#fff9e6', 1);
  c.restore();
}

export function drawSiegeBuilding(c, siege, img, key, { x, y, w, h }, time, calm, alpha, light, cache) {
  const { hp, active, burning, lastHit, fallenAt, rebuilding } = siege;
  const stage = rebuilding ? 5 : hp <= 0 ? 4 : hp <= 30 ? 3 : hp <= 60 ? 2 : hp < 100 ? 1 : 0;
  const standing = stage < 4;
  const fall = !calm && fallenAt != null && stage === 4 ? Math.max(0, (time - fallenAt) / FALL_MS) : 1;
  const hit = !calm && lastHit != null && standing ? Math.max(0, (time - lastHit) / 340) : 1;
  let seed = 0;
  for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) % 997;
  const t = (calm ? 0 : time / 1000) + seed;
  const facade = bakedFacade(cache, key, img, w, h, stage, seed);
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
  if (active && standing && (siege.focused || hp < 100)) {
    oval(c, '#f77b244d', w / 2, h * .88, w * .51, h * .14);
    stroke(c, '#922e22', 5); stroke(c, GOLD, 2.4 + .5 * Math.sin(t * 5));
  }
  c.save();
  if (hit < 1) c.translate(Math.sin(hit * 16) * 2 * (1 - hit), 0);
  if (alpha < 1) drawLayeredObject(c, facade, 0, 0, w, h, alpha, .34);
  else c.drawImage(facade, 0, 0, w, h);
  if (standing && light) drawBuildingSun(c, facade, 0, 0, w, h, light, alpha);
  c.restore();
  c.save(); c.globalAlpha *= alpha;
  if (fall < 1) collapse(c, bakedFacade(cache, key, img, w, h, 3, seed), w, h, fall);
  if (burning && !rebuilding) fire(c, w, h, stage, t, calm);
  if (fall < 1 || hit < 1) splinters(c, w, h, Math.min(hit, fall), seed);
  c.restore();
  // One large readout for the selected target. Keep the street legible
  // when several stalls are on screen or caught in the same blast.
  if (active && standing) {
    if (siege.focused) targetBar(c, w, hp);
    else if (hp < 100) {
      c.fillStyle = INK; c.fillRect(w / 2 - 18, -7, 36, 6);
      c.fillStyle = GOLD; c.fillRect(w / 2 - 17, -6, .34 * hp, 4);
    } else {
      shape(c, INK, [w/2-6,-9, w/2+6,-9, w/2,0]);
      shape(c, GOLD, [w/2-4,-8, w/2+4,-8, w/2,-2]);
    }
  }
  c.restore();
}
