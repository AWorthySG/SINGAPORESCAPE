// Pioneer • evening doubles court. All animation, including the train,
// shuttle and swing recovery, follows the host's pausable clock.
export const instructions = 'Tap your lane or use A S D or ← ↓ →. When the ring turns gold, hit left or right with the buttons or J / L. Aim for the star.';

const INK = '#14202b', MILK = '#fffaf0', GOLD = '#f5c451', MINT = '#8fdcac', TEAL = '#1f4a4f';
const COUNT = 20, TAU = 2 * Math.PI;
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (x, low = 0, high = 1) => Math.max(low, Math.min(high, x));
const advance = (x, target, amount) => x + clamp(target - x, -amount, amount);
const scale = z => .69 + .31 * z;
const X = (lane, z) => 320 + lane * (126 + 58 * z);
const Y = z => 148 + z * (147 + 43 * z);
const where = lane => ['left', 'middle', 'right'][lane + 1];

function painter(c) {
  const path = (fill, edge, w) => {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (edge) { c.lineWidth = w; c.strokeStyle = edge; c.stroke(); }
  };
  const oval = (x, y, a, b, fill, edge, w = 2) => {
    c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); path(fill, edge, w);
  };
  const box = (x, y, w, h, r, fill, edge, weight = 2) => {
    c.beginPath(); c.roundRect(x, y, w, h, r); path(fill, edge, weight);
  };
  const line = (color, width, ...pts) => {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    path(null, color, width);
  };
  const poly = (fill, edge, ...pts) => {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); path(fill, edge, 2);
  };
  const grad = (y, end, ...cols) => {
    const g = c.createLinearGradient(0, y, 0, end);
    cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
    return g;
  };
  const glow = (x, y, r, col) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, '#fff3b000');
    oval(x, y, r, r, g);
  };
  const label = (text, x, y, size, color = INK, max = 610) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '950 ' + size + 'px Nunito, sans-serif';
    c.fillStyle = color; c.fillText(text, x, y + 1, max);
  };
  const star = (x, y, r, color, edge) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, d = i % 2 ? r * .5 : r;
      pts.push(x + Math.sin(a) * d, y - Math.cos(a) * d);
    }
    poly(color, edge, ...pts);
  };
  c.lineJoin = 'round'; c.lineCap = 'round';
  return { c, box, oval, line, poly, grad, glow, label, star };
}

// Cache the dense static layers in a single local backing surface.
function estate(p) {
  const { box, oval, line, poly, grad, glow, label } = p;
  box(0, 0, 640, 155, 0, grad(0, 130, '#938aca', '#f7b1a3', '#ffe5a8'));
  glow(410, 79, 120, '#fff6a8');
  oval(410, 79, 25, 25, '#fffad6');
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 76, y = 49 + (i * 37) % 33;
    oval(x, y, 42, 4, '#ffe0c477'); oval(x + 8, y - 3, 20, 5, '#ffe5be66');
  }
  for (let i = 0; i < 22; i++) {
    const x = i * 31, y = 70 + (i * 7) % 28;
    box(x, y, 29, 50, 1, '#bd889197');
    line('#ba8291', 2, x + 14, y - 6, x + 14, y);
  }
  function block(x, y, wall, stripe) {
    box(x + 8, y - 7, 28, 9, 1, '#927a92', '#705974', 1);
    box(x, y, 83, 132, 2, wall, '#614f70', 1.5);
    box(x + 60, y + 1, 22, 130, 0, stripe);
    for (let j = y + 5; j < 126; j += 13) {
      for (let i = 0; i < 5; i++) {
        const lit = (i * 13 + j) % 5 < 2;
        box(x + 5 + i * 11, j, 8, 8, 1, lit ? '#ffdd8b' : '#5b6582');
        line(lit ? '#ef9267' : '#8896ab', 1, x + 9 + i * 11, j, x + 9 + i * 11, j + 8);
      }
      box(x, j + 8, 61, 2, 0, '#ffdebc');
      box(x + 66, j + 1, 10, 5, 1, '#675471');
    }
    box(x - 2, y, 87, 3, 1, '#ffdfb4', '#706080', 1);
  }
  block(111, 53, '#e6b1a5', '#be8999'); block(458, 49, '#dfa59d', '#ae7c95');
  block(-13, 12, '#ffc497', '#d07a79'); block(563, 25, '#f7bb9d', '#ba7a8c');
  // Elevated East–West line and the footpath beneath it.
  for (let x = 39; x < 640; x += 142) {
    box(x, 96, 17, 49, 1, '#a88b92', '#665c77');
    poly('#edb79a', '#817084', x - 11, 99, x + 28, 99, x + 14, 114, x + 3, 114);
  }
  box(-3, 91, 648, 11, 1, '#ba9296', '#675877');
  line('#ffdbad', 3, 0, 93, 640, 93);
  box(0, 127, 640, 283, 0, grad(127, 401, '#9e8398', '#d19c83', '#986f82'));
  for (let i = 0; i < 41; i++) {
    const x = i * 16, y = 122 - (i * 13) % 7;
    oval(x, y, 14, 13, '#316265', '#384c61', 1);
    oval(x - 3, y - 6, 12, 7, '#63916e');
    oval(x - 5, y - 9, 8, 3, '#adc282');
  }
  for (const x of [38, 602]) {
    line('#414b69', 7, x, 127, x, 59); line('#e3bf99', 2, x - 1, 125, x - 1, 58);
    box(x - 17, 48, 34, 19, 4, '#474961', INK);
    for (let i = -1; i <= 1; i++) oval(x + i * 10, 57, 4, 6, '#fff6c6');
    glow(x, 57, 45, '#fff2a4ac');
    poly('#ffedaa29', null, x - 12, 62, x + 12, 62, x + 147, 275, x - 141, 275);
    for (const dx of [-18, 18]) line(INK, 3, x + dx, 129, x + dx, 145);
    box(x - 25, 121, 50, 9, 2, '#ffae68', '#614454');
    box(x - 28, 133, 56, 6, 2, '#f5af67', '#614454');
  }
  box(240, 106, 160, 28, 7, '#f9e7ce', '#403d52');
  box(244, 109, 54, 22, 5, '#228061');
  label('EW28', 271, 120, 16, MILK); label('PIONEER', 349, 120, 18);
  // Service boxes and doubles tramlines converge towards the viaduct.
  const stripe = (a, b, col) => poly(col, null, X(-1.56, a), Y(a), X(1.56, a), Y(a), X(1.56, b), Y(b), X(-1.56, b), Y(b));
  stripe(-.04, 1.35, grad(138, 409, '#449e97', '#216b77', '#185567'));
  stripe(.03, .99, grad(145, 338, '#4db3a0', '#298a89'));
  stripe(.35, .67, '#288b87');
  for (const x of [-1.52, -1.32, 0, 1.32, 1.52]) {
    line('#d3efd6', 2, X(x, 0), Y(0), X(x, x ? 1.12 : .35), Y(x ? 1.12 : .35));
    if (!x) line('#d3efd6', 2, 320, Y(.67), 320, Y(1.12));
  }
  for (const z of [0, .07, .35, .67, 1.02, 1.12]) line('#d3efd6', 2, X(-1.52, z), Y(z), X(1.52, z), Y(z));
  for (let i = 0; i < 110; i++) {
    const z = ((i * 94) % 137) / 137, x = X(((i * 67) % 95) / 32 - 1.5, z);
    line('#dcffff20', 1, x, Y(z), x + 4, Y(z));
  }
  for (const x of [64, 576]) glow(x, 224, 164, '#ffe6a546');
}

function train({ box, line }, x) {
  for (let j = 0; j < 3; j++) {
    const a = x + j * 79;
    box(a, 73, 77, 17, 5, '#fbebcf', '#51475d', 1.5);
    line('#169772', 3, a + 2, 87, a + 74, 87);
    for (let k = 0; k < 6; k++) box(a + 4 + k * 12, 76, 9, 8, 2, k % 3 === 0 ? '#615574' : '#ffbb74');
  }
}

function net({ box, line, oval }) {
  const top = x => 178 + 7 * (1 - ((x - 320) / 243) ** 2);
  for (let x = 78; x < 565; x += 8) line('#1239527a', 1, x, top(x), x, 226);
  for (let j = 0; j < 6; j++) {
    const pts = [];
    for (let x = 77; x <= 563; x += 18) pts.push(x, mix(top(x), 226, j / 5));
    if (!j) line('#153345', 7, ...pts);
    line(j ? '#12395294' : MILK, j ? 1 : 4, ...pts);
  }
  for (const x of [77, 563]) {
    oval(x, 233, 17, 5, '#12364780');
    box(x - 5, 171, 10, 61, 4, GOLD, INK);
    box(x - 8, 219, 16, 14, 3, '#57859e', INK);
    box(x - 6, 169, 12, 8, 3, MILK, INK);
  }
}

function athlete(p, home, lane, running, time, swing, reduced) {
  const { c, grad, box, oval, line, poly, label } = p;
  const z = home ? 1 : 0, dir = home ? 1 : -1, k = scale(z);
  const x = X(lane, z) - dir * 33 * k, y = Y(z);
  const cloth = home ? '#60e6ba' : '#ff9473', hem = home ? '#187d76' : '#b24858';
  const skin = home ? '#ffca96' : '#c88061', hair = home ? '#3b2a44' : '#342739';
  const stride = !reduced && running ? Math.sin(19 * time) : 0;
  const reach = clamp(1 - swing.age / .32);
  const bounce = !reduced ? Math.abs(stride) * 4 + Math.sin(time * 5) * 1.3 + reach * 6 : 0;
  c.save();
  c.translate(x, y); c.scale(dir * k, k);
  oval(0, 1, 32, 7, '#12395164');
  for (const side of [-1, 1]) {
    const foot = side * (16 + 9 * stride), h = -3 - Math.max(0, side * stride * 8);
    line(INK, 12, 9 * side, -20 - bounce, foot, h); line(skin, 8, 9 * side, -19 - bounce, foot, h);
    box(foot - 10, h - 5, 20, 10, 5, MILK, INK); line(hem, 2, foot - 6, h + 1, foot, h + 1);
  }
  c.translate(0, -bounce); c.rotate(dir * running * .11 + reach * .06);
  line(INK, 11, -12, -38, -27, -27 - reach * 14);
  line(skin, 7, -12, -38, -27, -27 - reach * 14);
  box(-17, -29, 34, 16, 5, '#384363', INK);
  poly(grad(-43, -18, cloth, hem), INK, -12, -48, 13, -48, 21, -32, 14, -30, 16, -20, -17, -20, -15, -32, -21, -33);
  line(MILK, 2, -12, -26, -2, -22, 12, -26);
  if (!home) { c.save(); c.scale(-1, 1); label('8', 0, -34, 13, MILK); c.restore(); }
  if (home) label('7', 0, -34, 13, MILK);
  c.save(); c.translate(0, -66); c.rotate(-.08 - .05 * reach);
  if (home) {
    oval(-24, -16, 14, 14, hair, INK);
    poly(hem, INK, -19, -13, -39, -9, -29, -3, -42, 7, -23, 6);
  }
  oval(-22, 4, 7, 8, skin, INK);
  oval(0, -3, 28, 28, hair, INK);
  oval(2, 2, 25, 23, grad(-18, 25, MILK, skin, skin), INK);
  oval(5, 7, 20, 14, '#fff3cc29');
  poly(hair, hair, -24, -5, -16, -20, 6, -25, 24, -11, 14, -6, 9, -12, -3, -5, -4, -9, -20, 3);
  if (!home) poly(hair, INK, -20, -22, -23, -33, -8, -29, -5, -40, 4, -30, 16, -34, 20, -22);
  box(-27, -19, 54, 10, 5, cloth, INK);
  line(MILK, 2, -20, -16, 9, -16);
  for (const e of [-6, 14]) {
    line(INK, 3, e - 4, 4, e - 2, 1, e + 2, 1, e + 4, 4);
    oval(e + (e < 0 ? -4 : 3), 10, 5, 3, '#ee796d9e');
  }
  line(INK, 2, 0, 11, 3, 14, 6, 14, 9, 11);
  c.restore();
  // Feather contact anchors the racquet head. The wrist follows the grip.
  const hand = 26 + reach * 4, base = -32 + reach * 2;
  const angle = mix(.36, swing.angle, reach) + Math.sin((1 - reach) * Math.PI) * 1.4;
  const length = mix(42, swing.length, reach);
  line(INK, 12, 14, -38, hand, base); line(skin, 8, 14, -38, hand, base);
  c.translate(hand, base); c.rotate(angle);
  line(INK, 5, 0, 5, 0, -length); line('#c2e2ef', 2, 0, 0, 0, -length);
  oval(0, -length, 12, 16, '#fff6dc66', INK, 5); oval(0, -length, 12, 16, null, cloth, 2.5);
  for (const a of [-6, 0, 6]) {
    line('#fffbee', 1.25, a, -length - 11, a, -length + 11);
    line('#fffbee', 1.25, -9, a - length, 9, a - length);
  }
  oval(0, 0, 6, 6, skin, INK); c.restore();
}

function feather({ c, box, oval, line, poly }, at, a) {
  c.save(); c.translate(at.x, at.y); c.rotate(a); c.scale(at.size, at.size);
  poly(MILK, INK, -2, 5, -20, 10, -20, -10, -2, -5);
  for (const y of [-8, 0, 8]) {
    line('#658698', 1.5, -3, 0, -19, y);
    oval(-20, y * .88, 3, 3, MILK, INK, 1);
  }
  box(-6, -6, 13, 12, 5, GOLD, INK); line('#327475', 3, -4, -4, -4, 4);
  c.restore();
}

export function createGame({ ctx, controls, finish, announce, signal, seed, reducedMotion, models }) {
  const surface = document.createElement('canvas');
  surface.width = 1280; surface.height = 820;
  const bg = surface.getContext('2d');
  bg.scale(2, 2); estate(painter(bg));
  // Precompute the service sequence, independent of misses and animation.
  let state = seed >>> 0;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  let prev = 0;
  const shots = Array.from({ length: COUNT }, (_, i) => {
    const direction = i ? (prev + (random() < .5 ? 2 : 3)) % 3 - 1 : 0;
    prev = direction;
    return { lane: direction, span: 1.87 - i * .025 + random() * .09, arc: 83 + random() * 14 };
  });
  let phase = 'ready', age = 0, time = 0, score = 0, turn = 0, hits = 0, winners = 0;
  let chain = 0, best = 0, target = 0, me = 0, cpu = random() > .5 ? 1 : -1, cpuFrom = cpu;
  let step = 0, run = 0, side = 0, launch, winner = false, feedback = '', note = '', noteTime = 0;
  const pausedSwing = () => ({ age: 1, angle: .36, length: 42 });
  const homeSwing = pausedSwing(), awaySwing = pausedSwing();
  const shot = () => shots[turn];
  const remaining = () => shot().span - age;
  const inReach = () => Math.abs(me - shot().lane) <= .26;
  const canHit = () => phase === 'in' && remaining() <= .29 && remaining() >= -.105 && inReach();
  const opponentCorner = () => cpu > 0 ? -1 : 1;
  const project = (lane, z, height) => ({ x: X(lane, z), y: Y(z) - height * scale(z), lane, z, height, size: scale(z) });
  function flight(t) {
    if (phase === 'in') {
      // Decelerate in flight. Perspective and a steepening fall bring the
      // cork towards the player's racquet, then to the floor on a miss.
      const f = t / shot().span, u = f * (1.22 - .22 * f);
      return project(mix(cpuFrom, shot().lane, u), u, Math.max(0, 64 + shot().arc * 4 * f * (1 - f)));
    }
    const f = clamp(t / (winner ? .79 : 1.16)), u = f * (1.32 - .32 * f);
    return project(mix(launch.lane, side, u), launch.z * (1 - u),
      mix(launch.height, winner ? 0 : 64, u) + (winner ? 68 : 95) * 4 * f * (1 - f));
  }
  function swing(body, ball, lane, local) {
    const z = local ? 1 : 0;
    const dx = (ball.x - X(lane, z)) / scale(z) * (local ? 1 : -1) + 4;
    const dy = (Y(z) - ball.y) / scale(z) - 36;
    body.angle = Math.atan2(dx, dy); body.length = clamp(Math.hypot(dx, dy), 17, 82); body.age = 0;
  }
  function serve() {
    phase = 'in'; age = 0; cpuFrom = cpu; noteTime = 0;
    swing(awaySwing, flight(0), cpu, false);
    announce('Move ' + where(shot().lane) + ' · Open corner on the ' + where(opponentCorner()));
  }
  function strike(aim) {
    if (phase !== 'in' || homeSwing.age < .22) return;
    const b = flight(age);
    if (!canHit()) {
      note = !inReach() ? 'Move ' + where(shot().lane) : remaining() > 0 ? 'Wait for gold' : 'Too late';
      noteTime = .33;
      if (remaining() > .51) swing(homeSwing, project(me, 1, 70), me, true);
      return;
    }
    const sharp = Math.abs(remaining() - .08) <= .105;
    const open = aim === opponentCorner();
    const points = 3 + Number(open) + Number(sharp);
    winner = open && sharp;
    swing(homeSwing, b, me, true);
    score += points; hits++; if (winner) winners++;
    best = Math.max(best, ++chain);
    feedback = (winner ? 'Winner!' : sharp ? 'Great timing' : open ? 'Open corner' : 'Returned') + '  +' + points;
    announce(feedback + ' · ' + chain + ' in a row');
    phase = 'out'; age = 0; side = aim; launch = b;
  }

  const buttons = [-1, 1].map(dir => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = dir < 0 ? 'Hit left · J' : 'Hit right · L';
    b.addEventListener('pointerdown', e => { if (e.button === 0) strike(dir); }, { signal });
    b.addEventListener('click', e => { if (e.detail === 0) strike(dir); }, { signal });
    controls.append(b);
    return b;
  });
  let lit = false;
  function update(dt) {
    if (phase === 'done') return;
    age += dt; time += dt; noteTime -= dt; homeSwing.age += dt; awaySwing.age += dt;
    const before = me, old = cpu;
    me = advance(me, target, dt * 3.35);
    if (phase === 'ready' && age >= 2.4) serve();
    else if (phase === 'in' && flight(age).height <= 0) {
      feedback = (inReach() ? 'Too late' : 'Out of reach');
      announce(feedback + ' · Watch the gold ring');
      phase = 'miss'; age = chain = 0;
    } else if (phase === 'miss' && age >= 1.04) {
      if (turn === COUNT - 1) phase = 'done';
      else { turn++; serve(); }
    } else if (phase === 'out') {
      if (age > .13) cpu = advance(cpu, side, dt * (winner ? 2.12 : 2.45));
      if (age >= (winner ? 1.39 : 1.16)) {
        if (turn === COUNT - 1) phase = 'done';
        else { turn++; serve(); }
      }
    }
    step = Math.sign(me - before); run = Math.sign(cpu - old);
    if (lit !== canHit()) {
      lit = !lit;
      for (const b of buttons) b.classList.toggle('primary', lit);
      if (lit) announce('Hit now!');
    }
    if (phase === 'done') finish(score, hits + ' of 20 returned, ' + winners + ' winners and a best streak of ' + best + '.');
  }

  function draw() {
    ctx.save();
    const p = painter(ctx), { box, oval, glow, line, label, star, poly } = p;
    ctx.drawImage(surface, 0, 0, 640, 410);
    train(p, reducedMotion ? 92 : (time * 43 + 350) % 930 - 250);
    const incoming = phase === 'in', preparing = phase === 'ready';
    const aim = opponentCorner(), pulse = reducedMotion ? 0 : Math.sin(time * 8);
    const lane = shot().lane, x = X(lane, 1);
    if (incoming || preparing) {
      const corner = X(aim, .06);
      oval(corner, 156, 42, 11, '#ffe58485', MILK);
      star(corner, 141 + pulse * 3, 18, '#ffda51', INK);
      poly('#fff6aa34', null, X(lane - .48, .58), Y(.58), X(lane + .48, .58), Y(.58),
        X(lane + .48, 1.12), Y(1.12), X(lane - .48, 1.12), Y(1.12));
      oval(x, Y(1), 55, 14, '#ffe88a50', '#ffdf66', 3);
    }
    let rendered=false;
    if(models) {
      const player=(z,dir,pos,running,swing)=>({
        x:X(pos,z)-dir*33*scale(z),y:Y(z),k:scale(z),running,swing,
      });
      let shuttle;
      if(incoming||phase==='out') {
        const b=flight(age),prior=flight(Math.max(age-.02,0));
        shuttle={...b,ground:Y(b.z),angle:Math.atan2(b.y-prior.y,b.x-prior.x)};
      } else if(phase==='miss')shuttle={...project(lane,1.08,6),ground:Y(1.08),angle:.23};
      rendered=models('badminton',{cpu:player(0,-1,cpu,run,awaySwing),me:player(1,1,me,step,homeSwing),
        shuttle,time:reducedMotion?0:time,calm:reducedMotion});
    }
    if(!rendered){
      athlete(p, false, cpu, run, time, awaySwing, reducedMotion);
      net(p);
    }
    for (let i = -1; i <= 1; i++) {
      const xx = X(i, 1), chosen = target === i;
      const goal = (incoming || preparing) && lane === i;
      box(xx - 81, 364, 162, 39, 16, chosen ? MINT : MILK, goal ? GOLD : INK, goal ? 4 : 2);
      label(['A   Left', 'S   Centre', 'D   Right'][i + 1], xx, 383, 21);
      if (goal) poly(GOLD, INK, xx - 12, 348, xx + 12, 348, xx, 362);
      if (chosen) oval(xx - 62, 383, 6, 6, TEAL);
    }
    if (!rendered && (incoming || phase === 'out')) {
      const b = flight(age);
      oval(b.x, Y(b.z), 13 * b.size, 4 * b.size, '#10374880');
    }
    if(!rendered) athlete(p, true, me, step, time, homeSwing, reducedMotion);
    if (incoming) {
      const size = 24 + clamp((remaining() - .29) * 34, 0, 39);
      oval(x, 274, size, size, lit ? '#ffe05d50' : '#22585a22', '#173342ad', 7);
      oval(x, 274, size, size, null, lit ? '#ffdf56' : MILK, 4);
      if (lit) glow(x, 274, 62, '#ffdc666e');
    }
    if (incoming || phase === 'out') {
      const b = flight(age), prior = flight(Math.max(age - .02, 0));
      if (!reducedMotion) {
        for (let i = 1; i <= 6; i++) {
          if (age < i * .027) break;
          const d = flight(age - i * .027);
          oval(d.x, d.y, (7 - i) * .83, (7 - i) * .83, '#fff1afd0');
        }
        if (phase === 'out' && age < .34) {
          for (let i = 0; i < 7; i++) {
            const a = i * TAU / 7;
            star(launch.x + Math.cos(a) * (22 + age * 95), launch.y + Math.sin(a) * (22 + age * 95),
              7 - age * 17, winner ? GOLD : MILK);
          }
        }
      }
      if(!rendered) feather(p, b, Math.atan2(b.y - prior.y, b.x - prior.x));
    }
    if (!rendered && phase === 'miss') feather(p, project(lane, 1.08, 6), .23);

    // Persistent cue high above the net, clear of the touch targets.
    box(10, 8, 159, 39, 16, TEAL, INK);
    label('Shot ' + (turn + 1) + ' / ' + COUNT, 89, 27, 21, MILK);
    box(471, 8, 159, 39, 16, MILK, INK);
    star(497, 27, 14, GOLD, INK); label(score + ' / 100', 564, 27, 21);
    const message = preparing ? 'Ready  ' + Math.ceil(2.4 - age) : !incoming ? feedback :
      lit ? 'Hit now!' : remaining() < -.105 ? 'Too late' : noteTime > 0 ? note :
      inReach() ? 'Wait for gold' : 'Move ' + where(lane);
    box(188, 7, 264, 41, 18, lit ? '#ffdb5d' : phase === 'miss' ? '#fbe1da' : phase === 'out' ? MINT : MILK, INK);
    label(message, 320, 27, 24, INK, 246);
    if (preparing) {
      box(104, 158, 432, 86, 18, TEAL, INK, 3);
      label('Land 20 returns', 320, 182, 25, MILK);
      label('+3 return   +1 timing   +1 open corner', 320, 217, 20, '#fde9b6', 406);
    }
    ctx.restore();
  }
  announce('Start in the centre. Aim for the star when the ring turns gold.');
  const keys = { ArrowLeft: -1, ArrowDown: 0, ArrowRight: 1, KeyA: -1, KeyS: 0, KeyD: 1 };
  const held = new Set();
  return {
    update, draw,
    pointer(type, x, y) {
      if (type !== 'down' || phase === 'done') return;
      if (y < 228) strike(x < 320 ? -1 : 1);
      else target = x < 228 ? -1 : x > 412 ? 1 : 0;
    },
    key(code, down) {
      if (!down) { held.delete(code); return; }
      if (held.has(code) || phase === 'done') return;
      held.add(code);
      if (Object.hasOwn(keys, code)) target = keys[code];
      if (code === 'KeyJ' || code === 'KeyL') strike(code === 'KeyJ' ? -1 : 1);
    },
  };
}
