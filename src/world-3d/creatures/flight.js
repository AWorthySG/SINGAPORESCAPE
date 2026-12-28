import {breast,birdHead} from './birdForms.js';
import {contour,marking} from './contour.js';
import {vaneTip} from './vanes.js';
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
  const dawn=key==='dawncarver',horn=key==='hornbill'||dawn,blue=key==='kingfisher';
  const c=dawn?p.c:horn?0x222035:blue?0x137cb7:p.c;
  const trim=horn?pearl:blue?0xf19b36:gold;
  const accent=dawn?0xde8127:horn?0x383047:blue?0x17ced7:p.k;
  const phase=t*(horn?9.83:13.5);
  const y=.557+.069*Math.sin(phase-.589)-hit*.151;
  m.group(0,y,.13*hit,0,()=>{
    const w=horn?.181:.152,h=horn?.183:.143,long=horn?.368:.289;
    breast(m,c,trim,w,h,long);
    mantle(m,0,w,h*.852,long,c,accent);
    for (const d of sides) {
      const span=(dawn?.731:horn?.676:.479)*(.716+.284*(p.form?.fan??1));
      plumage(m,d,phase,span,c,accent,horn?pearl:0x125794,horn?8:6,.187);
      const a=d*.072;
      const z=-.139+step*.013*d+.154*hit;
      m.curve([[a,-h*.653,.024,.023,dark],[a,-h,-.083,.019,dark],
        [a,-h-.018-.04*hit,z,.016,gold]],6);
      if(!m.coarse)for(let i=-1;i<=1;i++){
        const y=-h-.023-.04*hit;
        m.curve([[a,y,z,.012,gold],[a+.023*i,y-.009,z+.052,.009,gold],
          [a+.031*i,y-.026,z+.069,.006,dark],[a+.028*i,y-.044,z+.052,.001,dark]],5);
      }
    }
    for(let j=-3;j<=3;j++){
      const len=(dawn?.736:horn?.716:.429)-.026*Math.abs(j);
      vaneTip(m,[.014*j,.014,-.161],[.042*j,.039,-len*.671],
        [.063*j,-.029,-len],[.049,.004*j,0],j%2?accent:c,horn?pearl:accent,[0,1,0]);
    }
    m.group(0,h*.672,horn?.237:.183,0,()=>{
      const skin=birdHead(m,c,trim,horn?.181:.157,.191,horn?.166:.151);
      if(blue)for(let j=-2;j<=2;j++){
        lock(m, .057*j,.099,-.039,.021*j,.097-.012*j*j,-.197,.045,accent,c);
      }
      for(const d of sides){
        marking(m,skin,[[-.154,d*1.733,.001],[-.063,d*1.713,.037],[.017,d*1.871,.041],
          [.114,d*1.726,.049],[.154,d*1.661,.002]],pearl);
        const [x,y,z]=skin(.128,d*1.184,.004);
        m.group(x,y,z,d*.872,()=>{
          m.ellipsoid(0,0,-.006,.043,.034,.023,shade(c,.617),9,5);
          eye(m,0,0,.005,.032,false,horn?0x975232:0x382d49);
        },1,-.337);
        if(blue)marking(m,skin,[[-.124,1.432*d,.001],[-.073,1.311*d,.021],
          [.012,1.414*d,.022],[.093,1.49*d,.002]],0xef7a24);
      }
      if(!m.coarse)for(const d of sides)m.group((blue?.133:.151)*d,.056,.054,d*.943,()=>{
        for(let i=0;i<4;i++)vane(m,.027*(i-1.5),.011-.027*i,.011,.041,.067,
          i%2?accent:c,shade(c,1.145),d*.312,.024);
      });
      if(horn)surface(m,finish.horn,()=>{
        if(!m.coarse){
          m.group(0,-.013,.132,0,()=>hornbillBeak(m,.026+.241*hit,dawn),dawn?.787:.869);
          m.group(0,-.039,.036,0,()=>casque(m,!dawn,dawn),dawn?.879:.716);
          return;
        }
        // The casque arches above the orange bill and stops short of the hook.
        m.curve([[0,-.027,.104,.083,0xffb632],[0,.004,.211,.101],[0,.009,.331,.074,0xf98524],
          [0,-.031,.457,.045,0xe66421],[0,-.11,.49,.004]],12);
        m.curve([[0,-.068,.146,.067,0xe56a18],[0,-.074,.237,.068],[0,-.077,.361,.038],[0,-.104,.451,.006]],10);
        m.curve([[0,.073,.136,.067,0xd63218],[0,.102,.218,.072,0xfb6719],
          [0,.132,.276,.048,gold],[0,.202,.287,.009]],10);
      });else{
        contour(m,[[.091,0,0,0],[.131,.059,-.028,.035],[.211,.049,-.029,.021],
          [.397,.024,-.032,-.011],[.556,0,-.04,-.04]],dark,{back:0x466394,n:10});
        m.group(0,-.028,.121,0,()=>{
          contour(m,[[0,0,0,0],[.067,.047,-.038,0],[.287,.021,-.024,-.003],
            [.417,0,-.014,-.014]],0x612742,{n:8,belly:0xe55131});
        },1,.161*hit);
      }
    },1,-.071+.217*hit);
  },1,.032+.174*hit);
}
