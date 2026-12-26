import { hero, guide, chicken, boar } from './actors.js';

// Only moving geometry goes into the frame's shared stream. Keep markers
// on the paving plane so they foreshorten naturally as the camera orbits.
const tau = Math.PI * 2;
const circle = Array.from({ length: 41 }, (_, i) => [Math.sin(i * tau / 40), Math.cos(i * tau / 40)]);
const rim = (i, r, y) => [circle[i][0] * r, y, circle[i][1] * r];
const models = { guide, chicken, boar };
const radii = { guide: .58, chicken: .436, boar: .729, tree: .684, bank: .83 };
const impact = .65;

function ring(m, y, radius, width, colour, dashed = false) {
  const inner = Math.max(.005, radius - width);
  for (let i = 0; i < 40; i++) {
    if (dashed && i % 5 === 4) continue;
    m.quad(rim(i, inner, y), rim(i, radius, y), rim(i + 1, radius, y), rim(i + 1, inner, y), colour);
  }
}

function contact(m, kind, dodge) {
  const rx = kind === 'chicken' ? .239 : kind === 'boar' ? .381 : .354;
  const rz = kind === 'boar' ? .556 : rx * .805;
  const y = .018;
  const point = i => [circle[i][0] * rx, y, circle[i][1] * rz];
  const centre = [0, y, 0], colour = dodge ? 0x917b6c : 0x78665e;
  for (let i = 0; i < 40; i += 2) m.tri(centre, point(i), point(i + 2), colour);
}

function selection(m, target, time) {
  const r = radii[target.kind] || .57;
  m.group(target.x, 0, target.z, time * .55, () => {
    ring(m, .027, r + .035, .12, 0x713420);
    ring(m, .028, r + .018, .081, 0xff9723);
    ring(m, .029, r, .03, 0xffef89, true);
    const bounce = .067 + .03 * Math.sin(time * 5);
    for (let i = 0; i < 40; i += 10) {
      const tip = rim(i, r + bounce, .042);
      const l = i === 0 ? 39 : i - 1;
      m.tri(tip, rim(l, r + .215, .042), rim(i + 1, r + .215, .042), 0xffb72b);
      m.tri(tip, rim(l, r + .215, .042), rim(i, r + .178, .075), 0xffeb86);
    }
  });
}

function warning(m, enemy) {
  // The outside edge is always the exact damage radius. The inner edge
  // catches it on the hit beat, even when the two creatures attack together.
  const t = enemy.swing;
  if (!(t > 0 && t < impact + .105 && enemy.reach > 0)) return;
  m.group(enemy.x, 0, enemy.z, 0, () => {
    const r = enemy.reach;
    ring(m, .031, r, .074, 0xac1a36);
    ring(m, .032, r, .042, t >= impact ? 0xfff1be : 0xff5a42);
    if (t < impact) {
      const radius = r * (.12 + .88 * t / impact);
      ring(m, .033, radius, Math.min(.127, radius * .44), 0xef3235, true);
      ring(m, .034, radius, .031, 0xffad69);
    }
  });
}

function arrow(m, { from, to, t }) {
  const dx = to.x - from.x, dz = to.z - from.z;
  const distance = Math.hypot(dx, dz);
  if (distance < .001) return;
  // Start at the extended bow hand, then turn the arrow onto the tangent
  // of its arc. Its tip arrives at the target rather than overflying it.
  const advance = Math.min(1.21, distance * .57);
  const startX = from.x + (advance * dx + .17 * dz) / distance;
  const startZ = from.z + (advance * dz - .17 * dx) / distance;
  const vx = to.x - startX, vz = to.z - startZ;
  const arc = Math.min(2.1, .268 * distance);
  const y = .945 - .461 * t + arc * t * (1 - t);
  const pitch = Math.atan2(.461 - arc * (1 - 2 * t), Math.hypot(vx, vz));
  m.group(startX + t * vx, y, startZ + t * vz, Math.atan2(vx, vz), () => {
    m.rod(0, 0, -.757, 0, 0, -.068, .019, 0xb1632d, 5);
    m.group(0, 0, -.078, 0, () => m.frustum(0, 0, 0, .063, 0, .156, 0xc2f7ff, 5), 1, Math.PI / 2);
    for (const d of [-1, 1]) {
      m.quad([0,0,-.728], [0,d * .068,-.792], [0,d * .048,-.63], [0,0,-.58], 0xffda52);
      m.tri([0,0,-.749], [d * .07,0,-.766], [0,0,-.572], 0xff8554);
    }
  }, 1, pitch);
}

// Two crossed facets keep a glint legible even at a grazing angle.
function fleck(m, x, y, z, size, dy, colour) {
  const top = [x, y + dy, z], foot = [x, y - dy, z];
  m.quad(foot, [x + size, y, z], top, [x - size, y, z], colour);
  m.quad(foot, [x, y, z + size], top, [x, y, z - size], colour);
}

function burst(m, { x, z, t, kind }) {
  if (t >= 1) return;
  const dust = kind === 'dodge', wood = kind === 'wood', loot = kind === 'gold';
  const size = (1 - t * t) * (loot ? .081 : .055);
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7 + .47, travel = (.116 + (dust ? .545 : .858) * t) * (1 - (i % 3) * .143);
    const px = x + Math.sin(a) * travel, pz = z + Math.cos(a) * travel;
    const py = dust ? .062 + .2 * t
      : (loot ? .227 : .548) * (1 - t) + (2.41 + .62 * (i % 3)) * t * (1 - t);
    if (wood) {
      m.group(px, py, pz, a, () => m.box(0, 0, 0, size, size * 2.9, size * .74,
        i % 2 ? 0xb7692c : 0xffca79), 1, t * tau + a);
    } else if (loot) {
      m.group(px, py, pz, a + 9 * t, () => m.frustum(0, 0, 0, size, size, size * .44, 0xffc338, 7), 1, 1.29);
      fleck(m, px, py + size * 1.45, pz, size * .43, size, 0xfff5a6);
    } else {
      fleck(m, px, py, pz, size, size * (dust ? 1.25 : 2.65), dust ? 0xb7f8e7 : i % 2 ? 0xff8c3b : 0xfff8ad);
    }
  }
}

function spray(m, time) {
  // Match the permanent streams on the octagonal fountain in garden.js.
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * tau / 8, dx = Math.sin(a), dz = Math.cos(a);
    const phase = (time * 1.84 + i * .382) % 1;
    const r = .48 + phase * .593;
    fleck(m, 2 + dx * r, 1.131 + .76 * phase - 1.405 * phase * phase, -3 + dz * r, .046, .068, 0xf2ffff);
    const spread = 1.066 + phase * .172;
    fleck(m, 2 + dx * spread, .488 + phase * (1 - phase) * .58, -3 + dz * spread, .024, .036, 0xa6ffff);
    const lift = (time * 1.57 + i * .618) % 1;
    fleck(m, 2 + dx * .27 * lift, 1.63 + lift * (.92 - lift), -3 + dz * .27 * lift,
      .026, .047, 0xd5ffff);
  }
}

export function drawLiving(m, game, camera) {
  const { time, player, entities, target, destination } = game;
  spray(m, time);
  if (destination) {
    m.group(destination.x, 0, destination.z, -time * .97, () => {
      ring(m, .022, .27 + Math.sin(6 * time) * .036, .056, 0x7affe4, true);
      ring(m, .024, .089, .078, 0x179375);
    });
  }
  if (target?.active) selection(m, target, time);
  for (const entity of entities) if (entity.active && entity.enemy) warning(m, entity);
  m.firstActor = m.count;
  for (const entity of entities) {
    const draw = models[entity.kind];
    if (!entity.active || !draw) continue;
    const p = camera.onScreen(entity.x, .75, entity.z);
    if (!p || p.x < -2*p.scale || p.y < -2*p.scale || p.x > camera.width+2*p.scale || p.y > camera.height+2*p.scale) continue;
    const t = entity.swing || 0;
    // Enemy attacks telegraph for longer than player attacks, so map
    // their contact beat to the model's maximum extension at .53.
    const swing = t < impact ? .53 * t / impact : .53 + .47 * (t - impact) / (1 - impact);
    m.group(entity.x, 0, entity.z, entity.yaw ?? 0, () => {
      contact(m, entity.kind);
      draw(m, { ...entity, time, swing });
    });
  }
  m.group(player.x, 0, player.z, player.yaw, () => {
    contact(m, 'hero', player.dodge);
    hero(m, { ...player, time });
  });
  m.actorCount = m.count - m.firstActor;
  for (const shot of game.shots) arrow(m, shot);
  for (const effect of game.bursts) burst(m, effect);
}
