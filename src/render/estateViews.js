// The residential courtyards share the town scenes' lighting, scale and anchor.
import { scene } from './cityViews.js';
import { estatePainting } from './estateAtlas.js';

const ink = '#343044';
const gold = '#ffcd58';
const cream = '#ffedbd';
const steel = '#455778';

const playground = scene(({ shape, line, oval, rect, gradient, spray }) => {
  spray(106, 51, 1.17);
  spray(15, 54, .96, '#ec7896');
  // Alternating tile curb around a raised bed of sand.
  shape('M3 61L29 47L97 45L121 64V72L98 84L29 87L3 70Z', '#658d9f');
  shape('M3 61L29 47L97 45L121 64L98 77L29 80Z', '#ffdb8b');
  line('M6 62L29 78L98 75L119 64', '#ffeeb0', 3.5);
  for (let i = 0; i < 7; i++) rect(30 + i * 10, 78 - i * .45, 5, 7, '#afd3d2');
  line('M6 64L29 81L98 78L119 67', '#3a5869', 1.5);
  oval(53, 67, 34, 4.7, '#c0845f');
  oval(98, 60, 15, 4, '#c0845f');
  // The tail is a tiled stairway down from the coloured hoops.
  shape('M81 39L96 29L111 55L104 61L82 59Z', '#c34c2f');
  shape('M76 39L91 32L105 59H80L86 53H77L85 47Z', '#ed7132', ink, 1.6);
  line('M78 40L91 34L103 57M80 52H89L84 57', '#ffcf82', 2.5);
  line('M98 34L93 37M101 40L96 43M104 46L99 49M107 52L102 55', steel, 2.7);
  line('M91 33L90 22Q95 17 99 25L113 48V55', ink, 2.7);
  line('M91 32V23Q95 18 98 25L112 48V54', '#f5942e', 1.25);
  // The tunnel dips between the tall head and the tail platform.
  line('M36 38Q68 50 92 37', ink, 6);
  line('M36 38Q68 50 92 37', '#ffd163', 3);
  for (let i = 22; i >= 0; i--) {
    const x = 37 + i * 2.5, y = 31 + 6 * Math.sin(i * Math.PI / 22);
    const paint = ['#3f92d7','#62b2be','#ffdd71','#de4d40','#438bda'][Math.floor(i / 5)];
    oval(x, y, 5.5, 8.7, null, ink, 3.2, -.18);
    oval(x, y, 5.5, 8.7, null, paint, 1.8, -.18);
    oval(x - 2, y - 7.5, 1, .75, cream);
  }
  // Sloping chute with an exposed mosaic cheek.
  shape('M37 33L46 32L79 65L74 72H50L48 59L37 53Z', '#de592e');
  shape('M36 36L45 32L80 64L73 69Z', '#cbdbd9');
  line('M44 36L74 64', '#7293a1', 3);
  line('M38 38L72 69M47 34L78 63', cream, 2);
  line('M49 54L65 70M49 62L56 70M53 61H62M51 66H66', '#933d39', .85);
  // The concrete edge is visible inside the dark contour.
  const head = 'M7 30Q9 23 17 26L23 16L30 18L49 4L47 23L42 37L34 47L34 66H21V51L14 54L9 47L19 44L17 40L8 42Z';
  shape(head, gradient(8, 67, '#ffa235', '#d8472c'), ink, 4.3);
  line(head, '#ffd992', 1.7);
  line('M23 25L30 23L44 10M12 29L17 30M24 49V64M30 48V64M23 53H32M23 59H32', '#ffc362', 1.3);
  line('M38 28L45 25M36 34L42 31M35 41L39 38', '#a73735', 1.8);
  oval(28, 32, 6.6, 8.6, cream, '#9f3928', 1.4);
  oval(27, 32, 4.1, 5.8, ink);
  oval(25.8, 30, 1.4, 1.9, '#fff4c6');
  oval(12, 33, 1.8, 2.4, '#873234');
  for (const [x,y] of [[24,69],[33,74],[49,73],[84,70],[89,67],[98,69]]) oval(x,y,1.5,.8,'#d99a58');
  spray(111, 73, .81, '#ff973d');
});

const busStop = scene(({ shape, line, oval, rect, gradient, spray }) => {
  shape('M4 57L88 45L121 56V74L100 82L13 78Z', '#4f5b70');
  line('M10 60L111 69M10 63L111 72', gold, 1.6);
  shape('M5 65L102 75L85 86L8 82Z', '#c79879');
  line('M10 67L96 76M10 79L83 83', cream, 2.4);
  // A lime green city bus, viewed from the kerb.
  oval(78, 61, 40, 5.5, '#27333e');
  shape('M31 45V15Q31 10 39 10L97 6L116 11Q120 12 120 21V53Q120 59 116 60L90 63L34 56Q31 55 31 45Z',
    gradient(6, 63, '#d0e648', '#71ac2b'), ink, 2);
  shape('M34 14L92 17L116 13L96 8Z', '#e6f39c', '#72944a', 1);
  shape('M33 17L86 20V40L33 36Z', '#1d3048');
  for (let i = 0; i < 4; i++) {
    const x = 36 + i * 10, y = 19 + i * .7;
    rect(x, y, 8, 15, gradient(y, y + 15, '#5685a1', '#294969'));
    line(`M${x+6} ${y+2}l-5 6`, '#89ccce', 1.3);
  }
  rect(74, 22, 12, 33, '#24334a', ink);
  rect(75, 26, 10, 21, '#466982');
  line('M80 24V54M77 33V43M83 33V43', '#93c0b6', 1);
  shape('M89 25Q89 18 93 18L115 16Q118 16 118 23V43L89 46Z', '#172b42');
  shape('M92 29L116 27V40L92 43Z', gradient(28, 43, '#5591b7', '#32506e'), null);
  line('M99 30L93 37M107 30L98 40', '#8cd0d2', 2);
  line('M95 40L103 39M106 39L114 38', ink, 1.7);
  for (const x of [94,100]) line(`M${x} 21h3v5h-3ZM${x} 23.5h3`, '#ffb341', 1.1);
  line('M107 21H114M107 24H112', '#ffb341', 1.2);
  shape('M90 49L117 46V55L91 58Z', '#49535a');
  line('M93 51L97 52M111 51L116 49', '#fff19d', 2.8);
  rect(101, 55, 7, 3, gold, ink, .7);
  for (const [x,y] of [[45,54],[68,57],[91,59]]) {
    oval(x,y,5.4,7.5,'#192231', ink, 1.8);
    oval(x,y,3.4,4.6,'#909ea0');
    oval(x,y,1.8,2.7,steel);
  }
  // Planted roof over a sloping steel frame and two slatted seats.
  shape('M13 37H57V69L12 68Z', '#729698');
  line('M19 43L35 64M27 43L39 59', '#b5dacc', 2);
  for (const x of [12,35,58]) {
    line(`M${x} 40l4 33`, ink, 5);
    line(`M${x} 40l4 33`, '#d0d6c3', 2.5);
  }
  for (const x of [18,41]) {
    line(`M${x+2} 65v9M${x+14} 65v9`, ink, 2.5);
    rect(x, 58, 17, 6, '#ebb346', ink);
    rect(x - 1, 65, 19, 4, '#de8237', ink);
    line(`M${x+1} 61h15M${x} 66h17`, cream, 1);
  }
  shape('M4 35L14 24H61L66 34V41L5 42Z', '#9cafad', ink, 1.9);
  shape('M5 35L14 24H60L65 34Z', '#658d45', ink);
  for (let x = 14; x < 62; x += 9) spray(x, 31, .45);
  line('M6 36L63 35M21 25L17 34M42 25V34', '#e9deaa', 1.5);
  rect(66, 37, 3, 42, '#ced1be', ink);
  rect(60, 32, 15, 21, '#2064a2', ink, 1.6);
  rect(63, 35, 9, 10, cream);
  rect(64, 37, 7, 4, '#225588');
  line('M64 45V47M71 45V47', cream, 1.8);
  rect(61, 49, 13, 3, '#65b547');
  spray(12, 79, .74);
});

const court = scene(({ shape, line, oval, rect, gradient, spray }) => {
  for (const [x, y, s] of [[23,34,1],[37,29,1.25],[49,34,1],[78,30,1.24],[98,32,1.02]]) spray(x,y,s);
  // See-through fence at the baseline.
  rect(14, 19, 96, 21, '#3a676678', '#21494a', 1.6);
  for (let x = 15; x < 109; x += 5) line(`M${x} 20v18`, '#40726c', 1);
  line('M14 27H109M14 34H109', '#7bb8aa', 1.1);
  for (const x of [14,38,86,110]) {
    line(`M${x} 16v26`, ink, 3.5);
    line(`M${x-.5} 16v26`, '#6f9794', 1.6);
  }
  shape('M15 38H109L121 80L117 85H7L3 81Z', '#994849', ink, 2);
  shape('M18 41H106L116 80H8Z', gradient(41, 81, '#178875', '#30ad91'), '#feb359', 2.2);
  // Foreshortened free throw lane, circle and three point arc.
  line('M27 43Q28 72 62 73T97 43', '#f9efbd', 1.4);
  oval(62, 58, 16, 7, '#fac234', cream, 1.3);
  shape('M49 42H75L79 58H45Z', '#276bbe', cream, 1.35);
  line('M48 56L50 54M53 53L58 52M62 52H66M70 53L74 55M39 79H85', '#9fdce2');
  shape('M47 80Q62 70 77 80Z', '#f5ad29', cream, 1.4);
  // Hoop, square target plate and braided net.
  oval(63, 43, 9, 2, '#14535b');
  rect(59, 14, 6, 29, '#2f559e', ink, 1.6);
  line('M60 20V41', '#7acedf', 1.45);
  rect(43, 4, 38, 23, '#ede4bc', '#25334e', 2.1);
  rect(45, 6, 34, 19, '#a7d7d7', '#366880', 1);
  line('M51 8L47 13M57 8L47 19', '#def2d8', 1.6);
  rect(55, 13, 14, 10, null, '#ca433d', 1.9);
  shape('M53 25L57 36H67L71 25Z', '#4162869e', ink, 1.6);
  for (const x of [54,59,64]) {
    line(`M${x} 27l4 8M${x+6} 27l-4 8`, cream, 1.2);
  }
  oval(62, 25, 9.4, 2.9, '#75223a', ink, 2.8);
  oval(62, 25, 9.4, 2.9, null, '#fe6332', 1.6);
  oval(95, 73, 10, 3, '#1d655f');
  oval(93, 66, 8, 8, gradient(58,74,'#ffa53f','#dc4725'), ink, 1.6);
  line('M88 60L99 71M86 70L98 60M85 64Q93 66 91 73M93 58Q93 65 101 65', '#6b3328');
  oval(89, 63, 2, 1, '#ffd480');
  spray(12, 48, .77, '#ec6092');
  spray(112, 48, .81, '#f59032');
});

const walkway = scene(({ ctx, shape, line, rect, oval, gradient, spray }) => {
  // The paving and the canopy share the same diagonal vanishing lines.
  shape('M8 53L50 46L119 70L69 86L6 63Z', '#a37365');
  shape('M8 51L49 44L118 67L69 82L6 60Z', '#e5bb87');
  shape('M18 54L51 48L111 67L74 77Z', '#818b91', null);
  line('M16 58L78 80M35 69L78 55M53 75L97 63', '#b5aba0', 1.35);
  line('M12 54L76 77L113 67', '#ffdf95', 1.65);
  spray(92, 46, 1.02);
  spray(106, 51, .91, '#f27296');
  // Cream supports and splayed knee braces.
  for (const [x,y] of [[46,48],[74,56],[105,66],[15,58],[40,67],[68,78]]) {
    const support = `M${x} ${y}v-30l-9 -10M${x} ${y-30}l10 -13`;
    line(support, ink, 5.8);
    line(support, '#fed395', 3.4);
    line(`M${x-1} ${y-3}v-26`, cream, 1.15);
    rect(x - 3.5, y - 4, 7, 5, '#799399', ink);
  }
  // Roof ribs follow a shallow vault. The nearer end shows the soffit.
  shape('M5 21Q11 6 27 5Q42 4 53 12L118 27L117 35L63 46L5 27Z', '#526978', ink, 2.1);
  shape('M6 21Q20 -3 53 12L118 27Q88 15 63 40Z', gradient(8,40,'#93ddd7','#32868e'));
  for (let i = 0; i < 7; i++) {
    const x = 9 + i * 8.6, y = 21 + i * 2.75;
    const rib = `M${x} ${y}q${17+i*.7} -20 ${47+i} ${-9-i*.65}`;
    line(rib, '#37677a', 3.3);
    line(rib, '#b8eed1', 1.4);
  }
  shape('M63 41Q85 14 118 27L118 32Q87 22 63 46Z', '#edd397');
  line('M6 21L63 40M11 11L71 27', '#f1dfac', 2);
  line('M64 43L116 32', '#daa169', 2.5);
  for (const [x, y] of [[17,63],[39,73]]) {
    rect(x - 11, y - 4, 22, 9, '#b25840', ink, 1.55);
    line(`M${x-10} ${y-1}h20`, '#ed9762', 2);
    spray(x, y - 6, .96, x === 17 ? '#f98735' : '#ec5084');
  }
  function bike(x, y, s, paint) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(s,s);
    oval(0,0,19,2.5,'#41354477');
    for (const a of [-11,11]) {
      oval(a,-7,6.8,6.8,null,ink,2.35);
      oval(a,-7,5.35,5.35,null,'#b6d8d0',.9);
      line(`M${a-4} -11l8 8M${a+4} -11l-8 8`, steel, .8);
    }
    const frame = 'M-11 -7L-4 -15L0 -7ZM-4 -15L8 -16L0 -7M11 -7L7 -21H12M-4 -15L-6 -20';
    line(frame, ink, 3.6);
    line(frame, paint, 1.7);
    line('M-9 -20H-4', ink, 3.5);
    oval(0,-7,2.35,2.35,'#a3b4a4', ink);
    shape('M10 -20H18L16 -14H12Z', '#cd893f', ink, 1);
    line('M12 -18H16', cream);
    ctx.restore();
  }
  bike(61,77,.82,'#50caf0');
  bike(94,81,1,'#ff6345');
  spray(115,79,.7,'#ffc440');
});

export const ESTATE_VIEWS = {
  playground: { draw: playground },
  busStop: estatePainting('busStop', busStop),
  court: { draw: court },
  walkway: estatePainting('walkway', walkway),
};
