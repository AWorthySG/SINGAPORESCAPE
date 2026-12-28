import { mascot,slipper } from '../../preview-3d/models/mascot.js';
import { enamel,finish,surface,tailoring } from '../../preview-3d/surfaces.js';
import { mitten } from '../../preview-3d/models/hands.js';
import { wardrobes } from '../../preview-3d/models/wardrobe.js';
import { bead, badge, gold, gleam, ink, pearl, sides, stroke, smile, rigid } from '../../preview-3d/models/figure.js';
import { costume } from '../../preview-3d/models/costume.js';
import { ease } from '../../preview-3d/models/joints.js';
const pink=0xf68096,coral=0xe25b6f,brass=0xcd7b33,leaf=0x7ad3b5,blue=0x6cafeb,teal=0x288784;
export function baby(m,b,s,moving,pose={}) {
  surface(m,enamel.ivory,()=>littleOne(m,b,s,moving,pose),tailoring);
}
// Keep the nursery's rounder proportions and match the animated hands,
// bottle, nappy and crown. The same print wraps around a smaller head.
function tiny(m,expression) {
  rigid(m,'nursery/'+expression,part=>{
    mascot(part,false,0,expression);
    const data=part.data;
    for(let i=0;i<part.count*9;i+=9){
      const y=data[i+1],top=Math.max(0,y-1.09),t=(y-.119)*2.28;
      data[i]*=.563;data[i+2]*=.554;
      data[i+1]=y*.447+.004-.026*Math.sin(t)+.201*top*top;
      data[i+3]/=.563;data[i+4]/=.447-.05928*Math.cos(t)+.402*top;
      data[i+5]/=.554;
    }
  });
}
function littleOne(m,b,s,moving,pose) {
  const recent=b.last&&b.cooldown>6;
  const sleepy=pose.sleepy??(!moving&&(recent?b.last==='nap':b.need==='nap'));
  const happy=recent&&b.lastMatched&&!sleepy;
  for (const d of sides) {
    m.group(.087*d,.053+.04*Math.max(0,s*d),.057*s*d,.079*d,()=>rigid(m,'soles/mascot',slipper),.624);
  }
  m.group(0,0,0,0,()=>{
    tiny(m,sleepy?'sleep':happy?'cheer':'smile');
    for (const d of sides) {
      const arm=happy?.411:.272+.044*d*s;
      const hand=pose.hand?.(d)||[.25*d,arm,.069];
      const elbow=[.224*d,.266+.34*(arm-.272),.066];
      m.curve([[.161*d,.307,.027,.049,0xffcf96],[...elbow,.045,pearl],
        [hand[0]*.78+elbow[0]*.22,hand[1]*.78+elbow[1]*.22,hand[2]*.78+elbow[2]*.22,.037,pearl],
        [...hand,.031,pearl]],9);
      m.group(...hand,0,()=>mitten(m,d,pearl,0xfff5dc,false,happy),.509,-.4,d*.16);
    }
    surface(m,finish.cloth,()=>m.lathe([[.091,.14,.123,0xa1daf1],[.144,.194,.174,0xe9f6fe],
      [.203,.214,.186,0x6ec3e6],[.222,.215,.189,0xabe8f8]],20,true));
    m.ellipsoid(0,.163,.181,.032,.04,.011,0xffce54,8,4);
    for(const d of sides) {
      m.ellipsoid(d*.147,.166,.128,.019,.021,.011,0x88b7ee,7,4);
    }
    if(pose.crown){
      m.frustum(0,.656,0,.142,.137,.035,gold,12);
      for(let j=0;j<7;j++)m.group(0,.678,0,j*.8976,()=>{
        m.tri([-.063,-.017,.124],[.063,-.017,.124],[0,.085,.16],gold);
        bead(m,0,.081,.159,.017,j?gleam:pink);
      });
    }
  },1,sleepy?.193:0,.054*s+(sleepy?-.126:0));
}

function bear(m,otter=false) {
  const fur=otter?0x9c5d39:0xd28243;
  m.ellipsoid(0,.067,0,.128,.159,.088,fur,11,7);
  m.ellipsoid(0,.051,.043,.094,.113,.052,0xffdaa0,10,6);
  if(otter)m.curve([[0,0,-.044,.048,fur],[.101,-.058,-.08,.045],[.214,-.039,-.05,.004]],7);
  for(const d of sides){
    bead(m,d*.106,-.011,.037,.064,fur);
    bead(m,d*.126,.109,.023,.048,fur);
    const y=otter?.289:.326;
    bead(m,d*.117,y,-.006,otter?.04:.069,fur);
    bead(m,d*.117,y,.028,otter?.026:.042,0xefa78a);
  }
  m.ellipsoid(0,.231,.004,.163,.136,.115,fur,12,7);
  m.ellipsoid(0,.203,.096,.092,.063,.04,0xffe2af,11,6);
  for(const d of sides){
    bead(m,d*.069,.254,.108,.014,ink);
    stroke(m,[[0,.21,.137],[.022*d,.186,.132],[.051*d,.194,.125]],.005,ink,5);
    if(otter)for(const y of [.18,.21])m.rod(.071*d,y,.12,.159*d,y-.018,.092,.005,ink,4);
  }
  m.ellipsoid(0,.223,.135,.024,.017,.012,ink,8,4);
  m.frustum(0,.122,.008,.123,.128,.028,otter?teal:pink,12);
}
function bottle(m,t) {
  const rise=ease(t,0,.67)-ease(t,2.38,3.18);
  const tip=1.18+.456*rise+.03*Math.sin(t*9.1);
  const point=[0,.239+.139*rise,.348-.145*rise];
  m.group(...point,0,()=>{
    m.lathe([[0,.009,.009,0xffb863],[.016,.023,.023,0xffb863],[.045,.028,.028,0xf6925a],
      [.057,.053,.053,coral],[.066,.075,.075,pink],[.093,.077,.077,0xffecbc],
      [.104,.066,.066,pearl],[.226,.073,.073,leaf],[.279,.078,.078,teal],
      [.297,.076,.076,teal],[.307,.061,.061,leaf],[.307,0,0]],14,true);
    for(const d of sides){
      stroke(m,[[.062*d,.121,0],[.111*d,.123,0],[.12*d,.216,0],[.071*d,.235,0]],.016,leaf);
      for(let i=0;i<4;i++)m.rod(.067*d,.122+i*.027,-.021,.067*d,.122+i*.027,.014,.004,teal,5);
    }
    badge(m,0,.309,0,.043,gleam,5);
  },1,tip);
  return d=>[d*.117,point[1]+.171*Math.cos(tip),point[2]+.171*Math.sin(tip)];
}
function story(m,t) {
  const turn=ease(t,.936,1.9)*Math.PI;
  // The hinge, both covers and the lifted leaf share the same spine.
  m.group(0,.238,.363,Math.PI,()=>{
    for(const d of sides){
      m.group(0,0,0,-d*.279,()=>{
        m.block(d*.121,0,-.023,.25,.322,.029,teal,.012);
        m.block(d*.116,.003,.002,.214,.301,.038,pearl,.009);
        for(let i=0;i<3;i++)m.box(d*.116,-.046-.028*i,.024,.136-.019*i,.009,.008,0x81503d);
        if(d<0)m.group(-.118,.019,.022,0,()=>bear(m,true),.335);
        else {
          badge(m,.102,.062,.029,.069,gold,5);
          bead(m,.179,.108,.022,.014,pink);
        }
        m.group(d*.118,.011,-.045,Math.PI,()=>{
          if(d===1)m.group(0,-.052,0,0,()=>bear(m,true),.46);
          else {
            badge(m,0,.022,.009,.071,gleam,5);
            for(let j=0;j<2;j++)m.box(0,-.058-j*.026,.008,.126-j*.04,.012,.012,pearl);
          }
        });
      });
    }
    const angle=-.282-(Math.PI-.564)*turn/Math.PI;
    m.group(0,0,.024,angle,()=>{
      m.box(.107,.002,0,.216,.292,.007,0xffdfa2);
      for(const side of sides)for(let i=0;i<4;i++)m.box(.108,.066-i*.031,.006*side,.131-.013*i,.011,.006,brass);
    });
    m.rod(0,-.17,-.022,0,.165,-.022,.017,0x1e6375,6);
  },1,-.64);
}
function crib(m,t) {
  m.ellipsoid(0,.073,0,.416,.107,.303,brass,18,8);
  m.ellipsoid(0,.142,0,.397,.105,.289,0xffce8d,18,8);
  m.ellipsoid(0,.202,0,.366,.079,.252,pearl,16,7);
  for(const d of sides) {
    const edge=j=>[.418*Math.sin(j*.1745),.138-.024*Math.cos(j*.349),.292*d*Math.cos(j*.1745)];
    for(let i=-9;i<9;i++) {
      const a=edge(i),b=edge(i+1);
      m.rod(...a,...b,.017,i%2?0xf4ba7a:0xc98547,5);
    }
    stroke(m,[[-.322,.05,.147*d],[-.137,-.037,.147*d],[.137,-.037,.147*d],[.322,.05,.147*d]],.023,0x87412c,6);
  }
  m.ellipsoid(.095,.226,-.107,.241,.076,.168,pink,12,6);
  m.ellipsoid(0,.325+.006*Math.sin(t*3),.129,.295,.137,.159,blue,14,8);
  for(let i=-2;i<=2;i++) {
    const x=i*.086;
    m.group(x,.363-i*i*.008,.286-i*i*.013,0,()=>badge(m,0,0,0,.039,i%2?gleam:pearl,5),1,-.509);
  }
}
function hearts(m,t,good) {
  const k=(t*.71)%1;
  for(const d of sides) {
    const r=.052*(.54+Math.sin(k*Math.PI));
    m.group(.357*d,.558+.283*k+.027*d,-.074,.351*Math.sin(t),()=>{
      if(good) {
        for(const j of sides)bead(m,.411*j*r,.04*r,0,r*.613,pink);
        m.tri([-r,0,0],[0,-r*1.19,0],[r,0,0],pink);
      } else badge(m,0,0,0,r,gleam,5);
    });
  }
}

export function nursery(m,s,t) {
  const {care:b,adult='novice',stage=1}=s;
  const active=b.cooldown>0&&b.last;
  const job=active||'waiting';
  const cuddle=job==='cuddle',nap=job==='nap';
  const playful=job==='play',read=job==='story';
  const swing=Math.sin(t*3.7);
  const age=Math.min(5.9,t);
  s.bounds={r:cuddle?.716:.627,h:cuddle?1.314:1.117,mid:cuddle?.477:.366};
  m.lathe([[-.097,.513,.433,teal],[-.061,.585,.479,leaf],[-.032,.611,.508,0xffd389],
    [-.011,.61,.509,pearl],[.014,.574,.472,0xffdf94],[.015,.481,.382,0xffefc7],[.015,0,0]],28,true);
  for(let j=0;j<16;j++){
    const a=j*.3927;
    m.group(Math.cos(a)*.524,.016,Math.sin(a)*.431,0,()=>badge(m,0,0,0,.033,j%2?leaf:pink),1,-1.57);
  }
  m.ellipsoid(0,.019,.014,cuddle?.432:.331,.008,.204,0xe6bd7e,16,4);
  if(stage>=9000&&job!=='play')m.group(-.471,.054,-.134,.794,()=>bear(m,true),.54);
  if(stage>=12500&&job!=='nap')m.group(.466,.054,-.137,-.752,()=>bear(m),.49);
  s.floor=m.count;
  const pose={crown:stage>=30000,sleepy:nap||(!active&&b.need==='nap')};
  const face={...b,cooldown:active?9:0,lastMatched:active&&b.lastMatched};
  if (cuddle) {
    const sway=.106*Math.sin(2.71*age),h=.319+.027*swing;
    m.group(0,.072,0,0,()=>{
      for(const d of sides) m.ellipsoid(-.083+d*.113,-.017,-.099-d*.039,.097,.057,.117,0x723626,11,6);
      m.group(-.119,-.089,-.18,.333,()=>{
        smile(m,0,1);
        costume(m,wardrobes[adult]?adult:'novice',t,0,s.kit);
      },.651);
      m.group(.151,h,.157,-.851,()=>baby(m,face,.11*swing,false,pose),.75,-.156,-.088);
      for(const d of sides) {
        const pt=d===1?[.252,h+.092,.317]:[-.012,h+.119,.259];
        m.curve([[-.102+.221*d,.389,-.081,.058,0xf4b266],[.278*d,.246,.199,.059,pearl],[...pt,.047,pearl]],8);
        m.group(...pt,0,()=>mitten(m,d,pearl),.715,-.38,d*.21);
      }
    },1,0,sway);
  } else if(nap) {
    m.group(0,.067,0,0,()=>{
      crib(m,t);
      m.group(-.054,.24,.097,0,()=>baby(m,face,0,false,pose),.782,-.612,-.26);
    },1,0,.032*Math.sin(t*2.7));
    for(let j=0;j<3;j++){
      const v=(.251*t+j/3)%1;
      m.group(.312+.072*v,.554+.26*v,-.144,0,()=>badge(m,0,0,0,.054*Math.sin(v*3.142),gold,5),1,0,t);
    }
  } else {
    const hide=playful?.5-.5*Math.cos(t*4.86):0;
    const bob=job==='bottle'?.047*Math.sin(ease(t,2.802,3.166)*Math.PI):.014+.013*swing;
    m.group(0,.034+bob+(playful?.057*hide:0),read||playful?-.104:0,0,()=>{
      if(job==='bottle')pose.hand=bottle(m,age);
      if(playful) {
        const x=.286-.287*hide,y=.133+.174*hide;
        m.group(x,y,.353,.343*Math.cos(t*4.86),()=>bear(m),.792);
        pose.hand=d=>d===1?[x+.107,y+.051,.277]:[-.193,.431+.068*hide,.186];
      }
      if(read) {
        story(m,t);
        pose.hand=d=>d===1?[.139,.288+.065*Math.sin(t*3.23),.278]:[-.206,.249,.291];
      }
      baby(m,face,job==='bottle'?0:.137*swing,false,pose);
    });
  }
  if(!nap&&active&&b.lastMatched)hearts(m,t,true);
  if(!active&&stage>=60)hearts(m,t,false);
}
