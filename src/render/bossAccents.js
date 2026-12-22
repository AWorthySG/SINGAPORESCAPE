import { filteredColour } from './filteredart.js';
import { ARMOUR, SOURCE } from '../game/bossPartRules.js';

// Steam and spray start at the joint angle drawn this frame, even while
// recovering from a strike. Only the source moves with the joint, so steam
// still rises and droplets fall under gravity.
function atJoint(c, angle, px, py, dx, dy) {
  const co = Math.cos(angle), si = Math.sin(angle);
  c.translate(px + dx * co - dy * si, py + dx * si + dy * co);
}

function steam(c, t, tint) {
  const alpha = c.globalAlpha;
  c.strokeStyle = filteredColour('#fff7de', tint);
  c.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const p = (t / 1550 + i * .5) % 1;
    const x = i * 2 - 1 + .5 * Math.sin(p * 6), y = -4 * p;
    c.globalAlpha = alpha * .8 * Math.sin(Math.PI * p);
    c.lineWidth = .85 - p * .4;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + 2, y - 1, x - 1.8, y - 2.3, x, y - 3.7);
    c.stroke();
  }
}

function spray(c, t, tint) {
  const alpha = c.globalAlpha;
  for (let i = 0; i < 3; i++) {
    const p = (t / 520 + i / 3) % 1;
    const x = (i * 2 - 1.1) * p, y = 6 * p * p - i * p;
    c.globalAlpha = alpha * (1 - p ** 3);
    c.fillStyle = filteredColour('#49dfff', tint);
    c.beginPath(); c.ellipse(x, y, .58, .78, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = filteredColour('#efffff', tint);
    c.beginPath(); c.arc(x - .12, y - .22, .32, 0, Math.PI * 2); c.fill();
  }
}

// Glints run over the two gold flecks on the Wyrm's stationary coil.
function glint(c, t, x, y, tint) {
  const r = Math.max(0, Math.sin(t / 385)) ** 4 * 2.8;
  if (r < .2) return;
  c.fillStyle = filteredColour('#fff7b6', tint);
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
}

/** Optional details in rig-local coordinates, kept clear of attack warnings.
 *  `tint`: a field form's CSS filter, worn by the details' colours (worked out
 *  once, filteredart.js) rather than set as a filter on the screen's canvas. */
export function drawBossAccents(c, id, opts, t, rig, angles, tint = null) {
  if (opts.low || opts.trim || opts.calm || opts.still || opts.pet || opts.windup || opts.hurt > 0) return;
  // Steam and spray stop with the gland or spout. The Wyrm loses its
  // gold glints when its scales shatter. Cast warnings are drawn elsewhere.
  if (opts.partArt?.marks[id === 'eternal_wyrm' ? ARMOUR : SOURCE].broken) return;
  if (id === 'chilli_crab') {
    c.save();
    // The top of the bun, relative to the back claw's pivot.
    atJoint(c, angles[rig.order.indexOf('limb2')], 6.5, 4.2, 5.4, -10.2);
    steam(c, t, tint);
    c.restore();
  } else if (id === 'merlion') {
    c.save();
    // The longer strike drawing ends below the usual water jet.
    const long = rig.parts.limb.swap(opts, t);
    atJoint(c, angles[rig.order.indexOf('limb')], -5, 2.2, long ? 18.4 : 17, long ? 5.9 : 3.2);
    spray(c, t, tint);
    c.restore();
  } else if (id === 'eternal_wyrm') {
    c.save();
    glint(c, t, -9.5, .2, tint);
    glint(c, t + 760, -3.5, -.25, tint);
    c.restore();
  }
}
