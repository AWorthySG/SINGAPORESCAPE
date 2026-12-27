import {eye,cheek,shade,smile,pearl,rose,dark,gold,sides} from './shapes.js';
import {leaf} from '../field/details.js';
import {bead} from '../../preview-3d/models/figure.js';
export {crab,bug} from './pinchers.js';
export {serpent,reptile} from './scales.js';

export function slime(m,p) {
  const {t,hit,step,key}=p;
  const marsh=key==='swamp_slime',c=marsh?0x42bb39:p.c;
  const body=.59+.03*Math.sin(t*5)+.125*Math.abs(step)-.12*hit;
  const r=.456-.539*(body-.59);
  m.lathe([[.009,0,0,shade(c,.57)],[.023,r*.737,r*.746,shade(c,.83)],
    [body*.129,r*.942,r*.929,c],[body*.32,r,r,c],[body*.514,r*.944,r*.92,c],
    [body*.789,r*.721,r*.697,c,-.017],[body*.925,r*.523,r*.51,c,-.041],
    [body,r*.26,r*.25,shade(c,1.236),-.048],[body+.049,.061,.056,, -.092,0,.017],
    [body+.104,0,0,,-.149,0,.085]],20,true);
  for (const d of sides) {
    eye(m,.153*d,body*.462,r*.887,.064);
    cheek(m,.222*d,body*.329,r*.866,.059);
  }
  smile(m,0,body*.288,r*.996,.056,.014);
  m.ellipsoid(-.125,body*.788,r*.612-.013,.061,.045,.038,0xfff9c3,10,5);
  bead(m,-.211,body*.701,r*.606,.026,pearl);
  if(marsh){
    leaf(m,.045,body+.038,-.105,1.067,.17,0x408420,.471);
    leaf(m,.045,body+.038,-.105,-1.58,.212,0x9dd235,.614);
    if(!m.coarse)for(let i=0;i<11;i++){
      const a=i*2.401,radius=r*(.945-.012*(i%3));
      const x=Math.sin(a)*radius,z=Math.cos(a)*radius,y=body*(.22+.204*(i%2));
      if(z>.21)continue;
      bead(m,x,y,z,.029+.012*(i%3),i%2?0x9ee94b:0x19b77f);
    }
  }
}

// The shark's spine sweeps horizontally. A dolphin uses a vertical stroke
// with horizontal flukes, so their turns and tail silhouettes stay distinct.
export function swimmer(m,p) {
  const {t,hit,key}=p;
  const shark=key==='reef_shark';
  const c=shark?0x3075b1:0xff83a1,fin=shark?0x1e4c8b:0xee598c;
  const trim=shark?0xfff9e6:0xffe0d5;
  const y=.448+.072*Math.sin(t*4)-.093*hit;
  const wiggle=Math.sin(t*9)*.196;
  const tx=shark?wiggle:0,ty=shark?0:wiggle;
  m.group(0,y,.193*hit,0,()=>{
    m.curve([[tx,ty,-.628,.047,fin],[tx*.461,ty*.533,-.432,.105,c],[0,0,-.218,.188],
      [0,0,.061,.24],[0,.013,.269,.214],[0,.027,.426,.138],[0,.013,.519,.027]],12);
    m.ellipsoid(0,-.113,.12,.21,.14,.367,trim,13,7);
    m.sweep([[0,.139,.03,.107,c],[0,.282,-.082,.069,fin],[0,.436,-.149,.004]],8);
    for(const d of sides){
      m.group(d*.14,-.038,.054,-d*.147,()=>{
        m.sweep([[0,0,.018,.082,c],[d*.157,-.039,-.051,.073],[d*.28,-.094,-.144,.034,fin],
          [d*.327,-.114,-.239,.002]],7);
      },1,0,d*.14*Math.sin(t*6));
      m.group(tx,ty,-.593,0,()=>{
        const len=shark?(d>0?.329:.242):.283;
        m.sweep([[0,0,.053,.057,c],[0,d*.097,-.039,.078,fin],[0,d*len*.776,-.096,.044],
          [0,d*len,-.173,.003]],8);
      },1,0,shark?.12*wiggle:1.571);
      eye(m,.151*d,.058,.389,shark?.043:.049,shark);
      if(shark){
        for(let j=0;j<3;j++)m.rod(.232*d,.044,.092-j*.054,.235*d,-.041,.079-j*.058,.009,fin,5);
      }else cheek(m,d*.162,-.006,.381,.045);
    }
    if(shark){
      m.ellipsoid(0,-.056,.413,.159,.066+hit*.043,.081,dark,12,6);
      for(let j=-2;j<=2;j++) {
        const q=1-.041*j*j;
        m.frustum(j*.052,-.038+hit*.019,.499*q+.008*(j*j),0,.028,.069,pearl,6);
      }
      m.group(0,-.126,.317,0,()=>{
        m.ellipsoid(0,0,.066,.156,.056,.126,trim,10,6);
        for(let j=-1;j<2;j++)m.frustum(.058*j,.044,.109,.021,0,.045,pearl,6);
      },1,.555*hit);
    }else{
      m.ellipsoid(0,-.013,.456,.096,.054,.21,c,12,7);
      m.ellipsoid(0,-.057,.471,.089,.036,.173,trim,11,6);
      for(const d of sides)m.curve([[.134*d,-.034,.392,.011,0xa83960],[.092*d,-.056,.467,.009],[.042*d,-.043,.622,.006]],6);
    }
  },1,.172*Math.sin(t*3)+.177*hit);
}
export function jelly(m,p) {
  const {t,hit,key}=p;
  const moon=key==='moon_jellyfish',lantern=key==='parade_lantern';
  const peach=p.art==='wildform_moon_jellyfish';
  const c=lantern?p.c:peach?0xf67867:moon?0x946bdd:0x3673ed;
  const k=lantern?gold:peach?0xffd486:moon?0xe8b6f9:0x5bdfff;
  const f=Math.sin(t*4),y=.804+.073*f-.194*hit;
  const rim=lantern?gold:moon?0xf18cc6:0x915df7;
  const skirt=.373-.023*f;
  m.group(0,y,.155*hit,0,()=>{
    m.lathe([[-.086,0,0,c],[-.05,skirt,skirt,c],[.052,skirt*.969,skirt*.969],
      [.158,skirt*.852,skirt*.852,shade(c,1.229)],[.246,.198,.198],[.295,.113,.113,k],[.31,0,0]],18,true);
    for(let i=0;i<12;i++){
      const a=i*.523599,u=Math.sin(a),v=Math.cos(a);
      m.ellipsoid(skirt*.813*u,-.041,skirt*.813*v,.108,.082,.105,i%2?c:shade(c,1.164),8,5);
      if(!m.coarse)bead(m,u*skirt*.857,-.099,v*skirt*.857,.035,k);
      if(!moon||i%2===0)m.curve([[u*.087,.289,v*.087,.014,k],[u*.236,.218,v*.236,.012],
        [u*.335,.101,v*.335,.009],[u*skirt,.003,v*skirt,.014]],5);
    }
    const n=moon?7:9;
    for(let j=0;j<n;j++){
      const a=j*6.2832/n,x=.219*Math.sin(a),z=.206*Math.cos(a);
      const radius=moon?.072:j%2?.042:.025;
      const length=moon?.351+.061*(j%2):.439+.069*(j%3);
      const tips=[];
      for(let i=0;i<=6;i++){
        const s=i/6,dx=Math.sin(t*5.06+a+i*1.091),dz=Math.cos(t*5+a*.826-i*1.002);
        tips.push([x*(1+s*.226)+s*.125*dx,-.033-s*length,z+dz*.142*s+.361*hit*s,
          i===6?.004:(.87+.25*Math.sin(i*1.73))*radius,i===5?k:j%2?c:rim]);
      }
      m.curve(tips,7);
    }
    for(const d of sides){
      const z=skirt*.898;
      if(moon) m.sweep([[d*.196,.109,z-.025,.012,dark],[d*.087,.066,z+.037,.016],[d*.192,.031,z-.004,.012]],6);
      else eye(m,d*.136,.071,z,.052);
      cheek(m,d*.207,.014,skirt*.805,.054);
      if(moon)for(const b of sides)m.ellipsoid(d*.052,.188+.047*b,.268-.027*b,.047,.041,.037,peach?0xffdc94:0xf65999,8,5);
    }
    smile(m,0,.004,skirt+.02,.045,.012);
    if(lantern)for(const d of sides)m.curve([[d*.091,.257,.192,.014,gold],[d*.215,.143,.226,.021],
      [d*.28,.086,.208,.019],[d*.286,.149,.171,.008]],6);
    if(!m.coarse)for(let j=0;j<4;j++)bead(m,-.153-j*.037,.226-.028*j,.169,.034-j*.006,pearl);
  });
}
