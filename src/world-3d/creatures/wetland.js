import {contour,marking} from './contour.js';
import {dewdrop} from './dew.js';
import {dorsal,flipper,tailFin,gills} from './foils.js';
import {eye,cheek,shade,smile,pearl,rose,dark,gold,sides} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
export {crab,bug} from './pinchers.js';
export {serpent,reptile} from './scales.js';

export function slime(m,p) {
  const {t,hit,step,key}=p;
  const c=p.c;
  const body=.59+.03*Math.sin(t*5)+.125*Math.abs(step)-.12*hit;
  const r=.456-.539*(body-.59);
  if(key==='swamp_slime')return dewdrop(m,p,body,r);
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
    const body=contour(m,[
      [-.668,0,ty,ty,0,fin,tx],[-.595,.04,ty-.056,ty+.049,0,fin,tx],
      [-.47,.072,ty*.619-.074,ty*.619+.078,.041,c,tx*.633],
      [-.341,.112,ty*.22-.107,ty*.22+.127,.037,c,tx*.276],
      [-.171,.161,-.159,.183,.029],[-.025,.193,-.183,.214,.011],
      [.116,.207,-.186,.208,.031],[.24,.182,-.154,.185,.033],
      ...(shark?[[.354,.157,-.103,.139,-.076],[.446,.112,-.021,.092,-.17],
        [.53,.068,.012,.059,-.219],[.592,0,.024,.024]]:
        [[.337,.153,-.114,.153],[.404,.122,-.066,.116],[.473,.074,-.024,.06],[.504,0,.014,.014]])
    ],c,{belly:trim,n:20,bib:-.326,side:shade(c,1.076),back:shade(c,.85)});
    if(!m.coarse)dorsal(m,c,fin,shark);
    else m.sweep([[0,.139,.03,.107,c],[0,.282,-.082,.069,fin],[0,.436,-.149,.004]],8);
    for(const d of sides){
      m.group(d*.14,-.038,.054,-d*.147,()=>{
        if(!m.coarse)flipper(m,d,c,fin,shark);
        else m.sweep([[0,0,.018,.082,c],[d*.157,-.039,-.051,.073],[d*.28,-.094,-.144,.034,fin],
          [d*.327,-.114,-.239,.002]],7);
      },1,0,d*.14*Math.sin(t*6));
      m.group(tx,ty,-.593,0,()=>{
        const len=shark?(d>0?.329:.242):.283;
        if(!m.coarse)tailFin(m,d,len,c,fin,shark);
        else m.sweep([[0,0,.053,.057,c],[0,d*.097,-.039,.078,fin],[0,d*len*.776,-.096,.044],
          [0,d*len,-.173,.003]],8);
      },1,0,shark?.12*wiggle:1.571);
      const [x,y,z]=body(shark?.375:.354,(shark?1.358:1.496)*d,0);
      m.group(x,y,z,d*(shark?1.125:1.026),()=>{
        const r=shark?.027:.032;
        m.ellipsoid(0,0,-.004,r*1.324,r*1.153,r*.589,shade(fin,.739),10,6);
        eye(m,0,0,0,r,false,shark?0x739b9c:0x493952);
      });
      if(shark){
        gills(m,body,d,fin);
        marking(m,body,[[.47,1.421*d,.001],[.496,1.607*d,.01],[.512,1.728*d,.002]],0x142837);
        marking(m,body,[[.293,1.81*d,.001],[.356,2.05*d,.013],[.441,2.38*d,.021],
          [.481,3.145*d,.017]],dark);
      }else{
        marking(m,body,[[.249,1.12*d,.001],[.331,1.379*d,.027],[.424,1.87*d,.002]],shade(fin,.946));
        marking(m,body,[[.241,1.51*d,.001],[.272,1.802*d,.022],[.342,1.932*d,.027],
          [.389,1.902*d,.001]],rose);
      }
    }
    if(shark){
      m.ellipsoid(0,-.048,.415,.143,.065+hit*.034,.095,dark,14,7);
      for(let j=-2;j<=2;j++)
        m.frustum(j*.054,-.036+hit*.011,.503-.014*j*j,0,.019,.057,pearl,5);
      m.group(0,-.087,.287,0,()=>{
        contour(m,[[-.171,0,-.021,-.021],[-.026,.157,-.089,.041],
          [.069,.154,-.076,.024],[.158,.125,-.057,.001],[.216,.061,-.034,-.004],
          [.224,0,-.011,-.011]],trim,{n:14,belly:shade(trim,.881)});
        for(let j=-2;j<=2;j++)m.frustum(.05*j,.006,.2-.013*j*j,.014,0,.036,pearl,5);
      },1,.482*hit);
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
