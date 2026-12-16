// Hand-drawn 124 × 90 streetscapes. The shared details are small building
// components so the outline of each landmark stays independent.
import { scene, passerby as passer } from './illustration.js';

const ink = '#343044', jade = '#18494f', sun = '#ffe4a1', gold = '#ffbe42';
const ivory = '#fff1d0', red = '#d44942', aqua = '#91ebdf', sky = '#3c9aba', teal = '#24667d';

// A few passers-by and clouds help convey the scale of the structures.
function cloud({ shape, line }, x, y) {
  shape(`M${x} ${y}q1-5 6-4q4-10 11-3q6-4 10 4q3 0 4 3Z`, '#edf9f2', '#658497', .8);
  line(`M${x+4} ${y-1}h23`, '#a4dede', 1.8);
}

function glint({ shape }, x, y, r = 3) {
  shape(`M${x} ${y-r}l.8 ${r-.7}l${r} .7l${-r} .7l-.8 ${r-.7}l-.8 ${.7-r}l${-r} -.7l${r} -.7Z`, '#fffdcb', null);
}

function palm({ ctx, line, shape, spray }, x, y, h) {
  if (ctx.worldGardens) return spray(x, y, Math.min(.93, h / 38), '#ff8a60');
  const k = y-h;
  line(`M${x} ${y}q-4 ${-h*.7} 0 -${h}`, ink, 4.5);
  line(`M${x-1} ${y}q-4 ${-h*.7} 0 -${h}`, '#dc894b', 2);
  for (const sign of [-1, 1]) {
    shape(`M${x} ${k}q${10*sign}-5 ${14*sign} 6l${-6*sign}-3v3l${-4*sign}-4l${2*sign} 8q${-7*sign}-4 ${-6*sign}-10`, '#268457', jade, .9);
    shape(`M${x} ${k}q${3*sign}-11 ${13*sign}-6l${-8*sign} 3v2Z`, '#8dcd46', jade, 1);
  }
}

// Small quay walls, lanes and garden slopes follow the subject. Leave open
// space around bridges and boardwalks for reflections in the water.
function setting(s, street, wet, green) {
  const { line, oval, shape, gradient } = s;
  if (wet) {
    shape('M4 72Q25 48 116 65L121 73Q118 86 66 88Q14 87 4 78Z', gradient(65,88,'#2385a1','#45cfc4'), ink, 1.5);
    for (let i = 0; i < 21; i++) {
      const x = 14 + i*17%91, y = 71 + i*5%12;
      line(`M${x} ${y}l${4+i%7} -.6`, i%3 ? '#cdfbdeac' : '#0a6a94a6', 1.2);
    }
    line('M20 83q23 6 57 2m9-1l14-3', '#bdffed', 1.3);
  } else if (green) {
    shape('M4 77Q10 59 60 58Q103 54 120 73L107 82L73 88L20 84Z', '#357a50', ink, 1.5);
    shape('M5 75Q21 48 114 62L119 72L105 81L68 85L19 81Z', gradient(60,84,'#519949','#c1de57'), jade, 1);
    for (let i=0; i<12; i++) line(`M${21+i*7} ${79+i%4}l-2-3m3 3 1-4`, i%2 ? '#fff89b' : '#559f32', .9);
  } else {
    const civic = ['civic','mall','towers','airport','campus'].includes(street);
    const road = ['works','estate','condo'].includes(street);
    shape('M4 71L25 60H102L120 71V77L94 86L38 88L4 80Z', civic ? '#6b7591' : '#96544f', ink, 1.55);
    shape('M4 71L25 59H101L120 70L111 76L85 82L36 84L4 77Z',
      gradient(62,84,civic ? '#918fa6' : '#bb7971',civic ? '#ffe6bf' : '#ffd686'), ink, 1);
    if (road) {
      shape('M6 75Q43 79 116 70L109 77Q63 88 19 81Z','#4a5269', ivory,1);
      line('M28 79h8m6 1h10m7-1h10m7-1 11-1m4 0 10-2',sun,1.1);
    } else {
      line('M26 81L43 75M39 83L50 76M55 83L59 75M72 82L68 75M87 81L78 74M99 78L86 73', '#72465788', .75);
      line('M14 77L40 80L84 78L110 73M39 84L83 82', ivory, 1);
    }
  }
  oval(64, 72, 49, 6.5, '#292a4a63');
}

function view(label, street, paint) {
  return { label, street, draw: scene(s => {
    const { rect, gradient, line, shape, oval, spray } = s;
    const wet = ['water', 'port'].includes(street);
    const green = ['park', 'sport'].includes(street);
    setting(s, street, wet, green);
    function windows(x, y, cols, rows, w = 7, h = 7) {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const lit = (i + j * 3) % 7 === 2;
        const u = x + w*i, v = y + h*j;
        rect(u, v, w-2, h-2, lit ? '#d57037' : ink, ink,.8);
        rect(u+.2, v+.4, w-3, h-3.8, lit ? gold : (i+j)%3 ? '#38678b' : '#237780');
        rect(u+.2, v+.5, w-3, 1.35, lit ? ivory : aqua);
        if (w>8) rect(u+w/2-2,v+.5,1.4,h-3,ivory);
        rect(u-.6,v+h-2.2,w-1,.7,'#fffddd');
      }
    }
    function glass(x, y, w, h, panels = 6) {
      rect(x, y, w, h, gradient(y, y+h, '#79dfdd', '#253668'), ink, 1.5);
      const pitch = w/panels;
      for (let n=0; n<panels; n++) {
        const u = x + n*pitch;
        rect(u+.5,y+1,pitch-.5,h-2,n%3 ? '#2ab2da21' : '#191d5b60');
        if (h>=10 && n%4===1) rect(u+1,y+h-5,pitch-2,3,'#ffc86e');
      }
      // Reflected sunlight crossing multiple window panes.
      shape(`M${x+w*.12} ${y+h}L${x+w*.37} ${y+1}h${w*.14}L${x+w*.26} ${y+h}Z`, '#e4fff957', null);
      shape(`M${x+w*.53} ${y+h}L${x+w*.81} ${y+1}h${w*.055}L${x+w*.585} ${y+h}Z`, '#fffdec65', null);
      for (let n = 1; n < panels; n++) {
        rect(x+n*pitch, y+1, 1.25, h-2, '#213e61');
        rect(x+n*pitch-.3,y+1,.5,h-2,'#a1e9f4');
      }
      line('M'+(x+3)+' '+(y+3)+'h'+(w-6), '#c3fcf7', 1.5);
    }
    function tower(x, y, cols, rows, wall = ivory) {
      const w = cols*7+4, h = rows*7+7;
      rect(x, y, w, h, wall, ink, 1.5);
      shape('M'+(x+w)+' '+y+'l6 4v'+(h-6)+'l-6 2Z', '#9a817c');
      for (let j=0; j<rows; j++) line(`M${x+w+1} ${y+j*7+5}l3 1.5`, '#463f5e', 2.2);
      shape(`M${x-1} ${y}l4 -3h${w-5}l6 4h${-w-5}Z`, '#ffe2bd', ink, .85);
      rect(x+w-3,y+2,3.5,h-3,'#6a48585a');
      windows(x+3, y+4, cols, rows);
    }
    function tree(x, y, r = 1) {
      if (s.ctx.worldGardens) return spray(x, y, Math.min(.86, r * .75), x%2 ? gold : '#f67290');
      line(`M${x} ${y}v-20m0 14l7-10m-7 7-6-10`, ink, 3.7);
      line('M'+x+' '+(y-2)+'v-18', '#c68a56', 2);
      spray(x+3, y-15, r*.75);
      spray(x-4, y-14, r*.67);
      spray(x-1, y-21, r*.8);
    }
    paint({ ...s, windows, glass, tower, tree });
    if (wet) {
      glint(s, 22, 78); glint(s, 91, 81, 2.3);
    } else if (street === 'works' || street === 'airport') {
      for (const x of [13, 19, 103]) {
        shape(`M${x} 79l2-8 2 8Z`, '#ff783d', ink, .8);
        line(`M${x+1} 76h2`, ivory, 1);
      }
    } else {
      spray(13, 76, .76, green ? '#fff992' : '#ff637b');
      spray(112, 74, .84, street==='heritage' ? '#fb78bc' : '#ffb63c');
      spray(103, 78, .54);
    }
  }) };
}

export const places = {
  pasir_ris: view('Pasir Ris Park birdwatching tower', 'water', (s) => {
    const { shape, spray, rect, line, oval } = s;
    cloud(s, 7, 26);
    if (s.ctx.worldGardens) {
      for (const x of [12,26,37,76,91,108]) spray(x, 68-x%5, .81, x%2 ? gold : '#fa849f');
    } else {
      for (const x of [11,25,36,74,87,105]) spray(x, 55-(x%7)*2,1.2);
      for (const x of [15, 34, 76, 91, 108]) {
        line('M'+x+' 46v13l-8 10m8-10l7 8m-7-8v10', '#694738', 3);
        spray(x, 48, 1.15);
      }
    }
    for (const x of [38, 48, 76, 85]) rect(x, 17, 4, 58, '#bd7950', ink);
    for (const y of [29, 47, 65]) {
      rect(34, y-8, 58, 2, '#f7cf8e', ink);
      for (let x=36; x<92; x+=6) rect(x, y-6, 2, 6, ink);
      rect(32, y, 62, 4, '#de9652', ink);
    }
    line('M46 63l28-12m1-5L48 33', sun, 3);
    shape('M26 19L53 4H72L99 19Z', '#527f56', ink, 2);
    shape('M73 6L99 19H83Z','#23554a',null);
    line('M36 15H90M42 12H83M49 9H78','#264444',1.3);
    shape('M84 21H96V67H85Z','#37224878',null);
    line('M40 33l32 13M47 50l29 14','#713d35',1.4);
    if (!s.ctx.worldGardens) line('M14 64L25 51M103 65l9-10','#713d35',1.4);
    passer(s,54,29,red,.81);
    line('M44 17L56 7M73 8L84 17M30 18H95', '#cee579', 2);
    shape('M8 84L34 65H68L44 85Z', '#cb885b');
    line('M18 78H52M25 73H58M31 69H63M14 80V69L35 56V65', '#744133', 2);
    oval(27, 60, 6, 3, sky, ink, 1, -.35);
    oval(30,58,3.5,3.3,teal,ink);
    oval(31,57,1,1,ivory);
    shape('M22 59l-7 7 12-4Z', '#f99d56',ink,.85);
    shape('M28 58L39 59L30 61Z', gold);
    line('M96 11q4-4 9 2q2-6 9-6', ink, 2);
  }),

  tampines: view('Our Tampines Hub', 'sport', s => {
    const { shape, rect, oval, line, glass, gradient } = s;
    for (const x of [15, 97]) {
      line(`M${x+5} 7v24`,ink,2);
      rect(x,5,13,9,teal,ink);
      for (let i=0; i<3; i++) for (let j=0; j<2; j++) oval(x+3+i*3.7,7+j*4,1.6,1.5,ivory);
    }
    glass(12, 21, 98, 41, 11);
    for (let i=0;i<10;i++) rect(14+i*9.5,29,7,4,i%3 ? '#fc9a42' : '#f75034');
    line('M13 35Q62 27 110 35', '#192c54', 2);
    shape('M10 18Q60 6 114 18L109 26Q60 17 15 27Z', ivory);
    for(let x=16;x<=109;x+=6) line(`M${x} ${13+(x-61)**2/400}l2 5`, '#73a6bd', 1.2);
    line('M14 24Q60 15 111 23', '#879cb0', 2.1);
    for (const x of [17, 27, 38, 77, 88, 99]) line('M'+x+' 23l6 16-5 15', ivory, 3);
    shape('M9 35Q29 31 49 43L38 61L9 57ZM114 35Q89 32 74 43L85 61L114 57Z', '#e9b363');
    for (let row=0;row<4;row++) for (let k=0;k<7;k++) {
      const y=36+k*k*.15+row*3;
      for (const x of [13+k*4.6,110-k*4.6]) rect(x-1.5,y,3.3,2.6,[red,ivory,teal,gold][(k+row*3)%4]);
    }
    rect(47, 29, 29, 19, ink);
    rect(49, 31, 25, 14, gradient(31, 45, sky, teal));
    line('M54 35h4v3h-4v3h4m8-6v6M62 37v.1m0 2.2v.1', sun, 1.6);
    oval(62, 62, 55, 17, '#e67546', ink);
    oval(62, 62, 49, 14, null, ivory);
    shape('M29 52H95L111 72H13Z', '#65a85b', ivory, 1.5);
    for (let x=32;x<94;x+=18) shape(`M${x} 53h8l${(x-54)*.32} 18h-11Z`, '#aff45c71', null);
    line('M62 53V71M26 57h13v10H21M99 57H86v10h18', ivory);
    oval(62, 62, 10, 5, null, ivory);
    line('M24 65v-8h8v8M91 65v-8h9v8', ivory, 2.2);
    passer(s,46,64,red,.68); passer(s,72,66,ivory,.77); passer(s,55,57,red,.55);
    oval(51,64,1.6,1.5,ivory,ink,.7);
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
      line(`M${x+5} 53l-1 5m2-4v3M${x+7} 50l3-3 4 2M${x+10} 59h2`, '#bb6441', .8);
      line(`M${x+3} 43h3m8 0h3M${x+2} 44v8m16-8v8M${x+4} 68h2m8 0h2`, ivory, 1.2);
    }
    shape('M10 38L18 34H105L113 38Z','#ffbc6a',ink);
    line('M18 73h85m-79 3h74', '#d38b48',2);
    spray(93,37,.55,'#ff7884');
    spray(11, 37, .79);
  }),

  tanah_merah: view('Tanah Merah interchange', 'condo', ({ tower, glass, shape, line, rect, oval }) => {
    tower(77, 4, 4, 7);
    tower(50, 14, 3, 6, '#ffbc91');
    for (const x of [29, 83]) shape('M'+x+' 76V60l-7-9h25l-7 9v16Z', '#b7b7ae');
    rect(5, 47, 114, 7, ivory, ink, 2);
    for (const x of [9, 45, 81]) shape('M'+x+' 33q17-28 36 0Z', '#bf5947');
    for (const x of [9,45,81]) {
      line(`M${x+3} 31q14-22 30 0M${x+8} 31q10-12 20 0`, '#f9ac7b',1.4);
      rect(x,32,35,2.3,ink);
    }
    glass(13, 34, 96, 12, 13);
    shape('M24 41Q17 41 15 50L14 58H116V41Z', '#efe7d7', ink, 2);
    glass(34, 44, 80, 7, 10);
    shape('M24 43H30V50H18Z', teal);
    rect(32, 53, 82, 3, red);
    for (const x of [43,59,76,94]) {
      rect(x,43,7,14,'#869d9d',ink,.7);
      rect(x+1,44,5,7,'#295478');
      line(`M${x+3.5} 44v12`,ivory,.7);
    }
    line('M17 51l6-8h5M19 58h90', '#c4f9fc',1);
    line('M27 65h20m33 0h22', '#464060',4);
    oval(20, 54, 2, 2, gold);
    line('M12 61H115M12 65H115', ink, 2);
  }),

  bedok: view('Bedok Interchange Hawker Centre', 'market', s => {
    const { glass, rect, shape, line, oval, windows } = s;
    glass(29, 14, 73, 45, 12);
    line('M31 24H99M31 32H99', ivory, 2);
    rect(11, 42, 101, 28, '#bb6740', ink);
    windows(16, 48, 7, 1, 13, 18);
    shape('M6 37L48 26H99L118 37V46H6Z', '#eb9a4c', ink, 2);
    for(let i=0;i<11;i++) line(`M${48+i*4.8} 27L${11+i*10} 37`, '#b15f3a',1);
    rect(7,41,110,5,'#834349');
    for (let x=19;x<104;x+=13) {
      rect(x,48,10,5,x%2 ? '#ffcd67' : '#ff7047',ink,.8);
      line(`M${x+2} 50h4m1 0h1M${x-1} 61h12`,ivory,1.3);
    }
    passer(s,27,66,'#4ce6ca'); passer(s,95,66,gold);
    line('M9 39H116M16 46V66M42 46V67M81 46V66M106 46V67', sun, 2.5);
    oval(61, 74, 32, 10, '#2e98a1', ink, 2);
    for (const [x,y] of [[47,72],[73,72],[60,66],[60,77]]) {
      oval(x, y, 9, 4.8, ivory, ink);
      oval(x, y-1, 6, 3, '#a34f23');
      line(`M${x-6} ${y+2}l4 1h5l3-1`, '#f4bc7a',1);
      line('M'+(x-3)+' '+y+'l3 -2m1 1h2', gold, 1.6);
    }
    line('M53 57q-4-4 0-8M67 56q-4-4 0-8', ivory, 1.8);
  }),

  kembangan: view('Siglap Canal at Kembangan', 'water', s => {
    const { tree, tower, line, shape, oval } = s;
    cloud(s,63,14);
    tower(63,19,3,4,'#f89d72');
    tower(32, 12, 4, 5);
    tree(15, 58, .93); tree(95, 49, 1.2);
    shape('M8 67L43 44H89L115 68L99 75H11Z', '#94b956');
    shape('M28 80L55 45H71L86 83Z', '#4dafcc');
    shape('M32 76L56 45H69L78 66Q58 59 32 76Z', '#155b86', null);
    line('M33 76l16-17m30 18-5-11M19 65l7-7m3 2 4-5', '#bdfff4',1.2);
    line('M17 76L50 44M93 79L76 44', '#f6d2ac', 5);
    shape('M7 59Q55 42 109 58v6Q57 50 7 65Z', ivory);
    line('M8 55Q55 38 109 54M7 58v-6M31 53v-6M55 51v-6M79 53v-6M106 59v-6', jade, 2);
    line('M11 63Q53 50 106 62', '#cd875c',2);
    passer(s,43,50,red,.87);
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
    for(let i=0;i<5;i++) line(`M${9+i*6} 45l${30-i*3}-26M${116-i*6} 45l-${30-i*3}-26`, '#ee9566',1.5);
    shape('M9 48Q42 37 60 7Q80 35 114 48Z', '#923340', ink, 2);
    shape('M27 46L60 17L94 46Z', '#e9ca92');
    for (let x=42;x<81;x+=6) rect(x, 37-Math.min(x-41,81-x)*.78, 3, 7+Math.min(x-41,81-x)*.78, '#753744');
    line('M13 46Q43 35 71 2M108 46Q80 35 51 2', gold, 2.5);
    shape('M51 33L60 23L69 33L60 44Z', jade, sun, 1.3);
    line('M56 33l4-5 4 5-4 6Z',gold,2);
    for (let x=20;x<=98;x+=6) shape(`M${x} 48h6l-3 5Z`, '#ffd080',ink,.6);
    for (const x of [16,37,84,106]) rect(x, 47, 4, 25, '#dc7650', ink);
    line('M39 69H83M35 73H87M31 77H91', '#93534c', 3);
  }),

  paya_lebar: view('SingPost Centre', 'mall', ({ tower, rect, glass, line, shape }) => {
    tower(28, 6, 9, 7, '#d9c5ad');
    rect(56, 6, 9, 48, '#346087', ink);
    line('M58 6V46M28 18H92M28 33H92', '#f8d78e',1.8);
    line('M63 6V46', '#45ccde',1.7);
    rect(7, 42, 110, 32, ivory, ink, 2);
    glass(11, 46, 100, 24, 13);
    line('M12 57H110', ivory, 2);
    shape('M8 45L36 39L56 48V53L38 47L8 51Z', red);
    shape('M66 45L82 39H115V47H83L66 54Z', '#2460a1');
    rect(47, 51, 31, 24, '#315b9b', ink, 2);
    rect(49, 54, 27, 17, ivory, ink);
    line('M49 54l13 10 14-10M49 71l9-10m18 10-10-10', red, 2);
    rect(68,56,6,4,'#25b5b4');
    line('M35 60h9M29 64h16M37 68h7M81 79h16', sun, 2.2);
    shape('M91 61h9v13h-9Z', red, ink,1.1);
    rect(92,64,7,2,ink);
  }),

  aljunied: view('Lorong 25A shophouses', 'shops', ({ rect, oval, line, shape }) => {
    for (const [x,y,wall] of [[10,25,'#f2ad68'],[44,14,'#60c7b2'],[78,21,'#ef9792']]) {
      rect(x, y, 34, 48, wall, ink, 1.8);
      shape('M'+x+' '+y+'l5-8h24l5 8Z', red);
      for (let i=0;i<6;i++) line(`M${x+5+i*4.5} ${y-7}l${i-2} 6`, '#ffb966', 1.1);
      line(`M${x+1} ${y+4}v45M${x+31} ${y+4}v44`, '#9b5455',2);
      rect(x+2, y+1, 30, 3, ivory);
      for (const dx of [5,19]) {
        oval(x+dx+5, y+11, 5, 5, '#476276', ivory, 2);
        rect(x+dx, y+11, 10, 11, jade, ivory);
        for(let i=0;i<3;i++) rect(x+dx+1, y+12+i*3, 8, 1, aqua);
      }
      rect(x+4, 52, 27, 21, ink);
      rect(x+8, 55, 10, 16, '#c2814a');
      rect(x+19,55,10,14,teal);
      line(`M${x+10} 56v12m4-11v12M${x+19} 61h10m-8 4h6`, sun,1.3);
      shape('M'+(x-2)+' 53l5-9h29l4 9Z', wall);
      for(const dx of [3,14,25]) rect(x+dx,45,5,7,ivory);
    }
    line('M8 62Q58 76 115 58', ink);
    for (const x of [22,48,74,99]) {
      const y=x>90 ? 66 : 70;
      oval(x,y,5,6,red,sun);
      line(`M${x} ${y-5}q-5 6 0 10v4m-3-3h6`,gold,1.2);
    }
  }),

  kallang: view('Former Kallang Airport', 'heritage', s => {
    const { shape, rect, line, oval, glass, tree } = s;
    cloud(s, 83, 22);
    palm(s, 21, 62, 36);
    tree(18,56); tree(112,53,.7);
    for (const y of [43,55]) {
      rect(8,y,106,15,ivory,ink);
      glass(11,y+3,100,7,18);
      line('M6 '+y+'h110', '#b39788', 3);
    }
    rect(43,27,37,47,ivory,ink,2);
    shape('M80 28L87 32V70L80 74Z','#a77c72');
    line('M44 31V69M78 35V69M9 56H42M81 56H113','#eed393',2);
    glass(49,33,25,41,5);
    rect(39,26,45,5,ivory,ink);
    shape('M45 25L42 14H81L78 25Z', teal);
    line('M41 14H82M51 16v8m10-8v8m10-8v8',aqua,2.2);
    oval(61,13,22,3,ivory,ink,2);
    oval(61,12,16,1.8,'#98adb3');
    line('M47 28h30M43 39h4m-4 4h4m-4 4h4M76 39h4m-4 4h4m-4 4h4','#a28279',1.2);
    line('M61 11V2M55 11V5M67 11V6', ink, 2);
    shape('M51 60Q61 47 72 60V74H51Z', jade, ivory, 2);
    rect(55,61,13,12,teal, ink);
    line('M57 62L65 62M61 61V73M56 58H66',aqua,1.4);
    rect(36,74,51,4,'#b29283',ink);
    line('M39 75H82M33 79H91',ivory,1.3);
    passer(s,33,74,red,.9);
  }),

  lavender: view('ICA Services Centre', 'civic', s => {
    const { glass, rect, line, shape, tree } = s;
    palm(s,12,64,31);
    glass(24,12,75,56,12);
    shape('M15 15L27 5H101L111 14Z', ivory);
    line('M25 10L98 9L105 13M28 7H56', '#a59693',1.8);
    shape('M105 15V64L113 60V21Z','#726079',ink,1);
    for (let y=18; y<62; y+=6) rect(22,y,79,2.5,'#ebdbc5');
    for(const x of [18,61,98]) rect(x,13,7,55,'#ba9885',ink);
    glass(31,40,30,33,5);
    shape('M13 53L42 46L108 48L99 55H14Z', '#b8d7e2');
    shape('M14 55H99L106 50L102 59H15Z','#463a6a79',null);
    for(let x=21; x<96; x+=10) line(`M${x} 53l14-5`,ivory,1);
    rect(54,58,15,14,'#214363',sun,1.3);
    line('M61 59v12M55 67l10-7',aqua,1.3);
    passer(s,78,74,red); passer(s,85,73,gold,.78);
    line('M20 54v18m76-18v18M71 52v20', ivory, 3);
    tree(100,72);
    rect(32,63,24,14,teal,ink);
    line('M37 66v8m8-8h-4v8h4m2 0 3-8 3 8m-5-3h4', ivory, 1.7);
  }),

  bugis: view('DUO towers', 'towers', s => {
    const { gradient, shape, ctx, line, tree, glass, rect, spray } = s;
    // The concave glass walls open onto the gardens and distant shophouses.
    cloud(s,43,25);
    for (let x=34;x<75;x+=12) {
      const y=44+x%7;
      rect(x,y,13,20,'#f5cc80',ink,1);
      shape(`M${x-2} ${y}l4-5h9l3 5Z`, '#db5744',ink,1);
      rect(x+3,y+2,7,7,jade);
    }
    shape('M4 23L10 21V74L5 71ZM109 13L118 19V68L109 72Z', '#374968');
    for(const d of ['M11 22L38 13L56 17Q31 51 52 75H11Z','M66 6L91 3L110 13V74H66Q96 48 66 6Z']) {
      shape(d,gradient(8,76,'#68cddd','#222d4a'),ink,2.5);
      ctx.save();
      ctx.clip(new Path2D(d));
      shape('M8 17L39 10L31 61L8 69ZM73 7L94 1V72H76Z', '#42245a72',null);
      shape('M8 42L49 8L59 9L8 60ZM66 36L114 2L116 10L66 54Z', '#cefff567',null);
      line('M17 22L15 68M34 17L31 64M90 5L89 62M104 7V59','#c2ffef65',1.5);
      for(let y=11; y<=70; y+=5) line(`M10 ${y}q23 3 42-2M70 ${y}q21 4 42-1`,'#2c245f68',.8);
      for(let y=3; y<80; y+=9) for(let x=6; x<119; x+=10) {
        const u=x+(y%2)*5;
        line(`M${u} ${y+1}l5 3v6l-5 3-5-3v-6Z`, '#512c4175',1.7);
        line(`M${u} ${y}l5 3v6l-5 3-5-3v-6Z`, '#eaaa54',1.05);
        line(`M${u-5} ${y+3}l5-3 5 3`,ivory,.8);
      }
      ctx.restore();
      line(d,sun,1);
    }
    line('M13 22L38 14L54 17M68 6L91 4L109 13',ivory,1.8);
    line('M11 41Q22 44 42 40M79 29Q94 33 109 28',sun,1.25);
    for(let x=21; x<110; x+=11) spray(x,63-(x%3),.56);
    glass(16,64,86,11,11);
    line('M10 60Q53 73 112 57', ink, 5);
    line('M10 59Q53 72 112 56', ivory, 2.7);
    line('M10 64Q53 78 112 61',gold,1.25);
    tree(56,74,.76); tree(95,74,.55);
    passer(s,70,77,'#ff8863',.79);
    glint(s,30,34,4); glint(s,99,15);
  }),

  tanjong_pagar: view('Guoco Tower and City Room', 'towers', s => {
    const { rect, glass, shape, line, tower, spray } = s;
    tower(12,26,3,6,'#d9b389');
    tower(79,25,3,5,'#8a9ab5');
    glass(35,4,39,65,7);
    shape('M74 4L84 12V65L74 69Z', '#30425d');
    shape('M35 5L41 2H69L74 5Z','#dfedf5',ink,.9);
    line('M74 5V61M77 9V61M80 11V60', '#6acbd3',.85);
    line('M38 32L55 8M53 36L70 12','#eafff662', 3);
    rect(29,15,11,53,'#24607b',ink);
    for(let y=12;y<60;y+=6) line('M42 '+y+'h31l8 2',aqua,1.2);
    for(const x of [14,44,76,108]) line('M'+x+' 49v25',ink,3.7);
    shape('M9 43L58 37L117 45L107 58H17Z','#a3dbd8',ink,2);
    shape('M18 58H107L93 64H28Z', '#3c33557e',null);
    for(let x=25; x<=103; x+=12) line(`M${x} 44L${64+(x-64)*.68} 40M${x} 45l-4 10`,'#2c6878',1.1);
    for(let x=15;x<99;x+=17) line('M'+x+' 44l15 13 7-13',ivory,1.9);
    line('M10 45H114M17 56H108',jade,2);
    line('M24 47H90M56 71h13m-17 4h21',ivory,1.3);
    passer(s,32,75,red,.92); passer(s,65,73,'#49dace',.77);
    glint(s,58,12,3.7);
    spray(43,72,.62);spray(86,71,.72);
  }),

  outram_park: view('Bowyer Block clock tower', 'heritage', ({ windows, rect, oval, shape, line, tree }) => {
    tree(17,55); tree(101,55,1.1);
    rect(13,42,96,30,'#ecb57d',ink,2);
    windows(18,46,8,2,11,12);
    shape('M9 42L29 31H97L115 42Z','#bd523d');
    for (let i=0;i<8;i++) line(`M${26+i*10} 33l${i*3-11} 8`, '#eb8b56',1.3);
    line('M12 43H110M14 57H109','#f3d7a2',1.7);
    line('M13 45H107','#75433f',1.25);
    rect(44,26,35,49,'#fff2da',ink,2);
    windows(50,46,3,1,8,25);
    rect(48,13,27,30,ivory,ink,1.7);
    shape('M44 14L61 3L79 14Z',red);
    shape('M61 4L79 14H67Z','#84434b',null);
    rect(48,14,27,2,'#c47958');
    for (const x of [46,74]) {
      rect(x,31,3,40,'#e4b576',ink,.7);
      rect(x-1,49,5,3,ivory,ink,.7);
    }
    oval(61,28,11,11,ivory,ink,2);
    for(let i=0;i<12;i++) oval(61+8.7*Math.cos(i*Math.PI/6),28+8.7*Math.sin(i*Math.PI/6),.9,.9,'#815849');
    oval(61,28,1.6,1.6,gold);
    line('M61 20v8l6 3M43 41H80M41 45H82',ink,2);
    line('M42 71H81M39 75H84', '#aa816a', 3);
  }),

  tiong_bahru: view('Streamline Moderne flats', 'heritage', ({ shape, rect, oval, line, glass }) => {
    rect(17,19,48,54,'#d2ae89',ink);
    rect(44,7,12,23,ivory,ink);
    shape('M56 8L64 12V26H56Z','#917973');
    line('M24 16V9H39V15M24 12H39M29 10v4m4-4v4M80 17V9h9m-14 3h14',ink,1.3);
    for(const y of [17,35,53]) {
      shape('M13 '+y+'H82c40 0 40 20 0 20H13Z',ivory,ink,2);
      glass(19,y+4,42,12,6);
      for (const x of [72,87,100]) oval(x,y+9,4.7,4.7,teal,ink,1.5);
      line('M14 '+(y+1)+'h68q14 0 20 3','#c76b4d',2);
      shape(`M95 ${y+3}q22 8-7 16h-7q19-7 14-16Z`, '#32224540',null);
      line(`M15 ${y+17}h65q16 0 24-5`,'#906656',1.25);
      for (const x of [72,87,100]) line(`M${x-2} ${y+11}l4-4`,ivory,1.1);
      for (let x=20;x<53;x+=9) rect(x,y+14,6,2,'#7bbc37');
      line('M72 '+(y+7)+'h1m14 0h1m12 0h1',aqua,2);
    }
    rect(27,60,20,14,jade,ink);
    line('M30 65h14M37 65v8M57 68h14m-14 3h14',sun,1.3);
    line('M23 76H52',ink,3);
  }),

  redhill: view('Redhill’s pink station', 'estate', s => {
    const { shape, rect, glass, line, tree, tower } = s;
    tower(78,14,3,5,'#f4c4bd');
    tower(21,18,2,4,'#f29c87');
    tree(16,60); tree(106,53);
    rect(17,41,89,32,'#ed9aad',ink,2);
    glass(28,51,66,21,8);
    shape('M7 44L62 11L117 44Z','#fdc4cf',ink,2.2);
    shape('M29 38L62 19L94 38Z','#a35668');
    for (let x=41;x<87;x+=6) line(`M${x} 36v-${Math.max(1,15-Math.abs(x-62)*.6)}`, '#f7a9a0',1.5);
    shape('M62 12L113 43H101L62 18Z', '#c9748c', null);
    line('M6 41L62 8L118 41', '#b84b65', 5);
    line('M62 20v18M37 33L62 37L88 33', ivory, 2);
    for(const x of [22,44,78,100]) line('M'+x+' 70v-19l-7-8m7 8 7-8','#ffbdc7',4);
    rect(10,43,103,5,'#d87792',ink);
    rect(17,49,89,3,'#61305684');
    rect(48,44,28,7, jade, ink,.9);
    line('M51 47h4m3 0h12M22 54v13m22-14v13m34-13v15m22-14v14',ivory,1.25);
    passer(s,59,72,red); passer(s,68,73,ivory,.87);
    line('M38 74H86M32 78H92',ivory,2);
  }),

  queenstown: view('Queenstown Public Library', 'civic', ({ glass, shape, rect, line, tree, oval }) => {
    tree(17,60,1.2); tree(103,51);
    glass(15,26,94,43,15);
    for(let i=0;i<19;i++) {
      const x=19+i*4.6;
      rect(x,55-i%4,3,9+i%4,[red,gold,ivory,'#78d0ab'][i%4]);
      rect(x,58-i%4,3,1,sun);
    }
    line('M16 64H106M12 36H110', '#eec087',1.6);
    for(let x=11;x<104;x+=25) {
      shape('M'+x+' 18q12 19 25 0v14q-13-9-25 0Z', ivory);
      line(`M${x+1} 23q11 12 23 0`, '#b3816a',1.1);
      line('M'+(x+12)+' 27v40', ivory, 3);
    }
    rect(11,44,102,4,'#e7cf9f',ink);
    line('M13 49H110M37 79Q49 74 62 81Q74 74 87 79', '#864654',2.7);
    shape('M37 64Q49 58 62 65Q74 58 87 64V78Q73 73 62 80Q49 73 37 78Z', ivory, ink, 2);
    line('M62 66V79M43 68h13m-13 4h13M68 68h13m-13 4h13','#a67b67',1.4);
    shape('M66 65L70 64V81L68 79L66 82Z',red,'#973850',.65);
  }),

  commonwealth: view('Tanglin Halt’s ten-storey flats', 'estate', ({ rect, line, shape, spray, tree }) => {
    // An open ground floor and continuous access galleries above it.
    shape('M11 14L26 6H107V68L91 76H11Z', '#b89984', ink, 2);
    rect(11,14,80,61,ivory,ink,1.7);
    for (let y=16; y<68; y+=6) {
      rect(13,y,76,4, '#52778b');
      for(let x=16;x<84;x+=9) {
        rect(x,y,2,4, '#f6c896');
        rect(x+3,y+.5,3.5,2,(x+y)%7===0 ? gold : '#98dbd3');
      }
      line(`M14 ${y+4}h76`, '#8c6961',.86);
      line('M93 '+(y+3)+'l12 -6','#efe3c7',1.2);
    }
    rect(42,11,12,64,'#e7a578',ink);
    for (let y=19;y<71;y+=7) rect(45,y,6,3,teal);
    rect(14,70,27,4,jade);
    for (let x=16;x<42;x+=10) rect(x,69,2,6,ivory);
    line('M8 13H91L108 5',ivory,2.7);
    // Short bamboo poles of laundry punctuate the white gallery bands.
    for (const [x,y,c] of [[20,22,red],[29,40,teal],[62,28,gold],[63,52,red],[74,39,'#ff9971']]) {
      line(`M${x-2} ${y}h11`,ink,1.1);
      rect(x,y,5,5,c,ivory,.7);
    }
    line('M14 9L29 3H45V7M62 9V3H73V8',ink,1.2);
    rect(44,12,8,4,'#d05c57');
    spray(59,76,.59,red);
    tree(88,75,1.2);
  }),

  buona_vista: view('The Star Vista', 'mall', s => {
    const { gradient, shape, line, glass, spray, rect } = s;
    // Cutaway amphitheatre. The louvres close over a dark, planted atrium.
    shape('M16 70Q22 35 58 38L106 31V71Z', gradient(40,70,ink,'#6a5179'));
    for (let i=0;i<10;i++) rect(30+i*7,60,4,10,i%2 ? gold : '#55ccdf');
    shape('M7 64Q3 24 27 17L95 6L118 24L107 68L96 74Q51 28 19 75Z',
      gradient(8,70,'#c7f4f5','#5a80a7'),ink,2.5);
    shape('M95 7L86 14L117 24L96 75L108 68L118 24Z','#43638b',ink,1);
    for(let i=0;i<6;i++) line(`M${116-i*1.8} ${27+i*6}l-11 6`, '#9ed0d6',.95);
    shape('M7 42L27 17L95 6L50 27Z', '#80e2e6',ink,.7);
    for(let i=0;i<6;i++) line(`M${26+i*10} ${18-i*1.8}l8 7`,ivory,1.4);
    shape('M7 44Q41 2 104 14L82 30Q39 18 7 65Z', '#fff8e7');
    shape('M22 53L62 27L110 17L90 39L60 53Z', '#285477');
    for(let i=0;i<9;i++) line(`M${58+i*5.5} ${31-i*1.3}l-6 10`, '#5f9db5',1.3);
    shape('M41 50L85 24L102 21L62 58Z', '#aee1de', ivory, 2.3);
    shape('M43 50L85 24L66 44L62 57Z', '#649db6',null);
    line('M43 51L66 44L80 42M62 57L66 44L85 24', '#efffff',1.15);
    line('M12 45Q52 8 105 14M9 57Q34 26 62 28M105 27L95 61', '#578498', 2);
    glass(42,57,38,15);
    line('M21 64Q40 44 65 52L105 31M39 66L80 66L106 50','#23385f',2);
    for(let x=28;x<57;x+=5) spray(x,55+Math.abs(45-x)*.33,.38);
    shape('M11 69Q48 40 69 54L108 38L103 48L70 61Q48 49 18 74Z',ivory);
    line('M22 68Q50 44 70 57L105 43','#72b7bc',1.9);
    line('M27 63Q48 49 69 58L104 46','#bb8c66',1.05);
    line('M29 70H92M34 74H86M40 78H80', '#a77760', 2.3);
    spray(23,61,.67); spray(94,66,.75);
    passer(s,45,75,red,.86); passer(s,55,73,gold,.7); glint(s,76,36,4);
  }),

  dover: view('Singapore Polytechnic linkway', 'campus', s => {
    const { shape, tree, rect, line, windows, glass } = s;
    palm(s,85,49,31);
    rect(10,20,58,52,ivory,ink,2);
    shape('M68 20L77 25V66L68 72Z','#6a5d66');
    shape('M10 20L18 14H65L77 25L68 20Z','#e5ac89');
    rect(10,20,58,10,red);
    windows(14,32,7,4,7,9);
    line('M37 23h-5v2h5v3h-5m9 0v-5h5v3h-5',ivory,1.7);
    tree(100,62,1.11);
    line('M54 79L80 41M86 79L88 41', '#4f535d', 9);
    line('M66 77L83 45', ivory, 1.7);
    rect(33,46,5,28,ivory,ink); rect(94,46,6,28,ivory,ink);
    glass(34,40,75,11,13);
    shape('M27 39Q46 23 64 37Q87 21 115 35L114 41H27Z', '#c0d3dd');
    line('M32 37Q46 27 62 39M68 37Q86 24 113 36',ivory,2);
    line('M29 40H115M32 43H111','#53728d',1);
    passer(s,59,50,gold,.65); passer(s,65,50,red,.78);
    line('M27 52H114', jade, 4);
    shape('M25 52L41 52L65 76H47Z', '#a1b7c2');
    for(let k=0;k<6;k++) line(`M${29+k*3.5} ${55+k*3.5}h14`, '#51617a',1.3);
    line('M28 50L51 75M42 51L68 75', ivory, 2);
    passer(s,42,64,'#ec8464',.9);
  }),

  clementi: view('Block 328 aquarium shops', 'shops', ({ shape, glass, rect, oval, line }) => {
    rect(15,14,94,57,'#efac73',ink,2);
    shape('M15 14L25 8H102L109 14Z','#b6644c');
    line('M14 15H109M27 11H99',sun,1.6);
    rect(13,19,98,14,'#33495c',ink);
    for (const x of [17,39,61,83]) glass(x,21,20,10,3);
    shape('M8 45L16 33H108L116 45Z','#d04f40',ink,2);
    for (let x=19;x<108;x+=16) {
      rect(x,34,6,10,ivory);
      oval(x+3,45,5,2.4,ivory,ink,.66);
      oval(x+10,45,4,2.4,red,ink,.66);
    }
    glass(17,46,89,28,4);
    line('M17 59H106M16 73H108',ink,2);
    for(const x of [20,42,64,86,103]) {
      line(`M${x} 72l-1-7m2 6l2-4m-3 5-3-4`, '#7de072',1.6);
      oval(x+2,54,1.2,1.1,null,'#bafdf7',.8);
      oval(x,50,.9,.8,ivory);
    }
    for (const [x,y,c] of [[26,52,gold],[52,55,'#ff9a48'],[82,52,ivory],[95,67,gold],[32,66,'#ff7470'],[65,65,ivory]]) {
      shape('M'+(x-4)+' '+y+'l-5 -4v8Z', c, ink,.8);
      oval(x,y,6,3.2,c,ink,.9);
      line(`M${x-2} ${y-2}l1 4m1-4 1 4`, '#aa4a34',.8);
      oval(x+3,y-1,1,1,ink);
      oval(x+8,y-3,1,1,aqua);
    }
    rect(46,37,32,12,teal,ink,1.5);
    line('M50 40h6v6h-6m1-3h5M60 40h5v3h-5v3h5M69 40h5v6h-5Zm0 3h5', ivory,1.4);
  }),

  chinese_garden: view('Twin Pagodas', 'water', s => {
    const { rect, shape, line, spray, oval, gradient } = s;
    oval(61,40,13,13,gradient(25,54,'#fff998','#ffab48'));
    line('M53 27q4-4 8 1q3-5 8-5',ink,1.35);
    for(const x of [13,27,50,60,73,88,102,112]) spray(x,57-x%8,.9);
    for(const x of [21,44,70,91]) spray(x,62,1.15);
    shape('M39 67Q62 43 84 67V74Q61 53 39 74Z','#ffe8c8',ink,1.35);
    line('M49 59Q62 46 77 60M55 57v-5m7 4v-6m6 6v-5',red,1.5);
    for(const x of [34,86]) {
      line('M'+x+' 20V4', ink, 3);
      for (const y of [52,34,16]) {
        rect(x-15, y+3, 30, 16, ivory, ink);
        shape(`M${x+6} ${y+3}h9v17h-9Z`, '#c48463',null);
        rect(x-14,y+4,28,4,'#78434362');
        rect(x-4, y+5, 8, 14, red, ink);
        line(`M${x} ${y+6}v12M${x-14} ${y+7}v11m8-11v11m12-11v11`,'#bb4335',1.4);
        for (const dx of [-11,8]) rect(x+dx,y+7,4,8,jade);
        if (y===52) {
          rect(x-17,y+14,34,3,'#ffd894',ink,.95);
          for (let i=-16;i<=16;i+=4) rect(x+i,y+11,1.3,5,red);
          rect(x-17,y+10,34,1,red);
        }
        shape('M'+(x-24)+' '+(y-3)+'q10 6 24 -9q14 15 24 9l-6 7h-36Z', gradient(y-9,y+4,'#2e9684','#172d4c'), ink,1.8);
        for (const sign of [-1,1]) {
          line(`M${x} ${y-11}q${12*sign} 13 ${22*sign} 9`, '#69cabc',1.25);
          line(`M${x} ${y-10}l${9*sign} 12M${x} ${y-8}l${4*sign} 10`, '#65c7ba',1.05);
          oval(x+sign*19,y+5,1.6,2.3,red,ink,.65);
        }
        line('M'+(x-19)+' '+(y+3)+'h38', gold,1.4);
      }
      oval(x,4,2,2,gold,ink,.8);
      rect(x-21,70,42,4,'#d9b48b',ink);
      shape(`M${x-14} 75h30l-8 9h-15Z`,'#062f594d',null);
      line(`M${x-10} 77h23m-20 3h13m-8 3h6`,aqua,1.5);
    }
    spray(10,64,.65,'#f4526f'); spray(111,61,.8,red);
    for(const x of [13,53,73,110]) {
      oval(x,79-x%2,5,1.6,'#409556',jade,.8);
      oval(x,76,2.5,1.7,'#ff93c6',ivory,.7);
    }
    line('M22 76h23m33 0h15M55 78h5', ivory, 1.7);
  }),

  lakeside: view('Lone Tree at the Grasslands', 'park', ({ shape, line, oval, spray, gradient }) => {
    oval(94,31,18,18,gradient(13,49,'#fff994','#fe974f'));
    line('M91 43h17M73 36h15m17 0h9',ivory,1.6);
    shape('M10 54Q40 38 64 51Q88 36 113 49L104 68H10Z','#5c9373',jade,.8);
    line('M22 49q8-5 16-2M72 48q15-6 31-4','#bdce74',2);
    for (let x=14;x<114;x+=15) spray(x,59,.72);
    shape('M5 65Q18 50 52 62Q88 44 119 66L106 77H16Z', '#dec765', jade);
    const limbs='M54 75Q49 59 59 41L51 24L55 7M58 45L38 34L25 16M35 32L11 30M20 30L17 21M52 26L40 10M58 42L76 19L77 7M67 30L94 21L100 10M60 41L94 38L112 25M87 38L110 47M47 39L34 47L19 43';
    line(limbs,ink,4.3);line(limbs,'#9c6542',2);
    shape('M44 77Q52 70 54 46L62 39Q55 68 65 76Z','#875639');
    line('M49 74L55 65L59 44M58 40L66 28L75 19M58 38L53 24L54 12M77 39L95 37L110 26','#ffc871',1.35);
    line('M26 18l-3-8m12 22-4-10M79 25l11-14M92 20l16-2M105 44l9-1M33 47l-6 5M17 30l-9-5',ink,1.8);
    for(let i=0;i<56;i++) {
      const x=13+i*23%96, y=67+i*9%14;
      line(`M${x} ${y}q-1-${4+i%4} -5-${5+i%9}`, ['#fbe29d','#b08038','#ead06f','#848c2c'][i%4],1.2);
    }
    for(let x=20;x<107;x+=6) {
      const y=66+x%13;
      line('M'+x+' '+y+'l-4-9m5 9 4-14', '#7c8b42',1.7);
      oval(x+4,y-15,1.5,4,ivory,null,0,.32);
    }
    line('M76 11q4-4 7 0q4-5 8-1',ink,1.6);
  }),

  boon_lay: view('Jurong Point and bus interchange', 'mall', s => {
    const { glass, shape, rect, line, oval, windows } = s;
    rect(26,16,82,49,'#e2b67d',ink,2);
    glass(29,20,74,12,12);
    shape('M11 20Q48 8 87 20L83 65Q44 78 11 65Z','#e18a40',ink,2);
    for(const y of [21,34,47]) {
      line('M15 '+y+'q33-9 69 0','#fbe397',4);
      line('M16 '+(y+6)+'q33-9 67 0',teal,6);
      line('M16 '+(y+5)+'q33-9 67 0',aqua,1.5);
      for (let x=20;x<81;x+=8) line(`M${x} ${y+3-4*(1-((x-49)/33)**2)}v5`,'#79b4cd',.9);
    }
    rect(84,36,24,29,red,ink);
    line('M93 41v10h-5v-4m10 5v-11h6v6h-6',ivory,2.1);
    rect(27,54,64,22,'#9ed341',ink,1.8);
    windows(32,57,5,1,8,11);
    rect(73,56,16,13,jade,ink);
    line('M75 58h10',aqua,2);
    rect(53,57,8,17,teal,ink,1);
    line('M57 58v15M29 70h22M63 70H71',ivory,1.2);
    line('M29 55H90M74 62L79 59M80 66L87 60', '#d6f8ad',1);
    rect(85,70,5,3,gold);
    for(const x of [40,76]) {
      oval(x,75,4,4,ink,'#d0ae8a');
      oval(x,75,2,2,'#85a1b7');
    }
    passer(s,96,76,red,.8);
  }),

  pioneer: view('Jurong West Stadium', 'sport', s => {
    const { oval, line, shape, rect, tree } = s;
    cloud(s,36,15);
    tree(23,47);tree(94,52);
    for(const x of [17,104]) {
      rect(x-1,15,3,42,ivory,ink);
      rect(x-9,9,18,11,ink);
      for(let i=0;i<4;i++) rect(x-7+i*4,11,2.4,7,sun);
    }
    shape('M21 31L65 21L104 31V54H21Z','#44728b');
    for(const y of [35,40,45,50]) line('M26 '+y+'h74',y%2 ? red : ivory,3);
    shape('M13 26L66 16L111 26L96 34H24Z','#bdd7df');
    line('M15 26L66 17L108 26M25 34H94',ivory,2);
    for(let i=0;i<9;i++) line(`M${20+i*10} ${26-Math.min(i,8-i)*2}L${26+i*8} 33`, '#6587a4',1.15);
    for(let x=30;x<98;x+=6) line(`M${x} 36v9`, '#713e4a7a',1.3);
    oval(62,61,55,20,'#c95744',ink,2);
    for(const i of [1,2,3]) oval(62,61,54-3*i,20-2.8*i,null,ivory,1);
    oval(62,61,42,9,'#8dc448',ivory);
    line('M62 53V69M30 57H40V64H30M95 57H84V64H95',ivory,1);
    oval(62,61,8,3,null,ivory,.9);
    passer(s,72,76,sky,.92); passer(s,82,74,gold,.83);
    glint(s,20,11); glint(s,106,14,4);
    line('M30 78L46 70M42 80L52 70M52 81L58 71',ivory,1.8);
  }),

  joo_koon: view('Discovery Lake', 'water', s => {
    const { shape, oval, glass, line, spray, gradient } = s;
    cloud(s,17,18); cloud(s,82,14);
    line('M57 10q4-3 7 1q2-4 6-4m-21 8q2-2 4 0q2-2 4-2',ink,1.4);
    for (const x of [18,34,47,82,97,105]) spray(x,47,1.05);
    glass(18,34,90,21,13);
    shape('M10 38L36 21L111 26L116 36L68 31Z','#aebdc5',ink,2);
    line('M16 35L37 23L108 27M20 42h87M20 49h87',ivory,1.3);
    shape('M80 25L109 27L114 34L78 31Z', '#496a88',null);
    for(let x=83;x<109;x+=5) line(`M${x} 26l3 6`,aqua,.9);
    shape('M37 51Q42 14 68 20Q85 20 91 54Z', gradient(20,52,'#bbe7e9','#629eae'));
    line('M43 39L83 37M39 46L87 44M64 20Q46 29 51 48M68 21Q80 31 78 48', '#efffdc',1.5);
    shape('M44 39Q49 24 63 22L51 38Z','#fff9cc96',null);
    line('M50 30Q66 33 80 30M65 20V44',ivory,1.1);
    for (const x of [13,22,32,95,105,113]) spray(x,53-x%3,.6);
    oval(62,62,54,13,gradient(49,75,'#19648c','#57dcd5'),ink);
    for (let x=18;x<107;x+=8) line(`M${x} ${55+x%5}h6`, '#95ebe5',1.15);
    line('M32 68q-5 4 10 6m39 0q18-2 13-7M45 77Q66 81 83 75', ivory,1.55);
    glint(s,27,63); glint(s,101,62);
    line('M15 58h19m51 0h15M29 66h16m43-2h20', aqua, 2);
    // A pedal boat in the foreground, with two seats beneath a shade.
    shape('M36 63H88L80 74H43Z',gold,ink,2);
    shape('M48 64l-2-11h6l4 6h7v5ZM65 64l-2-11h6l4 6h7v5Z',red);
    passer(s,56,62,'#8dc753',.98); passer(s,72,62,'#fb8666',.94);
    line('M41 62V47M84 62V47',ink,2);
    shape('M35 48L45 41H79L90 48Z',ivory);
    shape('M43 47l7-5h7l-3 5Zm17 0 1-5h7l3 5Zm17 0-4-5h5l8 5Z',red,null);
    line('M40 71h42','#c96040',2);
    oval(65,69,5,5,red,ink,1);
    oval(65,69,2.3,2.3,ivory,ink,.6);
    line('M65 65v1m-4 3h1m6 0h1m-4 3v1',ivory,1.6);
    spray(13,66,.64,'#fc9979');
  }),

  gul_circle: view('Gul Circle’s stacked platforms', 'works', ({ glass, shape, line, rect, spray }) => {
    for (const x of [11,104]) {
      rect(x,21,6,30,'#c96442',ink,1);
      rect(x-1,21,8,3,ink);
      for(let y=26;y<41;y+=8) rect(x,y,6,4,ivory);
    }
    shape('M7 69V50L21 41V50L34 41V69ZM86 69V46L99 37V46L114 37V69Z', '#c58a69');
    line('M11 56h19M92 56h19',teal,6);
    line('M11 55h19M92 55h19',aqua,1);
    rect(35,17,54,53,ivory,ink);
    for(const x of [33,78]) rect(x,49,9,28,'#a39983',ink,1.6);
    for (const y of [17,37]) {
      glass(24,y,76,16,13);
      rect(20,y+13,84,6,'#bed0d1',ink);
      for(const x of [26,48,70]) line('M'+x+' '+(y+1)+'l10 11 10-11',ivory,2.4);
      rect(16,y+17,92,2,teal);
      line(`M21 ${y+14}h81M28 ${y+6}h63`,sun,1.25);
      rect(93,y+1,7,11,'#334065');
      line(`M90 ${y+2}l7 10`,ivory,2);
    }
    shape('M12 16Q19 6 44 5H78Q105 6 112 16Z','#81989d',ink,2);
    line('M20 14H104M29 11Q68 3 99 11',aqua,1.5);
    line('M43 58H77M43 64H77',ink,2);
    rect(48,58,24,17,teal,ink);
    line('M58 59v13m4-13v13',aqua,1.8);
    line('M49 63H71M34 58v16m46-16v16M42 76h38',sun,1.45);
    spray(96,67,.53);spray(32,73,.57);
  }),

  tuas_crescent: view('Tuas marine workshops', 'port', s => {
    const { rect, shape, line, windows, spray, oval } = s;
    cloud(s,88,16);
    // Stacks of corrugated containers behind the ship's wheelhouse.
    for(const [x,y,c] of [[86,41,'#c64c36'],[70,41,teal],[84,33,gold],[95,25,red]]) {
      rect(x,y,19,8,c,ink,1);
      for(let i=0;i<4;i++) line(`M${x+3+i*4} ${y+2}v4`,'#fff1b89b',1.2);
    }
    // A lattice jib, its hoist and a vessel alongside the yard.
    shape('M11 61L20 31H34L42 61Z', '#c9683a');
    rect(16,28,26,9,gold,ink,1.5);
    line('M15 53L35 37M20 37L38 55M14 42H35',ink,1.5);
    for(let x=17;x<39;x+=5) line(`M${x} 34l3-4`,ink,2.5);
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
    line('M71 51V27m-5 5h10m-7 5h5m-3-9-9 7M82 54V42l24-7v14',ink,1.3);
    shape('M72 27l9 3-9 3Z',red,ink,.7);
    for(let x=49;x<94;x+=8) oval(x,60,1.9,1.9,gold,ink,.7);
    shape('M92 54L114 48L104 70H85Z','#0c1c344f',null);
    line('M42 71h62M27 55h55', '#ffb772',1.35);
    line('M33 72q-5 4 7 6M97 73q10 1 16-6',aqua,2);
    line('M86 55L109 50M33 76h17m9 0h19',ivory,2);
    spray(11,70,.59);
  }),

  tuas_west_road: view('Pioneer Road rail and road viaduct', 'works', ({ shape, rect, glass, line, oval, tree }) => {
    shape('M13 79L45 47H80L112 78Z','#465169',ink);
    tree(17,57,1.1);tree(107,57);
    for(const x of [22,81]) {
      shape('M'+x+' 74V37l-7-10h30l-8 10v37Z','#b2ae9f');
      line('M'+(x+3)+' 37v35',ivory,2);
    }
    rect(5,24,114,8,ivory,ink);
    shape('M15 24Q15 10 23 9H106V24Z','#e8e4d7',ink,1.7);
    glass(23,11,80,7,11);
    rect(19,20,86,2,red);
    shape('M16 20L22 11V19Z',teal,ink,.8);
    for(let x=34;x<=90;x+=17) {
      rect(x,10,6,13,'#638091',ink,.8);
      line(`M${x+1} 12h4m-2-1v11`,aqua,1);
    }
    for(let x=8;x<117;x+=10) line(`M${x} 25l4 5`,'#ad806a',1.1);
    line('M15 33h94M11 58h101',teal,4);
    shape('M6 56L22 48H102L119 56V62H6Z','#b8c2ba');
    rect(24,37,42,17,'#dc8141',ink,1.5);
    for(let x=27;x<66;x+=5) rect(x,39,2,13,'#974c37');
    shape('M67 36H81L89 45V54H67Z',gold);
    rect(70,39,10,7,teal,ink);
    line('M70 47h14M82 50h6M25 38h39',ivory,1.4);
    for(const x of [32,55,78]) {
      oval(x,54,4.3,4.3,ink,'#c3c9c1',1.5);
      oval(x,54,1.65,1.65,'#a8c9d5');
    }
    rect(14,60,93,5,'#342c4677');
    line('M18 59h87',sun,1.55);
    line('M38 78L49 65M69 78L64 65', ivory,2);
  }),

  tuas_link: view('Raffles Marina Lighthouse', 'port', s => {
    const { shape, rect, oval, line, gradient } = s;
    oval(33,27,18,18,gradient(11,43,'#ffec91','#ff8740'));
    cloud(s,87,27);
    line('M15 21q3-4 7 0q3-6 10-5M86 13q3-4 7 0q3-6 8-4',ink,1.6);
    shape('M5 56Q20 36 47 50L100 46L119 59V70H6Z', '#6e9187',jade,1);
    shape('M6 55Q78 54 117 53L119 66L103 78L11 77Z', gradient(53,78,'#226594','#63dfcc'), jade);
    for(const x of [12,32,94]) {
      line('M'+x+' 59V32', ink,1.6);
      shape('M'+x+' 34v20h14Z', ivory, ink,1);
      shape(`M${x+4} 49v-6l6 9Z`,x===32 ? sky : red,null);
      shape(`M${x-2} 39v15h-6Z`, '#edc572',ink,.7);
      shape('M'+(x-5)+' 58h24l-5 5h-15Z',teal);
      line(`M${x-3} 59h18M${x-4} 65h12m-6 3h14`,ivory,1.2);
    }
    shape('M15 70L35 63L49 66L25 76Z', '#ffb96969',null);
    line('M13 71h7m5-5h5m-10 3h19M88 64h9m2 2h12',aqua,1.45);
    shape('M27 81L81 63L104 69L66 85Z', '#caa17f');
    line('M40 77L70 82M51 73L79 78M62 70L88 74', '#956955', 1.4);
    shape('M51 69L57 29H77L82 69Q66 77 51 69Z',gradient(33,72,ivory,'#eddcc7'),ink,2);
    shape('M68 32H77L81 68L73 72Z','#ba9493',null);
    line('M56 37H77M55 51H79M53 66H80','#c38874',1);
    line('M59 36L56 66',ivory,2);
    for(const [x,y] of [[38,77],[49,73],[87,73],[74,79],[59,83]]) {
      rect(x,y-4,3.5,6,'#785755',ink,.7);
      oval(x+1.75,y-4,2.2,1.2,ivory,ink,.7);
    }
    rect(51,28,31,5,red,ink);
    rect(57,15,19,13,teal,ink);
    line('M62 16V27M71 16V27',ivory,1.2);
    oval(66.5,21,3,4,gold);
    shape('M66 19L96 12V24L66 22Z','#fff48775',null);
    glint(s,66.5,21,4);
    shape('M52 15L66 6L81 15Z',red,ink,2);
    line('M66 6V2M50 29V22H56M76 22H83V29',ink,1.5);
    shape('M62 72V57Q66 52 71 57V72Z',jade);
    rect(64,39,5,8,teal,ink);
    line('M65 41h3M65 57h4M66 8l-4 5',ivory,1.3);
  }),

  expo: view('Expo station’s silver disc', 'airport', s => {
    const { shape, oval, line, glass, gradient } = s;
    palm(s,106,69,19);
    glass(37,27,73,41,12);
    shape('M24 36Q55 0 110 16L119 27Q76 13 24 36Z', gradient(9,35,ivory,'#8fa5b4'),ink,2);
    line('M43 25Q74 10 107 18', '#fffcdb',2);
    for(let x=49;x<=105;x+=8) {
      const y=13+((x-84)/11)**2;
      line(`M${x} ${y}l6 6`, '#6687a4',1);
    }
    for(const x of [50,73,95]) line('M'+x+' 28l5 34 9-34','#ece4d6',2.8);
    line('M39 42H111M34 48H108',ink,2);
    glass(13,45,54,28,10);
    oval(39,34,36,14,gradient(21,47,'#fcf7da','#7795aa'),ink,2);
    oval(39,38,34,10,'#47697c',ink,1.4);
    for(let i=0;i<16;i++) {
      const a = i*Math.PI/8;
      line(`M${39+14*Math.cos(a)} ${38+4*Math.sin(a)}L${39+33*Math.cos(a)} ${38+9*Math.sin(a)}`, '#95bbbd',1.1);
    }
    oval(39,37,23,6,null,aqua,1.5);
    oval(39,37,12,3,sun);
    line('M8 30Q30 19 56 24',ivory,2);
    line('M15 43L26 73M64 43L55 73',ivory,3);
    line('M68 70L91 50M75 74L101 52',teal,4);
    for(let i=0;i<6;i++) line(`M${68+i*4} ${70-i*3.3}l8 2`,ivory,1.2);
    line('M13 57H63M14 69H58',sun,1.2);
    passer(s,37,75,gold); passer(s,45,77,red,.84);
    glint(s,31,25,3.8);
  }),

  changi_airport: view('Changi Airport control tower', 'airport', s => {
    const { shape, line, rect, oval, glass, gradient } = s;
    cloud(s,11,21); cloud(s,87,17);
    // Jewel's toroidal lattice behind the control tower and terminal.
    shape('M70 56Q68 33 88 30Q115 25 119 59Z', gradient(29,59,'#bcf9f0','#2472a0'),ink,1.7);
    for (let i=0;i<5;i++) line(`M${79+i*5} ${33-Math.sin(i*.9)*2}q${(i-2)*6} 6 ${(i-2)*8} 21`, '#dafbe7',1);
    line('M76 37Q95 42 109 35M73 43Q93 49 114 41M74 48Q95 53 116 47', '#fff4c8',1);
    oval(93,31,8,2,teal,ivory,.8);
    glass(11,57,102,13,17);
    shape('M5 58L27 50L49 56L67 50L116 58Z',ivory);
    line('M12 60H111M12 65H111M15 70h90','#cc9d79',1.4);
    for(let i=0;i<6;i++) line(`M${15+i*16} 59v10`,ivory,1.5);
    shape('M50 75L55 37L69 37L74 75Z', '#f2dbc0',ink,2);
    shape('M64 40H68L73 74H68Z', '#837789',null);
    line('M56 44L53 73M62 44V74',ivory,1.75);
    line('M59 41L57 73M64 41L66 73','#a49992',1.8);
    shape('M45 30H79L70 41H54Z', '#dfc4a9');
    for(let x=50;x<=75;x+=5) line(`M${x} 33L${62+(x-62)*.6} 40`, '#7e6969',1.3);
    line('M49 36H75M52 40H72',ivory,1.15);
    shape('M41 20H83L78 32H46Z',gradient(20,32,'#549eab','#263c57'),ink,2);
    for(const x of [48,55,62,69,76]) line('M'+x+' 22v8','#b6ebe3',1.2);
    oval(62,20,22,4,'#b7b1ab',ink,1.6);
    oval(62,11,9.5,9.5,gradient(4,19,'#fffef1','#93b2c9'),ink,1.6);
    line('M54 14l2-7 7-4 5 5-5 6h-8m8 0 4 4m-10-9 6 5', '#8696b18f',.8);
    oval(59,8,3,2,'#ffffef');
    shape('M6 41L18 32L14 23L18 21L26 28L37 24Q42 24 38 28L27 34L28 44L24 45L21 36L10 44Z',ivory,ink,1.5);
    line('M9 41L33 29M16 25l3 3M24 40l2 3',red,1.35);
    line('M17 38L36 27',teal,.8);
    shape('M7 42L5 37H8L12 40Z', red, ink, .75);
    palm(s,104,73,19); palm(s,23,70,16);
    glint(s,55,25,3.7); glint(s,102,36,2.6);
    rect(39,72,47,6,teal,ink);
    line('M44 75h7m7 0h7m7 0h7',gold,2);
  }),

  yew_tee_village: view('Pang Sua Park Connector', 'water', s => {
    const { shape, line, oval, tree, spray, tower, gradient } = s;
    cloud(s,39,15);
    tower(75,11,4,6,ivory);
    tree(16,59,.98); tree(64,52,.84);
    shape('M11 72Q73 62 26 44H79Q119 63 77 82Z',gradient(44,80,'#91dac9','#4aa8b9'),jade,2);
    line('M82 79Q121 57 83 43', '#edba79',7);
    line('M79 77Q117 55 82 43', ivory,2);
    for(let i=0;i<5;i++) line(`M${90+i} ${47+i*5}l1 2`, '#bb6d44',1.4);
    line('M49 71h18m-30 4h8M56 52h11m-7 5h12m-4 7h14',ivory,1.3);
    for(const x of [9,16,78,109]) spray(x,71-x%4,.58,'#ea8a8e');
    line('M56 69H70M35 75H57M61 55H80', aqua,2);
    line('M8 66L38 55L55 59M23 58L16 43', '#724c44',5);
    shape('M24 65L30 39Q18 23 36 19Q52 16 51 33L44 48L38 53Z',sky,ink,2);
    shape('M47 27L66 31L48 34Z',ink);
    shape('M40 33L49 34Q48 50 39 52L33 47Z','#f7973c');
    shape('M25 53Q26 33 39 36L37 46Z',teal);
    shape('M25 45Q31 35 37 35L34 43L25 52Z', '#22bacc',null);
    line('M29 49L36 42M29 37L36 34M28 26q10-8 19-3M32 21l4-2', '#9cfffd',1.3);
    line('M38 32l4 2 5-1M32 55l-3 4m8-5-1 5',gold,1.65);
    line('M39 37Q46 39 39 47','#ffd774',1.5);
    glint(s,84,56);
    line('M30 42L36 38M29 47L36 43', aqua,2);
    oval(43,26,2.3,2.3,ink);
    oval(42.5,25,1,1,ivory);
    spray(11,67,.65);
  }),
};
