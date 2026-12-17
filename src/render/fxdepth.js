import { clamp01, easeOut, smooth } from './motionkit.js';

const TAU = Math.PI * 2;
const INK = '#22304a';
const MOTE = '#fff6d9';

export const fxProgress = (effect) => clamp01(1 - effect.life / effect.maxLife);
export const fxFade = (phase) => 1 - smooth(phase);
const PROFESSION_SHOTS = new Set(['rod_hook', 'sewing_needle', 'marking_pen', 'quiz_paper', 'water_jet', 'treatment_pack', 'flower_petals', 'rescue_mesh', 'ring_flash', 'pitch_slip', 'laser_dot', 'pitch_deck',
  'camera_flash', 'platform_signal', 'parking_coupon']);
const PLAIN_SHOTS = new Set(['arrow', 'bullet', 'coin', 'shuriken']);
export const isProfessionShot = (shot) => PROFESSION_SHOTS.has(shot.kind);
export const isSpellShot = (shot) => !PLAIN_SHOTS.has(shot.kind) && !isProfessionShot(shot);

/** The line follows the rod, while the hook flies from its release point. */
export function drawRodHook(ctx, shot, t, ox, oy, tip, calm, fade = t) {
  // Projectile rows and the hero can be projected differently. Map the drawn
  // tip from device pixels into this shot's current row before connecting it.
  const m = tip?.x !== undefined && ctx.getTransform?.();
  const tipX = m?.a ? (tip.x - m.e) / m.a + ox : undefined;
  const tipY = m?.d ? (tip.y - m.f) / m.d + oy : undefined;
  shot.rodX ??= tipX ?? shot.x;
  shot.rodY ??= tipY ?? shot.y;
  const startX = (tipX ?? shot.rodX) - ox, startY = (tipY ?? shot.rodY) - oy;
  const lift = Math.sin(t * Math.PI) * (shot.arc || 0);
  const x = shot.rodX + (shot.ex - shot.rodX) * t - ox;
  const y = shot.rodY + (shot.ey - shot.rodY) * t - oy - lift;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha *= Math.min(1, (1 - fade) / 0.14);
  // The line unspools into a shallow curve and pulls taut near contact.
  ctx.beginPath(); ctx.moveTo(startX, startY);
  if (shot.ability === 'reel_in' && t > 0.72) ctx.lineTo(x, y);
  else ctx.quadraticCurveTo((startX + x) / 2, (startY + y) / 2 + lift * 0.55, x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#e0f3f6'; ctx.lineWidth = 0.85; ctx.stroke();
  // The bright metal eye is tied to the line. Keep the barb readable in motion.
  ctx.translate(x, y);
  ctx.scale(shot.ex < shot.x ? -1 : 1, 1);
  ctx.rotate(calm ? 0 : 0.4 - t * 0.55);
  if (shot.ability === 'prize_catch') ctx.scale(1.45, 1.45);
  ctx.beginPath(); ctx.arc(0, 0, 1.35, 0, TAU);
  ctx.moveTo(0, 1.35); ctx.lineTo(0, 6.2);
  ctx.quadraticCurveTo(0, 10.2, 3.5, 10.2);
  ctx.quadraticCurveTo(7.1, 10.2, 7, 5);
  ctx.lineTo(4.8, 7.3);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#d4e5ed'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();
}

// The spell's painted position and its position along the floor. The light
// pass and the projectile renderer share this path so the light follows the
// beam's head, a falling blade or a bolt even when the camera tilts.
const STRAIGHT = new Set(['grace', 'holyfire', 'wrath', 'ash', 'bloodprice']);
const BEAM_CONTACT = .3, FALL_CONTACT = .65;

/** Time from visible launch until the hit, excluding the lingering art. */
export function shotContactMs(shot) {
  const flight = shot.maxLife - (shot.contact || 0);
  if (shot.kind !== 'bolt') return flight;
  if (shot.el === 'radiance') return flight * BEAM_CONTACT;
  if (shot.el === 'judgement') return flight * FALL_CONTACT;
  return shot.el === 'sanctuary' ? 0 : flight;
}

export function spellPose(shot, t, out = {}) {
  let u = t, lift = 0;
  if (shot.el === 'radiance') u = easeOut(clamp01(t / BEAM_CONTACT));
  else if (shot.el === 'judgement') {
    u = 1;
    lift = 78 * (1 - clamp01(t / FALL_CONTACT) ** 2);
  } else if (shot.el === 'sanctuary') u = 1;
  else if (!STRAIGHT.has(shot.el)) {
    // Thrown spells lob: a longer throw climbs a little higher (its shadow, airdepth.js, shows how high).
    lift = Math.min(14, Math.max(8, Math.hypot(shot.ex - shot.x, shot.ey - shot.y) * 0.06)) * Math.sin(t * Math.PI);
  }
  out.x = shot.x + (shot.ex - shot.x) * u;
  const y = shot.y + (shot.ey - shot.y) * u;
  out.y = y - lift + (shot.el === 'sanctuary' ? 9 : 0);
  out.row = shot._launchRow === undefined ? y + 12 : shot._launchRow + (shot.ey + 20 - shot._launchRow) * u;
  return out;
}

// Bake soft halos once per colour. The same paint can lie flat or wrap an
// airborne effect, drawn at the requested size without a blur each frame.
const halos = new Map();
function halo(colour) {
  if (halos.has(colour)) return halos.get(colour);
  if (typeof document === 'undefined') return null;
  const cv = document.createElement?.('canvas');
  if (!cv) return null;
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  const ray = g?.createRadialGradient?.(32, 32, 0, 32, 32, 32);
  if (!ray?.addColorStop) return null;
  g.fillStyle = colour;
  g.fillRect(0, 0, 64, 64);
  ray.addColorStop(0, '#fff');
  ray.addColorStop(0.34, 'rgba(255,255,255,0.53)');
  ray.addColorStop(0.7, 'rgba(255,255,255,0.13)');
  ray.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = ray; g.fillRect(0, 0, 64, 64);
  if (halos.size >= 48) halos.delete(halos.keys().next().value);
  halos.set(colour, cv);
  return cv;
}

export function fxGlow(ctx, x, y, rx, ry, colour, alpha, blend = 'lighter') {
  if (!(alpha > 0 && rx > 0 && ry > 0)) return;
  const img = halo(colour);
  if (!img) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.globalCompositeOperation = blend;
  ctx.drawImage(img, x - rx, y - ry, rx * 2, ry * 2);
  ctx.restore();
}

export function fxRing(ctx, x, y, rx, ry, colour, width, alpha, detail) {
  if (!(alpha > 0 && rx > 0 && ry > 0)) return;
  ctx.save();
  const a = ctx.globalAlpha * alpha;
  ctx.globalCompositeOperation = 'source-over';
  if (detail) {
    // A soft lower edge gives the thin band thickness against bright ground.
    ctx.globalAlpha = a * 0.48; ctx.strokeStyle = INK; ctx.lineWidth = width + 1.4;
    ctx.beginPath(); ctx.ellipse(x, y + width * 0.55, rx, ry, 0, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = a; ctx.strokeStyle = colour; ctx.lineWidth = width;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke();
  if (detail) {
    ctx.globalAlpha = a * 0.78; ctx.strokeStyle = MOTE; ctx.lineWidth = width * 0.38;
    ctx.beginPath(); ctx.ellipse(x, y - width * 0.28, rx, ry, 0, Math.PI + 0.2, TAU - 0.2); ctx.stroke();
  }
  ctx.restore();
}

// An impact loses most of its speed early. A faint wake lags behind its rim.
export function fxWave(ctx, x, y, span, aspect, colour, phase, detail) {
  const t = easeOut(phase), fade = fxFade(phase);
  const r = span * (0.18 + 0.95 * t);
  if (detail) {
    const wake = span * (0.12 + 0.76 * easeOut(Math.max(0, phase - 0.14)));
    fxGlow(ctx, x, y, r, r * aspect, colour, 0.36 * fade, 'source-over');
    fxRing(ctx, x, y, wake, wake * aspect, colour, 1.6, fade * 0.42, false);
  }
  fxRing(ctx, x, y, r, r * aspect, colour, 1.3 + 3.9 * fade, fade * 0.86, detail);
}

export function fxOrb(ctx, x, y, r, colour, detail) {
  ctx.save();
  if (detail) fxGlow(ctx, x, y, r * 2.9, r * 2.7, colour, 0.64);
  const g = detail && ctx.createRadialGradient?.(x - r * 0.34, y - r * 0.4, 0, x, y, r * 1.1);
  if (g?.addColorStop) {
    g.addColorStop(0, '#fffdf3');
    g.addColorStop(0.36, colour);
    g.addColorStop(0.94, INK);
  }
  ctx.fillStyle = g?.addColorStop ? g : colour;
  ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = MOTE;
  ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.33, r * 0.24, 0, TAU); ctx.fill();
  ctx.restore();
}

// Give each element a distinct silhouette even without its glow or wake.
const ORB = { form: 'orb', size: 4, stretch: 1.18, wake: .24 };
const BOLT = {
  fire: { form: 'flame', size: 4.6, stretch: 1.62, wake: .32 },
  ice: { form: 'shard', size: 4.8, stretch: 1.55, wake: .21 },
  lightning: { form: 'fork', size: 4, stretch: 1.9, wake: .19 },
  water: { form: 'drop', size: 4.6, stretch: 1.32, wake: .28 },
  earth: { form: 'stone', size: 5.1, stretch: 1.12, wake: .16 },
  nature: { form: 'leaf', size: 4.6, stretch: 1.45, wake: .22 },
  holy: { form: 'shard', size: 4.2, stretch: 1.35, wake: .24 },
  dark: { form: 'crescent', size: 4.8, stretch: 1.42, wake: .26 },
  poison: { form: 'orb', size: 4.4, stretch: 1.05, wake: .22 },
  chaos: { form: 'fork', size: 4.6, stretch: 1.42, wake: .27 },
  blood: { form: 'drop', size: 4.3, stretch: 1.26, wake: .23 },
  kopi: { form: 'drop', size: 4.6, stretch: 1.52, wake: .32 },
  pearls: { form: 'pearls', size: 5, stretch: 1, wake: .18 },
  voice: { form: 'voice', size: 5, stretch: 1, wake: .13 },
  note: { form: 'note', size: 5, stretch: 1, wake: .19 },
};

function boltHead(ctx, r, col, form, detail) {
  if (form === 'orb') { fxOrb(ctx, 0, 0, r, col, detail); return; }
  if (detail) fxGlow(ctx, 0, 0, r * 2.4, r * 2.3, col, .52);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = .85;
  if (form === 'pearls') {
    fxOrb(ctx, -.6 * r, -.48 * r, .54 * r, col, false);
    fxOrb(ctx, -.35 * r, .5 * r, .61 * r, '#583942', false);
    fxOrb(ctx, .48 * r, -.12 * r, .72 * r, col, false);
    return;
  }
  if (form === 'voice') {
    // Three sound fronts open towards the target, even on a vertical cast.
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 1; i <= 3; ++i) {
      const radius = i * r * .74;
      ctx.moveTo(-r + radius * Math.cos(.64), -radius * Math.sin(.64));
      ctx.arc(-r, 0, radius, -.64, .64);
    }
    ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    return;
  }
  if (form === 'note') {
    ctx.beginPath();
    ctx.moveTo(-.12 * r, .57 * r); ctx.lineTo(-.12 * r, -1.22 * r);
    ctx.quadraticCurveTo(.24 * r, -.78 * r, .94 * r, -.69 * r);
    ctx.lineTo(.94 * r, -.13 * r); ctx.lineTo(.2 * r, -.38 * r);
    ctx.lineTo(.2 * r, .57 * r); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-.4 * r, .6 * r, .61 * r, .46 * r, -.36, 0, TAU);
    ctx.fill(); ctx.stroke();
    return;
  }
  ctx.beginPath(); ctx.moveTo(r, 0);
  if (form === 'fork') {
    ctx.lineTo(-r * .05, -r); ctx.lineTo(r * .04, -r * .25);
    ctx.lineTo(-r, -r * .53); ctx.lineTo(-r * .32, r); ctx.lineTo(r * .12, r * .35);
  } else if (form === 'stone') {
    ctx.lineTo(r * .24, -r * .78); ctx.lineTo(-r * .72, -r * .59);
    ctx.lineTo(-r, r * .17); ctx.lineTo(-r * .16, r * .77); ctx.lineTo(r * .52, r * .55);
  } else if (form === 'leaf') {
    ctx.quadraticCurveTo(-r * .28, -r * 1.45, -r, 0);
    ctx.quadraticCurveTo(-r * .38, r, r, 0);
  } else if (form === 'drop') {
    ctx.bezierCurveTo(r * .8, -r * .92, -r * .16, -r, -r, 0);
    ctx.bezierCurveTo(-r * .16, r, r * .8, r * .92, r, 0);
  } else if (form === 'flame') {
    ctx.quadraticCurveTo(r * .45, -r, -r * .25, -r * .56);
    ctx.lineTo(-r, -r * .9); ctx.lineTo(-r * .55, -r * .06); ctx.lineTo(-r * 1.15, r * .48);
    ctx.quadraticCurveTo(r * .24, r, r, 0);
  } else if (form === 'crescent') {
    ctx.quadraticCurveTo(r * .08, -r * 1.34, -r, -r * .72);
    ctx.quadraticCurveTo(r * .2, 0, -r, r * .72);
    ctx.quadraticCurveTo(r * .08, r * 1.34, r, 0);
  } else {
    ctx.lineTo(-r * .26, -r * .78); ctx.lineTo(-r, 0); ctx.lineTo(-r * .25, r * .7);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = MOTE; ctx.lineWidth = .95; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * .5, -r * .12);
  ctx.lineTo(-r * .15, -r * .36); ctx.lineTo(r * .46, -r * .08); ctx.stroke();
}

const _tail = {}, _edge = {};
export function drawSpellBolt(ctx, shot, pose, phase, ox, oy, detail, calm = false) {
  const col = shot.color || '#c890f0', k = shot.crit ? 1.3 : 1;
  const key = shot.form || shot.el;
  const style = Object.hasOwn(BOLT, key) ? BOLT[key] : ORB;
  const x = pose.x - ox, y = pose.y - oy;
  ctx.save();
  if (detail && !calm && phase > 0) {
    const tail = spellPose(shot, Math.max(0, phase - style.wake), _tail);
    const tx = tail.x - ox, ty = tail.y - oy, dx = x - tx, dy = y - ty;
    const d = Math.hypot(dx, dy) || 1, w = style.size * .72 * k;
    const nx = -dy / d, ny = dx / d;
    const alpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha * .54;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(tx, ty);
    if (style.form === 'fork') {
      ctx.lineTo(tx + dx * .37 + nx * w, ty + dy * .37 + ny * w);
      ctx.lineTo(tx + dx * .71 - nx * w, ty + dy * .71 - ny * w);
      ctx.lineTo(x, y);
      ctx.strokeStyle = col; ctx.lineWidth = w * .82; ctx.stroke();
    } else {
      ctx.quadraticCurveTo(tx + dx * .55 + nx * w * .55, ty + dy * .55 + ny * w * .55, x + nx * w, y + ny * w);
      ctx.lineTo(x - nx * w, y - ny * w);
      ctx.quadraticCurveTo(tx + dx * .64 - nx * w * .32, ty + dy * .64 - ny * w * .32, tx, ty);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = alpha;
  }
  // Take the tangent from the same flight used by shadows and lighting. Ease
  // the squash at launch and landing without changing the hit frame.
  const next = phase < .94;
  const edge = spellPose(shot, clamp01(phase + (next ? .06 : -.06)), _edge);
  ctx.translate(x, y);
  if (style.form !== 'note') ctx.rotate(next ? Math.atan2(edge.y - pose.y, edge.x - pose.x) : Math.atan2(pose.y - edge.y, pose.x - edge.x));
  const stretch = calm ? style.stretch : style.stretch + .35 * (1 - smooth(phase / .24)) - .24 * smooth((phase - .78) / .22);
  ctx.scale(stretch, 1 / Math.sqrt(stretch));
  boltHead(ctx, style.size * k, col, style.form, detail);
  ctx.restore();
}
