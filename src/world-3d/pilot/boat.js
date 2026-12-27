import {rigid,brass,leather,pearl,ink,gold,steel,sides,loop} from '../../preview-3d/models/figure.js';
import {hero} from '../../preview-3d/actors.js';

const bow=0xcd3b26,sea=0x256381,mint=0x62dccb;
const plank=0xb06639,pine=0xe2a561;
function hull(m,trim,navy){
  for(const d of sides){
    let old;
    for(let i=0;i<=16;i++){
      const t=i/8-1,z=t*1.367;
      const w=.566*(1-.571*t**4-.28*Math.max(0,-t)**3);
      const y=.339+.139*t**4;
      const row=[[0,-.16,z],[d*w*.77,-.071,z],[d*w*.951,.104,z],[d*w,.137,z],
        [d*w,y-.062,z],[d*w,y,z],[d*w*.891,y,z],[d*w*.876,.104,z],[0,.104,z]];
      if(old)for(let j=0;j<row.length-1;j++){
        const c=[navy,navy,pearl,trim,gold,pine,plank,leather][j];
        m.quad(old[j],row[j],row[j+1],old[j+1],c);
      }
      if(i===0||i===16)for(let j=0;j<4;j++)m.tri([0,y,z],row[j],row[j+1],trim);
      if(i===0||i===16)m.tri(row[4],row[5],[0,y,z],gold);
      old=row;
    }
    m.rod(d*.47,.109,.664,d*.424,.361,.664,.046,leather,7);
    for(const z of [-.614,.556]){
      m.group(d*.566,.224,z,d*1.571,()=>{
        loop(m,0,0,0,.131,.131,.046,ink,12);
        m.rod(0,.051,.024,0,.151,-.081,.018,pearl,5);
      });
    }
    m.ellipsoid(d*.456,.359,-.502,.046,.061,.051,d>0?0x46ef96:0xfe452a,7,5);
  }
  for(let i=0;i<11;i++){
    const z=(i-5)*.204;
    m.block(0,.127,z,.889-.268*z**4,.039,.195,i%3?pine:plank,.009);
  }
  m.block(0,.195,-.991,.484,.155,.376,navy);
  m.block(0,.276,-.991,.527,.049,.406,pine);
  m.block(0,.337,.801,.877,.069,.193,pine);
  m.block(0,.231,1.365,.286,.457,.205,ink);
  m.block(0,.483,1.351,.299,.077,.246,trim);
  m.rod(0,.066,-1.331,0,.591,-1.388,.048,brass,7);
}
function box(m,x,y,z,colour){
  m.block(x,y,z,.351,.297,.356,colour,.026);
  for(const d of sides)m.box(x+.109*d,y,z,.046,.306,.363,leather);
  m.box(x,y+.152,z,.36,.019,.044,gold);
}
export function sampan(m,s,t,turn){
  rigid(m,'sampan/passenger',q=>hull(q,bow,sea));
  if(s.passage?.freight){
    for(const d of sides)box(m,.191*d,.425,.953,d>0?0x58a784:0xe88539);
    box(m,0,.727,.953,0xf5b140);
  }else{
    m.group(0,.258,1.108,0,()=>loop(m,0,0,0,.216,.201,.066,bow,16),1,1.571);
    for(const d of sides)m.box(.215*d,.26,1.108,.121,.118,.046,pearl);
  }
  m.group(0,.168,-.079,Math.PI,()=>hero(m,{
    classId:s.pilot||'merchant',kit:s.kit,time:t,gather:'helm',onFoot:true,
    phase:turn*.819+.063*Math.sin(t*2.87),
  }),.732);
}
export function workboat(m,night){
  rigid(m,'sampan/work/'+night,q=>{
    hull(q,0xff952f,0x283953);
    q.block(0,.517,.154,.871,.661,1.221,pearl,.057);
    q.block(0,.754,.154,.886,.274,1.238,night?0xeeb342:0x1d6687,.073);
    for(const d of sides){
      q.box(.439*d,.753,.149,.036,.276,.079,pearl);
      q.box(.162*d,.753,.759,.062,.276,.054,pearl);
    }
    q.block(0,.917,.148,.986,.129,1.326,mint,.037);
    q.frustum(0,1.202,.12,.04,.035,.524,steel,7);
    q.ellipsoid(0,1.499,.12,.081,.089,.081,bow,7,5);
    q.rod(-.263,1.248,.12,.263,1.248,.12,.032,pearl,6);
    for(const d of sides)box(q,.166*d,.411,.955,gold);
  });
}
