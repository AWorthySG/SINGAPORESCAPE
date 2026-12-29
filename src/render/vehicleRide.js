import { professionRigSrc } from './professionArt.js';
import { heroLit } from './herolight.js';
import { drawWeaponInlay } from './weaponGrowth.js';
import { seg, smooth, easeOut } from './motionkit.js';

// Vehicles use a 100-unit high drawing, viewed from the kerb. Wheel
// contact stays fixed while the sprung body and the rider's knees give.
const ink = '#192238';
const cream = '#fff6ce';
const heads = new Map();
export const hasCab = cls => cls === 'bus_captain' || cls === 'grab_driver';
export const rideHeight = cls => cls === 'bus_captain' ? 51 : cls === 'grab_driver' ? 45 : 43;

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
  if (!hasCab(cls) && cls !== 'delivery_rider') return null;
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
  const car = cls === 'grab_driver';
  const sw = car ? 168 : bus ? 131 : 141, sh = car ? 154 : bus ? 116 : 132;
  const image = rideHead(cls);
  if (image?.complete && image.naturalWidth) {
    ctx.drawImage(heroLit(image), 0, 0, sw, sh, x, y, height * sw / sh, height);
    return;
  }
  // Give the driver a smile even on the first frame as the art loads.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / 40, height / 40);
  oval(ctx, 23, 22, 17, 17, '#ffe8bd');
  if (bus) {
    path(ctx, [4, 8, 9, 4, 24, 1, 40, 4, 43, 8, 40, 13, 8, 13], '#883155', ink, 1.7);
    panel(ctx, 10, 10, 34, 3.5, 1.6, ink);
    panel(ctx, 22, 4.5, 7, 6, 1, '#ffcd55', ink, .9);
    panel(ctx, 23, 5.5, 5, 2.5, .5, ink, null);
  } else if (car) {
    oval(ctx, 22, 9, 17, 9, '#00a471', ink, 1.6);
    oval(ctx, 29, 12, 16, 2, '#cbfff1', ink, 1.4);
    oval(ctx, 25, 6, 2.5, 2.5, '#ffcf55', ink, .9);
  } else {
    oval(ctx, 23, 9, 19, 9, '#96cf27', ink, 1.7);
    panel(ctx, 5, 11, 36, 3, 1, '#daff76', ink, 1);
    for (const x of [13, 19, 25, 31]) oval(ctx, x, 6, 1.6, 3.1, ink, null);
    for (const x of [6, 39]) path(ctx, [x, 12, x + 1, 27], null, '#397027', 1.8);
  }
  path(ctx, [23, 17.5, 28, 17.5], null, ink, 1.5);
  path(ctx, [25.5, 15, 25.5, 20], null, ink, 1.5);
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

function busFront(ctx, facing, along, slope, across, steer, brake, form) {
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
  drawWeaponInlay(ctx, form, 32, 66, 0, 1.8);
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
  return { skill: anim.ability, phase, wind, drive, brace, pitch, dx, dy, weight: anim.calm ? .22 : 1,
    // The smear and contact pop are extras: low graphics and reduced motion skip them.
    fx: !anim.low && !anim.calm };
}

function bus(ctx, t, facing, attack, form) {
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
  busFront(ctx, facing, along, slope, across, steer, brake, form);
  ctx.restore();
  wheel(ctx, 21 * along, 80 + 21 * slope, 13, roll);
  wheel(ctx, 63 * along, 81 + 63 * slope, 13, roll, steer);
}

// A compact hatchback, seen over the right front wing. Keep the tyres on
// the road as the sprung cabin dives under braking and lifts on take-off.
function phv(ctx, t, attack, form) {
  const { skill, phase, drive, wind, brace, pitch, dx, dy, weight } = attack || parked;
  const drop = skill === 'phv_dropoff', slip = skill === 'phv_slip_road';
  const priority = skill === 'grab_driver_technique', pickup = skill === 'phv_pickup';
  const arc = drop ? 24 : slip ? -32 : priority ? 10 : pickup ? -6 : 0;
  const swerve = Math.sin(phase * Math.PI) * weight;
  const steer = Math.max(-1, Math.min(1, Math.sin(t * .007) * .055 + swerve * arc / 24 + pitch * drive * weight));
  // Reach the target at phase 1. The return traces the opposite side
  // of the turn, conserving the direction of the wheels through contact.
  const run = Math.max(6, Math.min(90, dx - 68));
  const x = (run * drive - wind * (drop ? 22 : 12)) * weight;
  const y = Math.max(-103, Math.min(103, dy - 14 * pitch)) * drive * weight + swerve * arc;
  const roll = t * .022 + (x + pitch * y) / 15;
  const brake = brace * weight, yaw = steer * .13;
  ctx.translate(x, y);
  ctx.translate(80, 76);
  ctx.transform(1 - Math.abs(yaw) * .64, yaw, 0, 1, 0, 0);
  ctx.translate(-80, -76);
  oval(ctx, 80, 88, 75, 10, '#14213b54', null);
  if (attack?.fx && drive > .2) {
    const length = 58 * drive;
    for (const h of [74, 89]) {
      path(ctx, [30 - length, h - 4, 31, h], null, '#173a4890', 5);
      path(ctx, [38 - length, h - 5, 32, h - 1], null, '#baffe6', 1.8);
    }
  }
  wheel(ctx, 140, 75, 14, roll, steer);
  ctx.save();
  ctx.translate(80, 70 + Math.sin(t * .023) * .65 + brake);
  ctx.rotate(brake * (pickup ? .084 : .054) - wind * weight * .045);
  ctx.translate(-80, -70);
  // Rear hatch, roof and unbroken shoulder line. The white upper body
  // catches the sky above a deep emerald door panel.
  path(ctx, [5, 49, 19, 21, 30, 13, 73, 8, 108, 10, 120, 16, 140, 44, 154, 52,
    158, 64, 156, 79, 144, 85, 94, 88, 10, 80, 3, 71], shade(ctx, 8, 88, '#ffffff', '#d5ffff', '#89d5d4', '#138874'), ink, 3.6);
  path(ctx, [23, 21, 34, 15, 73, 11, 109, 13, 77, 17], '#ffffff', null);
  path(ctx, [10, 46, 24, 23, 31, 20, 68, 18, 80, 48], ink);
  const glass = shade(ctx, 16, 49, '#9de9f8', '#457793', '#1c374f');
  path(ctx, [15, 43, 27, 25, 36, 23, 35, 44], glass, null);
  path(ctx, [40, 44, 41, 23, 65, 21, 74, 46], glass, null);
  path(ctx, [42, 38, 55, 22, 61, 22, 44, 44, 42, 44], '#cefcff80', null);
  path(ctx, [69, 18, 111, 14, 119, 20, 136, 44, 83, 49], glass, ink, 3);
  path(ctx, [111, 17, 115, 19, 122, 30, 113, 42, 103, 44], '#ebffff59', null);
  panel(ctx, 118, 35, 10, 7, 1, '#60bdff', ink, 1.2);
  path(ctx, [120, 38, 125, 38], null, cream, 1.4);
  // Seat, driver and hands follow the actual steering angle.
  panel(ctx, 83, 32, 24, 15, 6, '#345376');
  driver(ctx, 'grab_driver', 73 + 3 * steer, 13 + 2 * brake, 34);
  ctx.save();
  ctx.translate(96, 45);
  ctx.scale(1, .55);
  ctx.rotate(steer * .88);
  oval(ctx, 0, 0, 10, 10, null, ink, 4);
  path(ctx, [-10, 0, 10, 0, 0, 0, 0, 10], null, ink, 3);
  for (const h of [-9, 9]) oval(ctx, h, -1, 3.5, 5.5, '#ffdeac', ink, 2);
  ctx.restore();
  path(ctx, [4, 46, 82, 49, 137, 44, 155, 54, 158, 68, 155, 80, 140, 85, 102, 88, 12, 80, 3, 72],
    shade(ctx, 43, 88, '#8bffe1', '#0bb379', '#047654', '#074656'), ink, 3.5);
  path(ctx, [82, 49, 137, 44, 154, 54, 147, 59, 109, 63], '#9affdb', null);
  path(ctx, [97, 52, 130, 48, 144, 53, 117, 57], '#ddfff0', null);
  path(ctx, [37, 48, 38, 71, 76, 75, 77, 48], null, '#06584f', 2);
  path(ctx, [5, 64, 24, 65, 44, 53, 79, 54], null, '#95fbd7', 2);
  path(ctx, [5, 70, 23, 71, 43, 59, 79, 60], null, '#defff4', 2);
  for (const h of [26, 43]) panel(ctx, h, 49, 8, 3, 1, '#d4ffe7', ink, 1.2);
  // Map pin on the passenger door.
  path(ctx, [56, 71, 48, 60, 48, 55, 52, 51, 60, 51, 64, 55, 64, 60], cream, ink, 1.8);
  oval(ctx, 56, 58, 3.6, 3.6, '#0e9870', null);
  panel(ctx, 2, 49, 8, 13, 3, brake > .3 ? '#ffde5c' : '#e84d55', ink, 2);
  for (const ax of [24, 87]) oval(ctx, ax, ax === 24 ? 75 : 80, 16, 17, ink, '#20bb8b', 1.5);
  path(ctx, [100, 63, 156, 58, 157, 72, 150, 82, 108, 85, 102, 77], shade(ctx, 58, 84, '#39cf9c', '#048a6a', '#024155'));
  path(ctx, [106, 64, 153, 60, 143, 71, 118, 73], '#22394b', ink, 2);
  path(ctx, [115, 66, 132, 69, 148, 63], null, '#8bacc9', 2);
  path(ctx, [110, 78, 150, 75], null, ink, 5);
  panel(ctx, 121, 74, 18, 7, 1, cream, ink, 1.8);
  for (const h of [125, 129, 133]) path(ctx, [h, 76, h, 79], null, ink, 1.3);
  for (const [hx, hy] of [[105, 64], [151, 60]]) {
    panel(ctx, hx - 8, hy - 4, 15, 8, 3, '#ffd36c', ink, 2);
    oval(ctx, hx, hy, 5, 2.9, '#ffffef', null);
    if (attack?.fx && drive > .6) path(ctx, [hx, hy, hx + 22, hy - 4, hx + 20, hy + 5], '#fff9b991', null);
  }
  panel(ctx, 64, 42, 16, 8, 4, '#0cc594', ink, 2.5);
  path(ctx, [67, 44, 74, 44], null, '#c0ffe9', 1.8);
  drawWeaponInlay(ctx, form, 131, 67, 0, 1.9);
  ctx.restore();
  wheel(ctx, 24, 76, 15, roll);
  wheel(ctx, 87, 82, 16, roll, steer);
  if (attack?.fx && phase >= 1 && phase < 1.26) pop(ctx, 154, 68, (phase - 1) / .26);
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

// The rider keeps the far hand on the brake. The near hand takes up the
// strap and the bag swings on it like a pendulum about a pivot ahead of the
// shoulder: wound back behind the rider, a low fast sweep under the arm and
// up into the foe (contact at phase 1), a short follow-through, then a slower
// swing back onto the rack. Phase runs 0..2; everything eases, and the sweep
// keeps its speed through contact so the follow-through carries on smoothly.
const PIVOT_X = 60, PIVOT_Y = 45;
const _bag = { x: 0, y: 0, a: 0, r: 0 };

function swingPlan(attack, flex) {
  const { skill, pitch, weight } = attack;
  const drop = skill === 'quick_drop', express = skill === 'express_delivery';
  const height = drop ? 13 : skill === 'wet_weather_gear' ? 7 : express ? -7 : 0;
  // Contact lands where it always has, so the bag still meets the foe.
  const cx = 51 + bagReach(pitch) + (express ? 6 : 0), cy = 46 + flex + height + 46 * pitch;
  const restX = 19, restY = 46 + flex;
  // Wind-up: back behind the rider's hip, well clear of the helmet.
  const windX = restX + (4 - restX) * weight - (express ? 3 : 0), windY = restY + (40 - 46) * weight;
  const a0 = Math.atan2(windY - PIVOT_Y, windX - PIVOT_X);
  const r0 = Math.hypot(windX - PIVOT_X, windY - PIVOT_Y);
  let a1 = Math.atan2(cy - PIVOT_Y, cx - PIVOT_X);
  // Sweep forwards underneath (angles fall through straight down).
  const a0u = a0 < 0 ? a0 + Math.PI * 2 : a0;
  if (a1 > a0u) a1 -= Math.PI * 2;
  const r1 = Math.hypot(cx - PIVOT_X, cy - PIVOT_Y);
  const start = express ? .47 : .55, span = 1 - start;
  // Follow-through: the drop slams on down, the others ride up past the foe.
  const extend = (drop ? -.42 : .18) * weight;
  // Match the follow-through's opening speed to the sweep's at contact.
  const follow = Math.max(.1, Math.min(.36, 2 * Math.abs(extend) * span / (Math.abs(a1 - a0u) || 1)));
  return { restX, restY, windX, windY, a0: a0u, r0, a1, r1, cx, cy, start, span, extend, follow,
    // The strap shortens as the bag passes under the deck line.
    dip: Math.max(0, (r0 + r1) / 2 - 32) * weight };
}

function bagAt(plan, phase, out = _bag) {
  const { restX, restY, windX, windY, a0, r0, a1, r1, start, span, extend, follow, dip } = plan;
  if (phase < start) {
    // Lift the bag off the rack and draw it back, easing in and out, with a
    // little hang at the top of the wind-up.
    const k = smooth(phase / (start * .82));
    out.x = restX + (windX - restX) * k;
    out.y = restY + (windY - restY) * k - 6 * Math.sin(Math.PI * k);
    out.a = Math.atan2(out.y - PIVOT_Y, out.x - PIVOT_X); out.r = 0;
    return out;
  }
  if (phase < 1) {
    // Accelerate through the sweep and leave contact still moving.
    const s = seg(phase, start, 1), e = .5 * s * s + .5 * smooth(s);
    const a = a0 + (a1 - a0) * e, r = r0 + (r1 - r0) * e - dip * Math.sin(Math.PI * e);
    out.x = PIVOT_X + r * Math.cos(a); out.y = PIVOT_Y + r * Math.sin(a); out.a = a; out.r = r;
    return out;
  }
  const f = easeOut(seg(phase, 1, 1 + follow));
  const a = a1 - extend * f, r = r1 - 6 * f;
  const fx = PIVOT_X + r * Math.cos(a), fy = PIVOT_Y + r * Math.sin(a);
  // Then swing back onto the rack on a low arc, under the arm and clear of
  // the rider's face, without scraping the road.
  const back = smooth(seg(phase, 1 + follow, 2));
  out.x = fx + (restX - fx) * back;
  const baseY = fy + (restY - fy) * back;
  out.y = baseY + Math.max(0, Math.min(40 * Math.sin(Math.PI * back), 74 - baseY));
  out.a = a; out.r = r;
  return out;
}

// A soft smear behind the bag along the path it has just travelled.
function smear(ctx, plan, phase, strength) {
  const prev = { x: 0, y: 0, a: 0, r: 0 }, cur = { x: 0, y: 0, a: 0, r: 0 };
  bagAt(plan, phase, prev);
  ctx.save();
  for (let i = 1; i <= 6; i++) {
    bagAt(plan, Math.max(0, phase - i * .055), cur);
    const fade = 1 - i / 7;
    ctx.globalAlpha = .5 * strength * fade;
    path(ctx, [prev.x, prev.y, cur.x, cur.y], null, '#b9f25a', 10 + 24 * fade);
    ctx.globalAlpha = .85 * strength * fade;
    path(ctx, [prev.x, prev.y - 13 * fade, cur.x, cur.y - 13 * fade], null, '#ffffff', 2.2 * fade + .6);
    prev.x = cur.x; prev.y = cur.y;
  }
  ctx.restore();
}

// A sticker-style pop where the bag lands: a quick ring and four sparks.
function pop(ctx, x, y, k) {
  const grow = easeOut(k), fade = 1 - k;
  ctx.save();
  ctx.globalAlpha = fade;
  oval(ctx, x, y, 10 + 20 * grow, 8 + 16 * grow, null, cream, 3.4 * fade + 1);
  for (let i = 0; i < 4; i++) {
    const a = -1.1 + i * .72, inner = 16 + 14 * grow, outer = inner + 10 * fade + 3;
    const spark = [x + inner * Math.cos(a), y + inner * Math.sin(a), x + outer * Math.cos(a), y + outer * Math.sin(a)];
    path(ctx, spark, null, ink, 5);
    path(ctx, spark, null, '#ffe680', 2.6);
  }
  ctx.restore();
}

function sling(ctx, attack, lean, flex, form) {
  const { phase, weight } = attack;
  const plan = swingPlan(attack, flex);
  const { x: bx, y: by } = bagAt(plan, phase);
  const swinging = phase > 0 && phase < 2 && weight > 0;
  // The near hand lets go of the handlebar for the whole swing.
  const grab = smooth(phase / .22) * (1 - smooth((phase - 1.72) / .28));
  const sx = 42 + lean, sy = 47 + flex;
  // Turn the lid (where the strap ties on) towards the shoulder, easing in
  // from the bag's upright rest and back to it as it settles.
  const toX = bx - sx, toY = by - sy, far = Math.hypot(toX, toY) || 1;
  const settle = smooth(phase / .3) * (1 - smooth((phase - 1.55) / .45));
  const tilt = swinging ? weight * settle * .8 * Math.atan2(-toX, toY) : 0;
  // The fast part of the sweep stretches the bag along the strap; contact
  // squashes it flat for a beat before it springs back.
  const rush = phase > plan.start && phase < 1 ? Math.sin(Math.PI * seg(phase, plan.start, 1)) ** 2 : 0;
  const impact = smooth(seg(phase, .95, 1.01)) * (1 - smooth(seg(phase, 1.01, 1.22)));
  const stretchY = 1 + (.13 * rush - .2 * impact) * weight, stretchX = 1 + (-.07 * rush + .24 * impact) * weight;
  const trail = attack.fx ? weight * seg(phase, plan.start + .08, plan.start + .2) * (1 - seg(phase, 1.04, 1.2)) : 0;
  if (trail > .01) smear(ctx, plan, phase, trail);
  // The hand rides out along the strap: an arm's length towards the bag,
  // never past it, so the strap always shows between hand and lid.
  const armLen = Math.max(0, Math.min(27, far - 36));
  const gripX = sx + toX * armLen / far, gripY = sy + toY * armLen / far;
  const dx = 68 + grab * (gripX - 68) - sx, dy = 52 + grab * (gripY - 52) - sy;
  const dist = Math.hypot(dx, dy) || 1;
  const span = Math.min(35, dist);
  const hx = sx + dx * span / dist, hy = sy + dy * span / dist;
  const bend = Math.sqrt(18 * 18 - span * span / 4) * dx / Math.hypot(dx, 5);
  const ex = (sx + hx) / 2 - dy * bend / dist;
  const ey = (sy + hy) / 2 + dx * bend / dist;
  const cosine = Math.cos(tilt), sine = Math.sin(tilt);
  // Two straps attach to the rotating lid. At rest they stay hooked on the
  // shoulder while the near hand holds the handlebar.
  const hookX = sx + (hx - sx) * grab, hookY = sy + (hy - sy) * grab;
  const lid = 14 * stretchY;
  const strap = [bx - 11 * stretchX * cosine + lid * sine, by - 11 * stretchX * sine - lid * cosine,
    hookX, hookY, bx + 12 * stretchX * cosine + lid * sine, by + 12 * stretchX * sine - lid * cosine];
  path(ctx, strap, null, ink, 4.6);
  path(ctx, strap, null, '#d0fa75', 1.6);
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(tilt);
  if (stretchX !== 1 || stretchY !== 1) ctx.scale(stretchX, stretchY);
  ctx.translate(-19, -46);
  courierBag(ctx);
  drawWeaponInlay(ctx, form, 14, 50, .07, 2.15);
  ctx.restore();
  arm(ctx, sx, sy, ex, ey, hx, hy);
  if (attack.fx && phase >= 1 && phase < 1.26 && weight > .5) {
    // Pop on the far face of the bag, the side that meets the foe.
    const out = Math.atan2(by - PIVOT_Y, bx - PIVOT_X);
    pop(ctx, bx + 17 * Math.cos(out), by + 17 * Math.sin(out), (phase - 1) / .26);
  }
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
const parked = { phase: 0, wind: 0, pitch: 0, weight: 0, drive: 0, brace: 0, dx: 0, dy: 0, fx: false };

function scooter(ctx, t, attack, form) {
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
  sling(ctx, attack || parked, lean, flex, form);
}

export function drawRide(ctx, cls, x, y, size, facing, timeMs = 0, moving = true, anim = null, aim = null, form = null) {
  const cab = hasCab(cls);
  if (!cab && cls !== 'delivery_rider') return false;
  const face = facing < 0 ? -1 : 1;
  const t = moving && !anim?.calm ? timeMs : 0;
  const attack = stroke(anim, aim, size);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * size / 100, size / 100);
  ctx.translate(cab ? -81 : -51, -100);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.imageSmoothingEnabled = true;
  if (cls === 'grab_driver') phv(ctx, t, attack, form);
  else if (cab) bus(ctx, t, face, attack, form);
  else scooter(ctx, t, attack, form);
  ctx.restore();
  return true;
}
