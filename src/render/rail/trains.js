// Three small glimpses of the line from the street. Cache the whole view
// by line so every car window and flower is only painted once.
import { scene } from '../cityViews.js';

const ink = '#343044', glass = '#23415d', silver = '#d7e0de', glint = '#fff5d9';
const red = '#e43b48', green = '#15a36d', teal = '#10b2ae', gold = '#ffbc48';

function windows({ rect, line, gradient }, x, y, count, step, height) {
  for (let i = 0; i < count; i++) {
    const left = x + i * step;
    rect(left, y, step - 2, height, gradient(y, y + height, glass, '#498ba4'), ink, 1);
    line(`M${left + 2} ${y + height - 2}l${step * .42} -${height - 4}`, '#8cd3da', 1.5);
  }
}

// North–South. A broad dark windscreen and paired route stripes round
// the corner of the leading car, seen through a gap in the rain trees.
const north = { illustration: 'train-north', draw: scene(p => {
  const { ctx, shape, rect, oval, line, gradient, spray } = p;
  oval(63, 77, 56, 9, '#80b947', '#28524b');
  if (!ctx.worldGardens) for (const x of [19, 69, 102]) {
    line(`M${x} 75l-2 -22m2 13l8 -11`, '#684539', 4);
    spray(x, 58, 1.25);
  }
  for (const [x, y] of [[24, 42], [77, 50]]) {
    ctx.save();
    ctx.translate(x, y);
    shape('M-16 0H16Q14 7 6 10V28L0 31L-7 29V10Q-15 6 -16 0Z', gradient(5, 24, '#857986', '#dad0b9'));
    shape('M0 12L6 10V28L0 31Z', '#766e81', null);
    line('M-11 5L-4 11V26', '#fbe2b5', 1.6);
    ctx.restore();
  }
  shape('M4 37L101 48L120 42V53L101 62L4 46Z', '#aba8aa', ink, 2);
  shape('M4 43L101 57L120 50V54L101 62L4 46Z', '#696379');
  line('M7 40L100 52L117 46', glint, 2.2);
  line('M35 45V49M66 49V54M99 53V60', '#6b687b');
  // The far end of the train recedes towards the left.
  shape('M7 16L21 10L103 7L89 14Z', '#fff4d7');
  shape('M7 16L92 13L94 47L7 37Z', gradient(12, 44, '#fffef0', '#97aabe'), ink, 2);
  shape('M8 20L92 19V35L8 30Z', glass);
  windows(p, 10, 21, 4, 7, 8);
  windows(p, 42, 21, 4, 11, 11);
  shape('M8 31L90 36V40L8 33Z', red, null);
  shape('M8 34L90 41V44L8 36Z', green, null);
  line('M39 15V40M42 15V40', ink, 1.9);
  line('M55 17V42M64 17V43M73 17V45', '#596178');
  line('M10 17L35 16M46 16L83 15', glint, 2);
  shape('M84 18Q85 8 96 7H105Q113 7 116 19L119 40Q119 50 105 52L92 50Q85 49 85 41Z',
    gradient(7, 51, '#fffcef', '#a1b6c4'), ink, 2.2);
  shape('M87 21Q87 11 97 11H105Q112 11 113 21L116 37L103 42L88 38Z', gradient(11, 39, ink, '#396985'));
  line('M90 27L95 19M91 33L99 20M106 32L111 24', '#83cedb', 1.7);
  line('M96 15H105', gold, 2.4);
  line('M87 39L102 43L117 38', red, 3);
  line('M89 43L102 47L116 42', green, 2);
  for (const x of [92, 112]) oval(x, 36, 2.6, 1.7, '#fffbbc', '#ed9933');
  rect(99, 47, 8, 4, glass, ink);
  spray(14, 72, .88, '#ff93a4');
  spray(35, 79, 1.05, '#ff567c');
  spray(88, 80, 1.14, '#ff739d');
  spray(109, 73, .9, '#ffb740');
}) };

// East–West. A silver train leaving a pitched-roof station. The entrance
// stairs and shaded openings under the deck meet a bed of bougainvillea.
const east = { illustration: 'train-east', draw: scene(p => {
  const { shape, rect, oval, line, gradient, spray } = p;
  shape('M6 71L93 61L117 76L98 83L24 86Z', '#76aa4a');
  rect(58, 42, 49, 31, gradient(45, 76, '#624f65', '#43808b'), ink);
  for (const x of [63, 83, 103]) {
    rect(x, 46, 6, 28, '#dfc99d', ink);
    rect(x, 22, 4, 24, glint, ink);
  }
  shape('M51 24L78 5L104 23V29H51Z', '#ffdd93');
  shape('M78 5L99 7L121 23L103 25Z', '#a33144');
  for (const y of [11, 15, 19]) line(`M${69 + y} ${y}l18 1`, '#f99047');
  shape('M46 22L78 3L108 23L105 27L78 11L48 27Z', '#ce4241', ink, 2);
  line('M52 21L78 6L102 21', '#ffbc53', 2);
  oval(78, 20, 4, 4, green, ink);
  rect(52, 27, 66, 4, green, ink);
  shape('M28 70L48 50H69L43 77Z', '#9b94a1');
  for (let i = 0; i < 6; i++) line(`M${33 + i * 3} ${71 - i * 3}h12`, glint);
  line('M42 76L66 52', ink, 3);
  rect(19, 48, 10, 26, '#cdbba3', ink, 2);
  rect(4, 43, 114, 9, '#9c8f85', ink, 2);
  rect(5, 44, 112, 4, glint);
  rect(6, 49, 111, 2, green);
  // Two sets of sliding doors flank each wide saloon window.
  shape('M17 15H57L99 23V44L17 46Z', gradient(17, 43, glint, '#9caebf'), ink, 2);
  rect(38, 23, 60, 12, glass, ink);
  windows(p, 40, 24, 6, 9.7, 10);
  rect(38, 36, 60, 3, red);
  rect(38, 40, 60, 2, green);
  line('M42 20V44M50 20V44M58 20V44M80 23V43M88 23V43', '#485069');
  shape('M7 22Q8 14 18 14H31Q39 14 40 23V42L35 47H11L5 42Z', '#dbe3df', ink, 2.2);
  shape('M9 24Q10 18 16 18H31Q37 18 37 25V33H8Z', gradient(18, 33, glass, '#529bb0'));
  line('M12 30L18 21M26 30L32 21', '#a3e3ea', 2);
  line('M22 19V33', ink, 2);
  line('M8 36H38', red, 3);
  line('M9 39H37', green, 1.8);
  for (const x of [12, 33]) oval(x, 42, 2.4, 1.9, '#fff8b5', ink);
  rect(19, 43, 8, 4, glass, ink);
  rect(97, 29, 21, 14, '#507c86', ink);
  for (const x of [102, 108, 114]) line(`M${x} 30v12`, glint);
  spray(16, 73, 1, '#fc718f');
  spray(55, 80, .73, '#f96497');
  spray(84, 76, 1.25, '#ffae41');
  spray(106, 73, .95, '#ff6590');
}) };

// Jurong Region preview. A short teal train over the canal, with a
// launching crane and branching piers visible behind the reeds.
const jurong = { illustration: 'train-jurong', draw: scene(p => {
  const { shape, rect, oval, line, gradient, spray } = p;
  oval(62, 76, 54, 10, gradient(67, 86, '#287383', '#6addcc'), '#23545a', 2);
  line('M32 76H47M42 81H65M68 73H90M78 80H85', '#fff8bd', 1.8);
  rect(79, 10, 6, 41, gold, ink);
  line('M80 13L85 19L80 25L85 31M60 10L82 3L111 10', ink, 1.5);
  rect(55, 10, 61, 4, gold, ink);
  rect(57, 14, 9, 6, '#be7742', ink);
  line('M109 15V27Q109 31 105 28', ink, 1.5);
  for (const x of [30, 84]) {
    shape(`M${x - 19} 51h12l7 9 8 -9h11l-13 15v12h-11V66Z`, gradient(52, 78, '#717589', '#e6d5b0'), ink, 2);
    line(`M${x - 13} 54l11 11v11`, glint, 1.8);
  }
  shape('M5 39L117 47V56L5 48Z', '#848494', ink, 2);
  line('M7 42L115 50', '#fff0c4', 3);
  shape('M9 22Q11 13 19 13L88 20Q108 23 115 42L110 48L9 39Z', gradient(13, 47, glint, '#adcccf'), ink, 2);
  shape('M11 20L87 27L95 40L11 31Z', glass);
  windows(p, 13, 22, 3, 9, 8);
  windows(p, 44, 25, 4, 10, 8);
  line('M12 35L93 43', teal, 4);
  line('M40 16L41 41M43 17L44 41', ink, 1.8);
  shape('M83 24Q86 18 92 20Q109 24 116 41L111 49L91 47L83 40Z', teal, ink, 2);
  shape('M86 26Q91 19 101 28L112 40L92 38L86 33Z', gradient(23, 40, ink, '#4685a1'));
  line('M90 31L94 26M93 35L98 28', '#89d8e6', 2);
  line('M87 37L95 42L112 44', glint, 2.5);
  oval(105, 44, 3, 1.5, gold, ink);
  spray(14, 68, .89, '#ffab46');
  spray(31, 80, 1.04, '#ffa752');
  spray(106, 70, 1.05, '#f67ca3');
  spray(89, 79, .77, '#ffe487');
}) };

export function trainView(station) {
  const line = station.line || station.codes[0].slice(0, 2);
  if (line === 'EW' || line === 'CG') return east;
  if (line === 'JS' || line === 'JE' || line === 'JW') return jurong;
  return north;
}
