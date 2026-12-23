// Shared vector palette and inventory export for painted equipment and fieldwork kits.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { fieldGearId } from '../../src/data/fieldMaterials.js';

const ink = '#20213b', gold = '#ffdf73', light = '#fff9d7', ice = '#c6fff6';
const colours = {
  brass: 'fffac4 ffc857 c57423 733035',
  gold: 'fffeda ffee7c f59621 ae4120',
  steel: 'ffffff c2edff 679cbd 373663',
  blue: '8aebf3 4272a1 203966 251734',
  plum: 'febed6 b6649d 7b417c 3d264e',
  mint: 'fffec6 4af9cc 05aba6 174375',
  emerald: 'e6ffaf 70ca49 237d58 122e4a',
  teal: 'a1fff6 27b8bc 207092 213963',
  flame: 'fff4ab ff9933 e3411c 841939',
  scarlet: 'ffce91 fb6377 ce2457 7a1240',
  pink: 'ffebdb ffabc8 e84e87 99295d',
  bronze: 'ffd395 c87543 714043 35182f',
  leather: 'bbad72 706643 474535 272039',
  iron: 'd7e2d8 798da4 414269 222337',
  purple: 'ffe7ec ab85ef 6634a3 342468',
};
const defs = Object.entries(colours).map(([id, stops]) => {
  const s = stops.split(' ').map((c,i) => '<stop offset="'+[0, .34, .7, 1][i]+'" stop-color="#'+c+'"/>').join('');
  return '<linearGradient id="'+id+'" x2=".27" y2="1">'+s+'</linearGradient>'
    + '<radialGradient id="'+id+'R" cx=".36" cy=".28" r=".8">'+s+'</radialGradient>';
}).join('');
let art;
const paint = c => c.startsWith('#') || c === 'none' ? c : 'url(#'+c+')';
const style = (c,w,s) => 'fill="'+paint(c)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"';
const path = (d,c,w=4,s=ink) => art += '<path d="'+d+'" '+style(c,w,s)+'/>';
const line = (d,c=light,w=2) => path(d,'none',w,c);
const oval = (x,y,a,b,c,w=0,s=ink) => art += '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" '+style(c,w,s)+'/>';
const bead = (x,y,r,c='goldR',w=2) => {
  oval(x,y,r,r,c,w);
  oval(x-r*.27,y-r*.32,r*.26,r*.19,light);
};
function at(x,y,a,k,draw,sy=k) {
  art += '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+' '+sy+')">';
  draw();
  art += '</g>';
}
function pair(draw) {
  draw();
  at(200,0,0,-1,draw,1);
}
function glint(x,y,k=1) {
  at(x,y,8,k,()=>path('M0 -12Q1 -2 8 0Q1 1 0 12Q-1 1 -8 0Q-1 -2 0 -12Z',light,1.5,'#ffa220'));
}
function leaf(x,y,a,k,c='emerald') {
  at(x,y,a,k,()=>{
    path('M0 0Q-27 -16 -2 -51Q21 -13 0 0Z',c,2.5);
    path('M0 -4Q-16 -19 -3 -42Q-8 -17 0 -4Z','#bdfa93',0);
    line('M0 0Q-4 -16 -2 -32M-2 -12L7 -22M-3 -18L-10 -25','#164954',1.4);
  });
}
// Fieldwork fittings include a waxed leather tool pouch. The item behind it
// stays visible, with a cooler metal finish on the clasp and fastenings.
function fitting() {
  at(151,149,14,.81,()=>{
    leaf(-27,-17,-57,.9,'emerald');
    leaf(21,-14,25,1,'mint');
    path('M-37 -25Q0 -39 37 -25L38 28Q0 40 -38 28Z','bronze',5);
    path('M-40 -30Q0 -41 40 -30L39 -3L0 12L-39 -3Z','emerald',4);
    line('M-34 -23Q0 -33 34 -23M-29 23Q0 30 29 23',gold,3);
    bead(0,4,15,'steelR',3);
    path('M-8 10L-2 -7L9 -11L4 5Z','scarlet',2);
    line('M-8 10L9 -11',light,2);
    glint(31,-24,.84);
  });
}
function render(base,draw,fieldwork) {
  art='';
  draw();
  glint(33,91,.87);
  glint(175,69,1);
  if(fieldwork) fitting();
  else glint(153,161,.73);
  writeSticker('icons/item-'+(fieldwork?fieldGearId(base):base),160);
}
function renderWorld(key,draw) {
  art='';
  draw();
  writeSticker('world/'+key,192);
}
function writeSticker(key,size) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="270" height="270" viewBox="-35 -35 270 270">'
    + '<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>';
  const png = execFileSync('inkscape',['--pipe','--export-filename=-','--export-type=png','--export-width=1120'],{input:svg});
  const output = new URL('../../assets/'+key+'.webp',import.meta.url);
  const inner = size - 8;
  execFileSync('magick',['png:-','-trim','+repage','-resize',inner+'x'+inner,'-gravity','center','-background','none',
    '-extent',size+'x'+size,'-define','webp:lossless=true',fileURLToPath(output)],{input:png});
}

export { ink, gold, light, ice, path, line, oval, bead, at, pair, glint, leaf, render, renderWorld };
