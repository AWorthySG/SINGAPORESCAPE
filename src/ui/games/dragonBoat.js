// Bedok Reservoir, 200 metres. Every paddle strike has one catch, one pull
// through the water and a recovery. The race and the stroke cue share a clock.
export const instructions = 'Tap Paddle (Space) as each dot reaches the ring. Use Power (X) on gold stars for a surge. Paddle to refill energy. Race 200 m in 70 seconds.';

const ink = '#14202b', cream = '#fffaf0', mint = '#8fdcac', petrol = '#1f4a4f', gold = '#f5c451';
const TAU = 2 * Math.PI, length = 200, limit = 70, drag = .59;
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const wrap = (v, size) => (v % size + size) % size;
const ranks = ['1st', '2nd', '3rd'];
const crews = [
  { hull: '#e05a42', trim: '#9a2f3b', shirt: '#9f3740', mane: '#2f997c' },
  { hull: '#a388da', trim: '#624c96', shirt: '#553b85', mane: '#e17480' },
  { hull: '#40bdbf', trim: '#13638b', shirt: '#18588c', mane: '#3587bd' },
];

function randomStream(seed) {
  let state = 417;
  for (const ch of String(seed)) state = (Math.imul(state, 31) + ch.charCodeAt(0)) >>> 0;
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function chart(random) {
  const result = [];
  let t = .75;
  for (let block = 0; t < limit; block++) {
    // The drummer changes cadence in eight-stroke phrases. The first phrase
    // is always easy to read and the last few are a sprint.
    const period = block === 0 ? .89 : t >= 46 ? .64 : .72 + random() * .13;
    const accent = block === 0 ? 3 : 2 + Math.floor(random() * 2);
    for (let i = 0; i < 8 && t < limit; i++, t += period) {
      result.push({ t, period, gold: i === accent || i === accent + 4, used: false });
    }
  }
  return result;
}

function painter(c) {
  const paths = new Map();
  function paint(fill, edge, width = 1.5, shape) {
    if (fill) { c.fillStyle = fill; shape ? c.fill(shape) : c.fill(); }
    if (edge) {
      c.lineWidth = width; c.strokeStyle = edge;
      shape ? c.stroke(shape) : c.stroke();
    }
  }
  function path(d, fill, edge = ink, width) {
    let shape = paths.get(d);
    if (!shape) paths.set(d, shape = new Path2D(d));
    paint(fill, edge, width, shape);
  }
  function oval(x, y, rx, ry, fill, edge, width) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); paint(fill, edge, width);
  }
  function box(x, y, w, h, r, fill, edge, width) {
    c.beginPath(); c.roundRect(x, y, w, h, r); paint(fill, edge, width);
  }
  function line(x, y, u, v, colour, width = 1.5) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); paint(null, colour, width);
  }
  function text(value, x, y, size, colour = ink, align = 'center') {
    c.fillStyle = colour; c.font = '900 ' + size + 'px Nunito, sans-serif';
    c.textAlign = align; c.textBaseline = 'middle';
    c.fillText(value, x, y);
  }
  function shade(y1, y2, a, b) {
    const g = c.createLinearGradient(0, y1, 0, y2);
    g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  return { c, path, oval, box, line, text, shade };
}

// A continuous shore panorama. Cache the painted windows and layers of
// vegetation once rather than repainting every window on a phone every frame.
function shoreArt(canvas, rand) {
  const bg = canvas.ownerDocument.createElement('canvas');
  bg.width = 1920; bg.height = 270;
  const { c, path, oval, box, line, shade } = painter(bg.getContext('2d'));
  c.scale(2, 2);
  c.lineCap = c.lineJoin = 'round';
  box(0, 0, 960, 135, 0, shade(0, 118, '#68c8ed', '#fff1c4'));
  oval(513, 64, 37, 37, '#fff6c455');
  oval(513, 64, 24, 24, '#ffedaf');
  for (let i = 0; i < 10; i++) {
    const x = i * 98 + 12, y = 41 + rand() * 31;
    for (let k = 0; k < 5; k++) oval(x + 12 * k, y, 14, 6 + rand() * 9, '#fff8e8');
    box(x - 12, y + 2, 72, 9, 4, '#fff8e8');
  }
  for (let i = 0; i < 69; i++) {
    const h = 24 + rand() * 35;
    box(i * 14, 112 - h, 14 + rand() * 14, h, 1, '#80aebd');
  }
  // Bedok's stepped residential blocks, rooftop tanks and shaded corridors.
  for (let x = -8; x < 950; x += 55 + rand() * 44) {
    const h = Math.floor(5 + rand() * 6) * 6, y = 111 - h;
    const stripe = ['#edaa81', '#86c6bd', '#eeb880'][Math.floor(rand() * 3)];
    box(x + 5, y - 5, 15, 7, 1, '#f5e3c2', '#547787', 1);
    box(x, y, 39, h, 1, '#fff3d8', '#547787', 1);
    box(x + 32, y, 9, h, 1, '#8cb7c2', '#547787', 1);
    box(x + 10, y, 5, h, 0, stripe);
    box(x - 1, y - 1, 43, 3, 1, stripe, '#547787', 1);
    for (let yy = y + 4; yy < 108; yy += 6) {
      for (const xx of [3, 17, 22, 27, 35]) box(x + xx, yy, 3, 3, 0, rand() < .14 ? '#f1af69' : '#587e95');
      line(x + 15, yy + 4, x + 32, yy + 4, '#92aeb1', .7);
    }
  }
  for (let i = 0; i <= 80; i++) {
    const x = i * 12, y = 99 + rand() * 12;
    line(x, y + 3, x - 1, 118, '#765040', 3);
    oval(x, y, 15, 11, '#327867', '#315e5b', 1.2);
    oval(x - 5, y - 4, 9, 6, '#74ac66');
    oval(x + 4, y - 6, 7, 5, '#94c66d');
    oval(x - 6, y - 8, 6, 3, '#cadd79');
  }
  box(0, 115, 960, 11, 0, '#c3d97a');
  box(0, 122, 960, 8, 0, '#b28f70', '#315e5b');
  for (let i = 0; i < 960; i += 18) {
    line(i, 115, i, 122, '#405a54', 1.4);
    line(i, 116, i + 18, 116, '#faf4d2', 1.6);
  }
  for (const x of [78, 430, 767]) {
    c.save(); c.translate(x, 120);
    for (const a of [-24, -10, 10, 24]) line(a, -19, a, 0, '#654a36', 3);
    path('M-36 -15 Q-18 -21 -10 -29 L10 -29 Q18 -21 36 -15 L32 -12 H-32Z', '#ce6642', '#493838');
    path('M-29 -16 Q-12 -22 -8 -27 H6 Q2 -21 -2 -16Z', '#f6b965', null);
    line(-11, -29, 11, -29, '#643f39', 3);
    c.restore();
  }
  return bg;
}

function dragon(p, team) {
  const { path, oval, line } = p;
  // Gold horns, lacquered scales, curled whiskers and a pearl at the throat.
  path('M80 1 Q96 -8 92 -26 L90 -40 L75 -38 L83 -32 L69 -32 L81 -21 L74 -20 L89 -15 L70 -7Z', team.mane, ink, 2);
  path('M88 -28 L77 -43 L85 -40 L79 -52 L91 -45 L93 -56 Q102 -44 99 -34Z', '#f6b042');
  path('M82 -3 Q104 -9 107 -27 L93 -34 Q96 -13 73 -8Z', gold, ink, 2);
  path('M89 -10 L96 -10 M93 -15 L101 -15 M96 -21 L104 -21', null, '#ac5826');
  path('M100 -30 Q109 -19 120 -24 Q121 -15 109 -16 L102 -17 L99 -11 L97 -25Z', '#da5748');
  path('M95 -27 Q109 -22 123 -28 L114 -19 L104 -20 L101 -16Z', '#682d36');
  path('M91 -35 Q96 -45 106 -38 L111 -33 Q112 -38 120 -36 Q128 -35 125 -28 Q122 -23 112 -25 L104 -26 Q96 -20 92 -26Z', gold, ink, 2.2);
  path('M106 -26 L109 -21 L111 -25 M117 -25 L119 -20 L121 -26', cream, ink, 1);
  oval(102, -33, 6.6, 6, cream, ink);
  oval(104, -33, 3, 4, ink); oval(104.5, -35, 1, 1, cream);
  oval(120, -32, 1.9, 1.4, ink);
  path('M92 -42 Q99 -43 109 -36 L102 -37 L97 -36Z', team.hull);
  path('M116 -28 Q128 -36 133 -29 Q139 -22 130 -23 M108 -28 Q96 -17 87 -23 Q81 -27 86 -30', null, ink, 3.2);
  path('M116 -28 Q128 -36 133 -29 Q139 -22 130 -23 M108 -28 Q96 -17 87 -23 Q81 -27 86 -30', null, '#ffdb71', 1.6);
  oval(90, -8, 4.3, 4.3, '#fffabe', ink);
  line(91, -39, 86, -45, '#fff9aa', 1.8);
}

function paddler(p, team, x, phase, i, front) {
  const { c, oval, path, line } = p;
  c.save(); c.translate(x, -7);
  const pull = clamp(phase / .48), returnArc = clamp((phase - .48) / .52);
  const swing = Math.cos(pull * Math.PI) + 1 - Math.cos(returnArc * Math.PI);
  const reach = 6 * swing;
  const lift = 16 * Math.sin(returnArc * Math.PI);
  const headX = reach, headY = -24 + swing * swing * 2 - lift * .14;
  const skin = ['#ffd8a5', '#c88860', '#f4b486'][i % 3];
  if (!front) {
    c.save(); c.rotate(reach * .043);
    path('M-9 2 Q-12 -15 -6 -18 L6 -18 Q11 -13 10 2Z', team.shirt, ink, 1.8);
    path('M-8 -16 L-3 -17 L2 -11 L7 -17 L9 -14 L6 1 H-5Z', team.hull, ink, 1);
    line(-6, -6, 7, -6, gold, 2.5);
    c.restore();
    c.translate(headX, headY);
    oval(0, 0, 9.5, 9, skin, ink, 1.8);
    path('M-9 2 Q-15 -10 -4 -12 Q7 -16 10 -5 L0 -5 L-5 0 L-6 3Z', i % 2 ? '#423744' : '#513634');
    path('M-6 -7 L-18 -10 L-12 -4 L-17 0 L-5 -2Z', team.hull, ink, 1);
    path('M-10 -8 Q0 -10 9 -8 L10 -4 Q0 -6 -10 -4Z', i % 2 ? gold : cream, ink, 1.2);
    oval(-7, 2, 2.5, 2.7, skin, ink, .8);
    path('M0 0 Q2 -3 4 0 M4 4 Q6 6 7 3', null, ink, 1.4);
    oval(-1, 3, 2.1, 1.1, '#eb8b76');
  } else {
    // The blade stays planted while the crew pulls past it, then clears the
    // surface on the recovery. Both hands stay on the shaft throughout.
    const tx = 8 + reach * .55, ty = -16 - lift * .46;
    const bx = 4 + 16 * swing, by = 21 - lift;
    const mx = tx * .53 + bx * .47, my = ty * .53 + by * .47;
    for (const [x1, y1, x2, y2] of [[reach + 4, -12, tx, ty], [reach - 4, -11, mx, my]]) {
      line(x1, y1, x2, y2, ink, 6.7); line(x1, y1, x2, y2, skin, 4.1);
    }
    line(tx, ty, bx, by, ink, 4); line(tx, ty, bx, by, '#f5bb6d', 1.8);
    oval(tx, ty, 3.2, 2.7, skin, ink, 1.1); oval(mx, my, 3.2, 2.6, skin, ink, 1.1);
    c.save(); c.translate(bx, by); c.rotate(Math.atan2(tx - bx, by - ty));
    path('M-2 -12 L-4 -8 L-4 0 Q0 3 4 0 L4 -8 L2 -12Z', '#ca7544', ink, 1.5);
    line(-1, -9, -1, -2, '#ffd589', 1.5); c.restore();
    if (phase < .51) {
      oval(bx, by - 1, 8, 2, '#e2fffaad');
      oval(bx - 8, by - 3 - 5 * pull, 2, 1.7, '#eaffe7');
    }
  }
  c.restore();
}

function drawBoat(p, team, x, y, scale, phase, speed, clock, calm) {
  const { c, oval, line, path } = p;
  c.save(); c.translate(x, y); c.scale(scale, scale);
  oval(-3, 6, 109, 8, '#16567580');
  for (let i = 0; i < 9; i++) {
    const pct = wrap(clock * 1.22 + i * .13, 1);
    const left = -89 - 18 * pct * speed;
    const top = 2 + pct * (i % 2 ? 13 : -13);
    line(left, top, left - 8 - pct * 8, top + 1, '#e3fcffaf', 1 + (1 - pct) * 2);
  }
  if (!calm) {
    c.translate(0, 1.2 * Math.sin(clock * 3.1) + 1.3 * Math.sin(TAU * phase));
    c.rotate(.012 * Math.sin(TAU * phase + 1.5) - speed * .002);
  }
  path('M-93 -3 Q-118 -12 -115 -37 L-109 -32 L-104 -40 Q-97 -36 -97 -26 L-92 -29 Q-99 -14 -78 -10Z', team.hull, ink, 2.2);
  path('M-109 -28 Q-100 -27 -102 -20 Q-107 -21 -109 -28 M-103 -12 L-98 -15', gold);
  path('M-103 -12 Q0 -15 93 -12 L70 3 H-79Z', team.trim);
  for (let i = 0; i < 6; i++) paddler(p, team, -72 + i * 26, phase, i, false);
  path('M-106 -14 Q0 -6 101 -16 Q96 0 71 7 Q0 12 -76 8 Q-96 5 -106 -14Z', team.hull, ink, 2.4);
  path('M-96 -5 Q0 4 93 -6 Q85 8 55 8 H-70 Q-89 6 -96 -5Z', team.trim, null);
  path('M-103 -12 Q3 -5 98 -14', null, '#ffdf7c', 3.4);
  for (let k = -80; k <= 76; k += 12) {
    const h = -5 - .00043 * k * k;
    c.translate(k, h); path('M-6 0 Q0 10 6 0', null, '#f9c269', 1.55); c.translate(-k, -h);
  }
  dragon(p, team);
  for (let i = 0; i < 6; i++) paddler(p, team, -72 + i * 26, phase, i, true);
  path('M108 -5 Q113 3 90 9 L70 11 Q91 7 91 1 L99 2Z', '#e3ffffcd', null);
  oval(113, -4, 2.2, 1.8, '#eefff9');
  c.restore();
}

export function createGame({ ctx, controls, finish, announce, signal, seed, reducedMotion, models }) {
  const random = randomStream(seed);
  const notes = chart(random);
  const rivals = [3.12, 3.72].map((pace, i) => ({
    pace: pace + (random() - .5) * .11, period: .81 - i * .09, move: random() * TAU,
    speed: 0, metres: 0, pull: 0,
  }));
  const p = painter(ctx);
  const { c, oval, box, text, line, path, shade } = p;
  const background = shoreArt(ctx.canvas, random);
  const waves = Array.from({ length: 89 }, () => ({
    x: 680 * random(), y: 132 + 185 * random(), w: 5 + 22 * random(), phase: random() * TAU,
  }));
  let time = -3, metres = 0, speed = 0, stamina = 80, quality = 0, starHits = 0;
  let index = 0, chain = 0, longest = 0, ended = false;
  let strokeTime = -8, strokePeriod = .8, feedback = '', flashUntil = -3, colour = mint;
  let nextCall = 50, lastTap = -3;
  const keys = new Set();
  const rank = () => rivals.filter(r => r.metres > metres).length;
  const cue = (msg, fill) => { feedback = msg; flashUntil = time + .52; colour = fill; };

  function stroke(power) {
    if (ended || time < 0 || time - lastTap < .24) return;
    lastTap = time;
    const beat = notes[index];
    if (!beat || beat.used) return;
    const gap = Math.abs(time - beat.t);
    if (gap > .21) {
      chain = 0; speed *= .89;
      cue('Early', '#fbe1da');
      return;
    }
    beat.used = true;
    strokeTime = time;
    strokePeriod = beat.period;
    const accuracy = gap <= .078 ? 1 : gap <= .146 ? .84 : .61;
    const surge = power && stamina >= 20;
    stamina = clamp(stamina + (surge ? -20 : 6), 0, 100);
    const star = surge && beat.gold;
    if (star) starHits++;
    // Impulses scale with phrase length. Faster phrases demand quicker hands
    // but do not award more metres for the same timing accuracy.
    speed += drag * 3.53 * beat.period * accuracy * (star ? 1.67 : surge ? 1.24 : 1);
    quality += accuracy;
    longest = Math.max(longest, ++chain);
    const label = star ? 'Surge!' : surge ? 'Power' : power ? 'Refill' :
      accuracy === 1 ? 'Perfect' : accuracy > .8 ? 'Good' : time < beat.t ? 'Early' : 'Late';
    cue(label + (chain >= 2 ? ' ×' + chain : ''), star ? gold : accuracy < .8 ? '#fbe1da' : mint);
  }

  for (const [label, power] of [['Paddle · Space', false], ['Power · X', true]]) {
    const button = controls.ownerDocument.createElement('button');
    button.type = 'button'; button.textContent = label;
    if (!power) button.classList.add('primary');
    button.style.touchAction = 'manipulation';
    button.addEventListener('pointerdown', e => {
      if (e.button === 0 && e.isPrimary !== false) stroke(power);
    }, { signal });
    // A switch device or keyboard activation has no preceding pointer press.
    button.addEventListener('click', e => { if (!e.detail) stroke(power); }, { signal });
    controls.appendChild(button);
  }

  function result() {
    ended = true;
    const passed = notes.filter(b => b.used || b.t <= time);
    const stars = passed.filter(b => b.gold);
    const coverage = quality / Math.max(1, passed.length);
    const success = metres >= length;
    const podium = success ? [12, 6, 0][rank()] : 0;
    const points = 45 * clamp(metres / length) + 33 * coverage + podium + 10 * starHits / Math.max(1, stars.length);
    const place = success ? ranks[rank()] + ' in ' + time.toFixed(1) + ' s' : Math.floor(metres) + ' m at the horn';
    finish(clamp(Math.round(points), 0, 100), place + ' at Bedok Reservoir with a best run of ' +
      longest + (longest === 1 ? ' stroke' : ' strokes') + ' and ' + starHits + (starHits === 1 ? ' surge.' : ' surges.'));
  }

  function update(dt) {
    if (ended) return;
    const before = time;
    time = Math.min(limit, time + dt);
    if (time < 0) return;
    if (before < 0) announce('Go! Paddle as each dot enters the ring.');
    dt = time - Math.max(0, before);
    while (index < notes.length && time > notes[index].t + .21) {
      const b = notes[index++];
      if (!b.used) { chain = 0; cue('Miss', '#fbe1da'); }
    }
    // Integrate exponential drag analytically so a slow frame never steals
    // distance. Each rival has their own independent stroke and sprint.
    const decay = Math.exp(-drag * dt), travel = (1 - decay) / drag;
    metres += speed * travel;
    speed *= decay;
    for (const r of rivals) {
      if (time >= r.pull) {
        const push = 1 + .053 * Math.sin(time * .45 + r.move) + (r.metres > 160 ? .043 : 0);
        r.speed += drag * r.pace * r.period * push;
        r.pull += r.period;
      }
      r.metres += r.speed * travel;
      r.speed *= decay;
    }
    if (metres >= length || time >= limit) { result(); return; }
    if (metres >= nextCall) {
      announce((length - nextCall) + ' m left · ' + ranks[rank()] + ' · ' + Math.round(stamina) + '% energy');
      nextCall += 50;
    }
  }

  function reservoir() {
    const offset = reducedMotion ? 0 : metres * 1.44, clock = reducedMotion ? 0 : time;
    c.drawImage(background, offset * 2, 0, 1280, 260, 0, 0, 640, 130);
    box(0, 130, 640, 195, 0, shade(130, 320, '#8fdad0', '#2086a2'));
    for (const wave of waves) {
      const x = wrap(wave.x - metres * (.05 * wave.y) - clock * 7, 680) - 30;
      const w = wave.w * (1 + .28 * Math.sin(clock * 2.2 + wave.phase));
      line(x, wave.y, x + w, wave.y, wave.phase < 3 ? '#ddfff785' : '#09678055', 1.8);
    }
    for (const y of [182, 236, 312]) {
      line(0, y, 640, y, '#226f8190', 1.2);
      for (let i = 0; i < 8; i++) {
        const x = wrap(i * 91 - metres * 14 + 389, 728) - 44;
        oval(x, y, 5, 3.2, i % 2 ? '#ffc450' : cream, '#19546a', 1.1);
      }
    }
    // The bow reaches the checked finish line at 200 m.
    const finishX = 414 + (length - metres) * 14;
    if (finishX < 651) {
      for (let i = 0; i < 24; i++) {
        box(finishX - 8, 128 + i * 8, 8, 8, 0, i % 2 ? cream : ink);
        box(finishX, 128 + i * 8, 8, 8, 0, i % 2 ? ink : cream);
      }
    }
    const boats=[];
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i], scale = i === 0 ? .61 : .74;
      const x = 414 - scale * 126 + 121 * Math.tanh((r.metres - metres) * .105);
      const phase = time < 0 ? 0 : wrap((time - r.pull) / r.period, 1);
      boats.push({team:crews[i+1],x,y:166+i*54,scale,phase,speed:r.speed});
    }
    const phase = clamp((time - strokeTime) / strokePeriod);
    boats.push({team:crews[0],x:280,y:291,scale:1.06,phase,speed});
    if (!models?.('boat',{boats,clock,calm:reducedMotion}))for(const b of boats)
      drawBoat(p,b.team,b.x,b.y,b.scale,b.phase,b.speed,clock,reducedMotion);
    if (time < flashUntil) {
      const y = reducedMotion ? 252 : 252 + 7 * (flashUntil - time);
      box(422, y, 190, 38, 19, colour, ink, 2);
      text(feedback, 517, y + 20, 22);
    }
  }

  function scoreboard() {
    box(9, 10, 622, 42, 20, '#14202b3d');
    box(9, 7, 622, 42, 20, petrol, cream, 2);
    box(15, 12, 65, 32, 16, gold, ink, 1.6);
    text(time > 0 ? ranks[rank()] : '200 m', 47, 29, time > 0 ? 23 : 16);
    text(Math.min(200, Math.floor(metres)) + ' / 200 m', 147, 29, 20, cream);
    box(209, 20, 301, 16, 8, '#10292c', ink);
    const xAt = m => 218 + clamp(m / length) * 283;
    line(218, 28, xAt(metres), 28, mint, 10);
    for (const r of rivals) {
      const x = xAt(r.metres);
      const y = r === rivals[0] ? 19 : 37;
      oval(x, y, 4.5, 4.5, r === rivals[0] ? '#dabbff' : '#87dfea', ink);
    }
    oval(xAt(metres), 28, 7, 7, gold, ink, 2);
    text(Math.ceil(limit - Math.max(0, time)) + ' s', 570, 29, 24, time >= 60 ? gold : cream);
  }

  function rhythmStrip() {
    const centre = 112, rate = 176;
    box(0, 319, 640, 91, 0, petrol);
    line(0, 319, 640, 319, cream, 3);
    const beat = notes[index];
    const inWindow = beat && !beat.used && Math.abs(beat.t - time) <= .21;
    const accent = beat?.gold && stamina >= 20;
    const active = accent ? gold : mint;
    box(13, 332, 400, 64, 32, '#10292c', ink, 2);
    line(28, 364, 392, 364, '#367274', 3);
    box(centre - 37, 335, 74, 58, 22, inWindow ? active : '#336561');
    oval(centre, 364, 24, 24, inWindow ? petrol : '#193838', inWindow ? ink : cream, 3);
    c.save();
    c.beginPath(); c.rect(17, 334, 394, 60); c.clip();
    for (let i = index; i < notes.length; i++) {
      const b = notes[i], x = centre + (b.t - time) * rate;
      if (x > 434) break;
      if (b.used) continue;
      if (b.gold) {
        c.save(); c.translate(x, 364);
        path('M0 -20 L6 -7 L21 -6 L10 4 L13 19 L0 12 L-13 19 L-10 4 L-21 -6 L-6 -7Z', gold, cream, 2.2);
        c.restore();
      } else {
        oval(x, 364, 14, 14, mint, cream, 2);
        oval(x - 3, 360, 5, 4, '#e3ffe9');
      }
    }
    c.restore();
    if (time - strokeTime < .18) {
      path('M102 364 L109 371 L123 357', null, mint, 5);
    }
    // Energy is shown in the same five 20-point portions a power pull costs.
    const canPush = stamina >= 20;
    box(428, 331, 198, 66, 19, accent && inWindow ? gold : '#fbf0de', ink, 2.3);
    text(canPush ? 'Power · X' : 'Paddle to refill', 527, 351, canPush ? 22 : 19);
    for (let i = 0; i < 5; i++) {
      const amount = clamp(stamina / 20 - i);
      const x = 446 + i * 33;
      box(x, 370, 30, 14, 5, '#25434b', ink);
      if (amount > 0) box(x + 2, 372, 26 * amount, 10, 3, amount === 1 ? gold : mint);
    }
    if (time < 0) {
      box(23, 340, 375, 47, 22, mint, ink);
      text('Paddle when the dot meets the ring', 210, 365, 19);
    }
  }

  function draw() {
    c.save();
    c.lineJoin = c.lineCap = 'round';
    reservoir();
    scoreboard();
    rhythmStrip();
    if (time < 0) {
      box(130, 91, 380, 120, 24, '#14202b42');
      box(130, 86, 380, 120, 24, '#fbf0de', ink, 3);
      oval(189, 146, 41, 41, petrol, ink, 2);
      text(Math.ceil(-time), 189, 149, 49, cream);
      text('Bedok Reservoir', 363, 126, 28);
      text('You’re the red crew', 363, 164, 22, '#9a3f33');
    }
    c.restore();
  }

  return {
    update, draw,
    pointer(type, x) { if (type === 'down') stroke(x >= 424); },
    key(code, down) {
      if (!down) { keys.delete(code); return; }
      if (keys.has(code) || (code !== 'Space' && code !== 'KeyX')) return;
      keys.add(code); stroke(code === 'KeyX');
    },
  };
}
