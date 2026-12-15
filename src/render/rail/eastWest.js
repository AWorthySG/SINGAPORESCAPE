// Hand-drawn 124 × 90 streetscapes. The shared details are small building
// components so the outline of each landmark stays independent.
import { scene } from '../cityViews.js';

const ink = '#343044', jade = '#18494f', sun = '#ffe4a1', gold = '#ffbe42';
const ivory = '#fff1d0', red = '#d44942', aqua = '#91ebdf', sky = '#3c9aba', teal = '#24667d';

function view(label, street, paint) {
  return { label, street, draw: scene(s => {
    const { rect, gradient, line, shape, oval, spray } = s;
    const wet = ['water', 'port'].includes(street);
    const green = ['park', 'sport'].includes(street);
    oval(62, 73, 58, 13, wet ? '#60cbd2' : green ? '#a6cb50' : '#efbf87', ink, 1.6);
    if (wet) line('M30 80h16m10 3h15m6 -4h20M18 76h9', ivory, 1.7);
    else line('M12 76Q60 91 111 76', green ? '#daf684' : ivory, 1.5);
    function windows(x, y, cols, rows, w = 7, h = 7) {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const lit = (i + j * 3) % 7 === 2;
        rect(x + w*i, y + h*j, w-2, h-2, lit ? gold : teal, ink, .8);
        rect(x + w*i, y + h*j, w-2, 1.5, lit ? ivory : aqua);
      }
    }
    function glass(x, y, w, h, panels = 6) {
      rect(x, y, w, h, gradient(y, y+h, '#68d8de', '#315485'), ink, 1.5);
      for (let n = 1; n < panels; n++) rect(x+n*w/panels, y+1, 1.3, h-2, jade);
      line('M'+(x+3)+' '+(y+3)+'h'+(w-6), '#c3fcf7', 1.5);
    }
    function tower(x, y, cols, rows, wall = ivory) {
      const w = cols*7+4, h = rows*7+7;
      rect(x, y, w, h, wall, ink, 1.5);
      shape('M'+(x+w)+' '+y+'l6 4v'+(h-6)+'l-6 2Z', '#9a817c');
      windows(x+3, y+4, cols, rows);
    }
    function tree(x, y, r = 1) {
      line('M'+x+' '+y+'v-20', ink, 4);
      line('M'+x+' '+(y-2)+'v-18', '#c68a56', 2);
      spray(x, y-18, r);
      spray(x-4, y-14, r*.62);
    }
    paint({ ...s, windows, glass, tower, tree });
    if (!wet) spray(14, 76, .78, '#ff6b7b');
    spray(109, 76, .82, '#ffb63c');
  }) };
}

export const places = {
  pasir_ris: view('Pasir Ris Park birdwatching tower', 'water', ({ shape, spray, rect, line, oval }) => {
    for (const x of [15, 34, 76, 91, 108]) {
      line('M'+x+' 46v13l-8 10m8-10l7 8m-7-8v10', '#694738', 3);
      spray(x, 48, 1.15);
    }
    for (const x of [38, 48, 76, 85]) rect(x, 17, 4, 58, '#bd7950', ink);
    for (const y of [29, 47, 65]) {
      rect(34, y-8, 58, 2, '#f7cf8e', ink);
      for (let x=36; x<92; x+=6) rect(x, y-6, 2, 6, ink);
      rect(32, y, 62, 4, '#de9652', ink);
    }
    line('M46 63l28-12m1-5L48 33', sun, 3);
    shape('M26 19L53 4H72L99 19Z', '#527f56', ink, 2);
    line('M44 17L56 7M73 8L84 17M30 18H95', '#cee579', 2);
    shape('M8 84L34 65H68L44 85Z', '#cb885b');
    line('M18 78H52M25 73H58M31 69H63M14 80V69L35 56V65', '#744133', 2);
    oval(27, 60, 6, 3, sky, ink, 1, -.35);
    shape('M28 58L39 59L30 61Z', gold);
    line('M96 11q4-4 9 2q2-6 9-6', ink, 2);
  }),

  tampines: view('Our Tampines Hub', 'sport', ({ shape, rect, oval, line, glass, gradient }) => {
    glass(12, 21, 98, 41, 11);
    shape('M10 18Q60 6 114 18L109 26Q60 17 15 27Z', ivory);
    for (const x of [17, 27, 38, 77, 88, 99]) line('M'+x+' 23l6 16-5 15', ivory, 3);
    shape('M9 35Q29 31 49 43L38 61L9 57ZM114 35Q89 32 74 43L85 61L114 57Z', '#e9b363');
    rect(47, 29, 29, 19, ink);
    rect(49, 31, 25, 14, gradient(31, 45, sky, teal));
    line('M54 36h15m-10 5h5', sun, 2);
    oval(62, 62, 55, 17, '#e67546', ink);
    oval(62, 62, 49, 14, null, ivory);
    shape('M29 52H95L111 72H13Z', '#65a85b', ivory, 1.5);
    line('M62 53V71M26 57h13v10H21M99 57H86v10h18', ivory);
    oval(62, 62, 10, 5, null, ivory);
    line('M24 65v-8h8v8M91 65v-8h9v8', ivory, 2.2);
  }),

  simei: view('Simei’s Four Beauties', 'estate', ({ tower, rect, oval, line, shape, spray }) => {
    tower(23, 5, 5, 8, '#efb89a');
    tower(64, 13, 4, 7, '#fee5ae');
    rect(12, 38, 98, 36, jade, ink, 2);
    for (let i=0; i<4; i++) {
      const x = 16 + i*23;
      rect(x, 41, 20, 30, ['#edd6ae','#abdddf','#fde7aa','#efa9a2'][i], sun);
      oval(x+10, 55, 7, 9, ink);
      oval(x+6+i*2, 48, 4+i%2, 4, ink);
      oval(x+11, 56, 4.8, 5.9, '#ffdbac');
      line('M'+(x+10)+' 55h1m2 0h.2', ink);
      shape('M'+(x+2)+' 69q1-11 9-8q7 1 8 8Z', [red,sky,'#8752a4','#1d9580'][i]);
      line('M'+(x+6)+' 62l5 5 4-5', ivory, 1.4);
      oval(x+5, 51, 2.6, 2.6, '#f7616c', sun);
    }
    spray(11, 37, .79);
  }),

  tanah_merah: view('Tanah Merah interchange', 'condo', ({ tower, glass, shape, line, rect, oval }) => {
    tower(77, 4, 4, 7);
    tower(50, 14, 3, 6, '#ffbc91');
    for (const x of [29, 83]) shape('M'+x+' 76V60l-7-9h25l-7 9v16Z', '#b7b7ae');
    rect(5, 47, 114, 7, ivory, ink, 2);
    for (const x of [9, 45, 81]) shape('M'+x+' 33q17-28 36 0Z', '#bf5947');
    glass(13, 34, 96, 12, 13);
    shape('M24 41Q17 41 15 50L14 58H116V41Z', '#efe7d7', ink, 2);
    glass(34, 44, 80, 7, 10);
    shape('M24 43H30V50H18Z', teal);
    rect(32, 53, 82, 3, red);
    oval(20, 54, 2, 2, gold);
    line('M12 61H115M12 65H115', ink, 2);
  }),

  bedok: view('Bedok Interchange Hawker Centre', 'market', ({ glass, rect, shape, line, oval, windows }) => {
    glass(29, 14, 73, 45, 12);
    line('M31 24H99M31 32H99', ivory, 2);
    rect(11, 42, 101, 28, '#bb6740', ink);
    windows(16, 48, 7, 1, 13, 18);
    shape('M6 37L48 26H99L118 37V46H6Z', '#eb9a4c', ink, 2);
    line('M9 39H116M16 46V66M42 46V67M81 46V66M106 46V67', sun, 2.5);
    oval(61, 74, 32, 10, '#2e98a1', ink, 2);
    for (const [x,y] of [[47,72],[73,72],[60,66],[60,77]]) {
      oval(x, y, 9, 4.8, ivory, ink);
      oval(x, y-1, 6, 3, '#a34f23');
      line('M'+(x-3)+' '+y+'l3 -2m1 1h2', gold, 1.6);
    }
    line('M53 57q-4-4 0-8M67 56q-4-4 0-8', ivory, 1.8);
  }),

  kembangan: view('Siglap Canal at Kembangan', 'water', ({ tree, tower, line, shape, oval }) => {
    tower(32, 12, 4, 5);
    tree(15, 58, .93); tree(95, 49, 1.2);
    shape('M8 67L43 44H89L115 68L99 75H11Z', '#94b956');
    shape('M28 80L55 45H71L86 83Z', '#4dafcc');
    line('M17 76L50 44M93 79L76 44', '#f6d2ac', 5);
    shape('M7 59Q55 42 109 58v6Q57 50 7 65Z', ivory);
    line('M8 55Q55 38 109 54M7 58v-6M31 53v-6M55 51v-6M79 53v-6M106 59v-6', jade, 2);
    for (const x of [81,102]) oval(x, 68, 7, 7, null, ink, 2.5);
    line('M81 68l5-9 6 9H81m11 0 7-10H86m16 10-6-14h4', red, 2);
    line('M83 57h6', ink, 2);
    line('M52 66h11m-17 6h12m5 2h11', aqua, 2);
  }),

  eunos: view('Eunos station pavilion', 'heritage', ({ shape, windows, line, rect, spray }) => {
    spray(17, 54, 1.1); spray(98, 40, 1.2);
    rect(15, 43, 96, 28, ivory, ink, 2);
    windows(19, 49, 8, 1, 11, 20);
    shape('M4 47L38 18H88L121 47Z', '#a64137');
    shape('M9 48Q42 37 60 7Q80 35 114 48Z', '#923340', ink, 2);
    shape('M27 46L60 17L94 46Z', '#e9ca92');
    for (let x=42;x<81;x+=6) rect(x, 37-Math.min(x-41,81-x)*.78, 3, 7+Math.min(x-41,81-x)*.78, '#753744');
    line('M13 46Q43 35 71 2M108 46Q80 35 51 2', gold, 2.5);
    for (const x of [16,37,84,106]) rect(x, 47, 4, 25, '#dc7650', ink);
    line('M39 69H83M35 73H87M31 77H91', '#93534c', 3);
  }),

  paya_lebar: view('SingPost Centre', 'mall', ({ tower, rect, glass, line, shape }) => {
    tower(28, 6, 9, 7, '#d9c5ad');
    rect(56, 6, 9, 48, '#346087', ink);
    rect(7, 42, 110, 32, ivory, ink, 2);
    glass(11, 46, 100, 24, 13);
    line('M12 57H110', ivory, 2);
    shape('M8 45L36 39L56 48V53L38 47L8 51Z', red);
    shape('M66 45L82 39H115V47H83L66 54Z', '#2460a1');
    rect(47, 51, 31, 24, '#315b9b', ink, 2);
    rect(49, 54, 27, 17, ivory, ink);
    line('M49 54l13 10 14-10M49 71l9-10m18 10-10-10', red, 2);
  }),

  aljunied: view('Lorong 25A shophouses', 'shops', ({ rect, oval, line, shape }) => {
    for (const [x,y,wall] of [[10,25,'#f2ad68'],[44,14,'#60c7b2'],[78,21,'#ef9792']]) {
      rect(x, y, 34, 48, wall, ink, 1.8);
      shape('M'+x+' '+y+'l5-8h24l5 8Z', red);
      rect(x+2, y+1, 30, 3, ivory);
      for (const dx of [5,19]) {
        oval(x+dx+5, y+11, 5, 5, '#476276', ivory, 2);
        rect(x+dx, y+11, 10, 11, jade, ivory);
        for(let i=0;i<3;i++) rect(x+dx+1, y+12+i*3, 8, 1, aqua);
      }
      rect(x+4, 52, 27, 21, ink);
      rect(x+8, 55, 10, 16, '#c2814a');
      shape('M'+(x-2)+' 53l5-9h29l4 9Z', wall);
      for(const dx of [3,14,25]) rect(x+dx,45,5,7,ivory);
    }
    line('M8 62Q58 76 115 58', ink);
    for(const x of [22,48,74,99]) oval(x, x>90 ? 66 : 70, 5, 6, red, sun);
  }),

  kallang: view('Former Kallang Airport', 'heritage', ({ shape, rect, line, oval, glass, tree }) => {
    tree(18,56); tree(112,53,.7);
    for (const y of [43,55]) {
      rect(8,y,106,15,ivory,ink);
      glass(11,y+3,100,7,18);
      line('M6 '+y+'h110', '#b39788', 3);
    }
    rect(43,27,37,47,ivory,ink,2);
    glass(49,33,25,41,5);
    rect(39,26,45,5,ivory,ink);
    shape('M45 25L42 14H81L78 25Z', teal);
    line('M41 14H82M51 16v8m10-8v8m10-8v8',aqua,2.2);
    oval(61,13,22,3,ivory,ink,2);
    line('M61 11V2M55 11V5M67 11V6', ink, 2);
    shape('M51 60Q61 47 72 60V74H51Z', jade, ivory, 2);
    rect(36,74,51,4,'#b29283',ink);
  }),

  lavender: view('ICA Services Centre', 'civic', ({ glass, rect, line, shape, tree }) => {
    glass(24,12,75,56,12);
    shape('M15 15L27 5H101L111 14Z', ivory);
    for (let y=18; y<62; y+=6) rect(22,y,79,2.5,'#ebdbc5');
    for(const x of [18,61,98]) rect(x,13,7,55,'#ba9885',ink);
    glass(31,40,30,33,5);
    shape('M13 53L42 46L108 48L99 55H14Z', '#b8d7e2');
    line('M20 54v18m76-18v18M71 52v20', ivory, 3);
    tree(100,72);
    rect(32,63,24,14,teal,ink);
    line('M37 66v8m8-8h-4v8h4m2 0 3-8 3 8m-5-3h4', ivory, 1.7);
  }),

  bugis: view('DUO towers', 'towers', ({ gradient, shape, ctx, line, tree, glass }) => {
    for(const d of ['M11 22L38 13L56 17Q31 51 52 75H11Z','M66 6L91 3L110 13V74H66Q96 48 66 6Z']) {
      shape(d,gradient(8,76,'#4e9db9','#283959'),ink,2.5);
      ctx.save();
      ctx.clip(new Path2D(d));
      for(let y=3; y<80; y+=9) for(let x=6; x<119; x+=10) {
        line('M'+(x+(y%2)*5)+' '+y+'l5 3v6l-5 3-5-3v-6Z','#efc075',1.1);
      }
      ctx.restore();
      line(d,sun,1);
    }
    glass(16,64,86,11,11);
    line('M10 59Q53 72 112 56', ivory, 3);
    tree(56,74,.76); tree(95,74,.55);
  }),

  tanjong_pagar: view('Guoco Tower and City Room', 'towers', ({ rect, glass, shape, line, tower, spray }) => {
    tower(79,25,3,5,'#8a9ab5');
    glass(35,4,39,65,7);
    shape('M74 4L84 12V65L74 69Z', '#30425d');
    rect(29,15,11,53,'#24607b',ink);
    for(let y=12;y<60;y+=6) line('M42 '+y+'h31l8 2',aqua,1.2);
    for(const x of [14,44,76,108]) line('M'+x+' 49v25',ink,3.7);
    shape('M9 43L58 37L117 45L107 58H17Z','#a3dbd8',ink,2);
    for(let x=15;x<99;x+=17) line('M'+x+' 44l15 13 7-13',ivory,1.9);
    line('M10 45H114M17 56H108',jade,2);
    spray(43,72,.62);spray(86,71,.72);
  }),

  outram_park: view('Bowyer Block clock tower', 'heritage', ({ windows, rect, oval, shape, line, tree }) => {
    tree(17,55); tree(101,55,1.1);
    rect(13,42,96,30,'#ecb57d',ink,2);
    windows(18,46,8,2,11,12);
    shape('M9 42L29 31H97L115 42Z','#bd523d');
    rect(44,26,35,49,'#fff2da',ink,2);
    windows(50,46,3,1,8,25);
    rect(48,13,27,30,ivory,ink,1.7);
    shape('M44 14L61 3L79 14Z',red);
    oval(61,28,11,11,ivory,ink,2);
    line('M61 20v8l6 3M43 41H80M41 45H82',ink,2);
    line('M42 71H81M39 75H84', '#aa816a', 3);
  }),

  tiong_bahru: view('Streamline Moderne flats', 'heritage', ({ shape, rect, oval, line, glass }) => {
    rect(17,19,48,54,'#d2ae89',ink);
    rect(44,7,12,23,ivory,ink);
    for(const y of [17,35,53]) {
      shape('M13 '+y+'H82c40 0 40 20 0 20H13Z',ivory,ink,2);
      glass(19,y+4,42,12,6);
      for (const x of [72,87,100]) oval(x,y+9,4.7,4.7,teal,ink,1.5);
      line('M14 '+(y+1)+'h68q14 0 20 3','#c76b4d',2);
      line('M72 '+(y+7)+'h1m14 0h1m12 0h1',aqua,2);
    }
    rect(27,60,20,14,jade,ink);
    line('M23 76H52',ink,3);
  }),

  redhill: view('Redhill’s pink station', 'estate', ({ shape, rect, glass, line, tree }) => {
    tree(16,60); tree(106,53);
    rect(17,41,89,32,'#ed9aad',ink,2);
    glass(28,51,66,21,8);
    shape('M7 44L62 11L117 44Z','#fdc4cf',ink,2.2);
    shape('M29 38L62 19L94 38Z','#a35668');
    line('M6 41L62 8L118 41', '#b84b65', 5);
    line('M62 20v18M37 33L62 37L88 33', ivory, 2);
    for(const x of [22,44,78,100]) line('M'+x+' 70v-19l-7-8m7 8 7-8','#ffbdc7',4);
    rect(10,43,103,5,'#d87792',ink);
    line('M38 74H86M32 78H92',ivory,2);
  }),

  queenstown: view('Queenstown Public Library', 'civic', ({ glass, shape, rect, line, tree, oval }) => {
    tree(17,60,1.2); tree(103,51);
    glass(15,26,94,43,15);
    for(let x=11;x<104;x+=25) {
      shape('M'+x+' 18q12 19 25 0v14q-13-9-25 0Z', ivory);
      line('M'+(x+12)+' 27v40', ivory, 3);
    }
    rect(11,44,102,4,'#e7cf9f',ink);
    shape('M37 64Q49 58 62 65Q74 58 87 64V78Q73 73 62 80Q49 73 37 78Z', ivory, ink, 2);
    line('M62 66V79M43 68h13m-13 4h13M68 68h13m-13 4h13','#a67b67',1.4);
    oval(62,74,1,2,red);
  }),

  commonwealth: view('Tanglin Halt’s ten-storey flats', 'estate', ({ rect, line, shape, spray, tree }) => {
    // An open ground floor and continuous access galleries above it.
    shape('M11 14L26 6H107V68L91 76H11Z', '#b89984', ink, 2);
    rect(11,14,80,61,ivory,ink,1.7);
    for (let y=16; y<68; y+=6) {
      rect(13,y,76,4, '#52778b');
      for(let x=16;x<84;x+=9) rect(x,y,2,4, '#f6c896');
      line('M93 '+(y+3)+'l12 -6','#efe3c7',1.2);
    }
    rect(42,11,12,64,'#e7a578',ink);
    for (let y=19;y<71;y+=7) rect(45,y,6,3,teal);
    rect(14,70,27,4,jade);
    for (let x=16;x<42;x+=10) rect(x,69,2,6,ivory);
    line('M8 13H91L108 5',ivory,2.7);
    spray(59,76,.59,red);
    tree(88,75,1.2);
  }),

  buona_vista: view('The Star Vista', 'mall', ({ gradient, shape, line, glass, spray }) => {
    shape('M7 64Q3 24 27 17L95 6L118 24L107 68L96 74Q51 28 19 75Z',
      gradient(8,70,'#c7f4f5','#5a80a7'),ink,2.5);
    shape('M7 44Q41 2 104 14L82 30Q39 18 7 65Z', '#fff8e7');
    shape('M22 53L62 27L110 17L90 39L60 53Z', '#285477');
    shape('M41 50L85 24L102 21L62 58Z', '#aee1de', ivory, 2.3);
    line('M12 45Q52 8 105 14M9 57Q34 26 62 28M105 27L95 61', '#578498', 2);
    glass(42,57,38,15);
    shape('M11 69Q48 40 69 54L108 38L103 48L70 61Q48 49 18 74Z',ivory);
    line('M29 70H92M34 74H86M40 78H80', '#a77760', 2.3);
    spray(23,61,.67); spray(94,66,.75);
  }),

  dover: view('Singapore Polytechnic linkway', 'campus', ({ shape, tree, rect, line, windows, glass }) => {
    rect(10,20,58,52,ivory,ink,2);
    rect(10,20,58,10,red);
    windows(14,32,7,4,7,9);
    line('M37 23h-5v2h5v3h-5m9 0v-5h5v3h-5',ivory,1.7);
    tree(100,62,1.11);
    line('M54 79L80 41M86 79L88 41', '#4f535d', 9);
    line('M66 77L83 45', ivory, 1.7);
    rect(33,46,5,28,ivory,ink); rect(94,46,6,28,ivory,ink);
    glass(34,40,75,11,13);
    shape('M27 39Q46 23 64 37Q87 21 115 35L114 41H27Z', '#c0d3dd');
    line('M27 52H114', jade, 4);
    shape('M25 52L41 52L65 76H47Z', '#a1b7c2');
    line('M28 50L51 75M42 51L68 75', ivory, 2);
  }),

  clementi: view('Block 328 aquarium shops', 'shops', ({ shape, glass, rect, oval, line }) => {
    rect(15,14,94,57,'#efac73',ink,2);
    rect(13,19,98,14,'#33495c',ink);
    for (const x of [17,39,61,83]) glass(x,21,20,10,3);
    shape('M8 45L16 33H108L116 45Z','#d04f40',ink,2);
    for (let x=19;x<108;x+=16) rect(x,34,6,10,ivory);
    glass(17,46,89,28,4);
    line('M17 59H106M16 73H108',ink,2);
    for (const [x,y,c] of [[26,52,gold],[52,55,'#ff9a48'],[82,52,ivory],[95,67,gold],[32,66,'#ff7470'],[65,65,ivory]]) {
      shape('M'+(x-4)+' '+y+'l-5 -4v8Z', c, ink,.8);
      oval(x,y,6,3.2,c,ink,.9);
      oval(x+3,y-1,1,1,ink);
      oval(x+8,y-3,1,1,aqua);
    }
    rect(46,37,32,12,teal,ink,1.5);
    line('M50 40h6v6h-6m1-3h5M60 40h5v3h-5v3h5M69 40h5v6h-5Zm0 3h5', ivory,1.4);
  }),

  chinese_garden: view('Twin Pagodas', 'water', ({ rect, shape, line, spray }) => {
    for(const x of [21,44,70,91]) spray(x,62,1.15);
    for(const x of [34,86]) {
      line('M'+x+' 20V4', ink, 3);
      for (const y of [52,34,16]) {
        rect(x-15, y+3, 30, 16, ivory, ink);
        rect(x-4, y+5, 8, 14, red, ink);
        for (const dx of [-11,8]) rect(x+dx,y+7,4,8,jade);
        shape('M'+(x-24)+' '+(y-3)+'q10 6 24 -9q14 15 24 9l-6 7h-36Z', '#387770', ink,1.8);
        line('M'+(x-19)+' '+(y+3)+'h38', gold,1.4);
      }
      rect(x-21,70,42,4,'#d9b48b',ink);
    }
    line('M22 76h23m33 0h15M55 78h5', ivory, 1.7);
  }),

  lakeside: view('Lone Tree at the Grasslands', 'park', ({ shape, line, oval, spray }) => {
    oval(94,31,18,18,'#ffce60');
    for (let x=14;x<114;x+=15) spray(x,59,.72);
    shape('M5 65Q18 50 52 62Q88 44 119 66L106 77H16Z', '#dec765', jade);
    const limbs='M54 75Q49 59 59 41L51 24L55 7M58 45L38 34L25 16M35 32L11 30M20 30L17 21M52 26L40 10M58 42L76 19L77 7M67 30L94 21L100 10M60 41L94 38L112 25M87 38L110 47M47 39L34 47L19 43';
    line(limbs,ink,4.3);line(limbs,'#9c6542',2);
    shape('M44 77Q52 70 54 46L62 39Q55 68 65 76Z','#875639');
    for(let x=20;x<107;x+=6) {
      const y=66+x%13;
      line('M'+x+' '+y+'l-4-9m5 9 4-14', '#7c8b42',1.7);
      oval(x+4,y-15,1.5,4,ivory,null,0,.32);
    }
    line('M76 11q4-4 7 0q4-5 8-1',ink,1.6);
  }),

  boon_lay: view('Jurong Point and bus interchange', 'mall', ({ glass, shape, rect, line, oval, windows }) => {
    rect(26,16,82,49,'#e2b67d',ink,2);
    glass(29,20,74,12,12);
    shape('M11 20Q48 8 87 20L83 65Q44 78 11 65Z','#e18a40',ink,2);
    for(const y of [21,34,47]) {
      line('M15 '+y+'q33-9 69 0','#fbe397',4);
      line('M16 '+(y+6)+'q33-9 67 0',teal,6);
      line('M16 '+(y+5)+'q33-9 67 0',aqua,1.5);
    }
    rect(84,36,24,29,red,ink);
    line('M93 41v10h-5v-4m10 5v-11h6v6h-6',ivory,2.1);
    rect(27,54,64,22,'#9ed341',ink,1.8);
    windows(32,57,5,1,8,11);
    rect(73,56,16,13,jade,ink);
    line('M75 58h10',aqua,2);
    for(const x of [40,76]) oval(x,75,4,4,ink,'#d0ae8a');
  }),

  pioneer: view('Jurong West Stadium', 'sport', ({ oval, line, shape, rect, tree }) => {
    tree(23,47);tree(94,52);
    for(const x of [17,104]) {
      rect(x-1,15,3,42,ivory,ink);
      rect(x-9,9,18,11,ink);
      for(let i=0;i<4;i++) rect(x-7+i*4,11,2.4,7,sun);
    }
    shape('M21 31L65 21L104 31V54H21Z','#44728b');
    for(const y of [35,40,45,50]) line('M26 '+y+'h74',y%2 ? red : ivory,3);
    shape('M13 26L66 16L111 26L96 34H24Z','#bdd7df');
    oval(62,61,55,20,'#c95744',ink,2);
    for(const i of [1,2,3]) oval(62,61,54-3*i,20-2.8*i,null,ivory,1);
    oval(62,61,42,9,'#8dc448',ivory);
    line('M30 78L46 70M42 80L52 70M52 81L58 71',ivory,1.8);
  }),

  joo_koon: view('Discovery Lake', 'water', ({ shape, oval, glass, line, spray, gradient }) => {
    for (const x of [18,34,47,82,97,105]) spray(x,47,1.05);
    glass(18,34,90,21,13);
    shape('M10 38L36 21L111 26L116 36L68 31Z','#aebdc5',ink,2);
    shape('M37 51Q42 14 68 20Q85 20 91 54Z', gradient(20,52,'#bbe7e9','#629eae'));
    line('M43 39L83 37M39 46L87 44M64 20Q46 29 51 48M68 21Q80 31 78 48', '#efffdc',1.5);
    oval(62,62,54,13,sky,ink);
    line('M15 58h19m51 0h15M29 66h16m43-2h20', aqua, 2);
    // A pedal boat in the foreground, with two seats beneath a shade.
    shape('M36 63H88L80 74H43Z',gold,ink,2);
    shape('M48 64l-2-11h6l4 6h7v5ZM65 64l-2-11h6l4 6h7v5Z',red);
    line('M41 62V47M84 62V47',ink,2);
    shape('M35 48L45 41H79L90 48Z',ivory);
    line('M40 71h42','#c96040',2);
    spray(13,66,.64,'#fc9979');
  }),

  gul_circle: view('Gul Circle’s stacked platforms', 'works', ({ glass, shape, line, rect, spray }) => {
    shape('M7 69V50L21 41V50L34 41V69ZM86 69V46L99 37V46L114 37V69Z', '#c58a69');
    rect(35,17,54,53,ivory,ink);
    for(const x of [33,78]) rect(x,49,9,28,'#a39983',ink,1.6);
    for (const y of [17,37]) {
      glass(24,y,76,16,13);
      rect(20,y+13,84,6,'#bed0d1',ink);
      for(const x of [26,48,70]) line('M'+x+' '+(y+1)+'l10 11 10-11',ivory,2.4);
      rect(16,y+17,92,2,teal);
    }
    shape('M12 16Q19 6 44 5H78Q105 6 112 16Z','#81989d',ink,2);
    line('M20 14H104M29 11Q68 3 99 11',aqua,1.5);
    line('M43 58H77M43 64H77',ink,2);
    rect(48,58,24,17,teal,ink);
    line('M58 59v13m4-13v13',aqua,1.8);
    spray(96,67,.53);spray(32,73,.57);
  }),

  tuas_crescent: view('Tuas marine workshops', 'port', ({ rect, shape, line, windows, spray }) => {
    // A lattice jib, its hoist and a vessel alongside the yard.
    shape('M11 61L20 31H34L42 61Z', '#c9683a');
    rect(16,28,26,9,gold,ink,1.5);
    const crane = 'M23 28L79 6L45 29H32Z';
    shape(crane,gold,ink,2);
    line('M25 27L25 12L78 6M78 7V31M75 32q4 6 5 0M41 23l7 2v-6l7 1 2-6',ink,1.6);
    rect(23,18,16,12,ivory,ink);
    rect(29,20,9,6,sky,ink);
    shape('M10 67V54L25 43L42 52V67Z', '#a8bbb8');
    rect(72,48,41,14,'#ce8059',ink);
    shape('M26 54H86L116 46L105 70H43Z', '#294465',ink,2);
    shape('M37 65H107L104 73H44Z', red);
    rect(44,35,25,20,ivory,ink);
    windows(47,38,3,2,7,7);
    rect(50,26,10,9,red,ink);
    rect(50,26,10,3,ink);
    line('M86 55L109 50M33 76h17m9 0h19',ivory,2);
    spray(11,70,.59);
  }),

  tuas_west_road: view('Pioneer Road rail and road viaduct', 'works', ({ shape, rect, glass, line, oval, tree }) => {
    tree(17,57,1.1);tree(107,57);
    for(const x of [22,81]) {
      shape('M'+x+' 74V37l-7-10h30l-8 10v37Z','#b2ae9f');
      line('M'+(x+3)+' 37v35',ivory,2);
    }
    rect(5,24,114,8,ivory,ink);
    shape('M15 24Q15 10 23 9H106V24Z','#e8e4d7',ink,1.7);
    glass(23,11,80,7,11);
    rect(19,20,86,2,red);
    line('M15 33h94M11 58h101',teal,4);
    shape('M6 56L22 48H102L119 56V62H6Z','#b8c2ba');
    rect(24,37,42,17,'#dc8141',ink,1.5);
    for(let x=27;x<66;x+=5) rect(x,39,2,13,'#974c37');
    shape('M67 36H81L89 45V54H67Z',gold);
    rect(70,39,10,7,teal,ink);
    for(const x of [32,55,78]) oval(x,54,4.3,4.3,ink,'#c3c9c1',1.5);
    line('M38 78L49 65M69 78L64 65', ivory,2);
  }),

  tuas_link: view('Raffles Marina Lighthouse', 'port', ({ shape, rect, oval, line, gradient }) => {
    oval(33,27,18,18,'#ffba55');
    shape('M8 68Q32 47 109 56L119 66L103 78L11 77Z', '#51b6c2', jade);
    for(const x of [12,32,94]) {
      line('M'+x+' 59V32', ink,1.6);
      shape('M'+x+' 34v20h14Z', ivory, ink,1);
      shape('M'+(x-5)+' 58h24l-5 5h-15Z',teal);
    }
    shape('M27 81L81 63L104 69L66 85Z', '#caa17f');
    line('M40 77L70 82M51 73L79 78M62 70L88 74', '#956955', 1.4);
    shape('M51 69L57 29H77L82 69Q66 77 51 69Z',gradient(33,72,ivory,'#eddcc7'),ink,2);
    rect(51,28,31,5,red,ink);
    rect(57,15,19,13,teal,ink);
    line('M62 16V27M71 16V27',ivory,1.2);
    oval(66.5,21,3,4,gold);
    shape('M52 15L66 6L81 15Z',red,ink,2);
    line('M66 6V2M50 29V22H56M76 22H83V29',ink,1.5);
    shape('M62 72V57Q66 52 71 57V72Z',jade);
    rect(64,39,5,8,teal,ink);
  }),

  expo: view('Expo station’s silver disc', 'airport', ({ shape, oval, line, glass, gradient }) => {
    glass(37,27,73,41,12);
    shape('M24 36Q55 0 110 16L119 27Q76 13 24 36Z', gradient(9,35,ivory,'#8fa5b4'),ink,2);
    line('M43 25Q74 10 107 18', '#fffcdb',2);
    for(const x of [50,73,95]) line('M'+x+' 28l5 34 9-34','#ece4d6',2.8);
    line('M39 42H111M34 48H108',ink,2);
    glass(13,45,54,28,10);
    oval(39,34,36,14,gradient(21,47,'#fcf7da','#7795aa'),ink,2);
    oval(39,38,34,10,'#47697c',ink,1.4);
    oval(39,37,23,6,null,aqua,1.5);
    oval(39,37,12,3,sun);
    line('M8 30Q30 19 56 24',ivory,2);
    line('M15 43L26 73M64 43L55 73',ivory,3);
    line('M68 70L91 50M75 74L101 52',teal,4);
  }),

  changi_airport: view('Changi Airport control tower', 'airport', ({ shape, line, rect, oval, glass, gradient }) => {
    glass(11,57,102,13,17);
    shape('M5 58L27 50L49 56L67 50L116 58Z',ivory);
    shape('M50 75L55 37L69 37L74 75Z', '#f2dbc0',ink,2);
    line('M59 41L57 73M64 41L66 73','#a49992',1.8);
    shape('M45 30H79L70 41H54Z', '#dfc4a9');
    shape('M41 20H83L78 32H46Z',gradient(20,32,'#549eab','#263c57'),ink,2);
    for(const x of [48,55,62,69,76]) line('M'+x+' 22v8','#b6ebe3',1.2);
    oval(62,20,22,4,'#b7b1ab',ink,1.6);
    oval(62,11,9.5,9.5,gradient(4,19,'#fffef1','#93b2c9'),ink,1.6);
    oval(59,8,3,2,'#ffffef');
    shape('M6 41L18 32L14 23L18 21L26 28L37 24Q42 24 38 28L27 34L28 44L24 45L21 36L10 44Z',ivory,ink,1.5);
    rect(39,72,47,6,teal,ink);
    line('M44 75h7m7 0h7m7 0h7',gold,2);
  }),

  yew_tee_village: view('Pang Sua Park Connector', 'water', ({ shape, line, oval, tree, spray, tower, gradient }) => {
    tower(75,11,4,6,ivory);
    tree(16,59,.98); tree(64,52,.84);
    shape('M11 72Q73 62 26 44H79Q119 63 77 82Z',gradient(44,80,'#91dac9','#4aa8b9'),jade,2);
    line('M82 79Q121 57 83 43', '#edba79',7);
    line('M79 77Q117 55 82 43', ivory,2);
    line('M56 69H70M35 75H57M61 55H80', aqua,2);
    line('M8 66L38 55L55 59M23 58L16 43', '#724c44',5);
    shape('M24 65L30 39Q18 23 36 19Q52 16 51 33L44 48L38 53Z',sky,ink,2);
    shape('M47 27L66 31L48 34Z',ink);
    shape('M40 33L49 34Q48 50 39 52L33 47Z','#f7973c');
    shape('M25 53Q26 33 39 36L37 46Z',teal);
    line('M30 42L36 38M29 47L36 43', aqua,2);
    oval(43,26,2.3,2.3,ink);
    oval(42.5,25,1,1,ivory);
    spray(11,67,.65);
  }),
};
