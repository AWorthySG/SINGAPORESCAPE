import { surface,finish as F } from '../../../preview-3d/surfaces.js';
import { jewel,orePiece,sheen,veinEdge } from './inclusions.js';
import {stoneAt,glint,crack} from './matrix.js';
import {tone} from './palette.js';
import {shade} from '../../creatures/shapes.js';
import {lance} from '../../../preview-3d/models/groves/foliage.js';

// Each exposure is a ridge between two faults. The veins are part of the
// surface all the way across the deposit, even when viewed from above.
const beds={
  // number of ridges, slope, proportion of bright rock, principal seam
  adamantite_rock:[4,.329,.78,1], granite_rock:[4,.374,.74,1],
  copper_rock:[4,.466,.78,1], gold_rock:[3,.242,.62,1],
  iron_rock:[4,.358,.72,1], jade_seam:[3,.381,.711,1],
  mithril_rock:[3,.287,.702,1], moonstone_vein:[4,.323,.606,1],
  obsidian_vein:[5,.657,.427,2], orichalcum_rock:[4,.463,.624,1],
  runite_rock:[3,.406,.77,1], silver_rock:[5,.441,.43,2],
  tin_rock:[4,.346,.578,1], quartz_rock:[3,.564,.54,1],
  gem_rock:[3,.481,.61,1], mandai_garnet_seam:[4,.251,.597,1],
  empyrean_lode:[4,.433,.586,1], laterite_rock:[4,.233,.624,1],
  brine_clay_seam:[4,.316,.754,1], eternal_lode:[4,.372,.426,1],
  clay_rock:[3,.212,1], limestone_rock:[3,.253,.87],
  sandstone_rock:[3,.261,.78], coal_rock:[5,.381,.624],
  river_clay_bank:[5,.343,.87], ochre_clay_bank:[4,.26,.81],
  celadon_clay_seam:[4,.501,.817], kaolin_seam:[3,.349,.844],
  shale_rock:[7,.671,.631], quartzite_rock:[6,.939,.823],
};
const split=(a,b,k,y=0)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+y,a[2]+(b[2]-a[2])*k];
function edge(m,a,b,c,d,top,lower,k){
  const p=split(a,c,.365,.003),q=split(b,d,.419,.003);
  m.tri(a,p,b,top);
  m.tri(p,q,b,lower);
  const r=split(a,c,.361,.006);
  if(k%3===1)m.tri(split(a,b,.119,.005),r,split(a,b,.584,.013),top);
}
// A bed of harder minerals has weathered out from the softer host. Follow
// the actual diagonal of each triangle so these ledges cannot float off it.
function bedding(m,a,b,c,d,sign,p,k,seed){
  const point=(u,v,h)=>{
    const p=split(a,c,Math.min(u,v));
    const q=u<v?d:b;
    for(let i=0;i<3;i++)p[i]+=(q[i]-a[i])*Math.abs(u-v);
    p[2]+=sign*h;
    return p;
  };
  for(let j=0;j<3;j++){
    const level=s=>.156+.316*j+.067*Math.sin(s*.89+j+seed*11)+.042*Math.cos(2.1*s+j);
    const l=level(k-1),r=level(k),t=.52+.256*Math.cos(j*8+k*17);
    const mid=point(t,(1-t)*l+t*r+.026,.009+j*.003);
    const start=point(0,l,.004),end=point(1,r,.004);
    m.tri(start,point(t,l*.56+r*.44-.117,.002),mid,p[0]);
    m.tri(mid,point(t,l*.56+r*.44-.117,.002),end,p[0]);
    m.tri(start,mid,point(t,(1-t)*l+t*r+.109,.003),p[2]);
    m.tri(mid,end,point(t,(1-t)*l+t*r+.109,.003),p[j===2?3:2]);
  }
}
function nugget(m,t,i,p,position,w,h,lod) {
  const [x,y,z]=position;
  const id=t.id;
  if(id==='brine_clay_seam'){
    m.ellipsoid(x,y,z,w,h,w,0xffe8c8,9,6);
    if(!lod)m.ellipsoid(x-w*.39,y+h*.751,z+w*.41,w*.287,w*.193,w*.287,0xfffdef,6,4);
    return;
  }
  const gem=id==='gem_rock';
  const crystal=gem||id==='empyrean_lode'||id==='mandai_garnet_seam';
  m.group(x,y-.026,z,.091*i,()=>{
    const c=gem?(i===0?tone('ocean'):i===1?tone('garnet'):tone('mint')):p;
    if(crystal){
      jewel(m,c,w,h*1.037,t.turn+i*.63,lod);
      if(!lod)glint(m,0,h*1.066,w*.719,.044);
    } else {
      orePiece(m,t,p,w,h,t.turn+i,lod);
      if(!lod&&id==='laterite_rock'){
        for(let j=-1;j<=1;j++)m.ellipsoid(j*w*.483,.685*h,w*(j?.459:.677),w*.15,h*.161,.009,p[0],6,3);
      }
      if(!lod&&i===0&&/gold|silver|mithril|runite|copper/.test(id))glint(m,.026,.729*h,.74*w,.038);
    }
  },1,.152+(i%2)*.12,crystal?-.279+.391*Math.cos(i*3.4):.129);
}

function outcrop(m,t,s,lod){
  const [count,grade,fraction,seam]=s;
  const {id,base,pigment,turn}=t;
  const h=t.h*(id==='quartzite_rock'?.958:id==='coal_rock'?.751:.872);
  const salt=id==='brine_clay_seam';
  const bright=seam!=null;
  const n=lod?6:13;
  const zWidth=.914/count;
  const run=id==='shale_rock'||id==='quartzite_rock';
  let front;
  for(let j=0;j<count;j++){
    const centre=j===seam;
    const z=(count*.5-j-.5)*zWidth;
    const side=2*z/.912;
    const host=id==='copper_rock'?tone('basalt'):id==='iron_rock'?tone('coal')
      :id==='quartz_rock'?tone('shale'):id==='sandstone_rock'?tone('biscuit'):base;
    const vein=centre&&id==='gem_rock'?tone('ocean'):centre&&salt?tone('biscuit'):pigment;
    const colours=centre||!bright?vein:host;
    const width=(.603+.022*Math.sin(j*19+turn))*(1-.221*side*side);
    const shift=(j===1?-.024:.016*Math.sin(7.1*j))-.039*side;
    const y0=(1-.492*side*side-.279*side+.059*Math.sin(j*3.484+turn))*(centre?.985:.94);
    const rows=[];
    for(let k=0;k<=n;k++){
      const x=k*2/n-1, v=Math.sin(k*4.337+j*1.234+turn*52.3);
      const offset=.019*v-.083*x+.052*Math.sin(x*4.417+turn*6.456)+.014*Math.cos(j*4.1+x*6.1);
      const X=x*width+shift;
      const fracture=.061*Math.sin(7.53*x+turn*3.509+j*2.113)+.039*v;
      const H=h*Math.max(.197,y0+x*grade*.537-.263*x*x-.234*Math.pow(x,6)+fracture);
      const Z=z+offset;
      const r=zWidth*(.526+.071*v)*(1-.138*x*x);
      const lip=centre?fraction*(.867+.228*Math.sin(turn*33+k*1.12)):.789;
      const bank=j===0?.32:.474;
      const slope=run?.079:.029;
      const row=[
        [X-slope,.025,Z+(j===0?1.58:1.151)*r],
        [X-.029,H*bank,Z+(j===0?1.356:1.229)*r],
        [X-.008,H*(.941-.211*lip),Z+.959*r],
        [X+.024,H*.982,Z+.792*r*lip],
        [X+.017,H*(1+.049*v),Z-.458*r*lip],
        [X+.034,H*.788,Z-.974*r],
        [X+.043,H*(j===count-1?.221:.716),Z-1.038*r],
        [X+slope,.037,Z-1.17*r]
      ];
      rows.push(row);
      if(k===0||k===n) {
        const mid=[X+(k?.065:-.045),H*.337,Z];
        for(let f=0;f<7;f++)m.tri(row[f],row[f+1],mid,colours[f===4?2:f===3?3:1]);
      }
      if(!k)continue;
      const prev=rows[k-1];
      // Keep the sides in the family of the vein. Bridge adjacent shelves
      // along their inner lips so a side view cannot see into the seam.
      const coloursAt=[host[0],host[1],colours[2],colours[3],colours[2],host[1],host[0]];
      if(front){
        const a=front[k-1][5],b=front[k][5],c=row[2],d=prev[2];
        const fill=centre?colours:host;
        m.tri(a,b,c,fill[1]);
        m.tri(a,c,d,fill[2]);
      }
      for(let f=0;f<7;f++){
        const a=prev[f],b=row[f],c=row[f+1],d=prev[f+1];
        const primary=coloursAt[f],fine=f===1||f===5;
        const accent=shade(primary,.842+.22*Math.abs(v));
        const material=centre&&f>=2&&f<=4?sheen(id):F.mineral;
        surface(m,material,()=>{
          m.tri(a,b,c,primary);
          m.tri(a,c,d,accent);
        });
        if(centre&&f===3)veinEdge(m,a,b,c,d,t,k,lod);
        if(lod)continue;
        if(f===3&&!centre){
          const top=v<-.518?colours[2]:colours[4];
          edge(m,a,b,d,c,top,colours[3],k);
          if(k%3===1)m.tri(split(a,d,.66,.005),split(a,d,.93,.006),split(b,c,.553,.008),top);
        }
        if(fine&&k%2===1)m.tri(a,b,split(c,b,.189,.005),host[2]);
        if((j===0&&f===1)||(j===count-1&&f===5)){
          surface(m,F.mineral,()=>bedding(m,a,b,c,d,j?-1:1,host,k,turn));
        }
        if((j===0||j===count-1)&&f===(j===0?1:5)){
          const v=j===0?1:-1;
          const line=(p,q,s)=>{
            const l=split(p,q,s);
            l[2]+=.004*v;
            return l;
          };
          m.tri(line(a,d,.867),line(b,c,.703),line(a,d,.611),host[2]);
          m.tri(line(b,c,.211),line(a,d,.147),line(b,c,.37),colours[0]);
        }
      }
      if(!lod&&centre){
        const a=prev[3],b=row[3];
        const tint=id==='copper_rock'?0x1cbd99:colours[4];
        if(k===7&&/silver|eternal/.test(id)) {
          const tip=rows[k][2];
          crack(m,[a,tip,[tip[0]-.127,tip[1]-.041,tip[2]+.165],[tip[0]-.198,tip[1]-.173,tip[2]+.289]],colours[4],.018);
        }
        if(id==='copper_rock')m.rod(...prev[4],...row[4],.011,tint,5);
        m.rod(...a,...b,id==='copper_rock'?.015:.006,tint,4);
        if(salt||id==='mandai_garnet_seam'||id==='empyrean_lode'){
          const rad=salt?.046:.084;
          nugget(m,t,k,pigment,split(a,b,.5,.02),rad,salt?.051:id==='empyrean_lode'?.132:.077,lod);
        }
      }
    }
    front=rows;
    if(centre&&!/brine|mandai|empyrean|eternal/.test(id)){
      const chunks=id==='gem_rock'?3:id==='laterite_rock'?5:id==='obsidian_vein'?4:id==='gold_rock'?2:1;
      for(let i=0;i<chunks;i++){
        const k=Math.round(n*(chunks===1?.574:.207+.56*i/(chunks-1)));
        const pt=rows[k][3];
        const gem=id==='gem_rock';
        const size=gem?i===1?.133:.094:chunks>3?.084:.121+.032*Math.sin(5.172+i*2.061);
        nugget(m,t,i,vein,pt,size,gem?i===1?.314:.201:id==='obsidian_vein'?.191:.153,lod);
        if(!lod&&gem){
          nugget(m,t,i,vein,split(rows[k-1][3],rows[k][2],.513),.057,.158,lod);
          nugget(m,t,(i+2)%3,vein,split(rows[k+1][3],rows[k][2],.471),.039,.112,lod);
        }
      }
    }
    if(centre&&id==='gold_rock'&&!lod){
      nugget(m,t,2,pigment,rows[9][5],.117,.147,lod);
      nugget(m,t,3,pigment,rows[6][2],.068,.107,lod);
    }
    if(centre&&id==='jade_seam'&&!lod){
      for(const k of [2,7]) {
        const [x,y,z]=rows[k][3];
        m.group(x,y-.021,z,0,()=>{
          m.ellipsoid(0,0,0,.091,.09,.036,host[2],10,5);
          const line=[];
          for(let u=0;u<17;u++){
            const v=u*.559,r=.066-u*.0035;
            line.push([r*Math.cos(v),r*Math.sin(v),.038-r*.192]);
          }
          crack(m,line,host[4],.006);
        },1,-.482);
      }
    }
    if(!bright&&(j===0||j===count-1)&&!run&&id!=='coal_rock'){
      const k=j?Math.floor(.36*n):Math.ceil(.64*n);
      nugget(m,t,j,pigment,rows[k][4],.106,.074,lod);
    }
    if(!lod&&(run||j===0))for(const k of [1,n-1]){
      const [x,y,z]=rows[k][0];
      if(!run){stoneAt(m,[x,.026,z+.007],.123,.119,.109,host,k+turn);continue;}
      for(let d=-1;d<=1;d++)m.group(x,y,z,d+.744*j,()=>lance(m,.037,.102,.094,.155,0x447630,0xa9bd27),1,0,d*.45);
    }
  }
}
export function ridges(m,t,lod) {
  const profile=beds[t.id];
  if(!profile)return false;
  m.group(0,0,0,.343+(.5-t.turn)*.49,()=>outcrop(m,t,profile,lod));
  return true;
}
