// Original inhabitants of the six hidden gathering trails.
// Run node tools/art/trail-guests.mjs with Inkscape and ImageMagick 7.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = new URL('../../assets/trails/', import.meta.url);
mkdirSync(out, { recursive: true });

const ink = '#231936', white = '#fffdeb', honey = '#fff0a2', burnt = '#7c321e', blush = '#fb786b';
const colours = {
  gold:'fffcb2 ffde45 ff9e0b d85214 812338',
  brass:'fffebf ffd572 dd8734 953831 3b1a2f',
  cream:'ffffff fff8d2 ffd891 c98254 693247',
  chestnut:'ffc97a ec8133 c64724 732436 361931',
  brown:'f8b25d a75435 823326 46172e 2b162c',
  bark:'db956c 88423c 653142 3e2442 211735',
  peach:'fff6d0 ffb08a f97975 b83765 582540',
  coral:'ffdb73 ff7841 f33d38 b11842 5c153e',
  cherry:'ffd681 fe7491 dc2063 991649 5e1434',
  teal:'bbffe5 43eed4 0cb2bd 0c5895 211c54',
  jade:'fbffa8 9cef72 2eb784 08736f 173256',
  water:'ffffff b4fff7 5ccef8 7079ce 552975',
  violet:'fff2fc ff96dc a452de 4924af 25174f',
  indigo:'b3e6ff 5566dc 342988 201950 140c32',
  dusk:'89f4fa 4c96da 2b4f8b 182653 191232',
  silver:'ffffff e5f6ff a1bddc 56619e 3a275c',
  grey:'fffdec dac7dc a284aa 684877 301a41',
  prism:'fffaa6 56f6e1 778af9 d350f8 ff936f',
  shadow:'32234e 1a173b 171429 110921 060419'
};
let defs = '';
for (const [id, spec] of Object.entries(colours)) {
  const stops = spec.split(' ').map((c,i) => `<stop offset="${[0,32,60,85,100][i]}%" stop-color="#${c}"/>`).join('');
  defs += `<radialGradient id="${id}" cx=".37" cy=".18" r=".89">${stops}</radialGradient>
  <linearGradient id="${id}Band" x2=".18" y2="1">${stops}</linearGradient>`;
}
const paint = c=>c.startsWith('#') || c==='none' ? c : `url(#${c})`;
const p = (d,c,w=4,edge=ink)=>`<path d="${d}" fill="${paint(c)}" stroke="${paint(edge)}" stroke-width="${w}"/>`;
const l = (d,c=white,w=2.5)=>p(d,'none',w,c);
const e = (x,y,rx,ry,c,w=3.5,edge=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint(c)}" stroke-width="${w}" stroke="${paint(edge)}"/>`;
const d = (x,y,r,c=white,w=0)=>e(x,y,r,r,c,w);
const g = (s,x,y,r=0,k=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const both = (s,x=120)=>s+`<g transform="translate(${2*x}) scale(-1 1)">${s}</g>`;
const rep = (n,f)=> Array.from({length:n},(_,i)=>f(i)).join('');
const dim = (s,a)=>`<g opacity="${a}">${s}</g>`;
const star = (x,y,k=1,c=white)=>g(p('M0 -12 Q1 -2 8 0 Q1 1 0 12 Q-1 2 -8 0 Q-1 -2 0 -12',c,.6,c),x,y,10,k);
const cord = (s,c='goldBand',w=8)=>l(s,ink,w+5)+l(s,c,w)+l(s,honey,w*.19);
const gem = (x,y,r,c='gold')=>d(x,y,r,c,2.6)+d(x-r*.3,y-r*.35,r*.23);
function eye(x,y,k=1,c='gold',lid=false){
  return g(e(0,0,13,16,'shadow',2.5)+e(0,1,11,13,c+'Band',0)+e(0,-3,10.5,12,'shadow',0)
    +d(-4,-7,4.9,'#fff')+d(5,4,2.1)+l('M-4 12Q0 15 5 11',honey,1.4)
    +(lid ? l('M-11 -7Q-16 -9 -17 -14 M-9 -11Q-15 -15 -13 -18',ink,3.3) : ''),x,y,0,k);
}
const cheek = (x,y,k=1)=>g(dim(e(0,0,11,5,blush,0),.68)+l('M-5 1l2 -3 M1 2l2 -3',honey,1.8),x,y,0,k);
const smile = (x,y,k=1)=>g(p('M-10 0Q0 3 10 0Q8 15 0 15Q-8 15 -10 0','#58172d',3)+p('M-6 9Q0 4 6 8Q1 18 -6 9','peach',0),x,y,0,k);
const nose = (x,y,k=1)=>g(p('M-8 -1C-9 -7 9 -7 8 -1Q0 11 -8 -1','shadow',2)+l('M-4 -2l3 -1',white,1.7)+l('M0 5q-4 9 -12 3M0 5q5 9 12 3',ink,3),x,y,0,k);
const paw = (x,y,r=0,c='cream',k=1)=>g(e(0,0,15,12,c,3)+l('M-7 8l1 -5M0 10l1 -6',burnt,1.9),x,y,r,k);
const tuft = (x,y,r=0,c='cream',k=1)=>g(p('M-15 6Q-22 3 -24 -9Q-13 -6 -6 -8Q-11 -14 -10 -21Q-4 -15 8 -15Q19 -13 24 5',c,3.2)+l('M-17 -3Q-11 2 -4 0M0 -13Q10 -12 13 -7',white,2),x,y,r,k);
function save(id,body){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1250" height="1250" viewBox="-30 -30 300 300">
    <defs>${defs}</defs><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const png=execFileSync('inkscape',['--pipe','--export-type=png','--export-filename=-'],{input:svg});
  execFileSync('magick',['png:-','-trim','+repage','-resize','234x234','-gravity','center','-background','none','-extent','240x240',
    '-define','webp:lossless=true',fileURLToPath(new URL(`guest-${id}.webp`,out))],{input:png});
}

// A flash of turquoise on the throat of an olive-backed sunbird.
function sunbird(){
  const quill = (c,h) => p(`M0 0Q-20 -40 -5 -${h}Q0 -${h+13} 8 -${h}Q22 -${h*.58} 6 -5Z`,c,2.9)
    +l(`M1 -8Q-4 -${h*.5} 1 -${h-2}`,honey,1.8);
  return rep(3,i=>g(quill('gold',68-i*6),91,120,3-i*18))
    +rep(3,i=>g(quill(i===1?'gold':'teal',90-8*i),139,155,118+i*15))
    +both(l('M110 164l-4 15q-16 -2 -18 11m18 -11q-7 4 -6 12',ink,5))
    +p('M42 102C42 56 98 40 123 84Q137 101 176 149L195 169Q184 176 162 173L172 181Q66 204 48 135Z','gold')
    +p('M65 132Q95 180 153 174Q76 195 65 132','cream',0)
    +p('M41 111Q77 96 111 116Q108 133 92 136L102 137Q97 144 79 144L87 148Q76 155 64 152Q49 145 41 111','teal',2.6)
    +l('M53 123l10 10 -2 -7 17 11 -4 -8 14 3','#8cfff8',2.4)
    +tuft(85,68,-10,'gold',.8)
    +p('M48 108Q71 88 105 97Q86 118 48 108','#3d1a44',0)
    +l('M54 88Q66 68 83 72',white,5)+eye(75,98,.92,'gold',true)
    +cheek(92,113,.74)
    +p('M55 104Q22 99 7 133Q23 111 57 115Z','bark',3)+l('M46 108Q25 106 16 121',honey,1.4)
    +p('M18 116C-2 154 51 159 23 199L38 194L42 210Q66 174 36 150Q20 137 26 119Z','coralBand',3)
    +l('M19 120C10 151 51 155 35 189',honey,2)+gem(21,119,5)
    +rep(6,i=>g(quill(i%2?'gold':'brass',126-i*11),126+i*4,140+i*2,31+i*11))
    +rep(5,i=>g(quill('teal',66-i*5),122+i*6,139+i*2,38+12*i))
    +p('M111 138Q115 111 147 92Q145 104 140 110L160 103L150 119L168 114Q146 148 111 138','gold',3)
    +l('M117 131L139 102M125 132L149 114',white,2)
    +star(177,57)+star(124,176,.6);
}
function squirrel(){
  const tail=p('M131 189C244 165 141 106 158 52C172 12 229 17 233 55Q247 100 230 110L233 99C227 175 215 223 145 219Z','chestnut')
    +l('M165 200C238 169 198 90 187 74Q177 53 202 48Q222 47 221 72','#ffca78',15)
    +l('M169 192Q212 169 190 105C159 54 190 28 213 43','#6d2630',8)
    +l('M192 190Q231 152 215 92M172 55Q178 32 196 32',honey,3);
  const ear=p('M-18 8C-28 -49 12 -57 21 3Z','chestnut')+e(0,-10,11,18,'peach',2,burnt);
  const bag=p('M109 157L170 147L177 192Q151 213 122 209Z','teal',4)
    +p('M109 157L171 144L174 167Q158 185 117 181Z','dusk',3)+l('M119 174Q149 179 168 163',honey,2)
    +gem(148,178,7);
  const nut=p('M-21 -6Q-18 13 0 23Q20 13 22 -7Z','brass',3)+l('M-14 -5Q-14 8 -5 11')
    +p('M-23 -5Q-23 -25 0 -25Q26 -23 24 -5Z','brown',3)+l('M0 -25Q2 -32 12 -33',ink,5)
    +rep(4,i=>g(l('M-3 0l4 4 3 -4',honey,2),-14+i*9,-14));
  return tail+e(106,162,53,58,'chestnut')+e(83,166,30,44,'cream',0)
    +paw(67,214,-8)+paw(142,215,0)+g(ear,50,67,-30)+g(ear,128,64,23)
    +p('M23 97C27 23 138 19 149 96L159 92L152 109L163 107Q151 144 84 145C21 147 7 121 23 97Z','chestnut')
    +p('M20 110Q31 98 46 112Q61 95 80 110Q94 112 114 104Q140 93 146 113C142 151 21 154 20 110','cream',0)
    +tuft(82,46,14,'chestnut',.9)+l('M107 53l-5 14M114 58l-4 16M120 65l-3 10','#722733',3.6)
    +l('M34 79Q38 67 51 62',white,4.4)+eye(45,94,.83)+eye(102,92,1)
    +cheek(32,111,.75)+cheek(119,111)+nose(69,109)+cord('M131 141L104 161','brown',10)
    +bag+g(nut,64,167,-22)+paw(41,168,44,'chestnut')+paw(91,162,-25,'chestnut',1.1)+star(145,177,.62);
}
function owl(){
  const lens = d(82,99,29,'cream',4)+eye(83,101,1.2,'teal',true)+l('M57 106Q51 80 81 73',honey,4);
  const book = p('M120 163Q89 144 48 148L49 202Q96 201 120 219Z','cherry',4)
    +p('M120 161Q101 138 55 139L57 192Q102 192 120 211','creamBand',2.8)
    +rep(4,i=>g(l('M68 149Q100 150 111 160',burnt,2),0,i*10));
  const side = p('M111 139Q30 100 17 180L28 175L23 189L36 186L36 201Q52 195 71 163','brown',3.8)
    +l('M47 146L30 167M52 152L37 177M57 158L44 182',honey,2);
  return e(120,150,77,68,'brown')+both(side+paw(80,218,-9,'gold',1.25))
    +p('M120 37Q86 28 37 15Q33 43 46 55C7 113 43 164 120 163C197 164 233 113 194 55Q207 43 203 15Q154 28 120 37','brown')
    +both(p('M120 82C93 33 33 58 38 105Q43 147 120 162','cream',0)
      +l('M43 24Q60 58 99 55M63 36L77 44',honey,3.5)
      +p('M98 51L120 67L110 68L120 82L90 62Z','brass',1.8,burnt)
      +lens+cheek(57,126)+l('M54 94L30 84',ink,5))
    +l('M111 93Q120 85 129 93',ink,5)+p('M108 110Q120 97 132 110L120 128Z','gold',3)
    +tuft(120,41,-3,'brown',.8)+both(book)+p('M139 199l9 -4v26l-5 -5 -5 7Z','teal',2)
    +both(p('M45 158Q65 151 74 182Q58 191 42 182Q33 174 45 158','brown',3)
      +l('M44 165L58 173M52 162L65 173',honey,2))
    +star(97,82,.7)+star(190,139,.72);
}
function pangolin(){
  const plate=p('M-19 -8Q-6 -25 18 -14L22 17Q-3 17 -19 -8Z','brassBand',2.6)
    +l('M-12 -9Q-2 -15 12 -12M-5 -2L13 10',honey,2.2);
  const key=d(0,0,18,'gold',3)+d(0,0,9,'bark',2)
    +p('M-6 16L-6 70H13V61H6V55H15V45H5V16Z','goldBand',3)
    +l('M-2 23L-2 61');
  return p('M115 184Q240 225 221 138Q258 196 200 216Q157 234 113 211Z','brown')
    +rep(6,i=>g(plate,224-2*i*i,164+i*15-i*i*.73,60+i*22,.4+.07*i))
    +e(133,135,78,78,'brown')+paw(167,206,0,'brass',1.35)+paw(95,210,0,'brass',1.3)
    +rep(5,j=>rep(4,i=>g(plate,127+21*i-2*i*i-(j-2)**2*6,73+j*23+i*7,12+13*i+j*4,.88)))
    +e(98,165,50,41,'cream')+l('M88 191Q107 199 122 187',burnt,2)
    +p('M41 88C42 11 142 12 155 92L173 116Q143 147 102 143L19 146Q-4 125 41 88Z','cream')
    +p('M32 97Q47 6 129 39L148 60L125 79L93 64L64 85L43 81Z','brown',2.7)
    +rep(4,i=>g(plate,65+i*25,56+i*i*3,31,.83))
    +e(132,97,16,18,'brown',3)+e(131,95,8,10,'peach',2,burnt)
    +eye(84,98,1.1)+cheek(104,118)+e(17,130,11,9,'bark',3)+d(13,126,3)
    +l('M26 137Q45 141 50 131',ink,3)+g(key,60,153,-57)
    +paw(100,172,-13,'brown',1.17)+star(75,161)+star(176,89,.8);
}
function otter(){
  const tail=p('M82 201C40 236 -8 190 19 139Q18 173 37 178Q4 122 44 93C10 169 130 157 82 201Z','teal')
    +l('M56 207Q24 201 19 177M32 136Q28 172 67 189',white,4);
  const lamp=cord('M-14 0Q-16 -31 0 -31Q16 -31 14 0','brass',4)+e(0,23,28,29,'gold',3.5)
    +both(l('M-11 0Q-23 25 -11 48',burnt,2),0)
    +e(0,0,19,6,'brass')+e(0,48,18,6,'brass')+l('M0 54L0 67',ink,5)
    +p('M0 56Q-8 63 -6 77H6Q8 63 0 56','coral',2)+star(0,24,1.3);
  return tail+e(109,163,55,60,'teal')+e(118,171,36,44,'water',0)
    +paw(81,217,2,'teal',1.35)+paw(144,217,-6,'teal',1.14)
    +both(d(53,67,20,'teal',4)+d(53,66,10,'indigo'),110)
    +p('M40 90Q40 45 83 39Q110 32 140 41Q180 55 181 97C194 168 17 175 40 90Z','teal')
    +tuft(101,41,8,'teal')
    +p('M49 105Q67 89 94 111Q119 86 143 108Q164 98 178 111Q162 153 95 146Q55 137 49 105','water',0)
    +eye(83,87,1.05,'violet')+eye(152,87,.91,'violet')+cheek(66,108)+cheek(166,107,.88)+nose(121,109,1.25)
    +both(l('M83 114L36 107M83 119L36 128',ink,2),116)
    +p('M83 147L100 175L116 148Q147 162 159 147L148 168Q110 182 64 142','violet',2)
    +gem(113,161,8,'gold')+paw(135,183,-40,'teal',1.2)
    +g(lamp,197,119,7)+paw(181,107,-5,'teal',1.08)
    +star(105,57,.83)+d(62,81,3)+d(71,72,2)+star(29,84,1.15,'#b3fffd');
}
function firefly(){
  const wing=p('M92 157C-23 145 -4 15 55 63Q88 89 92 157Z','water',3.2)
    +p('M83 159Q5 221 15 167Q20 145 62 143Z','teal',3.2)
    +l('M33 66Q20 110 74 140M80 146L39 92M65 155L27 172',white,3)
    +star(43,96)+star(25,162,.67);
  return both(wing)+both(cord('M93 80Q81 15 54 26','violet',4)+gem(51,26,9))
    +e(120,171,44,62,'gold',4)+e(119,202,22,19,'cream',0)+star(122,201,1.67)
    +both(p('M112 132Q70 137 57 197Q89 198 106 175L99 201Q119 191 120 154Z','violet',3)
      +l('M109 139Q77 156 68 187',honey,2.5)+gem(76,182,4))
    +p('M66 85C53 12 187 12 174 85Q181 145 120 148Q59 145 66 85','indigo')
    +p('M71 104Q68 73 120 60Q172 73 169 104Q163 142 120 141Q77 142 71 104','cream',2)
    +both(eye(94,100,.93,'teal',true)+cheek(85,119,.9))+smile(120,115,.82)
    +p('M94 52L81 14L107 28L120 3L133 28L159 14L146 52Q120 44 94 52Z','gold',3)
    +gem(120,36,10,'teal')+star(116,32,.67)
    +both(paw(105,152,22,'indigo',.94))+gem(121,156,9,'gold');
}
// Colour travels diagonally across the moth's wing cells.
function moth(){
  const hind=p('M108 122C56 85 -4 169 40 197Q47 205 55 189Q61 244 19 225Q26 258 78 228Q111 207 108 122Z','indigoBand',4)
    +p('M98 133Q39 105 37 169Q40 189 62 176Q76 201 68 216Q91 198 98 133Z','prismBand',2)
    +l('M91 145Q46 133 50 161M75 165Q90 191 76 208',honey,2.5)
    +d(62,157,14,'gold',2)+d(62,157,10,'indigo')
    +star(64,154,.9)+d(47,217,3,honey);
  const fore=p('M120 114Q72 9 21 18C-2 24 -11 102 35 123Q53 135 82 129L108 141Z','indigo')
    +p('M106 123C73 37 13 -3 11 54Q18 135 106 123Z','prismBand',2)
    +p('M97 113Q60 31 21 30Q46 66 97 113','tealBand',2)
    +p('M104 124Q39 113 25 64Q54 73 104 124Z','violetBand',2)
    +p('M17 73Q21 107 70 116Q37 91 17 73Z','goldBand',1.2)
    +l('M30 37L63 72M18 55Q22 65 27 67',honey,2.4)
    +rep(6,i=>g(e(0,0,2,5,'gold',0),7+i*i*2.2,77+i*11-i*i*.66,-i*14))
    +p('M56 49L65 69L86 82L79 87L88 114L64 95L55 95L37 69L52 71Z','goldBand',1.9)
    +p('M55 65L62 76L76 85L68 85L77 98L55 85Z','teal',1.7)+star(50,71,.88)
    +star(29,86,.6)+star(33,44,.51);
  const feeler=cord('M111 84Q99 45 80 28','gold',3)
    +rep(6,i=>g(p('M0 0L-1 -17Q7 -19 2 0Z','goldBand',1.7),84+i*4,32+i*6,19))
    +rep(5,i=>g(p('M0 0L-14 -1Q-17 -8 0 -4Z','goldBand',1.7),89+i*4,38+i*6,9));
  const wing=hind+fore+feeler;
  return both(wing)+both(cord('M102 167Q94 179 96 199M94 155Q80 163 83 176','brown',4))
    +e(120,162,25,50,'bark')+rep(4,i=>g(p('M-22 -3Q0 5 22 -3Q19 15 0 16Q-19 15 -22 -3Z',
      i%2?'violetBand':'goldBand',2.3),120,147+i*14,0,1.18-i*.13))
    +both(p('M120 116Q88 110 77 137L86 134L83 153L93 148L95 163L113 155L120 168','cream',2.7))
    +e(120,105,41,38,'gold')+tuft(117,76,16,'cream',.8)
    +both(eye(101,102,.8,'violet',true)+cheek(95,119,.68))
    +smile(120,116,.8)+gem(120,150,8.5,'teal')+star(117,147,.48);
}
function gecko(){
  const gemSpine=(c='teal')=>p('M-13 0L-11 -26L0 -37L11 -24L14 0Z',c+'Band',2.5)
    +l('M-11 -26L-3 -22L11 -24M-3 -22L-1 -1',ink,1.3)
    +l('M-5 -27L0 -33M-6 -17L-4 -7',white,2.2);
  const limb=(reverse=false)=>{
    const limbArt=p('M4 0Q12 11 10 27L30 27Q38 22 44 35Q47 40 42 41L29 36L38 48Q35 55 28 50L15 41L17 52Q9 59 5 49L-1 39Q-17 48 -17 37Q-18 33 -8 30Q-12 6 4 0Z','teal',3)
      +gem(39,33,5,'violet')+gem(31,49,5,'violet')+gem(10,51,5,'violet')+gem(-15,38,5,'violet')
      +l('M-4 12L-3 26M4 29L19 33',white,2);
    return reverse ? `<g transform="scale(-1 1)">${limbArt}</g>` : limbArt;
  };
  return p('M140 134Q184 184 215 149C244 109 222 59 192 84Q182 98 197 111Q206 115 211 99Q224 112 210 126Q183 144 174 101C170 52 239 44 243 111Q253 200 190 196Q116 204 110 166Z','teal')
    +l('M172 172Q236 189 237 116',honey,2.8)
    +rep(5,i=>g(d(0,0,4,'violet',1.5),201+27*Math.sin(i*.32),165-32*(1-Math.cos(i*.36))))
    +g(limb(true),73,152,19,.81)
    +g(limb(),160,152,-6,.87)
    +rep(4,i=>g(gemSpine(i%2?'teal':'violet'),134+i*13,109+i*13,33+i*10,1-i*.09))
    +e(124,148,54,52,'teal')
    +e(111,161,40,33,'water',0)
    +g(limb(),134,163,6,.98)+g(limb(true),81,161,1,.89)
    +g(gemSpine(),122,64,26)+g(gemSpine('violet'),139,79,53,.76)+g(gemSpine('water'),104,54,-6,.91)
    +p('M20 87C9 44 41 20 71 45Q86 40 106 46C136 23 168 50 159 89Q183 137 99 153C40 155 -15 130 20 87Z','teal')
    +p('M11 105Q29 118 54 111Q82 102 106 117Q130 124 159 103Q161 143 97 149Q12 145 11 105','water',0)
    +e(44,76,23,27,'cream',2.6)+e(118,78,28,30,'cream',2.8)
    +eye(43,76,1.36,'violet')+eye(112,79,1.55,'violet')
    +l('M25 52Q33 39 52 42M98 50Q120 30 143 49',white,3)
    +d(63,106,2.8,ink)+d(76,106,2.8,ink)+smile(70,119,1.34)
    +cheek(31,106)+cheek(143,108)
    +rep(4,i=>g(p('M0 -5L4 0L0 6L-4 0Z',i%2?'violet':'gold',1.5),67+i*7,57+i*i*1.55))
    +star(126,38,.6)+star(163,89,.85);
}
function cat(){
  const visor=p('M49 57Q6 22 119 10Q223 10 196 54L189 79H55Z','dusk')
    +l('M56 41Q72 23 132 18',white,3.8)
    +p('M54 52Q122 34 192 49L190 69Q127 49 55 74Z','indigo',2.5)
    +p('M49 70Q136 43 188 62Q147 76 72 83Q50 85 49 70','shadow',2.6)
    +l('M56 59Q133 41 190 54',honey,3)+l('M64 79Q94 79 134 65','#7aa1d9',2.6)
    +gem(183,62,5)+gem(118,46,16)
    +p('M109 46Q116 49 127 40L126 49Q119 56 110 52Z','dusk',1.4)
    +star(111,35,.73);
  const ear=p('M45 97Q15 19 24 13Q31 2 82 59Z','chestnut')
    +p('M43 73Q31 41 31 29L59 58Z','peach',2,burnt);
  const uniform=p('M71 147Q120 157 160 144L177 208Q140 231 64 214Z','dusk')
    +p('M81 150L123 201L158 149Z','silverBand',2.7)
    +both(p('M67 152L68 172L81 173L75 181L118 208L84 151Z','dusk',2.3))
    +p('M110 163H130L126 174L130 186L121 196L112 186L116 174Z','coralBand',2)
    +gem(121,209,5)+gem(146,186,7);
  return p('M171 200Q221 189 207 152Q196 124 210 118Q228 109 235 144Q253 201 175 226Z','chestnut')
    +l('M211 156L232 150M210 176L231 175M192 199L204 212',burnt,6)
    +l('M208 135Q209 115 220 125',white,3)
    +both(paw(81,223,0,'cream',1.34))+uniform
    +both(ear)+p('M42 90C35 29 198 28 200 93L213 105L201 108L208 117L196 120C191 177 51 176 43 123L28 119L40 111L28 104Z','chestnut')
    +p('M45 119Q71 120 92 128Q114 123 114 81L127 80Q127 121 151 128Q174 116 194 120Q184 161 120 159Q55 161 45 119','cream',0)
    +both(p('M43 81L72 92L43 94L64 101L40 103Z',burnt,0)+eye(84,108,1.1,'teal')+cheek(66,128)
      +l('M63 132L23 128M64 138L30 145',ink,2.4))
    +nose(121,129,1.12)+visor
    +p('M177 213Q145 212 165 171Q190 146 198 184Q194 209 177 213Z','dusk',3)
    +l('M162 190Q174 208 194 195',honey,3)+paw(181,177,-5,'cream',1.08)
    +p('M60 209Q31 211 26 154L52 146Q68 162 77 195Q80 211 60 209','dusk',3)
    +l('M29 166L56 155M32 172L60 161',honey,3)
    +p('M27 159Q12 151 17 127Q1 100 12 92Q20 87 29 114Q49 109 52 127Q60 135 49 149Z','cream',3)
    +l('M30 117L27 127M40 119L36 129',burnt,2.2)+star(151,181,.72);
}
function mouse(){
  const ear = d(56,64,50,'grey',4.6)+d(56,64,37,'peach',3)
    +l('M24 41Q38 21 57 21')+l('M33 58Q37 37 59 37',honey,3);
  const ticket = p('M-32 -19H33V-6Q22 0 33 6V19H-32V6Q-23 0 -32 -6Z','goldBand',3)
    +p('M-22 -9L8 -9L8 9L-22 9Z','cream',1.7)
    +rep(5,i=>g(l('M0 -1v2',ink,1.6),16,i*7-14))
    +d(-7,0,7,'coral')+star(-7,0,.58);
  const punch = p('M-6 33L-13 -23L1 -36L23 -37L23 -27L2 -21L22 -18L24 -8L7 -2L6 33Z','silverBand',3)
    +gem(-3,-11,5,'brass')+p('M-11 8L10 7L11 36Q0 46 -11 37Z','coral',3);
  return cord('M142 206C218 255 252 162 218 146Q201 138 198 154','peach',8)
    +both(ear)+both(paw(90,219,-5,'peach',1.2))
    +e(121,172,55,49,'teal')
    +p('M90 145L120 218L148 145Z','cream',2.7)
    +both(e(76,176,23,29,'grey',3))
    +p('M54 98Q63 46 120 47Q178 46 185 97C221 173 27 178 54 98Z','grey')
    +p('M67 119Q88 125 108 110L120 85L134 110Q145 127 176 119Q155 163 98 149Q75 141 67 119','cream',0)
    +tuft(123,53,12,'grey',1.26)+both(eye(89,101,1,'cherry',true)+cheek(74,120)
      +l('M77 124L33 111M77 130L30 136',ink,2))
    +nose(121,119,1.14)+p('M113 130L126 131L124 143L114 142Z','cream',2.2)+l('M120 132V140',burnt,1.3)
    +both(p('M120 163L93 151Q79 164 94 179L118 169Z','cherry',2.8))+gem(120,165,7)
    +g(ticket,66,178,15)+paw(83,194,16,'peach')
    +g(punch,178,176,20)+paw(170,189,-17,'peach')
    +star(66,169,.58);
}
function crab(){
  const leg=p('M0 0Q-23 -9 -38 2Q-56 15 -56 38Q-42 24 -29 21Q-9 27 0 13Z','coralBand',3)
    +l('M-38 3Q-31 6 -29 19',burnt,2.5)+l('M-8 5Q-28 -2 -41 12',white,2);
  const claw=p('M23 143C-11 136 -7 73 17 65Q6 98 35 101L69 109Q76 132 50 144Z','coral')
    +p('M55 139C94 118 69 82 34 79Q53 105 27 116Q36 137 55 139Z','coral',3.2)
    +l('M12 86Q3 113 17 125M50 88Q67 93 69 111',white,4)+d(58,113,3,honey)
    +l('M28 116L19 109M26 113L28 99M48 93L55 99',burnt,2.3);
  const anchor = d(0,-10,5,'indigo',2)+l('M0 -6V13M-8 -3H8M-12 4Q-9 11 0 12Q10 11 12 4',ink,3.5)
    +d(0,-10,2);
  const cap=p('M-56 2C-92 -28 -48 -46 0 -39C67 -43 84 -14 56 4L51 21H-50Z','silver',4)
    +l('M-58 -15Q-50 -37 7 -30',white,4)
    +p('M-58 0Q3 -14 55 0L52 20Q-8 6 -52 21Z','duskBand',3)
    +l('M-48 13Q0 2 45 12',honey,2.5)
    +d(0,-5,21,'gold',3)+g(anchor,0,-6);
  return both(rep(3,i=>g(leg,67+i*9,159+17*i,-3-i*14,1-i*.13))
     +p('M61 181Q22 164 27 128L45 122L82 159Z','coral',3))
    +p('M46 148C36 52 202 52 193 148C205 227 31 228 46 148Z','coral')
    +p('M57 161Q120 140 184 161C173 218 67 218 57 161Z','cream',0)
    +l('M84 187Q120 197 157 187',burnt,1.8)
    +both(d(86,103,27,'coral',3.7)+d(86,103,21,'cream')+eye(90,102,1.15,'teal')+cheek(82,140)
      +d(94,71,3,honey)+d(85,71,1.7)+d(90,65,2))
    +smile(120,141,1.45)+g(cap,122,56,7,.94)
    +g(claw,-4,4,-3)
    +`<g transform="translate(251 -11) scale(-1 1) rotate(5 40 126)">${claw}</g>`+star(181,97,.85)+star(35,117,.62);
}
function turtle(){
  const coral = p('M-8 0Q-5 -21 -16 -26Q-30 -34 -24 -46Q-19 -52 -16 -41Q-9 -28 -5 -33Q-1 -36 -7 -56C-6 -67 6 -67 6 -53L5 -29Q20 -36 19 -47Q22 -57 28 -49Q33 -34 14 -21Q5 -13 10 0Z','coralBand',2.8)
    +l('M-2 -55Q5 -23 -3 -8M10 -24Q27 -31 24 -44M-19 -38L-15 -33',honey,1.9);
  const flipper = p('M0 0Q21 7 36 44Q32 76 -12 96Q12 57 -9 33Q-30 7 0 0Z','jade',3.4)
    +rep(3,i=>g(e(0,0,5-i/2,8-i/2,'teal',1.8),21-i*i*2,40+i*12,7+12*i))
    +p('M0 11L19 19L20 27L4 26Z','teal',2.2);
  const plate = p('M0 -31L31 -15L27 14L0 30L-30 12L-32 -13Z','tealBand',3)
    +p('M0 -23L22 -11L19 9L0 21L-21 9L-22 -9Z','jadeBand',2.1)
    +l('M-16 -8L0 -18L13 -10',white,3)
    +p('M0 -9L8 0L0 9L-8 0Z','gold',1.9);
  const shell=p('M74 148Q54 51 145 51Q219 46 227 147L237 160Q184 195 103 187Z','dusk',4);
  return g(flipper,64,143,29,.89)+g(flipper,180,150,-41,.79)
    +g(coral,102,86,-39,.94)+g(coral,154,75,-7,1.15)+g(coral,193,91,37,.9)
    +shell+g(plate,137,83,1,.87)+g(plate,184,88,22,.75)
    +g(plate,119,123,4,.95)+g(plate,169,133,-3,1)+g(plate,207,125,8,.58)
    +p('M89 147Q170 174 228 142L238 153Q175 196 91 168Z','creamBand',3.6)
    +l('M102 156Q171 181 224 151',white,2.5)
    +g(flipper,133,161,-12,.88)
    +p('M14 115C23 61 110 62 121 129C129 188 13 200 9 145Z','jade')
    +p('M12 136Q30 139 51 134Q98 126 116 142C102 180 15 201 12 136Z','cream',0)
    +eye(27,120,.83,'teal')+eye(85,116,1.19,'teal')
    +cheek(24,141,.73)+cheek(103,136,.92)
    +d(42,135,2.8,ink)+d(55,135,2.8,ink)+l('M34 148Q52 167 78 144',ink,3.7)
    +g(plate,63,89,3,.38)
    +d(94,91,4,'teal',1)+d(102,99,2.6,'teal',1)+d(40,98,2.3,'teal',1)
    +star(143,76,.77)+star(183,123,.66)+star(97,91,.53);
}
for (const [name,draw] of Object.entries({sunbird,squirrel,owl,pangolin,otter,firefly,moth,gecko,cat,mouse,crab,turtle})) {
  if (!process.argv[2] || process.argv[2] === name) save(name, draw());
}
