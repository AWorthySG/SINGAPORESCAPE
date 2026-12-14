// The field book is drawn only when a player takes a turn. All targets
// have corresponding buttons, so the illustrated boards work by key too.
const ink = '#22304a', cream = '#fff2da', gold = '#ffda75', mint = '#a2e4c4';
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const repeat = (n, fn) => times(n, fn).join('');
const path = (d, fill = 'none', stroke = ink, width = 1.6) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const dot = (x, y, r, fill, stroke = ink, width = 1.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const box = (x, y, w, h, fill, r = 8, stroke = ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const word = (x, y, str, size = 13, fill = ink) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${fill}">${str}</text>`;
const place = (x, y, body, scale = 1, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${body}</g>`;
const board = (bg, content, h = 150) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${h}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${box(1, 1, 318, h - 2, bg, 14)}${content}</svg>`;
const target = (i, content) => `<g data-field="${i}" style="cursor:pointer">${content}</g>`;
const sparkle = (x, y) => place(x, y, path('M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7', '#fff6b7', 'none'));

function turn(ctx, view, play) {
  ctx.show(view, play);
  const svg = ctx.root?.querySelector?.('svg [data-field]')?.ownerSVGElement;
  if (!svg) return;
  svg.style.pointerEvents = 'auto';
  svg.addEventListener('click', event => {
    const mark = event.target.closest('[data-field]');
    if (!mark || !svg.contains(mark)) return;
    const i = Number(mark.dataset.field);
    if (view.options[i] && !view.options[i].disabled) play(i);
  }, { signal: ctx.stepSignal });
}

function trainingName(ctx, fallback) {
  const def = ctx.game?.player?.action?.obj?.def;
  return def?.skill === ctx.skill ? def.label || def.name || fallback : fallback;
}

// Read a cross-section from left to right. Adjacent lanes are reachable,
// but crossing the whole seam takes two moves. Calculate the best route
// once at the start, so even an awkward vein has an attainable perfect score.
function mining(ctx) {
  const n = ctx.mode === 'assisted' ? 4 : 6;
  const seam = times(n, () => ctx.shuffle([1, 2, ctx.pick([3, 4, 5])]));
  const name = trainingName(ctx, 'Ubin quarry');
  const best = seam.reduce((prev, column) => column.map((v, i) =>
    v + Math.max(...prev.filter((_, j) => Math.abs(i - j) <= 1))), [0, 0, 0]);
  const goal = Math.max(...best), trail = [];
  const colours = ['', '#b4bed1', '#67dabd', '#ffc574', '#f8a2bf', '#cfa3ff'];
  const lanes = ['Upper', 'Middle', 'Lower'];
  const x = i => 9 + (i + .5) * 302 / n;
  const y = i => 29 + i * 46;
  let points = 0;
  function draw() {
    const step = trail.length;
    if (step === n) {
      ctx.finish(points / goal, `You followed the seam for ${points} of ${goal} possible mineral points.`, name);
      return;
    }
    const open = j => !step || Math.abs(trail.at(-1) - j) <= 1;
    const rock = repeat(n, i => repeat(3, j => {
      const v = seam[i][j], active = i === step && open(j), done = trail[i] === j;
      const crystal = path('M-14 -5L-4 -15L11 -10L15 5L5 15L-10 11Z', colours[v]) +
        path('M-14 -5L-5 -4L-4 -15M-5 -4L-10 11M11 -10L8 -4L15 5M8 -4L5 15', 'none', '#ffffff', 1.3) +
        word(0, 5, v, 14);
      const tile = place(x(i), y(j), box(-22, -20, 44, 40, done ? mint : active ? '#ffdb83' : '#56657d', 9) +
        (done ? path('M-10 0L-3 7L11 -8', 'none', '#22695a', 4) : crystal));
      return active ? target(j, tile) : `<g opacity="${done || i > step ? 1 : .42}">${tile}</g>`;
    }));
    const links = repeat(trail.length, i => i ? path(`M${x(i - 1) + 10} ${y(trail[i - 1])} L${x(i) - 10} ${y(trail[i])}`, 'none', mint, 3) : '');
    turn(ctx, {
      title: `${name} · Read the seam`,
      prompt: 'Pick one crystal in each column, moving straight or one row diagonally. Plan ahead for the highest total.',
      scene: board('#303951', rock + links),
      progress: step / n, status: `Column ${step + 1} of ${n} · ${points} of ${goal} points`,
      columns: 3, options: lanes.map((label, j) => ({ label, detail: open(j) ? '+' + seam[step][j] : 'Too far', disabled: !open(j) })),
    }, j => { points += seam[step][j]; trail.push(j); draw(); });
  }
  draw();
}

// Four radial cuts, each with its own growth rings. A buried pocket
// may be worth cutting through a knot for. A nest always stays intact.
const timber = [
  { value: 0, label: 'Knot', fill: '#b1754c' },
  { value: 1, label: 'Sapwood', fill: '#ffe1a6' },
  { value: 2, label: 'Straight grain', fill: '#fcb573' },
  { value: 4, label: 'Heartwood', fill: '#ffda5b' },
];
function ring(a, b) {
  const k = .7071, u = a * k, v = b * k;
  return `M${-v} ${-v} A${b} ${b} 0 0 1 ${v} ${-v} L${u} ${-u} A${a} ${a} 0 0 0 ${-u} ${-u}Z`;
}
function woodcutting(ctx) {
  const stock = ctx.shuffle([[0, 2, 3], [2, 1, 1], [1, 0, 3], [2, 2, 0]]);
  const protectedSide = ctx.pick([0, 1, 2, 3]);
  const depth = [0, 0, 0, 0];
  const sides = ['Top', 'Right', 'Base', 'Left'];
  const moves = ctx.mode === 'assisted' ? 4 : 6;
  const name = trainingName(ctx, ctx.pick(['Angsana', 'Rain tree', 'Tembusu']));
  const value = (i, j) => timber[stock[i][j]].value;
  // Try each combination of cut depths, keeping the nest side untouched.
  function best(i, left) {
    if (i === 4 || !left) return 0;
    let high = best(i + 1, left), points = 0;
    if (i !== protectedSide) for (let j = 0; j < Math.min(left, 3); j++) {
      points += value(i, j);
      high = Math.max(high, points + best(i + 1, left - 1 - j));
    }
    return high;
  }
  const goal = best(0, moves);
  let points = 0, cuts = 0, heartwood = 0;
  function draw() {
    if (cuts >= moves) {
      ctx.finish(points / goal, `The nest is safe. You found ${heartwood} heartwood pocket${heartwood === 1 ? '' : 's'} and scored ${points}/${goal}.`, name);
      return;
    }
    const log = dot(86, 85, 80, '#8e5b43') + dot(86, 85, 74, '#ca845c') +
      repeat(20, i => place(86, 85, path('M0 -79v5', 'none', '#673d32', 2), 1, i * 18)) +
      repeat(4, i => {
        const nest = i === protectedSide;
        const pieces = repeat(3, j => {
          const r = 71 - j * 20;
          const data = timber[stock[i][j]], spent = j < depth[i];
          return path(ring(r - 20, r), spent ? '#87593e' : nest ? '#c18859' : data.fill, '#734731', 1.3) +
            (spent || nest ? '' : place(0, 10 - r, word(0, 5, data.value, 14), 1, -90 * i));
        });
        const highlight = nest || depth[i] === 3 ? '' : path(ring(51 - 20 * depth[i], 71 - 20 * depth[i]), 'none', '#18564d', 2.5);
        const eggs = nest ? place(0, -43, dot(-7, -1, 6, '#d1fcf3') + dot(5, -4, 7, '#e1ffff') +
          path('M-18 0Q0 5 18 0Q12 16 0 15Q-13 14 -18 0Z', '#eaac58') +
          path('M-13 5L9 10M-8 11L12 4', 'none', '#8b5a40'), 1, -i * 90) : '';
        const slice = place(86, 85, pieces + highlight + eggs, 1, i * 90);
        return !nest && depth[i] < 3 ? target(i, slice) : slice;
      }) + dot(86, 85, 10, '#814e36');
    const key = repeat(4, i => dot(190, 23 + i * 30, 10, timber[i].fill) + word(190, 28 + i * 30, timber[i].value) +
      word(259, 27 + i * 30, timber[i].label, 12)) + box(178, 133, 130, 27, mint) + word(243, 151, `${moves - cuts} cuts left`);
    turn(ctx, {
      title: `${name} · Protect the nest`,
      prompt: 'Cut one ring at a time from the outside in. Reach the richest wood with your remaining cuts.',
      scene: board('#ffedcb', log + key, 170),
      columns: 2, progress: cuts / moves, status: `${points} of ${goal} grain points · ${heartwood} heartwood`,
      options: sides.map((label, i) => {
        const blocked = i === protectedSide;
        return { label, disabled: blocked || depth[i] >= 3, detail: blocked ? 'Bird’s nest' :
          depth[i] === 3 ? 'Cleared' : stock[i].slice(depth[i]).map(j => timber[j].value).join(' → ') };
      }),
    }, i => {
      const gain = value(i, depth[i]++);
      points += gain;
      cuts++;
      if (gain === 4) heartwood++;
      draw();
    });
  }
  draw();
}

// Vary the silhouette as well as the colour. A plant with the right
// flower but the wrong leaf is one of the deliberate lookalikes.
const plants = [
  ['Wild mint', 'toothed leaves', 'lilac spikes', '#bc9aff', '#55ba80'],
  ['Roselle', 'split leaves', 'red cups', '#ff6963', '#7ec854'],
  ['Moon jasmine', 'round leaves', 'white stars', '#fffcde', '#4eb59d'],
  ['Torch lily', 'long blades', 'pink cones', '#ff8cc1', '#a4cd56'],
];
const leaves = [
  'M0 0Q-9 -4 -8 -10L-5 -9L-7 -15L-4 -15L-4 -19L0 -23L4 -19L4 -15L7 -15L5 -9L8 -10Q9 -4 0 0Z',
  'M0 0Q-12 -5 -10 -16L-4 -10L0 -25L4 -10L10 -16Q12 -5 0 0Z',
  'M0 0C-16 -12 -6 -22 0 -22C6 -22 16 -12 0 0Z',
  'M0 0Q-7 -17 1 -30Q6 -11 0 0Z',
];
function sprig(leaf, flower) {
  const col = plants[flower][3], green = plants[leaf][4];
  const blossom = flower === 0 ? repeat(5, i => dot(i % 2 ? -3 : 3, -3.5 * i, 3.6, col, ink, 1)) :
    flower === 1 ? path('M-10 -12L-4 -8L0 -17L4 -8L10 -12Q9 3 0 3Q-9 3 -10 -12Z', col) :
    flower === 2 ? repeat(5, i => place(0, -5, path('M0 0Q-6 -6 0 -12Q6 -6 0 0Z', col, ink, 1.2), 1, i * 72)) + dot(0, -5, 3, gold) :
    path('M0 -19L5 -12L8 -13L7 -7L11 -7Q7 4 0 4Q-7 4 -11 -7L-7 -7L-8 -13L-5 -12Z', col) +
    path('M-7 -7L0 -3L7 -7M-5 -12L0 -9L5 -12', 'none', '#ab365b', 1.4);
  return path('M0 25V-5', 'none', '#225644', 2.5) +
    repeat(4, i => place(0, i < 2 ? 23 : 12, path(leaves[leaf], green) + path('M0 -2L0 -16', 'none', '#286c56', 1.3),
      i < 2 ? 1 : .84, [-71, 71, -49, 49][i])) + place(0, -6, blossom);
}

function foraging(ctx) {
  const goal = ctx.mode === 'assisted' ? 2 : 3;
  const chosen = ctx.pick([0, 1, 2, 3]);
  const [name, leaf, flower] = plants[chosen];
  const others = ctx.shuffle([0, 1, 2, 3].filter(i => i !== chosen));
  const patch = ctx.shuffle(times(goal * 3, i => {
    const other = others[Math.floor(i / 3)];
    return { leaf: i % 3 === 1 ? other : chosen, flower: i % 3 === 2 ? other : chosen, angle: ctx.rand() * 20 - 10 };
  }));
  let correct = 0, misses = 0, note = '';
  function draw() {
    if (correct === goal) {
      ctx.finish(goal / (goal + misses), `You matched all ${goal} ${name.toLowerCase()} sprigs with ${misses} mix-up${misses === 1 ? '' : 's'}.`, name);
      return;
    }
    const tileH = 168 / goal;
    const cells = patch.map((p, i) => {
      const x = 133 + i % 3 * 72, y = 5 + tileH * (Math.floor(i / 3) + .5);
      const card = box(x - 34, y - tileH / 2 + 2, 68, tileH - 4, p.result === 'match' ? mint : p.result ? '#ffd3ac' : '#e7efb8', 8, '#52865f') +
        word(x - 24, y - 8, i + 1, 11) +
        (p.result ? word(x, y + 7, p.result === 'match' ? '✓' : '×', 24) : place(x + 3, y - 1, sprig(p.leaf, p.flower), .89, p.angle));
      return p.result ? card : target(i, card);
    }).join('');
    const key = box(6, 6, 85, 166, cream) + word(49, 26, 'Sample', 13) +
      place(49, 71, sprig(chosen, chosen), 1.52) + word(49, 125, name, 11) +
      repeat(goal, i => dot(49 + (i - (goal - 1) / 2) * 20, 147, 7, i < correct ? '#45af7f' : '#ebddbe'));
    const options = patch.map((p, i) => ({
      label: `${i + 1} · ${p.result || plants[p.leaf][1].split(' ')[0]}`,
      detail: p.result ? '' : plants[p.flower][2], disabled: !!p.result,
      tone: p.result === 'match' ? 'good' : p.result ? 'bad' : '',
    }));
    turn(ctx, {
      title: `Find the ${name.toLowerCase()}`, scene: board('#94ba86', key + cells, 178),
      prompt: `Pick ${goal} sprigs with both ${leaf} and ${flower}. Tap the plants or their numbers.`,
      columns: 3, options, status: `${correct}/${goal} collected · ${note || 'Look for both features'}`, progress: correct / goal,
    }, i => {
      const p = patch[i];
      if (p.leaf === chosen && p.flower === chosen) {
        correct++;
        p.result = 'match';
        note = 'A perfect match';
      } else {
        misses++;
        p.result = 'skip';
        note = p.leaf !== chosen ? 'Check the shape of the leaf' : 'Look again at the flower';
      }
      draw();
    });
  }
  draw();
}

const wildlife = [
  { name: 'Kancil', footprint: 'Split hoof', sound: 'Stomp', food: 'Soft fruit', bait: 'Fruit decoy', coat: '#c98552' },
  { name: 'Junglefowl', footprint: 'Three toes', sound: 'Cackle', food: 'Loose grain', bait: 'Grain decoy', coat: '#f8ac47' },
  { name: 'Civet', footprint: 'Padded paw', sound: 'Chatter', food: 'Coffee cherries', bait: 'Coffee decoy', coat: '#ac9b8f' },
];
function animal(i) {
  const col = wildlife[i].coat;
  const ears = i === 0 ? path('M-5 -12Q-21 -36 -19 -14L-13 -5M5 -12Q21 -36 19 -14L13 -5', col) :
    i === 1 ? path('M-10 -8Q-15 -23 -5 -19Q1 -30 6 -20Q17 -21 10 -8Z', '#fa6758') :
    dot(-12, -10, 7, col) + dot(12, -10, 7, col);
  return ears + path('M-17 2Q-17 -15 0 -15Q17 -15 17 2Q17 14 0 16Q-17 14 -17 2Z', col) +
    (i === 2 ? path('M-15 -2Q-8 -10 0 -3Q8 -10 15 -2Q10 12 0 4Q-10 12 -15 -2Z', '#625049', 'none') : '') +
    (i === 1 ? path('M-7 5L0 2L7 5L0 11Z', '#ffdb75') :
      dot(0, 8, 7, cream, 'none') + path('M-3 5Q0 3 3 5L0 8Z', ink) + path('M-3 10L0 8L3 10')) +
    [-7, 7].map(x => dot(x, 0, 2.8, ink) + dot(x + 1, -1, 1.2, '#fff', 'none')).join('');
}
function print(i) {
  const mud = '#704a3b';
  if (i === 0) return path('M-3 -11Q-16 5 -4 9Q-1 8 -3 -11M3 -11Q16 5 4 9Q1 8 3 -11', mud, 'none');
  if (i === 1) return path('M0 10V-11M-9 -7L0 4L9 -7', 'none', mud, 3.3);
  return dot(0, 4, 6, mud, 'none') + repeat(4, j => dot(j * 5.5 - 8.25, Math.abs(1.5 - j) * 4 - 10, 2.6, mud, 'none'));
}
function trailSign(i, key) {
  if (key === 'footprint') return place(-9, 7, print(i), .86, -15) + place(9, -8, print(i), .86, 10);
  if (key === 'sound') return word(0, -3, ['♩', '♫', '♬'][i], 23) + repeat(5, j =>
    path(`M${-16 + j * 8} 15v-${[[3, 11, 5, 2, 1], [9, 4, 11, 3, 10], [2, 6, 8, 6, 2]][i][j]}`, 'none', '#467970', 3));
  if (i === 0) return path('M0 -10Q-23 -8 -10 10Q3 21 13 4Q19 -12 0 -10Z', '#f49d4c') + path('M0 -10Q0 -23 14 -17Q11 -8 0 -10Z', '#76be66') + sparkle(-5, -2);
  if (i === 1) return repeat(6, j => place((j % 3 - 1) * 11, Math.floor(j / 3) * 15 - 8, path('M0 -6Q9 2 0 6Q-9 2 0 -6Z', gold), 1, 35));
  return path('M-10 7Q-6 -12 2 -13L9 5M0 -13Q5 -24 18 -18Q9 -10 0 -13', '#4ca463') + dot(-9, 5, 8, '#e95a55') + dot(8, 8, 8, '#ff7a6c') + sparkle(5, 6);
}
function hunter(ctx) {
  const quarry = ctx.pick([0, 1, 2]), subject = wildlife[quarry];
  const clues = ctx.shuffle(['footprint', 'sound', 'food']);
  const prompts = { footprint: 'Follow the fresh prints.', sound: 'Listen for the call shown by the sound marks.', food: 'Look for signs of feeding.', bait: 'Pick a decoy for the trail camera.' };
  let phase = -1, missed = 0;
  const title = `Mandai · Track the ${subject.name.toLowerCase()}`;
  const notes = `${subject.footprint} · ${subject.sound} · ${subject.food}`;
  function draw() {
    if (phase === 4) {
      ctx.finish(4 / (4 + missed), `Your camera spotted the ${subject.name.toLowerCase()} after ${missed} detour${missed === 1 ? '' : 's'}.`, `${subject.name} sighting`);
      return;
    }
    if (phase < 0) {
      const plate = repeat(3, j => place(56 + j * 104, 78, box(-47, -47, 94, 94, cream) +
        trailSign(quarry, clues[j]) + word(0, 35, subject[clues[j]], 11)));
      ctx.show({ title, prompt: 'Study the three signs in your field book. Follow this animal through the next three forks.',
        scene: board('#acd69b', plate + place(160, 24, animal(quarry), .8)), options: ['Follow the trail'], columns: 1, status: notes },
      () => { phase++; draw(); });
      return;
    }
    const key = clues[phase] || 'bait';
    const paths = ctx.shuffle([0, 1, 2]);
    const tried = new Set();
    function fork() {
      const ground = repeat(3, j => path(`M160 147Q${70 + j * 90} 105 ${55 + j * 105} 32`, 'none', '#e0c189', 24)) +
        repeat(8, j => place(20 + j * 40, 30, sprig(3, 1), .7)) + place(160, 126, animal(quarry));
      const choices = paths.map((id, i) => {
        const glyph = place(55 + 105 * i, 66, box(-41, -34, 82, 68, tried.has(i) ? '#d8cbac' : cream) +
          (tried.has(i) ? word(0, 7, '×', 22) : trailSign(id, key)) + word(0, 28, ['A', 'B', 'C'][i], 11));
        return target(i, glyph);
      }).join('');
      turn(ctx, {
        title, prompt: prompts[key], progress: phase / 4, scene: board('#85ba7e', ground + choices),
        status: tried.size ? `Try again · ${notes}` : ctx.mode === 'assisted' ? notes : `Sign ${phase + 1} of 4 · ${missed} detours`,
        columns: 3, options: paths.map((id, j) => ({ label: ['A', 'B', 'C'][j], detail: wildlife[id][key], disabled: tried.has(j) })),
      }, i => {
        if (paths[i] === quarry) { phase++; draw(); }
        else { missed++; tried.add(i); fork(); }
      });
    }
    fork();
  }
  draw();
}

// Each fragment fits one corner of the tray. The whole motif is drawn
// from four quarter-circles, so the pattern joins up as the last one turns.
function shard(type) {
  const blue = ['#356ca9', '#148475', '#a3475d'][type];
  const rim = path('M0 0H64A64 64 0 0 1 0 64Z', '#fff5d6', blue, 1.3) +
    path('M60 0A60 60 0 0 1 0 60M49 0A49 49 0 0 1 0 49M14 0A14 14 0 0 1 0 14', 'none', blue, 2.5) +
    repeat(6, i => place(0, 0, dot(55, 0, 2.9, i % 2 ? gold : blue, blue, 1), 1, 7.5 + i * 15));
  const design = type === 0 ?
    repeat(3, i => place(0, 0, path('M17 0Q28 -13 43 0Q28 13 17 0Z', '#8ecae3', blue) + path('M16 0H34', 'none', blue), 1, 15 + i * 30)) :
    type === 1 ? repeat(2, i => place(0, 0, path('M17 0Q24 -19 40 -10Q49 0 37 6Q28 8 29 -2Q32 -7 34 -3Q34 1 37 0Q34 -9 26 0L18 6Z', '#7edebf', blue), 1, 23 + i * 45)) :
    place(0, 0, path('M16 0L26 -4L28 -21L33 -8L43 -10L39 0L43 10L33 8L28 21L26 4Z', '#ed9588', blue) + dot(30, 0, 5, gold, blue), 1, 45);
  return place(-32, -32, rim + design + path('M0 0H10A10 10 0 0 1 0 10Z', gold, blue));
}

function archaeology(ctx) {
  const pattern = ctx.pick([0, 1, 2]);
  const name = ['Blue lotus', 'Jade wave', 'Star blossom'][pattern];
  const soil = ctx.shuffle([0, 1, 0, 1]);
  const rotations = ctx.shuffle([1, 2, ctx.mode === 'assisted' ? 0 : 3, ctx.pick([0, 1])]);
  const required = rotations.reduce((a, b) => a + b, 0);
  const labels = ['Top left', 'Top right', 'Bottom left', 'Bottom right'];
  let dug = 0, strokes = 0, mistakes = 0, feedback = '';
  function draw() {
    const digging = dug < 4, complete = !digging && rotations.every(n => !n);
    const tray = box(5, 5, 154, 154, '#80533d', 10) + repeat(4, i => {
      const step = complete ? 32 : 36;
      const x = 82 + (i % 2 ? step : -step), y = 82 + (i >= 2 ? step : -step);
      if (i >= dug) {
        const rough = soil[i] === 1;
        const grain = repeat(9, j => dot(-22 + 19 * (j % 3) + (j % 2) * 6, -23 + Math.floor(j / 3) * 19, rough ? 5 : 2,
          rough ? '#a77551' : '#d7a86c', rough ? '#684534' : 'none', 1));
        return place(x, y, box(-34, -34, 68, 68, rough ? '#ba8464' : '#f3cf91', 6, i === dug ? gold : '#734731') + grain +
          (i === dug ? dot(0, 0, 15, gold) + word(0, 5, i + 1, 16) : ''));
      }
      const piece = place(x, y, (complete ? '' : box(-34, -34, 68, 68, '#ddbf94', 5, '#734731')) +
        place(0, 0, shard(pattern), 1, [180, -90, 90, 0][i] - 90 * rotations[i]));
      return digging || complete ? piece : target(i, piece);
    });
    const info = digging ?
      word(238, 37, labels[dug]) + word(238, 61, soil[dug] ? 'Packed earth' : 'Fine sand', 16) +
      place(239, 107, soil[dug] ? path('M-26 8L-19 -7L-4 -15L11 -8L19 -10L29 8Z', '#bf8e70') +
        path('M-4 -15L-11 -3L5 6L11 -8', 'none', '#865744') : repeat(12, i => dot(i % 4 * 13 - 19, Math.floor(i / 4) * 12 - 15, 3.5, '#eeae68', '#855532', 1))) :
      word(238, 29, complete ? 'Restored!' : 'Rim guide') +
      place(238, 82, repeat(4, i => place(i % 2 ? 32 : -32, i >= 2 ? 32 : -32, shard(pattern), 1, [180, -90, 90, 0][i])), .68) +
      word(238, 149, name);
    const scene = board('#ffe6c0', tray + info, 164);
    if (complete) {
      const score = .4 * (4 - mistakes) / 4 + .6 * required / strokes;
      ctx.show({ title: 'Chinatown · Restoration complete', scene, prompt: `The ${name.toLowerCase()} pattern is whole again.`,
        status: `${4 - mistakes}/4 careful digs · ${strokes} turns · Best possible ${required}`,
        progress: 1, columns: 1, options: ['Record pattern'] },
      () => ctx.finish(score, `Four fragments reunited in ${strokes} turns. You recorded the ${name} plate.`, `${name} plate`));
      return;
    }
    turn(ctx, {
      title: digging ? 'Chinatown · The teaching trench' : 'Fit the four fragments',
      prompt: digging ? 'Scoop packed earth and brush fine sand. Clear the marked square gently to protect the glaze.' :
        'Turn a fragment clockwise until the rim matches the guide. Try to finish in as few turns as possible.',
      scene, progress: (dug + (digging ? 0 : rotations.filter(n => !n).length)) / 8,
      columns: 2, options: digging ? ['Brush', 'Scoop'] : labels,
      status: digging ? `Layer ${dug + 1}/4 · ${feedback || 'Choose your tool'}` :
        `${strokes} turns · Best possible ${required} · ${4 - mistakes}/4 careful digs`,
    }, i => {
      if (digging) {
        if (soil[dug] !== i) { mistakes++; feedback = i ? 'Glaze scratched' : 'Packed soil took extra work'; }
        else feedback = 'Clean fragment';
        dug++;
      } else {
        strokes++;
        rotations[i] = (rotations[i] + 3) % 4;
      }
      draw();
    });
  }
  draw();
}

// A small packing puzzle. Each matching pair restores something for
// a neighbour, but a high-value single can be the better last pick.
const salvage = [
  ['Stool', ['wooden_stool', 'Stool'], ['plank', 'Board'], '#e9a561'],
  ['Clock', ['iron_cogs', 'Gear'], ['scrap_parts', 'Casing'], '#93c4eb'],
  ['Fan', ['fine_parts', 'Blades'], ['mithril_cogs', 'Motor'], '#a6dbac'],
  ['Shelf', ['mahogany_plank', 'Panel'], ['mithril_nails', 'Fittings'], '#ec98a4'],
];
function estate() {
  const flats = repeat(6, j => {
    const height = [50, 71, 42, 65, 76, 45][j];
    return place(9 + j * 51, 87 - height,
      box(0, 0, 46, height, j % 2 ? '#f4dfbb' : '#efd3c6', 3, '#8ba4af') +
      box(8, -5, 20, 5, '#edabb1', 1, '#8999ae') +
      repeat(3, i => box(4 + 14 * i, 5, 9, 13, '#7299b0', 1, '#7299b0') + box(4 + 14 * i, 23, 9, 13, '#7299b0', 1, '#7299b0')));
  });
  return flats + box(3, 79, 314, 68, '#82bd8f', 11, '#62997d');
}
function projectShape(name, colour) {
  if (name === 'Stool') return path('M-14 -5L-17 14H-12L-8 -4M14 -5L17 14H12L8 -4', '#bc7b4f') +
    box(-20, -12, 40, 10, colour, 4) + path('M-10 7H10');
  if (name === 'Clock') return dot(0, 0, 16, colour) + dot(0, 0, 12, cream) + path('M-1 -9V0L5 4', 'none', ink, 2.5);
  if (name === 'Fan') return box(-12, 11, 24, 5, colour, 2) + dot(0, -3, 15, cream) +
    repeat(3, i => place(0, -3, path('M0 0Q-13 -8 -3 -12Q4 -11 0 0Z', colour), 1, i * 120)) + dot(0, -3, 3, colour);
  return box(-16, -15, 32, 30, colour, 3) + box(-12, -11, 24, 9, cream, 1) + box(-12, 2, 24, 9, cream, 1);
}

function freeganism(ctx) {
  const size = ctx.mode === 'assisted' ? 2 : 3;
  const plans = ctx.shuffle(salvage).slice(0, size).map(([name, a, b, colour]) => ({
    name, colour, bonus: ctx.pick([3, 4, 5]), parts: [a, b],
  }));
  const goods = ctx.shuffle(plans.flatMap((p, j) => p.parts.map(([id, label]) =>
    ({ id, label, plan: j, points: ctx.pick([1, 2, 3, 4]) }))));
  const tray = new Set();
  const restored = (items, j) => items.filter(g => g.plan === j).length === 2;
  const value = items => items.reduce((sum, item) => sum + item.points, 0) +
    plans.reduce((sum, p, j) => sum + (restored(items, j) ? p.bonus : 0), 0);
  function best(i, items) {
    if (items.length === size) return value(items);
    if (i === goods.length) return 0;
    return Math.max(best(i + 1, items), best(i + 1, [...items, goods[i]]));
  }
  const goal = best(0, []);
  function draw() {
    const items = [...tray].map(i => goods[i]);
    const score = value(items);
    const projects = plans.map((p, j) => {
      const fixed = restored(items, j);
      return place((j + .5) * 320 / size, 94, box(-48, -43, 96, 86, fixed ? mint : cream) +
        word(0, -26, `${p.name} +${p.bonus}`, 12) + projectShape(p.name, p.colour) +
        (fixed ? sparkle(25, -9) + word(0, 33, 'Restored', 12) :
          word(0, 33, p.parts.map(a => a[1]).join(' + '), 10)));
    }).join('');
    const options = goods.map((g, i) => ({
      label: `${g.label} +${g.points}`, detail: (tray.has(i) ? '✓ ' : '') + plans[g.plan].name,
      icon: ctx.icon(g.id, 27), tone: tray.has(i) ? 'selected' : '',
      disabled: !tray.has(i) && tray.size === size,
    }));
    options.push({ label: 'Donate', disabled: tray.size < size, tone: 'good' });
    ctx.show({
      title: 'Void deck · Repair café',
      prompt: `Pack ${size} items. A matching pair earns a repair bonus. Tap again to put an item back.`,
      scene: board('#b9e5ed', estate() + projects), columns: size, options,
      status: `${tray.size}/${size} spaces · ${score} of ${goal} reuse points`, progress: tray.size / size,
    }, i => {
      if (i === goods.length) {
        if (tray.size !== size) return;
        const fixed = plans.find((p, j) => restored(items, j));
        const result = fixed ? `You restored a ${fixed.name.toLowerCase()} for a neighbour.` : 'You donated spare parts to the repair café.';
        ctx.finish(score / goal, `${result} ${score}/${goal} reuse points.`, fixed ? `Restored ${fixed.name.toLowerCase()}` : 'Spare parts');
        return;
      }
      if (tray.has(i)) tray.delete(i);
      else if (tray.size < size) tray.add(i);
      draw();
    });
  }
  draw();
}

const games = { mining, woodcutting, foraging, hunter, archaeology, freeganism };

export function start(ctx) {
  games[ctx.skill](ctx);
}
