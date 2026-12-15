// Original Secondary Mathematics problems. All variable text in the
// diagrams comes from the small integer ranges in the generators below.
const scalar = x => String(x);
const money = n => '$' + n.toFixed(2);
const units = suffix => n => n + ' ' + suffix;
const tenth = suffix => n => n.toFixed(1) + ' ' + suffix;
const pair = (x, y) => `(${x}, ${y})`;
const power = n => String(n).split('').map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
const standard = (a, n) => `${a} × 10${power(n)}`;
function fraction(a, b) {
  let x = a, y = b;
  while (y) [x, y] = [y, x % y];
  return b === x ? String(a / x) : `${a / x}/${b / x}`;
}

function question(topic, prompt, answer, alternatives, hint, explain, format = scalar, extra = {}) {
  const correct = format(answer);
  // Some misconceptions can give the same value after rounding. Every
  // generator supplies at least three distinct alternatives after formatting.
  const wrong = [...new Set(alternatives.map(format))].filter(s => s !== correct).slice(0, 3);
  return { topic, prompt, correct, wrong, hint, explain, ...extra };
}

const diagram = content => `<svg viewBox="0 0 320 120" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
  stroke="#21364b" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <rect width="320" height="120" rx="14" fill="#fdf4de" stroke="none"/>${content}</svg>`;
const text = (x, y, value, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" stroke="none" fill="#21364b" font-size="12" font-weight="800">${value}</text>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.3" fill="#ffbc55"/>`;
const path = (d, colour = '#21364b') => `<path d="${d}" stroke="${colour}"/>`;
const polygon = d => `<path d="${d}Z" fill="#a9e7d5"/>`;
const axes = (x, y) => path(`M${x} 10V${y}H300m-5 -4l5 4 -5 4M${x - 4} 15l4 -5 4 5`);

export const questions = [
  ({ int, pick }) => {
    const price = 10 * int(6, 24), off = pick([10, 15, 20, 25, 30, 35]);
    const paid = price * (100 - off) / 100;
    return question('Reverse percentages', `A sports bag costs ${money(paid)} after a ${off}% discount. What was its original price?`,
      price, [paid * (100 + off) / 100, paid, paid * (100 - off) / 100],
      'Write the sale price as a fraction of the original price.',
      `The sale price is ${100 - off}% of the original. Divide ${money(paid)} by ${(100 - off) / 100} to recover ${money(price)}.`, money);
  },
  ({ int }) => {
    const p = int(2, 10) * 500, r = int(2, 7), factor = 1 + r / 100;
    const total = p * factor ** 2;
    return question('Compound interest', `A deposit of ${money(p)} earns ${r}% a year, compounded annually. Find the balance after two years with no withdrawals.`,
      total, [p * (1 + r / 50), total - p, p * factor],
      'In year two, interest is earned on the first year’s interest as well.',
      `The balance grows by a factor of ${factor} each year. ${money(p)} × ${factor}² = ${money(total)}.`, money);
  },
  ({ int }) => {
    const k = int(2, 5), d = 6 * k;
    return question('Average speed', `A cyclist rides ${d} km at ${6 * k} km/h, then returns along the same route at ${4 * k} km/h without stopping. Find the average speed for the whole trip.`,
      12 * k / 2.5, [5 * k, 6 * k, 4 * k],
      'Find the time for each leg before averaging over the round trip.',
      `The two legs take 1 h and 1.5 h. The average speed is ${2 * d} ÷ 2.5 = ${12 * k / 2.5} km/h.`, units('km/h'));
  },
  ({ int }) => {
    const b = int(2, 7), a = b + 2, k = int(3, 15);
    return question('Ratio', `Kai and Mira have stickers in the ratio ${a} : ${b}. After Kai gives Mira ${k} stickers, they have equal numbers. How many stickers did they have altogether?`,
      (a + b) * k, [(b + 1) * k, a * k, 2 * (a + b) * k],
      'Each sticker transferred closes the gap by two.',
      `The initial gap of 2 parts was ${2 * k} stickers. One part was ${k}, so the total was ${a + b} × ${k} = ${(a + b) * k}.`);
  },
  ({ int }) => {
    const a = int(3, 8), b = int(4, 9), m = int(2, 5), n = int(7, 11);
    const c = a * b / 10, e = m - n + 1;
    return question('Standard form', `Write (${standard(a, m)}) × (${standard(b, -n)}) in standard form.`,
      standard(c, e), [standard(c, e - 1), standard(c, e + 1), standard(c, m + n + 1)],
      'Multiply the coefficients, add the indices, then normalise the coefficient.',
      `The product is ${standard(a * b, m - n)}. Moving the decimal point one place left increases the power of ten by 1, giving ${standard(c, e)}.`);
  },
  ({ int }) => {
    const a = int(16, 40), b = int(6, 14), p = 2 * (a + b);
    return question('Bounds', `A rectangular tile measures ${a} cm by ${b} cm, both to the nearest centimetre. Find the lower bound of its perimeter.`,
      p - 2, [p - 1, p, p + 2],
      'Apply the rounding error to both dimensions before doubling.',
      `The least dimensions are ${a - .5} cm and ${b - .5} cm. Twice their sum gives ${p - 2} cm.`, units('cm'));
  },
  ({ int }) => {
    const a = int(12, 18), b = int(7, 11), both = int(3, 6), neither = int(1, 5);
    return question('Sets', 'How many students play exactly one of the two sports?',
      a + b, [a + b + both, a + b + 2 * both, a + b - both],
      'Find how many play at least one sport. Compare this with the sum of the two sport totals.',
      `${a + b + both} play at least one. The two totals add to ${a + b + 2 * both}, so ${both} play both. There are ${a + both} − ${both} = ${a} badminton-only students and ${b + both} − ${both} = ${b} tennis-only students. Add to get ${a + b}.`, scalar,
      { context: `Of ${a + b + both + neither} students, ${a + both} play badminton, ${b + both} play tennis and ${neither} play neither.` });
  },
  ({ int }) => {
    const x = int(2, 7), factor = int(2, 5), y = int(3, 10), original = y * factor ** 2;
    return question('Inverse proportion', `y is inversely proportional to x². When x = ${x}, y = ${original}. Find y when x = ${x * factor}.`,
      y, [factor * y, original, original * factor ** 2],
      'The product of y and x² stays constant.',
      `Multiplying x by ${factor} multiplies x² by ${factor ** 2}. Divide y by ${factor ** 2} to get ${original} ÷ ${factor ** 2} = ${y}.`);
  },
  ({ int }) => {
    const a = int(6, 10) / 2, b = int(2, 5) / 2;
    const p = 2 * a + 3 * b, q = 3 * a + 2 * b;
    return question('Simultaneous equations', 'At the same prices, how much does one bun cost?',
      a, [b, (a + b) / 2, a + b],
      'Add the two orders to find the cost of one bun and one drink together.',
      `Together they cost ${money(p + q)} for five pairs. Subtract two pairs from the second order. One bun costs ${money(q)} − 2 × ${money(a + b)} = ${money(a)}.`, money,
      { context: `At a bakery, two buns and three drinks cost ${money(p)}. Three buns and two drinks cost ${money(q)}.` });
  },
  ({ int }) => {
    const a = int(2, 8), b = int(2, 16), n = int(3, 12), c = n * a + b + 1;
    return question('Linear inequalities', `What is the largest integer x satisfying ${c} − ${a}x > ${b}?`,
      n, [n + 1, n - 1, -n],
      'Move the term containing x to the right, keeping its coefficient positive.',
      `Rearranging gives ${a}x < ${c - b}. As ${c - b} = ${a} × ${n} + 1, the largest allowed integer is ${n}.`);
  },
  ({ int }) => {
    const a = int(2, 6), c = int(1, 4);
    return question('Quadratic graphs', `The height of a water jet in metres is h = ${c} + ${2 * a}x − x², where x ≥ 0 is horizontal distance in metres. What is its maximum height?`,
      c + a ** 2, [a ** 2, c + 2 * a ** 2, c + 4 * a ** 2],
      'Complete the square. A squared term cannot be negative.',
      `h = ${c + a ** 2} − (x − ${a})². The square is zero at x = ${a}, so the maximum height is ${c + a ** 2} m.`, units('m'));
  },
  ({ int }) => {
    const m = int(2, 5), k = int(2, 5), y = int(4, 12);
    return question('Coordinate geometry', `A line through ${pair(m * k, y)} is perpendicular to y = ${m}x + 1. Find the y-intercept of the perpendicular line.`,
      y + k, [y - k, y, y - m * m * k],
      'The gradients of two perpendicular non-vertical lines multiply to −1.',
      `The new gradient is −1/${m}. Substituting the point gives ${y} = −${k} + c, hence c = ${y + k}.`);
  },
  ({ int }) => {
    const m = int(2, 5), c = int(2, 6), h = y => 96 - 78 * y / (5 * m + c);
    const a = m + c, b = 4 * m + c;
    const figure = diagram(axes(43, 96) + text(30, 17, 'y') + text(304, 111, 'x') + text(32, 109, 'O') +
      path(`M43 ${h(c)}L268 ${h(5 * m + c)}`, '#147d75') +
      dot(88, h(a)) + dot(223, h(b)) + text(87, h(a) - 11, pair(1, a)) + text(229, h(b) + 17, pair(4, b)));
    return question('Straight lines', `The line passes through ${pair(1, a)} and ${pair(4, b)}. What is y when x = 7?`,
      // b + m equals 7m when c = 2m, so doubling the second y-value stands by.
      7 * m + c, [7 * m, b + m, 7 * m - c, 2 * b],
      'Look for equal changes in x from 1 to 4 and from 4 to 7.',
      `As x increases by 3, y increases by ${b} − ${a} = ${3 * m}. At x = 7, y = ${b} + ${3 * m} = ${7 * m + c}.`, scalar, { figure });
  },
  ({ int }) => {
    const v = 2 * int(3, 9), t = int(3, 7), w = int(3, 9), total = 2 * t + w;
    const x = time => 40 + 225 * time / total;
    const figure = diagram(axes(40, 90) + text(18, 32, v) + text(20, 16, 'm/s') + text(288, 109, 's') +
      polygon(`M40 90L${x(t)} 30H${x(t + w)}L265 90`) +
      `<path d="M40 30H${x(t)}V90M${x(t + w)} 30V90" stroke-dasharray="3 4" stroke-width="1.3"/>` +
      [0, t, t + w, total].map(n => text(x(n), 109, n)).join(''));
    return question('Speed–time graphs', 'What distance does the vehicle travel?',
      v * (w + t), [v * total, v * w, v * (w + t / 2)],
      'Distance is the area between the speed graph and the time axis.',
      `The two triangles together have area ${t} × ${v}. The rectangle has area ${w} × ${v}. The distance is ${v * (w + t)} m.`, units('m'),
      { context: `The vehicle accelerates uniformly from rest to ${v} m/s in ${t} s. It holds this speed for ${w} s, then slows uniformly to rest in ${t} s.`, figure });
  },
  ({ pick, int }) => {
    const [a, b] = pick([[2, 3], [3, 4], [3, 5], [4, 5]]), k = int(3, 15);
    return question('Similar solids', `Two similar solids have corresponding heights in the ratio ${a} : ${b}. The smaller has volume ${k * a ** 3} cm³. What is the larger volume?`,
      k * b ** 3, [k * a * b ** 2, k * a ** 2 * b, k * (a ** 3 + b ** 3)],
      'The volume scale factor uses the cube of the length scale factor.',
      `The volume ratio is ${a ** 3} : ${b ** 3}. Multiply ${k * a ** 3} by ${b ** 3}/${a ** 3} to get ${k * b ** 3} cm³.`, units('cm³'));
  },
  ({ int }) => {
    const k = int(2, 6), area = int(3, 16);
    return question('Map scales', `A park covers ${area} cm² on a map with scale 1 : ${k * 10} 000. What is its actual area in hectares? One hectare is 10 000 m².`,
      area * k ** 2, [area * k, area * k ** 2 * 10, area],
      'Convert the real length represented by 1 cm to metres, then square it.',
      `Each 1 cm represents ${k * 100} m. So 1 cm² represents ${k ** 2} ha and the park covers ${area * k ** 2} ha.`, units('ha'));
  },
  ({ pick, int }) => {
    const [a, b, c] = pick([[4, 3, 5], [12, 5, 13], [15, 8, 17]]), k = int(1, 4);
    const dx = 49 * a / c, y = 60 + 49 * b / c;
    const figure = diagram(`<circle cx="160" cy="60" r="49" fill="#d8f2ea"/>` +
      polygon(`M160 60L${160 - dx} ${y}H160`) + path(`M160 ${y}H${160 + dx}M153 ${y}v-7h7`) +
      dot(160, 60) + text(160, 51, 'O') + text(160, y + 15, 'M') +
      text(148 - dx, y + 5, 'A') + text(172 + dx, y + 5, 'B'));
    return question('Chords', `O is the centre of a circle of radius ${c * k} cm. OM = ${b * k} cm and OM is perpendicular to chord AB at M. Find AB.`,
      2 * a * k, [a * k, c * k, 2 * c * k],
      'The perpendicular from the centre bisects the chord. Use triangle OMA.',
      `AM² = ${c * k}² − ${b * k}² = ${(a * k) ** 2}. Hence AB = 2 × ${a * k} = ${2 * a * k} cm.`, units('cm'), { figure });
  },
  ({ int }) => {
    const angle = int(62, 83), rad = angle * Math.PI / 180;
    const x = 44 * Math.sin(rad), y = 60 - 44 * Math.cos(rad);
    const figure = diagram(`<circle cx="160" cy="60" r="44" fill="#e9f7fa"/>` +
      polygon(`M160 16L${160 + x} ${y}L160 104L${160 - x} ${y}`) +
      text(160, 12, 'A') + text(173 + x, y + 4, 'B') + text(160, 117, 'C') + text(147 - x, y + 4, 'D') +
      text(160, 37, `${180 - angle}°`) + text(160, 87, '?'));
    return question('Circle properties', `ABCD is a cyclic quadrilateral with ∠DAB = ${180 - angle}°. What is ∠DCB?`,
      angle, [180 - angle, 90 - angle, angle / 2],
      'Which angles are opposite each other in the cyclic quadrilateral?',
      `Opposite angles add up to 180°. Thus ∠DCB = 180° − ${180 - angle}° = ${angle}°.`, n => n + '°', { figure });
  },
  ({ pick }) => {
    const exterior = pick([18, 20, 24, 30, 36, 40, 45]), n = 360 / exterior;
    return question('Regular polygons', `Each interior angle of a regular polygon is ${180 - exterior}°. How many sides does it have?`,
      n, [n - 2, n + 2, 2 * n],
      'Find the turn at each vertex on a walk around the polygon.',
      `The exterior angle is 180° − ${180 - exterior}° = ${exterior}°. One full turn gives 360° ÷ ${exterior}° = ${n} sides.`);
  },
  ({ int }) => {
    const north = int(12, 19), east = int(5, 8);
    const a = Math.round(Math.atan(east / north) * 180 / Math.PI);
    const end = 130 + 74 * east / north;
    const figure = diagram(path('M58 87V28m-5 7 5-7 5 7') + text(58, 21, 'N') +
      path(`M130 98V24H${end}`, '#12756e') +
      `<path d="M${end} 24L130 98" stroke-dasharray="4 4"/>` +
      dot(130, 98) + dot(end, 24) + text(130, 113, 'A') + text(end + 14, 28, 'C') +
      text(122, 63, `${north} km`, 'end') + text((130 + end) / 2, 16, `${east} km`));
    return question('Bearings', `A boat travels ${north} km due north from A and then ${east} km due east to C. Find the bearing of A from C to the nearest degree.`,
      a + 180, [a, 90 - a, 360 - a],
      'First find the angle east of north on the direct trip from A to C. Reverse that direction.',
      `The direct bearing from A is tan⁻¹(${east}/${north}) ≈ ${a}°. Add 180° to get the reverse bearing of ${180 + a}°.`,
      n => String(n).padStart(3, '0') + '°', { figure });
  },
  ({ int, pick }) => {
    const r = int(5, 18), angle = pick([45, 60, 72, 90, 120, 135, 150]);
    const arc = 2 * Math.PI * r * angle / 360;
    return question('Sectors', `A circular sector has radius ${r} cm and angle ${angle}° at the centre. Find its perimeter to one decimal place.`,
      arc + 2 * r, [arc, arc + r, 2 * Math.PI * r],
      'Trace the entire boundary. Include both straight edges.',
      `The arc measures (${angle}/360) × 2π × ${r} cm. Add ${2 * r} cm for both radii to get ${(arc + 2 * r).toFixed(1)} cm.`, tenth('cm'));
  },
  ({ int, pick }) => {
    const a = int(5, 8), b = int(10, 17), angle = pick([60, 120]);
    const sum = a * a + b * b, diff = (angle === 60 ? 1 : -1) * a * b, side = Math.sqrt(sum - diff);
    return question('Cosine rule', `Two sides of a triangle measure ${a} cm and ${b} cm. The angle between them is ${angle}°. Find the third side to one decimal place.`,
      side, [Math.sqrt(sum + diff), Math.sqrt(sum), a + b],
      'Use the cosine rule with the included angle. Set your calculator to degrees.',
      `The missing side squared is ${a}² + ${b}² − 2 × ${a} × ${b} × cos ${angle}° = ${sum - diff}. Its length is ${side.toFixed(1)} cm.`, tenth('cm'));
  },
  ({ int }) => {
    const r = int(4, 10), h = int(12, 25), volume = Math.PI * r * r * h / 1000;
    return question('Cylinder capacity', `A cylindrical container has internal diameter ${r * 2} cm and internal height ${h} cm. Find its capacity in litres to two decimal places.`,
      volume, [volume * 4, volume / 4, volume / 10],
      'Find the radius first. One litre occupies 1 000 cm³.',
      `The radius is ${r} cm. Capacity = π × ${r}² × ${h} ÷ 1 000 ≈ ${volume.toFixed(2)} litres.`, n => n.toFixed(2) + ' L');
  },
  ({ int }) => {
    const red = int(3, 9), blue = red + int(2, 5), n = red + blue;
    return question('Without replacement', `A bag holds ${red} red and ${blue} blue counters. Two are drawn at random without replacement. What is the probability of one of each colour?`,
      fraction(2 * red * blue, n * (n - 1)),
      [fraction(red * blue, n * (n - 1)), fraction(2 * red * blue, n ** 2), fraction(red * (red - 1), n * (n - 1))],
      'Count both orders. Remember how many counters remain after the first draw.',
      `Red then blue has probability (${red}/${n})(${blue}/${n - 1}). Blue then red has the same probability. Adding gives ${fraction(2 * red * blue, n * (n - 1))}.`);
  },
  ({ int }) => {
    const n = int(3, 12), result = fraction(2 * n - 1, n ** 2);
    return question('Independent events', `A fair spinner has ${n} equal sectors, one of them gold. It is spun twice independently. What is the probability of at least one gold?`,
      result, [fraction(2, n), fraction(1, n ** 2), fraction((n - 1) ** 2, n ** 2)],
      'It may be easier to find the probability that neither spin is gold.',
      `The chance of missing gold both times is (${n - 1}/${n})². Subtract this from 1 to get ${result}.`);
  },
  ({ int }) => {
    const a = int(3, 8), b = int(5, 12), c = int(9, 13);
    const total = a + b + c, sum = 5 * a + 15 * b + 25 * c, mean = sum / total;
    return question('Grouped mean', 'Using class midpoints, estimate the mean waiting time to one decimal place.',
      mean, [mean + 5, mean - 5, 15],
      'Multiply each midpoint by its frequency. Divide the sum by the number of people.',
      `The weighted total is 5 × ${a} + 15 × ${b} + 25 × ${c} = ${sum}. Dividing by ${total} gives ${mean.toFixed(1)} min.`, tenth('min'),
      { context: `Waiting time t (minutes)     People\n0 ≤ t < 10     ${a}\n10 ≤ t < 20     ${b}\n20 ≤ t < 30     ${c}` });
  },
  ({ int }) => {
    const points = [int(6, 20)];
    for (let i = 0; i < 4; i++) points.push(points[i] + int(4, 8));
    const [low, q1, median, q3, high] = points, x = n => 35 + (n - low) * 250 / (high - low);
    const figure = diagram(path(`M35 54H285M35 42V66M285 42V66`) +
      polygon(`M${x(q1)} 30H${x(q3)}V78H${x(q1)}`) +
      path(`M${x(median)} 30V78`) + points.map(n => text(x(n), 98, n)).join(''));
    return question('Box plots', 'What is the interquartile range of these scores?',
      q3 - q1, [median - q1, high - low, high - q1],
      'The middle half of the scores lies between the two edges of the box.',
      `IQR = upper quartile − lower quartile = ${q3} − ${q1} = ${q3 - q1} marks.`, units('marks'),
      { context: `Five-number summary in marks, from minimum to maximum — ${points.join(', ')}.`, figure });
  },
  ({ int }) => {
    const s = int(2, 5), a = int(2, 3), b = int(16, 25);
    return question('Standard deviation', `A set of readings has standard deviation ${s}. Each reading x is converted to ${a}x + ${b}. What is the new standard deviation?`,
      a * s, [s + b, s, a * s + b],
      'Compare how multiplication and addition affect distances from the mean.',
      `Adding ${b} shifts all readings and the mean equally. Multiplying by ${a} scales each distance from the mean by ${a}, giving ${a} × ${s} = ${a * s}.`);
  },
  ({ int }) => {
    const a = int(5, 9), b = int(1, 3), u = int(5, 9), v = int(2, 4);
    const matrix = (x, name, entries) => text(x - 41, 65, name + ' =') +
      path(`M${x} 29h-6v62h6M${x + 55} 29h6v62h-6`) +
      entries.map((n, i) => text(x + 13 + i % 2 * 29, i < 2 ? 49 : 80, n)).join('');
    const figure = diagram(matrix(74, 'A', [a, b, a + 1, b + 2]) + matrix(212, 'B', [u + 2, u, v + 1, v]));
    return question('Matrix multiplication', 'Find the entry in row 1, column 2 of the product AB.',
      a * u + b * v, [a * u, b * v, a * (u + 2) + b * (v + 1)],
      'Pair the first row of A with the second column of B.',
      `Multiply corresponding entries and add. ${a} × ${u} + ${b} × ${v} = ${a * u + b * v}.`, scalar,
      { context: `Rows of A are ${pair(a, b)} and ${pair(a + 1, b + 2)}. Rows of B are ${pair(u + 2, u)} and ${pair(v + 1, v)}.`, figure });
  },
  ({ int }) => {
    const a = int(2, 5), b = int(3, 6), x = int(1, 3), y = int(1, 4);
    return question('Vectors', `A is at ${pair(a, b)} and B is at ${pair(a + 3 * x, b + 3 * y)}. M divides AB internally so that AM : MB = 1 : 2. What are the coordinates of M?`,
      pair(a + x, b + y), [pair(a + 2 * x, b + 2 * y), pair(x, y), pair(a + 3 * x, b + 3 * y)],
      'From A, travel one third of the displacement from A to B.',
      `The displacement from A to B is ${pair(3 * x, 3 * y)}. Add ${pair(x, y)} to A to get M at ${pair(a + x, b + y)}.`);
  },
  ({ int }) => {
    const a = int(2, 7), b = int(1, 8), k = int(7, 15);
    const term = n => n ** 2 + a * n + b;
    return question('Number patterns', `The nth term is n² + an + b. The first two terms are ${term(1)} and ${term(2)}. Find the term at n = ${k}.`,
      term(k), [term(k - 1), term(k + 1), term(k) - b],
      'Substitute n = 1 and n = 2. Subtract the resulting equations to eliminate b.',
      `The difference is 3 + a = ${term(2) - term(1)}, so a = ${a}. Then b = ${term(1)} − 1 − ${a} = ${b}. The required term is ${k}² + ${a} × ${k} + ${b} = ${term(k)}.`);
  },
  ({ int }) => {
    const a = int(7, 12), b = int(2, 5);
    return question('Algebraic fractions', `For x ≠ ±1, write ${a}/(x − 1) + ${b}/(x + 1) as a single fraction with denominator x² − 1. What is the numerator?`,
      `${a + b}x + ${a - b}`, [`${a + b}x − ${a - b}`, `${a - b}x + ${a + b}`, `${a + b}x`],
      'For each fraction, multiply its numerator and denominator by the factor missing from the denominator.',
      `The numerator is ${a}(x + 1) + ${b}(x − 1) = ${a + b}x + ${a - b}.`);
  },
  ({ int }) => {
    const a = int(3, 8), b = int(9, 14), h = 2 * int(2, 6);
    return question('Composite areas', `A trapezium has parallel sides ${a} m and ${b} m, separated by ${h} m. A triangle of base ${a} m and perpendicular height ${h} m is removed from it. What area remains?`,
      b * h / 2, [(a + b) * h / 2, a * h / 2, (a + b) * h],
      'Calculate the two areas separately using the same perpendicular height.',
      `The trapezium has area ½ × (${a} + ${b}) × ${h} = ${(a + b) * h / 2} m². Subtract the triangle’s ${a * h / 2} m² to leave ${b * h / 2} m².`, units('m²'));
  },
  ({ int }) => {
    const a = int(3, 6), b = int(2, 4), c = int(5, 8);
    const figure = diagram(axes(46, 95) +
      [[46, 72, a], [118, 144, b], [262, 36, c]].map(([x, w, n]) =>
        `<rect x="${x}" y="${95 - n * 9}" width="${w}" height="${n * 9}" fill="#a9e7d5"/>` +
        text(x + w / 2, 89 - n * 9, n)).join('') +
      [0, 10, 30, 35].map(n => text(46 + n * 7.2, 111, n)).join('') + text(1, 25, 'Density', 'start'));
    const n = 10 * a + 20 * b + 5 * c;
    return question('Histograms', 'How many data values are represented in the histogram?',
      n, [a + b + c, 10 * (a + b + c), 20 * b, n - 5 * c],
      'The area of each bar equals its frequency.',
      `Multiply each class width by its density. The total is 10 × ${a} + 20 × ${b} + 5 × ${c} = ${n}.`, scalar,
      { context: `For the intervals 0 to 10, 10 to 30 and 30 to 35, the respective frequency densities are ${a}, ${b} and ${c}.`, figure });
  },
  ({ pick, int }) => {
    const [s, t] = pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6]]);
    const k = int(2, 4);
    return question('Common multiples', `Two shuttle services leave the same stop at 9 am. One runs every ${k * s} minutes and the other every ${k * t} minutes. How long until their next simultaneous departure?`,
      k * s * t, [k * (s + t), k, k * k * s * t],
      'Find the smallest positive time that both service intervals divide exactly.',
      `The highest common factor of ${k * s} and ${k * t} is ${k}. Their lowest common multiple is ${k * s} × ${k * t} ÷ ${k} = ${k * s * t}.`, units('min'));
  },
  ({ int }) => {
    const a = int(2, 7), b = int(8, 14);
    return question('Changing the subject', `Given y = (x + ${a})/(${b} − x), express x in terms of y. Assume x ≠ ${b} and y ≠ −1.`,
      `(${b}y − ${a})/(y + 1)`, [`(${b}y + ${a})/(y + 1)`, `(${b}y − ${a})/(y − 1)`, `(${b} − ${a}y)/(y + 1)`],
      'Multiply by the denominator, move all terms containing x to one side and factorise.',
      `Expanding gives ${b}y − xy = x + ${a}. Collecting the terms gives x(y + 1) = ${b}y − ${a}. Divide by y + 1.`);
  },
];
