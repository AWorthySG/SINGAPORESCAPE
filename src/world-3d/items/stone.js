import {tau,sides,bead,badge,shade,pearl,night,slate,pale,wood,tone,seedOf} from './materials.js';

function point(r,y,angle,aspect=1){
  return [r*Math.cos(angle),y,aspect*r*Math.sin(angle)];
}
// Polished gemstones have a flat table, kite facets, girdle and pavilion.
// An irregular boulder and growing points identify an uncut mineral.
export function jewel(m,c,n=8,aspect=1){
  const row=(r,y,i)=>point(r,y,tau*i/n,aspect);
  for(let i=0;i<n;i++){
    const a=row(.254,.68,i),b=row(.254,.68,i+1);
    const l=row(.439,.442,i-.5),r=row(.439,.442,i+.5);
    const u=row(.449,.389,i),v=row(.449,.389,i+1);
    const d=row(.219,.158,i+.5);
    const t=i%3;
    m.tri(a,b,[0,.683,0],shade(c,1.471+t*.094));
    m.tri(a,l,r,shade(c,.79+t*.21));
    m.tri(a,r,b,shade(c,1.241+t*.216));
    m.tri(l,u,r,shade(c,1.312));
    m.tri(u,v,r,shade(c,1.105));
    m.tri(u,v,d,shade(c,.561+t*.357));
    m.tri(v,d,row(.218,.158,i+1.5),shade(c,1.391-t*.259));
    m.tri(d,row(.218,.158,i+1.5),[0,0,0],shade(c,.719+t*.403));
  }
  badge(m,-.227,.539,aspect*.302,.097,pearl);
}
export function spike(m,x,z,h,r,c,n=5,pitch=.12,roll=0){
  m.group(x,.09,z,Math.PI*.15,()=>{
    const low=shade(c,.661),light=shade(c,1.397);
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const p=point(r*.737,-.036,a),q=point(r*.737,-.036,b);
      const u=point(r,h*.689,a),v=point(r,h*.689,b);
      m.quad(p,q,v,u,[c,low,c,light][i%4]);
      m.tri(u,v,[r*.12,h,0],i%2?shade(c,1.638):shade(c,.927));
      m.tri(p,q,[0,-.037,0],low);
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
      m.ellipsoid(0,r*.697,0,r,r*(.882+.065*(seed%6)),r*.822,shade(base,.872+.11*i),5+(i+seed)%3,4);
      if(i===0&&ore){
        for(let k=0;k<6;k++){
          const angle=k*tau/6;
          const y=.414+.049*(k%3);
          m.group(.264*Math.sin(angle),y,.218*Math.cos(angle),angle,()=>{
            m.ellipsoid(0,0,0,.126,.143,.075,shade(c,.851+.236*(k%3)),5,3);
            m.ellipsoid(-.051,-.062,.092,.05,.041,.023,shade(c,1.486),5,3);
            m.sweep([[0,-.041,.039,.032,c],[.049,-.158,.087,.022],[.031,-.231,.061,.014]],4);
          },1,0,(k%3-1)*.52);
        }
        m.ellipsoid(.009,.685,0,.188,.099,.154,shade(c,1.122),5,3);
      }
    });
  }
  if(ore&&!dark)badge(m,.21,.654,.176,.084,shade(c,1.788));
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
  m.quad(...top,shade(c,1.35));
  m.quad(...base,shade(c,.556));
  m.group(0,.235,0,0,()=>badge(m,0,0,0,.104,shade(c,.65),seal),1,-Math.PI*.5);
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
