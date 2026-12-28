import {primary,mantle} from './primaries.js';
import {casque,hornbillBeak} from './hornbill.js';
import {vane} from './detail.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {eye,lock,shade,pearl,dark,gold,sides} from './shapes.js';

// Three membrane bays, each tensioned between two moving finger bones.
// Bend the wrist down a fraction after the shoulder on the upstroke.
export function membrane(m,d,phase,coat,skin,venous){
  const sweep=Math.sin(phase)*.535;
  m.group(.108*d,0,-.034,0,()=>{
    const arm=[0,.053,.038],wrist=[.217*d,.244,.021];
    const lag=.046*Math.cos(phase);
    const digits=[[.031*d,-.107,-.111],[.23*d,-.081+lag,-.157],[.416*d,.027+lag,-.12],[.56*d,.264+lag,.007]];
    m.rod(...arm,...wrist,.032,coat,7);
    for(let i=0;i<digits.length;i++){
      const b=digits[i];
      if(i===0)m.tri(arm,b,wrist,skin);
      else{
        const a=digits[i-1];
        const scallop=[(a[0]+b[0])*.5,(a[1]+b[1])*.5+.071,(a[2]+b[2])*.5-.004];
        m.tri(a,scallop,wrist,skin);
        m.tri(scallop,b,wrist,shade(skin,1.167));
        if(!m.coarse){
          m.rod(...a,...scallop,.008,coat,5);
          m.rod(...scallop,...b,.009,coat,5);
        }
      }
      m.rod(...wrist,...b,i===3?.026:.012,venous,6);
    }
    m.ellipsoid(...wrist,.036,.033,.031,coat,7,5);
  },1,.094*Math.cos(phase),d*sweep);
}
export {bat} from './roost.js';

export function plumage(m,d,phase,length,c,panel,tip,count=6,curve=.0) {
  const lift=.723*Math.sin(phase)+curve;

  m.group(.139*d,.077,-.019,0,()=>{
    m.ellipsoid(.149*d,.019,0,.213,.07,.141,c,10,5);
    const n=m.coarse?4:count;
    for(let i=0;i<n;i++){
      const u=i/(n-1);
      if(!m.coarse){
        primary(m,d,phase,length,tip,c,panel,u);
        continue;
      }
      const dx=d*length*(1-u*.586),dy=.038+.09*(1-u)*Math.cos(phase-.451);
      const dz=.12-.489*u;
      const r=m.coarse?.048:.044;
      m.sweep([[d*.02,.0,.045-u*.084,.05,c],[.635*dx,.05+dy*.57,dz*.54,r*1.18,panel],
        [.844*dx,.051+dy*.8,dz*.88,r,tip],[dx,dy+.041,dz,.004]],7);
    }
    if(!m.coarse)for(let i=-2;i<=2;i++){
      const u=i*.046;
      m.group(d*(.139+.009*i),.082,u,0,()=>vane(m,0,0,0,.049,.136,
        i%2?c:panel,shade(panel,1.097),.277*d,-.006),1,-1.491,d*1.464);
    }
  },1,-.156,d*lift);
}
export function bird(m,p) {
  const {t,hit,key,step}=p;
  const horn=key==='hornbill',blue=key==='kingfisher';
  const c=horn?0x222035:blue?0x137cb7:p.c;
  const trim=horn?pearl:blue?0xf19b36:gold;
  const accent=horn?0x383047:blue?0x17ced7:p.k;
  const phase=t*(horn?9.83:13.5);
  const y=.557+.069*Math.sin(phase-.589)-hit*.151;
  m.group(0,y,.13*hit,0,()=>{
    m.ellipsoid(0,0,0,.209,.226,.306,c,13,8);
    mantle(m,0,.211,.228,.306,c,accent);
    m.ellipsoid(0,-.063,.097,.19,.16,.232,trim,12,7);
    for (const d of sides) {
      plumage(m,d,phase,horn?.534:.44,c,accent,horn?pearl:0x125794,6);
      const a=d*.072;
      m.rod(a,-.127,-.019,a,-.228,.042+step*.029*d,.023,gold,6);
      if(!m.coarse)for(const i of sides)m.rod(a,-.229,.04+step*.029*d,a+i*.025,-.233,.098+step*.029*d,.014,gold,5);
    }
    for(let j=-1;j<=1;j++){
      m.group(.047*j,.016,-.161,-.202*j,()=>{
        m.lathe([[0,0,0,c],[.078,.059,.029,c],[.183,.071,.032,c],
          [.207,.072,.029,trim],[.27,.066,.027,trim],[.286,.064,.026,c],
          [.352-.021*j*j,.039,.014,c,-.02],[.391-.027*j*j,0,0,c,-.028]],9,true);
      },1,-1.429,.044*j);
    }
    m.group(0,.123,.197,0,()=>{
      m.ellipsoid(0,0,0,.217,.215,.205,c,14,9);
      if(blue)for(let j=-2;j<=2;j++){
        lock(m,.064*j,.117,-.039,.021*j,.097-.012*j*j,-.197,.045,accent,c);
      }
      for(const d of sides){
        m.ellipsoid(d*.137,-.021,.112,.081,.106,.072,pearl,10,6);
        eye(m,d*.114,.031,.173,.045,true,horn?0x975232:0x382d49);
        if(blue)m.ellipsoid(.181*d,-.04,.105,.036,.053,.057,0xee8135,8,5);
      }
      if(!m.coarse)for(const d of sides)m.group(.166*d,.052,.077,d*.943,()=>{
        for(let i=0;i<4;i++)vane(m,.027*(i-1.5),.011-.027*i,.011,.041,.067,
          i%2?accent:c,shade(c,1.145),d*.312,.024);
      });
      if(horn)surface(m,finish.horn,()=>{
        if(!m.coarse){
          m.group(0,-.013,.132,0,()=>hornbillBeak(m,.039+.183*hit,false),.788);
          m.group(0,-.023,.044,0,()=>casque(m,true),.642);
          return;
        }
        // The casque arches above the orange bill and stops short of the hook.
        m.curve([[0,-.027,.104,.083,0xffb632],[0,.004,.211,.101],[0,.009,.331,.074,0xf98524],
          [0,-.031,.457,.045,0xe66421],[0,-.11,.49,.004]],12);
        m.curve([[0,-.068,.146,.067,0xe56a18],[0,-.074,.237,.068],[0,-.077,.361,.038],[0,-.104,.451,.006]],10);
        m.curve([[0,.073,.136,.067,0xd63218],[0,.102,.218,.072,0xfb6719],
          [0,.132,.276,.048,gold],[0,.202,.287,.009]],10);
      });else{
        m.sweep([[0,-.027,.157,.065,dark],[0,-.016,.291,.05,0x465478],[0,-.046,.483,.004]],9);
        m.sweep([[0,-.071,.157,.041,0xe44d24],[0,-.075,.286,.031,dark],[0,-.046,.471,.004]],8);
      }
    },1,.046+.171*hit);
  },1,.032+.174*hit);
}
