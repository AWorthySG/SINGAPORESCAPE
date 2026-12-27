// Stadium • ten kicks. The keeper's feet and target are the only moving
// decisions. A replay uses the same ten challenges, independent of frame rate.
export const instructions = 'Aim by tapping or dragging the goal, or use arrows / WASD. Hold and release on the pitch or press and release Space in the mint zone. Beat the keeper for 8 points, plus 1 for timing and 1 for the gold ring.';

const TAU = 2 * Math.PI, LEFT = 115, RIGHT = 525, BAR = 98, LINE = 235, SPOT = 338;
const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const ink = '#14202b', white = '#fffaf0', gold = '#f5c451', mint = '#8fdcac', petrol = '#1f4a4f';
function randomSequence(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The dome, grandstands, floodlights and pitch markings are painted once.
function stadium(g) {
  const rnd = randomSequence(601);
  const grad = (y, bottom, ...colours) => {
    const shade = g.createLinearGradient(0, y, 0, bottom);
    colours.forEach((colour, i) => shade.addColorStop(i / (colours.length - 1), colour));
    return shade;
  };
  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function arc(y, inset, colour, width) {
    g.beginPath();
    g.moveTo(-5, y - inset);
    g.quadraticCurveTo(320, y + inset, 645, y - inset);
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.stroke();
  }
  rect(0, 0, 640, 220, grad(0, 105, '#374771', '#c57b9d', '#ffc585'));
  // Twin retractable roof panels, the opening beneath and lattice trusses.
  for (const sign of [-1, 1]) {
    g.save();
    g.translate(320, 0);
    g.scale(sign, 1);
    g.beginPath();
    g.moveTo(46, -3);
    g.bezierCurveTo(97, 44, 249, 69, 320, 79);
    g.lineTo(320, 0);
    g.fillStyle = grad(0, 75, '#23364e', '#538099');
    g.fill();
    g.strokeStyle = '#bfe8ff';
    g.lineWidth = 3;
    g.stroke();
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.moveTo(60 + i * 26, -5);
      g.lineTo(120 + i * 26, 34 + i * 6);
      g.lineTo(105 + i * 26, -5);
      g.strokeStyle = '#a7c3cd77';
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
  }
  arc(73, 28, '#25354c', 23);
  arc(60, 29, '#81a8bf', 4);
  for (let x = 0; x <= 640; x += 20) {
    const y = 73 - 28 * ((x - 320) / 320) ** 2;
    g.beginPath();
    g.moveTo(x, y + 10);
    g.lineTo(x + 10, y - 10);
    g.lineTo(x + 20, y + 10);
    g.strokeStyle = '#5f819e';
    g.stroke();
  }
  arc(85, 28, '#fee6ac', 3);
  for (const x of [28, 116, 216, 424, 524, 612]) {
    const y = 72 - 28 * ((x - 320) / 320) ** 2;
    const glow = g.createRadialGradient(x, y, 2, x, y, 46);
    glow.addColorStop(0, '#ffffd2d0');
    glow.addColorStop(1, '#ffeaae00');
    rect(x - 46, y - 46, 92, 92, glow);
    for (let j = -3; j <= 3; j++) {
      rect(x + j * 5, y - 3, 4, 3, '#fffeef');
      rect(x + j * 5, y + 1, 4, 3, '#fff8cc');
    }
  }
  arc(181, 28, '#3b4360', 184);
  const colours = ['#ed5661', '#f2bc77', '#d44454', '#f7e7d7', '#e65260', '#6d8597'];
  for (let r = 0; r < 13; r++) {
    const y = 94 + r * 9;
    arc(y + 2, 26, '#22293a', 3);
    for (let x = 0; x < 640; x += 6) {
      const h = y - 26 * ((x - 320) / 320) ** 2 + rnd() * 3;
      const x0 = x + rnd() * 3;
      rect(x0, h, 5, 5, colours[Math.floor(rnd() * colours.length)]);
      rect(x0 + 1, h - 3, 3, 3, rnd() < .5 ? '#fedcaa' : '#965539');
      if (rnd() < .11) rect(x0, h - 7, 6, 2, white);
    }
  }
  arc(135, 26, '#18293e', 12);
  arc(132, 26, '#db3544', 5);
  arc(130, 26, '#ffd994', 1.6);
  for (const x of [20, 574]) {
    rect(x, 126, 2, 57, '#eee4cb');
    rect(x + 1, 125, 40, 24, '#fff7e6');
    rect(x + 1, 125, 40, 12, '#eb3645');
    for (const [dx, fill] of [[9, white], [11, '#eb3645']]) {
      g.fillStyle = fill;
      g.beginPath();
      g.arc(x + dx, 131, 4.5, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 5; i++) rect(x + 15 + 3 * Math.sin(i * TAU / 5), 130 + 3 * Math.cos(i * TAU / 5), 1.5, 1.5, white);
  }
  rect(0, 182, 640, 43, '#192e42');
  rect(0, 184, 640, 4, '#f47a58');
  rect(0, 189, 640, 22, petrol);
  g.textAlign = 'center';
  g.font = '900 17px Nunito, sans-serif';
  for (const x of [55, 585]) {
    rect(x - 51, 190, 33, 20, '#ffae44');
    g.fillStyle = ink;
    g.fillText('CC6', x - 34, 206);
    g.fillStyle = white;
    g.fillText('Stadium', x + 16, 206);
  }
  rect(0, 215, 640, 195, grad(215, 410, '#489767', '#80bc63', '#418559'));
  for (let i = -6; i < 6; i += 2) {
    g.beginPath();
    g.moveTo(320 + i * 68, 215);
    g.lineTo(320 + (i + 1) * 68, 215);
    g.lineTo(320 + (i + 1) * 148, 410);
    g.lineTo(320 + i * 148, 410);
    g.fillStyle = '#ccef7824';
    g.fill();
  }
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * 640, y = 215 + rnd() * 195;
    rect(x, y, 1 + (y - 210) * .02, .9, rnd() < .5 ? '#eaffb333' : '#14202b25');
  }
  rect(0, LINE, 640, 3, '#fffbe6cf');
  rect(0, 274, 640, 4, '#fffae2c9');
  g.beginPath();
  g.ellipse(320, SPOT, 336, 67, 0, 0, Math.PI);
  g.strokeStyle = '#fffbe680';
  g.lineWidth = 4;
  g.stroke();
}

export function createGame({ ctx: g, controls, finish, announce, signal, seed, reducedMotion, models }) {
  const rng = randomSequence(seed);
  const rounds = Array.from({ length: 10 }, (_, i) => ({
    phase: rng() * TAU, speed: .83 + .095 * i, side: rng() > .5 ? 1 : -1,
    x: rng() > .5 ? 487 : 153, y: rng() > .5 ? 128 : 204,
  }));
  const background = document.createElement('canvas');
  background.width = 1280;
  background.height = 820;
  const bg = background.getContext('2d');
  bg.scale(2, 2);
  stadium(bg);

  const history = [], keys = new Set();
  let age, aim, charging, held, power, keeperX, shot, round, score = 0, goals = 0, done = false;
  const deadline = 5, runUp = .42;
  const sweet = p => p >= .58 && p <= .82;

  // Minimal drawing kit for ink outlines, articulated limbs and rounded labels.
  function paint(fill, edge, width = 2) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (edge) { g.lineWidth = width; g.strokeStyle = edge; g.stroke(); }
  }
  function rect(x, y, w, h, r, fill, edge, width) {
    g.beginPath(); g.roundRect(x, y, w, h, r); paint(fill, edge, width);
  }
  function oval(x, y, rx, ry, fill, edge, width, angle = 0) {
    g.beginPath(); g.ellipse(x, y, rx, ry, angle, 0, TAU); paint(fill, edge, width);
  }
  function line(points, colour, width) {
    g.beginPath();
    g.moveTo(points[0], points[1]);
    for (let n = 2; n < points.length; n += 2) g.lineTo(points[n], points[n + 1]);
    paint(null, colour, width);
  }
  function label(text, x, y, size, fill = white, max = 600) {
    g.fillStyle = fill;
    g.font = '900 ' + size + 'px Nunito, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, x, y, max);
  }
  function limb(points, colour, width) {
    line(points, ink, width + 3.6);
    line(points, colour, width);
  }
  function posts() {
    const frame = [LEFT - 4, LINE, LEFT - 4, BAR - 4, RIGHT + 4, BAR - 4, RIGHT + 4, LINE];
    line(frame, ink, 12);
    line(frame, '#c7dadd', 8);
    line(frame.map(p => p - 1), white, 4);
  }
  function net(hit) {
    const bulge = hit && shot.goal ? Math.sin(clamp(hit / .6) * Math.PI) * (reducedMotion ? .2 : 1) : 0;
    const point = (u, v) => {
      const x = mix(LEFT, RIGHT, u), y = mix(BAR, LINE, v);
      const d = bulge && bulge * Math.exp(-((x - shot.x) ** 2 + (y - shot.y) ** 2) / 4500);
      return [mix(x, 320, d * .10), y - d * 10];
    };
    rect(LEFT, BAR, RIGHT - LEFT, LINE - BAR, 0, '#14283992');
    line([LEFT, LINE, LEFT + 28, LINE - 15, RIGHT - 28, LINE - 15, RIGHT, LINE], '#fffaf09a', 2);
    g.beginPath();
    if (!bulge) {
      for (let i = 0; i <= 28; i++) {
        const x = mix(LEFT, RIGHT, i / 28);
        g.moveTo(x, BAR); g.lineTo(x, LINE);
      }
      for (let i = 0; i <= 10; i++) {
        const y = mix(BAR, LINE, i / 10);
        g.moveTo(LEFT, y); g.lineTo(RIGHT, y);
      }
      paint(null, '#fffee578', 1);
      return;
    }
    for (let i = 0; i <= 28; i++) for (let j = 0; j <= 10; j++) {
      const [x, y] = point(i / 28, j / 10);
      if (i) { g.moveTo(x, y); g.lineTo(...point((i - 1) / 28, j / 10)); }
      if (j) { g.moveTo(x, y); g.lineTo(...point(i / 28, (j - 1) / 10)); }
    }
    paint(null, '#fffee578', 1);
  }

  function boot(x, y, side, angle = 0) {
    g.save(); g.translate(x, y); g.rotate(angle); g.scale(side, 1);
    rect(-6, -6, 21, 12, 6, '#ee7c39', ink);
    rect(-6, 1, 21, 5, 3, white, ink, 1.4);
    line([1, -4, 5, -1], white, 2);
    g.restore();
  }
  function head(x, y, facing) {
    g.save(); g.translate(x, y);
    const skin = facing ? '#c48258' : '#fac68a';
    oval(0, 0, 21, 20, '#483349', ink);
    for (const s of [-1, 1]) oval(20 * s, 4, 4, 5, skin, ink);
    if (facing) {
      oval(0, 3, 20, 18, skin, ink);
      for (const s of [-1, 1]) {
        oval(s * 9, 4, 2.4, 3.4, ink);
        oval(s * 9 - .4, 3, .8, .8, white);
        line([s * 14, -3, s * 7, -1], ink, 2.3);
        oval(s * 13, 10, 4.4, 2.2, '#df7869');
      }
      g.beginPath(); g.arc(0, 9, 4, .35, Math.PI - .35); paint(null, ink, 1.9);
      for (let j = -2; j <= 2; j++) oval(j * 7, -12 + Math.abs(j) * 1.6, 7, 7, '#352a3c', ink, 1.4);
    } else {
      oval(0, 0, 21, 19, '#30283d', ink);
      oval(2, -18, 8, 5, '#443448', ink, 1.5, -.65);
      line([-14, -8, -7, -13, 0, -13], '#6b5362', 3);
      limb([-18, 6, -4, 8, 16, 6, 20, 4], white, 4);
      limb([-17, 6, -26, 10, -30, 17], '#de374b', 4);
    }
    g.restore();
  }

  function keeper(t, sample=false) {
    const k = shot?.keeper;
    const phase = k ? smooth(clamp((t - .07) / (shot.duration - .07))) : 0;
    const land = k ? smooth(clamp((t - shot.duration) / .44)) : 0;
    const side = k?.side || round.side;
    const tilt = k ? k.tilt * phase : (keeperX - 320) / 820;
    const lift = !reducedMotion && !shot ? Math.abs(Math.sin(age * 7)) : 0;
    const x = k ? mix(keeperX, k.x, phase) + side * 12 * land * Math.abs(tilt) : keeperX;
    const hip = k ? mix(190, k.y, phase) - 10 * Math.sin(Math.PI * phase) : 190 - lift * 3;
    const y = mix(hip, 191 + Math.abs(tilt) * 13, land);
    if(sample)return {x,y,k,lift,tilt,phase,land,side};
    oval(x, LINE - 1, 39 + 11 * phase, 5, '#14202b59');
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    const jersey = '#3ab9be';
    for (const s of [-1, 1]) {
      const stride = phase * (s === side ? -6 : 8);
      limb([s * 7, 9, s * 19, 21 + stride, s * 24, 37 + stride], '#ddf0f0', 10);
      boot(s * 24, 38 + stride, s);
      const reach = k ? phase * (1 - .65 * land) : 0;
      const ax = mix(s * 29, k ? k.handX + (s === side ? 0 : -side * 13) : 0, reach);
      const ay = mix(-7 - lift * 3, k ? k.handY + (s === side ? 0 : 5) : 0, reach);
      limb([s * 10, -12, (ax + 19 * s) / 2, (ay - 12) / 2 + 4, ax, ay], jersey, 10);
      oval(ax, ay, 8, 9, white, ink);
      oval(ax - 6 * s, ay + 2, 3, 4, '#e7eff2', ink, 1.3);
      line([ax - 3, ay - 3, ax + 3, ay - 3], '#4facc4', 2);
    }
    rect(-16, -21, 32, 31, 8, jersey, ink);
    rect(-16, 4, 32, 12, 4, '#254168', ink);
    label('1', 0, -3, 16);
    head(0, -28, true);
    g.restore();
  }

  function striker(t,sample=false) {
    const step = clamp(1 + t / runUp);
    const push = smooth(clamp(step * 1.4)), follow = smooth(clamp(t / .21));
    const extend = smooth(clamp((step - .48) / .52));
    const windup = Math.sin(Math.PI * clamp(step * 1.12));
    const x = 256 + 40 * push, y = 332 - 36 * push - windup * 5;
    const side = ((shot?.x ?? aim.x) - 320) / 205;
    if(sample)return {x,y,windup,follow,extend,side};
    oval(x + 1, y + 49, 47, 8, '#14202b5c');
    g.save(); g.translate(x, y); g.scale(1.15, 1.15);
    limb([-9, 12, -14, 26 - 7 * windup, -10, 40], '#f8e5c5', 12);
    line([-14, 29, -10, 41], white, 10);
    boot(-10, 40, -1);
    const footX = 14 + extend * 6 + follow * (side * 9 - 10);
    const footY = 41 + 7 * windup - 12 * extend - 23 * follow;
    limb([9, 10, 18 + 5 * windup, footY * .62, footX, footY], '#e8ae7d', 12);
    line([18 + 5 * windup, footY * .72, footX, footY], white, 10);
    boot(footX, footY, 1, .28 * windup - .48 * follow);
    g.rotate(-.16 * windup + .18 * follow + .1 * side);
    for (const s of [-1, 1]) {
      const ax = s * (24 + 14 * windup + 8 * extend), ay = 5 - 21 * windup - follow * 11 * s;
      limb([s * 11, -12, s * 23, -8 - 5 * windup, ax, ay], '#fac68a', 8);
      limb([s * 11, -12, s * 20, -9 - 4 * windup], '#e23948', 12);
      oval(ax, ay, 5, 5, '#fac68a', ink);
    }
    rect(-16, 2, 32, 15, 5, white, ink);
    rect(-17, -22, 34, 32, 8, '#e1394d', ink);
    line([-12, 5, 12, 5], '#b12743', 3);
    label('10', 0, -4, 17);
    head(0, -35, false);
    g.restore();
  }

  function football(x, y, r, spin) {
    g.save(); g.translate(x, y); g.rotate(spin);
    oval(0, 0, r, r, '#d5e6eb', ink, 1.9);
    oval(-r * .05, -r * .13, r * .87, r * .8, white);
    g.beginPath();
    for (let n = 0; n < 5; n++) {
      g.lineTo(0, -r * .42);
      g.rotate(TAU / 5);
    }
    g.closePath(); paint(ink);
    for (let i = 0; i < 5; i++) {
      line([0, -r * .4, 0, -r * .84], ink, 1.1);
      oval(0, -r * .86, r * .27, r * .14, ink);
      g.rotate(TAU / 5);
    }
    g.restore();
  }

  function ball(t,sample=false) {
    if (t <= 0 || !shot?.keeper) {
      if(sample)return {x:320,y:SPOT-12,r:12,spin:0,ground:SPOT};
      oval(320, SPOT, 14, 4, '#14202b72');
      return football(320, SPOT - 12, 12, 0);
    }
    // Perspective projection of forward travel, with metres converted to
    // pixels at the goal line. The ball drops and rebounds off the turf.
    const u = clamp(t / shot.duration), z = 1 / (1 + .9 * u), f = u * 1.9 * z;
    const r = 12 * z, ground = mix(SPOT, LINE, f);
    let x = mix(320, shot.x, f);
    let y = ground - r - f * (LINE - 12 / 1.9 - shot.y + 275 * shot.duration ** 2 * (1 - u));
    const h = t - shot.duration;
    if (h > 0) {
      const dir = Math.sign(shot.x - 320);
      if (shot.goal) {
        const pull = Math.sin(clamp(h / .6) * Math.PI);
        x += (320 - x) * .1 * pull;
        y -= 10 * pull;
      } else if (shot.frame) {
        x -= dir * h * (shot.frame === 'Post!' ? 180 : 45);
        y += (shot.frame === 'Post!' ? -44 : 120) * h;
      } else if (shot.out) {
        x += dir * h * 132;
        y -= 90 * h;
      } else {
        x -= dir * h * 105;
        y -= 44 * h;
      }
      const floor = LINE - r + (shot.saved || shot.frame ? 45 * h : shot.goal ? -3 : -22 * h);
      y += 275 * h * h;
      if (y > floor) y = floor - 10 * Math.abs(Math.sin((y - floor) / 18)) * clamp(1 - h);
    }
    if(sample)return {x,y,r,spin:reducedMotion?0:t*11,ground:ground+(shot.saved||shot.frame?45*Math.max(0,h):0)};
    oval(x, ground + (shot.saved || shot.frame ? 45 * Math.max(0, h) : 0), r * 1.2, r * .32, '#14202b59');
    football(x, y, r, reducedMotion ? 0 : t * 11);
  }

  function nextKick() {
    round = rounds[history.length];
    age = held = power = 0;
    aim = { x: 320, y: 165 };
    charging = shot = null;
    keeperX = 320 + 86 * Math.sin(round.phase);
    keys.clear();
    announce('Kick ' + (history.length + 1) + ' of 10. Aim away from the keeper. Hold and release in mint.');
  }

  function kick(timeout = false) {
    if (done || shot) return;
    charging = null;
    keys.clear();
    if (timeout) {
      shot = { age: 0, duration: 0, points: 0, note: 'Time up', out: true };
      announce('Time up. Hold and release before the clock runs out.');
      return;
    }
    const tooMuch = Math.max(0, power - .82) / .18;
    const soft = Math.max(0, .58 - power) / .58;
    const x = aim.x + ((aim.x - 320) / 205) * (48 * tooMuch - 28 * soft);
    const y = Math.min(LINE - 7, aim.y + 100 * soft - 84 * tooMuch);
    const duration = .94 - .55 * power;
    const out = x < LEFT + 6 || x > RIGHT - 6 || y < BAR + 6;
    const frame = out && x >= LEFT - 14 && x <= RIGHT + 14 && y >= BAR - 14
      ? (y < BAR + 6 ? 'Crossbar!' : 'Post!') : null;
    // Start position is locked at release. Subtract reaction time from
    // flight time, then add the reach of the keeper's arms. No dice roll.
    const dx = x - keeperX, dy = y - 170, side = Math.sign(dx) || 1;
    const distance = Math.hypot(dx, dy);
    const reach = 62 + 243 * (duration - .19) + 2 * history.length;
    const saved = !out && distance <= reach;
    const goal = !out && !saved;
    const fraction = Math.min(1, reach / Math.max(1, distance));
    const handX = keeperX + dx * fraction, handY = 170 + dy * fraction;
    const dive = smooth(clamp((Math.abs(dx) - 14) / 86));
    const tilt = side * dive * 1.04;
    const centreX = handX - side * dive * 37;
    const centreY = Math.min(190 + 13 * dive, handY + 19 - 5 * dive);
    const vx = handX - centreX, vy = handY - centreY;
    const keeper = { x: centreX, y: centreY, side, tilt,
      handX: vx * Math.cos(tilt) + vy * Math.sin(tilt),
      handY: -vx * Math.sin(tilt) + vy * Math.cos(tilt) };
    const ring = Math.hypot(x - round.x, y - round.y) <= 24;
    const points = goal ? 8 + Number(sweet(power)) + Number(ring) : 0;
    const note = goal ? (ring ? 'Bullseye!' : 'Goal!') + '  +' + points
      : out ? frame || (y < BAR + 6 ? 'Over the bar' : 'Wide') : 'Saved!';
    const advice = out ? 'Keep your power in mint, inside the posts.' : soft ? 'Try a firmer strike.' : 'Pick the far side.';
    shot = { x, y, duration, keeper, saved, goal, out, frame, ring, points, note, age: 0, advice };
  }

  function start(source) {
    if (shot || done || charging) return;
    held = power = 0;
    charging = source;
    announce('Release in mint for a precise kick.');
  }
  function release(source) {
    if (charging !== source) return;
    if (held < .16 && source === 'pitch') {
      charging = null;
      power = 0;
      announce('Aim set. Hold to charge, then release in mint.');
    } else kick();
  }
  const button = (text, primary) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = text;
    if (primary) el.className = 'primary';
    controls.append(el);
    return el;
  };
  for (const [title, x] of [['Aim left', 151], ['Aim middle', 320], ['Aim right', 489]]) {
    button(title).addEventListener('click', () => {
      if (shot || done) return;
      aim.x = x;
      aim.y = round.y;
      announce(title + '. Hold to charge your shot.');
    }, { signal });
  }
  const shoot = button('Hold to kick', true);
  shoot.style.touchAction = 'none';
  let activeTouch = null;
  shoot.addEventListener('pointerdown', e => {
    if (activeTouch !== null || e.button !== 0) return;
    activeTouch = e.pointerId;
    shoot.setPointerCapture(e.pointerId);
    start('button');
  }, { signal });
  shoot.addEventListener('pointerup', e => {
    if (activeTouch !== e.pointerId) return;
    activeTouch = null;
    release('button');
  }, { signal });
  function cancel() {
    charging = null;
    if (!shot) held = power = 0;
    keys.clear();
    activeTouch = null;
  }
  shoot.addEventListener('pointercancel', cancel, { signal });
  shoot.addEventListener('lostpointercapture', e => {
    if (activeTouch === e.pointerId) cancel();
  }, { signal });
  window.addEventListener('blur', cancel, { signal, capture: true });

  function pointer(type, x, y) {
    if (shot || done) return;
    if (type === 'cancel') { cancel(); return; }
    if (type === 'down') start('pitch');
    if (charging !== 'pitch') return;
    if (y <= LINE + 30) {
      aim.x = clamp(x, LEFT - 12, RIGHT + 12);
      aim.y = clamp(y, BAR - 10, LINE - 7);
    }
    if (type === 'up') release('pitch');
  }
  function key(code, down) {
    if (shot || done) return;
    if (code === 'Space' || code === 'Enter') {
      if (down) start(code);
      else release(code);
      return;
    }
    if (down && !keys.has(code)) {
      keys.add(code);
      moveAim(.035);
    } else if (!down) keys.delete(code);
  }
  function moveAim(dt) {
    const dx = Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'));
    const dy = Number(keys.has('ArrowDown') || keys.has('KeyS')) - Number(keys.has('ArrowUp') || keys.has('KeyW'));
    aim.x = clamp(aim.x + dx * 275 * dt, LEFT - 12, RIGHT + 12);
    aim.y = clamp(aim.y + dy * 175 * dt, BAR - 10, LINE - 7);
  }
  function update(dt) {
    if (done) return;
    age += dt;
    if (shot) {
      shot.age += dt;
      const hit = shot.age - runUp - shot.duration;
      if (hit >= 0 && !shot.resolved) {
        shot.resolved = true;
        score += shot.points;
        if (shot.goal) goals++;
        announce(shot.note + (shot.goal || !shot.advice ? '' : ' ' + shot.advice) + ' Score ' + score + '.');
      }
      if (hit > 1.2 && age >= 4.5) {
        history.push(shot.points);
        if (history.length === rounds.length) {
          done = true;
          finish(score, goals + ' of 10 penalties scored with ' + (score - goals * 8) + ' bonus points for timing and placement.');
        } else nextKick();
      }
      return;
    }
    keeperX = 320 + 86 * Math.sin(round.phase + age * round.speed * round.side);
    moveAim(dt);
    if (charging) {
      held += dt;
      power = 1 - Math.abs((held % 2) - 1);
    }
    if (age >= deadline) kick(!charging);
  }

  function target() {
    const { x, y } = round;
    oval(x, y, 24, 24, '#f5c45155', ink, 6);
    oval(x, y, 24, 24, null, gold, 3.5);
    oval(x, y, 8, 8, gold, ink);
    if (shot) return;
    g.setLineDash([6, 9]);
    line([320, SPOT - 12, aim.x, aim.y], '#fffaf0af', 2.5);
    g.setLineDash([]);
  }

  function sight() {
    const { x, y } = aim;
    const colour = x < LEFT + 6 || x > RIGHT - 6 || y < BAR + 6 ? '#ff9470' : white;
    g.save(); g.translate(x, y);
    oval(0, 0, 15, 15, '#ffffff25', ink, 5);
    oval(0, 0, 15, 15, null, colour, 3);
    for (let i = 0; i < 4; i++) {
      limb([0, -11, 0, -20], colour, 2.7);
      g.rotate(Math.PI / 2);
    }
    g.restore();
  }
  function hud(hit) {
    const n = Math.min(history.length + 1, 10);
    rect(12, 11, 155, 42, 20, petrol, ink);
    label('Kick ' + n + ' / 10', 89, 33, 23);
    rect(474, 11, 154, 42, 20, petrol, ink);
    label(score + ' / 100', 551, 33, 24, gold);
    rect(189, 8, 262, 44, 14, '#183c40', ink);
    label('National Stadium', 320, 30, 24);
    for (let i = 0; i < 10; i++) {
      const value = history[i] ?? (i === history.length && shot?.resolved ? shot.points : undefined);
      const fill = value == null ? '#183c40' : value === 10 ? gold : value > 0 ? mint : '#fbe1da';
      const x = 203 + i * 26;
      oval(x, 66, 9, 9, fill, i === n - 1 ? white : ink, 2);
      if (value === 0) {
        line([x - 3, 63, x + 3, 69], '#9a3f33', 2);
        line([x - 3, 69, x + 3, 63], '#9a3f33', 2);
      }
    }
    if (shot?.resolved) {
      if (!reducedMotion && shot.goal && hit < .86) {
        for (let i = 0; i < 32; i++) {
          const x = shot.x + Math.cos(i * 2.4) * (28 + (90 + i * 5) * hit);
          const y = shot.y - (105 + 6 * i) * hit + 380 * hit * hit;
          g.save(); g.translate(x, y); g.rotate(i + hit * 7);
          g.globalAlpha = clamp((.86 - hit) * 3);
          rect(-3, -5, 6, 10, 1, [mint, gold, white, '#ff9483'][i % 4]);
          g.restore();
        }
      }
      rect(365, 277, 264, 114, 17, '#183c40', ink);
      label(shot.note, 497, 303, 27, shot.goal ? gold : white, 244);
      const bonuses = [sweet(power) && 'Timing +1', shot.ring && 'Ring +1'].filter(Boolean);
      const note = shot.goal ? bonuses.join(' · ') || 'Past the keeper' : shot.advice;
      label(note || 'Release before time', 497, 337, 19, white, 246);
      const wait = Math.max(0, 4.5 - age, 1.2 - hit);
      label((n < 10 ? 'Next kick' : 'Results') + ' in ' + wait.toFixed(1) + 's', 497, 369, 18, mint);
    } else {
      const remaining = Math.max(0, deadline - age);
      rect(378, 285, 250, 102, 17, '#183c40', ink);
      label(shot ? 'Power' : charging ? 'Release in mint' : 'Hold to charge', 503, 308, 22);
      rect(394, 329, 218, 26, 12, '#f9d398', ink);
      rect(394 + 218 * .82, 330, 38, 24, [0, 11, 11, 0], '#f39781');
      rect(394 + 218 * .58, 330, 218 * .24, 24, 2, mint, ink);
      const tick = 394 + power * 218;
      rect(tick - 4, 324, 8, 36, 4, white, ink);
      label('Soft', 420, 372, 16);
      label('Sweet', 546, 372, 16, mint);
      label('High', 595, 372, 16);
      if (!shot) {
        rect(12, 302, 171, 76, 17, petrol, ink);
        label(remaining.toFixed(1) + 's', 97, 325, 25, remaining < 1.5 ? '#ffbb99' : white);
        rect(26, 349, 143, 13, 6, '#10292c');
        rect(26, 349, 143 * remaining / deadline, 13, 6, remaining < 1.5 ? '#ffbb99' : mint);
      }
    }
  }
  function draw() {
    g.save(); g.lineJoin = g.lineCap = 'round';
    g.drawImage(background, 0, 0, 640, 410);
    const t = shot && shot.keeper ? shot.age - runUp : -runUp;
    const hit = shot ? Math.max(0, t - shot.duration) : 0;
    net(hit);
    if (!shot?.resolved) target();
    oval(320, SPOT, 16, 5, white);
    const rendered=models?.('penalties',{keeper:keeper(t,true),striker:striker(t,true),ball:ball(t,true),
      goal:!!shot?.goal,saved:!!shot?.saved,calm:reducedMotion});
    if(!rendered){
      if (hit > 0 && !shot.saved && !shot.frame) ball(t);
      keeper(t);
    }
    posts();
    if (!shot) sight();
    if (shot?.keeper && shot.goal && hit > 0) {
      oval(shot.x, shot.y, 16, 16, null, gold, 2);
    }
    if (!rendered){
      striker(t);
      if (!hit || shot.saved || shot.frame) ball(t);
    }
    hud(hit);
    g.restore();
  }
  nextKick();
  return { update, draw, pointer, key };
}

