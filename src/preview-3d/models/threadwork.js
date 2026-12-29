// Fasteners, folded collars and hems follow the underlying garment in
// garmentShape, before the same tailoring pass fits both to the wearer.
import { sheet,piping,tint } from '../modelling.js';
import { surface,finish } from '../surfaces.js';
import { bead,brass,gleam,leather,sides,tau } from './figure.js';
import { inlay,crest,petal } from './etching.js';
import { blossom } from './garland.js';

const sections=[[.228,.304,.277],[.27,.351,.313],[.38,.41,.371],[.541,.456,.41],
  [.664,.479,.426],[.743,.474,.427,.062],[.776,.451,.41,.081],[.782,.413,.369,.082]];
function onCoat(a,y,k=.006,long=false){
  y=Math.min(.78,y);
  const j=y>=.782?7:Math.max(1,sections.findIndex(([h])=>h>=y));
  const [h,w,d,z=0]=sections[j-1],[v,r,b,f=0]=sections[j];
  const t=(y-h)/(v-h);
  const x=w+(r-w)*t,depth=d+(b-d)*t;
  return [Math.sin(a)*(k+(long?Math.max(x,.395):x)),y,
    Math.cos(a)*(k+(long?Math.max(depth,.357):depth))+z+(f-z)*t];
}

function scales(m,p){
  const n=m.coarse?14:22;
  // Only raise the exposed end. Where one row overlaps the next,
  // the shadow of its tip lies on the narrower, darker root.
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){
    const a=(i+(j%2)*.5)*tau/n;
    const at=(t,v)=>{
      const q=t*2-1,l=1-Math.abs(q)**1.24;
      return onCoat(a+q*3.134/n,.475+.071*j-v*(.059+.047*l),
        .004+.021*v+.009*v*l);
    };
    sheet(m,at,6,3,(t,v)=>tint(p.c,.818+.304*v+.191*Math.cos(t*3.45)+.09*Math.cos(a*11+j)),true);
    if(!m.coarse)piping(m,t=>at(t,1),6,.0036,p.shine,4);
  }
}
function diagonals(m,p){
  for(let i=0;i<2;i++){
    const a=t=>(t-.5)*2.314;
    const strap=(t,v,k=0)=>{
      const w=v*2-1;
      const y=.514+i*.118+.213*(t-.503)+.044*w-.044*t*t;
      return onCoat(a(t),y,.018+k+.011*(1-w*w));
    };
    surface(m,finish.leather,()=>{
      sheet(m,strap,30,6,(t,v)=>tint(i?p.shadow:leather,.843+.39*v));
      for(const h of [0,1])piping(m,t=>strap(t,h),30,.0073,tint(p.edge,.844),5);
      if(!m.coarse)for(let j=0;j<21;j++)piping(m,t=>strap((j+.102+.569*t)/21,.21,.003),2,.0039,p.edge,4);
    });
    const x=.44+i*.173;
    m.group(...strap(x,.5,.011),a(x),()=>{
      for(const d of sides){
        m.block(0,.055*d,.004,.143,.019,.031,p.edge,.006);
        m.block(d*.064,0,.004,.023,.115,.029,p.edge,.008);
      }
      m.rod(-.065,0,.023,.018,0,.029,.009,gleam);
      bead(m,.014,0,.019,.014,brass);
    },1,-.182,.224);
  }
}
function laces(m,p) {
  for(const d of sides) {
    const lapel=(u,v)=>onCoat(d*(.129+.127*v+.382*u**3),.402+.351*u,.015*(1+Math.sin(Math.PI*v)));
    sheet(m,lapel,19,5,p.shadow,d>0);
    piping(m,t=>lapel(t,1),20,.01,p.edge);
    for(let j=0;j<4;j++) {
      const h=.449+.054*j;
      const clasp=(t,b=0)=>onCoat(d*(.207-.417*t),h+.061*t,.042+b+.017*Math.sin(Math.PI*t));
      m.group(...clasp(0),d*.202,()=>m.ellipsoid(0,0,0,.023,.023,.009,p.edge,8,4));
      piping(m,t=>clasp(t,.003*d),9,.0095,0xeb9954);
    }
  }
}
function fasten(m,p,hide) {
  const studded=p.base==='studded_body';
  if(studded){
    surface(m,finish.metal,()=>{
      for(let i=0;i<16;i++)for(let j=0;j<3;j++){
        const a=(i+.5+j%2*.5)*tau/16,h=.468+j*.086;
        m.group(...onCoat(a,h),a,()=>{
          m.ellipsoid(0,0,0,.033,.031,.014,p.shadow,8,4);
          m.ellipsoid(0,.006,.008,.026,.026,.018,p.edge,8,4);
          if(!m.coarse)bead(m,-.009,.017,.023,.006,gleam);
        });
      }
    });
    return;
  }
  if(p.base==='leather_body')return laces(m,p);
  if(p.mark==='scales'||p.base.startsWith('aworthy_hide'))scales(m,p);
  if(!hide&&p.rank>1)return diagonals(m,p);
  const stand=(u,v)=>onCoat((u-.5)*.307,.421+.287*v,.037+.013*Math.sin(Math.PI*u));
  sheet(m,stand,7,9,p.shadow);
  for(const d of sides)piping(m,t=>stand(d<0?0:1,t),15,.007,p.edge);
  for(let j=0;j<3;j++){
    const y=.465+j*.099;
    const point=(t,h=0)=>onCoat(.255-.5*t,y+h,.057+.017*Math.sin(t*Math.PI));
    sheet(m,(u,v)=>point(u,(v-.5)*.038),11,3,hide?p.edge:leather,true);
    for(const d of sides)piping(m,t=>point(t,.018*d),9,.0053,hide?p.shine:p.edge,4);
    for(const u of [0,1])bead(m,...point(u),.018,p.edge);
    if(j===1)inlay(m,...point(.5),.047,p);
  }
}
export function jerkin(m,p,hide){
  fasten(m,p,hide);
  for(const d of sides){
    const pipe=(t,h)=>onCoat((.662+.276*t)*d,.416+.316*t,.014+h);
    piping(m,t=>pipe(t,0),14,.031,p.shadow);
    piping(m,t=>pipe(t,.027),14,.009,p.edge);
    m.group(...onCoat(d*1.037,.405,.056),d*1.037,()=>{
      m.block(0,0,0,.147,.161,.066,p.shadow,.02);
      m.block(0,.037,.037,.143,.067,.029,p.c,.012);
      m.rod(-.062,.002,.043,.062,.002,.043,.008,p.edge);
      bead(m,0,.01,.059,.015,p.edge);
    },1,0,-d*.126);
    if(hide&&p.rank>1)m.group(...onCoat(.496*d,.587,.028),d*.496,()=>crest(m,0,0,0,.062,p));
  }
}

function embroidery(m,p,at,n=6) {
  for(let j=0;j<n;j++){
    const [x,y,z]=at((j+.526)/n);
    m.group(x,y,z,Math.atan2(x,z),()=>{
      if(p.family==='dancewear'){
        for(let k=0;k<5;k++)petal(m,0,0,0,.009,.032,j%2?0xffe7a7:p.gem,tau*k/5+.4*j);
        bead(m,0,0,.007,.011,j%2?p.gem:p.edge);
      }else crest(m,0,0,.007,.028,p);
    },1,-.245);
  }
}
export function lapel(m,p,dance) {
  const ink=tint(p.c,.47);
  for(const d of sides){
    const fold=(t,v,k=0)=>{
      const y=.254+.506*t;
      const inset=.117+.611*(t-.489)**2+.36*t**5;
      const a=d*(inset+.265*v+.048*Math.sin(2*t+1)*v);
      const roll=.032*Math.sin(Math.PI*v);
      return onCoat(a,y,k+roll+.012+.038*t**6,!dance);
    };
    const edge=dance?p.edge:ink;
    sheet(m,fold,34,7,(t,v)=>tint(edge,.64+.54*Math.sin(2.99*v)),d>0);
    for(const v of [0,1])piping(m,t=>fold(t,v,.006),28,v?.0085:.015,v?p.edge:ink);
    piping(m,t=>fold(t,.096,.007),26,.0099,dance?0xffdba9:p.edge);
    if(!m.coarse)embroidery(m,p,t=>fold(t,.57,.006));
    // The front of each roll widens into a shallow collar at the neck.
    const facing=(t,v)=>{
      const a=d*(.469+2.676*t);
      const h=.044*Math.sin(2.626*t)+.041*t;
      return onCoat(a,.642+h+v*.061,.026+.024*v+.033*Math.sin(Math.PI*v));
    };
    sheet(m,facing,31,7,(u,v)=>tint(dance?p.edge:p.c,.795+.392*Math.sin(Math.PI*v)),d<0);
    for(const v of [0,1])piping(m,t=>facing(t,v),24,.01,v?p.edge:ink);
  }
  m.ellipsoid(0,.51,.423,.099,.087,.027,p.shadow,14,6);
  if(dance){
    for(const d of sides)for(let j=0;j<3;j++)petal(m,d*.042,.497,.445,.037,.148-.026*j,
      j%2?p.gem:p.edge,-d*(.829+.516*j));
    m.group(0,.511,.453,0,()=>blossom(m,p.gem,p.edge),.099,0,.182);
  }else{
    m.ellipsoid(0,.517,.451,.072,.074,.018,p.edge,12,5);
    m.ellipsoid(0,.517,.466,.065,.067,.012,p.shadow,12,5);
    crest(m,0,.52,.481,.056,p);
    for(let i=0;i<3;i++)bead(m,0,.414-i*.061,.418-i*.017,.017,p.gem);
  }
}
export function pleats(m,p){
  const dance=p.family==='dancewear',n=dance?13:10;
  const hanging=(t,v,d=0)=>{
    const a=tau*t,roll=n*a+.533*v;
    const curl=.021*Math.sin(roll)+.006*Math.cos(2*roll);
    const z=a+.064*v*v;
    const r=.415+d+.065*v*v+v*curl;
    const hem=dance?.213:.224;
    return [r*Math.sin(z),.334-v*hem+.009*Math.cos(roll)*v,.924*r*Math.cos(z)];
  };
  sheet(m,hanging,n*(m.coarse?5:10),7,(t,v)=>{
    const shade=.891+.117*Math.cos(tau*n*t+.431);
    return tint(dance&&Math.cos(t*tau*2+.38*v)>.921?p.edge:p.c,shade);
  },true);
  for(const h of [.881,1])piping(m,t=>hanging(t,h,.004),n*8,h===1?.012:.0056,p.edge);
  if(!m.coarse)for(let j=0;j<n;j++){
    const x=(j+.178)/n;
    piping(m,t=>hanging(x,t,.006),9,t=>t*.0053,p.shine,4);
    m.group(...hanging(x,.728,.006),tau*x,()=>{
      if(dance){
        for(let j=0;j<5;j++)petal(m,0,0,.009,.012,.048,p.gem,tau*j/5);
        bead(m,0,0,.021,.014,gleam);
      }else crest(m,0,0,.009,.038,p);
    },1,.346);
  }
}
