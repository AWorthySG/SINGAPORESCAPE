// O-Level Additional Mathematics. Generate the data from exact roots,
// integer ratios and known turning points so no rounding rule decides a mark.
const powers = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const signed = n => n < 0 ? '− ' + (-n) : '+ ' + n;
const value = n => String(n).replace(/^-/, '−');
const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
function fraction(n, d) {
  let a = Math.abs(n), b = Math.abs(d);
  while (b) [a, b] = [b, a % b];
  const top = value((d < 0 ? -n : n) / a), bottom = Math.abs(d) / a;
  return bottom === 1 ? top : top + '/' + bottom;
}

function card(topic, prompt, correct, wrong, hint, explain, context) {
  const answer = value(correct);
  // Some algebraic slips give the same number for particular parameters.
  // Keep the first three distinct distractors in those cases.
  const others = [...new Set(wrong.map(value))].filter(s => s !== answer);
  return { topic, prompt, correct: answer, wrong: others.slice(0, 3), hint, explain, context };
}

function circleDiagram(x, y) {
  const point = angle => {
    const t = angle * Math.PI / 90;
    return [160 + 45 * Math.sin(t), 57 + 45 * Math.cos(t)].map(n => Math.round(n * 10) / 10);
  };
  const b = point(x), c = point(-y);
  return `<svg viewBox="0 0 320 120" aria-hidden="true" font-family="sans-serif" font-size="12" font-weight="700" fill="#192d40">
    <rect width="320" height="120" rx="12" fill="#fff3d8"/>
    <g stroke="#244562" stroke-width="2" stroke-linejoin="round">
      <circle cx="160" cy="57" r="45" fill="#d5f3ef"/>
      <path d="M160 102L${b.join(' ')}L${c.join(' ')}Z" fill="#ffe298"/>
      <path d="M65 102H259" stroke="#207267" stroke-width="2.5"/>
    </g>
    <text x="156" y="116">A</text><text x="264" y="106">T</text>
    <text x="${b[0]+6}" y="${b[1]+4}">B</text><text x="${c[0]-15}" y="${c[1]+2}">C</text>
    <text x="194" y="94">${x}°</text>
  </svg>`;
}

export const questions = [
  ({ int }) => {
    const a = int(2, 6), b = int(2, 5), c = int(1, 6), s = (a + b) ** 2;
    return card('Tangency', 'For which value of k is the line tangent to the curve?',
      s + c, [s, s - c, 4 * s + c],
      'Equate the two expressions for y. The resulting quadratic must have one repeated root.',
      `At an intersection, (x − ${a + b})² = ${s + c} − k. A single solution requires the right-hand side to equal zero.`,
      `Curve   y = x² − ${2 * a}x + k\nLine   y = ${2 * b}x + ${c}`);
  },

  ({ int }) => {
    const h = int(3, 9), k = int(2, 8), p = h * h + k;
    return card('Completing the square', 'What is the least possible value of f(x) for real x?',
      k, [p, -k, p + h * h],
      'Use half the coefficient of x as the shift inside a squared bracket.',
      `f(x) = (x + ${h})² + ${k}. The square is zero at x = −${h} and cannot be negative.`,
      `f(x) = x² + ${2 * h}x + ${p}`);
  },

  ({ int }) => {
    const s = int(6, 12), p = int(2, 8);
    return card('Roots of a quadratic', 'Find α² + β² without solving for the roots.',
      s * s - 2 * p, [s * s, s * s + 2 * p, s * s - p],
      'Expand (α + β)². Which term do you need to remove?',
      `The coefficients give α + β = ${s} and αβ = ${p}. Thus α² + β² = ${s}² − 2(${p}) = ${s * s - 2 * p}.`,
      `The equation x² − ${s}x + ${p} = 0 has roots α and β.`);
  },

  ({ int }) => {
    const a = int(2, 6), b = a + int(2, 7);
    return card('Quadratic inequalities', `Solve ${a * b} + ${b - a}x − x² > 0.`,
      `−${a} < x < ${b}`, [`x < −${a} or x > ${b}`, `−${b} < x < ${a}`, `−${a} ≤ x ≤ ${b}`],
      'Factorise the expression. A positive value at x = 0 helps you select the region.',
      `The expression is (x + ${a})(${b} − x), positive strictly between −${a} and ${b}. The endpoints give zero.`);
  },

  ({ int }) => {
    const n = int(2, 6), m = int(2, 5), a = n + int(4, 8), k = a * n - n * n - m;
    return card('Factor theorem', `Given that x + ${n} is a factor of P(x), find k.`,
      k, [k + 2 * m, k + m, k + 2 * n * n, -k],
      `The root associated with this factor is −${n}. Substitute that value into P(x).`,
      `P(−${n}) = −${n ** 3} + ${a * n * n} − ${n}k − ${m * n} = 0. Hence ${n}k = ${n * k} and k = ${k}.`,
      `P(x) = x³ + ${a}x² + kx − ${m * n}`);
  },

  ({ int }) => {
    const m = int(2, 5), n = m + int(1, 4), b = int(2, 6), a = b + int(1, 5);
    const p = a + b, q = a * n - b * m;
    return card('Partial fractions', 'What is the value of B?',
      b, [a, -b, p],
      `Multiply both sides by the denominator. Choose x so that the term containing A vanishes.`,
      `At x = −${n}, the identity becomes −${p * n - q} = −${n + m}B. Dividing gives B = ${b}.`,
      `(${p}x + ${q}) / [(x − ${m})(x + ${n})]\n= A/(x − ${m}) + B/(x + ${n})`);
  },

  ({ int, pick }) => {
    const b = pick([2, 3, 5, 6, 7, 10, 11]), a = int(4, 9);
    return card('Surds', `Simplify ${a * a - b} / (${a} − √${b}).`,
      `${a} + √${b}`, [`${a} − √${b}`, `√${b} − ${a}`, `${a * a - b} + √${b}`],
      'The product of two conjugates is a difference of squares.',
      `The numerator equals ${a}² − (√${b})² = (${a} − √${b})(${a} + √${b}). Cancel the common factor.`);
  },

  ({ int }) => {
    const a = int(2, 6);
    return card('Binomial theorem', `Find the constant term in (x² + ${a}/x)⁶.`,
      15 * a ** 4, [15 * a ** 2, a ** 4, 20 * a ** 3, 6 * a ** 4],
      `Taking ${a}/x from r brackets produces the power x raised to 2(6 − r) − r.`,
      `Set 12 − 3r = 0, giving r = 4. Choose 4 of the 6 brackets in 15 ways. The term is 15 × ${a}⁴ = ${15 * a ** 4}.`);
  },

  ({ int }) => {
    const n = int(5, 9), a = int(2, 4), comb = n * (n - 1) * (n - 2) / 6;
    return card('Binomial coefficients', `Find the coefficient of x³ in (1 − ${a}x)${powers[n]}.`,
      -comb * a ** 3, [comb * a ** 3, -(a ** 3), -comb * a],
      'Choose the three brackets that supply a term in x. Keep the sign when cubing.',
      `There are ${comb} ways to choose 3 of ${n} brackets. The coefficient is ${comb} × (−${a})³ = −${comb * a ** 3}.`);
  },

  ({ int }) => {
    const b = int(2, 4), p = int(1, 2), q = p + int(1, 2);
    const u = b ** p, v = b ** q;
    return card('Exponential equations', 'Find the larger real solution for x.',
      q, [p, v, -q],
      `Treat ${b}ˣ as a single variable and factorise the quadratic.`,
      `With t = ${b}ˣ, the equation becomes (t − ${u})(t − ${v}) = 0. The two x-values are ${p} and ${q}.`,
      `(${b}ˣ)² − ${u + v} × ${b}ˣ + ${u * v} = 0`);
  },

  ({ int }) => {
    const b = int(3, 9), h = int(2, 6), k = b ** 2 - 1 - h;
    const log = 'log' + '₀₁₂₃₄₅₆₇₈₉'[b];
    return card('Logarithm domains', 'Which value of x solves the equation?',
      h + 1, [h - b ** 2, h, h + b],
      'Use the product rule for logarithms and require both arguments to be positive.',
      `Let u = x − ${h} > 0. Then u(u + ${b ** 2 - 1}) = ${b ** 2}, so (u − 1)(u + ${b ** 2}) = 0. Only u = 1 is allowed, giving x = ${h + 1}.`,
      `${log}(x − ${h}) + ${log}(x + ${k}) = 2`);
  },

  ({ int }) => {
    const t = int(2, 7), a = int(2, 9) * 100, n = int(3, 5);
    return card('Exponential decay', `When will the reading first fall to 1/${2 ** n} of the initial value?`,
      `${n * t} h`, [`${(n - 1) * t} h`, `${(n + 1) * t} h`, `${2 ** n * t} h`],
      'A constant exponential decay rate gives the same reduction factor in every equal time interval.',
      `The reading halves in ${t} hours. Since ${2 ** n} = 2${powers[n]}, it needs ${n} halvings, taking ${n * t} hours.`,
      `A sensor reading follows R = Ae⁻ᵏᵗ, with t in hours. At t = 0 it is ${a}. After ${t} hours it is ${a / 2}.`);
  },

  ({ int }) => {
    const a = int(1, 3), k = int(2, 5), m = int(1, 3);
    return card('Linear law', `What is y when x = ${m}?`,
      `e^(${a + k * m})`, [`e^(${a - k * m})`, `e^(${k * m})`, `e^(${a + k * m + k})`],
      'Use the gradient and intercept to find ln y, then undo the logarithm.',
      `The straight line gives ln y = ${k}x + ${a}. Substitution gives ln y = ${a + k * m}, so y = e^(${a + k * m}).`,
      `A plot of ln y vertically against x horizontally is a straight line of gradient ${k} and vertical intercept ${a}.`);
  },

  ({ int }) => {
    const m = int(2, 5), c = int(2, 7), x = int(2, 6);
    return card('Linear law', `The point with x = ${x} lies on the original curve. Find its y-coordinate.`,
      m * x * x + c * x, [m * x + c, m * x * x + c, m * x + c * x, 2 * (m * x * x + c * x)],
      'Write down the straight-line equation in terms of the axis labels, then multiply by x.',
      `The line gives y/x = ${m}x + ${c}. Hence y = ${m}x² + ${c}x = ${m * x * x + c * x}.`,
      `The graph of y/x against x is a straight line with gradient ${m} and y/x-intercept ${c}.`);
  },

  ({ int }) => {
    const a = int(2, 8), b = int(1, 5), r = int(2, 6);
    return card('Circles', 'Find the radius of the circle.',
      r, [2 * r, r * r, r + 1, 3 * r, r + 3],
      'Complete a square in x and another in y to locate the centre.',
      `The equation is (x − ${a})² + (y + ${b})² = ${r * r}. The right side is the radius squared.`,
      `x² + y² − ${2 * a}x + ${2 * b}y ${signed(a * a + b * b - r * r)} = 0`);
  },

  ({ int, pick }) => {
    const [p, q, r] = pick(triples), h = int(1, 8), k = int(1, 8);
    return card('Tangents to circles', `Find the gradient of the tangent at (${h + p}, ${k + q}).`,
      fraction(-p, q), [fraction(p, q), fraction(q, p), fraction(-q, p)],
      'The tangent is perpendicular to the radius through its point of contact.',
      `From the centre (${h}, ${k}), the radius moves ${p} units right and ${q} up. Its gradient is ${q}/${p}, so the tangent gradient is −${p}/${q}.`,
      `The circle has equation (x − ${h})² + (y − ${k})² = ${r * r}.`);
  },

  ({ int }) => {
    const a = int(2, 6), b = int(2, 8), u = int(1, 5), v = int(1, 6);
    return card('Coordinate geometry', 'Find the area of triangle ABC in square units.',
      a * b, [2 * a * b, a * b / 2, a * (b + 1)],
      'Use BC as the base. Measure the perpendicular height horizontally from A.',
      `BC is a vertical base of length ${b}. The perpendicular distance from A to BC is ${2 * a}, giving area ½ × ${b} × ${2 * a} = ${a * b}.`,
      `A = (${u}, ${v}), B = (${u + 2 * a}, ${v + a}) and C = (${u + 2 * a}, ${v + a + b}).`);
  },

  ({ int }) => {
    const x = int(32, 52), y = int(56, 74), a = 180 - x - y;
    return { ...card('Circle theorems', 'Find ∠ABC.',
      y + '°', [x + '°', 180 - y + '°', 180 - x + '°'],
      'The angle between the tangent and AB equals the angle subtended by chord AB in the alternate segment.',
      `∠ACB = ∠BAT = ${x}°. Subtract this and ∠BAC from 180° to obtain ${y}°.`,
      `AT is tangent at A. The points B and C lie on the circle on opposite sides of the diameter through A. ∠BAT = ${x}° and ∠BAC = ${a}°. Figure for reference.`),
      figure: circleDiagram(x, y) };
  },

  ({ pick }) => {
    const [a, b, r] = pick(triples);
    return card('Trigonometric ratios', 'Find tan θ.',
      fraction(-a, b), [fraction(a, b), fraction(-b, a), fraction(b, a)],
      'Find the magnitude of cos θ using the Pythagorean identity, then choose its sign.',
      `In quadrant II, cos θ = −${b}/${r}. Divide sin θ by cos θ to obtain −${a}/${b}.`,
      `90° < θ < 180° and sin θ = ${a}/${r}.`);
  },

  ({ pick }) => {
    const [a, b, r] = pick(triples), n = b * b - a * a;
    return card('Double angles', `For an acute angle A, sin A = ${a}/${r}. Find cos 2A.`,
      fraction(n, r * r), [fraction(-n, r * r), fraction(2 * a * b, r * r), fraction(b, r)],
      'Use the version of the cosine double-angle identity that contains only sin A.',
      `cos 2A = 1 − 2 sin² A = 1 − 2(${a}/${r})² = ${fraction(n, r * r)}.`);
  },

  ({ int }) => {
    const b = int(2, 5), a = b + int(1, 3);
    return card('Compound angles', `Given tan A = ${a} and tan B = ${b}, find tan(A − B).`,
      fraction(a - b, 1 + a * b), [fraction(a + b, 1 + a * b), fraction(a - b, 1 - a * b), a - b],
      'The denominator in the tangent subtraction formula uses a plus sign.',
      `tan(A − B) = (tan A − tan B)/(1 + tan A tan B) = (${a} − ${b})/(1 + ${a * b}) = ${fraction(a - b, 1 + a * b)}.`);
  },

  ({ pick, int }) => {
    const [a, b, r] = pick(triples), h = int(2, 9);
    return card('R formula', 'What is the greatest possible value of y?',
      h + r, [h + a + b, h + b, h - r],
      'Combine the sine and cosine terms into a single shifted sine wave. Find its amplitude.',
      `The amplitude is √(${a}² + ${b}²) = ${r}. The largest value of a sine is 1, so the maximum is ${r} + ${h} = ${r + h}.`,
      `y = ${a} sin θ + ${b} cos θ + ${h}, with θ free to take any real value.`);
  },

  ({ pick }) => {
    const [angle, target] = pick([[30, '√3'], [60, '1'], [120, '−1'], [150, '−√3']]);
    const pair = n => `${n / 2}° and ${180 - n / 2}°`;
    return card('Trigonometric equations', `Solve 2 cos(2x) = ${target} for 0° ≤ x ≤ 180°.`,
      pair(angle), [30, 60, 120, 150].filter(n => n !== angle).map(pair),
      'First solve for 2x over one full revolution. Check both quadrants with the required cosine sign.',
      `cos(2x) = ${target}/2. Therefore 2x is ${angle}° or ${360 - angle}°. Halving each gives ${pair(angle)}.`);
  },

  ({ int, pick }) => {
    const a = int(2, 6), m = a + int(1, 6), b = pick([2, 3, 4, 5, 6, 8]);
    return card('Trigonometric modelling', 'Which function models the height in metres at time t seconds?',
      `${m} + ${a} cos(${b}t°)`,
      [`${m} − ${a} cos(${b}t°)`, `${m} + ${a} sin(${b}t°)`, `${m} + ${a} cos(${2 * b}t°)`],
      'Find the midpoint of the two heights, the half-range and the angle travelled per second.',
      `The midline is ${m} m and the amplitude is ${a} m. The seat starts at its maximum, so use positive cosine. Its angle increases by 360° ÷ ${360 / b} = ${b}° each second.`,
      `A seat on a rotating wheel moves from ${m - a} m to ${m + a} m above ground. It starts at the highest point and completes a turn every ${360 / b} seconds at constant speed.`);
  },

  ({ int }) => {
    const a = int(2, 5), b = int(1, 4), n = int(3, 5), t = (a + b) ** (n - 1);
    return card('Chain rule', 'Find dy/dx at x = 1.',
      n * a * t, [n * t, a * t, n * a * t * (a + b), t],
      'Differentiate the outer power, then multiply by the derivative of the bracket.',
      `At x = 1, the bracket equals ${a + b} and its derivative is ${a}. Hence dy/dx = ${n} × ${a + b}${powers[n - 1]} × ${a} = ${n * a * t}.`,
      `y = (${a}x + ${b})${powers[n]}`);
  },

  ({ int }) => {
    const a = int(3, 8), b = int(2, 5);
    return card('Product rule', `At x = 1, the gradient is ke${powers[a]}. Find k.`,
      a + b, [a, b, a * b, a - b, a + b + 1],
      'Both factors depend on x. Differentiate one at a time while keeping the other unchanged.',
      `At 1, the power of x contributes ${b}e${powers[a]} and the exponential contributes ${a}e${powers[a]}. Adding gives k = ${a + b}.`,
      `y = x${powers[b]} e^(${a}x)`);
  },

  ({ int }) => {
    const b = int(2, 6), a = b + int(1, 5);
    return card('Quotient rule', 'What is the gradient of this curve at x = 0?',
      fraction(b - a, b * b), [fraction(a - b, b * b), fraction(b - a, b), fraction(a + b, b * b)],
      'Multiply the denominator by the derivative of the numerator, subtract the opposite product and divide by the denominator squared.',
      `At x = 0, the numerator and denominator both have derivative 1. The gradient is (${b} − ${a})/${b}² = ${fraction(b - a, b * b)}.`,
      `y = (x + ${a})/(x + ${b})`);
  },

  ({ int }) => {
    const a = int(2, 7), b = int(2, 6);
    return card('Differentiating trigonometric functions', `Find the gradient at x = π/${a}.`,
      -a * b, [a * b, -b, 0],
      'Remember the factor from the inner angle. At the given x, that angle is π.',
      `dy/dx = ${a * b} cos(${a}x). Since cos π = −1, the gradient is −${a * b}.`,
      `y = ${b} sin(${a}x), with x in radians.`);
  },

  ({ int }) => {
    const a = int(2, 6), n = int(2, 4), k = 3 * n * n - a;
    return card('Normals', `Find the gradient of the normal to the curve at x = ${n}.`,
      fraction(-1, k), [k, -k, fraction(1, k)],
      'Find the tangent gradient first. The product of the two gradients must be −1.',
      `The derivative is 3x² − ${a}, which equals ${k} at x = ${n}. The normal has gradient −1/${k}.`,
      `y = x³ − ${a}x`);
  },

  ({ int }) => {
    const h = int(2, 6), c = int(1, 9);
    return card('Stationary points', 'At which x-value does the curve have a local minimum?',
      2 * h, [0, h, -2 * h],
      'Set dy/dx to zero and use the sign of the second derivative to distinguish the two points.',
      `dy/dx = 3x(x − ${2 * h}). At x = 0 the second derivative is −${6 * h}. At x = ${2 * h} it is ${6 * h}, so this point is the minimum.`,
      `y = x³ − ${3 * h}x² + ${c}`);
  },

  ({ int }) => {
    const w = int(4, 15), length = 4 * w;
    return card('Optimisation', 'For maximum area, how long should each side perpendicular to the wall be?',
      `${w} m`, [`${2 * w} m`, `${w / 2} m`, `${3 * w} m`],
      `If the two equal sides each have length x, the fenced side parallel to the wall has length ${length} − 2x.`,
      `Area = ${length}x − 2x². Its derivative ${length} − 4x vanishes at x = ${w}. The second derivative is −4, confirming a maximum.`,
      `A community garden has ${length} m of fencing for three sides of a rectangle. A long, straight wall forms its fourth side.`);
  },

  ({ int }) => {
    const r = int(3, 9), speed = int(2, 6), result = 2 * r * speed;
    return card('Related rates', `How fast is the area increasing when the radius is ${r} cm?`,
      `${result}π cm²/s`, [`${r * speed}π cm²/s`, `${2 * r}π cm²/s`, `${r * r * speed}π cm²/s`],
      'Use dA/dt = (dA/dr)(dr/dt), starting from the formula for the area of a circle.',
      `Since A = πr², dA/dt = 2πr × dr/dt = 2π × ${r} × ${speed} = ${result}π cm²/s.`,
      `A circular ripple expands. Its radius increases at ${speed} cm/s.`);
  },

  ({ int }) => {
    const a = int(2, 5), b = int(2, 6), c = int(2, 8);
    const expr = n => `${n} ln(${a}x + ${b}) + C`;
    return card('Integration with logarithms', 'Which expression gives y for x > 0, where C is an arbitrary constant?',
      expr(c), [expr(c * a), expr(c * a * a), expr(-c)],
      'Differentiate ln of the denominator. Compare the resulting numerator with the one given.',
      `The derivative of ln(${a}x + ${b}) is ${a}/(${a}x + ${b}). The required multiplier is ${a * c} ÷ ${a} = ${c}.`,
      `dy/dx = ${a * c}/(${a}x + ${b})`);
  },

  ({ int }) => {
    const a = int(2, 6), b = int(2, 5), y = int(2, 9);
    const at = t => a * t ** 2 + b * t;
    return card('Initial conditions', 'Find y when x = 2.',
      y + at(2) - at(1), [y + at(2), y - at(1), y + at(2) + at(1)],
      'Integrate, then use the given point to find the constant of integration.',
      `An antiderivative is ${a}x² + ${b}x. Its change from 1 to 2 is ${at(2)} − ${at(1)} = ${at(2) - at(1)}. Add this to ${y} to find y = ${y + at(2) - at(1)}.`,
      `dy/dx = ${2 * a}x + ${b}. The curve passes through (1, ${y}).`);
  },

  ({ int }) => {
    const n = 6 * int(1, 4), m = int(2, 7), a = n ** 3 / 6;
    return card('Area between curves', 'Find the area enclosed by the curve and the line in square units.',
      a, [2 * a, 3 * a, -a],
      'Subtract the line from the curve and find where the difference is zero.',
      `The vertical gap is ${n}x − x² = x(${n} − x), positive from x = 0 to ${n}. Its integral over that interval is ${n}³/2 − ${n}³/3 = ${a}.`,
      `Curve   y = ${m + n}x − x²\nLine   y = ${m}x`);
  },

  ({ int }) => {
    const a = int(2, 7), t = int(2, 8), d = a * t * t;
    return card('Kinematics', `How far does the cart travel altogether in the first ${2 * t} seconds?`,
      `${d} m`, [`0 m`, `${d / 2} m`, `${2 * d} m`],
      'Split the interval where v changes sign. Distance counts both directions positively.',
      `The cart reverses at t = ${t}. Each triangular region on its velocity–time graph has area ½ × ${t} × ${a * t} = ${d / 2}. The two distances total ${d} m.`,
      `A cart moves along a straight track with velocity v = ${a}t − ${a * t} m/s, where t is in seconds.`);
  },
];
