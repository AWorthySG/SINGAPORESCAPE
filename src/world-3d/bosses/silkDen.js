import {finish,surface,illuminated} from '../../preview-3d/surfaces.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {sides,cream,gold,brass,gleam,red,ice,pearl,wood,bead,teal,gem} from './forms.js';
import {sculpture,tau} from './finish.js';

function web(m){
  // Tension lines converge on a low hub behind the abdomen.
  const at=(a,r)=>[.532*r*Math.sin(a),.256+.358*r*Math.cos(a),-.29+.043*r];
  for(let j=-4;j<4;j++){
    const a=j*.615;
    m.rod(...at(a,.018),...at(a,1.08),.009,0x854295,6);
    if(j!==3)for(let n=1;n<=4;n++){
      const r=n*.242;
      m.sweep([[...at(a,r),.005,pearl],[...at(a+.307,r*.84),.004,0xd8c0ff],
        [...at(a+.615,r),.005,ice]],4);
    }
    if(j%2===0)bead(m,...at(a,.979),.023,cream);
  }
}
function windlass(m){
  for(const d of sides){
    const x=.325*d;
    m.rod(.178*d,.099,.123,x,.27,-.109,.049,wood,8);
    m.rod(.185*d,.117,-.258,x,.27,-.109,.042,brass,8);
    m.group(x,.306,-.09,0,()=>{
      m.lathe([[-.101,.148,.148,wood],[-.079,.162,.162,gold],[-.064,.081,.081,0xb47446],
        [.076,.076,.076,cream],[.083,.164,.164,brass],[.1,.153,.153,gold],[.104,0,0,wood]],12);
      for(let j=-2;j<=2;j++)m.frustum(0,j*.027,0,.119,.117,.019,cream,10);
      gem(m,0,0,.121,.027,red);
    },1,0,1.571);
    m.curve([[x,.409,-.15,.009,cream],[.294*d,.403,-.07,.01,pearl],
      [.35*d,.314,.215,.012,cream],[.198*d,.141,.379,.009,pearl]],6);
  }
}
function taper(m,p,d){
  const root=[.051*d,.204,-.108],reach=(p.prep*.236+.072*p.beat);
  m.group(...root,d*(.139+reach),()=>{
    const edge=[];
    for(let i=0;i<=9;i++){
      const t=i/9,h=.226*Math.sin(Math.PI*t)**.714;
      const y=.107+.477*t;
      edge.push([[d*(.293*t-h*.362),y-.116,-.106-t*.342],
        [d*(.284*t+h*.628),y-.096,-.109-t*.342]]);
    }
    const at=vane(m,edge,0xe2a568,0x672c1f,{camber:.023,vein:cream});
    for(let j=1;j<4;j++){
      const a=j*.237;
      m.sweep([[...at(.178,a,.008),.006,brass],[...at(.592,a,.012),.008,brass],
        [...at(.917,a,.006),.004,wood]],5);
    }
  },1,0,-d*(.536-.17*p.drive));
}
function knight(m){
  // The top and bottom tines of a forked rhinoceros beetle horn.
  for(const d of sides)m.curve([[.052*d,.226,.077,.076,0x643c2c],
    [.078*d,.29,.211,.071,brass],[.072*d,.306,.382,.051,wood],
    [.084*d,.353,.451,.032,gold],[.119*d,.471,.457,.002,cream]],8);
  m.curve([[0,.039,.347,.044,brass],[0,.109,.516,.047,0x833e2e],
    [0,.216,.591,.034,0xd89547],[0,.294,.549,.002,cream]],8);
  for(let j=0;j<3;j++){
    for(const d of sides)vaneTip(m,[0,.209,-.07],[.173*d,.357-.036*j,-.169-.041*j],
      [.252*d,.373-.052*j,-.397-.051*j],[.091,.063,0],j%2?0x824632:brass,0xd4983f);
  }
}
function beacon(m){
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    m.group(0,.194,-.167,a,()=>{
      m.curve([[0,0,.088,.018,teal],[0,.143,.161,.017,0x357e4a],
        [0,.299,.109,.011,0x9cac38],[0,.317,.021,.011,brass]],6);
      vaneTip(m,[0,.026,.071],[0,.081,.173],[0,.166,.247],
        [.072,0,0],0x52913c,0xb1d430);
    });
  }
  surface(m,illuminated.lamp,()=>m.lathe([[.197,.02,.02,gold,-.167],
    [.305,.116,.119,0xffb034,-.167],[.397,.113,.123,gleam,-.167],
    [.514,0,0,cream,-.167]],12,true,true));
  m.frustum(0,.515,-.167,.091,.032,.046,brass,9);
}
export function wingCase(m,p,s){
  if(p.form?.lair)return;
  if(s.glow&&!p.spent)m.group(0,.202,.021,0,()=>sculpture(m,'canopy/lantern',beacon));
  else if(s.queen&&!p.spent)sculpture(m,'spider/trap',web);
  else if(s.horn&&!p.spent)m.group(0,.107,.081,0,()=>surface(m,finish.horn,()=>sculpture(m,'knight/fork',knight)),1.08);
  else if(s.reel&&!p.spent)surface(m,finish.metal,()=>sculpture(m,'brass/reel',windlass));
  else if(s.roach&&!p.arm)for(const d of sides)taper(m,p,d);
}
