// Two independent sets of street materials. Each square repeats at 128px
// (4 x 4 world tiles). Keep seams soft so the little actors stay legible.
// Run with Node, Inkscape and ImageMagick.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';

const output = fileURLToPath(new URL('../../assets/overseas/', import.meta.url));
const scratch = mkdtempSync('/dev/shm/port-ground-');
mkdirSync(output, {recursive:true});
const paper = '#fff6db', earth = '#774738';
let seed, sheet;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const pick = list => list[Math.floor(random() * list.length)];
function path(d,c,a=1) { sheet += '<path d="'+d+'" fill="'+c+'" opacity="'+a+'"/>'; }
function line(d,c,w,a=1) { sheet += '<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'" fill="none"/>'; }
function box(x,y,w,h,c,a=1,r=0) { sheet += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'" rx="'+r+'"/>'; }
function spot(x,y,w,h,c,a=1) { sheet += '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+a+'"/>'; }
function turn(x,y,angle,draw) {
  sheet += '<g transform="translate('+x+' '+y+') rotate('+angle+')">';
  draw();
  sheet += '</g>';
}
function grain(n=350) {
  for(let i=0;i<n;i++) {
    const x=128*random(), y=128*random();
    spot(x,y,.3+random()*1.7,.25+random()*.47,i%2?paper:earth,.08+random()*.13);
  }
}
function slab(x,y,w,h,c,b=.9) {
  box(x+b*.5,y+b*.5,w-b,h-b,c,1,1.4);
  box(x+1,y+1,w-2,h-2,'url(#sun)',.45,1.2);
  line('M'+(x+2)+' '+(y+h-2)+'v-'+(h-4)+'h'+(w-4),paper,.96,.51);
  line('M'+(x+2)+' '+(y+h-1.2)+'h'+(w-4),earth,.86,.15);
  if (random()>.46) line('M'+(x+w*.2)+' '+(y+h*.42)+'l'+(w*.38)+' -1.1',paper,1.16,.25);
}
function brick(palette,grout,w,h,offset=.5) {
  box(0,0,128,128,grout);
  for(let row=0;row*h<128;row++) {
    const x0=row%2 ? -offset*w : 0;
    const first=pick(palette);
    for(let x=x0;x<128;x+=w) {
      slab(x,row*h,w,h,x===x0||x+w>128 ? first : pick(palette));
    }
  }
}
function rosette(x,y,c,petal,centre,scale=1) {
  turn(x,y,0,()=>{
    sheet+='<g transform="scale('+scale+')">';
    path('M0 -15L15 0L0 15L-15 0Z',c,.9);
    path('M0 -12L12 0L0 12L-12 0Z',paper,.78);
    for (let i=0;i<4;i++) turn(0,0,90*i,()=>{
      path('M0 0Q-6 -6 0 -10Q6 -6 0 0Z',petal,.9);
      line('M0 -2V-6',paper,.9,.55);
    });
    spot(0,0,2.7,2.7,centre);
    sheet+='</g>';
  });
}

function johor() {
  brick(['#e7caa1','#ecceac','#e5caaf','#f1d5b3'],'#bf9c86',32,32,0);
  for (let x=16;x<128;x+=32) for (let y=16;y<128;y+=32) {
    turn(x,y,0,()=>{
      line('M-13 -13H13V13H-13Z','#b88b6b',1,.36);
      line('M0 -12L12 0L0 12L-12 0Z',paper,1,.49);
      if ((x+y)%64===0) path('M-5 0L0 -5L5 0L0 5Z','#7d9d90',.68);
    });
  }
  for(const [x,y] of [[32,32],[96,96]]) rosette(x,y,'#a88457','#69a79a','#d1975d',.92);
}

function melaka() {
  brick(['#e8a47e','#d89477','#e0a183','#dc977c'],'#ba7d6b',32,32,0);
  for (let x=16;x<128;x+=32) for (let y=16;y<128;y+=32) {
    if ((x+y)%64===0) {
      turn(x,y,45,()=>{
        box(-8,-8,16,16,'#e6d7be',1,2);
        line('M-6 -6H6V6H-6Z','#708e9d',1.5);
      });
      rosette(x,y,'#748b99','#7998b1','#b58062',.53);
    } else {
      turn(x,y,0,()=>line('M-11 -11H11V11H-11Z',paper,1.2,.33));
    }
  }
}

function penang() {
  box(0,0,128,128,'#bda891');
  for(let x=0;x<128;x+=32) for(let y=0;y<128;y+=32) {
    turn(x,y,0,()=>{
      path('M7 1H25L31 7V25L25 31H7L1 25V7Z',pick(['#ecd9ba','#f0e0c6','#e3ceae']));
      line('M2 24V8L8 2H24L30 8',paper,1.45,.62);
      line('M9 5H23L27 9V23L23 27H9L5 23V9Z','#a49078',1,.52);
      if ((x+y)%64===0) rosette(16,16,'#78ac9e','#c98787','#dcab60',.81);
    });
  }
  for(let x=0;x<=128;x+=32) for(let y=0;y<=128;y+=32) {
    turn(x,y,0,()=>{
      path('M-6 0L0 -6L6 0L0 6Z','#759e9d');
      spot(0,0,2,2,'#fff3cc',.64);
    });
  }
}

function batam() {
  // Salt-weathered shipyard plates with grooved grip inserts.
  brick(['#afaeb0','#a7adaf','#b3b5b2','#b3b6b1'],'#6f777d',64,32,0);
  for(let x=0;x<128;x+=64) for(let y=0;y<128;y+=32) turn(x,y,0,()=>{
    for(const dx of [5,59]) for(const dy of [5,27]) {
      spot(dx,dy,2.1,1.9,'#6e7881');
      spot(dx,dy-.8,1.35,1.18,'#dee0d7');
    }
    for(let i=0;i<5;i++) turn(15+i*8,16,0,()=>{
      line('M-2 5L3 -5','#656c77',2.3,.4);
      line('M-1 6L4 -4',paper,1.22,.5);
    });
    if((x===0&&y===32)||(x===64&&y===96)) {
      box(9,3,46,4,'#e6bf74');
      for(let i=0;i<5;i++) line('M'+(11+i*9)+' 6l4 -3','#80786f',3);
    }
  });
}
function boards(tones,grout,vertical=false) {
  turn(vertical?128:0,0,vertical?90:0,()=>{
    brick(tones,grout,64,16);
    for (let row=0;row<8;row++) for(let i=-1;i<3;i++) {
      const x=i*64+(row%2?32:0), y=row*16;
      turn(x,y,0,()=>{
        for(const dx of [5,59]) {
          spot(dx,8,1.6,1.56,earth,.58);
          spot(dx,7.5,.85,.85,paper,.66);
        }
        line('M9 6Q17 9 27 6T49 5M17 11Q30 8 40 10T54 10',earth,1,.23);
        line('M11 5Q23 8 31 4',paper,1,.45);
        if((i+row)%2===0) {
          spot(43,7,4,1.8,earth,.26);
          spot(43,7,1.5,.8,earth,.36);
        }
      });
    }
  });
}
function songket() {
  brick(['#d8ae85','#e2b892','#e8bd92','#e1bc99'],'#af7766',32,16);
  for(let y=16;y<128;y+=64) {
    box(0,y-6,128,12,'#aa605a',.68);
    for(const dy of [-8,8]) line('M0 '+(y+dy)+'h128','#e7cf83',2);
    for(let x=8;x<128;x+=16) turn(x,y,0,()=>{
      path('M-8 0L0 -6L8 0L0 6Z','#efd68e');
      path('M-5 0L0 -3L5 0L0 3Z','#81957c');
    });
  }
}

function paving(tones,grout) {
  // Basket weave with a polished edge on each paver.
  box(0,0,128,128,grout);
  for(let x=0;x<128;x+=32) for(let y=0;y<128;y+=32) {
    turn(x+16,y+16,(x+y)%64 ? 90 : 0,()=>{
      slab(-16,-16,32,16,pick(tones));
      slab(-16,0,32,16,pick(tones));
    });
  }
}
function ground(base,colour,kind,indonesia) {
  box(0,0,128,128,base);
  // Wrap every brush stroke around both edges for one continuous surface.
  for(let i=0;i<145;i++) {
    const x=128*random(), y=128*random(), a=random(), b=random(), c=random();
    const paint = i%3 ? colour : paper;
    for (const dx of [0,x<32?128:-128]) for (const dy of [0,y<32?128:-128]) {
      if (x+dx < -32 || x+dx>160 || y+dy < -32 || y+dy>160) continue;
      turn(x+dx,y+dy,(c-.5)*13+(kind==='grass' ? indonesia ? -27 : 14 : -2),()=>{
        if(kind==='water') {
          line('M-12 1Q-4 -1 8 0T18 0',paint,1.3+a,.04+.18*b);
        } else if(kind==='grass') {
          path('M-15 3Q-7 -4 15 -3L5 0L15 1Q1 5 -15 3Z',paint,.038+a*.096);
          if(a<.2) line('M-2 -1L1 2L3 -3',paint,1.5,.32);
        } else {
          spot(0,0,3+a*16,1+c*3,paint,.048+.065*b);
          if(b<.44) {
            spot(0,0,1+a*2,1+c,earth,.29);
            spot(-.4,-.7,1+a*1.6,.8+c,paper,.52);
          }
        }
      });
    }
  }
}
const countries = {
  malaysia: [johor, melaka, penang, ()=>ground('#daba8e','#935432','earth',false),
    ()=>paving(['#dbad83','#e0b791','#dfb48d'],'#bc8973'),
    ()=>brick(['#ecc28e','#e9bd93','#eebe95'],'#bd8b67',32,16),
    ()=>brick(['#c9c1ae','#cfc9b9','#d5c7b7'],'#a28d83',64,16),
    ()=>boards(['#b5835e','#c59468','#c48d65'],'#83534c'),
    ()=>ground('#9ebe74','#53793b','grass',false), ()=>ground('#719a67','#284d45','grass',false),
    ()=>ground('#f1d4a2','#c08543','sand',false), ()=>ground('#53b3b2','#246481','water',false)],
  indonesia: [batam, ()=>boards(['#cb9267','#be855f','#d39c72','#c98c68'],'#815145',true), songket,
    ()=>ground('#d6a375','#8e4931','earth',true),
    ()=>brick(['#cbbb9f','#d5c3a7','#d8bca6'],'#a58f83',32,16),
    ()=>paving(['#efca91','#e6bf8f','#f1ca96'],'#c68d65'),
    ()=>brick(['#c38e76','#cd987d','#ca917d'],'#985648',32,16),
    ()=>boards(['#b4785d','#bd8763','#b47b5f'],'#82493e'),
    ()=>ground('#85b786','#3c6c57','grass',true), ()=>ground('#528977','#1c5752','grass',true),
    ()=>ground('#eabd8d','#c27146','sand',true), ()=>ground('#499ab6','#265885','water',true)],
};
try {
  for(const [country,drawings] of Object.entries(countries)) {
    seed=country==='malaysia'?1141:9835;
    sheet='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="384" viewBox="0 0 512 384"><defs>'
      +'<clipPath id="clip"><rect width="128" height="128"/></clipPath>'
      +'<linearGradient id="sun" x2=".12" y2="1"><stop stop-color="#fff5cc" stop-opacity=".47"/><stop offset="1" stop-color="#ac5c41" stop-opacity=".21"/></linearGradient>'
      +'</defs><g stroke-linecap="round" stroke-linejoin="round">';
    drawings.forEach((draw,i)=>{
      sheet+='<g transform="translate('+(i%4*128)+' '+(Math.floor(i/4)*128)+')" clip-path="url(#clip)">';
      draw();
      grain(i===11 ? 26 : 315);
      sheet+='</g>';
    });
    const svg=scratch+'/surface.svg', png=scratch+'/surface.png';
    writeFileSync(svg,sheet+'</g></svg>');
    execFileSync('inkscape',[svg,'--export-type=png','--export-width=1536','--export-filename='+png],{cwd:scratch,stdio:'pipe'});
    execFileSync('magick',[png,'-resize','512x384!','-alpha','off','-quality','95',output+country+'-ground.webp'],{cwd:scratch});
  }
} finally {
  rmSync(scratch,{recursive:true,force:true});
}
