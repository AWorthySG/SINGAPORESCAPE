// node tools/art/port-worksites.mjs
// Tide-pool dioramas and offshore seams. Preserve the stroke and contact edge
// but leave animated ripples, ground shadow and spent states to the game.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const output = new URL('../../assets/overseas/worksites/',import.meta.url);
mkdirSync(output,{recursive:true});
const ink='#22233a', light='#fff8da', blue='#273863', cream='#ffdda2', ice='#dcfffc';
const pigment={
  shale:'e6e4eb 94879a 5d5973 392d4e', slate:'d3e7e1 8c9eaf 52627f 35364f',
  pewter:'ffffff bce8f5 7e9eb6 44416a', steel:'efffff 96cae9 4086b3 163560',
  mica:'ebffff cae3ed acb9cf 757ba4', lime:'fffff2 f9e9b7 c6ac80 85685c',
  ochre:'fff199 e59545 b0572f 702940', clay:'ffc48f d47c54 a44937 622846',
  basalt:'97a5ad 525d74 343550 15162c', coal:'747c99 37364c 22223c 131329',
  ore:'fbc3a0 be5d42 944036 46223b', copper:'ffe491 ff9b48 d8572d 9f2834',
  gold:'fffed1 fffe6d f7bd21 c16432', turquoise:'dbfcca 4cd5c3 11859c 1b3968',
  coral:'ffebbf ff91a2 f54784 982755', lilac:'ffede4 d3a8ef 966ac0 58457e',
  teal:'93f5f4 3eb4cc 1b6d90 133762', wave:'adfffd 50d5da 2891be 144382',
  pearl:'fffdf2 f5f6ff a5d0f7 9c74cb', sand:'ffe098 d89653 ab6947 754040',
  leaf:'ffff8e aece4a 469e62 0f5048', fern:'94ffcc 42cf99 229584 165865',
  fire:'fff880 ff991b f04b28 ab153d', bark:'f9cb8e b26946 71393a 462337',
  ruby:'ffcb80 fe6256 c71a50 841746',
};
const defs = Object.entries(pigment).map(([id,stops])=>{
  const strip = stops.split(' ').map((c,i)=>'<stop offset="'+[0,.32,.71,1][i]+'" stop-color="#'+c+'"/>').join('');
  return '<linearGradient id="'+id+'" x2=".18" y2="1">'+strip+'</linearGradient>'+
    '<radialGradient id="'+id+'R" cx=".38" cy=".28" r=".86">'+strip+'</radialGradient>';
}).join('');
const paint = v => v==='none' || v.startsWith('#') ? v : 'url(#'+v+')';
let svg;
function shape(tag, attrs, c, w, s) {
  svg+='<'+tag+' '+attrs+' fill="'+paint(c)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"/>';
}
function p(d,c,w=4.4,s=ink) { shape('path','d="'+d+'"',c,w,s); }
function l(d,c=light,w=2.6) { p(d,'none',w,c); }
function e(x,y,rx,ry,c,w=0,s=ink) {
  shape('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"',c,w,s);
}
function at(x,y,draw,k=1,a=0,v=k) {
  svg+='<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+' '+v+')">';
  draw();
  svg+='</g>';
}
function glint(x,y,k=1) {
  at(x,y,()=>p('M0 -14Q2 -1 10 0Q2 2 0 13Q-2 2 -11 0Q-2 -1 0 -14Z',light,1.4,'#e8b768'),k);
}
function draw(name,paint,aspect) {
  svg='';
  paint();
  const doc='<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-40 -40 280 280">'+
    '<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+svg+'</g></svg>';
  const png=execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-','--export-width=1280'],{input:doc});
  const size=aspect?'204x'+Math.round(204/aspect)+'!':'204x204';
  execFileSync('magick',['png:-','-trim','+repage','-resize',size,'-bordercolor','none','-border','2',
    '-define','webp:lossless=true',fileURLToPath(new URL(name+'.webp',output))],{input:png});
}

// A projecting broken face, a vein with a dark lip, and embedded flecks.
// The final ten footprints match the width/height pairs in miningRock.js.
function fracture(d,c,width,edge=ink) {
  l(d,edge,width+5);
  l(d,c,width);
}
function shard(x,y,k,a,c,side,top) {
  at(x,y,()=>{
    p('M-22 0L-29 -47L-16 -65L15 -72L25 -53L21 -4L0 6Z',c,4);
    p('M-28 -47L-16 -65L15 -72L4 -45Z',top,2);
    p('M4 -45L15 -72L25 -53L21 -4L7 0Z',side,2);
    l('M-19 -40L-14 -14M-21 -53L-15 -61L6 -66',light,3);
  },k,a);
}
function nugget(x,y,k,c,top,angle=0) {
  at(x,y,()=>{
    p('M-22 -4L-12 -18L8 -20L21 -8L18 11L-7 18L-21 10Z',c,4);
    p('M-19 -3L-10 -16L7 -17L13 -9L2 -1Z',top,0);
    l('M-16 4L-5 11L14 5','#442636',2.4);
  },k,angle);
}
function specks(rows,colour) {
  for (const [x,y,k=1] of rows) at(x,y,()=>p('M-4 1L-1 -5L6 -2L3 4L-4 5Z',colour,1.6),k,x);
}

draw('tin_rock',()=>{
  p('M9 147L20 97L52 80L64 50L133 35L162 56L171 82L192 101L198 147L164 172L50 178L15 166Z','slate');
  p('M54 81L62 51L134 35L151 54L127 71L88 91Z','mica',3);
  p('M22 99L60 80L78 94L59 132L12 147Z','slate',2.8);
  p('M88 92L120 76L166 83L186 138L149 167L106 161Z','basalt',3);
  shard(94,130,.96,-14,'pewter','slate','mica');
  shard(129,138,.85,23,'pewter','slate',ice);
  nugget(66,149,.93,'pewter',ice,-10);
  nugget(106,157,.51,'mica',ice);
  specks([[152,147,1.3],[37,134],[83,163],[38,112,.9]],'mica');
  l('M167 91L182 105L183 112M35 92L23 109',ice);
  glint(102,88,1.1);
},29/22);

draw('copper_rock',()=>{
  p('M4 140L13 103L37 84L38 57L81 17L119 25L129 46L147 43L183 84L178 119L198 151L157 176L54 180L12 164Z','slate');
  p('M38 58L80 17L119 25L84 74L49 81Z','steel',3);
  p('M86 73L119 27L141 87L108 151L42 139Z','basalt',3);
  p('M139 46L168 90L143 123L122 106Z','slate',2);
  p('M7 139L33 102L65 109L85 146L47 170Z','shale',3);
  fracture('M40 98L74 82L86 98L125 67L149 71','copper',13);
  fracture('M103 85L118 117L163 134L176 120','copper',10);
  nugget(74,80,.8,'copper',cream);
  nugget(125,67,.98,'copper',cream,-32);
  nugget(114,120,.84,'ore',cream);
  nugget(144,143,.61,'copper',cream);
  nugget(54,138,.62,'turquoise',ice);
  specks([[87,156],[31,144],[154,102],[143,94]],'turquoise');
  l('M49 57L81 26L99 30M151 56L175 83',ice,3);
},31/27);

draw('iron_rock',()=>{
  p('M7 145L18 83L39 52L87 49L122 13L152 23L171 68L186 85L197 141L170 174L89 180L24 170Z','ore');
  p('M41 55L86 50L123 13L153 23L113 67L46 91L18 84Z','shale',3);
  p('M113 69L155 29L173 74L143 90L130 148L103 119Z','basalt',3);
  p('M16 92L55 103L68 157L22 160Z','basalt',3);
  p('M47 92L102 70L112 103L84 147L49 130Z','ore',3);
  fracture('M31 69L46 80L93 63L125 24','ore',9);
  l('M60 95L93 84M65 107L100 93M64 119L93 107','#ffaf73',4);
  nugget(148,125,1.1,'ore','#ffaf88',-27);
  nugget(165,151,.68,'slate',ice);
  nugget(103,153,.82,'shale',cream);
  specks([[38,134],[131,65],[146,51],[119,110]],'copper');
},31/27);

draw('limestone_rock',()=>{
  p('M5 142L18 103L60 94L66 57L94 32L160 47L168 86L190 113L195 153L159 171L43 176L12 165Z','lime');
  p('M66 57L94 31L160 47L131 66Z',light,3);
  p('M131 66L160 47L175 90L134 108Z','sand',3);
  p('M14 103L51 80L118 92L101 128L48 138Z','lime',3);
  p('M13 104L53 78L119 92L77 111Z',light,2);
  p('M76 117L117 91L175 89L190 114L156 126Z','lime',3);
  l('M74 74L127 82M111 101L128 104M18 132L76 143L146 131L183 122M32 152L64 158L98 151','#977359',3.6);
  l('M23 137L75 148L129 140M143 67L155 60',light,3.4);
  nugget(153,149,1.02,'lime',light);
  specks([[56,126,.7],[86,78,.7],[119,119,.7],[102,154,.95]],'sand');
},31/22);

draw('silver_rock',()=>{
  p('M15 113L48 82L61 53L97 36L120 68L160 54L190 88L181 136L196 156L145 177L55 174L13 161Z','slate');
  p('M50 84L64 53L91 36L106 54L81 95ZM119 68L160 55L190 89L143 90Z','pewter',2.7);
  p('M17 111L54 92L140 89L169 156L71 164Z','basalt',3);
  shard(82,137,1.01,-33,'steel',blue,ice);
  shard(106,124,1.49,3,'pewter','steel',light);
  shard(127,148,.96,39,'mica','steel',ice);
  shard(78,158,.61,17,'pewter','steel',light);
  nugget(34,146,.83,'slate','pewter');
  specks([[162,134],[55,159],[119,156]],ice);
  glint(89,58,1.4);glint(138,123,1);
},30/25);

draw('granite_rock',()=>{
  p('M5 141L24 105L44 99L30 83L48 38L97 23L149 41L167 82L181 95L196 147L152 172L33 176L10 160Z','shale');
  p('M32 82L49 39L99 22L148 42L120 83L59 94Z','#cfaaa4',3.4);
  p('M119 83L149 43L167 87L140 119L103 114Z','slate',3.3);
  p('M12 136L53 101L104 115L97 151L36 159Z','#b48384',3.4);
  p('M108 127L151 118L183 147L150 165L114 156Z','shale',3);
  l('M44 66L54 44L95 32M18 135L52 109M149 113L165 94',cream,4);
  specks([[62,70,1.2],[84,46],[107,67],[116,51,.7],[86,82,.8],[44,133],[65,143,.8],[129,141],[156,151]],'basalt');
  specks([[67,51],[81,68,1.2],[102,41,.86],[125,58],[148,89,.83],[56,124,1.1],[76,132],[144,140],[99,97,1.2]],'mica');
},34/27);

draw('coal_rock',()=>{
  p('M11 117L41 92L34 53L65 24L106 32L126 70L151 53L189 86L183 126L198 146L155 176L51 174L6 158Z','basalt');
  p('M34 53L66 24L106 32L87 67L56 72Z','slate',3);
  p('M57 72L86 67L106 32L127 73L93 128L56 116Z','coal',3);
  p('M100 97L151 54L188 87L158 123L110 131Z','basalt',4);
  p('M18 115L56 87L81 106L58 144L22 150Z','coal',4);
  nugget(90,145,1.23,'coal','#939ab7',-8);
  nugget(148,144,1.4,'coal','#646b8d',28);
  l('M44 53L67 35L86 38M63 82L85 77L94 61M114 96L149 65L163 77M24 119L52 99','#aec4d6',3.5);
  l('M118 108L145 86L156 93M73 101L79 94','#98a1b7',2.8);
},32/24);

draw('laterite_rock',()=>{
  p('M7 142L13 108L31 80L61 72L74 39L112 25L155 45L168 93L185 107L195 152L161 172L45 178L22 170Z','ore');
  p('M71 41L110 23L158 44L129 65L76 60Z','ochre',3);
  p('M32 80L71 67L129 88L110 120L48 114L14 107Z','ochre',3);
  p('M114 121L160 95L183 103L190 149L136 158Z','clay',3);
  l('M29 120L69 135L101 132M78 56L123 62M136 75L150 60M110 159L166 146','#ffc375',4);
  for(const [x,y,r] of [[103,47,6],[129,43,4],[54,99,9],[77,89,6],[99,104,4],[145,122,8],[162,132,4],[65,151,8],[44,141,5]]) {
    e(x,y+2,r+2,r,'#f1ae66');
    e(x,y-1,r+1,r-1,'#713333');
    e(x,y-3,r*.7,r*.37,'#3d2732');
  }
  specks([[115,139],[94,72],[83,160],[122,108]],'sand');
},31/22);

draw('gold_rock',()=>{
  p('M5 134L24 85L51 80L71 31L114 12L145 38L154 69L176 81L194 137L183 160L136 180L50 171L16 158Z','slate');
  p('M54 81L72 32L114 12L145 39L100 80Z','shale',3);
  p('M97 78L147 45L157 67L133 104L113 158L63 138Z','basalt',3);
  p('M9 134L29 90L64 81L79 114L45 158Z','slate',3);
  p('M142 105L175 82L192 138L147 145Z','shale',3);
  fracture('M43 105L82 81L97 45L133 35','gold',13);
  fracture('M77 84L106 104L143 92L168 117','gold',11);
  fracture('M110 100L93 139L116 161','gold',9);
  nugget(110,47,.8,'gold',light);
  nugget(94,97,1.07,'gold',light,12);
  nugget(151,102,.77,'gold',light,-24);
  nugget(58,143,.52,'gold',light);
  specks([[141,147],[133,134],[81,150],[40,123]],'gold');
  glint(75,78,1.2);glint(151,95,.88);
},31/28);

draw('clay_rock',()=>{
  p('M5 145Q3 112 24 106L50 92L59 67Q94 25 143 49L168 76L173 106L188 117L196 141L181 162Q130 187 38 170Z','clay');
  p('M58 69Q85 31 135 46L168 76Q136 89 58 69Z','sand',3);
  p('M16 112L46 89Q89 86 127 102L107 135Q63 141 16 112Z','sand',3);
  p('M109 136L134 107L165 100L192 128Q150 147 109 136Z','clay',3);
  l('M18 125Q55 159 112 144L137 149L182 139M66 79Q122 97 162 83','#7e423c',4);
  l('M63 66L87 51L113 52M30 109Q42 100 74 99M112 131L139 114L158 112','#ffcb8b',5);
  l('M52 91L63 108L54 126M64 109L83 111M135 48L123 64L141 75M151 156L141 142L159 133','#8b4138',3);
  specks([[86,122],[36,144],[99,65,.67],[165,117],[83,155,.7]],'ochre');
},30/19);

function leaf(x,y,a,k,c='leaf') {
  at(x,y,()=>{
    p('M0 0Q-29 -23 -3 -55Q20 -26 0 0Z',c,3);
    l('M0 -2Q-9 -25 -4 -43M-4 -17L3 -29','#dcf588',2);
  },k,a);
}
function post(x,y,k,a) {
  at(x,y,()=>{
    p('M-18 0V-77H17V0Z','bark',4);
    e(0,-77,18,9,'sand',4);
    e(0,-77,11,4,'none',2,'#974029');
    l('M-13 -64L-11 -19M5 -35L5 -9',cream,2.8);
    for(const b of [-58,-49,-40]) fracture('M-18 '+b+'q20 10 36 -1','sand',6);
  },k,a);
}
draw('kelong_dig',()=>{
  p('M6 132L31 107L79 103L140 98L191 125L195 153L166 174L101 183L28 175L9 156Z','sand');
  post(56,135,1.26,-10);
  post(148,136,.88,14);
  p('M20 77L34 58L150 100L139 120Z','bark',4);
  l('M32 68L122 98M74 94L126 112',cream,3);
  leaf(163,153,44,.86);
  leaf(31,152,-11,.82);
  p('M43 141L50 102L79 111L88 85L130 108L108 154Z','pewter',4);
  p('M53 113L72 132L67 147L49 140ZM87 100L106 109L122 109L105 118Z','#3053a1',1);
  l('M48 126Q84 111 111 145M84 150L101 126L86 121L79 137','#3053a1',4);
  p('M98 159L123 135L148 129L143 158Z','mica',4);
  l('M119 145L140 139','#2b55a5',4);
  nugget(76,163,.71,'sand',cream);
  specks([[30,151],[153,160],[170,136],[113,172]],'bark');
  glint(113,110);
},36/25);

draw('bird_snare',()=>{
  p('M12 148Q11 107 68 107L128 112L167 104L197 141Q175 188 68 173L23 166Z','leaf');
  leaf(158,143,21,1.14);leaf(158,136,57,.74);
  leaf(38,148,-28,.91);leaf(41,144,18,1.1);
  fracture('M57 144Q37 59 85 22Q138 5 154 81','bark',13);
  l('M62 83L50 69L57 55M64 56L52 46L70 35M144 55L132 61L151 65',cream,5);
  fracture('M151 74L148 104Q190 113 146 143Q66 163 65 136Q64 100 148 104','sand',6);
  e(95,142,37,9,'#274b44');
  for (const [x,y] of [[92,126],[78,123],[106,131],[86,136]]) e(x,y,6,4,'goldR',1.8);
  // A shed junglefowl feather marks the little snare.
  p('M113 151Q84 97 118 72Q139 57 145 88L128 101L143 99Q137 144 113 151Z','fire',3.4);
  l('M110 159L131 77M120 119L134 112M124 103L114 89',ink,3.5);
  leaf(28,153,-58,.58);leaf(156,154,64,.79);
  specks([[31,161],[67,156],[142,158]],'sand');
},40/34);

draw('stump',()=>{
  p('M41 125Q27 104 50 85L91 69L157 106Q186 108 193 138L171 162L139 166L101 178L30 172L6 156Z','leaf');
  p('M46 64Q63 118 17 151L49 148L62 135L53 169Q79 167 89 146L114 177L139 165L133 138L171 157L188 152Q139 110 157 61Z','bark',5);
  e(101,65,57,33,'bark',5);
  e(101,64,49,25,'sand',3);
  e(101,64,42,21,'none',3,'#a45131');
  e(102,64,31,15,'none',2.7,'#a45131');
  e(102,64,18,9,'none',2.5,'#a45131');
  l('M61 76L86 65L69 65M147 58L122 67L142 74','#6d3739',4);
  l('M64 95L65 118L44 142M89 103L79 144M109 110L115 152M141 94L137 113L155 138','#de8651',5);
  l('M96 108L101 142M74 94L71 127L57 147M130 106L123 125L135 155','#4e2330',3.5);
  leaf(150,101,24,.98);
  leaf(150,111,72,.83);
  leaf(46,153,-28,.63);
  e(37,143,7,17,'lime',2);
  p('M16 134Q33 105 55 135Q39 147 16 134Z','ruby',3);
  e(35,125,4,3,cream);
},34/28);

// Transparent water surface. Blue gradients sit under white wave crests so
// the renderer's colour and foam pass leaves each moving school legible.
function bubble(x,y,r) {
  e(x,y,r,r,'waveR',1.8,blue);
  e(x-r*.3,y-r*.33,r*.31,r*.2,ice);
}
function ripples() {
  l('M5 106Q-2 72 65 66M145 73Q192 75 197 105M192 126Q181 144 152 143M16 134Q43 168 130 151','#1678a4',9);
  l('M4 103Q6 76 53 67M174 83L189 91M193 122Q181 140 150 141M18 132Q44 160 127 149',ice,5);
  l('M11 115Q19 128 39 128M58 135Q141 154 172 119M146 61L161 65','#85eacf',5);
}
function swimmer(x,y,k,a,tropical) {
  at(x,y,()=>{
    const fin=tropical?'ruby':'gold';
    p('M-30 -4L-57 -27L-53 -2L-60 18L-24 5Z',fin,3.8);
    p('M-21 -10L-2 -34L19 -13L1 13L-14 24Z',fin,3.8);
    p(tropical?'M-30 -1Q8 -54 47 -4Q22 40 -30 4Z':'M-38 0Q11 -37 51 -3Q17 26 -38 0Z',tropical?'fire':'steel',4);
    if(tropical) {
      l('M-8 -15Q-18 1 -4 13M14 -23Q0 -1 16 18',blue,12);
      l('M-8 -14Q-18 1 -4 12M14 -22Q0 -1 16 17',ice,6);
    } else {
      l('M-20 2Q1 9 29 5',ice,5);
      l('M-23 -5Q-2 -18 19 -11','#1594ba',4);
      p('M0 3L-13 14L12 5Z','gold',1.8);
    }
    e(31,-5,6,6,ink);
    e(33,-7,2.5,2.5,light);
  },k,a);
}
draw('Malaysia_fish',()=>{
  ripples();
  swimmer(54,103,.65,-21,false);
  swimmer(142,99,.79,-22,false);
  swimmer(97,62,.92,-25,false);
  l('M41 122Q74 130 101 115M121 124Q150 127 164 112','#c2ffec',5);
  bubble(160,48,6);bubble(178,32,4);bubble(39,69,4);
});
draw('Indonesia_fish',()=>{
  ripples();
  swimmer(136,59,.81,15,true);
  swimmer(57,93,.94,12,true);
  swimmer(132,114,.56,11,true);
  l('M13 117Q37 131 82 122M106 133Q134 141 170 124','#ecfff0',5);
  bubble(61,42,6);bubble(53,28,4);bubble(177,96,4);
});

function bed(c='wave') {
  p('M4 130Q4 106 38 95Q70 81 100 87Q153 74 189 109Q209 132 181 153Q134 174 52 163L16 151Z',c,4,blue);
  p('M18 120Q50 82 131 96Q178 103 186 126Q147 153 85 146Q30 149 18 120Z','sand',3,blue);
  l('M26 147Q75 169 142 155M155 151L175 145','#96ece8',3);
  leaf(40,127,-29,.94,'fern');leaf(41,124,6,1.16,'leaf');
  leaf(162,132,33,1.17,'fern');leaf(161,130,68,.67,'leaf');
  specks([[87,149],[127,144],[75,142],[153,133],[50,138]],'lime');
}
function fan(x,y,k,a,colour) {
  at(x,y,()=>{
    p('M-10 0L-41 -33Q-51 -50 -31 -54Q-24 -72 -11 -65Q-2 -77 11 -66Q27 -69 31 -54Q48 -49 40 -32L11 2Z',colour,4);
    for(const i of [-2,-1,0,1,2]) {
      const d='M'+i*3+' -5L'+i*16+' '+(-60+Math.abs(i)*8);
      l(d,'#934247',5);l(d,light,2.4);
    }
    e(1,0,13,5,'gold',2);
  },k,a);
}
draw('shell_shallows',()=>{
  bed('turquoise');
  fan(86,125,1.26,-22,'coral');
  fan(133,129,.87,34,'lime');
  fan(67,143,.65,-54,'copper');
  bubble(123,53,7);bubble(138,39,4);
  glint(111,93,.88);
},37/26);
function oyster(x,y,k,a,pearl) {
  at(x,y,()=>{
    p('M-10 -7Q-62 -14 -44 -42Q-46 -64 -30 -57Q-20 -79 11 -66Q48 -69 48 -32Q44 -11 8 -7Z','slate',4.5);
    p('M-9 -10Q-50 -21 -31 -46Q-14 -63 14 -53Q47 -45 30 -23L9 -7Z','lilac',3);
    l('M-31 -32Q-24 -54 5 -49',ice,4);
    p('M-53 -5Q-11 -32 49 -8Q58 9 31 21L0 19Q-20 26 -43 14Z','shale',4.6);
    e(0,-3,49,14,'pearlR',3.6);
    e(0,-4,35,9,'lilacR',1.7);
    if(pearl) {
      e(0,-18,23,23,'pearlR',3.5);
      e(-7,-27,8,5,light);
    }
    l('M-35 14L-18 17M15 14L29 12',ice,2.4);
  },k,a);
}
draw('oyster_bed',()=>{
  bed();
  oyster(78,105,1,-18,false);
  oyster(135,104,.83,26,false);
  oyster(92,129,.65,12,false);
  bubble(133,31,5);bubble(127,46,7);
},37/26);

draw('pearl_oyster_reef',()=>{
  bed('teal');
  fan(54,115,.8,-29,'lilac');
  oyster(105,115,1.24,5,true);
  e(52,133,10,10,'pearlR',2);
  e(68,139,6,6,'pearlR',2);
  bubble(37,61,6);bubble(160,54,5);
  glint(129,75,1.15);
},37/26);
draw('sea_glass_cove',()=>{
  bed();
  for (const [x,y,k,c,a] of [[70,91,1.03,'steel',-38],[115,83,1.28,'turquoise',29],[136,117,.89,'wave',-29],[74,120,1.15,'turquoise',29],[108,134,.59,'lilac',-8]]) {
    at(x,y,()=>{
      p('M-23 7L-18 -19Q-7 -28 12 -22Q31 -19 25 -6L12 18Q-1 25 -16 19Z',c,3.3,blue);
      l('M-15 4L-11 -13L4 -17',ice,4);
    },k,a);
  }
  glint(118,87,1.2);
  bubble(44,44,6);bubble(58,29,4);
},37/26);

function coral(x,y,a,k,hot) {
  at(x,y,()=>{
    const d=hot?'M0 0L-6 -24L4 -42L-9 -61L1 -80M-5 -27L-35 -45L-42 -67M-8 -60L-25 -74L-22 -90M4 -43L24 -61L36 -85M24 -61L42 -63M-34 -46L-30 -62'
      :'M0 0L-4 -40L6 -77M-3 -28Q-41 -34 -34 -55M-28 -36L-22 -69M-5 -42Q26 -32 32 -51L35 -68M1 -56L-11 -70';
    const w=hot?10:13;
    l(d,blue,w+6);l(d,hot?'fire':'coral',w);
    at(-2,-2,()=>l(d,hot?'#ffdb58':'#ffbebf',2.5));
  },k,a);
}
draw('coral_garden',()=>{
  bed();
  coral(67,119,-21,.85,false);
  coral(122,113,10,1.1,false);
  coral(112,143,39,.7,false);
  fan(66,139,.5,-45,'lime');
  bubble(49,32,6);bubble(158,43,5);
},37/26);
draw('dragon_coral_reef',()=>{
  bed('teal');
  coral(124,118,32,.84,true);
  coral(96,125,-10,1.06,true);
  coral(55,130,-25,.56,true);
  for(const [x,y,r] of [[119,128,15],[140,119,10],[146,133,9]]) {
    e(x,y,r,r,'rubyR',2.5);
    e(x-3,y-4,r*.45,r*.31,cream);
  }
  bubble(41,63,6);
  glint(132,54);
},37/26);
