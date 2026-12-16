// A-Worthy Adventure • original catch stickers. Regenerate with
// node tools/art/fishing-catches.mjs (Inkscape and ImageMagick).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ink = '#212c47';
const honey = '#fff5aa';
const repeat = (n, draw) => Array.from({ length:n }, (_, i) => draw(i)).join('');
const gradient = (id, colours) => {
  const stops = colours.split(' ');
  return `<linearGradient id="${id}" x2=".12" y2="1">${stops.map((c,i) =>
    `<stop offset="${i/(stops.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
};
const paint = c => c.startsWith('#') || c === 'none' ? c : `url(#${c})`;
const path = (d, c, w=0, edge=ink, a=1) =>
  `<path d="${d}" fill="${paint(c)}" stroke="${w ? edge : 'none'}" stroke-width="${w}" opacity="${a}"/>`;
const dot = (x,y,r,c,h=r,w=0,edge=ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${paint(c)}" stroke-width="${w}" stroke="${w ? edge : 'none'}"/>`;
const line = (d,c=ink,w=3,a=1) => path(d,'none',w,c,a);
const group = (x,y,angle,s,parts) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${parts}</g>`;
const glint = (x,y,s,c='#fff') => group(x,y,0,s,path('M0 -13 Q2 -2 10 0 Q2 2 0 13 Q-2 2 -10 0 Q-2 -2 0 -13',c));
const dots = (c,pts) => pts.map(([x,y,r])=>dot(x,y,r,c)).join('');
const bands = (c,pts) => pts.map(d=>path(d,c)).join('');

function save(id,defs,parts) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 400 400" stroke-linecap="round" stroke-linejoin="round">
    <defs>${defs}</defs>${parts}</svg>`;
  const png = execFileSync('inkscape', ['--pipe','--export-type=png','--export-filename=-','--export-width=1200'], { input:svg });
  const file = fileURLToPath(new URL(`../../assets/icons/item-${id}.webp`, import.meta.url));
  execFileSync('magick', ['png:-','-trim','+repage','-resize','152x152','-gravity','center','-background','none','-extent','160x160','-define','webp:lossless=true',file], { input:png });
}

// Tail contours and fin rays. The root sits behind the flank at (55,120).
const tails = {
  fork: ['M66 116Q33 77 4 73Q0 90 20 120Q0 148 4 167Q39 157 66 124Z','M49 115L16 86M32 114L16 98M50 124L16 151M34 127L17 141'],
  fan: ['M66 115Q32 68 11 80Q-8 90 0 122Q-9 145 13 158Q34 172 66 123Z','M51 116L15 89M42 117L7 105M36 120L11 121M43 125L7 138M50 127L17 150'],
  crescent: ['M64 116Q39 79 1 61Q27 111 25 120Q26 134 1 181Q34 165 64 124Z','M49 114L20 82M43 115L31 103M50 125L20 159M42 125L31 137'],
  paddle: ['M66 112Q31 79 9 88L1 102L4 121L0 140L12 153Q39 151 66 128Z','M48 116L13 96M46 120L11 115M42 125L9 131M48 127L15 143'],
  veil: ['M68 111Q26 42 -20 63Q5 76 0 92Q-4 114 24 119Q-4 121 -13 153Q-16 166 -30 171Q20 198 68 128Z','M52 110Q30 74 0 70M42 112Q20 108 10 88M51 128Q20 171 -11 168M35 129Q13 132 0 155'],
};
const vermilion = 'fff397 ff9e3a f04e2c b52641';
const citrine = 'ffffa7 ffd842 f59811 cc511d';
const cobalt = '9af5ff 498fda 363080 211939';
const silver = '354876 6ca7c3 b7e7ec fffff0 94b1d4';
const fish = {
  harlequin_rasbora: {
    colour:'9d315a f56451 ffb053 ffe491 f26651', fin:vermilion, tail:'fork', angle:-21,
    back:'M85 90Q108 41 127 41L127 88ZM65 132L90 179L112 141Z',
    body:'M50 113C85 111 86 65 134 69Q195 74 222 121C197 148 140 197 94 154Q75 132 50 127Z',
    pattern:path('M46 119 Q100 106 137 92 Q128 118 122 168 Q91 131 46 125Z',ink) +
      line('M68 110Q108 97 135 88',honey,5)+dots('#ffeeda',[[151,90,4],[158,101,3]]),
  },
  lemon_barb: {
    colour:'578872 b5cf52 ffff78 fffac2 fdb233', fin:citrine, tail:'crescent', angle:-15,
    back:'M86 96Q93 53 122 34L140 86ZM81 139L96 178L127 150ZM127 152L151 182L165 146Z',
    body:'M49 111Q77 110 97 83C151 38 206 85 222 121Q160 197 91 149Q66 129 49 129Z',
    pattern:bands('#294362',['M50 96L72 91Q57 127 77 146L55 143Z','M115 95Q136 104 130 157Q119 135 115 95'])+
      line('M67 119Q127 104 170 110','#fffb9d',7),
  },
  sultan_fish: {
    colour:'364952 8da7a1 f7c455 fff0a6 da844e', fin:vermilion, tail:'fork', angle:-22,
    back:'M77 97L95 76L135 42L137 93ZM63 127Q83 166 108 164L106 137Z',
    body:'M50 109C114 92 133 37 189 82L223 115L219 136Q145 172 87 140L50 130Z',
    pattern:line('M53 119Q113 91 158 102','#ffe69d',6)+
      repeat(4,i=>path(`M${76+i*20} 88q3 19 8 38q10 -9 6 -42Z`,'#303446',0,ink,.58)),
    extra:line('M208 138Q215 154 232 146M216 135Q229 146 238 132',ink,4),
  },
  jungle_perch: {
    colour:'1e4c52 389874 93cf6a f6efaa 7da579', fin:'ffe877 a8d25a 399375 185055', tail:'paddle', angle:-15,
    back:'M76 102Q62 52 94 61L114 71L118 41L132 58L139 36L149 59L160 47L166 91ZM81 133L82 177L124 143Z',
    body:'M53 110Q108 55 160 70Q186 70 219 116L214 137Q164 183 88 140L52 131Z',
    pattern:dots('#185045',[[75,110,6],[92,96,6],[109,107,7],[125,87,6],[141,98,7],[157,84,6],[90,126,4],[129,132,4]])+
      dot(61,119,12,'#192540',12,4,'#fff281')+line('M80 114Q122 134 153 117','#ecff83',5),
  },
  oscar: {
    colour:'29304a 4c4d6b 393151 221b35 483656', fin:'ffac4a f75434 632f4d 23213c', tail:'fan', angle:-12,
    back:'M55 107Q47 48 98 52Q145 34 176 77L166 96ZM61 130Q34 195 107 183L141 139Z',
    body:'M49 101C116 34 173 37 217 107L220 135Q155 222 49 139Z',
    pattern:bands('#ff6a29',['M81 65L104 62L95 98L113 110L85 131L109 172L87 164L68 124L94 110L79 98Z',
      'M125 51L146 48L137 81L157 105L142 127L158 157L138 182L111 178L133 155L117 128L143 106L119 92Z'])+
      dot(62,118,11,ink,11,5,'#ff9a37')+dots(honey,[[80,104,3],[98,143,4],[141,98,4]]),
  },
  malayan_mahseer: {
    colour:'383954 957159 e8ab55 ffe395 faf7bf b88450', fin:'ffdd73 fb8e38 bb3a22 632447', tail:'crescent', angle:-19,
    back:'M87 107L116 38Q132 39 143 91ZM68 122L88 176L102 133ZM113 142L136 183L151 146Z',
    body:'M50 108C106 91 146 36 192 82Q214 99 224 131L211 139Q153 176 88 144L50 132Z',
    pattern:repeat(3,j=>repeat(5,i=>line(`M${63+i*22+j*6} ${79+j*21}q18 7 2 21`,'#66394a',4,.77)))+
      line('M57 121Q120 112 158 116','#ffffb1',4),
    extra:line('M213 138Q219 165 239 158M204 142Q207 166 193 164',ink,4),
  },
  banded_archerfish: {
    colour:'556783 96baa1 d2ddaa fff4ba eca052', fin:citrine, tail:'fork', angle:-18,
    back:'M63 94L85 50L123 79L145 90ZM73 137Q67 204 122 155Z',
    body:'M49 107Q122 44 199 88L223 89L218 108Q180 183 109 159Q71 133 49 132Z',
    eye:[188,106], mouth:'M192 125Q215 122 224 96',
    pattern:bands('#252c43',['M52 92L79 86L77 125L59 133Z','M83 66L109 61L108 129L90 114Z','M116 53L143 56L151 136L128 109Z','M153 53L175 66L185 117L165 100Z']),
  },
  spotted_scat: {
    colour:'234e56 5b9f80 c7d971 fff2b0 d6ac76', fin:'ffe981 f6a83d c26829 69474d', tail:'paddle', angle:-8,
    back:'M55 107Q23 50 94 57L104 26L116 45L126 19L138 46L151 30L170 76ZM62 129Q24 185 96 182L124 144Z',
    body:'M46 106Q73 36 136 48Q179 45 216 115Q178 199 110 184Q68 170 46 136Z',
    pattern:repeat(5,j=>repeat(4,i=>dot(67+i*27+j%2*13,63+j*24,8-j*.6,'#293747'))),
  },
  indo_pacific_tarpon: {
    colour:silver, fin:'fbffe1 9fd6b2 468988 2c4073', tail:'crescent', angle:-26,
    back:'M98 99Q70 64 28 57Q96 62 122 88ZM52 129Q70 172 99 137Z',
    body:'M48 112Q125 66 191 92Q202 101 224 86Q224 151 162 151Q110 145 48 128Z',
    eye:[185,109], mouth:'M190 126Q211 125 222 98',
    pattern:repeat(4,i=>line(`M${78+i*22} 74q18 12 3 24q18 12 3 24q18 12 3 24`,'#3d6b89',3,.55))+
      line('M54 120Q125 116 160 120','#fffed6',5),
  },
  spotted_sicklefish: {
    colour:'445888 8ebed5 ddf5f3 fffef5 b68fc8', fin:'fffccb 8fcbe9 415891 211e42', tail:'fork', angle:-9,
    back:'M74 102Q66 74 116 63Q109 14 50 4Q152 4 151 85ZM81 143Q120 204 40 228Q120 240 145 161Z',
    body:'M50 109Q126 12 190 79L219 123Q185 198 111 176L50 129Z',
    pattern:dots('#293651',[[72,114,6],[88,97,8],[103,117,8],[110,79,8],[128,98,8],[135,68,7],[151,84,7],[123,133,5],[85,136,5],[165,72,5]])+
      line('M72 126Q120 154 162 126','#fff5ae',5),
  },
  yellowtail_scad: {
    colour:'255582 379eb4 95e8cf fffff3 a8c5da', fin:citrine, tail:'crescent', angle:-23,
    back:'M73 111L100 66L119 90L146 50L159 99ZM61 128L94 160L109 129Z',
    body:'M46 113C95 103 123 54 184 88L225 120Q171 167 124 150Q85 130 46 127Z',
    pattern:line('M43 121Q113 100 175 108','#ffbf0d',16)+line('M43 115Q113 96 175 103','#fffe87',5)+dot(164,98,6,ink),
  },
  pink_ear_emperor: {
    colour:'8c3671 e16d85 ffaf82 fff1b0 d99265', fin:'ffd29b ff8290 e4386c 912352', tail:'fork', angle:-19,
    back:'M81 90Q95 52 129 58L149 37L154 57L170 39L184 88ZM73 129L107 178L131 149Z',
    body:'M50 108Q107 44 176 68Q208 85 223 130Q170 198 50 131Z',
    pattern:repeat(3,i=>line(`M63 ${106+i*17}q55 -26 104 -14`,'#fffa85',5))+
      dot(157,110,12,'#d9215c',15,4,'#ffbec2'),
  },
  bluebarred_parrotfish: {
    colour:'1f357c 236cb4 28d8c9 93fba3 f7bcd0', fin:'3ffbfd 307adc 673fa3 da4787', tail:'paddle', angle:-15,
    back:'M70 97Q85 32 176 59L164 104ZM74 136Q87 202 162 143Z',
    body:'M50 105Q101 37 180 63Q224 74 219 120L230 133L211 143Q147 202 50 134Z',
    pattern:repeat(4,i=>path(`M${67+i*23} 55q24 33 6 99l16 -2q12 -43 -2 -96Z`,'#3d57b2',0,ink,.84))+
      repeat(4,i=>dot(82+i*23,95-i*3,5,'#ff8bb8',11))+
      line('M161 82Q163 130 205 126M182 71Q225 89 207 112','#65f6df',7),
    extra:path('M207 130Q221 112 230 136L216 143Z',honey,4),
  },
  batfish: {
    colour:'344573 6093b6 f9f1ba fdfbce 87b4d5', fin:'ffed82 eb993a 3e526d 1f3449', tail:'fan', angle:-6,
    back:'M70 106Q47 40 110 7Q143 -9 154 77ZM65 137Q60 216 113 230Q147 230 161 144Z',
    body:'M49 108Q99 2 168 54L217 120Q198 205 123 200Q83 192 49 134Z',
    pattern:bands('#293147',['M44 84L82 52Q66 124 96 181L56 150Z','M101 31L140 30Q115 123 155 207L118 208Q85 140 101 31Z','M160 41L180 48L207 175L181 196Z'])+
      path('M151 149Q173 169 152 189Q127 175 151 149','#f9aa17'),
  },
  blacktip_fusilier: {
    colour:'1d4283 3474d9 5ee2ea ffe897 ec8689', fin:'fef881 f79534 e75856 8c2e5c', tail:'fork', angle:-24,
    back:'M73 100Q108 65 157 62L168 100ZM60 129L99 165L113 132Z',
    body:'M51 112Q153 51 222 124Q149 171 51 127Z',
    pattern:line('M50 115Q124 79 191 95','#ffc730',14)+line('M55 110Q124 77 190 90',honey,4),
    extra:bands(ink,['M4 73Q23 76 30 85L9 99Q0 86 4 73','M4 167Q0 151 8 141L29 154Q20 164 4 167']),
  },
  great_barracuda: {
    colour:'254866 4894a5 a4dbca fffff2 a0bbda', fin:'d2efdf 7aa6b6 2c4e78 17223f', tail:'fork', angle:-31,
    back:'M70 100L69 75L95 94ZM131 97L132 64L152 99ZM67 134L72 160L104 137Z',
    body:'M47 113Q117 75 191 95L233 111L250 103Q248 135 202 141Q128 151 47 128Z',
    mouth:'M203 119Q235 132 248 108',eye:[191,107],
    pattern:repeat(7,i=>path(`M${64+i*15} 81l6 30l10 -33Z`,ink))+
      dots('#1c3b54',[[74,126,4],[97,131,6],[127,127,4],[150,130,5]]),
    extra:path('M218 123L222 113L226 123L231 115L235 121','#fff',2),
  },
  wahoo: {
    colour:'182956 1e58a0 2eb4da e6ffff 97c4db', fin:cobalt, tail:'crescent', angle:-29,
    back:'M57 115L77 85L98 100L156 60L162 99ZM61 128L80 158L102 132Z',
    body:'M47 114C104 96 126 61 201 101L242 120Q154 174 47 126Z',
    mouth:'M199 127L239 120',
    pattern:repeat(8,i=>path(`M${60+i*15} 78l7 ${42+i%2*12}l7 -56Z`,'#253871'))+
      line('M55 120Q112 110 159 116','#baffff',4),
  },
  opah: {
    colour:'262f6f 475097 898dcc ebb4ba f27964', fin:'ffd850 ff6b33 e52040 7f1a46', tail:'crescent', angle:-7,
    back:'M59 96Q76 17 33 12Q115 2 136 58ZM63 140Q115 207 73 222Q145 213 156 160Z',
    body:'M50 108C92 -7 190 14 216 115Q218 165 149 201Q74 189 50 130Z',
    pattern:repeat(5,j=>repeat(5,i=>dot(63+i*23+j%2*10,58+j*27,4+i%2,'#fffbdc'))),
    eye:[186,101], wing:1.22,
  },
  lantern_koi: {
    colour:'ffb946 fff2bc ffffd9 ffd4a1 e87647', fin:'ffffbe ffb53b f46224 dc2d4d', tail:'veil', angle:-19,
    back:'M68 99Q80 50 42 46Q127 15 145 82ZM89 134Q96 179 45 190Q132 201 148 154Z',
    body:'M51 108Q107 84 133 72Q194 50 224 120Q172 189 103 151L51 132Z',
    pattern:bands('#fa5222',['M84 70Q112 95 99 115Q92 133 70 123L55 82Z','M137 75Q114 98 143 106Q171 112 183 67L160 53Z','M130 179Q107 147 106 131Q142 109 156 159Z','M196 127Q184 147 218 144L220 112Z'])+
      glint(92,100,1.1,honey)+glint(146,86,.8),
    extra:line('M212 136Q229 171 239 142M207 143Q213 168 197 173','#a2492b',4)+
      glint(177,46,1.25,'#ffb91c')+glint(27,143,1.15),
  },
  abyssal_stargazer: {
    colour:'180e40 382672 5642a8 126e8c 4ecbd9', fin:'9bfff3 31e4f2 5944df 29224c', tail:'fan', angle:-12,
    back:'M60 111Q39 38 101 57L113 20L126 52L152 15L160 73ZM69 139Q60 208 128 165Z',
    body:'M50 107Q116 36 187 65L205 77L229 68L220 136Q178 210 51 132Z',
    eye:[175,84], mouth:'M184 121Q216 118 228 76',
    pattern:line('M59 121L99 91L123 104L140 70','#b5edff',3)+
      glint(99,91,1.1,honey)+glint(123,104,.71)+glint(140,70,.76)+
      dots('#8df9ff',[[77,121,5],[116,75,4],[102,132,6],[150,149,5],[166,124,6],[173,154,4]]),
    extra:line('M147 60Q170 -11 211 26','#302641',8)+line('M147 60Q170 -11 211 26','#74ffff',3)+dot(213,30,15,'fin',15,4)+dot(209,26,6,'#fff'),
  },
};


// Layer the species markings between the scales and the shine to keep the
// dorsal patterns crisp when the sticker is reduced to an inventory slot.
function drawFish(species, preparation) {
  const { tail, body, back, pattern, eye:[x,y]=[187,109], mouth='M193 133Q204 137 216 125', extra='' } = species;
  const [caudal, rays] = tails[tail];
  const scales = repeat(3,j=>repeat(5,i=>line(`M${61+i*18+j%2*9} ${90+18*j}q14 7 4 15`,'#fff',2.4,.36)));
  const trims = line('M53 101Q112 37 182 58L220 77','#11224a',39,.13)+
    line('M68 105Q113 71 163 71','#fff',8,.26)+
    path('M51 132Q125 137 150 134Q182 128 224 136L187 215H61Z','#fff7fb',0,ink,.23)+
    line(`M${x-27} ${y-4}q-9 23 13 39`,ink,4,.7)+
    line(`M${x-22} ${y+10}q0 10 12 20`,'#fff8cc',4,.78);
  const eyes = preparation ? line(`M${x-10} ${y-3}q9 11 18 0`,ink,5) :
    dot(x,y,15,'iris',15,4)+dot(x+2,y,10,ink,11)+dot(x+5,y-5,4.6,'#fff')+dot(x-2,y+5,1.8,honey)+
    dot(x-7,y+20,6,'#ff967a',3.4);
  const wing = group(x-40,y+15,-5,species.wing||1,
    path('M2 0Q-20 -9 -48 15Q-41 32 -18 27Q3 24 2 0Z','fin',4.5)+
    line('M-9 6L-36 16M-12 13L-29 23','#442440',2.5,.56)+line('M-6 1Q-19 0 -31 8','#fffee1',3,.78));
  const roast = repeat(3,i=>group(84+i*25,118,i*4-14,1,
    line('M-6 15Q5 0 -2 -25','#78312a',10)+line('M-5 13Q12 -4 1 -23',honey,5)))+
    (preparation==='fried' ? dots('#ffef88',[[104,85,4],[121,146,4],[79,137,5],[151,88,4],[153,116,5]]) : '');
  return path(back,'fin',5)+path(caudal,'fin',5)+line(rays,'#351e45',3,.52)+
    line('M45 108L30 97M43 131L26 144','#fffec7',3,.62)+path(body,'coat')+
    `<g clip-path="url(#flank)">${scales}${preparation ? roast : pattern}${trims}</g>`+
    path(body,'none',5.8)+line(mouth,ink,4)+(preparation ? '' : wing)+eyes+
    (preparation ? '' : extra);
}

const plate = (pan) => {
  const rim = pan ? '#202641' : '#f7ffdf';
  const handle = group(201,121,-38,1,path('M-28 -13H74Q99 -13 99 4Q99 20 75 20H-28Z','wood',6)+
    path('M-17 -14H12L5 20H-17Z','metal',4)+line('M22 -6H76','#ffdf88',4)+dot(80,4,7,ink));
  return (pan ? handle : '')+
    path('M-13 143C-13 261 253 261 253 143Z','rim',7)+
    dot(120,141,134,'rim',78,6)+dot(120,139,125,rim,69)+
    dot(120,142,112,'well',61,4)+
    line('M14 190Q103 250 208 203','#fff',4,.55)+
    (pan ? line('M51 88Q126 48 214 98','#fff',5,.62) : repeat(9,i=>group(35+21*i,202-1.52*(i-4)**2,(4-i)*-9,1,dot(0,0,6,'rim',4))));
};

const leaf = (x,y,a) => group(x,y,a,1,
  path('M0 0Q-48 2 -50 -44Q-8 -43 0 0Z','leaf',4)+
  line('M-4 -3L-38 -33M-17 -14L-34 -17','#f8ff9c',3));
function citrus(x,y,green) {
  const flesh = green ? '#a9df46' : '#ffb62c';
  return group(x,y,-20,1,dot(0,0,29,green?'#5caa23':'#ff8e12',26,4)+
    dot(0,-4,25,'#fff9bd',22)+repeat(6,i=>group(0,-4,i*60,1,path('M0 -2L-8 -16Q0 -22 8 -16Z',flesh))));
}
const chili = (x,y,a) => group(x,y,a,1,
  path('M0 0Q33 10 65 -12Q42 30 2 23Q-12 12 0 0Z','chili',4)+
  path('M-4 5Q-6 -2 -19 -6Q-10 -16 8 1L17 9L5 8L1 19Z','leaf',3)+line('M13 9L26 9','#ffda81',4));
const onion = (x,y) => dot(x,y,20,'#fff0ec',16,5,'#831d5b')+dot(x,y,12,'#ffc0bb',9,4,'#d14586');
const flower = (x,y) => group(x,y,8,1,repeat(5,i=>group(0,0,i*72,1,dot(0,-14,10,'chili',15,3)))+dot(0,0,10,'#ffe72f',10,3));

// Plating follows the preparation in freshCatches. Whole fish retain the
// distinctive fins of the catch. Each has its own glaze, dish and garnish.
const plates = {
  harlequin_rasbora: ['grilled','cf4342','ff8e31',citrus(55,158,false)+leaf(161,190,66)],
  lemon_barb: ['fried','6685ae','efad22',citrus(178,157,false)+citrus(145,173,false)],
  sultan_fish: ['grilled','2365b0','dc6324',chili(52,158,21)+leaf(54,164,0)],
  jungle_perch: ['fried','386765','ef8f22',leaf(163,186,86)+leaf(159,191,33)+chili(127,175,0)],
  oscar: ['grilled','93532a','bc4630',onion(52,154)+onion(78,170)+leaf(162,189,72)],
  malayan_mahseer: ['fried','574e95','edac32',chili(117,180,-20)+chili(74,163,12)],
  banded_archerfish: ['grilled','189b86','ffa642',citrus(176,157,true)+chili(100,169,10)],
  spotted_scat: ['fried','465782','f19b25',leaf(80,173,0)+citrus(78,169,false)],
  indo_pacific_tarpon: ['grilled','39b5cf','f57b26',chili(159,143,2)+leaf(172,152,44)+onion(74,172)],
  spotted_sicklefish: ['fried','417379','f47e28',leaf(176,173,0)+flower(167,159)+onion(63,150)],
  yellowtail_scad: ['grilled','226cb3','da6f23',citrus(67,169,true)+citrus(42,145,true)],
  pink_ear_emperor: ['fried','953b3e','e86830',onion(148,170)+onion(185,158)+chili(50,148,30)],
  bluebarred_parrotfish: ['grilled','3459ae','ed6d42',leaf(89,180,-25)+flower(82,162)+chili(149,170,-8)],
  batfish: ['fried','575684','cf7926',citrus(169,155,true)+leaf(60,162,0)+leaf(54,173,-35)],
  blacktip_fusilier: ['grilled','c45435','feae39',leaf(191,167,54)+citrus(174,166,false)+onion(68,156)],
  great_barracuda: ['fried','2d4a66','ed8928',chili(134,174,-12)+citrus(92,162,true)],
  wahoo: ['grilled','376b83','b43b26',leaf(79,169,0)+leaf(77,172,-22)+chili(76,152,16)],
  opah: ['fried','8c514d','f6653b',onion(66,150)+onion(90,171)+citrus(152,172,false)],
  lantern_koi: ['grilled','d79a1f','ff7d20',flower(56,147)+flower(100,167)+glint(201,139,1.5,honey)],
  abyssal_stargazer: ['fried','464995','ad4157',leaf(162,181,70)+flower(146,166)+glint(64,91,1.2,honey)],
};

for (const [id, species] of Object.entries(fish)) {
  const common = `<clipPath id="flank"><path d="${species.body}"/></clipPath>`+
    gradient('iris','ffffcd ffb343 ff7628');
  save('raw_'+id,common+gradient('coat',species.colour)+gradient('fin',species.fin),
    group(0,0,species.angle,1,drawFish(species)));

  const [prep,rim,sauce,garnish] = plates[id];
  const fried = prep==='fried';
  const kitchen = gradient('rim',`fff7d9 ${rim} 243455`)+gradient('well',fried?'29334a 665044 d98c37':'c5daeb fffff1 f0c473')+
    gradient('leaf','f7ff6c 86cf32 197243')+gradient('chili','ffac20 ff382f ab1349')+
    gradient('wood','ffbd57 b74d27 6b272a')+gradient('metal','ffebcf a6acbf 474357')+
    gradient('coat',`7c2521 ${sauce} ffce66 ${sauce} 83281d`)+gradient('fin','ffda4d f77423 9d2823 5d2436');
  const small = ['batfish','spotted_sicklefish','lantern_koi','opah','great_barracuda'].includes(id);
  const steam = repeat(3,i=>group(75+39*i,52-(i%2)*21,0,1,
    line('M0 0C-20 -19 15 -20 0 -45',ink,12)+line('M0 0C-20 -19 15 -20 0 -45','#fffcec',6)));
  save('cooked_'+id,common+kitchen,
    plate(fried)+leaf(130,146,-10)+leaf(133,125,84)+
    group(120,122,-9,small ? .81 : .92,group(-114,-120,0,1,drawFish(species,prep)))+
    garnish+steam);
}
