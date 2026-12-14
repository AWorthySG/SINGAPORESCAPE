// Island performances, field trips and design workshops. All the pictures are
// still between turns. We only schedule notes when the player asks for a replay.
const INK = '#22304a', CREAM = '#fff2da', GOLD = '#ffd979', JADE = '#1b5e5d', CORAL = '#fb9181';
const picture = (art, backdrop = CREAM) => `<svg viewBox="0 0 320 148" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
    fill="${CREAM}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect width="320" height="148" fill="${backdrop}" stroke="none"/>${art}</svg>`;
const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const label = (x, y, text, colour = INK, size = 12) =>
  `<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="${colour}" font-size="${size}" font-weight="900">${text}</text>`;
const bounded = (value, min, max) => Math.min(max, Math.max(min, value));
const index = (n, count) => Number.isInteger(n) && n >= 0 && n < count ? n : 0;
const skyline = `<g stroke="#548898" fill="#9ed6d5">
  <path d="M0 124V98H14V91H19V85H26V91H32V111H46V95H61V107H78V99H90V119H158V113H195V98H204V90H219V110H235V102H248V95H268V99H286V114H305V88H320V124Z"/>
  <path d="M104 124L112 89H121L128 124M132 124L136 89H146L153 124M159 124L161 89H170L178 124" fill="#83b9ce"/>
  <path d="M96 84Q139 78 192 84Q184 95 107 91Z" fill="#d3eee2"/>
  <path d="M264 124L274 89L284 124"/><circle cx="274" cy="89" r="23" fill="none"/>
  ${many(8, i => `<g transform="rotate(${i * 45} 274 89)"><path d="M274 89V66"/><circle cx="274" cy="66" r="2.7" fill="${CREAM}"/></g>`)}
  <path d="M0 124H320V148H0" fill="#5cb9c2"/><path d="M11 133H74M91 138H128M204 133H234M260 141H300" stroke="#fff2da"/>
</g>`;
const star = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${GOLD}" d="M0 -10L3 -4L10 -3L5 2L6 9L0 6L-6 9L-5 2L-10 -3L-3 -4Z"/>`;

// A slider for tail trim and a single steering impulse per gate. Generate
// the next gate from the real kite position, so every missed ring is recoverable.
function wau(ctx) {
  const wings = [['Hibiscus', CORAL, '#ae3861'], ['Lagoon', '#68dcca', JADE], ['Saffron', GOLD, '#c75a26']];
  const styles = ['Short', 'Even', 'Long'];
  const gates = ctx.mode === 'assisted' ? 3 : 5;
  const y = h => 122 - h * 19;
  let colour = index(ctx.data?.wing, 3), tail = index(ctx.data?.trim, 3);
  let height = 3, wind, target, passed = 0, step = 0, last = '';
  const kite = (x, top, size) => `<g transform="translate(${x} ${top}) scale(${size})">
    <path d="M0 18Q15 24 3 ${29 + tail * 4}T8 ${38 + tail * 6}" fill="none" stroke="${wings[colour][2]}"/>
    <path d="M-27 1Q-12 -13 -5 -12Q0 -30 5 -12Q12 -13 27 1Q19 10 4 5L16 15Q0 25 -16 15L-4 5Q-19 10 -27 1Z" fill="${wings[colour][1]}"/>
    <path d="M-21 1Q-9 -5 0 -12Q9 -5 21 1Q7 5 0 16Q-7 5 -21 1Z" fill="${wings[colour][2]}" stroke-width="1"/>
    ${star(0, 0, 7)}</g>`;
  function advance() {
    wind = ctx.pick([-1, 0, 1]);
    const drift = height + wind;
    target = ctx.pick([1, 2, 3, 4, 5].filter(v => v !== height && Math.abs(v - drift) <= 2));
    steer();
  }
  function steer() {
    const drift = height + wind + 1 - tail;
    const action = ['Rise', 'Glide', 'Dip'];
    const ring = y(target);
    const stepSize = 228 / gates, x = 39 + stepSize * step;
    const sky = `${skyline}<circle cx="277" cy="27" r="18" fill="#fff1b3" stroke="none"/>
      ${many(5, i => `<path d="M23 ${y(i+1)}H302" stroke="#5099a8" stroke-dasharray="2 6" stroke-width="1"/>${label(12, y(i+1)+4, i+1)}`)}
      <path d="M7 144Q${x/2} 127 ${x} ${y(height)}" fill="none"/>
      ${kite(x, y(height), .73)}
      <ellipse cx="${x+stepSize}" cy="${ring}" rx="12" ry="15" fill="#fff2da" stroke="${JADE}" stroke-width="5"/>
      <ellipse cx="${x+stepSize}" cy="${ring}" rx="12" ry="15" fill="none" stroke="${GOLD}" stroke-width="2.5"/>
      ${label(x + stepSize, ring + 4, target)}
      <rect x="81" y="121" width="158" height="23" rx="11"/>${label(160, 137, `Wind ${wind > 0 ? '+1' : wind}     Tail ${tail === 0 ? '+1' : 1 - tail}`)}`;
    ctx.show({
      title: `Marina Barrage · Ring ${step + 1} of ${gates}`,
      prompt: `From height ${height}, land on ${target}. Adjust your tail freely, then steer once. Rise adds 1, Dip takes 1 away.`,
      scene: picture(sky, '#c0edf6'), progress: step / gates, columns: 3,
      status: `${last} Wind and tail take you to ${drift} before you steer.`.trim(),
      options: [
        ...styles.map((s, i) => ({ label: s, detail: ['Tail +1', 'Tail 0', 'Tail −1'][i], tone: tail === i ? 'selected' : undefined })),
        ...action.map((label, i) => ({ label, detail: ctx.mode === 'assisted' ? `To ${drift + 1 - i}` : ['+1', '0', '−1'][i], tone: 'gold' })),
      ],
    }, i => {
      if (i < 3) { tail = i; steer(); return; }
      const destination = drift + 4 - i;
      height = bounded(destination, 1, 5);
      if (destination === target) { passed++; last = 'Through!'; } else last = 'Wide of the ring.';
      if (++step < gates) return advance();
      ctx.remember({ wing: colour, trim: tail });
      ctx.finish(passed / gates, `${last} You cleared ${passed} of ${gates} rings. Your ${styles[tail].toLowerCase()} tail is saved for the next flight.`, `${wings[colour][0]} wau`);
    });
  }
  function design() {
    ctx.show({ title: 'Cut your wau', prompt: 'Pick a wing colour for the Marina Barrage course. A short tail lifts the kite and a long tail pulls it down.',
      scene: picture(`${skyline}${kite(160, 52, 1.85)}`, '#c0edf6'), columns: 3,
      options: [...wings.map(([label], i) => ({ label, tone: i === colour ? 'selected' : undefined })), { label: 'Launch', tone: 'gold' }],
      status: `${wings[colour][0]} wings · ${styles[tail]} tail · ${gates} rings` },
    i => { if (i === 3) return advance(); colour = i; design(); });
  }
  design();
}

function birdArt(x, y, scale, colours, facing = 1) {
  const [body, breast, wing] = colours;
  return `<g transform="translate(${x} ${y}) scale(${facing * scale} ${scale})">
    <path d="M-8 44V52L-13 54M-8 52H-3M6 44V52L0 54M6 52H11" fill="none" stroke-width="3"/>
    <path d="M-17 31L-50 51L-52 42L-28 23" fill="${wing}"/>
    <path d="M-42 22Q-26 13 -21 -4C-15 -23 17 -25 19 0Q27 36 7 45Q-20 55 -42 22Z" fill="${body}"/>
    <path d="M-17 26Q-2 18 16 10Q23 39 4 44Q-10 48 -17 26" stroke="none" fill="${breast}"/>
    <path d="M-43 24C-27 8 -6 8 -6 20S-22 41 -43 24Z" fill="${wing}"/>
    <path d="M-33 28L-16 20M-25 31L-13 25" stroke="${breast}" fill="none" stroke-width="1.4"/>
    <circle cx="0" cy="0" r="6" fill="${CREAM}"/><circle r="3.7" fill="${INK}" stroke="none"/><circle cx="1" cy="-1.5" r="1.5" stroke="none"/>
    <path d="M15 -1L34 3L15 7Z" fill="${GOLD}"/>
  </g>`;
}

const notes = ['Coo', 'Trill', 'Chirp'];
const colours = ['#8bdec5', GOLD, CORAL];
function sound(ctx, note) { ctx.game.audio?.play?.(`island-note-${note}`); }

// The cue is also a visual phrase, so audio can stay muted on a phone.
function songbirds(ctx) {
  const aviary = ctx.game.songbirds;
  const bird = aviary?.birds?.length ? ctx.pick(aviary.birds) : null;
  const species = bird && aviary.kindOf(bird);
  const name = typeof bird?.name === 'string' && bird.name ? bird.name.slice(0, 32) : 'Merbok';
  const paint = species?.colours || ['#c8b8a8', '#e8c8b8', '#7a6a5a'];
  const last = ctx.data?.bird === name && typeof ctx.data.flourish === 'string'
    && /^[012]{2}$/.test(ctx.data.flourish) ? ctx.data.flourish : '';
  const calls = ctx.mode === 'assisted' ? 1 : 2;
  const base = last ? [...last].map(Number) : ctx.shuffle([0, 1, 2]).slice(0, 2);
  let round = 0, correct = 0, total = 0, misses = 0, phrase = base, answer = [];
  const scene = (sequence, caption) => picture(`
    <circle cx="51" cy="62" r="66" fill="#ffdc87" stroke="none"/>
    <path fill="#8ac98f" stroke="none" d="M0 80Q47 47 80 91Q93 53 161 91Q238 42 320 80V148H0Z"/>
    <path d="M-10 128Q88 108 145 126L210 99L174 133L324 127V149H-10Z" fill="#ba7549"/>
    <path d="M216 111Q228 74 255 87Q249 108 216 111M22 126Q-22 94 14 87Q41 96 22 126" fill="#44a276"/>
    ${birdArt(75, 46, 1.37, paint)}
    ${label(211, 24, caption, JADE, 14)}
    ${many(3, n => `<path d="M116 ${44 + n * 18}H308" stroke="#c09a6d" stroke-width="1"/>`)}
    ${sequence.map((n, i) => {
      const x = 211 + (i - (sequence.length - 1) / 2) * 44;
      const y = n === null ? 62 : 80 - n * 18;
      return `<circle cx="${x}" cy="${y}" r="13" fill="${colours[n] || CREAM}"/>${label(x, y + 4, n === null ? '?' : n + 1)}`;
    }).join('')}`, '#fff1cf');
  function play(sequence) {
    sequence.forEach((n, i) => ctx.after(i * 330, () => sound(ctx, n)));
  }
  function listen(replayed = false) {
    ctx.show({ title: `${name} · Bird corner`, scene: scene(phrase, 'Listen and remember'),
      prompt: `Memorise the call from left to right. ${phrase.map(n => notes[n]).join(' · ')}.`,
      status: replayed ? 'Take another look. Your answer starts afresh.' : `Call ${round + 1} of ${calls} · Kampong Glam`,
      options: [{ label: 'Answer', tone: 'good' }, 'Hear again'] }, i => i ? listen(true) : sing());
    play(phrase);
  }
  function sing() {
    const solo = round === calls;
    const count = solo ? 2 : phrase.length;
    const sequence = answer.concat(Array(count - answer.length).fill(null));
    ctx.show({ title: solo ? 'Add a signature ending' : `Echo ${name}`,
      scene: scene(sequence, solo ? 'Your own two notes' : 'Your reply'),
      prompt: solo ? 'Pick any two notes. Your bird will open with them next session.' :
        ctx.mode === 'assisted' ? `Repeat ${phrase.map(n => notes[n]).join(' · ')}.` : 'Repeat the call from memory. You can listen again.',
      status: `${answer.length} of ${count} notes`, columns: 3, progress: (round + answer.length / count) / (calls + 1),
      options: [...notes.map((label, i) => ({ label, detail: ['1 · Low', '2 · Middle', '3 · High'][i] })), ...(solo ? [] : ['Listen again'])],
    }, i => {
      if (i === 3) { answer = []; return listen(true); }
      answer.push(i);
      sound(ctx, i);
      if (answer.length < count) return sing();
      if (solo) {
        ctx.remember({ bird: name, flourish: answer.join('') });
        return ctx.finish(correct / total, `${name} matched ${correct} of ${total} notes. Your new ending is ${answer.map(n => notes[n]).join(' · ')}.`, `${name}’s song`);
      }
      const matched = answer.filter((n, j) => n === phrase[j]).length;
      correct += matched;
      total += count;
      misses = count - matched;
      answer = [];
      round++;
      if (round === calls) return sing();
      ctx.show({ title: 'One more call', scene: scene(phrase, 'Original call'),
        prompt: misses ? `You matched ${matched} notes. This time ${name} adds a high or low flourish.` : 'Perfect echo! Try a longer phrase.',
        options: ['Listen'], columns: 1 }, next);
    });
  }
  function next() {
    phrase = [...phrase, ctx.pick([0, 1, 2])];
    listen();
  }
  next();
}

// Store lens choices rather than a screenshot. The saved print can be
// re-created at any resolution without retaining a canvas or wildlife actor.
const subjects = ['Kingfisher', 'Smooth-coated otter', 'Golden oriole'];
const perches = [48, 76, 104, 132, 160, 188, 216, 244, 272];
function estuary(type, light, x, facing, close, ev, guides) {
  const side = facing === 1 ? 104 : 216;
  const otter = `<g transform="translate(${x} 51) scale(${facing * (close ? 1.5 : 1.05)} ${close ? 1.5 : 1.05})">
    <ellipse rx="60" ry="8" cy="40" cx="-26" fill="#dcf4df" stroke="#538f8a"/>
    <path d="M-90 40Q-79 30 -81 18Q-65 29 -61 35Q-21 11 -17 1L19 8Q28 26 7 40Z" fill="#b4734f"/>
    <path d="M-4 9Q-6 31 -23 39H7Q22 30 18 6Z" fill="#ffe4bb" stroke="none"/>
    <circle cx="-22" cy="-9" r="7" fill="#c58358"/>
    <ellipse cx="-5" cy="2" rx="24" ry="19" fill="#b4734f"/>
    <ellipse cx="14" cy="11" rx="14" ry="9" fill="#ffe4bb"/>
    <path d="M13 4L23 4Q22 14 13 4" fill="${INK}"/>
    <circle r="4" fill="${INK}"/><circle cx="1" cy="-1" r="1.6" stroke="none"/>
    <path d="M9 14L-7 19M9 11L-8 13M22 12L34 9M22 15L34 15" fill="none" stroke-width="1"/>
  </g>`;
  const tree = `<path d="M${x - facing * 80} 94Q${x} 88 ${x + facing * 55} 160H${x + facing * 13}Q${x} 102 ${x - facing * 80} 100Z" fill="#965c44"/>
    ${birdArt(x, 51, close ? 1.09 : .78, type === 0 ? ['#3195bd','#ffcca2','#0a6987'] : ['#ffcd50','#ffeb81',INK], facing)}`;
  return picture(`
    <circle cx="259" cy="24" r="27" fill="#ffe48d" stroke="none"/>
    <path d="M0 52Q15 33 42 43Q77 9 102 48Q111 13 172 44Q199 16 221 48Q280 29 320 44V93H0Z" fill="#5a9782" stroke="none"/>
    ${many(6, n => `<path d="M${n * 61} 35l-8 26l-13 18m13 -18l9 19" stroke-width="5" stroke="#517459" fill="none"/>`)}
    <path d="M0 76Q176 66 320 76V148H0Z" fill="#63b9b9" stroke="none"/>
    <path d="M16 99h45m-23 9h34m222 16h-88m30 -23h70M226 85h48M56 136h63" stroke="#c7ead9"/>
    ${type === 1 ? otter : tree}
    <path d="M0 124Q37 88 51 112Q34 139 5 134Q31 139 40 148H0M285 148Q294 118 320 116V148" fill="#76ae57" stroke="#366b59"/>
    <rect width="320" height="148" fill="${light + ev < 0 ? INK : '#ffefd1'}" opacity="${Math.abs(light + ev) * .26}" stroke="none"/>
    ${guides ? `<path d="M104 0V148M216 0V148M0 51H320M0 99H320" stroke="#fffdf1" opacity=".65" fill="none" stroke-width="1"/>
      <path d="M-15 -5V-15H-5M5 -15H15V-5M15 5V15H5M-5 15H-15V5" transform="translate(${side} 51)" stroke="${GOLD}" stroke-width="3" fill="none"/>
      <rect x="7" y="7" width="84" height="22" rx="6" fill="${INK}"/>
      ${label(49, 22, `${close ? '2×' : '1×'}    EV ${ev === 1 ? '+1' : ev}`, CREAM)}` : ''}`, light < 0 ? '#efb49d' : '#9fe3eb');
}
function photography(ctx) {
  const old = ctx.data?.print;
  const saved = typeof old === 'string' && /^[0-2][0-2][0-8][01][01][0-2]$/.test(old);
  const type = ctx.pick([0, 1, 2]);
  const facing = ctx.pick([-1, 1]), side = facing > 0 ? 2 : 6;
  const light = ctx.pick([-1, 1]), lens = ctx.pick([0, 1]);
  let at = ctx.pick([3, 4, 5]), close = 1 - lens, ev = 0;
  function frame() {
    const brightness = light + ev;
    const direction = side > at ? 'right' : 'left';
    const distance = Math.abs(side - at);
    ctx.show({ title: `Sungei Buloh · ${subjects[type]}`,
      scene: estuary(type, light, perches[at], facing, close, ev, true),
      prompt: `Shoot a ${lens ? '2× portrait' : '1× habitat shot'}. Move the eye to the gold marks and balance the exposure.`,
      status: `${distance ? `Move ${distance} ${direction}` : 'Eye aligned'} · ${brightness < 0 ? 'Too dark' : brightness > 0 ? 'Too bright' : 'Even light'} · ${close ? '2×' : '1×'}`,
      columns: 3,
      options: [{ label: '← Left', disabled: at === 0 }, { label: 'Right →', disabled: at === 8 },
        close ? 'Zoom out' : 'Zoom in', { label: 'Darker', disabled: ev === -1 }, { label: 'Lighter', disabled: ev === 1 },
        { label: 'Shoot', tone: 'gold' }] }, i => {
      if (i === 5) {
        const score = (.5 * Math.max(0, 1 - distance / 3)) + .25 * Number(lens === close) + .25 * Number(!brightness);
        const data = [type, light + 1, at, Number(facing > 0), close, ev + 1].join('');
        ctx.show({ title: 'Field print', scene: estuary(type, light, perches[at], facing, close, ev, false),
          prompt: [distance ? 'Leave space in front of the animal.' : 'Eye on the third.', lens === close ? 'Lens matched.' : 'Wrong lens for the brief.',
            brightness ? 'Check the light meter.' : 'Good light.'].join(' '), status: `Composition score · ${Math.round(score * 100)}%`,
          options: [{ label: 'Keep print', tone: 'good' }, 'Retake'] }, choice => {
          if (choice) return frame();
          ctx.remember({ print: data });
          ctx.finish(score, 'Your wildlife print will be on display at the next shoot.', `${subjects[type]} at Sungei Buloh`);
        });
        return;
      }
      if (i < 2) at = bounded(at + (i ? 1 : -1), 0, 8);
      else if (i === 2) close = 1 - close;
      else ev = bounded(ev + (i === 3 ? -1 : 1), -1, 1);
      frame();
    });
  }
  if (!saved) return frame();
  const [kind, hour, pos, dir, zoom, lightSetting] = [...old].map(Number);
  ctx.show({ title: 'Last wildlife print', scene: estuary(kind, hour - 1, perches[pos], dir ? 1 : -1, zoom, lightSetting - 1, false),
    prompt: `${subjects[kind]} · Sungei Buloh. A new assignment is ready.`, columns: 1, options: ['Start shoot'] }, frame);
}

// Two dye baths yield four colours. Putting wax on a region protects all
// repeats of that region throughout the current bath. Keep wax off twice to mix.
const dyes = [
  ['Pandan', 'Turmeric', 'Indigo', [CREAM, '#ffbf4a', '#3587b9', '#2c9272']],
  ['Roselle', 'Sappan', 'Indigo', [CREAM, '#e76863', '#5d8cc4', '#7c507e']],
  ['Poppy', 'Turmeric', 'Sappan', [CREAM, '#ffd674', '#e26680', '#d77337']],
];
const zones = ['Centre', 'Petals', 'Leaves', 'Border'];
function batik(x, y, r, palette, regions) {
  const [eye, petal, leaf, border] = regions.map(i => dyes[palette][3][i]);
  return `<g transform="translate(${x} ${y}) scale(${r / 50})" stroke="${INK}" stroke-width="1.6">
    <rect x="-49" y="-49" width="98" height="98" rx="7" fill="${border}"/>
    ${many(4, i => `<g transform="rotate(${i * 90})">
      <path d="M0 0Q-42 -2 -40 -40Q-2 -42 0 0" fill="${leaf}"/>
      <path d="M-32 -32L-12 -12M-21 -21V-31M-25 -25H-31" fill="none" stroke="${CREAM}"/>
      <path d="M0 0C-28 -18 -11 -38 0 -44C11 -38 28 -18 0 0" fill="${petal}"/>
      <path d="M0 -34Q-12 -20 0 -13Q12 -20 0 -34" fill="${eye}"/>
      <circle cx="-42" cy="-6" r="2" fill="${CREAM}"/>
    </g>`)}
    <circle r="13" fill="${eye}"/><circle r="4" fill="${petal}"/>
  </g>`;
}
function textileArts(ctx) {
  const saved = ctx.data?.cloth;
  const swatch = typeof saved === 'string' && /^[0-2][0-3]{4}$/.test(saved) ? [...saved].map(Number) : null;
  const target = ctx.shuffle([0, 1, 2, 3]);
  let palette = swatch?.[0] ?? 0, bath = 1;
  let cloth = [0, 0, 0, 0], protectedZones = [false, false, false, false];
  function dip() {
    const [mix, first, second] = dyes[palette];
    const names = ['Cream', first, second, mix];
    const preview = cloth.map((n, i) => protectedZones[i] ? n : n + bath);
    const goal = zones.map((name, i) => `${name} ${names[target[i]]}`).join(' · ');
    ctx.show({ title: `Batik bath ${bath} · ${names[bath]}`,
      prompt: `Wax the areas to protect. ${first} and ${second} together make ${mix}. Match the sample.`,
      status: goal, columns: 2, progress: (bath - 1) / 2,
      scene: picture(`${label(80, 19, 'Sample')}${label(240, 19, 'After this dip')}
        ${batik(80, 85, 57, palette, target)}${batik(240, 85, 57, palette, preview)}`, '#edd0a5'),
      options: [...zones.map((label, i) => ({ label, detail: `${protectedZones[i] ? 'Waxed' : 'Open'} · ${names[preview[i]]}`,
        tone: protectedZones[i] ? 'selected' : undefined })), { label: `Dip in ${names[bath]}`, tone: 'gold' },
        { label: 'Reset cloth', disabled: bath === 1 && !protectedZones.some(Boolean) }] }, i => {
      if (i < 4) { protectedZones[i] = !protectedZones[i]; return dip(); }
      protectedZones.fill(false);
      if (i === 5) { bath = 1; cloth.fill(0); return dip(); }
      cloth = preview;
      if (bath === 1) { bath = 2; return dip(); }
      const matched = cloth.filter((n, i) => n === target[i]).length;
      ctx.show({ title: 'Kampong Glam · Batik hanging',
        prompt: 'Keep your original design, or wash it out and try for a closer match.',
        scene: picture(many(8, j => batik(55 + (j % 4) * 70, j < 4 ? 39 : 109, 35, palette, cloth)), JADE),
        status: `${matched} of 4 areas match the sample`, options: ['Keep cloth', 'Wash out'] }, choice => {
        if (choice) { cloth.fill(0); bath = 1; return dip(); }
        ctx.remember({ cloth: [palette, ...cloth].join('') });
        ctx.finish(matched / 4, `${matched} of 4 colours match. Your design is saved at the loom.`, `${mix} batik`);
      });
    });
  }
  ctx.show({ title: 'Batik workshop', prompt: 'Choose the colour you want to mix from two dyes.',
    status: swatch ? 'Your last hanging' : 'Three colour families', columns: 3,
    options: dyes.map(([label], i) => ({ label, tone: i === palette ? 'selected' : undefined })),
    scene: swatch ? picture(many(8, j => batik(55 + (j % 4) * 70, j < 4 ? 39 : 109, 35, palette, swatch.slice(1))), JADE)
      : picture(many(3, i => batik(55 + i * 105, 73, 48, i, target)), '#edcfaa') },
  i => { palette = i; dip(); });
}

const players = ['Piano', 'Synth', 'Bells'];
const songs = [
  ['Last bumboat', [0, 2, 1, 2, 2, 0]],
  ['Mango ice', [1, 0, 1, 2, 1, 0]],
  ['Lantern row', [2, 0, 2, 1, 1, 2]],
];
function concert(parts, input, beat) {
  const instruments = [
    `<rect x="-21" y="-12" width="42" height="26" rx="4"/>${many(6, n => `<path d="M${7 * n - 14} -11V13"/>`)}
      ${[-14, -7, 7, 14].map(x => `<path d="M${x} -11V1" stroke-width="4"/>`).join('')}`,
    `<rect x="-23" y="-13" width="46" height="27" rx="6" fill="${INK}"/><path d="M-19 0H-12V-6H-4V7H5V-6H12V0H19" stroke="${colours[0]}" fill="none" stroke-width="3"/>`,
    `<circle cy="12" r="5" fill="${CORAL}"/><circle cy="-11" r="5" fill="${GOLD}"/><path d="M-16 11Q-11 4 -11 -3C-11 -15 11 -15 11 -3Q11 4 16 11Z" fill="${GOLD}"/>`,
  ];
  return picture(`
    <path d="M-4 0Q160 40 324 0" fill="none" stroke="${CREAM}"/>
    ${many(9, i => `<circle cx="${16 + 36 * i}" cy="${26 - (4-i)**2}" r="5" fill="${colours[i%3]}"/>`)}
    ${instruments.map((instrument, i) => `<g transform="translate(${60 + 100 * i} 57)">
      <circle r="24" fill="${parts[beat]?.includes(i) ? colours[i] : CREAM}"/>${instrument}
      ${label(0, 39, players[i], CREAM)}
    </g>`).join('')}
    <rect x="4" y="104" width="312" height="42" fill="${CREAM}" rx="10"/>
    ${many(parts.length, i => {
      const x = 160 + (i - (parts.length - 1) / 2) * 47;
      const played = i < input.length, now = i === beat;
      return `<rect ${now ? 'data-conduct' : ''} x="${x-19}" y="108" width="38" height="34" rx="7" fill="${now ? GOLD : played ? colours[input[i]] : '#e9d3b8'}"/>
        ${label(x, 121, played ? players[input[i]][0] : i + 1)}
        ${label(x, 136, played ? parts[i].includes(input[i]) ? '×' : '✓' : now ? 'Tap' : '·')}`;
    })}`, '#334269');
}
function music(ctx) {
  const song = ctx.pick(songs), count = ctx.mode === 'assisted' ? 4 : 6;
  const rests = [...ctx.shuffle([0, 1, 2]), ...ctx.shuffle([0, 1, 2])].slice(0, count);
  const stage = rests.map(missing => [0, 1, 2].filter(n => n !== missing));
  const notesPlayed = [], tempo = 750;
  let perfect = 0, previous = 0, onTime = 0, paced = false;
  function strike(instrument, pitch) {
    if (instrument === 0) ctx.game.audio?.playPiano?.([60, 64, 67][pitch], .32);
    else if (instrument === 1) sound(ctx, pitch);
    else ctx.game.audio?.play?.('pickup');
  }
  function ensemble(i, lineup) {
    for (const part of new Set([...stage[i], lineup[i]])) strike(part, (song[1][i] + part) % 3);
  }
  function final() {
    const timeBonus = paced ? .15 * onTime / (count - 1) : 0;
    const score = Math.min(1, perfect / count + timeBonus);
    const result = `${perfect} of ${count} harmonies${paced ? ` · ${onTime} of ${count - 1} beats in time` : ''}.`;
    ctx.show({ title: song[0], scene: concert(stage, notesPlayed, count),
      prompt: 'Hear the band play your arrangement, or take a bow.', status: result, columns: 2, progress: 1,
      options: ['Hear the set', { label: 'Take a bow', tone: 'gold' }] }, i => {
      if (!i) {
        final();  // cancel any previous playback before starting the next
        notesPlayed.forEach((_, b) => ctx.after(b * 450, () => ensemble(b, notesPlayed)));
        return;
      }
      ctx.finish(score, result, song[0]);
    });
  }
  function play() {
    const beat = notesPlayed.length;
    const [a, b] = stage[beat];
    ctx.show({ title: `Marina Bay · ${song[0]}`, scene: concert(stage, notesPlayed, beat),
      prompt: `${players[a]} and ${players[b].toLowerCase()} are playing. Add the missing instrument.`,
      status: `Beat ${beat + 1} of ${count}${paced ? ' · Tap as gold turns green for a rhythm bonus.' : ' · Complete the trio at your own pace.'}`,
      columns: 3, options: players, progress: beat / count }, i => {
      const now = ctx.now();
      if (paced && beat && Math.abs(now - previous - tempo) <= 240) onTime++;
      previous = now;
      notesPlayed.push(i);
      if (rests[beat] === i) perfect++;
      ensemble(beat, notesPlayed);
      if (notesPlayed.length === count) return final();
      play();
    });
    if (paced && beat) {
      const marker = ctx.root?.querySelector('[data-conduct]');
      ctx.after(tempo - 135, () => marker?.setAttribute('fill', colours[0]));
      ctx.after(tempo + 240, () => marker?.setAttribute('fill', GOLD));
    }
  }
  ctx.show({ title: 'Busker trio', prompt: 'The crowd requests a tune. Each beat, bring in the one player who is sitting out.',
    scene: concert(stage, [], 0), status: `${song[0]} · ${count} beats`, options: ['At my pace', { label: 'Play in time', detail: '80 BPM · bonus' }] },
  i => { paced = i === 1; play(); });
}

// Two runs of the Rail Corridor can look very different. First lay a safe path
// for a runner without a boost, then add shortcuts, flags and water stops.
function agility(ctx) {
  const end = ctx.mode === 'assisted' ? 5 : 8;
  const route = [1], board = [['', '', '']];
  for (let i = 1; i <= end; i++) {
    const lane = ctx.pick([0, 1, 2].filter(n => Math.abs(n - route[i-1]) < 2));
    const tiles = ctx.shuffle(['beam', 'gap', i % 2 ? 'water' : 'beam']);
    tiles[lane] = i === end ? 'finish' : 'flag';
    route.push(lane);
    board.push(tiles);
  }
  // A jump from a flag can skip a gap to collect two flags on a golden beam.
  board[3][route[1]] = 'gold';
  if (end >= 7) board[6][route[4]] = 'gold';
  let pos = 0, lane = 1, energy = 1, flags = 0, slips = 0, turns = 0;
  const row = j => 53 + 36 * j;
  const col = i => 28 + 264 * i / end;
  function track() {
    return picture(`
      <circle cx="276" cy="33" r="23" fill="${GOLD}" stroke="none"/>
      <path d="M0 46Q36 0 62 32Q101 2 122 39Q162 4 184 28Q214 9 246 43Q277 2 320 23V47H0Z" fill="#73b984" stroke="none"/>
      ${many(6, i => `<path d="M${18+i*55} 148V37L${44+i*55} 12L${70+i*55} 37V148" fill="none" stroke="#376556" stroke-width="4"/>`)}
      ${many(3, j => `<path d="M6 ${row(j)}H314" stroke="#655850" stroke-width="8" fill="none"/>`)}
      ${board.map((tiles, i) => tiles.map((tile, j) => {
        const x = col(i), y = row(j);
        const mark = tile === 'gap' ? `<path d="M-7 -7L7 7M-7 7L7 -7" stroke="${CORAL}" stroke-width="5"/>`
          : tile === 'flag' ? `<path d="M-5 7V-9L7 -5L-5 0" fill="${CORAL}"/>`
          : tile === 'gold' ? star(0, 0, 10)
          : tile === 'water' ? '<path d="M0 -10Q-13 7 0 8Q13 7 0 -10" fill="#6ed6ea"/>'
          : tile === 'finish' ? label(0, 4, 'GO') : '';
        return `<g transform="translate(${x} ${y})" opacity="${i < pos ? .48 : 1}">
          <rect x="-14" y="-13" width="28" height="26" rx="5" fill="${tile === 'gap' ? INK : tile === 'finish' ? GOLD : CREAM}"/>
          ${mark}</g>`;
      }).join('')).join('')}
      <g transform="translate(${col(pos)} ${row(lane)})"><ellipse cy="11" rx="10" ry="3" fill="${JADE}"/>
        <path d="M-11 5C-11 -20 10 -21 11 4Q9 14 1 13Q-10 13 -11 5Z"/>
        <path d="M-9 6Q0 11 10 6V11Q0 15 -9 11Z" fill="${CORAL}"/><path d="M-3 -9H3M0 -12V-6M-4 -2V0M5 -2V0M-1 3Q1 5 3 3" fill="none"/>
      </g>
      <rect x="70" y="3" width="180" height="22" rx="8"/>${label(160, 18, `Flags ${flags}     Jumps ${energy}     Slips ${slips}`)}`, '#a5e7ec');
  }
  const names = { water: 'Refill jump', flag: 'Flag', gold: 'Double flag', beam: 'Clear', gap: 'Gap', finish: 'Finish' };
  function move(last) {
    const options = ['Step up', 'Run', 'Step down', 'Long jump'].map((label, i) => {
      const tile = board[pos + (i === 3 ? 2 : 1)]?.[lane + (i === 3 ? 0 : i - 1)];
      return { label, detail: !tile ? 'Out of lane' : i === 3 && !energy ? 'Need water' : names[tile],
        disabled: !tile || (i === 3 && !energy), tone: i === 3 ? 'gold' : undefined };
    });
    ctx.show({ title: 'Rail Corridor · Truss bridge', prompt: 'Move one column right. Pick up flags, avoid gaps and jump two spaces to land on stars worth two flags.',
      columns: 2, progress: pos / end, scene: track(), status: last, options }, i => {
      const jump = i === 3;
      if (options[i].disabled) return;
      if (jump) energy--;
      else lane += i - 1;
      pos += jump ? 2 : 1;
      turns++;
      const tile = board[pos][lane];
      if (tile === 'gap') slips++;
      if (tile === 'water') energy = Math.min(2, energy + 1);
      if (tile === 'flag' || tile === 'gold') flags += tile === 'gold' ? 2 : 1;
      if (pos === end) {
        const score = bounded((flags + Number(tile === 'finish') - slips) / end, 0, 1);
        return ctx.finish(score, `${flags} flags in ${turns} moves. ${tile === 'finish' ? 'You hit the gold finish!' : 'Aim for the gold finish next time.'}`, 'Rail Corridor run');
      }
      move(tile === 'gap' ? 'A slip! Cross carefully on your next step.' : `${names[tile]} · Finish on the gold tile.`);
    });
  }
  move('Blue drops restore a jump. Finish on the gold tile.');
}

// At the night market, the audience plays along with a trickster on stage.
// Scramble by reversing legal moves, so every tableau has a known solution.
function thieving(ctx) {
  const assisted = ctx.mode === 'assisted';
  const symbols = ['Moon', 'Star', 'Bloom'];
  const pairs = ['A + B', 'B + C', 'C + A'];
  const applause = index(ctx.data?.applause, 6);

  function theatre(state, encore) {
    return picture(`
      ${many(10, i => `<path d="M${7 + i*32} 26l4 5 5 -4 -3 6 3 5 -6 -2 -4 3 1 -6Z" fill="${GOLD}" stroke="none" opacity=".5"/>`)}
      <path d="M0 0H320V17Q276 39 239 12Q200 39 160 12Q119 39 79 12Q43 37 0 17Z" fill="#a53458" stroke="${GOLD}"/>
      <path d="M0 0H38Q43 51 16 76Q30 91 35 148H0ZM320 0H282Q277 51 304 76Q290 91 285 148H320Z" fill="#d4515d"/>
      <path d="M0 74H16M304 74H320" stroke="${GOLD}" stroke-width="7"/>
      ${state.map((n, i) => `<g transform="translate(${75 + 85*i} 73)">
        <path d="M0 -52V-31M0 32V48M-4 42L0 35L4 42" stroke="${GOLD}" fill="none"/>
        <rect x="-14" y="-34" width="28" height="69" rx="4" fill="${GOLD}"/>
        <rect x="-32" y="-28" width="64" height="56" rx="23" fill="${[CREAM, '#b4d7ff', CORAL][n]}"/>
        <path d="M-14 -27Q-32 0 -14 27M14 -27Q32 0 14 27" fill="none" opacity=".35"/>
        ${n === 0 ? `<path d="M6 -14A15 15 0 1 0 15 6Q-4 10 6 -14" fill="${GOLD}"/>`
          : n === 1 ? star(0, 0, 16)
          : `<g fill="${CREAM}">${many(5, k => `<ellipse cy="-8" rx="6" ry="7" transform="rotate(${k*72})"/>`)}<circle r="5" fill="${GOLD}"/></g>`}
        <rect x="-31" y="48" width="62" height="21" rx="7" fill="${n === 0 ? GOLD : CREAM}"/>
        ${label(0, 62, 'ABC'[i] + ' ' + symbols[n], INK, 11)}
      </g>`).join('')}
      <rect x="94" y="3" width="132" height="22" rx="9" fill="${GOLD}"/>
      ${label(160, 18, encore ? 'Encore' : 'The Moon Thief')}`, '#283652');
  }

  function act(encore) {
    const left = ctx.shuffle(encore ? [1, 2, ctx.pick([1, 2])] : [1, 1, assisted ? 0 : ctx.pick([0, 1])]);
    const state = left.map((turns, i) => (6 - turns - left[(i+2) % 3]) % 3);
    const budget = left[0] + left[1] + left[2] + (assisted ? 3 : 1) + Number(applause >= 3);
    let moves = 0;
    function draw() {
      const scene = theatre(state, encore);
      if (state.every(n => n === 0)) {
        const next = Math.min(5, applause + 1);
        ctx.remember({ applause: next });
        if (encore) return ctx.finish(1, 'A standing ovation at Geylang Serai! You stole the moon twice.', 'Moon thief · Encore');
        ctx.show({ title: 'The crowd cheers!', prompt: 'Take a bow now or risk a harder encore. Missing the encore lowers your score.',
          scene, status: `Applause ${next}/5 · Three unlocks one extra move on future visits.`,
          options: [{ label: 'Take a bow', detail: 'Keep 75%' }, { label: 'Encore', detail: '100% or 40%', tone: 'gold' }] },
        i => i === 0 ? ctx.finish(.75, 'You slipped away with all three moons.', 'Moon thief') : act(true));
        return;
      }
      if (moves >= budget) {
        return ctx.finish(encore ? .4 : .1 * state.filter(n => n === 0).length,
          encore ? 'The curtain fell during your encore.' : 'The curtain fell. Try working backwards from three moons.', 'Moon thief');
      }
      const hint = assisted ? left.findIndex(n => n > 0) : -1;
      ctx.show({ title: 'Geylang Serai · Shadow theatre', prompt: 'Steal three moons. Each move turns a pair of lanterns one step. Moon → Star → Bloom → Moon.',
        progress: moves / budget, columns: 3, scene, status: `${moves}/${budget} moves · ${state.map((n, i) => 'ABC'[i] + ' ' + symbols[n]).join(' · ')}`,
        options: pairs.map((label, i) => ({ label, detail: hint === i ? 'Try this' : '', tone: hint === i ? 'good' : undefined })) }, i => {
        moves++;
        const j = (i + 1) % 3;
        state[i] = (state[i] + 1) % 3;
        state[j] = (state[j] + 1) % 3;
        left[i] = (left[i] + 2) % 3;
        draw();
      });
    }
    draw();
  }
  act(false);
}

const activities = { wau, songbirds, photography, textile_arts: textileArts, music, agility, thieving };

export function start(ctx) {
  activities[ctx.skill](ctx);
}
