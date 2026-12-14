// Snapshot the water at the start of a drill. The simulation can carry on
// casting, diving or moving independently. These boards redraw only on input.
import { TACKLE, WATER_SITES, selectCatches } from '../../data/fishingWaters.js';
import { DIVE_SPOTS, DIVE_SPOT_BY_ID, levelBreath } from '../../data/diving.js';
import { LANDINGS, VOYAGES } from '../../data/islandlife.js';
import { OBJECTS } from '../../data/objects.js';
import { getItem } from '../../data/items.js';

const ink = '#22304a', gold = '#ffd979', cream = '#fff2da', mint = '#89e4b6';
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const label = (x, y, text, colour = cream, size = 11) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-weight="900" font-size="${size}" fill="${colour}" stroke="none">${text}</text>`;
const picture = (bg, content) => `<svg viewBox="0 0 320 166" aria-hidden="true" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
  <rect x="1" y="1" width="318" height="164" rx="14" fill="${bg}"/>${content}</svg>`;
const at = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`;
const waves = `<path d="M-13 0q3 3 6 0t6 0" stroke="#b7efe4" opacity=".65" fill="none" stroke-width="1.5"/>`;
const bay = fresh => `<path fill="#ffe6a6" stroke="none" d="M2 38V15Q2 2 15 2h290q13 0 13 13v23Z"/>
  <circle cx="249" cy="24" r="16" fill="#f99356" stroke="none"/>
  <path d="M3 38V28Q15 24 19 30Q23 10 34 21Q40 8 53 16Q66 15 74 26Q81 20 91 30Q109 20 125 37L169 38Q187 22 202 33Q220 20 235 31L266 32Q282 10 297 21Q308 13 317 26V38Z" fill="#518679"/>
  ${fresh ? `<path d="M2 39Q40 23 67 37Q99 29 137 39M230 39Q283 25 318 39" fill="#8ac973" stroke="#387259"/>`
    : `<path d="M33 46V28h39v18M43 46V28M60 46V28M28 35h64" fill="#c78853"/><path d="M29 28l23-15 25 15Z" fill="#e87547"/>
    <path d="M262 34h36l-5 6h-25ZM270 34v-9h18v9" fill="${cream}"/><path d="M267 25h24" stroke="#df6245" stroke-width="3"/>`}
  <path d="M2 39H318" stroke="#ceffdc" stroke-width="1.4"/>
  ${row(14, i => at(17 + i * 73 % 298, 49 + i * 37 % 105, waves))}`;

// ------- Fishing -------
function practiceWater(ctx) {
  const { game, level } = ctx;
  const spot = game.player?.action?.type === 'fish' ? game.player.action.obj : null;
  const tackle = Object.hasOwn(TACKLE, game.fishingTackle) ? game.fishingTackle : 'grub';
  // Without an active cast show a compatible *practice* water. An ineligible
  // live bank or a locked rig instead gets a line-control drill with a float.
  const compatible = !spot?.def && Object.keys(WATER_SITES)
    .filter(id => selectCatches(OBJECTS[id], tackle, level).length);
  const def = spot?.def || OBJECTS[compatible.length ? ctx.pick(compatible) : 'kampong_pond'];
  const pool = selectCatches(def, tackle, level);
  const school = spot && game.fishSchools?.at?.(spot);
  let fish = school && pool.find(c => c.id === school.fishId);
  if (!school && pool.length) {
    let n = ctx.rand() * pool.reduce((sum, c) => sum + c.weight, 0);
    fish = pool.find(c => (n -= c.weight) < 0) || pool[0];
  }
  return { id: fish?.id, name: fish ? getItem(fish.id).name.replace(/^raw (.)/i, (_, c) => c.toUpperCase()) : 'Practice float',
    site: def.name, fresh: def.water === 'freshwater', rig: TACKLE[tackle].name, school: !!(school && fish) };
}

const lanes = ['Left', 'Middle', 'Right'], ranges = ['Near', 'Mid', 'Far'];
const castX = col => 84 + col * 90, castY = depth => 129 - depth * 33;
function fishing(ctx) {
  const water = practiceWater(ctx);
  const target = Math.floor(ctx.rand() * 3), range = Math.floor(ctx.rand() * 3);
  const offsets = n => ctx.pick([-1, 0, 1].filter(d => n - d >= 0 && n - d <= 2));
  const wind = offsets(target), tide = offsets(range);
  const x = castX(target), y = castY(range);
  const breeze = ['Wind ← left', 'Calm air', 'Wind → right'][wind + 1];
  const pull = ['Current ↓ in', 'Slack water', 'Current ↑ out'][tide + 1];
  const aim = col => picture('#3499a1', bay(water.fresh) + `
    <path d="M3 80H317M3 113H317M129 40V145M219 40V145" stroke="#e0f4ed" stroke-width="1" opacity=".55" stroke-dasharray="3 4"/>
    ${row(3, i => label(23, castY(i) + 4, ranges[i]) + label(castX(i), 156, lanes[i]))}
    ${col === undefined ? '' : `<path d="M160 164L${clamp(castX(col + wind), 12, 308)} 43" stroke="${cream}" stroke-dasharray="3 4" fill="none"/>`}
    <ellipse cx="${x}" cy="${y}" rx="28" ry="12" fill="#206371" stroke="${gold}" stroke-width="3"/>
    ${at(x, y, `<path d="M-10 -6L-4 -2Q6 -9 14 0Q6 9 -4 2L-10 6Z" fill="${gold}"/><circle cx="7" cy="-1" r="1"/>`)}
    <rect x="84" y="8" width="152" height="23" rx="11" fill="${ink}"/>
    ${label(160, 24, col === undefined ? breeze : pull, gold, 13)}`);
  const controls = (labels, best) => labels.map((label, i) => ({ label, tone: ctx.mode === 'assisted' && best === i ? 'good' : '' }));
  ctx.show({
    title: water.site,
    prompt: `Aim at the gold ripple in the ${lanes[target].toLowerCase()} lane. ${wind ? breeze + ' moves your cast one lane.' : 'Cast straight ahead.'}`,
    scene: aim(), columns: 3, options: controls(lanes, target - wind),
    status: `Practice · ${water.rig}${water.school ? ' · Visiting school' : ''} · No bait used`,
  }, col => {
    const aligned = target === col + wind;
    ctx.show({
      title: 'Set your casting distance',
      prompt: `Target — ${ranges[range]}. ${tide ? pull + ' moves the lure one band.' : 'No current this time.'}`,
      scene: aim(col), columns: 3, options: controls(ranges, range - tide),
      status: aligned ? 'On target! Now judge the distance.' : 'Off to one side. A good distance can still earn points.',
    }, depth => reel(ctx, water, Number(aligned) + Number(depth + tide === range)));
  });
}

// Slack and pull have opposite signs. A target near an edge always gets at
// least one legal counter, even immediately after a missed turn.
const fights = {
  jump: [['Leaps', -3], ['Lands', 2], ['Takes a run', 1], ['Turns', 0]],
  reef: [['Bursts away', 3], ['Glides', -1], ['Hovers', 0], ['Jets back', -2]],
  bed: [['Digs down', 2], ['Hugs bottom', 0], ['Lifts', -2], ['Dives', 3]],
  dash: [['Darts', 2], ['Drifts', -1], ['Turns', 0], ['Races in', -2]],
};
function profile(id) {
  if (/squid/.test(id)) return 'reef';
  if (/barramundi|arowana|salmon|sailfish|queenfish|trout|snakehead/.test(id)) return 'jump';
  if (/ray|crab|grouper|lobster|goby|eel/.test(id)) return 'bed';
  return 'dash';
}
function quarry(kind, dummy) {
  if (dummy) return `<path d="M0 -23V22" stroke-width="3"/><ellipse rx="9" ry="15" fill="${cream}"/><path d="M-9 0A9 15 0 0 1 9 0Z" fill="#fa8565"/>`;
  if (kind === 'reef') return `<path d="M-33 0Q-3 -37 14 -5L14 5Q-3 37 -33 0Z" fill="#d89dce"/>
    <path d="M-28 0Q-3 -14 13 -8Q22 -5 19 8Q-2 16 -28 0Z" fill="#ffb7a8"/>
    <path d="M17 -5Q25 -11 31 -1M18 1Q27 -1 34 6M15 7Q15 18 30 10" fill="none" stroke="#fff0d9" stroke-width="2.7"/>
    <circle cx="11" cy="-2" r="5" fill="#fff"/><circle cx="13" cy="-2" r="2"/>`;
  return `<path d="M-16 1L-34 -12L-31 1L-34 11Z M-13 -5L-5 -20L11 -7M-11 6L2 19L9 8" fill="#ef9c52"/>
    <path d="M-22 1Q-2 -24 25 -2Q9 20 -22 1Z" fill="${kind === 'bed' ? '#afa5bd' : '#69d9bf'}"/>
    <path d="M-17 4Q5 16 22 0Q2 4 -17 4" fill="${cream}" stroke="none"/>
    <circle cx="13" cy="-4" r="5" fill="#fff"/><circle cx="15" cy="-3" r="2"/><path d="M1 0l-8 3l2 -6Z" fill="#fbc071"/>`;
}

function reel(ctx, water, aim) {
  const kind = profile(water.id), assisted = ctx.mode === 'assisted';
  const moves = ctx.shuffle(fights[kind]);
  const stamina = assisted ? 5 : 8, limit = assisted ? 4 : 6;
  let tired = 0, turn = 0, tension = 4, clean = 0;
  const step = note => {
    const [move, delta] = moves[turn % moves.length];
    const right = ctx.rand() > .5;
    const x = right ? 235 : 85, y = move === 'Leaps' ? 25 : kind === 'bed' ? 82 : 62;
    const predicted = clamp(tension + delta, 1, 7);
    const scene = picture('#389cae', bay(water.fresh) + `
      <path d="M160 109Q160 51 ${x} ${y}" fill="none" stroke="#ebffed"/>
      ${at(x, y, `<g transform="scale(${right ? 1 : -1} 1)">${quarry(kind, !water.id)}</g>`)}
      <rect x="2" y="104" width="316" height="60" rx="12" fill="${ink}"/>
      ${label(160, 120, 'Next tension ' + predicted + '  ·  Keep it in 3–5', cream, 12)}
      ${row(9, i => `<rect x="${23 + i * 31}" y="132" width="26" height="21" rx="5" fill="${i >= 3 && i <= 5 ? mint : '#eb9784'}"/>${label(36 + i * 31, 147, i, ink, 12)}`)}
      ${at(36 + predicted * 31, 127, `<path d="M-7 -3H7L0 6Z" fill="${gold}" stroke-width="1"/>`)}`);
    const choices = [
      { label: 'Reel in', adjust: 2 }, { label: 'Let line out', adjust: -2 },
      { label: 'Guide left', adjust: 0 }, { label: 'Guide right', adjust: 0 },
    ].map(({ label, adjust }, i) => {
      const next = clamp(predicted + adjust, 0, 8);
      const good = next >= 3 && next <= 5, strong = good && (adjust || i === (right ? 2 : 3));
      return { label, next, good, strong, detail: `Tension ${next}`, tone: assisted && strong ? 'good' : '' };
    });
    ctx.show({
      title: water.name + ' · ' + (stamina - tired) + ' stamina',
      prompt: `${water.id ? move : 'Drifts'} ${right ? 'right →' : 'left ←'}. Keep tension in the green. When guiding, pull the other way.`,
      scene, options: choices, progress: tired / stamina, status: `${turn + 1}/${limit} · ${note}`,
    }, i => {
      const c = choices[i];
      tension = c.next;
      turn++;
      if (c.good) { tired += c.strong ? 2 : 1; clean++; }
      if (turn >= limit || tired >= stamina) {
        const score = aim * .15 + .55 * Math.min(1, tired / stamina) + .15 * clean / turn;
        const result = tired < stamina ? 'Try again to tire it out.' : 'Brought it in!';
        ctx.finish(score, `${result} ${water.name} at ${water.site} · ${clean}/${turn} smooth pulls. Practice only.`, water.name + ' drill');
      } else step(c.strong ? 'Good control! −2 stamina.' : c.good ? 'Steady. −1 stamina.' : tension < 3 ? 'Line went slack.' : 'Too much strain.');
    });
  };
  step(water.id ? `Cast accuracy ${aim}/2. Watch the pointer.` : 'No compatible catch. Train with a float.');
}

// ------- Diving -------
// Every layout has an eight-breath path. Extra currents occupy only tiles
// outside it. Mirror the whole reef, including its entry, between visits.
const reefs = [
  [0, 1, 2, 7, 6, 11, 12, 13, 14],
  [0, 5, 10, 11, 6, 7, 8, 3, 4],
  [0, 1, 6, 7, 2, 3, 8, 9, 14],
  [0, 5, 6, 1, 2, 7, 12, 13, 14],
];
const reefX = i => 32 + (i % 5) * 64, reefY = i => 43 + Math.floor(i / 5) * 46;
const shell = `<path fill="#ffac94" d="M-6 9Q-25 -4 -12 -8Q-11 -16 -4 -12Q1 -20 6 -12Q12 -16 14 -7Q24 -2 6 9Z"/>
  <path d="M-11 -8L-3 7M10 -9L3 7M0 -12V5" stroke="#ac5059" fill="none"/>
  <ellipse cy="8" rx="15" ry="6" fill="#ffd8aa"/><circle cy="2" r="7" fill="${cream}"/><circle cx="-2" cy="-1" r="2.5" fill="#fff" stroke="none"/>`;
const chest = `<path d="M-15 9V-6Q-14 -15 -5 -15H6Q15 -15 15 -6V9Z" fill="#c5713a"/>
  <path d="M-11 9V-13H-7V9M7 9V-13H11V9M-15 -5H15V0H-15Z" fill="${gold}"/><rect x="-4" y="-4" width="8" height="8" rx="2" fill="${gold}"/><circle r="1"/>`;
const bubbles = `<g fill="#bdfdf4" stroke="#6dcad7" stroke-width="1"><circle cx="7" cy="5" r="2"/><circle cy="-2" r="4"/><circle cx="6" cy="-8" r="1.8"/></g>`;
const current = `<g fill="none" stroke="#ffcc7f" stroke-width="2.8"><path d="M-13 -5H6a5 5 0 1 0 -5 -5M-13 1H3a5 5 0 1 1 -5 5M14 -2h4"/></g>`;
const diver = `<path d="M-12 2L-22 -7L-19 2L-23 7L-12 5Z" fill="#fbbe57"/>
  <path d="M-16 5Q-20 -7 -6 -7L8 -14Q18 -12 18 0Q16 9 3 9Q-8 13 -16 5Z" fill="${cream}"/>
  <path d="M-3 -6H12Q18 -6 15 2Q8 6 -2 2Z" fill="#93deeb"/>
  <path d="M-7 -4V-16H-12M2 -2V0M10 -2V0M3 6Q6 8 8 6" fill="none" stroke-width="2.5"/>
  <path d="M-11 6Q-15 14 -6 11L-3 7M-12 -5Q-19 -7 -16 -10Q-13 -14 -8 -8" fill="${cream}"/>${at(17, -11, bubbles)}`;
const coral = `<path d="M-12 8l8 -9v-9m0 10l-10 -3v-6M-4 9l11 -8v-11m0 11l7 -3v-3" fill="none" stroke="#ff9681" stroke-width="3.5"/>
  <path d="M-18 11q4 -13 13 -5q10 -6 17 5Z" fill="#547f91"/>`;

function diving(ctx) {
  const a = ctx.game.player?.action;
  const spot = (a?.type === 'dive' && DIVE_SPOT_BY_ID[a.obj?.objId])
    || ctx.pick(DIVE_SPOTS.filter(s => ctx.level >= s.level)) || DIVE_SPOTS[0];
  const assisted = ctx.mode === 'assisted';
  const mirror = ctx.rand() < .5;
  const path = ctx.pick(reefs).map(i => mirror ? i + 4 - 2 * (i % 5) : i);
  const objective = (assisted ? [1, 4, 6] : [1, 3, 5, 8]).map(i => path[i]);
  const goals = new Set(objective);
  const eddies = new Set(ctx.shuffle(Array.from({ length: 15 }, (_, i) => i)
    .filter(i => !path.includes(i))).slice(0, assisted ? 2 : 4));
  const lungs = (a?.type === 'dive' && a.maxBreath) || levelBreath(ctx.level);
  const budget = (assisted ? 7 : 8) + clamp(Math.floor((lungs - 8) / 8), 0, 2);
  const trail = [path[0]];
  let air = budget, pos = path[0];
  const step = note => {
    const x = pos % 5, y = Math.floor(pos / 5);
    const neighbours = [x > 0 ? pos - 1 : null, x < 4 ? pos + 1 : null, y > 0 ? pos - 5 : null, y < 2 ? pos + 5 : null];
    const count = objective.length - goals.size;
    const suggested = assisted && path[trail.length - 1] === pos ? path[trail.length] : null;
    const options = neighbours.map((tile, i) => {
      const cost = eddies.has(tile) ? 2 : 1;
      const find = goals.has(tile) ? tile === objective.at(-1) ? 'Chest' : 'Pearl' : eddies.has(tile) ? 'Swirl' : 'Clear';
      const label = ['← Left', 'Right →', '↑ Rise', 'Dive ↓'][i];
      return { label, detail: tile == null ? 'Reef edge' : `${find} · ${cost} air`, cost,
        disabled: tile == null || cost > air, tone: tile != null && tile === suggested && goals.size ? 'good' : goals.has(tile) ? 'gold' : eddies.has(tile) ? 'bad' : '' };
    });
    // Stay submerged through the last breath, even if the route finished early.
    if (!goals.size || options.every(o => o.disabled)) options.push({ label: 'Watch the reef', detail: `Use last ${air} air`, tone: 'good' });
    const scene = picture('#1b5168', `<path d="M2 14Q2 2 14 2H306Q318 2 318 14V66H2Z" fill="#4caeac" stroke="none"/>
      <path d="M2 66H318V112H2Z" fill="#297f93" stroke="none"/>
      <path d="M38 2l-30 135L104 2M128 2L80 156L151 2M264 2L191 158L316 2" fill="#e8ffce" opacity=".09" stroke="none"/>
      <path d="M2 66H318M2 112H318M64 22V160M128 22V160M192 22V160M256 22V160" stroke="#b7ffe4" stroke-dasharray="2 4" stroke-width="1" opacity=".65"/>
      ${at(0, 0, `<rect x="5" y="4" width="310" height="17" rx="8" fill="${ink}" stroke="none"/>
        ${label(39, 17, 'Air ' + air + '/' + budget)}
        ${row(budget, i => `<rect x="${77 + i * 15}" y="8" width="12" height="9" rx="3" stroke="none" fill="${i < air ? i < 2 ? gold : mint : '#475e72'}"/>`)}
        ${label(269, 17, count + '/' + objective.length + ' found', gold)}`)}
      <polyline points="${trail.map(i => reefX(i) + ',' + reefY(i)).join(' ')}" stroke="${cream}" stroke-width="2" stroke-dasharray="2 5" fill="none"/>
      ${row(15, i => {
        let mark;
        if (i === pos) mark = `<ellipse rx="25" ry="19" fill="#0d475b" stroke="${mint}"/>${diver}`;
        else if (goals.has(i)) mark = `<ellipse rx="24" ry="18" fill="#ffe489" fill-opacity=".25" stroke="${gold}"/>${i === objective.at(-1) ? chest : shell}`;
        else if (eddies.has(i)) mark = current;
        else if (objective.includes(i)) mark = `<path d="M-7 0L-2 5L8 -5" fill="none" stroke="${mint}" stroke-width="4"/>`;
        else mark = i % 3 ? bubbles : coral;
        return at(reefX(i), reefY(i), mark);
      })}`);
    ctx.show({
      title: spot.name + ' · Reef survey',
      prompt: `Visit all ${objective.length} gold rings before your air runs out. Swim one square per move. Swirls cost 2 air.`,
      scene, options, progress: count / objective.length, status: `${air} air · ${note}`,
    }, i => {
      if (i === 4) air = 0;
      else {
        air -= options[i].cost;
        pos = neighbours[i];
        trail.push(pos);
      }
      const find = goals.delete(pos);
      const score = (objective.length - goals.size) / objective.length;
      if (air <= 0) ctx.finish(score, `Out of air and safely back on deck. You mapped ${objective.length - goals.size} of ${objective.length} sites at ${spot.name}.`, spot.name + ' survey');
      else step(!goals.size ? 'All mapped! Watch the reef to finish.' : find ? 'Discovery mapped!' : eddies.has(pos) ? 'The current took an extra breath.' : 'Keep exploring.');
    });
  };
  step(spot.region);
}

// ------- Sailing -------
// Alternate navigation marks and free choices. A straight route through a
// gap can strand you on the wrong side of the next buoy. Lay a navigable
// course first, then place the rocks and optional detours around it.
const yacht = `<path d="M-12 5H12L7 11H-7Z" fill="#e4754b"/><path d="M0 5V-12L-11 2H-1" fill="${cream}"/>
  <path d="M2 -6L10 2H2Z" fill="#ffb84d"/><path d="M0 -12h6l-3 3H0Z" fill="#e35a51" stroke-width="1"/>`;
const buoy = `<ellipse cy="6" rx="13" ry="4" fill="#ffe78e" opacity=".5" stroke="none"/>
  <path d="M-7 7L-3 -4H3L7 7Z" fill="${gold}"/><circle cy="-6" r="4" fill="#ffab32"/>
  <path d="M-4 1H4" stroke="#d55b37" stroke-width="3"/>`;
const shoal = `<ellipse cy="3" rx="17" ry="7" fill="#87d2ba" stroke="none"/>
  <path d="M-14 6L-7 -8L2 -4L6 6Z" fill="#6b8496"/><path d="M-1 6L6 -3L10 -3L15 6Z" fill="#9fadb7"/>`;
const anchorage = `<path d="M-12 7H13M-9 10V4M10 10V4M-5 5V-11Z" stroke-width="2.5"/>
  <path d="M-4 -11H11L6 -6L11 -2H-4Z" fill="${gold}"/>`;
const centre = lane => 60 + lane * 53;

function sailing(ctx) {
  const known = ctx.game.islandLife?.voyages || [];
  const route = ctx.pick(VOYAGES.filter(v => v.level <= ctx.level && (!v.requires || known.includes(v.requires))
    && (v.to !== 'cove' || known.includes('ubin')))) || VOYAGES[0];
  const from = LANDINGS[route.from].name.replace(' landing', '');
  const to = LANDINGS[route.to].name.replace(' landing', '');
  const assisted = ctx.mode === 'assisted', legs = assisted ? 3 : 5;
  const track = [2];
  let perfect = 2, tacks = 2, points = 0;
  const winds = ctx.shuffle(Array.from({ length: legs }, (_, i) => i < 2 ? -1 : 1));
  let spent = 0;
  const chart = winds.map((wind, i) => {
    const course = ctx.pick([-1, 1, 0].filter(d => perfect + d >= 0 && perfect + d < 5 && (d !== -wind || spent < 2)));
    if (course === -wind) spent++;
    perfect += course;
    const rocks = ctx.shuffle([0, 1, 2, 3, 4].filter(lane => lane !== perfect)).slice(0, i % 2 ? 2 : 1);
    return { wind, rocks, mark: i % 2 ? null : perfect, perfect };
  });
  const spacing = 136 / legs, y = i => 149 - spacing * i;
  const step = note => {
    const turn = track.length - 1, here = track[turn];
    const { wind, rocks, mark } = chart[turn];
    const goal = turn === legs - 1 ? 'flag' : 'buoy';
    const options = [-1, 0, 1].map((d, i) => {
      const lane = here + d, cost = d === -wind ? 1 : 0;
      const out = lane < 0 || lane > 4, obstacle = rocks.includes(lane);
      return {
        label: ['← Left', 'Straight', 'Right →'][i],
        detail: out ? 'Shore' : obstacle ? 'Rocks' : cost ? '1 tack' : 'Free',
        tone: obstacle ? 'bad' : assisted && chart[turn].perfect === lane ? 'good' : '',
        disabled: out || cost > tacks, lane, cost, obstacle,
      };
    });
    const scene = picture('#247e91', `<path d="M6 7L23 18L14 33L30 49L18 80L29 93L18 109L26 125L16 147L7 159Q2 156 2 150V15Z" fill="#84bf72"/>
      <path d="M313 8L294 17L306 48L292 73L302 89L293 119L307 130L297 163H306Q318 163 318 149V14Z" fill="#91c584"/>
      ${row(5, i => `<path d="M${centre(i)} 5V161" stroke="#a7dad8" opacity=".45" stroke-dasharray="2 5" stroke-width="1"/>`)}
      ${chart.map(({ wind: dir, rocks: reefs, mark: target }, i) => {
        const h = y(i + 1);
        return `<g opacity="${i < turn ? '.34' : '1'}">
          ${i === turn ? `<rect x="29" y="${h - 12}" width="264" height="24" rx="10" fill="#67b7be" stroke="${gold}"/>` : ''}
          ${label(16, h + 5, dir === 1 ? '→' : '←', ink, 19)}
          ${row(5, lane => at(centre(lane), h, lane === target ? i === legs - 1 ? anchorage : buoy : reefs.includes(lane) ? shoal : waves))}
        </g>`;
      }).join('')}
      <polyline points="${track.map((lane, i) => centre(lane) + ',' + y(i)).join(' ')}" stroke="${cream}" stroke-width="2.5" fill="none" stroke-dasharray="3 4"/>
      ${at(centre(here), y(turn), yacht)}`);
    const aim = mark == null ? 'Pick a gap for the next mark.' : `Reach the gold ${goal}.`;
    ctx.show({
      title: `${from} → ${to}`,
      prompt: `${aim} Wind ${wind > 0 ? '→ right' : '← left'}. Moving against it costs a tack. Avoid rocks.`,
      options, scene, columns: 3, progress: turn / legs,
      status: `${tacks} tacks left · Leg ${turn + 1}/${legs} · ${note}`,
    }, i => {
      const { lane, cost, obstacle } = options[i];
      tacks -= cost;
      const missed = mark != null && mark !== lane;
      // Rocks divert the boat. The chart remains playable after any miss.
      track.push(obstacle ? here : lane);
      points += obstacle ? 0 : missed ? 1 : 2;
      if (track.length > legs) {
        const result = obstacle || missed ? 'Passed the landing.' : `Reached the ${to} flag!`;
        ctx.finish(points / (legs * 2), `${result} Chart score ${points}/${legs * 2}. This was a practice passage.`, `${from} → ${to}`);
      } else step(obstacle ? 'Rocks! Diverted.' : missed ? 'Wide of the mark.' : 'Clear passage!');
    });
  };
  step('Steer one row up.');
}

export function start(ctx) {
  if (ctx.skill === 'fishing') return fishing(ctx);
  if (ctx.skill === 'diving') return diving(ctx);
  if (ctx.skill === 'sailing') return sailing(ctx);
}
