import { shade, sides, steel, navy, glass, gold, cream, white, jade, blossom } from '../ports/masonry.js';

// Profiles are cross sections of the canopy. Loft the ridge across both
// platforms, closing the end caps and adding soffit lights and a fascia.
function height(style,u,v) {
  const a=Math.abs(u);
  const arch=Math.sqrt(Math.max(0,1-u*u));
  switch(style) {
    case 'barrel': return .443*arch-.033*v;
    case 'wave': return .21+.166*Math.cos(5*u+.616*v)+.049*v;
    case 'gable': return .462*(1-a);
    case 'wing': return .407*a*a+.041*(1-v);
    case 'arch': return .608*arch;
    case 'sail': return .443*(1-u)*.5+.283*v*u+.136*Math.cos(2.171*v);
    case 'slope': return .266+.241*u-.035*v;
    case 'folded': return .316*(1-Math.abs(2*a-1));
    case 'green': return .113*(1-a*a);
    default: return .037;
  }
}
export function canopy(m,p,y,w,d,style=p.roof,tone=p.top) {
  const {lod,has}=p;
  const trim=shade(tone,.7);
  if(style==='dome') {
    m.lathe([[y-.121,0,0,navy],[y-.054,w*.493,d*.498,trim],[y+.01,w*.501,d*.5,tone],
      [y+.066,w*.491,d*.481,tone],[y+.297,w*.347,d*.36,shade(tone,1.254)],
      [y+.443,w*.147,d*.159,glass],[y+.456,0,0]],lod?12:24,true);
    for(const a of sides) m.rod(w*.37*a,y,.087,0,y+.359,.087,.031,cream,6);
    return;
  }
  if(style==='stepped') {
    for(let i=0;i<3;i++){
      m.box(0,y+.142*i-.027,0,w-i*.443,.151,d-i*.289,tone);
      m.box(0,y+.14*i,0,w-i*.443+.064,.051,d-i*.289+.045,white);
    }
    return;
  }
  const steps=style==='flat'||style==='slope'?2:style==='gable'?2:style==='folded'?4:lod?8:16;
  const rows=style==='wave'||style==='sail'?5:1;
  const pt=(i,j,v=0)=>{
    const a=i*2/steps-1,b=j*2/rows-1;
    const sweep=style==='wing'?1-.114*b:1;
    return [a*w*.5*sweep,y+height(style,a,b)+v,d*b*.5];
  };
  for(let i=0;i<steps;i++){
    for(let j=0;j<rows;j++){
      const skylight=has('skylight')&&i>=steps*.251&&i<steps*.75;
      m.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),skylight?0x74c5d2:i%3?tone:shade(tone,1.093));
      m.quad(pt(i,j,-.121),pt(i+1,j,-.121),pt(i+1,j+1,-.121),pt(i,j+1,-.121),trim);
      if(!lod&&steps>=8&&i%2===0)m.rod(...pt(i,j,.01),...pt(i,j+1,.01),.021,has('steel')?steel:cream,5);
      for(const k of [0,steps])if(i===0)m.quad(pt(k,j),pt(k,j,-.121),pt(k,j+1,-.121),pt(k,j+1),trim);
    }
    for(const k of [0,rows]){
      m.quad(pt(i,k),pt(i,k,-.122),pt(i+1,k,-.122),pt(i+1,k),trim);
      if(!lod||steps<4)m.rod(...pt(i,k,-.032),...pt(i+1,k,-.032),.024,has('steel')?white:shade(tone,1.489),5);
      if(!lod&&k===rows)m.rod(...pt(i,k,-.11),...pt(i+1,k,-.11),.018,0xffd785,5);
    }
  }
  if(style==='flat'||style==='slope') {
    for(let j=-4;j<=4;j++){
      const x=w*.095*j;
      const h=y+height(style,j*.19,0);
      if(!lod)m.rod(x,h+.011,-.471*d,x,h+.023,.473*d,.018,has('steel')?steel:shade(tone,1.39),5);
    }
  }
  if(style==='green') for(let j=-3;j<=3;j++){
    m.ellipsoid(j*.377,y+.105,.094,.357,.201,.46,j%2?0x61a442:jade,8,4);
    if(j%2===1) blossom(m,j*.377,y+.25,.094,.137,gold);
  }
  if(has('skylight')&&steps<=2) {
    m.block(0,y+.17,0,w*.593,.266,d*.466,glass,.038);
    for(let j=-1;j<=1;j++)m.box(j*w*.211,y+.306,0,.031,.041,d*.475,white);
  }
}
