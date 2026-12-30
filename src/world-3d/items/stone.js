import {mix} from '../../preview-3d/carpentry.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {tau,sides,bead,badge,shade,pearl,night,slate,pale,wood,tone,seedOf} from './materials.js';

function point(r,y,angle,aspect=1){
  return [r*Math.cos(angle),y,aspect*r*Math.sin(angle)];
}
// Polished gemstones have a flat table, kite facets, girdle and pavilion.
// An irregular boulder and growing points identify an uncut mineral.
export function jewel(m,c,n=8,aspect=1){
  const row=(r,y,i)=>point(r,y,tau*i/n,aspect);
  const glint=mix(c,0xf5fdff,.657),fire=mix(c,0xffefb8,.53),deep=shade(c,.522);
  // Cut the star facets into the table and alternate the pavilion cuts
  // around a thin girdle. Reflections are attached to the actual facets.
  surface(m,finish.crystal,()=>{
    for(let i=0;i<n;i++){
      const a=row(.228,.68,i),b=row(.228,.68,i+1);
      const t=row(.306,.602,i+.5),s=row(.306,.602,i-.5);
      const u=row(.442,.44,i),v=row(.442,.44,i+1),l=row(.445,.413,i),r=row(.445,.413,i+1);
      const d=row(.272,.208,i+.5),e=row(.272,.208,i-.5);
      const tint=.92+.273*Math.sin(i*4.71+.35);
      m.tri(b,a,[0,.68,0],mix(c,0xb9edff,.211+.193*Math.cos(i*tau/n)));
      m.tri(a,b,t,i%3===0?glint:shade(c,tint+.31));
      m.tri(s,a,u,shade(c,tint-.184));
      m.tri(u,a,t,i%4===1?fire:shade(c,tint+.173));
      m.tri(t,v,u,i%4===3?glint:shade(c,1.506-.354*Math.sin(i*2.01)));
      m.quad(u,v,r,l,mix(c,0xf3fffd,i%2?.56:.17));
      m.tri(l,r,d,shade(c,1.29-.521*Math.cos(i*3.19)));
      m.tri(l,d,e,i%3===0?glint:deep);
      m.tri(e,d,[0,0,0],i%2?shade(c,1.34):shade(c,.716));
    }
  });
}
export function spike(m,x,z,h,r,c,n=5,pitch=.12,roll=0){
  m.group(x,.09,z,Math.PI*.15,()=>{
    const low=shade(c,.661),light=shade(c,1.397);
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const p=point(r*.737,-.036,a),q=point(r*.737,-.036,b);
      const u=point(r,h*(.672+.061*Math.cos(a)),a),v=point(r,h*(.672+.061*Math.cos(b)),b);
      m.quad(p,q,v,u,[c,low,c,light][i%4]);
      m.tri(u,v,[r*.12,h,0],i%2?shade(c,1.638):shade(c,.927));
      m.tri(p,q,[0,-.037,0],low);
      m.curve([[...q,.004,low],[...v,.007,shade(c,1.344)],[r*.12,h,0,.001,pearl]],4);
      if(i%3===0)m.tri(p,u,[.79*u[0]+.21*v[0],u[1],.79*u[2]+.21*v[2]],shade(c,1.44));
    }
  },1,pitch,roll);
}
export function crystal(m,id,c=tone(id),fragment=false){
  const s=seedOf(id);
  const count=fragment?1:2+s%4;
  const h=fragment?.59:.842;
  m.ellipsoid(0,.111,0,.382,.162,.327,shade(c,.64),7,4);
  spike(m,0,-.093,h,.176,c,5+s%4,.027,(s%9-4)*.047);
  for(let j=0;j<count;j++){
    const a=j*tau/count;
    m.group(0,0,0,a,()=>spike(m,0,.168,h*(.57+.088*((s+j)%3)),.119,shade(c,.75+.189*j),5,.498));
  }
  badge(m,-.122,h*.714,.119,.088,pearl);
}
export function ore(m,id,c=tone(id),fragment=false) {
  const seed=seedOf(id),ore=/ore|cassiterite|coal|malachite/.test(id),dark=id.includes('coal');
  const base=ore?dark?night:shade(slate,.74+(seed%8)*.043):shade(c,.922);
  for(let i=0;i<(fragment?2:4);i++){
    const a=i*2.289+seed%13;
    const x=i?Math.sin(a)*.326:0,z=i?Math.cos(a)*.243:0;
    const r=i?.179+.023*((seed+i)%3):.391;
    m.group(x,.021,z,a,()=>{
      const bed=roughStone(m,r,seed+i,shade(base,.872+.11*i),i?7:12);
      if(ore&&(!i||!fragment))surface(m,dark?finish.stone:finish.metal,()=>{
        lode(m,bed,r,c,dark,seed+i);
      });
      if(!fragment)for(let j=0;j<3;j++){
        const a=2.094*j-i;
        m.group(0,0,0,a,()=>m.ellipsoid(.097*r,r*.367,.764*r,r*.214,r*.083,r*.17,
          shade(base,.811+j*.132),6,4));
      }
    });
  }
}

function lode(m,bed,r,c,dark,seed){
  // Anchor every vein on the real stratum. The original loose nuggets
  // could hang in midair next to an unusually narrow ore sample.
  const n=bed[0].length,small=n<10;
  const low=shade(c,dark?.59:.46),mid=shade(c,1.084);
  const high=dark?shade(c,1.388):mix(c,0xfff6cc,.347);
  const at=(k,j)=>bed[k][(n+j)%n];
  const mixPt=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  const cast=(pt,f)=>[pt[0]*(1+f),pt[1]*(1+f*.66),pt[2]*(1+f)];
  const chip=(p,r,a,t)=>{
    const q=shade(c,.815+.111*t);
    m.group(...p,a,()=>{
      m.lathe([[-1.23,0,0,low],[-.748,.69,.55,low,0,0,-.177],
        [-.289,.941,.67,q,.16,0,.098],[.423,.936,.584,mid,.037,0,-.167],
        [.852+.094*t,.569,.405,high,-.082,0,.167],
        [.897+.094*t,0,0,q,-.176,0,.361]],4+t%3);
    },r,.417+.233*t,-.386+.214*t);
  };
  for(let j=0;j<(small?2:5);j++){
    let col=(seed%n)+Math.floor(j*(small?3.74:2.381));
    const vein=[];
    for(let k=1;k<5;k++){
      if(k===3)col+=(seed+j)%2?1:-1;
      const a=at(k,col),next=at(k,col+1);
      const centre=cast(a,.011);
      const t=(seed+j+k)%4;
      vein.push([...centre,r*(k===1?.019:k===4?.031:.051+.009*t),t===0?high:mid]);
      if(k===1||small&&k===3)continue;
      const lower=at(k-1,col),end=at(k-1,col+1);
      const q=mixPt(a,next,.28+.082*t);
      const corners=[cast(mixPt(a,lower,.623),.003),cast(mixPt(q,end,.353),.009),
        cast(mixPt(q,next,.03),.012),cast(a,.025),cast(mixPt(a,at(k,col-1),.268),.014)];
      const peak=cast(mixPt(q,lower,.187),.057+.036*t);
      for(let z=0;z<5;z++){
        const p=corners[z],b=corners[(z+1)%5];
        m.tri(p,b,peak,z===2?high:z===3?mid:z===0?low:shade(c,.831+.145*t));
        m.tri(b,p,mixPt(a,lower,.181),low);
      }
      if(small?k===4:k!==4||j%2===0){
        const exposed=mixPt(a,next,.17+.13*t);
        const z=col*tau/n;
        chip(exposed,r*(k===4?.249:.203+.036*t),z+t*.521,t);
        if(!small&&k>2)chip(mixPt(exposed,end,.418),r*.117,z+1.472,(t+1)%4);
      }
      if(!small)m.sweep([[...peak,.01,high],[...cast(mixPt(a,next,.563),.024),.008,mid],
        [...cast(next,.013),.002,low]],4,true);
    }
    m.sweep(vein,5,true);
  }
  if(!small){
    chip(mixPt(at(5,0),at(4,3),.28),r*.266,seed%83,seed%4);
    for(let j=0;j<4;j++){
      const k=1+(j+seed)%3,h=j*3+seed%n;
      const p=mixPt(at(k,h),at(k+1,h+1),.456);
      chip(p,r*.211,j*1.217,(j+seed)%4);
      chip(mixPt(p,at(k+1,h),.419),r*.168,j*2.143,(j+2+seed)%4);
    }
  }
}
export function ingot(m,c,seal=4,single=false){
  if(single)return bar(m,c,seal);
  for(const d of sides)m.group(0,0,.211*d,-.094,()=>bar(m,shade(c,.907+d*.073),seal));
  m.group(-.036,.224,-.015,.257,()=>bar(m,c,seal));
}
function bar(m,c,seal){
  const edge=(x,y,z)=>[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];
  const base=edge(.459,.008,.192),heel=edge(.478,.033,.205),rim=edge(.404,.211,.149),top=edge(.379,.236,.126);
  for(let i=0;i<4;i++){
    const n=(i+1)%4;
    m.quad(base[i],base[n],heel[n],heel[i],shade(c,.55));
    m.quad(heel[i],heel[n],rim[n],rim[i],shade(c,i%2?.817:1.083));
    m.quad(rim[i],rim[n],top[n],top[i],shade(c,1.698));
  }
  m.quad(...top.reverse(),shade(c,1.259));
  m.quad(...base,shade(c,.556));
  m.group(0,.238,0,0,()=>{
    m.frustum(0,0,0,.112,.107,.006,shade(c,.592),12);
    m.frustum(0,.003,0,.096,.095,.006,shade(c,1.113),12);
    m.group(0,.007,0,0,()=>badge(m,0,0,0,.084,shade(c,.651),seal),1,-Math.PI*.5);
    for(const d of sides)for(let j=0;j<4;j++)m.rod(d*(.188+.033*j),.004,-.047,
      d*(.188+.033*j),.004,j%2?.027:.056,.006,shade(c,.651),5);
  });
  m.tri([-.321,.216,.147],[-.211,.216,.147],[-.372,.043,.207],shade(c,1.438));
}
export function ash(m,id,c){
  const seed=seedOf(id);
  m.ellipsoid(0,.121,0,.451,.154,.332,0x635874,7,4);
  m.ellipsoid(.039,.232,-.045,.303,.179,.241,0x887987,7,4);
  for(let i=0;i<7;i++)m.group(0,0,0,i*2.693,()=>{
    m.ellipsoid(.051,.183,.257,.118,.089,.051,night,6,3);
    if(id!=='fine_ash')bead(m,.067,.202,.31,.031,c);
  });
  for(let i=0;i<4;i++)m.rod(-.23,.251,.097*i-.187,.259,.263+(i%2)*.093,.103*i-.215,.041,i%2?slate:night,6);
  if(id!=='fine_ash')for(const d of sides)badge(m,.15*d,.526+(seed%4)*.081,.099*d,.073,d>0?c:pale);
}
export function tablet(m,id,c) {
  const seed=seedOf(id),tile=/tile|clay|brick|kaolin/.test(id);
  const dark=shade(c,.698);
  if(tile){
    for(let j=0;j<2+(seed%2);j++)m.group(.029*j,.097+.195*j,0,.275*j,()=>{
      m.block(0,0,0,.726,.193,.493,shade(c,.946+.097*j),.051);
      m.box(.028,.076,.228,.577,.022,.019,shade(c,1.355));
    });
    return;
  }
  m.lathe([[0,0,0,dark],[.013,.282,.271,dark],[.116,.369,.357,c],[.229,.326,.303,c],[.256,.21,.221,pale]],10);
  for(const d of sides)m.group(0,0,d*.281,0,()=>{
    m.curve([[-.203,.146,0,.033,wood],[0,.371,0,.041],[.203,.146,0,.033]]);
  });
  m.ellipsoid(0,.251,0,.238,.14,.238,shade(c,1.261),9,4);
  for(let i=0;i<4;i++)m.ellipsoid(.182*Math.sin(i*1.66),.329,.154*Math.cos(i*1.66),.07,.061,.058,shade(c,.838),6,3);
}

function roughStone(m,r,seed,c,n){
  // Offset strata and uneven crowns keep the rock face from resembling
  // a regular jewel. Adjacent facets always meet at the same coordinates.
  const rows=[[-.038,.584],[.29,.941],[.871,1],[1.331,.792],[1.589,.372],[1.609,0]];
  let previous;
  const bed=[];
  for(const [i,[height,radius]] of rows.entries()){
    const ring=[];
    for(let j=0;j<n;j++){
      const a=j*tau/n+.119*Math.sin(i*3.944+seed);
      const rock=r*radius*(1+.126*Math.cos(37*a+seed+i));
      ring.push([Math.sin(a)*rock+r*.093*Math.cos(i+seed),r*height+.174*rock*Math.cos(a+seed),
        Math.cos(a)*rock*.852]);
    }
    if(previous)for(let j=0;j<n;j++){
      const t=(j+1)%n;
      const shadeA=shade(c,.722+.093*i+.033*((j+seed)%5));
      m.tri(previous[j],previous[t],ring[t],shadeA);
      if(radius)m.tri(previous[j],ring[t],ring[j],shade(shadeA,.967));
    }
    if(i===0)for(let j=0;j<n;j++)m.tri(ring[(j+1)%n],ring[j],[0,-.048*r,0],shade(c,.71));
    previous=ring;
    bed.push(ring);
  }
  return bed;
}

export function coins(m){
  const mint=0xe49b1e,rim=0xffde6a,deep=0xb76413;
  for(let i=0;i<3;i++){
    const x=i===0?-.216:.19,z=i===0?.096:i===1?-.16:.26;
    const height=[7,5,3][i];
    for(let j=0;j<height;j++){
      const y=j*.054+.027;
      m.group(x+.011*Math.cos(j*4),y,z+.014*Math.sin(j*2),.49*j+i*.86,()=>{
        m.lathe([[-.027,0,0,mint],[-.027,.177,.177,deep],[-.022,.191,.191,rim],
          [-.016,.197,.197,mint],[.012,.197,.197,rim],[.022,.194,.194,rim],
          [.027,.18,.18,mint],[.018,.162,.162,mint],[.018,0,0,mint]],24,true);
        // Reed the exposed rim with two faces per ridge.
        for(let k=0;k<24;k++){
          const a=k*tau/24;
          const pt=(a,y)=>[Math.sin(a)*.198,y,Math.cos(a)*.198];
          m.quad(pt(a,-.012),pt(a+.041,-.012),pt(a+.041,.01),pt(a,.01),deep);
        }
        if(j+1!==height)return;
        for(let k=0;k<14;k++){
          const a=k*tau/14;
          m.ellipsoid(Math.sin(a)*.142,.023,Math.cos(a)*.142,.009,.005,.009,rim,6,3);
        }
        m.group(0,.023,0,0,()=>badge(m,0,0,0,.112,rim,5),1,-1.571);
      });
    }
  }
}
