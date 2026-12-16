// Original architectural sprites for the MRT. Run with @napi-rs/canvas on
// NODE_PATH. Bake once at double size, leaving clear edges for map shadows.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { ENTRANCES } from '../../src/render/rail/entrances.js';
import { MRT_STATION_SIGNS, RAIL_STATIONS } from '../../src/data/transport.js';
import { trunkDetails } from './trunk-details.mjs';
import { thomsonDetails } from './thomson-details.mjs';
import { circleDetails } from './circle-details.mjs';
const { createCanvas, Path2D } = createRequire(import.meta.url)('@napi-rs/canvas');
const ink = '#201932', shine = '#fff8cd', dark = '#143146';
function mix(colour, amount) {
  return '#' + colour.slice(1).match(/../g).map((v,i) => {
    const target = (amount > 0 ? [255,236,176] : [31,19,56])[i];
    return Math.round(parseInt(v,16)*(1-Math.abs(amount)) + target*Math.abs(amount)).toString(16).padStart(2,'0');
  }).join('');
}
function paint(station) {
  const { id } = station;
  const [kind, roof, top, wall, a, b] = ENTRANCES[id];
  const has = key => a === key || b === key;
  const badges = MRT_STATION_SIGNS[id].badges;
  const art = createCanvas(360,236), ctx = art.getContext('2d');
  ctx.scale(2,2);
  ctx.lineCap = ctx.lineJoin = 'round';
  function wash(x1,y1,x2,y2,...list) {
    const g = ctx.createLinearGradient(x1,y1,x2,y2);
    list.forEach((col,i) => g.addColorStop(i/(list.length-1),col));
    return g;
  }
  const grad = (y,h,...list) => wash(0,y,0,y+h,...list);
  const stripe = (x,w,...list) => wash(x,0,x+w,0,...list);
  // All material accents are baked with the art, including reflections. Keep
  // glows on painted surfaces so the roof signs still meet the silhouettes.
  function gleam(x,y,rx,ry,core,rim) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    const g = ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,core); g.addColorStop(.45,rim); g.addColorStop(1,rim.slice(0,7)+'00');
    oval(0,0,1,1,g);
    ctx.restore();
  }
  function spark(x,y,r) {
    ctx.save(); ctx.translate(x,y); ctx.scale(r,r);
    path('M-1.25 0Q-.12-.13 0-1Q.12-.13 1.25 0Q.12.15 0 1Q-.12.15-1.25 0Z','#fffde2',null);
    ctx.restore();
  }
  function stroke(path, fill, edge = ink, width = 1.7) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(path); }
  }
  function path(d,...args) { stroke(new Path2D(d),...args); }
  function line(d,c=ink,w=1.2) { path(d,null,c,w); }
  function rect(x,y,w,h,c,edge=null,weight=1.5,r=0) {
    const p = new Path2D();
    if (r) p.roundRect(x,y,w,h,r);
    else p.rect(x,y,w,h);
    stroke(p,c,edge,weight);
  }
  function oval(x,y,rx,ry,c,edge=null,w=1.3) {
    const p = new Path2D();
    p.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    stroke(p,c,edge,w);
  }
  const rim = mix(top,.78), shade = mix(top,-.43), light = mix(wall,.69), shadow = mix(wall,-.43);
  const face = wash(50,30,65,96,mix(wall,-.65),shadow,wall,light,mix(wall,.38),shadow);
  const glass = grad(10,44,'#1d3159','#087e9d','#40dbdd','#166390','#1c2941');
  const trim = stripe(5,160,'#cc692e',shine,'#ffcc6d','#d68644',light,'#976047');
  function glazed(x,y,w,h,n,atNight = false) {
    const reflection = atNight
      ? grad(y,h,'#73352a','#ff9915','#ffdf48','#ffeb83','#b27131','#513233')
      : grad(y,h,'#192343','#0c6e9a','#28c6d8','#248baa','#174566','#16203f');
    rect(x,y,w,h,reflection,ink,1.85,1.5);
    ctx.save();
    ctx.beginPath();ctx.rect(x+1,y+1,w-2,h-2);ctx.clip();
    const pane = w/n;
    for (let j=0;j<n;j++) {
      const u=x+pane*j;
      if (j%3===2) rect(u,y,pane,h,atNight?'#fc66133b':'#2825554e');
      if (atNight) {
        // The strip lights behind the glass are brightest toward the landing.
        gleam(u+pane/2,y+h*.31,pane*.83,h*.6,'#ffffc0','#ffb50094');
        rect(u+2,y+h*.27,pane-4,1.45,'#fffed7',null,0,.7);
        rect(u+1.6,y+h*.8,pane-3,1,'#ffb943');
      } else if (h>=12) {
        const offset = j*7%5;
        rect(u+1,y+h*.64-offset,pane*.55,h,'#17284668');
        rect(u+pane*.45,y+h*.7-offset*.5,pane*.45,h,'#142e4a74');
        if (j%3) rect(u+2,y+h*.68,pane*.35,1.3,'#ffe28ebc');
      }
    }
    gleam(x+w*.28,y+h*.42,w*.36,h*.51,'#fffaddbf',atNight?'#ffdc3d72':'#91fbef8c');
    for (let i = -h; i < w; i += 27) {
      line(`M${x+i} ${y+h}l${h*.76} -${h}`,'#fffeda45',5.5);
      line(`M${x+i+5.4} ${y+h}l${h*.76} -${h}`,'#f4ffffa0',1.1);
    }
    rect(x,y,w,Math.min(h*.45,8),grad(y,Math.min(h*.45,8),'#262042b8','#28204300'));
    rect(x,y+h-2.2,w,.83,atNight?'#ffd869':'#73d8dc');
    for (let j=1;j<n;j++) {
      const u=x+w*j/n;
      rect(u-1,y,2.35,h,ink);rect(u-.85,y,.77,h,atNight?'#ffc765':'#a8dfdc');
    }
    if (h>16) {rect(x,y+h*.62,w,1.9,ink);rect(x,y+h*.62,w,.75,atNight?shine:'#a2e6ed');}
    if (w>25 && h>13) spark(x+pane*1.4,y+h*.35,2.4);
    ctx.restore();
  }
  function column(x,y,h,w=6) {
    const stone = stripe(x,w,light,shine,mix(wall,.43),wall,shadow,mix(wall,-.75));
    rect(x,y,w,h,stone,ink,1.65,.8);
    rect(x+.8,y+.9,w-1.6,h-1.7,grad(y,h,'#401939b5','#da611f18','#fffaaa23','#210f337e'));
    rect(x-.9,y+h-6,w+1.8,6,stone,ink,1.3,.8);
    rect(x-.4,y+h-5.5,w+.9,1.15,trim);
    rect(x-.6,y+h-1.8,w+1.3,1,'#35203e82');
    if (h>=25) {
      rect(x-1,y+1,w+2,3,stone,ink,1.15,.6);
      rect(x-.5,y+1.5,w+.9,.97,trim);
      line(`M${x+1} ${y+6}v${h*.36}`,shine,1.1);
    }
  }
  // Low tropical beds only. The trees alongside the station are actual nodes.
  function bushes(x,y,s=1) {
    const left = x < 90;
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    oval(.8,1.6,15.4,3.5,'#23132f60');
    path('M-14-6H13V.5L9 3H-13Z',grad(-6,9,'#7a3f3b','#f5b070','#ffdb93','#a75b49'),ink,1.5);
    path('M9-4L13-6V.5L9 3Z','#864037',ink,.9);
    line('M-12 1.2H8.5',shine,.77);
    for (let u=-9;u<9;u+=6) line(`M${u} -4v4.9`,'#8038437b',.72);
    rect(-14,-6.2,27,2.9,trim,ink,1,.9);
    const leaves = grad(-20,16,'#bfd92b','#55891b','#136023','#09362f');
    path('M-14-6Q-18-10-13-12Q-14-17-9-17Q-5-23 0-19Q6-21 8-16Q14-17 14-12Q19-8 13-5Q10-1 4-3Q-1-1-4-4Q-13-1-14-6Z',leaves,ink,1.5);
    // Render back to front with each leaf curling over its own shade.
    for (let j=0;j<3;j++) {
      for(let i=0;i<7;i++) {
        const u=-11+i*3.6, v=-13+j*4.25+Math.abs(u)*.15;
        const turn=(i*3+j*4+x)%7;
        ctx.save(); ctx.translate(u,v); ctx.rotate(((i+j)%2?1:-1)*(.28+turn*.12));
        ctx.scale(1,.66+turn*.078);
        path('M0 0Q-4.6-2.6-.5-7Q4.5-3.5 0 0Z',
          grad(-7,7,j===0?'#efe840':turn>3?'#b5d637':'#8cc51b','#509624','#0b4426'),'#0a3a28',.68);
        path('M-1.7-3.7Q-2-4.4-.62-6L-.67-4.6Z','#fff58b',null);
        line('M0-.4L-.32-4.3','#b0d94199',.48);
        ctx.restore();
      }
    }
    const amber=(id.charCodeAt(0)+id.length+(left?1:0))%3===1;
    for (const [u,v,r] of [[-8,-10,.77],[-3,-15,1],[2,-10,.9],[7,-13,.66]]) {
      ctx.save(); ctx.translate(u,v); ctx.scale(r,r); ctx.rotate(u*.3);
      path('M0-3.7Q2-6 3-2Q6-2 3.1 1Q4 4 0 3Q-4 5-3 1Q-6-1-3-2Q-3-6 0-3.7Z',
        grad(-4,7,amber?'#fffcb5':'#fff1c5',amber?'#ffd303':'#ff4c6a',amber?'#c4541b':'#b20e44'),
        amber?'#8f3c1c':'#7d1938',.85);
      path('M-3-1Q-1-2-.8-.3ZM-.8-3.4Q.3-4 0-1.2ZM2-3Q3-1 1-.4Z',shine,null);
      oval(0,0,1.2,1.16,'#fff459','#bb4a1e',.4);
      ctx.restore();
    }
    ctx.restore();
  }
  function texture(x,y,w,h) {
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    // Small masonry joins and warm, rubbed edges behind the screens.
    const span=has('steel')?28:17;
    for (let j=0;j<h/10;j++) for (let i=-1;i<w/span;i++) {
      const u=x+span*(i+(j%2)*.5), v=y+j*10;
      rect(u,v,span,10,((i+j)%3)?'#d997560d':'#281d4517','#23163145',.72);
      line(`M${u+1} ${v+8.6}V${v+.7}h${span-2}`,'#fff9b363',.75);
    }
    if (has('glass') || has('grid') || has('skylight')) glazed(x,y,w,h,Math.ceil(w/10));
    if (has('brick') || has('ceramic') || has('stone') || has('mosaic')) {
      const brick = has('brick'), mosaic = has('mosaic');
      const unit = brick ? 5 : mosaic ? 4 : has('ceramic') ? 7 : 11;
      for (let v=0;v<h/unit;v++) for(let u=-1;u<w/(unit*1.4);u++) {
        const paint = mosaic ? [top,wall,light,'#6fa6a6','#eba342'][(u+v*3+1)%5] : mix(wall, ((u*7+3*v)%5-2)*.05);
        rect(x+(u+(v%2)*.5)*unit*1.4,y+v*unit,unit*1.4,unit,paint,shadow,.47);
        line(`M${x+(u+(v%2)*.5)*unit*1.4+.6} ${y+v*unit+.55}h${unit}`,'#fffac6bd',.76);
      }
    }
    if (has('vents') || has('louvers') || has('screen')) {
      const n = has('vents') ? 3.5 : 4.6;
      for(let v=y;v<y+h;v+=n){rect(x,v,w,n-.6,shadow);rect(x,v,w,1.1,light);}
    }
    if (has('honeycomb')) {
      for(let i=0;i<18;i++) for(let j=0;j<8;j++) {
        const u=x+i*8.1, v=y+j*9.4+(i%2)*4.7;
        const tile = [light,'#c5c5ba',wall,'#bcc1b8'][((i*5+j*3)%7)%4];
        path(`M${u-5.4} ${v}l2.7 -4.7h5.4l2.7 4.7-2.7 4.7h-5.4Z`,
          wash(u-3,v-4,u+4,v+4,mix(tile,.58),tile,mix(tile,-.4)),shade,.92);
        line(`M${u-4.6} ${v}l2.3 -3.8h4.4`,shine,.9);
      }
    }
    if (has('fins') || has('steel') || has('stripes')) {
      for(let i=x+1;i<x+w;i+=has('stripes')?7:4.7) {
        rect(i,y,3,h,has('stripes')?top:shadow);rect(i,y,1.45,h,light);
      }
    }
    rect(x,y,w,h,grad(y,h,'#21173c70','#ffc33314','#ffe6ad00','#33244246'));
    rect(x,y,w,h,stripe(x,w,'#ffce6d51','#ffe88100','#43113f00','#25224635'));
    ctx.restore();
  }
  function truss(x,y,w,h,c=top) {
    for(let i=0;i<8;i++) {
      const d=`M${x+w*i/8} ${y+h}l${w/16} -${h} ${w/16} ${h}`;
      line(d,ink,4);line(d,c,2.45);
      line(`M${x+w*i/8} ${y+h-1}l${w/16} -${h-1}`,rim,.82);
    }
    rect(x,y-2,w,3,c,ink,1);rect(x,y+h-1,w,2.4,c,ink,1);
  }
  // Fourteen structural roof sections. The eaves, joints, raised standing
  // seams, skylights and underside all follow the same sampled surface.
  function canopy(x,y,w,kind) {
    function elev(t) {
      const u = Math.abs(t*2-1);
      switch (kind) {
        case 'barrel': return 16*Math.sqrt(1-u*u);
        case 'arch': return 24*Math.sqrt(1-u*u);
        case 'dome': return 23*(1-u*u);
        case 'gable': return (1-u)*21;
        case 'wing': return u*u*18;
        case 'sail': return 22*Math.pow(1-t,2)+6*t;
        case 'slope': return 17*t;
        case 'stepped': return u<.46 ? 18 : u<.8 ? 11 : 5;
        case 'wave': return 9+8*Math.sin(2*Math.PI*t-.5);
        case 'pyramid': return Math.min(1,(1-u)*1.85)*18;
        case 'folded': return 2+Math.abs(2*((3*t)%1)-1)*13;
        default: return 8;
      }
    }
    const pt = (i,j=0,k=0) => [x+i*w/48+j,y-elev(i/48)+k];
    function points(from,to,j,k) {
      const pts = [];
      for(let i=from;i!==to+(to>=from?1:-1);i+=to>=from?1:-1) pts.push(pt(i,j,k).join(' '));
      return pts.join('L');
    }
    const base = points(0,48,0,0);
    const crest = points(48,0,9,-7);
    // Keep the ridgeline and all standing seams on the same roof profile.
    // The dark valance has a warm reflected rim and recessed soffit lights.
    path(`M${base}L${points(48,0,0,7)}Z`,stripe(x,w,shade,'#743435',shade,ink),ink,2.3);
    const sheet = stripe(x,w,top,mix(top,.32),rim,mix(top,.43),top,shade,mix(top,.45),top,shade);
    path(`M${base}L${crest}Z`,sheet,ink,2.35);
    path(`M${pt(48)}L${pt(48,9,-7)}v6l-9 7Z`,grad(y-22,24,top,shade,ink));
    line(`M${points(2,46,8,-5.5)}`,'#fff7ba9e',.97);
    for(let i=2;i<=46;i+=has('fins')?2:4) {
      line(`M${pt(i)}l8 -6.3`,shade,1.28);
      line(`M${pt(i,1)}l8 -6.3`,rim,.9);
    }
    line(`M${base}`,ink,1.84);
    line(`M${points(0,48,0,2)}`,stripe(x,w,rim,shine,rim,top,shade,rim,top),3.15);
    line(`M${points(1,47,0,3.4)}`,stripe(x,w,'#c65c30','#ffac16','#ffe979','#e47822','#9e4842',rim),1.4);
    line(`M${points(1,24,0,.75)}`,'#ffefae',1.15);
    line(`M${points(6,16,0,1.25)}`,'#ffffff',1.25);
    line(`M${points(2,46,0,4.5)}`,ink,1);
    for (const i of [4,12,20,28,36,44]) {
      const [u,v] = pt(i,0,5.8);
      gleam(u,v,7,1.75,'#fff051','#ff780098');
      line(`M${u-1.6} ${v}l3.2 0`,shine,.95);
    }
    gleam(...pt(11,0,1.85),14,2.4,'#fff2729f','#ffb93054');
    spark(...pt(11,0,.4),2.19);
    if (kind === 'green') {
      for (let i=0;i<16;i++) oval(x+7+i*w/16,y-13,5.8,3.3,grad(y-17,8,'#dfeb5d','#83a542','#216044'),'#355442',.7);
    }
  }
  function stairs(x,y,w,h) {
    const steps=h<20?5:6, rise=h/steps;
    path(`M${x} ${y}h${w}l6 ${h}h-${w+12}Z`,'#6f403d',ink,2.3);
    for(let i=0;i<steps;i++) {
      const d=i*6/steps, u=x-d, v=y+i*rise, l=w+2*d;
      rect(u,v,l,rise,grad(v,rise,'#8f574a','#ce9770','#985049','#572c38'));
      rect(u,v,l,rise*.43,stripe(u,l,'#aa6a50','#ffcf8c','#ffebbf','#efc791','#8b5258'));
      line(`M${u+2} ${v+.32}h${l*.57}`,shine,.67);
      for(let k=1;k<=3;k++)rect(u+l*(k-.5*(i%2))/4,v+.55,.66,rise-.56,'#48243758');
    }
    gleam(x+w/2,y+1,w*.48,h*.68,'#ffdd5bbd','#ff95212a');
    for(const j of [-1,1]){
      const u=j>0?x+w:x, end=u+j*6;
      ctx.save();ctx.translate(u,y);ctx.scale(j,1);
      path(`M0 .4H6l6 ${h}H6Z`,grad(0,h,'#bf795b','#ffecb2','#b06c51'),ink,1.6);
      path(`M0 0l6 ${h}v-3L0-3Z`,shine,ink,1);
      rect(5,h-3,7,4,grad(h-3,4,'#fff1c3','#e99558','#915144'),ink,1.18,.6);
      ctx.restore();
      for(const t of [0,.5,1]){
        const tx=u+j*(1+6*t), ty=y+h*t;
        line(`M${tx} ${ty-9}v7.8`,ink,2.65);
        line(`M${tx-.34} ${ty-8.5}v6.7`,'#8aaeb1',.86);
      }
      const hand=`M${u} ${y-8}q${j} -2 ${2*j} .4L${end+j} ${y+h-9}v4`;
      line(hand,ink,3.9);line(hand,'#346777',2.13);
      line(`M${u+j} ${y-8.5}L${end+j} ${y+h-9.32}`,'#b3efdb',.76);
      oval(end+j,y+h-8.4,1.04,1.02,'#ffcf6a',ink,.63);
    }
    if(has('escalator')) {
      const d=`M${x+w*.48} ${y+h}V${y-6}l3 -1v${h+5}`;
      line(d,ink,3.1);line(d,'#31728a',1.58);
      line(`M${x+w*.48} ${y+h-2}V${y-5.8}l2.3-.76`,shine,.75);
    }
  }

  function annex(x,y,w,h,n=2) {
    rect(x,y,w,h,face,ink,2,1.5);
    const storey=(h-6)/n;
    for(let j=0;j<n;j++){
      const v=y+4+j*storey;
      glazed(x+3,v,w-6,storey-4,Math.floor(w/9));
      rect(x+1,v-2,w-2,1.5,light);
    }
    rect(x-2,y-2,w+4,5,top,ink,1.6,1.2);
    rect(x,y-1,w,.9,rim);
  }
  function lift(x,y) {
    path(`M${x} ${y}l7 -4h17v${91-y}l-7 5h-17Z`,shadow);
    rect(x,y,17,92-y,face,ink);
    glazed(x+2,y+4,13,88-y,2);
    rect(x-1,y-1,19,4,top,ink);
    rect(x+5,y+10,8,9,ink,shine,.9);
    line(`M${x+7} ${y+13}l2-2 2 2m-4 3 2 2 2-2`,shine,.9);
  }
  function lightbox(x,y,scale=1) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    gleam(0,0,10,13,'#ffb100','#ff8d106d');
    rect(-3.2,-6,6.4,12,grad(-6,12,'#f4b331','#ad4013','#7b2917'),ink,1.3,2);
    rect(-2.25,-4.3,4.5,8.7,grad(-4,9,'#ff9418','#fff7af','#ffe841','#ff9d00'),null,0,1.25);
    gleam(0,0,5,6,'#ffffbb','#ffcd3661');
    rect(-1.15,-2.6,1.8,5,shine,null,0,.88);
    line('M-2-5H1.4M-1.6 5h3','#ffda60',.79);
    ctx.restore();
  }
  // A warm paving plinth grounds each drawing. Access stairs, viaduct
  // columns and lift shafts all terminate on the same plane.
  oval(90,99,82,11,'#28284350');
  path('M9 92L39 81H149L172 96V101L148 109H22L9 98Z',
    stripe(9,162,'#6d3735','#cb875c','#b26544','#502940'),ink,2.2);
  const plaza = new Path2D('M9 92L39 81H149L172 96L148 105H22Z');
  stroke(plaza,grad(84,21,'#382033','#7d4141','#d28555','#ffd491'),ink,1.35);
  ctx.save();ctx.clip(plaza);
  for (let i=0;i<18;i++) line(`M${i*8+18} 85L${i*10.5-4} 106`,'#652b3685',.73);
  line('M8 95H170M11 100H170','#843b448f',.82);
  line('M8 95.8H170M11 101H170','#fff3ae9b',.82);
  ctx.restore();
  line('M13 94L24 104H146L168 96',trim,1.65);
  if(has('towers')) { annex(91,9,35,77,5); annex(125,23,42,64,4); }
  if(has('shops')||has('mall')||kind==='integrated'){
    annex(14,has('shops')?33:12,151,has('shops')?59:81,has('shops')?2:4);
    if(has('shops')) for(let u=10;u<160;u+=10)rect(u,58,10,10,u%20?top:shine,shade,.9,2.5);
  }
  if(has('linkway')||has('bridge')) {
    const y = has('bridge')?35:64;
    for (const u of [9,161]) column(u,y,91-y,8);
    rect(5,y-1,169,has('bridge')?19:5,face,ink,1.6);
    if(has('bridge')) glazed(6,y,167,14,17);
    rect(4,y-4,171,4,top,ink,1.7,1.6);
  }
  if (kind==='viaduct') {
    const n = has('columns')?5:4;
    for (let i=0;i<n;i++) {
      const x=14+137*i/(n-1);
      column(x,66,31,11);
      path(`M${x-8} 68h27l-8 12h-11Z`,grad(70,10,ink,shadow,wall),ink,1.6);
      line(`M${x-1} 78.4h9`,trim,1);
    }
    rect(53,70,72,30,face,ink,1.9);
    if (has('twin')) { glazed(53,69,72,15,9); rect(41,83,93,4,wall,ink); }
    glazed(65,77,45,21,5,true);
    for (const u of [59,116]) {
      column(u-3.5,72,26,7);
      lightbox(u,83,.82);
    }
    stairs(70,93,35,15);
    // Guideway beam with running rails, marks along the fascia, upper deck.
    path('M6 61L24 51H174V68L158 75H6Z',grad(54,20,shadow,shade,ink),ink,2.1);
    line('M159 64L173 56M159 71L173 64',top,1.1);
    rect(6,61,152,14,grad(61,14,shadow,light,mix(wall,.34),wall,shade,ink),ink,1.9,.78);
    for (let u=11;u<150;u+=12) {
      line(`M${u} 62V70`,'#4d27357c',.76);
      line(`M${u+.9} 63V68`,'#fff9c6b4',.79);
    }
    rect(7,62.6,150,1.7,trim);
    rect(8,70,149,2,shade);
    line('M9 69.2H156',trim,1.3);
    for (let u=17;u<148;u+=22) {
      gleam(u,72.5,9,2.45,'#ffc102','#ff840095');
      rect(u-3.1,72,6.2,1.08,shine,null,0,.5);
    }
    path('M14 33L30 17H147L162 33V61H14Z',face,ink,2);
    rect(18,32,140,28,grad(32,28,ink,shade,wall,top));
    if (has('track')||has('beams')||has('twin')) {
      // Only the glazed upper carriage is visible over the parapet.
      rect(21,39,132,23,grad(39,22,'#a87e72','#fffbd1','#d0bdac','#725962'),ink,1.8,5);
      for (let i=0;i<8;i++) glazed(24+16*i,42,13,10,1);
      rect(21,53,132,3.6,grad(53,4,'#f85131','#c32021','#8b1c28'));
      rect(17,58,143,4,grad(58,4,light,wall,shadow),ink,1.2);
    } else {
      texture(19,32,138,27);
      glazed(23,40,126,15,12);
    }
    for (const x of [16,45,78,112,150]) column(x,28,32,has('columns')?8:5);
    if(has('brick')||has('stone')) texture(122,37,33,24);
    if(has('beams')||roof==='folded'||roof==='gable') truss(16,26,143,11);
    canopy(11,36,150,roof);
    if(has('escalator')||has('stair')) {
      path('M108 67H123L161 99H144Z',face);
      line('M112 66l37 31m-26-30 36 30',light,2);
      line('M117 66l37 31',ink,4);
    }
    if (id==='expo') {
      // Foster's shallow titanium disc and the smaller side saucer.
      oval(85,25,77,18,grad(8,33,'#fffad6','#b1c5cd','#56677a'),ink,2.3);
      oval(84,29,73,12,grad(17,25,'#d4e0d4','#6b7785','#2c3b4b'),ink,1.6);
      for(let i=0;i<7;i++) line(`M${25+20*i} 25L82 36`,'#fcedbc9d',1.25);
      oval(146,45,27,9,grad(35,14,shine,'#738998'),ink,1.8);
    }
  } else if (kind === 'cutting') {
    // Open cutting at Bishan with the station building above the tracks.
    path('M12 83L40 52H161L137 97H27Z',shade);
    for (const x of [20,35,127,142]) line(`M${x} 90l19-21`,shine,2.2);
    annex(39,17,105,54);
    texture(40,22,103,17);
    glazed(44,31,93,24,9);
    canopy(29,31,119,roof);
    path('M8 68L24 55H171L151 82H8Z',face,ink,2);
    glazed(12,66,137,12,14);
    stairs(57,80,57,29);
  } else if (kind === 'preview') {
    // Closed infrastructure building, never presented as a working exit.
    rect(26,30,126,64,face,ink,2);
    texture(29,37,120,51);
    rect(62,57,47,37,shade,ink);
    for (let x=65;x<108;x+=6) rect(x,59,2,34,wall);
    canopy(19,37,139,roof);
    rect(49,78,77,5,'#fcce66',ink);
    for (let x=54;x<120;x+=12) line(`M${x} 79l4 3`,ink,3);
  } else {
    const portal = kind === 'portal', pavilion = kind === 'pavilion';
    const inset = portal?38:pavilion?26:17, width=174-2*inset;
    const eave=portal?57:kind==='integrated'?50:pavilion?42:37;
    const side = inset+width, door = has('lift')?61:has('stair')?78:68;
    const height = 95-eave;
    // The shadow side retreats behind the bright front of the station.
    if (has('lift')) lift(137,15);
    path(`M${inset} ${eave}l11-8h${width}V86L${side} 96H${inset}Z`,
      grad(eave,height,ink,shadow,mix(wall,-.4),shade),ink,2);
    for (let v=eave+12;v<92;v+=11) {
      line(`M${side} ${v}l10 -8`,'#26193583',1.08);
      line(`M${side} ${v+.9}l10 -8`,'#e5d2ad61',.72);
    }
    rect(inset,eave,width,height,face,ink,2);
    rect(inset+1,eave+4,width-2,9,grad(eave+4,9,ink,shade,wall));
    if (pavilion || has('glass')) glazed(inset+3,eave+7,width-6,height-9,Math.floor(width/12));
    texture(inset+1,eave+5,width-2,height-7);
    if (has('curve')||has('arches')||id==='stadium') {
      path(`M${inset-3} 89Q${inset} 9 88 13Q${side} 10 ${side+4} 89L${side-6} 89Q${side-12} 27 88 29Q${inset+9} 27 ${inset+5} 89Z`,face,ink,2);
    }
    if (has('columns')||has('beams')) {
      for (const x of [inset-2,inset+16,side-25,side-7]) column(x,eave+4,height-1,8);
    }
    if (has('beams')) truss(inset,eave+2,width,11);
    if (has('skylight')||has('twin')) {
      glazed(inset+9,eave-20,width-14,17,9);
      rect(inset+7,eave-22,width-10,3.5,wall,ink);
    }
    if (has('twin')) annex(inset-10,Math.max(18,eave-18),32,65,3);
    if (has('arched') || roof==='arch' || roof==='barrel'||has('curve')) {
      path(`M${inset} ${eave}Q88 ${eave-41} ${side} ${eave}Z`,glass,ink,1.9);
      for(let x=inset+14;x<side;x+=14)line(`M${x} ${eave}l${(88-x)*.2} -${16-Math.abs(88-x)*.23}`,light,1.6);
    }
    canopy(inset-6,eave,width+11,roof);
    if(has('wing')) canopy(inset-10,eave+8,width+16,'wing');
    // Warm interior above the stair opening, with individual rails.
    rect(door-12,58,65,37,grad(58,37,ink,shade,'#e2791b',shade),ink,2,2);
    glazed(door-7,63,55,30,5,true);
    // Yellow ceiling lights recede to the glass doors at the back.
    path(`M${door+3} 91V73h30v18Z`,grad(73,18,ink,'#ae4212','#ffba25','#ffe281'),ink,1.8);
    path(`M${door+4} 74l5 6v9h-5Zm28 0-5 6v9h5Z`,dark,null);
    for(const u of [door+7,door+16,door+24]) rect(u,75,5,1.15,shine,null,0,.56);
    glazed(door+9,78,18,10,3,true);
    gleam(door+17,78,16,7,'#ffea7069','#ffad0023');
    stairs(door,87,36,22);
    for (const u of [door-13,door+48]) {
      column(u,58,39,7);
      lightbox(u+3.5,73);
    }
    const width2 = has('canopy') ? 92:75;
    const start = door+18-width2/2;
    rect(start,53,width2,8,grad(53,8,rim,top,shade,ink),ink,1.8,2);
    rect(start+1,54,width2-2,1.4,trim,null,0,.59);
    for(const u of [start+7,start+width2-14]) {
      gleam(u+3.5,59,10,2,'#ffb90095','#fe710059');
      rect(u,58.5,7,1,shine,null,0,.49);
    }
    if(has('canopy')||has('linkway')) {
      for(const u of [door-25,door+57]) column(u,59,38,4.8);
      path(`M${door-31} 55l11-8h75l12 8Z`,grad(44,13,rim,top),ink,2);
    }
    if (has('clock')) {
      oval(87,36,12,12,shine,ink,2.2);line('M87 28V36L94 40',ink,2);
    }
    if(id==='bras_basah') {
      path('M10 48L33 28H138L161 48Z',glass,ink,2);
      for (let i=0;i<5;i++)line(`M${28+i*8} ${31+i*3}h68m3 0h16`,'#c3fffe',1);
    }
    if (has('sculpture')) {
      path('M32 93L16 57L41 71L34 48L51 81Z',grad(48,45,shine,'#fa9250','#986ce7'),ink,2.2);
      line('M18 60L38 79L36 56',shine,1.8);
    }
  }
  if (kind==='viaduct'&&has('lift')) lift(25,41);
  if (has('garden')||has('trees')||has('palms')) {
    // Full-size trees are separate Woodcutting nodes in the street.
    for (const u of [18,42,127,151]) bushes(u,96,has('garden')?1:.79);
  }
  if (has('signs')) rect(15,43,38,15,top,ink,2,2);
  // Finish the station-specific details together on a transparent plate.
  // This catches daylight on their projecting edges without washing out
  // the recessed concourse or colouring the line bands on the front sign.
  const details = createCanvas(art.width,art.height);
  const detail = details.getContext('2d');
  detail.scale(2,2);
  detail.lineCap = detail.lineJoin = 'round';
  trunkDetails(detail,id);
  thomsonDetails(detail,id);
  circleDetails(detail,id);
  detail.globalCompositeOperation = 'source-atop';
  detail.fillStyle = wash(15,13,121,89,'#ffb43249','#ffeb8d27','#ed6c340a','#12497529','#1c113954');
  detail.fillRect(0,0,180,118);
  detail.fillStyle = wash(32,26,110,71,'#076c941a','#fffbd948','#e6fae912','#22194920','#e0fdff2e','#de9e3407');
  detail.fillRect(0,0,180,118);
  ctx.drawImage(details,0,0,180,118);
  // Larger, continuous surfaces catch a second, material-specific reflection.
  if (id==='chinatown') {
    path('M29 39L86 22L144 39Z',grad(22,17,'#186d8f9e','#10dfea89','#238ec4bd','#03709ec2'),null);
    for (const x of [53,67,80,92,105,117]) {
      const h=16-Math.abs(x-86)*.3;
      line(`M${x} 40v-${h}`,'#143e5ba8',1.2);
      line(`M${x+1} 40v-${h-1}`,'#fdffdb',.8);
    }
    path('M46 39L57 31L67 28L55 39ZM85 39L97 25L101 27L90 39Z','#ffffedaa',null);
    gleam(63,33,19,6,'#ffffbfbd','#ffed6a5e');
    line('M20 41L87 19L154 41',trim,1.8);
    spark(61,32,3);
  } else if (id==='serangoon') {
    // The triangular opening is cut into two separate red metal screens.
    for (const flip of [false,true]) {
      ctx.save();
      if (flip) {ctx.translate(174,0);ctx.scale(-1,1);}
      ctx.clip(new Path2D('M16 26H86V31L30 93H16Z'));
      rect(16,26,71,68,grad(26,68,'#ff690778','#ff54321c','#95113344','#4d123c98'));
      for (let u=29;u<85;u+=14) {
        rect(u,26,1,67,'#88213995');
        rect(u+1,26,.83,67,'#ff926666');
      }
      for (const y of [43,61,79]) line(`M17 ${y}h62`,'#87203483',.83);
      line('M21 91L78 28','#ff9a4fa1',1.8);
      ctx.restore();
    }
    line('M27 19H154',trim,1.88); spark(50,19,2.25);
  } else if (id==='stadium') {
    for (let i=0;i<7;i++) {
      const y=8+3.4*i, x=162-4*i;
      line(`M51 ${y}Q${x-5} ${y-7} ${x} 78`,stripe(50,112,'#ffffcdc2','#fffacfa9','#93fcffa6','#41405c6f'),1.2);
    }
    gleam(84,17,20,8,'#fff5c057','#fff08224');
    spark(83,12,2);
  } else if (id==='hougang' || id==='expo') {
    const y=id==='expo'?23:26;
    oval(87,y,44,5,grad(y-5,10,'#145a8a99','#30dfff8e','#00b8dd51','#053862a5'));
    gleam(61,y,18,4,'#fffee5e5','#fffadb66');
    line(`M49 ${y-1}q22-5 68-1`,'#d1ffff',.86);
    spark(60,y-2,2.1);
  } else if (id==='mayflower' || id==='great_world' || id==='rochor') {
    const [x,y,w,h]=id==='mayflower'?[133,56,18,34]:id==='great_world'?[127,41,28,48]:[121,58,31,33];
    rect(x,y,w,h,grad(y,h,'#0c527a8e','#5affed49','#0b94b686','#0a19428c'));
    line(`M${x+1} ${y+h*.7}l${w*.45} -${h*.4}`,'#e0ffffb5',1.17);
    spark(x+w*.34,y+h*.47,1.86);
  }
  // Glaze the building before painting the line colours and service code.
  // Keep the ink silhouette intact for the two independent roof mounts.
  finishMaterials(ctx, art.width, art.height);
  // A small wayfinding pylon and service bands below the live station name.
  const bx=has('lift')?35:has('signs')?24:126, by=has('signs')?43:63;
  column(bx+5,by+6,96-by,5);
  rect(bx-1,by-1,20,23,stripe(bx,19,light,dark,ink),ink,1.8,2.5);
  rect(bx,by,17,14,grad(by,14,'#ff8752','#ff3625','#dc2321','#991531'),ink,1,2);
  line(`M${bx+1} ${by+4}q0-3 2-3h10`,'#ffd58c',.85);
  line(`M${bx+3} ${by+10}q5-13 11 0m-9-3h7`,shine,1.9);
  badges.forEach((m,i) => {
    const left=bx+i*17/badges.length;
    rect(left,by+15,17/badges.length,5,m.colour,ink,.55);
    rect(left+.5,by+15.45,17/badges.length-1,1,'#fff4c862');
  });
  if(kind!=='preview') {
    const origin=kind==='viaduct'?74:72;
    const signTop=kind==='viaduct'?75:53;
    rect(origin-.5,signTop,28,9,grad(signTop,9,'#1b4351','#191935'),ink,1.25,1.45);
    rect(origin,signTop+.4,27,8,null,trim,.63,1.08);
    ctx.fillStyle='#fff7cc';ctx.font='bold 6.8px sans-serif';ctx.textAlign='center';
    ctx.fillText(badges[0].code,origin+13.5,signTop+6.85,25);
  }
  bushes(17,101,.91);bushes(152,100,1);
  return art;
}

// Warm sun on the upper-left lips of roof panels and stair treads, a cool
// return under the ledges, and fine dabs of pigment on broader flat fills.
// This is part of the artwork export and costs nothing in the game loop.
function finishMaterials(ctx, w, h) {
  const plate = ctx.getImageData(0, 0, w, h);
  const rgba = plate.data;
  const value = new Float32Array(w * h);
  for (let i = 0; i < value.length; i++) {
    const p = i * 4;
    value[i] = rgba[p] * .27 + rgba[p + 1] * .61 + rgba[p + 2] * .12;
  }
  let seed = 427;
  const dab = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296 - .5);
  for (let y = 2; y < h - 2; y++) {
    let brush = 0;
    for (let x = 2; x < w - 2; x++) {
      const i = y * w + x, p = 4 * i, v = value[i];
      brush = .71 * brush + dab();
      if (rgba[p + 3] < 160 || v < 42) continue;
      const edge = value[i + 2 * w + 1] - value[i - 2 * w - 1];
      const sun = Math.max(0, edge) * .19, shade = Math.min(0, edge) * .19;
      const texture = (brush * 12 + dab() * 13) * Math.min(1, (v - 42) / 60);
      rgba[p] = v + (rgba[p] - v) * 1.24 + texture + sun + shade + 6;
      rgba[p + 1] = v + (rgba[p + 1] - v) * 1.22 + texture + sun + shade;
      rgba[p + 2] = v + (rgba[p + 2] - v) * 1.21 + texture + sun * .54 + shade * .64;
    }
  }
  // Work in physical pixels when transferring the finished colour plate.
  ctx.save();
  ctx.resetTransform();
  ctx.putImageData(plate, 0, 0);
  ctx.restore();
}

// The map paints each nameplate on two 3.2px posts. Seat them independently
// on the silhouette so that sloping canopies don't leave a floating sign.
const mounts = [];
for (const st of RAIL_STATIONS) {
  const art=paint(st);
  const ctx = art.getContext('2d');
  const seats = [-10, 9].map(offset => {
    const scale = art.width / 120;
    const column = ctx.getImageData(Math.round((60 + offset) * scale), 0, 1, art.height).data;
    for (let y = 0; y < art.height; y++) {
      if (column[y * 4 + 3] > 140) return Math.ceil(y / scale);
    }
    throw new Error(`Missing roof for ${st.id}`);
  });
  mounts.push(`  'obj-mrt-entry-${st.id}': [${seats.join(', ')}],`);
  writeFileSync(new URL(`../../assets/world/obj-mrt-entry-${st.id}.webp`,import.meta.url),art.toBuffer('image/webp',92));
}
writeFileSync(new URL('../../src/render/rail/roofMounts.js', import.meta.url),
  `// Generated by tools/art/mrt-entrances.mjs at 120px display width.\nexport const STATION_MOUNTS = {\n${mounts.join('\n')}\n};\n`);
