import {bead,brass,gold,gleam,ink,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {shade} from '../creatures/shapes.js';
import {sheet,piping} from '../../preview-3d/modelling.js';

const printed=new Set(['buns','tea','mee','spices','cloth','vase','toolbox']);
const rolled=new Set(['tea','parcels','bell','paddle','wok','palette','satay','tarik','cakes','soup','wrench','toolbox','beam']);
const kitchen=new Set(['buns','tea','mee','wok','palette','satay','tarik','cakes','soup']);
const whites=new Set(['wok','tarik','palette','cakes']);
function motif(m,point,n,c,centre,scale){
  // One continuous scalloped rosette. The design wraps with the fabric
  // so it stays flush when a sleeve turns towards the viewer.
  const pos=(u,v)=>{
    const a=u*tau;
    const r=scale*(.692+.299*Math.cos(a*n))*(.208+.792*v);
    return point(Math.sin(a)*r,Math.cos(a)*r);
  };
  sheet(m,pos,n*4,2,(u,v)=>shade(c,v===1?1.194:.874));
  sheet(m,(u,v)=>point(scale*.205*(2*u-1),scale*.205*(2*v-1)),2,2,centre);
}

export function portShirt(m,s,polar){
  const {id,trade:k,trim,cloth:c}=s;
  const print=printed.has(k),apron=kitchen.has(k);
  if(print&&!m.coarse){
    for(let j=0;j<4;j++)for(let i=0;i<15;i++){
      const a=((i+.5*(j%2))/15-.5)*tau;
      if(Math.abs(a)<(apron?1.17:.422))continue;
      const y=.308+j*.099;
      motif(m,(u,v)=>polar(a+u*2.53,y+v,.012),i%2?6:5,
        k==='buns'?0xffdfdb:k==='mee'?0xf9988e:shade(c,1.526),gold,.041);
    }
  }
  if(k==='cakes'&&!m.coarse){
    for(let j=0;j<4;j++)sheet(m,(u,v)=>polar(u*tau,.301+.104*j+.026*v,.014),30,2,0xffc5a6);
    for(let j=0;j<20;j++)sheet(m,(u,v)=>polar((j+.325*u)*tau/20,.266+.407*v,.016),2,5,pearl);
  }
  if(s.cap==='scarf'||s.extra==='scarf')return;
  // Two independent points with a raised underside and rolled seam.
  const buttoned=k==='cable'||k==='wrench'||k==='beam'||k==='ingot';
  const lapel=whites.has(k)||buttoned?0xffedd3:k==='satay'?shade(c,1.213):shade(c,1.18);
  const edge=buttoned?0x9d6349:shade(lapel,.693);
  for(const d of sides){
    const point=(u,v,r=0)=>{
      const a=.029+.866*u*(1-v)+.437*v;
      const y=.696+.071*u-.112*v+.046*u*u*(1-v);
      return polar(d*a,y,.009+.018*Math.sin(u*Math.PI)+.024*v+r);
    };
    sheet(m,(u,v)=>point(u,v,-.01),8,4,edge,d>0);
    sheet(m,point,8,4,(u,v)=>shade(lapel,.82+.222*u+.096*v),d>0);
    if(!m.coarse){
      piping(m,t=>point(1,t,.001),6,.0046,edge,4);
      if(buttoned)bead(m,...point(.523,.762,.007),.012,gold);
    }
  }
  if(!apron&&k!=='paddle'&&s.extra!=='brocade'){
    for(let j=0;j<3;j++)bead(m,...polar(.039,.66-.058*j,.005),.012,buttoned?gold:trim);
  }
  if(buttoned){
    const tag=(u,v)=>polar(.428+.397*u,.554+.066*v,.029);
    sheet(m,tag,6,2,ink);
    sheet(m,(u,v)=>polar(.461+.276*u,.579+.017*v,.033),4,2,gleam);
  }
  if(id==='batam_guide'){
    for(const d of sides)piping(m,t=>polar(d*(.09+t*.277),.681-.291*t,.017),9,.013,ink);
  }
}
function upperPattern(m,s,start,end,c){
  const [x,y,z]=start,[a,b,g]=end;
  const dx=a-x,dy=b-y,dz=g-z;
  const yaw=Math.atan2(dx,dz),pitch=Math.atan2(Math.hypot(dx,dz),dy);
  const h=Math.hypot(dx,dy,dz);
  m.group(x,y,z,yaw,()=>{
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const v=(.056+j*.379)*h;
      const t=tau*(i+j*.47)/7;
      const at=(u,w)=>{
        const r=(j?.121:.129)-.06*w;
        return [Math.sin(t+u*8)*r,v+w,Math.cos(t+u*8)*r];
      };
      if(s.trade==='cakes')sheet(m,(u,w)=>at((u-.5)*.04,(w-.5)*.042),4,2,pearl);
      else motif(m,at,j?5:4,c,gleam,.035);
    }
  },1,pitch);
}

// The cuff, elbow and wrist use the same moving pivots as the carried
// object. The upper sleeve stops at the turn of the elbow.
export function portSleeve(m,s,guard,start,elbow,hand){
  const {cloth:c,trim,trade:k}=s;
  const short=rolled.has(k)&&k!=='beam',garden=printed.has(k);
  const denim=k==='cable'||k==='wrench',twill=k==='ingot'||k==='beam'||k==='parcel';
  const col=whites.has(k)?pearl:denim?0x214780:c;
  const rolledEdge=guard?0xf1ac47:denim?0xffedab:short?shade(col,.823):garden?shade(col,1.317):trim;
  const dark=shade(col,.597),light=shade(col,1.108);
  const lerp=(a,b)=>(t,r,shade)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2]),r,shade];
  const top=lerp(start,elbow),low=lerp(elbow,hand);
  const n=m.coarse?7:12;
  surface(m,finish.cloth,()=>{
    m.sweep([top(-.33,.037,dark),top(-.231,.091,col),top(-.07,.119,light),
      top(.189,.121,col),top(.451,.111,col),top(.548,.103,dark),top(.617,.117,light),
      top(.689,.113,rolledEdge),top(.793,.114,rolledEdge),
      top(.839,.111,shade(rolledEdge,.662)),top(.916,.099,col),top(1,.086,col)],n,true);
    if(!m.coarse&&(garden||k==='cakes'))upperPattern(m,s,start,elbow,k==='buns'?0xfadad6:k==='mee'?0xf39386:
      k==='vase'?0xfdaaab:pearl);
    m.ellipsoid(...elbow,.094,.094,.097,col,n,m.coarse?4:6);
    if(short){
      m.sweep([low(-.009,.088,dark),low(.087,.099,col),low(.137,.1,light),
        low(.207,.089,dark),low(.264,.1,light),low(.322,.098,col),low(.36,.075,dark)],n,true);
    }
  });
  if(guard||twill){
    const leatherwork=guard||k==='ingot';
    const hide=leatherwork?0x6d3429:shade(c,.821),strap=leatherwork?brass:trim;
    surface(m,leatherwork?finish.leather:finish.cloth,()=>{
      m.sweep([low(.039,.086,ink),low(.131,.096,strap),low(.223,.097,hide),
        low(.374,.093,hide),low(.579,.08,hide),low(.63,.081,strap),low(.678,.081,strap),
        low(.726,.077,leatherwork?gold:col),low(.766,.074,hide),low(.853,.065,ink)],n,true);
    });
    if(!m.coarse&&guard){
      for(const v of [.259,.531]){
        const a=low(v).slice(0,3);
        bead(m,a[0],a[1]+.075,a[2]+.018,.014,gold);
      }
    }
  }else if(!short){
    surface(m,finish.cloth,()=>m.sweep([low(.04,.088,dark),low(.233,.1,col),
      low(.474,.09,col),low(.547,.102,light),low(.618,.092,dark),
      low(.675,.091,rolledEdge),low(.771,.087,rolledEdge),low(.82,.074,dark)],n,true));
  }
  surface(m,finish.skin,()=>m.sweep([low(short?.287:.653,short?.076:.062,shade(s.skin,.737)),
    low(.821,.065,s.skin),low(1,.059,s.skin)],n,true));
}
