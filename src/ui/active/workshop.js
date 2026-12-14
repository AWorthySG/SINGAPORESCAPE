// Small workshop scenes are rebuilt only on a move. Most workpieces can be
// touched directly. All have button equivalents and no time-out.
const ink = '#22304a', cream = '#fff2da', gold = '#ffd979', jade = '#1b5e5d';
const rose = '#ee8d85', mint = '#9ae3ba', blue = '#89cdeb', wood = '#bf7d52';
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const repeat = (n, f) => range(n, f).join('');
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const safe = (n, hi, fallback = 0) => Number.isInteger(n) && n >= 0 && n <= hi ? n : fallback;
const rect = (x, y, w, h, colour, r = 4, edge = ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${colour}" stroke="${edge}"/>`;
const dot = (x, y, r, colour, edge = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}" stroke="${edge}"/>`;
const line = (d, fill = 'none', stroke = ink, width = 2) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const text = (x, y, s, size = 12, colour = ink) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${colour}" stroke="none" font-family="Nunito,sans-serif" font-size="${size}" font-weight="900">${s}</text>`;
const at = (x, y, html, extra = '') => `<g transform="translate(${x} ${y}) ${extra}">${html}</g>`;
const touch = (i, html) => `<g data-work-piece="${i}" style="cursor:pointer">${html}</g>`;
const repeatAround = (n, html) => repeat(n, i => `<g transform="rotate(${360 * i / n})">${html}</g>`);
const scene = (inner, bg = '#f5d49f') => `<svg viewBox="0 0 320 148" aria-hidden="true" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  ${rect(1, 1, 318, 146, bg, 14)}${inner}</svg>`;
const blossom = (x, y, size = 1, fill = rose) =>
  at(x, y, repeatAround(5, line('M0 0Q-13 -9 0 -14Q13 -9 0 0', fill, ink, 1.5)) + dot(0, 0, 4, gold), `scale(${size})`);
const bench = rect(8, 9, 304, 130, '#e9ac72', 9, wood)
  + repeat(4, i => line(`M9 ${35 + i * 27}h302`, 'none', wood, 1));

// The outer controller owns the buttons. Do not leave gestures listening
// after a step change, or turn a detached pointer release into another move.
function show(ctx, view, move, direct = null) {
  ctx.show(view, move);
  ctx.root?.querySelector?.('svg [data-work-piece]')?.ownerSVGElement?.addEventListener('click', e => {
    const piece = e.target.closest?.('[data-work-piece]');
    if (!piece || !ctx.root.contains(piece)) return;
    const i = Number(piece.dataset.workPiece);
    if (direct) direct(i);
    else if (view.options[i] && !view.options[i].disabled) move(i);
  }, { signal: ctx.stepSignal });
}

// Peranakan brooch. A cyclic permutation of n gems takes exactly n−1
// swaps to untangle. The same number always denotes the same cut.
const gemNames = ['Ruby', 'Jade', 'Topaz', 'Opal', 'Quartz', 'Pearl'];
const gems = ['#fa8d9d', '#68dfb0', gold, blue, '#cbabfa', '#fffbe6'];
function brooch(stones, editable, selected) {
  const n = stones.length;
  const ring = dot(0, 0, 54, '#ae6336') + dot(0, -2, 52, gold)
    + dot(0, -2, 46, jade) + repeatAround(24, dot(0, -49, 1.7, cream, 'none'));
  const petals = stones.map((id, i) => {
    const theta = i * 2 * Math.PI / n;
    const face = id === 5 ? dot(0, 0, 12, gems[id]) :
      line('M0 -14L13 -4L9 10L-7 13L-14 -3Z', gems[id])
      + line('M-11 -3L0 -12L10 -4L-6 0Z', '#fff4', 'none');
    const piece = at(Math.sin(theta) * 33, -Math.cos(theta) * 33 - 2,
      dot(0, 0, 16, selected === i ? rose : gold, selected === i ? cream : ink)
      + face + text(0, 4, id + 1, 13));
    return editable ? touch(i, piece) : piece;
  });
  return ring + petals.join('') + blossom(0, -2, 1.05, '#ffa8b5');
}

function jewellery(ctx) {
  const n = ctx.mode === 'assisted' ? 4 : 6;
  const target = ctx.shuffle(range(6, i => i)).slice(0, n);
  const stones = [...target], order = ctx.shuffle(range(n, i => i));
  order.forEach((i, k) => { stones[i] = target[order[(k + 1) % n]]; });
  let held = -1, swaps = 0;
  function draw() {
    const matches = stones.filter((s, i) => s === target[i]).length;
    if (matches === n) return ctx.finish(Math.max(.55, (n - 1) / swaps),
      `All ${n} gems are set in ${swaps} swaps. The petals match the original.`, 'Peranakan brooch');
    show(ctx, {
      title: 'Katong jeweller',
      prompt: held < 0 ? 'Match the brooch on the left. Pick two stones on the right to swap them.'
        : `Swap ${gemNames[stones[held]]} with another gem, or tap it again to let go.`,
      scene: scene(at(82, 64, brooch(target, false)) + at(238, 64, brooch(stones, true, held))
        + text(82, 136, 'Original', 13, cream) + text(238, 136, 'Your brooch', 13, cream), '#244b59'),
      columns: n / 2,
      options: stones.map((s, i) => ({ label: `${s + 1} · ${gemNames[s]}`, detail: `Slot ${i + 1} needs ${target[i] + 1}`,
        tone: held === i ? 'selected' : s === target[i] ? 'good' : undefined })),
      status: `${matches}/${n} set · ${swaps} swaps · Aim for ${n - 1}`, progress: matches / n,
    }, i => {
      if (held < 0) held = i;
      else {
        if (held !== i) {
          [stones[i], stones[held]] = [stones[held], stones[i]];
          swaps++;
        }
        held = -1;
      }
      draw();
    });
  }
  draw();
}

// A festive souvenir. Heat is a discrete puzzle. The finishing rhythm
// follows the player's own first beat, so no timer has to run in the scene.
function foundry(ctx) {
  const pattern = ctx.pick(['Orchid', 'Sunrise', 'Star']);
  const targets = ctx.shuffle([3, 5, 6, 7]).slice(0, ctx.mode === 'assisted' ? 2 : 3);
  let heat = ctx.pick([1, 2, 4]), impressions = 0, accuracy = 0;
  const beats = [];
  function draw() {
    const rhythm = impressions === targets.length;
    const goal = targets[impressions];
    const dial = rect(23, 32, 132, 34, ink, 9)
      + repeat(8, i => rect(30 + 15 * i, 39, 13, 20, i < heat ? (i < 4 ? gold : '#f6864d') : '#405774', 3))
      + (rhythm ? '' : line(`M${30 + 15 * (goal - 1)} 24h13l-6.5 8Z`, mint, mint))
      + text(89, 85, rhythm ? 'Finish the rim' : `Heat ${heat} · Goal ${goal}`, 14, cream)
      + (rhythm ? repeat(4, i => dot(50 + i * 26, 111, 9, i < beats.length ? mint : '#718192'))
        : repeat(targets.length, i => text(59 + 30 * i, 115, targets[i], 16, i < impressions ? mint : gold)));
    const face = dot(0, 4, 53, '#bd7440') + dot(0, 0, 53, gold) + dot(0, 0, 44, '#ea9d4c', '#a06647')
      + repeatAround(24, line('M0 -50v3', 'none', cream, 2))
      + repeat(impressions, i => at(0, 0, line('M-30 1Q0 -77 30 1Q0 -14 -30 1Z', gold, '#9c5c3f'), `rotate(${i * 360 / targets.length})`))
      + (pattern === 'Orchid' ? blossom(0, 0, 1.25) : repeatAround(pattern === 'Star' ? 5 : 10, line('M-6 0L0 -20L6 0Z', cream, '#985f36')) + dot(0, 0, 8, gold))
      + repeat(beats.length, i => at(0, 0, dot(0, -45, 5, mint), `rotate(${i * 90})`));
    ctx.show({
      title: `${pattern} medallion`,
      prompt: rhythm ? 'Tap four steady beats to polish the rim. Set your own pace.'
        : 'Adjust the heat to the green marker, then press the pattern. Each press cools the metal.',
      scene: scene(dial + at(235, 72, face), '#354862'),
      status: rhythm ? `${beats.length}/4 beats` : `Impression ${impressions + 1} of ${targets.length}`,
      progress: (impressions + beats.length / 4) / (targets.length + 1),
      columns: rhythm ? 1 : 3, options: rhythm ? [{ label: `Tap ${beats.length + 1} / 4`, tone: 'gold' }] :
        [{ label: 'Heat +2', disabled: heat === 8 }, { label: 'Cool −1', disabled: heat === 1 },
          { label: 'Press', tone: heat === goal ? 'good' : 'gold' }],
    }, i => {
      if (!rhythm) {
        if (i === 0) heat = Math.min(8, heat + 2);
        if (i === 1) heat = Math.max(1, heat - 1);
        if (i === 2) {
          accuracy += Math.max(0, 1 - Math.abs(goal - heat) * .3);
          heat = Math.max(1, heat - 3);
          impressions++;
        }
      } else {
        beats.push(ctx.now());
        if (beats.length === 4) {
          const gaps = beats.slice(1).map((v, j) => v - beats[j]);
          const variance = (Math.max(...gaps) - Math.min(...gaps)) / Math.max(1, gaps[0]);
          const steady = Math.max(0, 1 - Math.max(0, variance - .3));
          return ctx.finish(.8 * accuracy / targets.length + .2 * steady,
            `${Math.round(100 * accuracy / targets.length)}% heat accuracy. ${steady > .75 ? 'An even, gleaming rim.' : 'Try a slower, steadier finish.'}`, pattern + ' medallion');
        }
      }
      draw();
    });
  }
  draw();
}

// A design board for the Kranji home. Layout entries are cell numbers in
// furniture order. No home ownership or purchased furniture is needed.
const fixtures = ['Daybed', 'Teapot', 'Orchid', 'Bookcase'];
const tileName = i => 'ABC'[Math.floor(i / 3)] + (i % 3 + 1);
function furnishing(id) {
  const legs = line('M-11 10v3M11 10v3', 'none', ink, 3);
  if (id === 0) return legs + rect(-15, -11, 30, 22, wood) + rect(-12, -9, 24, 15, cream)
    + rect(-12, -8, 17, 15, rose) + line('M-1 -6V5', 'none', '#fff2da', 3);
  if (id === 1) return legs + rect(-15, 3, 30, 7, wood) + dot(8, -3, 5, gold)
    + line('M-6 -8Q-13 -8 -12 -11L-9 -3L-5 -1', cream) + rect(-6, -9, 14, 13, cream, 5)
    + line('M-5 -9h12M1 -10v-3') + dot(1, -2, 2, rose, 'none');
  if (id === 2) return line('M-9 1H9L6 12H-6Z', '#e38e5b') + line('M0 1q-15 -17 -14 -6Q-10 2 0 1Q12 -14 13 -5Q10 1 0 1', mint)
    + blossom(-3, -8, .55, '#ffa2d9') + blossom(5, -5, .43, '#f8b5ef');
  return legs + rect(-14, -12, 28, 24, wood, 2) + repeat(2, j =>
    repeat(4, i => rect(-11 + i * 5.6, -10 + j * 10.5, 5, 9, [blue, gold, cream, rose][(i + j) % 4], 1)));
}

function home(ctx) {
  const old = ctx.data?.room;
  const layout = Array.isArray(old) && old.length === 4 && new Set(old).size === 4
    && old.every(i => Number.isInteger(i) && i >= 0 && i < 9) ? [...old] : [4, 6, 7, 5];
  const light = ctx.pick([0, 2]);
  const neighbour = ctx.pick([1, 3]);
  let selected = 2, changes = 0;
  function draw() {
    const bed = layout[0], near = layout[neighbour];
    const needs = [
      [`Orchid at ${tileName(light)}`, layout[2] === light],
      [`${fixtures[neighbour]} by bed`, Math.abs(bed % 3 - near % 3) + Math.abs(Math.floor(bed / 3) - Math.floor(near / 3)) === 1],
      ['B2 walk clear', !layout.includes(4)], ['C2 door clear', !layout.includes(7)],
    ];
    const score = needs.filter(([, done]) => done).length;
    const floor = rect(15, 10, 139, 129, wood) + repeat(9, i => {
      const id = layout.indexOf(i);
      return touch(i, at(42 + i % 3 * 43, 34 + Math.floor(i / 3) * 40,
        rect(-21, -19, 42, 38, id === selected ? mint : i === light ? gold : i === 4 || i === 7 ? '#bce5ed' : cream, 3, wood)
        + (id === -1 ? text(0, 5, tileName(i)) : furnishing(id))));
    }) + rect(27 + light * 43, 5, 30, 9, blue) + rect(70, 131, 30, 12, '#bce5ed')
      + line('M85 140v-7m-3 3l3 -3 3 3');
    const board = rect(164, 11, 145, 126, cream, 8, wood) + text(236, 31, 'Kranji cottage', 14, jade)
      + needs.map(([label, ok], i) => dot(178, 51 + 23 * i, 6, ok ? mint : '#e9d1a3')
        + (ok ? line(`M175 ${51 + 23 * i}l2 2 4 -5`) : '') + text(243, 55 + 23 * i, label, 11.4)).join('');
    show(ctx, {
      title: 'Plan your kampong home',
      prompt: `Tap a square to move the ${fixtures[selected].toLowerCase()} or swap places. Neighbours share an edge.`,
      scene: scene(floor + board),
      options: layout.map((pos, i) => ({ label: fixtures[i], detail: tileName(pos), tone: selected === i ? 'selected' : undefined }))
        .concat(['← Left', 'Right →', '↑ Up', '↓ Down'].map((label, i) => ({ label, disabled:
          [layout[selected] % 3 === 0, layout[selected] % 3 === 2, layout[selected] < 3, layout[selected] > 5][i] })))
        .concat([{ label: 'Save plan', tone: 'gold', disabled: changes === 0 }]),
      columns: 3, progress: score / 4, status: `${score}/4 requests · ${changes ? 'Save to keep your layout' : 'Move a piece before saving'}`,
    }, i => {
      if (i < 4) selected = i;
      else if (i < 8) return moveTo(layout[selected] + [-1, 1, -3, 3][i - 4]);
      else {
        ctx.remember({ room: layout.slice() });
        return ctx.finish(score / 4, `${score} of 4 requests met. Your layout will be here next time.`, 'Kranji cottage');
      }
      draw();
    }, moveTo);
  }
  function moveTo(i) {
    const other = layout.indexOf(i);
    if (other === selected) return;
    if (other !== -1) layout[other] = layout[selected];
    layout[selected] = i;
    changes++;
    draw();
  }
  draw();
}

// Floating lures for two currents. The feather vane affects both balance
// and depth, so each adjustment changes the workpiece in the water.
function lure(ctx) {
  const species = ctx.pick(['Feather lure', 'Surface popper', 'Minnow lure']);
  const courses = ctx.mode === 'assisted' ? ['Kampong Glam pond'] : ['Kampong Glam pond', 'Changi channel'];
  let stage = 0, ballast = 0, fin = 0, score = 0;
  const current = () => stage ? 1 : 0;
  const targets = courses.map((_, i) => ({ depth: ctx.pick([1, 2, 3]), tilt: ctx.pick([-1, 0, 1]) - i }));
  function draw() {
    const { depth, tilt } = targets[stage];
    const drift = fin - current(), down = ballast + Math.abs(fin);
    const distance = Math.abs(down - depth) + Math.abs(drift - tilt);
    const sea = rect(9, 29, 302, 108, '#67bfce', 9, jade) + repeat(14, i =>
      line(`M${16 + (i * 77) % 253} ${45 + (i * 29) % 84}q9 -4 18 0t18 0`, 'none', '#bee8e2'))
      + repeat(5, i => {
        const y = 46 + 18 * i;
        return dot(26, y, 9, i === depth ? gold : cream) + text(26, y + 4, i, 12)
          + (depth === i ? line(`M39 ${y}h252`, 'none', gold, 2) : '');
      })
      + text(160, 20, `${courses[stage]} · ${stage ? 'Ebb tide' : 'Still water'}`, 13);
    const body = line('M-41 0Q-61 -17 -63 -12L-57 0L-64 15Q-50 11 -41 3Z', rose)
      + line('M-44 0Q-2 -27 43 -4C55 12 -3 23 -44 0Z', gold)
      + line('M-28 0Q-6 -16 31 -6Q21 -1 10 0L4 -3Q2 6 -28 0Z', '#f28b65', 'none')
      + dot(31, -2, 6, cream) + dot(32, -2, 3, ink)
      + repeat(ballast, i => dot(-5 + 8 * i, 9, 3, jade))
      + at(-30, -4, line('M0 0Q-8 -13 -3 -21L5 -9L3 -2Z', mint), `rotate(${fin * 35})`);
    const box = rect(-52, -17, 106, 34, 'none', 14, gold);
    ctx.show({ title: 'Trim the floating lure',
      prompt: 'Match the gold guide. The vane changes tilt and adds one depth when angled.',
      scene: scene(sea + at(156, 46 + down * 18, body, `rotate(${drift * 10})`)
        + at(156, 46 + depth * 18, box, `rotate(${tilt * 10})`), '#c2ecff'),
      status: `Depth ${down} of ${depth} · Tilt ${drift} of ${tilt} · Weight ${ballast} · Vane ${fin}`,
      columns: 2, progress: (stage + 1 / (distance + 1)) / courses.length,
      options: [{ label: 'Weight −', disabled: !ballast }, { label: 'Weight +', disabled: ballast >= 3 },
        { label: 'Vane ←', disabled: fin <= -1 }, { label: 'Vane →', disabled: fin >= 1 },
        { label: 'Test drift', tone: !distance ? 'good' : 'gold' }],
    }, i => {
      if (i === 4) {
        score += Math.max(0, 1 - distance * .25);
        if (++stage === courses.length) return ctx.finish(score / stage,
          `${Math.round(100 * score / stage)}% balance across ${stage === 1 ? 'still water' : 'the pond and the channel'}.`, species);
      } else if (i < 2) ballast += i ? 1 : -1;
      else fin += i === 3 ? 1 : -1;
      draw();
    });
  }
  draw();
}

// The profile is three integer widths. Both touch and keyboard snap to
// the same five stops. During a drag only the clay outline changes.
const glazes = [['Celadon', '#7bccba'], ['Cobalt', '#619fdf'], ['Apricot', '#ffae7f']];
const prints = ['Orchid', 'Waves', 'Batik stars'];
const sections = ['Rim', 'Belly', 'Foot'];
const widths = [11, 25, 10];
const heights = [31, 73, 109];
function contour(shape) {
  const [top, mid, foot] = shape.map((s, i) => s * 4 + widths[i]);
  return `M-${top} 31 Q-${top - 3} 43 -${Math.round((top + mid) / 2)} 50
    Q-${mid} 58 -${mid} 73 C-${mid} 96 -${foot} 97 -${foot} 109
    Q0 115 ${foot} 109 C${foot} 97 ${mid} 96 ${mid} 73
    Q${mid} 58 ${Math.round((top + mid) / 2)} 50 Q${top - 3} 43 ${top} 31Z`;
}
function design(print, glaze) {
  if (print === 0) return blossom(0, 73, 1.1, glaze === 2 ? cream : rose)
    + line('M1 87Q14 78 19 81Q13 90 1 87', mint);
  if (print === 1) return repeat(3, i => line(`M-21 ${64 + 9 * i}q7 -8 14 0t14 0t14 0`, 'none', i === 1 ? jade : cream, 3));
  return repeat(3, i => at((i - 1) * 15, 74, line('M0 -13L8 0L0 13L-8 0Z', i === 1 ? rose : cream) + dot(0, 0, 3, gold)));
}
function vessel(shape, glaze, print) {
  const r = 11 + shape[0] * 4, f = 10 + shape[2] * 4;
  return rect(-f, 105, f * 2, 8, wood) + line(contour(shape), glazes[glaze][1])
    + line(`M-${r} 31Q0 42 ${r} 31Q0 21 -${r} 31Z`, jade)
    + line(`M-${r - 3} 33Q0 40 ${r - 3} 33`, 'none', cream, 2)
    + design(print, glaze);
}
function pottery(ctx) {
  const target = [ctx.pick([1, 2, 4]), ctx.pick([2, 4, 5]), ctx.pick([1, 2, 4, 5])];
  const shape = [3, 3, 3];
  const saved = ctx.data?.pot;
  const old = Array.isArray(saved) && saved.length === 5 && saved.every((n, i) => Number.isInteger(n)
    && (i < 3 ? n >= 1 && n <= 5 : n >= 0 && n <= 2)) ? saved : null;
  let glaze = old?.[3] ?? 0, print = old?.[4] ?? 0;
  const error = () => shape.reduce((sum, s, i) => sum + Math.abs(target[i] - s), 0);
  function shapeClay() {
    const pot = `<path data-clay d="${contour(shape)}" fill="#e99469"/>
      <path d="${contour(target)}" stroke="${cream}" fill="none" stroke-width="2.8" stroke-dasharray="4 4"/>`;
    const wheel = line('M-56 119Q0 132 56 119V113Q0 99 -56 113Z', wood)
      + rect(-50, 115, 100, 8, '#99533a') + rect(-38, 123, 76, 10, '#ba7354');
    const instructions = repeat(3, i => text(251, heights[i] + 4,
      `${sections[i]} ${shape[i]} / ${target[i]}`, 14, shape[i] === target[i] ? mint : cream));
    const profile = at(133, 0, wheel + pot + repeat(3, i => {
      const x = widths[i] + shape[i] * 4;
      return dot(x, heights[i], 4, shape[i] === target[i] ? mint : gold)
        + line(`M${x + 4} ${heights[i]}H68`, 'none', '#eef9fb', 1);
    }) + '<rect data-wheel x="-57" width="114" y="15" height="113" fill="transparent" stroke="none" style="cursor:ew-resize;touch-action:none"/>');
    const shelf = rect(9, 93, 63, 7, wood)
      + (old ? at(40, 33, vessel(old.slice(0, 3), old[3], old[4]), 'scale(.54)') + text(40, 118, 'Last pot', 11, cream)
        : blossom(40, 69, 1.4, rose));
    ctx.show({
      title: 'At the pottery wheel',
      prompt: 'Drag the clay or use the controls. Match the dashed outline from rim to foot.',
      scene: scene(shelf + profile + instructions, '#355766'), columns: 2,
      options: sections.flatMap((label, i) => [{ label: `${label} −`, disabled: shape[i] === 1 },
        { label: `${label} +`, disabled: shape[i] === 5 }])
        .concat([{ label: 'Glaze it', tone: error() ? 'gold' : 'good' }]),
      status: error() ? `${error()} width steps to a perfect fit` : 'The shape fits the mould.', progress: (12 - error()) / 15,
    }, i => {
      if (i === 6) return decorate();
      shape[Math.floor(i / 2)] += i % 2 ? 1 : -1;
      shapeClay();
    });
    const area = ctx.root?.querySelector?.('[data-wheel]');
    if (!area) return;
    const signal = ctx.stepSignal;
    let drag = null;
    area.addEventListener('pointerdown', e => {
      if (drag || e.button !== 0) return;
      const box = area.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;
      const y = (e.clientY - box.top) * 113 / box.height + 15;
      const i = y < 52 ? 0 : y < 92 ? 1 : 2;
      area.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, i, x: e.clientX, start: shape[i],
        step: (e.clientX < box.left + box.width / 2 ? -1 : 1) * box.width / 12 };
    }, { signal });
    area.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const width = clamp(drag.start + Math.round((e.clientX - drag.x) / drag.step), 1, 5);
      if (width === shape[drag.i]) return;
      shape[drag.i] = width;
      ctx.root.querySelector('[data-clay]').setAttribute('d', contour(shape));
    }, { signal });
    area.addEventListener('lostpointercapture', () => {
      if (!drag) return;
      drag = null;
      shapeClay();
    }, { signal });
  }
  function decorate() {
    show(ctx, {
      title: 'The glaze shelf',
      prompt: 'Try a glaze and a motif. Your finished pot will sit beside the wheel next time.',
      scene: scene(bench + rect(13, 112, 294, 12, '#ab6c4a') + at(160, 0, vessel(shape, glaze, print))
        + repeat(3, i => touch(i, dot(48, 29 + i * 35, 15, glazes[i][1], glaze === i ? cream : ink)))
        + repeat(3, i => touch(i + 3, rect(241, 13 + 33 * i, 57, 32, print === i ? gold : '#ce9465')
          + at(269, -23 + i * 33, design(i, glaze), 'scale(.7)')))),
      options: glazes.map(([label], i) => ({ label, tone: glaze === i ? 'selected' : undefined }))
        .concat(prints.map((label, i) => ({ label, tone: print === i ? 'selected' : undefined })), [{ label: 'Fire pot', tone: 'gold' }]),
      columns: 3, status: `${glazes[glaze][0]} · ${prints[print]}`, progress: .9,
    }, i => {
      if (i === 6) {
        ctx.remember({ pot: [...shape, glaze, print] });
        return ctx.finish(1 - error() / 8, error() ? 'A free-form piece for your shelf.' : 'An exact fit for the mould.',
          `${glazes[glaze][0]} · ${prints[print]}`);
      }
      if (i < 3) glaze = i;
      else print = i - 3;
      decorate();
    });
  }
  shapeClay();
}

// Each sheet starts from the sum of the rows and columns that will press
// it perfectly. Never ask the player to solve an impossible arrangement.
function paper(ctx) {
  const fibres = ['Reed', 'Mulberry', 'Indigo'];
  const hues = ['#ffedbd', '#ffd7b1', '#b7bef2'];
  const make = () => ctx.shuffle([0, 1, ctx.mode === 'assisted' ? 1 : ctx.pick([1, 2])]);
  const rows = make(), cols = make();
  const wet = range(9, i => rows[Math.floor(i / 3)] + cols[i % 3]);
  const names = ['Row A', 'Row B', 'Row C', 'Col 1', 'Col 2', 'Col 3'];
  const covers = (j, i) => (j < 3 ? Math.floor(i / 3) : i % 3 + 3) === j;
  function press(fibre) {
    const dry = wet.filter(v => v === 0).length;
    const ready = wet.every(v => v <= 0);
    const cells = repeat(9, i => {
      const v = wet[i];
      return at(i % 3 * 36, Math.floor(i / 3) * 34,
        rect(69, 34, 35, 33, v < 0 ? rose : v ? '#8bcfe8' : hues[fibre], 2, '#a0694a')
        + (ready ? at(87, 51, design(fibre, 0), 'translate(0 -38) scale(.52)') : text(87, 56, v < 0 ? '×' : v, 16)));
    });
    const handles = repeat(6, i => {
      const x = i < 3 ? 48 : 87 + (i - 3) * 36, y = i < 3 ? 51 + i * 34 : 17;
      return touch(i, dot(x, y, 14, gold) + text(x, y + 5, 'ABC123'[i], 14));
    });
    const right = rect(189, 13, 119, 122, cream) + text(248, 34, fibres[fibre], 14)
      + text(248, 56, `${dry} / 9 ready`, 13, jade) + blossom(248, 84, 1.3)
      + text(248, 121, ready ? 'Ink is set' : 'Aim for zero', 12);
    const summary = range(3, i => 'ABC'[i] + ' ' + wet.slice(i * 3, i * 3 + 3).map(v => v < 0 ? '×' : v).join(' ')).join(' · ');
    show(ctx, {
      title: 'Kampong Glam paper press',
      prompt: ready ? 'Your print is dry. Lift the sheet to reveal the pattern.'
        : 'Press a row or column to remove one drop per square. Pressing a dry zero tears that square.',
      scene: scene(bench + cells + (ready ? '' : handles) + right),
      options: ready ? ['Lift sheet'] : names.map((label, j) => ({ label, disabled: !wet.some((v, i) => covers(j, i) && v > 0) })),
      columns: ready ? 1 : 3, status: ready ? `${dry}/9 squares intact` : summary, progress: wet.filter(v => v <= 0).length / 9,
    }, j => {
      if (ready) {
        ctx.remember({ sheet: fibre, intact: dry });
        return ctx.finish(dry / 9, `${dry} of 9 prints survived pressing.`, `${fibres[fibre]} · ${prints[fibre]}`);
      }
      wet.forEach((v, i) => { if (covers(j, i)) wet[i] = v - 1; });
      press(fibre);
    });
  }
  show(ctx, {
    title: 'Blend a sheet',
    prompt: 'Choose your pulp and watermark. Then use the press to draw out the water.',
    scene: scene(bench + repeat(3, i => touch(i, at(64 + 96 * i, 0, rect(-37, 24, 74, 97, hues[i])
      + design(i, 0) + text(0, 109, fibres[i]))))),
    options: fibres.map((label, i) => ({ label, detail: prints[i] })), columns: 3,
    status: ctx.data?.sheet != null ? `Last sheet · ${fibres[safe(ctx.data.sheet, 2)]} · ${safe(ctx.data.intact, 9)}/9 intact` : 'New sheet',
  }, press);
}

// Bit positions go clockwise from north. Trace a single thread from the
// west marker, crossing a boundary only if the ports agree on both sides.
const directions = [-3, 1, 3, -1];
const turn = tile => ((tile << 1) & 15) | (tile >> 3);
const direction = difference => 1 << directions.indexOf(difference);
const glyphNames = { 3: 'Up right', 5: 'Vertical', 6: 'Down right', 9: 'Up left', 10: 'Across', 12: 'Down left' };
function trace(board) {
  const lit = new Set();
  let at = 0, from = 8;
  while (!lit.has(at) && (board[at] & from)) {
    lit.add(at);
    const out = board[at] ^ from;
    if (out === 2 && at === 8) return { lit, linked: true };
    if ((out === 2 && at % 3 === 2) || (out === 8 && at % 3 === 0)) break;
    const diff = directions[Math.log2(out)];
    at += diff;
    from = direction(-diff);
  }
  return { lit, linked: false };
}

function enchanting(ctx) {
  const simple = [[0, 1, 2, 5, 8], [0, 3, 6, 7, 8], [0, 1, 4, 7, 8], [0, 3, 4, 5, 8]];
  const complex = [[0, 1, 2, 5, 4, 3, 6, 7, 8], [0, 3, 4, 1, 2, 5, 8], [0, 1, 4, 3, 6, 7, 8]];
  const path = ctx.pick(ctx.mode === 'assisted' ? simple : complex);
  const board = range(9, () => ctx.pick([3, 6, 9, 12, 5, 10]));
  let par = 0, moves = 0;
  // Scramble a known-good route. The first tile always needs a turn.
  path.forEach((cell, j) => {
    const a = j === 0 ? 8 : direction(path[j - 1] - cell);
    const b = j + 1 === path.length ? 2 : direction(path[j + 1] - cell);
    const solution = a | b;
    let tile = solution;
    let rotations = ctx.pick([0, 1, 2, 3]);
    while (rotations--) tile = turn(tile);
    if (cell === 0) while (tile & 8) tile = turn(tile);
    board[cell] = tile;
    while (tile !== solution) { tile = turn(tile); par++; }
  });
  const stone = ctx.pick(['Amber', 'Amethyst', 'Aquamarine']);
  const colour = { Amber: gold, Amethyst: '#d4aeff', Aquamarine: '#6befdd' }[stone];
  function draw() {
    const { lit, linked } = trace(board);
    const tiles = board.map((tile, i) => {
      const glow = lit.has(i) ? colour : '#8ea2c2';
      const x = 116 + i % 3 * 44, y = 30 + Math.floor(i / 3) * 44;
      const arms = repeat(4, j => tile & (1 << j)
        ? at(0, 0, line('M0 0V-22', 'none', glow, 6), `rotate(${90 * j})`) : '');
      const face = at(x, y, rect(-21, -21, 42, 42, '#3e506f', 8, lit.has(i) ? colour : ink) + arms
        + dot(0, 0, 9, glow) + text(0, 4, i + 1, 11));
      return linked ? face : touch(i, face);
    }).join('');
    const rune = c => line('M0 -20L18 -3L10 15L-9 15L-18 -3Z', c)
      + line('M-16 -3H16M-9 14L0 -3L10 14M-8 -4L0 -18L9 -4', 'none', '#fff9', 1.5);
    const art = line('M50 30H94', 'none', colour, 6) + at(52, 30, rune(colour))
      + line('M226 118H264', 'none', linked ? colour : '#8ea2c2', 6)
      + at(265, 118, rune(linked ? colour : '#8ea2c2')) + text(51, 67, 'Start →', 13, cream)
      + text(264, 82, 'Finish', 13, cream) + tiles;
    show(ctx, {
      title: `${stone} circuit`,
      prompt: linked ? 'Light reaches the last stone. Seal the pattern.'
        : 'Tap tiles to turn clockwise. Connect the glowing path from left of 1 to right of 9.',
      scene: scene(art, '#273853'), columns: linked ? 1 : 3,
      status: `${moves} turns · Aim for ${par} · ${lit.size} lit`, progress: linked ? 1 : lit.size / 10,
      options: linked ? ['Seal glyph'] : board.map((tile, i) => ({
        label: `${i + 1} · ${glyphNames[tile]}`, tone: lit.has(i) ? 'good' : undefined,
      })),
    }, i => {
      if (linked) return ctx.finish(Math.min(1, .55 + .45 * par / Math.max(1, moves)),
        `${lit.size} tiles lit in ${moves} turns.`, stone + ' glyph');
      board[i] = turn(board[i]);
      moves++;
      draw();
    });
  }
  draw();
}

function pulley(x, size, reverse, input) {
  const r = 15 + size * 6;
  const wheel = dot(0, 2, r + 1, ink) + dot(0, 0, r, input ? gold : mint)
    + repeatAround(8, line(`M0 ${-r + 3}v${r - 5}`, 'none', ink, 2.5))
    + dot(0, 0, 10, cream) + text(0, 4, size);
  const arrow = line('M-14 -5Q0 -15 14 -5L8 -5M14 -5L12 -11', 'none', ink, 2.5);
  return at(x, 72, wheel + at(0, r + 21, arrow, reverse ? 'scale(-1 1)' : ''));
}

// Tinker with a toy fan drive. All ratios use 12 turns as the input so
// even the smallest and largest pulleys give whole numbers on the dial.
function tinkering(ctx) {
  const jobs = ctx.shuffle([
    ['Kopitiam fan', 18, false], ['Toy carousel', 8, true],
    ['Market clock', 6, false], ['Paper roller', 24, true],
    ['Wind-up otter', 4, false], ['Music box', 36, true],
  ]).slice(0, ctx.mode === 'assisted' ? 1 : 2);
  let a = 1, b = 1, crossed = false, completed = 0, tests = 0;
  const spin = rev => rev ? 'anticlockwise' : 'clockwise';
  function draw(message) {
    const [name, goal, reverse] = jobs[completed], speed = 12 * a / b;
    const r = 15 + a * 6, s = (15 + b * 6) * (crossed ? -1 : 1);
    const path = `M84 ${72 - r}L236 ${72 - s}M84 ${72 + r}L236 ${72 + s}`;
    const belt = line(path, 'none', ink, 6) + line(path, 'none', wood, 2);
    const board = rect(10, 8, 300, 132, '#f3e6c3', 10, wood)
      + text(84, 26, 'Input · 12', 13) + text(236, 26, `Output · ${speed}`, 13)
      + belt + pulley(84, a, false, true) + pulley(236, b, crossed, false);
    show(ctx, {
      title: `Repair ${completed + 1} · ${name}`,
      prompt: `Aim for ${goal} turns ${spin(reverse)}. A larger input speeds it up. A larger output slows it down.`,
      scene: scene(board), columns: 3, status: message || `Now ${speed} turns ${spin(crossed)} · 12 × ${a} ÷ ${b}`,
      progress: completed / jobs.length,
      options: [{ label: `Input ${a}`, detail: 'Change size' }, { label: `Output ${b}`, detail: 'Change size' },
        { label: crossed ? 'Straighten' : 'Cross belt', detail: 'Reverse' }, { label: 'Crank', tone: 'gold' }],
    }, i => {
      if (i === 0) a = a % 3 + 1;
      if (i === 1) b = b % 3 + 1;
      if (i === 2) crossed = !crossed;
      if (i === 3) {
        tests++;
        if (speed !== goal) return draw(`${speed} turns · ${speed > goal ? 'Too quick' : 'Too slow'}. Try another pulley.`);
        if (reverse !== crossed) return draw('Correct speed. Reverse the belt to change direction.');
        if (++completed === jobs.length) return ctx.finish(.45 + .55 * completed / tests,
          `${completed} repaired in ${tests} test ${tests === 1 ? 'run' : 'runs'}.`, name);
      }
      draw();
    });
  }
  draw();
}

const activities = {
  crafting: jewellery, smithing: foundry, construction: home, fletching: lure,
  pottery, papermaking: paper, enchanting, tinkering,
};
export function start(ctx) {
  activities[ctx.skill](ctx);
}
