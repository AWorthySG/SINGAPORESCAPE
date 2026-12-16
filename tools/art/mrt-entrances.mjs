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
const ink = '#23304a', shine = '#fff5d2', dark = '#183545';
function mix(colour, amount) {
  return '#' + colour.slice(1).match(/../g).map((v,i) => {
    const target = (amount > 0 ? [255,246,206] : [18,26,53])[i];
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
  function grad(y,h,...list) {
    const g = ctx.createLinearGradient(0,y,0,y+h);
    list.forEach((col,i) => g.addColorStop(i/(list.length-1),col));
    return g;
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
  const rim = mix(top,.7), shade = mix(top,-.58), light = mix(wall,.65), shadow = mix(wall,-.5);
  const face = grad(27,67,shadow,wall,light,wall,shadow);
  const glass = grad(22,70,'#243758','#4fabb9','#226386','#152f46','#5a8485');
  function glazed(x,y,w,h,n,atNight = false) {
    rect(x,y,w,h,atNight ? grad(y,h,'#985740','#ffe593','#ce8347') : glass,ink,1.5,1);
    ctx.save();
    ctx.beginPath();ctx.rect(x+1,y+1,w-2,h-2);ctx.clip();
    for (let i = -h; i < w; i += 31) {
      line(`M${x+i} ${y+h}l${h*.76} -${h}`,'#fffdd638',5);
      line(`M${x+i+6} ${y+h}l${h*.76} -${h}`,'#f4ffff78',1.4);
    }
    for (let j=1;j<n;j++) {
      const u=x+w*j/n;
      rect(u-1,y,2.1,h,ink);rect(u-1,y,.76,h,light);
    }
    rect(x,y,w,3,'#17193758');
    if (h>16) {rect(x,y+h*.62,w,2,ink);rect(x,y+h*.62,w,.7,'#b9e0db');}
    ctx.restore();
  }
  function column(x,y,h,w=6) {
    rect(x,y,w,h,grad(y,h,shadow,light,wall),ink,1.45);
    rect(x+w*.64,y+1,w*.36,h-2,shadow);
    rect(x+.6,y+1,1.5,h-1,shine);
    rect(x-1,y+h-5,w+2,5,shadow,ink,1);
  }
  function bushes(x,y,s=1) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    oval(1,0,14,4,'#132b3fad');
    for (const [u,v,r] of [[-7,-6,6],[2,-8,8],[9,-5,5]]) {
      oval(u,v,r,r*.82,grad(v-r,r*1.8,'#c4dc4c','#5e9a39','#145143'),ink,1.55);
      for (let i=-1;i<=1;i++) {
        oval(u+i*3,v-2+Math.abs(i),2.4,1.5,i>0?'#78b13c':'#dbeb63');
        oval(u+i*3-1,v-4+Math.abs(i),1.4,1.2,'#fff092');
      }
    }
    for (const [u,v] of [[-5,-7],[2,-5],[5,-9]]) {
      oval(u,v,2.5,2.4,'#e04b73','#913f52',.8);
      oval(u-.6,v-.6,1.1,1.1,'#fff0aa');
    }
    ctx.restore();
  }
  function texture(x,y,w,h) {
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if (has('glass') || has('grid') || has('skylight')) glazed(x,y,w,h,Math.ceil(w/10));
    if (has('brick') || has('ceramic') || has('stone') || has('mosaic')) {
      const brick = has('brick'), mosaic = has('mosaic');
      const unit = brick ? 5 : mosaic ? 4 : has('ceramic') ? 7 : 11;
      for (let v=0;v<h/unit;v++) for(let u=-1;u<w/(unit*1.4);u++) {
        const paint = mosaic ? [top,wall,light,'#6fa6a6','#eba342'][(u+v*3+1)%5] : mix(wall, ((u*7+3*v)%5-2)*.05);
        rect(x+(u+(v%2)*.5)*unit*1.4,y+v*unit,unit*1.4,unit,paint,shadow,.47);
      }
    }
    if (has('vents') || has('louvers') || has('screen')) {
      const n = has('vents') ? 3.5 : 4.6;
      for(let v=y;v<y+h;v+=n){rect(x,v,w,n-.6,shadow);rect(x,v,w,1.1,light);}
    }
    if (has('honeycomb')) {
      for(let i=0;i<18;i++) for(let j=0;j<8;j++) {
        const u=x+i*8.1, v=y+j*9.4+(i%2)*4.7;
        path(`M${u-5.4} ${v}l2.7 -4.7h5.4l2.7 4.7-2.7 4.7h-5.4Z`, [light,'#c5c5ba',wall,'#bcc1b8'][((i*5+j*3)%7)%4],shade,.92);
        line(`M${u-4.6} ${v}l2.3 -3.8h4.4`,shine,.9);
      }
    }
    if (has('fins') || has('steel') || has('stripes')) {
      for(let i=x+1;i<x+w;i+=has('stripes')?7:4.7) {
        rect(i,y,3,h,has('stripes')?top:shadow);rect(i,y,1.45,h,light);
      }
    }
    ctx.restore();
  }
  function truss(x,y,w,h,c=top) {
    for(let i=0;i<8;i++) {
      const d=`M${x+w*i/8} ${y+h}l${w/16} -${h} ${w/16} ${h}`;
      line(d,ink,3.5);line(d,c,2.1);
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
    path(`M${base}L${points(48,0,0,6)}Z`,shade,ink,2.3);
    path(`M${base}L${points(48,0,9,-7)}Z`,grad(y-26,27,rim,top,shade),ink,2);
    path(`M${pt(48)}L${pt(48,9,-7)}v6l-9 7Z`,shade);
    for(let i=2;i<=46;i+=has('fins')?2:4) {
      line(`M${pt(i)}l9 -7`,shade,1);
      line(`M${pt(i,.8)}l9 -7`,rim,.8);
    }
    line(`M${points(0,48,0,1)}`,rim,2.1);
    line(`M${points(0,48,0,3.6)}`,top,1.8);
    if (kind === 'green') {
      for (let i=0;i<16;i++) oval(x+7+i*w/16,y-13,5.8,3.3,grad(y-17,8,'#dfeb5d','#83a542','#216044'),'#355442',.7);
    }
  }
  function stairs(x,y,w,h) {
    path(`M${x} ${y}h${w}l6 ${h}h-${w+12}Z`,grad(y,h,'#644b47','#ae8982','#e0c1a5'));
    for(let i=0;i<6;i++) rect(x-i,y+i*h/6,w+2*i,1.65,shine);
    for(const j of [0,1]){
      const u=x+w*j;
      const d=`M${u} ${y+1}v-8l${j?7:-7} ${h}v8`;
      line(d,ink,3.8);line(d,'#e0e5df',1.55);
    }
    if(has('escalator')) {
      const d=`M${x+w*.48} ${y+h}V${y-6}l3 -1v${h+5}`;
      line(d,ink,4);line(d,'#80aab5',2);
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
  // A warm paving plinth grounds each drawing. Access stairs, viaduct
  // columns and lift shafts all terminate on the same plane.
  oval(90,99,82,11,'#28284350');
  path('M9 92L39 81H149L172 96L148 107H22Z',grad(84,23,'#c58e68','#f8d599','#a58475'),ink,2.1);
  line('M13 94L24 104H146L168 95',shine,1.65);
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
      path(`M${x-8} 68h27l-8 12h-11Z`,face,ink,1.6);
    }
    rect(53,70,72,30,face,ink,1.9);
    if (has('twin')) { glazed(53,69,72,15,9); rect(41,83,93,4,wall,ink); }
    glazed(65,77,45,21,5,true);
    stairs(70,93,35,15);
    // Guideway beam with running rails, marks along the fascia, upper deck.
    path('M6 61L24 51H174V68L158 75H6Z',shadow,ink,2.1);
    rect(6,61,152,14,face,ink,1.9);
    rect(7,64,151,3,light);
    rect(8,70,149,2.8,shade);
    path('M14 33L30 17H147L162 33V61H14Z',face,ink,2);
    rect(18,32,140,28,shade);
    if (has('track')||has('beams')||has('twin')) {
      // Only the glazed upper carriage is visible over the parapet.
      rect(21,39,132,23,'#ebe5ce',ink,1.8,5);
      for (let i=0;i<8;i++) glazed(24+16*i,42,13,10,1);
      rect(21,53,132,3.6,'#bd4841');
      rect(17,58,143,4,wall,ink,1.2);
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
    path(`M${inset} ${eave}l11-8h${width}V86L${side} 96H${inset}Z`,shadow,ink,2);
    rect(inset,eave,width,height,face,ink,2);
    rect(inset+1,eave+4,width-2,9,shade);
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
    rect(door-12,58,65,37,shade,ink,2,2);
    glazed(door-7,63,55,30,5,true);
    path(`M${door+3} 91V73h30v18Z`,grad(73,18,ink,'#32727b',dark),ink,1.5);
    stairs(door,87,36,22);
    for (const u of [door-13,door+48])column(u,58,39,6);
    const width2 = has('canopy') ? 92:75;
    rect(door+18-width2/2,53,width2,8,top,ink,1.65,2);
    rect(door+19-width2/2,54,width2-3,1.8,rim);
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
    for (const u of [18,42,127,151]) bushes(u,96,has('garden')?1.12:.86);
  }
  if (has('signs')) rect(15,43,38,15,top,ink,2,2);
  trunkDetails(ctx,id);
  thomsonDetails(ctx,id);
  circleDetails(ctx,id);
  // A small wayfinding pylon and service bands below the live station name.
  const bx=has('lift')?35:has('signs')?24:126, by=has('signs')?43:63;
  column(bx+5,by+6,96-by,5);
  rect(bx-1,by-1,19,23,dark,ink,1.8,2.5);
  rect(bx,by,17,14,'#ea5044',ink,1,2);
  line(`M${bx+3} ${by+10}q5-13 11 0m-9-3h7`,shine,1.7);
  badges.forEach((m,i) => rect(bx+i*17/badges.length,by+15,17/badges.length,5,m.colour,ink,.45));
  if(kind!=='preview') {
    const origin=kind==='viaduct'?74:72;
    rect(origin,kind==='viaduct'?76:55,27,7,ink,ink,.8,1.2);
    ctx.fillStyle='#fff7cc';ctx.font='bold 6px sans-serif';ctx.textAlign='center';
    ctx.fillText(badges[0].code,origin+13.5,kind==='viaduct'?81.5:60.5);
  }
  bushes(17,101,.85);bushes(148,100,1);
  return art;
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
