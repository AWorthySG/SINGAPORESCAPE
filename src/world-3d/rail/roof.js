import { shade, sides, steel, navy, glass, gold, cream, white, jade, blossom, rosette } from '../ports/masonry.js';
import { finish as F, surface } from '../../preview-3d/surfaces.js';
import { courses, mix, windowLight } from '../../preview-3d/carpentry.js';
import {piping,sheet} from '../../preview-3d/modelling.js';

function height(style,u,v) {
  const a=Math.abs(u),arch=Math.sqrt(Math.max(0,1-u*u));
  switch(style) {
    case 'barrel': return .443*arch-.033*v;
    case 'wave': return .21+.166*Math.cos(5*u+.616*v)+.049*v;
    case 'gable': return .462*(1-a);
    case 'wing': return .407*a*a+.041*(1-v);
    case 'arch': return .608*arch;
    case 'sail': return .17+.155*(1-u)+.178*v*u+.09*Math.cos(1.57*v);
    case 'slope': return .266+.241*u-.035*v;
    case 'folded': return .316*(1-Math.abs(2*a-1));
    case 'green': return .113*(1-a*a);
    default: return .037;
  }
}

// Flat roofs still have a fall towards a drain, metal coping, inset seams
// and a dark reveal between the cantilever and the passenger hall.
function seams(m,p,y,w,d,tone,r){
  const rail=p.kind==='viaduct'||p.kind==='cutting';
  const panel=rail?.291:.244;
  const n=Math.max(4,Math.round((w-2*r)/panel));
  const step=(w-2*r)/n,z=d*.5-.111;
  const lip=mix(tone,white,.471),shadow=mix(tone,navy,.54);
  surface(m,F.zinc,()=>{
    for(let i=0;i<n;i++){
      const x=(i-n/2)*step,X=x+step;
      const c=mix(tone,i%2?white:steel,.074+.061*(i%3));
      const band=(a,b,h,t,ink)=>m.quad([a,h,-z],[a,h,z],[b,t,z],[b,t,-z],ink);
      // A real standing seam has unequal folds. Leave the last ridge
      // open to the gutter on each end of the flat roof.
      if(p.lod){
        band(x,X-.024,y,y,c);
        band(X-.024,X,y,y+.014,lip);
      }else{
        band(x,x+.034,y+.022,y,shadow);
        band(x+.034,X-.028,y,y,c);
        band(X-.028,X,y,y+.022,lip);
      }
    }
    if(!rail)return;
    // Lift the centre sheet just enough to clear the ridge vent.
    const l=w*.5-.221;
    for(const a of sides){
      const at=(x,h,v)=>[x,y+h,v*a];
      m.quad(at(-l,.015,.137),at(l,.015,.137),at(l,.061,.137),at(-l,.061,.137),shadow);
      const A=at(-l-.033,.072,.183),B=at(l+.033,.072,.183);
      const C=at(l+.033,.107,0),D=at(-l-.033,.107,0);
      if(a>0)m.quad(A,B,C,D,shade(tone,1.114));
      else m.quad(B,A,D,C,shade(tone,.892));
      if(!p.lod){
        m.rod(...A,...B,.013,lip,5);
        for(let j=0;j<n;j++){
          const x=(2*j/(n-1)-1)*l;
          m.rod(...at(x,.014,.146),...at(x,.074,.157),.017,tone,4);
        }
      }
    }
    for(const a of sides){
      const x=(l+.028)*a;
      m.tri([x,y+.074,-.182],[x,y+.071,.182],[x,y+.104,0],lip);
      m.box(x,y+.043,0,.039,.058,.299,shadow);
    }
  });
}

function flat(m,p,y,w,d,tone) {
  const r=Math.min(.153,.16*d),edge=mix(tone,0x23334a,.45);
  const cap=p.has('steel')?0xaec1ca:mix(tone,cream,.54);
  surface(m,F.zinc,()=>courses(m,0,0,[
    [y-.124,w-.19,d-.123,r*.67,navy],[y-.071,w-.025,d-.034,r,edge],
    [y+.014,w,d,r,cap],[y+.046,w-.018,d-.018,r,tone],
    [y+.051,w-.102,d-.108,r*.83,tone],
  ],p.lod?1:3));
  if(d>.58&&w>1.21)seams(m,p,y+.055,w,d,tone,r);
  if(p.lod)return;
  for(const s of sides){
    m.box(0,y-.04,d*.499*s,w-r*2,.021,.028,s>0?0xffdf94:cap);
    m.box(0,y+.06,(d*.5-.096)*s,w-r*2,.019,.032,edge);
    if(d>.87&&w>1.55)surface(m,F.zinc,()=>{
      const side=w*.5-r;
      sheet(m,(u,v)=>[(2*u-1)*side,y+.042+.057*v,d*s*(.481-.013*v)],1,1,(_,v)=>v?cap:edge);
      piping(m,t=>[(2*t-1)*side,y+.103,d*s*.467],2,.014,cap,6);
      for(let i=-1;i<=1;i++){
        const x=i*side*.721;
        m.box(x,y-.108,s*(.5*d-.041),.441,.022,.037,navy);
        m.box(x,y-.116,s*(.5*d-.027),.373,.018,.026,0xffecbc);
      }
    });
  }
  const n=Math.max(4,Math.ceil(w/.267));
  if((p.kind==='viaduct'||p.kind==='cutting')&&d>1)surface(m,F.metal,()=>{
    // Open steel truss fastened between the boarding hall and fascia.
    for(const s of sides){
      const z=s*(d*.5-.063);
      m.box(0,y-.174,z,w-.306,.023,.037,edge);
      for(let j=0;j<n;j++){
        const point=i=>[(i/n-.5)*(w-.31),y-(i%2?.069:.174),z];
        m.rod(...point(j),...point(j+1),.014,cap,5);
      }
      for(const x of [-.351*w,0,.351*w])m.rod(x,y-.147,z,x,y-.147,s*.552,.023,steel,6);
    }
  });
  if(p.has('vents')&&w>1.8){
    const x=-.24*w;
    courses(m,x,-.109,[[y+.048,.68,.39,.06,edge],[y+.18,.594,.315,.04,steel]],2);
    for(let i=-2;i<=2;i++)m.box(x+i*.105,y+.193,-.11,.066,.027,.281,navy);
  }
}
function lantern(m,y,w,d,lod) {
  // A low rolled glass lantern in place of an opaque rooftop box.
  const n=lod?4:8,pt=(i,s)=>{
    const a=(i/n-.5)*2;
    return [w*.306*a,y+.075+.19*Math.sqrt(1-a*a),d*.24*s];
  };
  for(let i=0;i<n;i++){
    surface(m,F.glazing,()=>m.quad(pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1),i%2?0x69bece:glass));
    for(const s of sides){
      m.tri(pt(i,s),pt(i+1,s),[0,y+.072,s*d*.24],navy);
      if(!lod)m.rod(...pt(i,s),...pt(i+1,s),.015,white,5);
    }
    if(!lod&&i%2===0)m.rod(...pt(i,-1),...pt(i,1),.013,cream,5);
  }
  m.box(0,y+.061,0,.644*w,.06,.52*d,steel);
}

export function canopy(m,p,y,w,d,style=p.roof,tone=p.top) {
  const {lod,has}=p;
  const trim=shade(tone,.67),lip=mix(tone,white,.59);
  if(style==='flat'){
    flat(m,p,y,w,d,tone);
    if(has('skylight')&&d>.8)lantern(m,y,w,d,lod);
    return;
  }
  if(style==='dome') {
    surface(m,F.zinc,()=>m.lathe([[y-.121,0,0,navy],[y-.054,w*.493,d*.498,trim],[y+.01,w*.501,d*.5,tone],
      [y+.066,w*.491,d*.481,tone],[y+.221,w*.418,d*.411,tone],[y+.297,w*.347,d*.36,lip],
      [y+.398,w*.247,d*.245,tone],[y+.443,w*.147,d*.159,glass],[y+.456,0,0]],lod?12:26,true));
    if(!lod)for(let j=0;j<8;j++){
      const a=j*Math.PI/4,x=.5*w*Math.cos(a),z=.5*d*Math.sin(a);
      m.curve([[x,y+.04,z,.012,cream],[x*.852,y+.224,z*.852,.016],
        [x*.53,y+.395,z*.53,.012],[x*.28,y+.454,z*.28,.009]],5);
    }
    return;
  }
  if(style==='stepped') {
    for(let i=0;i<3;i++){
      const a=w-i*.431,b=d-i*.277,t=y+.143*i;
      courses(m,0,0,[[t-.119,a-.151,b-.117,.051,trim],[t-.03,a-.133,b-.105,.069,tone],
        [t+.021,a,b,.102,lip],[t+.042,a-.037,b-.037,.086,tone]],2);
      if(!lod){
        windowLight(m,0,t-.069,b*.5-.049,a-.301,.062,glass);
        for(let j=-2;j<=2;j++)m.box(j*(a-.35)*.25,t-.072,b*.5-.043,.026,.092,.026,tone);
      }
    }
    return;
  }
  // Loft a double-skinned roof. The thinner folded lip rolls under the
  // eaves, with seams running right down to the gutter on the sloped ends.
  const steps=style==='slope'?6:style==='gable'?8:style==='folded'?8:lod?8:18;
  const rows=style==='wave'||style==='sail'?5:1;
  const pt=(i,j,v=0,inset=0)=>{
    const a=i*2/steps-1,b=j*2/rows-1;
    const sweep=style==='wing'?1-.114*b:1;
    return [a*(w*.5-inset)*sweep,y+height(style,a,b)+v,(d*.5-inset)*b];
  };
  const cap=has('steel')?white:lip;
  const transparent=p.id==='chinatown'&&d>.8;
  const open=p.kind==='viaduct'||p.kind==='cutting'||d<.8;
  const foot=a=>[a[0],y-.184,a[2]];
  for(let i=0;i<steps;i++){
    for(let j=0;j<rows;j++){
      const skylight=transparent||has('skylight')&&i>=steps*.285&&i<steps*.715;
      const roof=skylight?i%2?0x74c5d2:0x639fb8:i%3?tone:shade(tone,1.06);
      surface(m,skylight?F.glazing:F.zinc,()=>m.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),roof));
      m.quad(pt(i,j,-.097,.039),pt(i+1,j,-.097,.039),pt(i+1,j+1,-.097,.039),pt(i,j+1,-.097,.039),trim);
      if(i%2===0&&(!lod||d>.87)){
        const a=pt(i,j,.006),b=pt(i,j+1,.006);
        // Highlight the rolled seam and use the darker side for the
        // rain channel. Both elevations see the lip over the glazing.
        if(!lod)m.rod(...a,...b,.014,cap,5);
        const k=pt(i+.114,j,.002),l=pt(i+.114,j+1,.002);
        m.quad(a,b,l,k,lod?cap:trim);
      }
      if(!i)for(const k of [0,steps]){
        m.quad(pt(k,j),pt(k,j,-.097,.039),pt(k,j+1,-.097,.039),pt(k,j+1),trim);
        const a=pt(k,j,-.091,.101),b=pt(k,j+1,-.091,.101);
        if(!open){
          m.quad(foot(a),foot(b),b,a,trim);
          if(!lod)m.rod(...foot(a),...foot(b),.018,cap,4);
        }
      }
    }
    for(const k of [0,rows]){
      m.quad(pt(i,k),pt(i,k,-.055),pt(i+1,k,-.055),pt(i+1,k),trim);
      m.quad(pt(i,k,-.055),pt(i,k,-.097,.039),pt(i+1,k,-.097,.039),pt(i+1,k,-.055),cap);
      if(!lod&&k===rows)m.rod(...pt(i,k,-.011),...pt(i+1,k,-.011),.013,cap,4);
      if(d>.8&&w>1.355){
        const c0=pt(i,k,-.031),c1=pt(i+1,k,-.031);
        const d0=pt(i,k,-.044),d1=pt(i+1,k,-.044);
        for(const q of [c0,c1,d0,d1])q[2]+=k?.005:-.005;
        m.quad(d0,d1,c1,c0,has('steel')?0xe7f6fe:mix(cap,cream,.56));
      }
      // A lightweight clerestory closes the gap between a lifting roof
      // and a horizontal wall. Keep the platforms beneath it open.
      if(open)continue;
      const a=pt(i,k,-.091,.101),b=pt(i+1,k,-.091,.101);
      surface(m,F.glazing,()=>m.quad(foot(a),foot(b),b,a,i%2?0x4993a4:0x375c76));
      if(!lod&&i%2===0)m.rod(...foot(a),...a,.016,cap,4);
    }
  }
  if(style==='green')for(let j=-3;j<=3;j++){
    const x=j*.342,v=y+.088-x*x*.057;
    m.ellipsoid(x,v,.004,.321,.134,.446,j%2?0x61a442:jade,7,4);
    if(lod)continue;
    for(const s of sides)rosette(m,x,v+.067,.25*s,.225,j%2?0x97bc3d:0x519648,5,.58,.31);
    if(j%2)blossom(m,x,v+.161,.27,.073,gold);
  }
}
