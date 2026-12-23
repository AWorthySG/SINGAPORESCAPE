// Original overseas tradespeople. Run from the root with Inkscape and
// ImageMagick installed. The game loads only the finished transparent WebPs.
import { execFileSync } from 'node:child_process';

const port = ['smith', 'carpenter', 'porter'];
const people = {
  johor_bahru: [port, [2, 0, 3], ['#2a638d', '#bf4734', '#3d906d']],
  melaka: [port, [0, 2, 3], ['#b63f31', '#217478', '#8e5086']],
  george_town: [port, [1, 0, 3], ['#398065', '#b75889', '#305e98']],
  batam: [port, [2, 1, 2], ['#be532d', '#417cb0', '#ad7a28']],
  tanjung_pinang: [port, [1, 2, 2], ['#644a9a', '#279474', '#a14743']],
  pekanbaru: [port, [2, 1, 1], ['#388399', '#c26723', '#347968']],
  village_johor_bahru: [['grower', 'tapper', 'sawyer'], [1, 2, 0], ['#638737', '#db8927', '#469189']],
  village_melaka: [['potter', 'clerk', 'kilner'], [0, 2, 3], ['#3b73af', '#449867', '#af513f']],
  village_george_town: [['spicer', 'tea_picker', 'miller'], [2, 0, 3], ['#ad4429', '#3d8e3d', '#b57d30']],
  village_batam: [['shipwright', 'weaver', 'mechanic'], [1, 2, 2], ['#008d91', '#bd3b51', '#3a61ac']],
  village_tanjung_pinang: [['angler', 'netmaker', 'salter'], [2, 1, 2], ['#b24b51', '#0a9574', '#427dc1']],
  village_pekanbaru: [['roaster', 'basketmaker', 'miller'], [2, 1, 2], ['#9a4932', '#5564ae', '#42846c']],
};
const women = new Set(['carpenter', 'grower', 'potter', 'tea_picker', 'weaver', 'mechanic', 'netmaker', 'basketmaker']);
const skins = [
  ['#fff1c6', '#ffbf8e', '#bd6957'], ['#ffdb9d', '#ec9f65', '#a94b39'],
  ['#ffbe80', '#cd7a42', '#843729'], ['#e79a62', '#aa552c', '#63272b'],
];
const ink = '#231e36', gold = 'url(#gold)', steel = 'url(#steel)', deep = 'url(#deep)';
const skin = 'url(#skin)', cloth = 'url(#cloth)', sash = 'url(#sash)', hair = 'url(#hair)';
const style = (fill, width, edge) => `fill="${fill}" stroke="${edge}" stroke-width="${width}"`;
const path = (d, fill, width = 4, edge = ink) => `<path d="${d}" ${style(fill, width, edge)}/>`;
const line = (d, edge = ink, width = 3) => path(d, 'none', width, edge);
const oval = (x, y, rx, ry, fill, width = 0, edge = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(fill, width, edge)}/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const shade = (id, stops, radial = false) => {
  const tag = radial ? 'radialGradient' : 'linearGradient';
  const attrs = radial ? 'cx="36%" cy="32%" r="69%"' : 'x1="0" x2="55%" y1="0" y2="100%"';
  return `<${tag} id="${id}" ${attrs}>` + stops.map((color, i) =>
    `<stop offset="${i / (stops.length - 1)}" stop-color="${color}"/>`).join('') + `</${tag}>`;
};

const wood = 'url(#wood)', porcelain = 'url(#china)', green = 'url(#leaf)', leather = 'url(#hide)';
const dot = (x, y, r, c = gold) => oval(x, y, r, r, c, 2);
const weave = (body, trim) => path('M99 155H209L203 201Q156 218 106 201Z', body, 4) +
  repeat(6, i => line(`M${108 + i * 17} 162l${6 - i * 2} 37`, trim, 3)) +
  repeat(4, i => line(`M105 ${161 + i * 10}q50 13 99 0`, '#734128', 2.8)) +
  path('M99 153Q151 164 209 153L209 165Q153 176 98 165Z', wood, 3);
const tray = () => path('M91 182L211 179L212 196Q142 207 92 197Z', wood, 3.8);
const leaf = (x, y, angle) => group(`translate(${x} ${y}) rotate(${angle})`,
  path('M0 0Q-17 -18 0 -36Q18 -16 0 0Z', green, 2.6) + line('M0 -1L0 -21', '#d1e66e', 2));
function prop(job, variant) {
  switch (job) {
    case 'smith':
      return path('M95 181L199 153L208 162L120 189Z', deep, 3.4) +
        path('M94 169L155 176L185 163L193 178L150 192L98 178Z', steel, 3.5) + dot(122, 178, 5) +
        path('M135 155L183 135L199 139L209 166L158 188L126 175Z', steel) +
        path('M135 155L156 161L199 139L183 135Z', '#fff8dd', 2) +
        line('M156 161L158 186M134 168L150 172', '#35445c', 3) + dot(179, 161, 5);
    case 'carpenter':
      return group('rotate(-12 154 172)', path('M79 154L214 143L226 151L224 190L94 202L80 190Z', wood) +
        line('M95 201L95 163L222 151M81 155L95 163', '#6a3525', 2.8) +
        line('M139 187Q157 176 209 177M108 170Q173 167 177 170', '#ab5d34', 2.5) +
        oval(186, 169, 11, 4, 'none', 2.4, '#975629') +
        path('M121 138H135V180H180V191H121Z', gold, 3) +
        repeat(7, i => line(`M${140 + i * 6} 181v${i % 2 ? 4 : 7}`, ink, 1.6)));
    case 'porter':
      return path('M99 149L168 131L209 144V195L140 211L99 199Z', wood) +
        path('M99 149L140 163L209 144V195L140 211L99 199Z', '#be6836', 2.5) +
        line('M140 163V211M148 199L199 157M104 158L130 193', '#673d30', 3.5) +
        line('M113 203V154L183 136M126 142L174 154V201', '#ffde86', 7) +
        path('M148 171L166 167V182L148 185Z', porcelain, 2);
    case 'grower':
      return group('rotate(13 155 168)', oval(155, 169, 35, 41, gold, 4) +
        repeat(5, i => leaf(155, 140, -65 + 32 * i)) +
        repeat(4, i => repeat(i % 2 ? 3 : 2, j =>
          path(`M${(i % 2 ? 130 : 140) + j * 19} ${152 + i * 13}l7 7l8 -8`, '#e9af2c', 2.4, '#8d592e')))) +
        path('M98 174Q164 199 213 172L198 201Q148 222 106 199Z', wood, 3.5);
    case 'tapper':
      return path('M115 152Q157 94 199 153', 'none', 5) +
        path('M105 153L202 152L194 203Q154 218 115 201Z', steel) +
        oval(153, 153, 49, 10, porcelain, 4) + path('M141 158Q151 160 149 175Q160 186 160 159Z', '#faffec', 1.5) +
        line('M118 173Q154 186 193 174', '#314564', 2.5) + dot(176, 169, 5);
    case 'sawyer':
      return [[109, 171], [122, 143], [133, 190]].map(([x, y]) =>
        path(`M${x} ${y - 15}l69 -11l5 26l-74 3Z`, leather, 3.5) +
        oval(x + 71, y - 11, 14, 14, wood, 3.8) + oval(x + 71, y - 11, 7, 7, 'none', 1.8, '#94462a') +
        line(`M${x + 20} ${y - 4}l30 -5`, '#ec9657', 2)).join('') +
        line('M144 126Q159 166 166 193', '#fed371', 6);
    case 'potter':
      return path('M132 130Q139 143 120 150Q94 170 130 206H180Q216 170 190 150Q171 143 178 130Z', porcelain) +
        oval(155, 131, 24, 6, '#204698', 2.7) +
        line('M120 153Q155 160 190 153M124 194Q155 201 186 194', '#184794', 5.3) +
        repeat(6, i => group(`rotate(${60 * i} 155 176)`, oval(155, 166, 4, 6, '#2677b4'))) + dot(155, 176, 4);
    case 'clerk':
      return group('rotate(-9 149 173)', path('M103 136H194V203H103Z', sash, 4.2) +
        path('M116 136H191V193H116Z', porcelain, 2.5) + line('M126 147H177M126 159H183M126 170H163M126 181H148', ink, 2.7) +
        path('M160 189L166 175L208 138L216 147L174 183Z', gold, 2.8));
    case 'kilner':
      return [[109, 164], [161, 163], [136, 138]].map(([x, y]) =>
        group(`translate(${x} ${y})`, path('M0 0L9 -6H48L53 17L45 22H-1Z', '#b84327', 3) +
          line('M2 1H44V19M44 1L48 -4', '#ffae62', 3))).join('') + tray();
    case 'spicer':
      return ['#b33516', '#fca71a', '#649034'].map((c, i) => group(`translate(${102 + i * 34} ${i === 1 ? 131 : 139})`,
        path('M6 3H27Q39 43 27 49H6Q-6 43 6 3Z', c, 3) +
        line('M9 15L8 35', '#ffdda3', 3) + path('M2 0H31V10H2Z', wood, 3) + dot(19, 27, 7, porcelain))).join('') + tray();
    case 'tea_picker':
      return repeat(7, i => leaf(111 + i * 14, 167, (i - 3) * 15)) + weave(wood, '#f9ce73');
    case 'miller':
      return path('M132 128Q155 134 181 126L174 148Q214 163 198 204Q151 217 113 203Q96 173 140 148Z', porcelain) +
        path('M131 141L178 139V150L131 151Z', sash, 2.8) +
        (variant === 11 ? repeat(6, i => dot(142 + (i % 3) * 12, 172 + Math.floor(i / 3) * 12, 6, gold)) :
          repeat(3, i => group(`rotate(${i * 18 - 18} 156 193)`, path('M156 197L148 176L156 161L164 176Z', gold, 2))));
    case 'shipwright':
      return repeat(8, i => group(`rotate(${i * 45} 157 170)`, path('M152 121L163 121L161 171H154Z', wood, 2.5))) +
        oval(157, 170, 35, 35, 'none', 11, ink) + oval(157, 170, 35, 35, 'none', 6, '#d18a45') + dot(157, 170, 10);
    case 'weaver':
      return path('M102 149L194 130L213 200L121 219Z', sash) +
        repeat(3, i => repeat(4, j => group(`translate(${119 + j * 20 + i * 5} ${158 + i * 20 - j * 4})`,
          path('M0 -9L9 0L0 9L-9 0Z', gold, 1.8) + dot(0, 0, 3, cloth)))) +
        repeat(10, i => line(`M${125 + i * 9} ${216 - i * 2}l3 8`, '#ffc756', 3.2));
    case 'mechanic':
      return path('M108 183L169 149Q165 116 197 112L190 132L203 139L220 119Q229 156 184 162L125 203Z', steel) +
        line('M131 183L167 162', '#344564', 3) + dot(117, 191, 5, deep);
    case 'angler':
      return path('M129 161L90 136L99 167L90 197L129 179Q182 218 220 175Q206 143 154 148Z', steel) +
        path('M130 175Q170 202 210 179Q200 197 156 194Z', porcelain, 1) + dot(199, 167, 6, ink) +
        line('M184 155Q170 179 186 187M149 162L141 176L161 171', '#33759d', 3);
    case 'netmaker':
      return path('M104 144L183 132L220 198L132 216Z', '#448988') +
        repeat(6, i => line(`M${109 + i * 14} ${145 - i * 2}l30 66M${109 + i * 5} ${145 + i * 13}l75 -14`, '#ffe297', 2.8)) +
        repeat(5, i => dot(111 + i * 17, 145 - i * 3, 7, i % 2 ? porcelain : sash));
    case 'salter':
      return path('M102 162L131 140L144 146L163 126L198 145L210 169Z', porcelain) + weave(wood, '#ffe591');
    case 'roaster':
      return path('M154 171L226 130L233 144L176 186Z', leather) + oval(154, 170, 53, 29, deep, 4) +
        repeat(18, i => group(`translate(${120 + (i % 6) * 14} ${159 + Math.floor(i / 6) * 11}) rotate(${i * 80})`,
          oval(0, 0, 8, 5, leather, 1.8) + line('M-5 0L4 0', '#f6bb70', 1.7)));
    case 'basketmaker':
      return oval(152, 158, 45, 34, 'none', 10, ink) + oval(152, 158, 45, 34, 'none', 5, '#e7af62') +
        weave(wood, '#fcda8b') + path('M106 181Q150 193 205 181L204 191Q150 203 107 191Z', sash, 2.5);
    default: throw new Error(job);
  }
}

function worker(job, place, complexion, colour) {
  const woman = women.has(job);
  const older = [1, 4, 7, 9, 11].includes(place) && !woman;
  const comp = ['#ffb144', '#377db1', '#de5c38', '#2d8b83', '#be5654', '#ffc55b'][place % 6];
  const defs = shade('cloth', ['#fff4be', colour, colour, '#222038'], true) +
    shade('sash', ['#ffecac', comp, comp, '#39203d']) +
    shade('hair', older ? ['#d6c9ac', '#786768', '#3b353d'] : ['#79615b', '#342737', '#130e20'], true) +
    shade('skin', skins[complexion], true) +
    shade('gold', ['#bd6421', '#fff7b3', '#ffaf36', '#9a3821']) +
    shade('wood', ['#ffe29a', '#e5a95c', '#9b4b25']) +
    shade('hide', ['#d89154', '#7b432c', '#3f2431']) +
    shade('steel', ['#66809c', '#f3ffff', '#95a9c6', '#36405f']) +
    shade('china', ['#fff8da', '#fffdf2', '#b8cadb', '#8186a7']) +
    shade('leaf', ['#a7e746', '#409633', '#246427']) +
    shade('deep', ['#566189', '#323348', '#19162a']);
  const boot = (x, angle) => group(`translate(${x} 221) rotate(${angle})`,
    path('M-22 -38L-15 7L16 8L23 -41Z', deep) + path('M-17 4L16 3Q38 7 28 25L-19 25Z', leather) +
    path('M-19 18Q3 24 29 16L28 25Q1 29 -19 24Z', deep, 3.5) +
    line('M-12 9L17 8', '#f3bc76', 3.4));
  let art = boot(138, 3) + boot(78, -8);
  if (woman) {
    art += path('M48 43Q31 74 40 113L23 144Q48 165 138 145L163 99Z', hair);
    art += line('M53 81Q63 109 40 136', '#96675c', 3);
  }
  const dress = woman && job !== 'mechanic' && job !== 'carpenter';
  art += path(dress ? 'M75 124L135 121Q169 158 169 223Q106 237 48 218Q60 169 75 124Z' :
    'M76 122L141 116Q166 134 158 174L168 200Q109 219 55 198L64 155Z', cloth);
  art += group(`translate(0 ${dress ? 21 : 0})`,
    line('M61 191Q107 204 160 193', '#ffd87a', 4) +
    repeat(5, i => path(`M${62 + i * 19} ${184 + 4 * Math.sin(i * .7)}l7 -6l6 7l-6 6Z`, sash, 1.6)));
  art += path('M142 122Q186 126 188 148L212 163L197 187L159 172Z', cloth) +
    path('M153 159L184 146L189 164L166 174Z', sash, 3);
  art += path('M79 124L106 151L125 134L139 151L153 122Z', porcelain, 3);
  if (['smith', 'kilner', 'potter', 'roaster', 'sawyer', 'mechanic'].includes(job)) {
    art += path('M79 121L94 123L102 145H135L142 122L153 125L148 152L165 209Q109 223 65 209L86 160Z', job === 'mechanic' ? deep : leather) +
      dot(100, 151, 4) + dot(139, 151, 4) + line('M76 205Q111 214 152 207', '#f1ad64', 2);
  } else art += path('M62 131L84 121L151 182L131 193Z', sash, 3);
  // Round, three-quarter faces, with softer brows than the town watch.
  let head = oval(106, 75, 68, 56, hair, 5);
  head += path('M57 84Q52 40 107 38Q157 29 168 81Q183 118 143 130Q89 145 62 111Q39 117 38 96Q42 76 57 84Z', skin, 4.5);
  head += line('M49 94Q55 89 59 102', '#aa563c', 3.2);
  head += path(['M50 82Q19 39 86 24Q144 2 168 41L168 75L140 46Q114 76 75 73L89 60Q70 68 63 95Z',
    'M50 82Q29 53 53 34Q99 -7 161 39L168 78Q144 63 143 47L115 63L121 52Q73 64 62 94Z',
    'M47 80Q18 35 78 28Q91 4 125 25Q168 17 169 77Q145 74 134 49Q110 69 84 72L95 56Q69 59 63 93Z'][place % 3], hair, 4);
  head += line('M68 63Q73 52 84 49M100 59Q115 55 119 49', older ? '#e3d5c4' : '#977061', 3);
  const eye = (x,y,w) => group(`translate(${x} ${y}) scale(${w} 1)`,
    oval(0, 0, 10, 11, '#fff5d8', 2.3) + oval(1, -.5, 8.6, 10.6, ink) +
    oval(2, 5, 4.7, 3.1, '#9d5b38') + dot(-1.4, -5.2, 3.6, 'white') + oval(5, 2, 1.5, 1.6, 'white') +
    line(woman ? 'M-15 -11Q-10 -6 -8 -10Q1 -15 9 -8' : 'M-10 -8Q0 -14 8 -9', ink, 3) +
    line('M-12 -18Q-2 -24 8 -18', ink, 3.6));
  head += eye(98, 94, 1.13) + eye(149, 91, .9);
  head += '<g opacity=".35">' + oval(79, 106, 11, 5, '#eb493e') + oval(161, 102, 7, 4, '#eb493e') + '</g>';
  head += line('M128 98Q135 101 128 104', '#ad503b', 2.6);
  head += place % 2 ? line('M114 113Q126 123 140 111', '#6e2928', 3.5) :
    path('M112 112Q124 129 141 109Q126 114 112 112Z', '#e96e6c', 2.5, '#6e2928');
  if (!woman && (place % 3 !== 0 || job === 'smith')) head += path('M126 106Q111 102 102 116Q116 117 126 111Q136 116 150 111Q138 101 126 106Z', hair, 2);
  if (woman) head += dot(55, 110, 5.3);
  if (job === 'clerk' || (older && job === 'porter')) head += oval(98, 95, 20, 16, 'none', 3.4, ink) +
    oval(149, 91, 16, 15, 'none', 3.4, ink) + line('M118 91L133 89M79 92L64 87', ink, 4);
  if (['grower', 'tea_picker', 'angler', 'tapper', 'salter', 'basketmaker'].includes(job)) {
    head += path('M15 68Q39 46 110 6Q173 35 206 59Q118 48 15 68Z', wood, 4.3);
    head += repeat(7, i => line(`M110 10L${38 + i * 24} ${61 - i * .9}`, '#9a5925', 2));
    head += path('M11 64Q105 36 207 54L208 64Q129 51 16 75Z', sash, 3.4);
  } else if (job === 'carpenter' || job === 'mechanic') {
    head += path('M33 59Q44 8 103 8Q158 8 172 51Q121 40 33 59Z', job === 'carpenter' ? gold : cloth) +
      path('M34 53Q117 32 194 47Q202 62 165 65L138 55L34 67Z', job === 'carpenter' ? gold : cloth, 3.7) +
      line('M80 39Q81 17 94 13M125 12Q142 23 143 38', '#fff1b9', 3.4);
    if (job === 'carpenter') head += path('M44 92L18 45L22 34L31 40L51 89Z', gold, 2.8);
  } else {
    head += path('M43 66L17 52L20 80L8 100L37 94Z', sash, 3) +
      path('M36 49Q99 21 169 36L176 52Q94 40 39 70Z', sash) +
      repeat(7, i => path(`M${48 + 17 * i} ${54 - 12 * Math.sin(i * .36) - i * .5}l6 -6l6 4l-6 6Z`, gold, 1.3));
    if (job === 'smith') {
      head += line('M71 41L157 34', deep, 12);
      for (const x of [100, 143]) head += oval(x, x === 100 ? 39 : 36, 22, 17, leather, 3.5) +
        oval(x, x === 100 ? 39 : 36, 15, 12, steel, 2.8) + line(`M${x - 6} 40l9 -7`, 'white', 3);
    }
  }
  art += group(`rotate(${(place % 3 - 1) * 3} 111 121)`, head);
  art += path('M62 131Q35 142 43 173L75 185L96 156Z', cloth) + path('M44 164L69 152L82 168L53 186Z', sash, 3);
  art += path('M52 179Q71 205 116 193L114 173L79 172L71 162Z', skin, 3.7);
  art += prop(job, place);
  // Both hands wrap over the cargo. The broad far thumb stays behind the rim.
  art += path('M204 161Q225 158 218 181Q213 194 198 189Q185 184 197 173L205 170Z', skin, 3.6) +
    line('M199 181L209 178', '#ac4e39', 2.5);
  art += path('M84 174Q95 152 107 164L113 171Q128 174 120 187Q112 202 93 192Q85 188 84 174Z', skin, 4) +
    line('M106 171L96 177M112 178L101 183M114 184L106 189', '#98432f', 2.2);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="512" height="512">' +
    '<defs>' + defs + '</defs><g stroke-linejoin="round" stroke-linecap="round">' + art + '</g></svg>';
}

for (const [index, [town, [jobs, tones, colours]]] of Object.entries(people).entries()) {
  for (const [i, job] of jobs.entries()) {
    const png = execFileSync('inkscape', ['--pipe', '--export-type=png', '--export-filename=-'], {
      input: worker(job, index, tones[i], colours[i]),
    });
    const target = 'assets/creatures/townsfolk/' + town + '_' + job + '.webp';
    execFileSync('convert', ['png:-', '-resize', '256x256', '-quality', '94', 'webp:' + target], { input: png });
  }
}
