import { professionRigSrc } from './professionArt.js';
import { heroLit } from './herolight.js';
import { smooth } from './motionkit.js';

// Both vehicles use a 100-unit high drawing, viewed from the kerb. Wheel
// contact stays fixed while the sprung body and the rider's knees give.
const ink = '#192238';
const cream = '#fff6ce';
const heads = new Map();

function shade(ctx, top, bottom, ...colours) {
  const paint = ctx.createLinearGradient?.(0, top, 0, bottom);
  if (!paint?.addColorStop) return colours[0];
  colours.forEach((colour, i) => paint.addColorStop(i / (colours.length - 1), colour));
  return paint;
}

function paint(ctx, fill, stroke, width) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function path(ctx, points, fill, stroke = ink, width = 2.5) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  if (fill) ctx.closePath();
  paint(ctx, fill, stroke, width);
}

function oval(ctx, x, y, rx, ry, fill, stroke = ink, width = 2.5) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  paint(ctx, fill, stroke, width);
}

function panel(ctx, x, y, w, h, r, fill, stroke = ink, width = 2.5) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  paint(ctx, fill, stroke, width);
}

export function rideHead(cls) {
  if (cls !== 'bus_captain' && cls !== 'delivery_rider') return null;
  if (!heads.has(cls) && typeof Image !== 'undefined') {
    const image = new Image();
    image.src = professionRigSrc(cls, 'head');
    heads.set(cls, image);
  }
  return heads.get(cls);
}

function driver(ctx, cls, x, y, height) {
  // The rig layers are full-height transparent sheets. Only the painted
  // head rectangle belongs in the windscreen or above the rider's jacket.
  const bus = cls === 'bus_captain';
  const sw = bus ? 131 : 141, sh = bus ? 116 : 132;
  const image = rideHead(cls);
  if (image?.complete && image.naturalWidth) {
    ctx.drawImage(heroLit(image), 0, 0, sw, sh, x, y, height * sw / sh, height);
    return;
  }
  // Give the driver a smile even on the first frame as the art loads.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / 40, height / 40);
  oval(ctx, 22, 20, 20, 19, bus ? '#503446' : '#78d730');
  oval(ctx, 25, 24, 17, 15, '#ffdbab');
  for (const eye of [19, 33]) path(ctx, [eye - 3, 23, eye, 20, eye + 3, 23], null);
  path(ctx, [21, 27, 26, 32, 31, 27], '#fa7161', ink, 2);
  ctx.restore();
}

function wheel(ctx, x, y, radius, roll, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius * (.86 - .29 * Math.abs(turn)), radius);
  oval(ctx, .18, -.04, .93, .92, '#10192a', ink, .16);
  oval(ctx, 0, 0, .92, .92, shade(ctx, -1, 1, '#657386', '#2a3545', '#141727'), ink, .16);
  oval(ctx, 0, 0, .65, .65, shade(ctx, -.6, .6, '#f5ffff', '#92a2bb'), ink, .12);
  ctx.rotate(roll);
  for (let i = 0; i < 5; i++) {
    oval(ctx, 0, -.41, .115, .16, '#425674', null);
    ctx.rotate(Math.PI * 2 / 5);
  }
  oval(ctx, 0, 0, .21, .21, '#f2e6be', '#374461', .1);
  ctx.restore();
}

function busSide(ctx, along, slope, brake) {
  ctx.save();
  ctx.transform(along, slope, 0, 1, 0, 0);
  panel(ctx, 2, 9, 98, 70, 7, shade(ctx, 9, 79, '#deff58', '#a5dd26', '#77bf23', '#428c39'), ink, 3.5);
  path(ctx, [7, 13, 91, 13], null, '#f7ffad', 2);
  path(ctx, [5, 60, 22, 60, 37, 54, 94, 54, 94, 57, 38, 57, 23, 64, 5, 64], '#edfaaa', null);
  panel(ctx, 4, 18, 92, 35, 4, ink, null);
  const glass = shade(ctx, 21, 50, '#92e9fa', '#407897', '#253a52');
  for (const x of [7, 21, 55]) {
    const w = x === 55 ? 17 : 12;
    panel(ctx, x, 22, w, 27, 2, glass, null);
    path(ctx, [x + 1, 34, x + 6, 22, x + 10, 22, x + 1, 43], '#deffff66', null);
    path(ctx, [x, 30, x + w, 30], null, ink, 1.6);
    panel(ctx, x + 3, 43, w - 4, 6, 2, '#597195', null);
  }
  for (const x of [35, 74]) {
    panel(ctx, x, 20, 18, 56, 2, '#28304a');
    for (const dx of [1, 10]) {
      panel(ctx, x + dx, 23, 7, 44, 1, shade(ctx, 23, 67, '#78cddd', '#283f5c', '#476580'), null);
      path(ctx, [x + dx + 4, 43, x + dx + 4, 59], null, '#ffcd61', 1.8);
    }
    path(ctx, [x + 2, 71, x + 16, 71], null, '#f5b342', 2);
  }
  panel(ctx, 3, 56, 5, 14, 2, brake > .5 ? '#ff3822' : '#b8363a', ink, 1.4);
  if (brake > .5) panel(ctx, 3, 57, 5, 7, 1, '#fff79a', null);
  path(ctx, [5, 60, 6, 60], null, '#ffe69f', 2);
  for (const x of [21, 63]) oval(ctx, x, 76, 12, 13, '#141c2b', '#476926', 2.5);
  ctx.restore();
}

function busFront(ctx, facing, along, slope, across, steer, brake) {
  ctx.save();
  ctx.transform(across, -.1, 0, 1, 92 * along, 92 * slope);
  panel(ctx, 0, 9, 65, 70, 8, shade(ctx, 9, 79, '#dbff61', '#b4ed39', '#78b026'), ink, 3.5);
  panel(ctx, 2, 12, 61, 48, 6, ink, null);
  // Counter the facing transform on the destination sign only.
  ctx.save();
  ctx.translate(32.5, 22);
  ctx.scale(facing, 1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffca53';
  ctx.font = '900 12px Nunito,"Trebuchet MS",sans-serif';
  ctx.fillText('88', -18, -2);
  ctx.font = 'bold 7px Nunito,"Trebuchet MS",sans-serif';
  ctx.fillText('PASIR RIS', 9, -2, 33);
  ctx.restore();
  panel(ctx, 5, 26, 55, 30, 3, shade(ctx, 26, 56, '#64b5cd', '#355b77', '#283d56'), null);
  path(ctx, [8, 45, 17, 26, 24, 26, 11, 53, 8, 53], '#dbffff66', null);
  path(ctx, [16, 53, 28, 27], null, '#defcff77', 2);
  panel(ctx, 23, 44, 29, 12, 4, '#5d96da');
  driver(ctx, 'bus_captain', 21 + 4 * steer, 24 + 2 * brake, 29);
  // Rotate the captain's hands with the rim and its three spokes in
  // the plane of the tilted wheel. The head follows the bend.
  ctx.save();
  ctx.translate(39, 54);
  ctx.scale(1, .49);
  ctx.rotate(steer * 1.12);
  oval(ctx, 0, 0, 10, 10, null, ink, 3.8);
  path(ctx, [-10, 0, 10, 0, 0, 0, 0, 10], null, ink, 3);
  oval(ctx, 0, 0, 3.2, 3.2, '#859cac', ink, 1.4);
  ctx.restore();
  for (const side of [-1, 1]) {
    const hx = 39 + side * 10 * Math.cos(steer * 1.12);
    const hy = 54 + side * 4.9 * Math.sin(steer * 1.12);
    oval(ctx, hx, hy, 3.6, 3.2, '#ffd39e', ink, 1.5);
  }
  path(ctx, [9, 54, 17, 52, 25, 52], null, ink, 2);
  path(ctx, [5, 62, 18, 65, 46, 65, 60, 62], null, '#edff92', 2.8);
  path(ctx, [16, 66, 48, 66, 44, 71, 21, 71], '#384250', ink, 1.6);
  for (const x of [5, 49]) {
    panel(ctx, x, 65, 11, 7, 3, '#ffbe36', ink, 1.7);
    oval(ctx, x + 5, 68, 3.5, 2.6, '#ffffdf', null);
  }
  panel(ctx, 3, 74, 59, 6, 3, '#354660', ink, 2);
  panel(ctx, 25, 72, 15, 6, 1, '#ffce56', ink, 1.5);
  for (const x of [-5, 69]) {
    path(ctx, [x < 0 ? 2 : 63, 24, x, 25, x, 34], null, ink, 3);
    panel(ctx, x - 3, 30, 6, 14, 3, '#3c5265', ink, 2.2);
    path(ctx, [x - 1, 33, x - 1, 38], null, '#9bd4d6', 1.5);
  }
  ctx.restore();
}

// Use the weapon clip's real strike marker, including during slow motion
// and when seeking backwards in the skill viewer. Phase 1 is contact.
function stroke(anim, aim, size) {
  if (anim?.kind !== 'combat') return null;
  const u = anim.u ?? 0, hit = anim.hits?.[0] || .5;
  const phase = u < hit ? u / hit : 1 + (u - hit) / (1 - hit);
  const wind = smooth(phase / .36) * (1 - smooth((phase - .36) / .42));
  const drive = smooth((phase - .31) / .69) * (1 - smooth((phase - 1.08) / .92));
  const brace = smooth((phase - .85) / .21) * (1 - smooth((phase - 1.07) / .45));
  const pitch = aim ? aim.dy / (Math.hypot(aim.dx, aim.dy) || 1) : anim.look?.elevation || 0;
  const dx = aim ? Math.abs(aim.dx) * 100 / size : 120 * Math.sqrt(Math.max(0, 1 - pitch * pitch));
  const dy = aim ? aim.dy * 100 / size : 120 * pitch;
  return { skill: anim.ability, phase, wind, drive, brace, pitch, dx, dy, weight: anim.calm ? .22 : 1 };
}

function bus(ctx, t, facing, attack) {
  let steer = .055 * Math.sin(t * .007), brake = 0, yaw = 0, roll = t * .018, tilt = 0;
  if (attack) {
    const { skill, phase, wind, drive, brace, pitch, dx, dy, weight } = attack;
    const bend = skill === 'u_turn' ? -1.22 : skill === 'smooth_turn' ? .87 : skill === 'brake_check' ? .22 : .48;
    const turn = Math.sin(phase * Math.PI) * smooth(phase * 3) * smooth((2 - phase) * 2);
    const chime = skill === 'bus_captain_technique' ? .35 * Math.sin(phase * 3 * Math.PI) : 0;
    steer = weight * (bend * turn + chime + pitch * drive * .67);
    yaw = Math.max(-1, Math.min(1, weight * (pitch * drive + .32 * steer)));
    brake = brace * weight;
    // The bumper already sits well ahead of the driver. Reverse a
    // little further before tackling a foe already up against the cab.
    const run = Math.max(9, Math.min(64, dx - 69));
    const x = (run * drive - (dx < 82 ? 19 : 9) * wind) * weight;
    const y = (Math.max(-102, Math.min(102, dy - 16 * pitch)) * drive + 12 * bend * turn) * weight;
    ctx.translate(x, y);
    roll += (x + pitch * y) / 13;
    tilt = (skill === 'brake_check' ? .09 : .05) * brake - .029 * weight * Math.sin(Math.PI * drive);
  }
  // The wheelbase foreshortens as the bus steers across the road. Roof,
  // doors, windscreen and axles all share the same front corner.
  const along = 1 - .52 * Math.abs(yaw);
  const across = 1 + .16 * Math.abs(yaw);
  const slope = .085 + yaw * (yaw < 0 ? .10 : .17);
  const front = 92 * along, rise = 92 * slope;
  const offset = (157 - front - 65 * across) / 2;
  ctx.save();
  ctx.translate(offset, 4 - rise / 2);
  ctx.scale((front + 65 * across) / 157, 1);
  oval(ctx, 79, 90, 78, 9, '#19263950', null);
  ctx.restore();
  ctx.translate(offset, 4 - rise / 2);
  wheel(ctx, front + 45 * across, rise + 72, 12, roll, steer);
  ctx.save();
  ctx.translate(64, 73 + Math.sin(t * .016) * .7 + brake * 1.5);
  ctx.rotate(tilt);
  ctx.translate(-64, -73);
  path(ctx, [10, 76, front + 55, 63 + rise, front + 55, 73 + rise, front, 82 + rise, 8, 80], ink, null);
  path(ctx, [5, 10, 53 * across, 2, front + 52 * across, rise + 2,
    front + 61 * across, rise + 8, front, rise + 13], '#e0fb81', ink, 3);
  // Project the roof vent along the same two axes as the bus.
  ctx.save();
  ctx.transform(along, slope, across, -.16, 0, 10);
  path(ctx, [13, 15, 13, 44, 76, 44, 76, 15], '#eef0d1', ink, 2);
  for (let i = 0; i < 5; i++) path(ctx, [25 + i * 9, 20, 25 + i * 9, 38], null, '#748b91', 2);
  ctx.restore();
  busSide(ctx, along, slope, brake);
  busFront(ctx, facing, along, slope, across, steer, brake);
  ctx.restore();
  wheel(ctx, 21 * along, 80 + 21 * slope, 13, roll);
  wheel(ctx, 63 * along, 81 + 63 * slope, 13, roll, steer);
}

function courierBag(ctx) {
  path(ctx, [2, 33, 12, 27, 34, 29, 37, 57, 27, 64, 3, 61], '#197349', ink, 3.5);
  path(ctx, [2, 33, 12, 27, 34, 29, 25, 35], '#c5f55b');
  path(ctx, [2, 33, 25, 35, 27, 64, 3, 61], shade(ctx, 34, 63, '#8be330', '#35b556', '#19845a'));
  path(ctx, [4, 40, 25, 42, 33, 36], null, ink, 2);
  path(ctx, [6, 36, 23, 38], null, cream, 1.7);
  path(ctx, [29, 40, 29, 45], null, '#ffcf48', 2.2);
  path(ctx, [5, 55, 25, 57, 33, 51], null, '#edffaf', 3);
  path(ctx, [14, 43, 10, 49, 14, 49, 13, 54, 20, 47, 16, 47, 18, 43], cream, null);
}

// The rider keeps the far hand on the brake. The near hand takes up
// the sling, leading the box on the outward stroke. On the return the
// weighted bag passes low over the deck before settling behind the hip.
function sling(ctx, attack, lean, flex) {
  const { skill, phase, wind, pitch, weight } = attack;
  const drop = skill === 'quick_drop', express = skill === 'express_delivery';
  const grab = smooth(phase / .34) * (1 - smooth((phase - 1.68) / .32));
  const swing = smooth((phase - (express ? .24 : .34)) / (express ? .76 : .66))
    * (1 - smooth((phase - 1.06) / (drop ? .56 : .77)));
  const arc = Math.sin(swing * Math.PI);
  const height = drop ? 13 : skill === 'wet_weather_gear' ? 7 : express ? -7 : 0;
  const sx = 42 + lean, sy = 47 + flex;
  const reach = bagReach(pitch) + (express ? 6 : 0);
  const bx = 19 + (32 + reach) * swing - 10 * wind * weight;
  const by = 46 + flex + (height + 46 * pitch) * swing ** 3
    + arc * (phase < 1 ? 24 : 29) + 4 * wind * weight;
  const tilt = weight * (swing * (.32 + pitch * .52) + arc * (phase < 1 ? -.42 : .34) - wind * .27);
  // Hold the strap short beside the bag before paying it out. Project
  // the elbow of the two 18-unit links so the sleeve never stretches.
  const gripX = bx + (7 - 34 * swing) + 13 * arc * (phase < 1 ? 1 : -1) - 12 * pitch * swing;
  const gripY = Math.max(43 - 13 * swing ** 4, by - 13 - 4 * arc - 13 * pitch * swing);
  const dx = 68 + grab * (gripX - 68) - sx, dy = 52 + grab * (gripY - 52) - sy;
  const dist = Math.hypot(dx, dy) || 1;
  const span = Math.min(35, dist);
  const hx = sx + dx * span / dist, hy = sy + dy * span / dist;
  const bend = Math.sqrt(18 * 18 - span * span / 4) * dx / Math.hypot(dx, 5);
  const ex = (sx + hx) / 2 - dy * bend / dist;
  const ey = (sy + hy) / 2 + dx * bend / dist;
  const cosine = Math.cos(tilt), sine = Math.sin(tilt);
  // Two straps attach to the rotating lid. The rider first releases the
  // handlebar and hooks the strap before the bag leaves the shoulder.
  const hookX = sx + (hx - sx) * grab, hookY = sy + (hy - sy) * grab;
  const strap = [bx - 11 * cosine + 14 * sine, by - 11 * sine - 14 * cosine,
    hookX, hookY, bx + 12 * cosine + 14 * sine, by + 12 * sine - 14 * cosine];
  path(ctx, strap, null, ink, 4.6);
  path(ctx, strap, null, '#d0fa75', 1.6);
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(tilt);
  ctx.translate(-19, -46);
  courierBag(ctx);
  ctx.restore();
  arm(ctx, sx, sy, ex, ey, hx, hy);
}

function arm(ctx, sx, sy, ex, ey, hx, hy) {
  const sleeve = [sx, sy, ex, ey, hx, hy];
  path(ctx, sleeve, null, ink, 13);
  path(ctx, sleeve, null, '#5ccb2c', 8);
  path(ctx, [sx, sy - 2, ex, ey - 2, hx, hy - 2], null, '#beef62', 2);
  oval(ctx, hx, hy, 5.8, 5.5, shade(ctx, hy - 5, hy + 5, cream, '#f2aa78'));
}

// Keep a rising swing clear of the helmet. At rest the same sling stays
// hooked at the shoulder while the near hand holds the handlebar.
const bagReach = pitch => 66 - (pitch < 0 ? 18 : 35) * pitch * pitch;
const parked = { phase: 0, wind: 0, pitch: 0, weight: 0 };

function scooter(ctx, t, attack) {
  let flex = 1.2 * Math.sin(t * .023), lean = 0, roll = t * .023;
  if (attack) {
    const { skill, dx, dy, weight, wind, drive, brace, pitch } = attack;
    const dash = skill === 'delivery_rider_technique' || skill === 'express_delivery';
    const reach = bagReach(pitch);
    const x = (Math.max(-34, Math.min(108, dx - reach)) * drive - (dash ? 12 : 7) * wind) * weight;
    const y = Math.max(-107, Math.min(107, dy - pitch * 46)) * drive * weight;
    ctx.translate(x, y);
    roll += (x + pitch * y) / 11;
    lean = ((dash ? 11 : 7) * drive - 6 * wind) * weight;
    flex += weight * (wind * 3 + brace * (skill === 'wet_weather_gear' ? 6 : 3));
  }
  oval(ctx, 54, 96, 49, 4, '#18213959', null);
  for (const x of [18, 89]) wheel(ctx, x, 89, 11, roll);
  // Deck, rear mudguard, telescoping stem and brake cable.
  path(ctx, [19, 89, 28, 84, 73, 84, 84, 75, 88, 81, 76, 92, 26, 92], '#3a5957', ink, 3);
  path(ctx, [29, 87, 73, 87, 82, 79], null, '#b5ee42', 3);
  path(ctx, [7, 80, 15, 76, 25, 77, 33, 84], null, ink, 5);
  path(ctx, [7, 80, 12, 78], null, '#fc5150', 3);
  path(ctx, [73, 51, 84, 73, 89, 89], null, ink, 7.5);
  path(ctx, [73, 51, 84, 73, 89, 89], null, '#81cc39', 3.5);
  ctx.beginPath();
  ctx.moveTo(79, 49);
  ctx.quadraticCurveTo(95, 56, 85, 78);
  paint(ctx, null, ink, 1.8);
  panel(ctx, 78, 50, 8, 7, 3, '#ffe680', ink, 2);
  // Two bent legs keep both soles planted, even at full compression.
  for (const x of [53, 34]) {
    const leg = [(x === 53 ? 49 : 40) + lean * .5, 61 + flex, x + 9 + lean * .75, 69 + flex, x + 3, 80];
    path(ctx, leg, null, ink, 12);
    path(ctx, leg, null, x === 53 ? '#2e4261' : '#4b5c7a', 7);
    panel(ctx, x - 2, 76, 16, 8, 4, '#f3d49e', ink, 2.5);
    path(ctx, [x, 81, x + 11, 81], null, cream, 2);
  }
  const handleArm = [51 + lean, 42 + flex, 65 + lean * .5, 49 + flex, 79, 45];
  path(ctx, handleArm, null, ink, 11);
  path(ctx, handleArm, null, '#32a54a', 6);
  oval(ctx, 79, 45, 5, 5, '#ffdb9f');
  path(ctx, [67, 53, 82, 44], null, ink, 5);
  ctx.save();
  ctx.translate(lean * .5, flex);
  ctx.translate(44, 62);
  ctx.rotate(lean * .023);
  ctx.translate(-44, -62);
  path(ctx, [30, 59, 38, 36, 56, 40, 57, 59, 47, 67, 32, 65], shade(ctx, 42, 66, '#a3f137', '#36c24b', '#11744e'), ink, 3.5);
  path(ctx, [35, 42, 42, 47, 34, 60], null, '#264c44', 5);
  path(ctx, [34, 59, 45, 61, 54, 56], null, '#eaff8a', 3);
  driver(ctx, 'delivery_rider', 25, 1, 45);
  ctx.restore();
  sling(ctx, attack || parked, lean, flex);
}

export function drawRide(ctx, cls, x, y, size, facing, timeMs = 0, moving = true, anim = null, aim = null) {
  const isBus = cls === 'bus_captain';
  if (!isBus && cls !== 'delivery_rider') return false;
  const face = facing < 0 ? -1 : 1;
  const t = moving && !anim?.calm ? timeMs : 0;
  const attack = stroke(anim, aim, size);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * size / 100, size / 100);
  ctx.translate(isBus ? -81 : -51, -100);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.imageSmoothingEnabled = true;
  if (isBus) bus(ctx, t, face, attack);
  else scooter(ctx, t, attack);
  ctx.restore();
  return true;
}
