// These are turn-based practice counters. A shift never spends real stock or
// coins. The shared activity engine applies the result to ordinary training.
const ink = '#22304a', cream = '#fff8e7', mint = '#8fdcac', gold = '#ffd979', teal = '#1f4a4f', rose = '#f7a595';
const cap = n => Math.max(0, Math.min(1, n));
const tally = (ctx, key, max = 9999) => Math.max(0, Math.min(max, Number.isSafeInteger(ctx.data?.[key]) ? ctx.data[key] : 0));
const indices = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const svg = body => `<svg viewBox="0 0 320 148" aria-hidden="true" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="${cream}">${body}</svg>`;
const box = (x, y, w, h, fill, r = 7, line = ink) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${line}"/>`;
const dot = (x, y, r, fill, line = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${line}"/>`;
// Only internal names and numeric values enter this SVG.
const label = (x, y, text, size = 13, colour = ink) => `<text x="${x}" y="${y}" fill="${colour}" stroke="none" font-size="${size}" font-weight="900" text-anchor="middle">${text}</text>`;
const at = (x, y, drawing, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${drawing}</g>`;
const counter = (name, stripe = '#f5ad76') =>
  box(1, 1, 318, 146, '#addecf', 14) +
  indices(10, i => box(4 + i * 31, 2, 31, 27, i % 2 ? cream : stripe, 7)) +
  box(61, 3, 198, 24, teal, 10) + label(160, 20, name, 14, cream) +
  box(1, 99, 318, 48, '#e9b87e', 11) + box(1, 96, 318, 12, '#ffdb9a', 5);
const steam = (x, y) => at(x, y, `<path d="M-12 0q-6-5 0-11t0-10M0-3q-6-5 0-11t0-10M12 0q-6-5 0-11t0-10" fill="none" stroke="${cream}" stroke-width="4"/>`);
const face = (x, y, colour, happy, hat) => at(x, y,
  `<ellipse cy="21" rx="24" ry="5" stroke="none" fill="#4f375e" opacity=".2"/>
  <path d="M-22 11Q-23-25 0-26Q23-25 22 11Q19 22 0 22Q-19 22-22 11" fill="${cream}"/>
  <path d="M-21 12Q0 17 21 12Q18 24 0 24Q-18 24-21 12" fill="${colour}"/>
  <path d="M0-16v8m-4-4h8" fill="none" stroke-width="3"/>
  ${hat ? '<path d="M-19-14Q-12-36 7-29Q19-26 22-15Z" fill="' + colour + '"/><path d="M-21-14h47" stroke-width="4"/>' : ''}
  ${dot(-8, 0, 2.3, ink)}${dot(8, 0, 2.3, ink)}${dot(-13, 6, 3, '#fd9baf')}${dot(13, 6, 3, '#fd9baf')}
  <path d="${happy ? 'M-4 5Q0 13 4 5Z' : 'M-4 7Q0 4 4 7'}" fill="${rose}"/>`);
const bar = (x, y, w, ratio, tint = mint) => box(x, y, w, 10, teal, 5) +
  box(x + 2, y + 2, (w - 4) * cap(ratio), 6, tint, 3, 'none');

export function start(ctx) {
  const run = {
    cooking: cooking, hawkering: hawker, kopi_brewing: kopi, kueh_making: kueh,
    tea_blending: tea, herblore: herblore, firemaking: fire,
  }[ctx.skill];
  run(ctx);
}

const menus = [
  { name: 'Kampong Glam', shift: 'Breakfast', colour: mint,
    dishes: [['Kaya toast', 'kaya_toast'], ['Prata', 'roti_prata'], ['Kopi O', 'kopi_o']] },
  { name: 'Marina Bay', shift: 'Lunch', colour: gold,
    dishes: [['Laksa', 'laksa'], ['Chicken rice', 'chicken_rice'], ['Nasi lemak', 'nasi_lemak']] },
  { name: 'Changi Village', shift: 'Supper', colour: rose,
    dishes: [['Satay', 'satay'], ['Kway teow', 'char_kway_teow'], ['Teh tarik', 'teh_tarik']] },
];

// Both pans get heat every turn. The recipe generator distributes the
// extra heat between pans so that the two targets can be reached together.
function cooking(c) {
  const dishes = c.shuffle([menus[0].dishes[1], menus[1].dishes[1], menus[2].dishes[1], menus[1].dishes[0]]).slice(0, 2);
  const turns = c.mode === 'assisted' ? 4 : 5;
  const bonus = c.pick([0, 1]), goal = [turns + 1, turns + 1];
  goal[bonus] += c.pick([0, 1]);
  if (turns === 5) goal[1 - bonus] += c.pick([0, 1]);
  const heat = [0, 0];
  let last = -1, scorch = 0, t = 0;
  function pan(i) {
    const hot = i === last, extra = heat[i] > goal[i];
    return at(82 + i * 156, 72,
      (t ? steam(0, -9) : '') +
      `<path fill="${hot ? '#ef9142' : gold}" d="M-29 14Q-43 39 0 39Q39 40 30 17L13 24L0 12L-11 24Z"/>
      <path d="M-48 0L-62-10M48 0L62-10" stroke-width="7"/>
      <path d="M-51 2Q-46 28 0 28Q46 28 51 2Z" fill="#55677d"/>
      <ellipse rx="51" ry="12" fill="#3a495d"/>
      <ellipse rx="42" ry="9" fill="${extra ? '#8e543c' : i ? '#ffb459' : '#ffdf9f'}"/>
      ${indices(10, k => dot((k % 5 - 2) * 15 + (k % 2 ? 3 : -3), Math.floor(k / 5) * 9 - 5, 3, [mint, cream, rose][k % 3]))}` +
      box(-59, -38, 118, 21, hot ? gold : cream, 9) + label(0, -23, dishes[i][0]) +
      bar(-65, 42, 96, heat[i] / goal[i], extra ? rose : mint) + label(51, 52, heat[i] + '/' + goal[i]) +
      label(0, 69, t === turns ? (extra ? 'Too hot' : heat[i] === goal[i] ? 'Ready' : 'Too cool') : hot ? 'Stir next turn' : 'Simmering', 12));
  }
  function turn() {
    const ready = t === turns;
    c.show({
      title: 'Two woks, one flame',
      prompt: ready ? 'Both dishes go out together. Plate them for the lunch crowd.'
        : 'Match both heat targets in ' + (turns - t) + ' turns. High heat twice in a row on one pan scorches it.',
      scene: svg(counter('Wok hei · ' + t + '/' + turns, '#f49579') + pan(0) + pan(1)),
      status: dishes.map(([name], i) => name + ' ' + heat[i] + '/' + goal[i]).join(' · ') + (scorch ? ' · Scorched ×' + scorch : ''),
      progress: t / turns, columns: ready ? 1 : 2,
      options: ready ? [{ label: 'Plate both dishes', tone: 'good' }] : [
        ...dishes.map(([name, id], i) => ({ label: name, icon: c.icon(id, 29), detail: 'High +2 · Other +1', tone: last === i ? 'bad' : '' })),
        { label: 'Stir both', detail: '+1 each', tone: 'good' },
      ],
    }, i => {
      if (ready) {
        const off = Math.abs(heat[0] - goal[0]) + Math.abs(heat[1] - goal[1]);
        return c.finish(cap(1 - off * .18 - scorch * .16), off + scorch === 0
          ? 'Both dishes hit the counter piping hot, just as the lunch queue arrives.'
          : 'Off target by ' + off + ' heat points. Scorched turns · ' + scorch + '.', 'Wok hei duet');
      }
      if (i < 2 && i === last) scorch++;
      heat[0] += i === 0 ? 2 : 1;
      heat[1] += i === 1 ? 2 : 1;
      last = i;
      t++;
      turn();
    });
  }
  turn();
}

// Repeat business unlocks new practice stalls and a choice of helpers.
// These kitchens use a shift's own trays, separate from the live stall.
function hawker(c) {
  const regulars = tally(c, 'regulars');
  const thresholds = [0, 4, 10];
  const guests = ['Uncle Tan', 'Mei', 'Aunty Jo', 'Arif', 'Siti', 'Jia Hui'];
  let menu;
  function open(i) {
    menu = menus[i];
    if (regulars < 2) return shift(null);
    c.show({
      title: 'Pick your assistant',
      scene: svg(counter(menu.name, menu.colour) + face(97, 67, gold, true, true) + face(223, 67, mint, true) +
        label(97, 130, 'Ah Seng · Cook') + label(223, 130, 'Priya · Host')),
      prompt: 'Your regulars have spread the word. Choose a helper for this practice shift.',
      options: [{ label: 'Ah Seng', detail: 'One extra dish ready' }, { label: 'Priya', detail: 'One more turn of patience' }],
    }, shift);
  }
  function shift(helper) {
    const stock = [0, 0, 0];
    stock[Math.floor(c.rand() * 3)]++;
    if (helper === 0) stock[stock.indexOf(0)]++;
    const names = c.shuffle(guests);
    if (regulars >= 4) names[1] = 'Reviewer';
    const patrons = c.shuffle([0, 1, 2]).map((slot, i) => ({
      name: names[i], dish: slot, wait: 2 + 2 * i + (helper === 1 ? 1 : 0) + (c.mode === 'assisted' ? 1 : 0),
      served: false, happy: false,
    }));
    const queue = c.shuffle(patrons);
    let served = 0, happy = 0, message = 'Serve the shortest wait first.';
    function turn() {
      const people = queue.map(({ name, wait, served, happy, dish }, j) => at(56 + j * 104, 0,
        face(0, 64, [gold, mint, rose][dish], served ? happy : wait > 1, dish === 1) +
        box(-47, 84, 94, 21, served ? happy ? mint : rose : cream, 8) +
        label(0, 99, name, 12) + label(0, 121, menu.dishes[dish][0], 12) +
        label(0, 138, served ? happy ? 'Served!' : 'Late' : wait > 0 ? wait + ' turns' : 'Waiting…', 12, wait < 2 && !served ? '#873b2f' : ink))).join('');
      c.show({
        title: menu.name + ' · ' + menu.shift,
        prompt: 'Prep a dish, then serve its customer before patience runs out. Each tap takes one turn.',
        scene: svg(counter(menu.shift + ' rush', menu.colour) + people),
        progress: served / 3, status: message, columns: 3,
        options: [
          ...queue.map(p => ({
            label: p.served ? 'Served' : p.name, detail: p.served ? '' : menu.dishes[p.dish][0] + ' · ' + Math.max(0, p.wait),
            disabled: p.served || !stock[p.dish], tone: p.served ? '' : 'good',
          })),
          ...menu.dishes.map(([name, id], dish) => ({
            label: name, icon: c.icon(id, 25), detail: stock[dish] ? 'Ready' : 'Prep',
            disabled: stock[dish] > 0 || queue.some(p => p.dish === dish && p.served),
          })),
        ],
      }, i => {
        if (i >= 3) {
          stock[i - 3] = 1;
          message = menu.dishes[i - 3][0] + ' ready. Tap the customer to serve.';
        } else {
          const p = queue[i];
          p.served = true;
          served++;
          p.happy = p.wait > 0;
          if (p.happy) happy++;
          message = p.name + (p.happy ? ' · “Shiok! I’ll be back.”' : ' · “Can faster next time?”');
        }
        for (const p of queue) if (!p.served) p.wait--;
        if (served < 3) return turn();
        const visits = Math.min(9999, regulars + happy);
        c.remember({ regulars: visits });
        const news = [[2, 'Helpers'], [4, menus[1].name], [10, menus[2].name]].filter(([n]) => regulars < n && n <= visits);
        c.finish(happy / 3, happy + ' of 3 served on time. ' + (news.length ? news.map(x => x[1]).join(' and ') + ' unlocked!' : visits + ' regular visits.'), menu.name + ' rush');
      });
    }
    turn();
  }
  c.show({
    title: 'The neighbourhood stall',
    scene: svg(counter('Hawker trail') + face(68, 65, '#ed9bd0', true) + face(160, 65, gold, true, true) +
      face(252, 65, mint, true) + label(160, 130, regulars + ' regular visits · ' + thresholds.filter(n => n <= regulars).length + ' of 3 stalls')),
    prompt: 'Win repeat visits by serving on time. Two visits unlock helpers. Practice uses no ingredients or coins.',
    columns: 1,
    options: menus.map((m, i) => ({
      label: m.name, detail: regulars < thresholds[i] ? 'Opens at ' + thresholds[i] + ' visits' : m.shift + ' rush',
      icon: c.icon(m.dishes[0][1]), disabled: regulars < thresholds[i],
    })),
  }, open);
}


// Kopi codes are assembled from what the customer actually ordered.
// Condensed milk already sweetens plain kopi. C and O take sugar separately.
function kopi(c) {
  const guest = c.pick(['Uncle Tan', 'Aunty Lee', 'Siti', 'Kai', 'Dr Lim']);
  const milk = c.pick([0, 1, 2]);
  const order = [c.pick([0, 1]), milk, milk === 0 ? 0 : c.pick([0, 1, 2, 3]), c.pick([0, 1]), c.pick([0, 1])];
  const name = ['Kopi', ['', 'C', 'O'][milk], order[0] ? 'gao' : '', milk ? ['kosong', 'siew dai', '', 'gah dai'][order[2]] : '',
    order[3] ? 'peng' : ''].filter(Boolean).join(' ');
  const ticket = name + (order[4] ? ' · Dabao' : ' · Having here');
  const pours = [
    ['How strong?', ['Regular', 'Extra strong'], 'Gao means strong.'],
    ['Choose milk', ['Condensed', 'Evaporated', 'No milk'], 'C uses evaporated milk. O is black. Plain kopi takes condensed milk.'],
    ['How much sugar?', ['None', 'Less', 'Standard', 'Extra'], 'Kosong means none, siew dai means less, gah dai means extra. Condensed milk needs no added sugar.'],
    ['Serve hot or cold?', ['Hot', 'Iced'], 'Peng means iced.'],
    ['Pack the drink', ['Cup', 'Takeaway bag'], 'Dabao means takeaway.'],
  ];
  const mistakes = [], brew = [];
  const visits = tally(c, 'kopiOrders');
  function pour() {
    const round = brew.length, [question, labels, clue] = pours[round];
    const shade = round < 2 ? (brew[0] ? '#512d31' : '#864939') : ['#d89662', '#b57345', '#592e28'][brew[1]];
    const mug = at(226, 81, `
      <ellipse cy="37" rx="60" ry="10" fill="#efe4c6"/>
      <path d="M34-9Q70-16 56 10Q51 23 33 20" fill="none" stroke-width="9"/>
      <path d="M34-9Q70-16 56 10Q51 23 33 20" fill="none" stroke="${cream}" stroke-width="5"/>
      <path d="M-39-18Q-38 26-20 32H19Q36 29 39-18Z"/>
      <path d="M-29 4Q0 14 29 4" fill="none" stroke="#639b87" stroke-width="5"/>
      <ellipse cy="-18" rx="39" ry="12"/>
      <ellipse cy="-16" rx="34" ry="9" fill="${round ? shade : '#ebdfc8'}" stroke="none"/>
      ${round >= 2 && brew[1] !== 2 ? '<path d="M-18-17q9-8 26 0t17-1" stroke="#ffe4a5" fill="none" stroke-width="3"/>' : ''}
      ${brew[3] === 1 ? indices(3, k => box(-22 + k * 15, -25 + (k % 2) * 5, 12, 12, '#d9f4ff', 3, '#76aaca')) : round ? steam(0, -28) : ''}
      ${indices(brew[2] || 0, i => box(-47 + 13 * i, 30, 11, 10, cream, 3))}
    `);
    c.show({
      title: guest + '’s order',
      scene: svg(counter('Kopitiam · ' + (round + 1) + '/5') + face(75, 65, gold, true, true) + mug + label(150, 137, ticket, 14)),
      prompt: '“' + ticket + ', please!” ' + question,
      options: labels.map((text, i) => ({ label: text, tone: c.mode === 'assisted' && order[round] === i ? 'good' : '' })),
      columns: labels.length === 3 ? 3 : 2, status: clue, progress: round / 5,
    }, i => {
      brew.push(i);
      if (i !== order[round]) mistakes.push(labels[order[round]].toLowerCase());
      if (brew.length < 5) return pour();
      if (!mistakes.length) c.remember({ kopiOrders: Math.min(9999, visits + 1) });
      c.finish((5 - mistakes.length) / 5, !mistakes.length
        ? guest + ' gives you a thumbs up. Perfect orders · ' + Math.min(9999, visits + 1)
        : 'Next time try ' + mistakes.join(', ') + ' for this order.', name);
    });
  }
  pour();
}

// The target is a cross-section through a lapis mould. Each dash on the
// steamer is one unit of time. An early lift leaves the centre soft.
const batters = [
  ['Pandan', 'garden_pandan', '#83cf91'], ['Rice', 'glutinous_rice', '#fff8e7'],
  ['Roselle', 'roselle_calyx', '#f293aa'], ['Blue pea', 'butterfly_pea', '#a6adf5'],
];
const moulds = ['Square', 'Round', 'Diamond'];
function stack(x, shape, layers, ticks) {
  const r = [2, 18, 4][shape], w = [43, 38, 37][shape];
  const base = `<ellipse cy="9" rx="58" ry="9" fill="#599a6c"/>
    <path d="M-51 9H52M0 9l24 7M-15 9l28-6" fill="none" stroke="#a5d483"/>`;
  const side = layers.map((j, i) => {
    const colour = batters[j][2], y = -i * 10;
    if (shape === 2) return `<path d="M-47 ${y - 10}l47 8 47-8v10L0 ${y + 8}l-47-8Z" fill="${colour}"/>`;
    return box(-w, y - 11, w * 2, 12, colour, r);
  }).join('');
  const top = layers.length ? at(0, -layers.length * 10,
    `<path d="${['M-43 0l19-10h67L26 0Z', 'M-37 2q0-15 37-15t37 15Q0 10-37 2Z', 'M-47 0L0-9L47 0L0 8Z'][shape]}" fill="${batters[layers.at(-1)][2]}"/>`) : '';
  return at(x, 98, base + side + top + (ticks ? at(53, -layers.length * 10 + 10, steam(0, 0), .65) : ''));
}
function kueh(c) {
  const shape = c.pick([0, 1, 2]);
  const n = c.mode === 'assisted' ? 4 : 6;
  const pattern = [];
  for (let i = 0; i < n; i++) pattern.push(c.pick([0, 1, 2, 3].filter(k => k !== pattern[i - 1])));
  const layers = [], steamGoal = n + c.pick([1, 2, 3]);
  let mould = null, ticks = 0;
  function draw() {
    const steaming = layers.length === n;
    const prompt = mould === null ? 'Choose a ' + moulds[shape].toLowerCase() + ' mould for the order.'
      : steaming ? 'Steam to ' + steamGoal + ' units, then lift the lid. The heat is at ' + ticks + '.'
        : 'Match the sample from bottom to top. Pour layer ' + (layers.length + 1) + ' of ' + n + '.';
    const options = mould === null ? moulds : steaming ? [
      { label: 'Gentle steam', detail: '+1' }, { label: 'High steam', detail: '+3' },
      { label: 'Lift lid', tone: ticks === steamGoal ? 'good' : '', disabled: !ticks },
    ] : batters.map(([label, item], i) => ({ label, icon: c.icon(item, 28), tone: c.mode === 'assisted' && pattern[layers.length] === i ? 'good' : '' }));
    c.show({
      title: 'Rainbow kueh lapis', prompt, columns: options.length === 4 ? 2 : 3,
      scene: svg(counter('Kampong Glam · Lapis', '#f6a6b4') + stack(84, shape, pattern) + stack(236, mould ?? 0, layers, ticks) +
        label(84, 132, 'Sample') + (steaming ? bar(178, 120, 116, ticks / steamGoal) + label(236, 143, ticks + '/' + steamGoal, 11) : label(236, 132, 'Your tray'))),
      status: steaming ? moulds[mould] + ' tray · ' + n + ' layers' : 'Bottom up · ' + pattern.map(i => batters[i][0]).join(' · '),
      progress: (layers.length + Math.min(steamGoal, ticks)) / (n + steamGoal),
      options,
    }, i => {
      if (mould === null) mould = i;
      else if (!steaming) layers.push(i);
      else if (i !== 2) ticks += i === 0 ? 1 : 3;
      if (steaming && (i === 2 || ticks > steamGoal)) {
        const right = layers.filter((k, j) => k === pattern[j]).length;
        const match = right + Number(mould === shape) + Number(ticks === steamGoal);
        const verdict = ticks === steamGoal ? 'Steamed just right' : ticks < steamGoal ? 'Too soft' : 'Oversteamed';
        return c.finish(match / (n + 2), verdict + '. ' + right + ' of ' + n + ' layers match. ' +
          (mould === shape ? 'The mould fits.' : 'The order needed a ' + moulds[shape].toLowerCase() + ' mould.'), moulds[mould] + ' lapis');
      }
      draw();
    });
  }
  draw();
}


// Scoop effects are deliberately small whole numbers so the four gauges
// can be read without a legend. The recipe book stores only discovery bits.
const scoops = [
  ['Honey', 'wildflower_honey', [2, 0, 0, 1], 'Sweet +2 · Body +1'],
  ['Mint', 'wild_mint', [0, 1, 1, 0], 'Bitter +1 · Scent +1'],
  ['Jasmine', 'moon_jasmine', [0, 0, 2, 0], 'Scent +2'],
  ['Roselle', 'roselle_calyx', [0, 1, 0, 2], 'Bitter +1 · Body +2'],
  ['Pandan', 'garden_pandan', [1, 0, 1, 0], 'Sweet +1 · Scent +1'],
];
const teas = [
  ['Garden dew', [1, 2, 2, 4]], ['Swan Lake', [0, 1, 3, 3]],
  ['Orchard gold', [0, 0, 2, 4]], ['Wild rose', [2, 3, 3, 4]],
  ['Mint cloud', [1, 1, 1, 2]], ['Ubin sunset', [0, 3, 4, 4]],
  ['Jasmine silk', [0, 2, 2, 3]], ['Merlion mist', [0, 1, 2, 3]],
];
const taste = layers => [0, 1, 2, 3].map(i => layers.reduce((sum, j) => sum + scoops[j][2][i], 0));
function tea(c) {
  const book = tally(c, 'teaBook', 255);
  const available = teas.map((_, i) => i), missing = available.filter(i => !(book & (1 << i)));
  const id = c.pick(missing.length ? missing : available);
  const [name, recipe] = teas[id], target = taste(recipe), picked = [];
  const axis = ['Sweet', 'Bitter', 'Scent', 'Body'];
  function steep() {
    const current = taste(picked);
    const readings = axis.map((a, i) => a + ' ' + current[i] + '/' + target[i]);
    const gauges = current.map((value, i) => at(10, 42 + i * 23, label(29, 5, axis[i]) +
      bar(63, -6, 176, value / 8, value > target[i] ? rose : value === target[i] ? mint : gold) +
      at(65 + 172 * target[i] / 8, 0, '<path d="M-5-11h10L0-4Z" fill="#ffe390"/><path d="M0-4V6" stroke="#fff8e7"/>') +
      label(273, 5, value + ' / ' + target[i], 14))).join('');
    const ready = picked.length === 4;
    const known = book & (1 << id);
    const hint = known || c.mode === 'assisted' ? 'House blend · ' + recipe.map(j => scoops[j][0]).join(' · ') :
      'Your pot · ' + (picked.length ? picked.map(j => scoops[j][0]).join(' · ') : 'Empty');
    const options = ready ? [{ label: 'Serve ' + name, tone: 'good', icon: c.icon('roselle_tea', 30) }] :
      scoops.map(([label, item, , detail]) => ({ label, detail, icon: c.icon(item, 26) }));
    options.push({ label: 'Undo scoop', disabled: !picked.length });
    c.show({
      title: name + ' · ' + (8 - missing.length) + '/8 recipes',
      prompt: 'Blend four scoops to match every mark. ' + readings.join(' · '),
      scene: svg(box(1, 1, 318, 146, '#faedd4', 13) + box(2, 2, 316, 24, teal, 10) +
        label(160, 19, 'Tea counter · ' + picked.length + '/4 scoops', 14, cream) + gauges +
        indices(4, j => dot(127 + j * 22, 132, 7, ['#ffcc61', '#8fdcac', '#f2e9fb', '#f390a7', '#d8e274'][picked[j]] || cream, ink))),
      status: hint, progress: picked.length / 4, options, columns: 2,
    }, i => {
      if (i === options.length - 1) picked.pop();
      else if (ready) {
        const error = current.reduce((sum, v, j) => sum + Math.abs(v - target[j]), 0);
        if (!error) c.remember({ teaBook: book | (1 << id) });
        return c.finish(cap(1 - error / 12), error ? 'The customer wanted ' + recipe.map(j => scoops[j][0]).join(', ') + '.'
          : (known ? 'A perfect repeat.' : 'House blend discovered!') + ' ' + name + ' · ' + (8 - missing.length + (known ? 0 : 1)) + '/8 blends.', name);
      } else picked.push(i);
      steep();
    });
  }
  steep();
}

// Each herb reacts with the hot infusion. Reveal its shift and steep time,
// then let the player order the additions to stay within the heat budget.
const herbs = [
  ['Sun root', 'ginseng', 3, -1, 2], ['Moon petal', 'moon_jasmine', 2, -1, 1],
  ['Star leaf', 'sireh_leaf', 1, 2, 1], ['Glade ginger', 'glade_ginger', 2, 1, 2],
  ['Dawn lily', 'dawn_lily', 3, -2, 1], ['Mist flower', 'butterfly_pea', 1, 1, 2],
];
const elixirs = [
  ['Golden hour', '#ffc857', [0, 1, 2]], ['Dawn chorus', '#ec92a6', [4, 5, 3]],
  ['Rain tree', '#7cce96', [3, 4, 2]], ['Tidal glass', '#7cdbf0', [5, 1, 2]],
  ['Orchid moon', '#b79ce9', [1, 5, 3]], ['Last light', '#edaa88', [2, 0, 3]],
];
const signed = n => n > 0 ? '+' + n : String(n);
function herblore(c) {
  const book = tally(c, 'elixirs', 63), missing = elixirs.map((_, i) => i).filter(i => !(book & (1 << i)));
  const id = missing.length ? c.pick(missing) : Math.floor(c.rand() * elixirs.length);
  const [name, tint, solution] = elixirs[id], cards = c.shuffle(solution);
  const time = solution.reduce((n, j) => n + herbs[j][4], 0);
  let heat = herbs[solution[0]][2], mistakes = 0, steeped = 0;
  const used = [];
  function draw() {
    const scene = svg(counter('Apothecary · ' + (6 - missing.length) + '/6') +
      at(80, 72, `<path d="M-19-38h38V-18Q66 13 29 51Q1 64-29 51Q-66 13-19-18Z" fill="#f6ffff"/>
        <path d="M-35 5Q-18 0 0 5T35 5Q46 27 23 46Q0 55-23 46Q-46 27-35 5" fill="${tint}"/>
        ${indices(4 + used.length, j => dot((j % 3 - 1) * 15, 41 - j * 7, 2 + j % 4, cream))}
        ${box(-25, -38, 50, 10, '#98dbee')}
        <path d="M-12-16Q-32 0-31 14" fill="none" stroke-width="4" stroke="#bedde7"/>`) +
      box(145, 37, 159, 89, cream, 11) + label(224, 55, 'Heat · ' + heat + '/3', 15) +
      indices(3, i => box(164 + i * 42, 63, 36, 13, i < heat ? '#ffa970' : '#e7dfd6', 5)) +
      label(224, 96, 'Infusion · ' + steeped + '/' + time) + bar(165, 104, 118, steeped / time));
    const options = cards.map(i => {
      const [label, item, need, shift, beats] = herbs[i];
      return { label, icon: c.icon(item, 25), detail: 'Heat ' + need + ' → ' + (need + shift) + ' · ' + beats + ' beats',
        disabled: used.includes(i), tone: c.mode === 'assisted' && heat === need ? 'good' : '' };
    });
    options.push({ label: 'Undo herb', disabled: !used.length });
    c.show({
      title: name + ' elixir',
      prompt: 'Heat ' + heat + ' · Infusion ' + steeped + '/' + time + '. Use all three herbs at their starting heat. Each changes the heat for the next.',
      scene, options, columns: 2, progress: used.length / 3,
      status: (mistakes ? 'Heat misses · ' + mistakes + '/3. ' : '') +
        (used.length ? used.map(j => herbs[j][0]).join(' → ') : 'Find the chain. Undo a step if the next herb needs a different heat.'),
    }, i => {
      if (i === 3) {
        const j = used.pop();
        heat = herbs[j][2];
        steeped -= herbs[j][4];
      } else {
        const j = cards[i], [, , need, shift, beats] = herbs[j];
        if (need !== heat) {
          mistakes++;
          if (mistakes >= 3) return c.finish(used.length / 5, 'The vapour escaped. Try ' + solution.map(j => herbs[j][0]).join(' → ') + '.', name);
          return draw();
        }
        used.push(j);
        heat += shift;
        steeped += beats;
      }
      if (used.length < 3) return draw();
      const hold = c.pick([1, 2, 3]);
      c.show({
        title: 'Seal the ' + name + ' elixir',
        prompt: 'The herbs have infused for ' + steeped + ' beats. Finish at ' + (steeped + hold) + ' for a stable brew.',
        scene: svg(counter(name) + indices(3, i => at(73 + i * 87, 68,
          `<path d="M-10-25h20V-7Q34 13 16 29Q0 38-16 29Q-34 13-10-7Z" fill="${tint}"/>
          ${box(-12, -31, 24, 9, '#dca65e', 2)}${dot(-7, 6, 5, cream)}${label(0, 59, '+' + (i + 1))}`))),
        status: 'Bottle at the right moment to register this variant.', columns: 3,
        options: ['+1 beat', '+2 beats', '+3 beats'], progress: .9,
      }, n => {
        const stable = n + 1 === hold;
        if (stable) c.remember({ elixirs: book | (1 << id) });
        c.finish(cap((stable ? 1 : .65) - mistakes * .12), stable ? name + ' registered in the apothecary book.' : 'The mixture settled at the wrong moment.', name);
      });
    });
  }
  draw();
}


// The weather forecast advances on input. Staying on either mark always
// leaves a valid move for the next forecast, even during a downpour.
const hearths = [
  ['Embers', 'East Coast Park', 2, '#fe9869'],
  ['Camp supper', 'Pulau Ubin', 4, gold],
  ['Bonfire', 'Pasir Ris', 6, rose],
];
const conditions = [['Sea breeze', -1], ['Downpour', -2], ['Still air', 0], ['Strong gust', 1]];
const tending = [['Bank the coals', -1], ['Hold steady', 0], ['Add twigs', 1], ['Add log', 2]];
function fire(c) {
  const mastered = tally(c, 'hearths', 7);
  const sky = box(1, 1, 318, 146, '#303e64', 13) +
    indices(15, i => dot(15 + i * 20, 8 + i * i * 7 % 60, i % 3 ? 1.2 : 2, cream)) +
    dot(41, 26, 16, '#fff2ba') + dot(48, 21, 14, '#303e64') +
    '<path d="M2 75Q34 64 83 76T173 69T318 71V132Q318 147 304 147H16Q2 147 2 132Z" fill="#275869"/>' +
    '<path d="M8 83h26m11 6h34m-52 9h21m51-16h24m16 9h75m38-8h51" stroke="#84bec9"/>' +
    '<path d="M2 109Q64 98 117 106T211 106T318 109V132Q318 147 304 147H16Q2 147 2 132Z" fill="#e9bb85"/>';
  function flame(x, y, heat) {
    return at(x, y,
      '<ellipse cy="5" rx="42" ry="7" stroke="none" fill="#915a42"/>' +
      '<path d="M-25-4L25 5M-24 5L25-4" stroke-width="11"/><path d="M-25-4L25 5M-24 5L25-4" stroke="#a16848" stroke-width="7"/>' +
      dot(-23, 5, 4, '#efbb85', ink) + dot(23, 5, 4, '#efbb85', ink) +
      at(0, -4, '<path d="M-22-4Q-32-19-18-41Q-20-29-11-24Q-15-44 6-61Q0-43 14-30Q22-23 23-39Q39-12 20-3Q0 6-22-4Z" fill="#fa7844"/>' +
        '<path d="M-11-3Q-16-13 0-35Q0-24 9-20Q18-14 11-3Q5 4-11-3Z" fill="#ffdf74" stroke="none"/>',
      .4 + heat / 12));
  }
  function tend(id) {
    const [name, location, low, colour] = hearths[id], high = low + 1;
    const rounds = c.mode === 'assisted' ? 4 : 6;
    const forecast = Array.from({ length: rounds }, () => c.pick(conditions));
    let heat = low, turn = 0, hits = 0;
    function draw() {
      const [weather, wind] = forecast[turn];
      const change = n => Math.min(8, Math.max(0, heat + wind + n));
      const warm = value => value === low || value === high;
      const options = tending.map(([label, delta]) => ({
        label, detail: signed(delta) + ' heat' + (c.mode === 'assisted' ? ' → ' + change(delta) : ''),
        tone: c.mode === 'assisted' && warm(change(delta)) ? 'good' : '',
      }));
      const next = forecast[turn + 1];
      c.show({
        title: location + ' · ' + name,
        prompt: 'Keep heat at ' + low + ' or ' + high + '. Current heat ' + heat + '. ' + weather + ' (' + signed(wind) + ') and your move apply together.',
        status: hits + ' on target in ' + turn + ' turns. ' + (next ? 'Up next · ' + next[0] + ' ' + signed(next[1]) : 'Final turn!'),
        scene: svg(sky +
          (wind === -2 ? indices(13, i => at(16 + 8 * i, 20 + (i * 23 % 65), '<path d="M0 0l-3 8" stroke="#8fd7f4"/>')) : '') +
          flame(71, 110, heat) + label(71, 139, 'Heat · ' + heat, 15) +
          box(129, 14, 179, 65, cream, 12) + label(218, 35, weather + ' · ' + signed(wind), 14) +
          box(145, 43, 146, 24, colour, 9) + label(218, 60, 'Target · ' + low + ' to ' + high) +
          indices(9, k => at(143 + 18.8 * k, 104,
            box(-9, -8, 18, 25, warm(k) ? mint : '#fff1dc', 4) + label(0, 10, k) +
            (k === heat ? '<path d="M-7-18H7L0-9Z" fill="#ffc65b"/>' : ''))) +
          bar(136, 130, 165, hits / rounds)),
        options, columns: 2, progress: turn / rounds,
      }, i => {
        heat = change(tending[i][1]);
        if (warm(heat)) hits++;
        if (++turn < rounds) return draw();
        if (hits === rounds) c.remember({ hearths: mastered | (1 << id) });
        c.finish(hits / rounds, 'Held the right heat for ' + hits + ' of ' + rounds + ' turns. ' +
          (hits === rounds ? location + ' mastered!' : 'Add the forecast and your move to the current heat.'), location + ' · ' + name);
      });
    }
    draw();
  }
  c.show({
    title: 'A night by the sea',
    prompt: 'Choose a campsite. Keep the fire in range every turn to master it. The tide waits for your tap.',
    scene: svg(sky + flame(58, 110, 2) + flame(160, 110, 4) + flame(262, 110, 6) +
      indices(3, i => label(58 + 102 * i, 138, hearths[i][0]))),
    columns: 1, options: hearths.map(([name, place, low], i) => ({
      label: place, detail: name + ' · Heat ' + low + '–' + (low + 1) + (mastered & (1 << i) ? ' · Mastered' : ''),
      tone: mastered & (1 << i) ? 'gold' : '',
    })),
  }, tend);
}

