import {runner} from '../creatures/masksGuard.js';
import {phase,digits,foot} from './smallFolk.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {pearl,gold,sides,shade,dark} from '../creatures/shapes.js';
import {bead,loop,rigid} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';
import {plank} from '../field/details.js';

const fur=0x413f58,tip=0x9095b5,bronze=0xb96d33,leather=0x613338,sash=0x422637,
  oak=0x935531,blue=0x334370;
// Half-width of the load sets the distance between the palms.
const span=[.196,.151,.244,.18,.216,.188];

function cargo(m,i){
  const r=span[i];
  if(i===1){
    m.lathe([[-.133,.091,.082,oak],[-.111,r*.88,.118,oak],[-.041,r,.128,leather],
      [.058,r*.951,.133,oak],[.129,r*.797,.109,oak],[.136,0,0,leather]],12,true,true);
    for(const d of sides)m.frustum(0,d*.091,0,r*.958,r*.932,.032,bronze,12);
    m.rod(0,.011,.114,0,.011,.143,.038,dark,11);
    m.rod(0,.011,.134,0,.011,.156,.026,bronze,9);
    return;
  }
  if(i===5){
    m.lathe([[-.119,0,0,bronze],[-.078,.118,.092,blue],[-.03,r,.117,blue],
      [.087,r,.119,blue],[.134,.119,.083,sash],[.172,.064,.062,oak],
      [.206,.096,.093,blue],[.211,0,0,sash]],13,true,true);
    for(const d of sides){
      loop(m,d*.059,.169,.061,.068,.038,.011,gold,11);
      m.rod(d*.017,.172,.049,d*.116,.024,.156,.013,bronze,6);
    }
    return;
  }
  const w=i===2?.083:.113;
  m.block(0,0,0,r*2,w*2,.233,i===3?blue:oak,.024);
  if(i===0||i===2){
    const n=i===2?5:3;
    for(let j=0;j<n;j++){
      const x=(j/(n-1)-.5)*r*1.53;
      if(i===0){
        m.ellipsoid(x,.097,.041,.057,.076,.069,pearl,10,6);
        m.ellipsoid(x,.108,-.046,.051,.06,.053,j?pearl:gold,9,6);
      }else{
        m.frustum(x,.099,0,.042,.046,.167,j%2?0x42886b:blue,10);
        m.frustum(x,.187,0,.045,.023,.044,0x427262,9);
        m.frustum(x,.217,0,.026,.021,.055,bronze,9);
      }
    }
    plank(m,-r*.784,-w*.763,.126,r*.814,w*.752,.126,.047,.017,bronze);
  }else if(i===3){
    m.rod(-r*.837,w,0,r*.837,w,0,.112,leather,12);
  }else{
    m.block(0,w,0,r*2.093,.043,.264,sash,.013);
    m.block(0,.057,.122,.094,.111,.022,gold,.012);
    bead(m,0,.068,.14,.019,dark);
  }
  for(const d of sides){
    const x=d*r*.803;
    m.block(x,.009,0,.039,2*w+.043,.259,i===0||i===2?leather:bronze,.009);
    if(i===3)m.rod(x-.021,w,0,x+.021,w,0,.122,bronze,11);
    for(const j of sides){
      m.block(0,w*j*.807,.119,r*1.949,.033,.032,bronze,.009);
      bead(m,x,w*j*.789,.144,.012,gold);
    }
  }
}

function flatCap(m,i){
  const colour=i===3?blue:i===4?sash:leather;
  // A soft eight-panel cap, a narrow brim with a tall crown or a
  // knotted scarf. Keep the cap off the eye line in every stance.
  const b=i===1||i===4,h=b?(i===1?.271:.359):.234;
  if(i!==3)m.ellipsoid(0,.102,b?.019:.144,b?.317:.258,.04,b?.313:.205,sash,16,5);
  if(b){
    m.lathe([[.099,.259,.211,sash],[.14,.253,.217,bronze],
      [.164,.239,.219,leather],[h-.046,.213,.203,colour],[h,.216,.203,sash],
      [h+.009,.161,.14,colour],[h-.013,0,0,leather]],14,true,true);
    return;
  }
  m.lathe([[.101,.238,.193,sash],[.121,.267,.247,colour],[.161,.29,.264,colour],
    [.193,.257,.239,shade(colour,1.114)],[h,.156,.163,colour],[h+.017,0,0,sash]],16,true,true);
  for(let j=0;j<8;j++){
    const a=j*.785,x=Math.sin(a),z=Math.cos(a);
    m.sweep([[x*.267,.12,z*.247,.007,sash],[x*.293,.158,z*.264,.006,bronze],
      [x*.258,.192,z*.242,.006,sash],[x*.152,h,z*.157,.006,sash],[0,h+.019,0,.006,bronze]],5);
  }
  bead(m,0,h+.019,0,.022,bronze);
}

function brush(m,p,i,side){
  const swish=.143*p.step+.104*Math.sin(3.1*p.t);
  const h=[.122,.312,-.074,.043,.229,.323][i];
  const x=[.441,.323,.263,.489,.248,.261][i];
  const z=[-.769,-.57,-.863,-.451,-.721,-.531][i];
  const endX=side*x+swish;
  const endY=h+.129*p.hit;
  const endZ=z+.071*Math.sin(3.134*p.t);
  m.curve([[side*.059,0,-.039,.069,fur],[side*.101,-.036,-.229,.086,fur],
    [side*x*.484,-.063,-.343,.112,fur],[side*x*.753+swish*.56,.547*h,-.451,.128,fur],
    [endX,endY,endZ,.069,tip],[endX+.077*side,endY+.123,endZ-.061,0,tip]],11);
  for(let j=0;j<4;j++){
    const h=.039*j;
    vaneTip(m,[x*.514*side,-.038,-.349],[endX*.77,endY*.619+h-.093,endZ*.872],
      [endX+.011*j*side,endY+h-.066,endZ-.096],[.041,.037,.016],j%2?tip:fur,dark);
  }
}

function duster(m,p,i){
  const c=i>2?blue:leather;
  m.lathe([[-.107,.177,.162,leather],[-.059,.17,.141,bronze],
    [-.027,.171,.141,sash],[.064,.179,.162,c],[.142,.207,.156,c],
    [.182,.122,.116,leather],[.239,.118,.103,fur],[.309,.081,.069,fur]],14,true,true);
  for(const d of sides){
    const rows=[];
    for(let k=0;k<=6;k++){
      const f=k/6,l=i===1||i===4?.412:i===2?.186:.344;
      const x=.142+.091*f;
      const y=.06-l*f;
      const z=-.298*f**2+p.step*f*d*.061;
      rows.push([[d*(x-.039),y,z+.107],[d*(x+.057),y-.031,z-.102]]);
    }
    vane(m,rows,c,bronze,{axis:[d,0,0],camber:.046,vein:shade(c,1.273)});
    m.curve([[.088*d,.132,.13,.029,sash],[.211*d,.203,-.01,.042,c],
      [d*.241,.257,-.164,.023,leather],[d*.184,.237,-.21,.006,bronze]],7);
    m.block(.184*d,-.039,.072,.065,.076,.051,bronze,.016);
    bead(m,.194*d,-.031,.099,.021,gold);
  }
  if(i===2||i===4){
    m.group(0,.116,-.187,0,()=>{
      m.block(0,0,0,.329,.374,.196,sash,.037);
      m.block(0,.079,-.097,.327,.159,.041,leather,.018);
      for(const d of sides){
        m.block(d*.094,0,0,.041,.391,.247,oak,.009);
        m.block(d*.094,.042,-.133,.061,.069,.011,gold,.009);
      }
      m.rod(-.257,.223,0,.26,.223,0,.084,0xb4846f,11);
      for(const d of sides)m.rod(.087*d,.223,0,.121*d,.223,0,.09,sash,11);
    });
  }
}

export function courier(m,p){
  const i=phase(p),{step,hit}=p;
  const stride=Math.abs(step),side=i>2?-1:1;
  const h=.433+.061*stride-.033*hit+(i===1?.037:0),tilt=.139*step;
  for(const d of sides){
    const s=d*step,up=Math.max(0,s),z=.234*s-.081*d*side;
    const y=.066+.172*up;
    m.curve([[d*.098,h-.046,0,.081,fur],[d*.124,h-.159,z*.556+.118,.081,fur],
      [d*.131,.177+.16*up,z-.074,.054,dark],[d*.139,y,z,.044,fur]],10);
    m.group(.139*d,y,z,d*.088,()=>foot(m,fur),1,.486*up);
  }
  m.group(0,h,.118*hit,tilt,()=>{
    surface(m,finish.fur,()=>{
      brush(m,p,i,side);
      if(i===3||i===5)brush(m,p,i,-side);
    });
    surface(m,finish.leather,()=>duster(m,p,i));
    m.group(0,.328,.12,-tilt+.169*side,()=>{
      surface(m,finish.fur,()=>rigid(m,'courier face',runner,m.coarse));
      for(const d of sides){
        if(i===3||i===5){
          vaneTip(m,[d*.112,.077,-.093],[d*.248,.174,-.121],
            [d*.331,i===3?.317:.384,-.167],[.072,.013,-.015],fur,tip);
        }
        bead(m,.169*d,.086,.127,.018,gold);
      }
      surface(m,finish.cloth,()=>rigid(m,'courier hat '+i,q=>flatCap(q,i),m.coarse));
      if(i===2||i===5){
        for(const d of sides)m.group(.127*d,.028,.199,d*.564,()=>{
          loop(m,0,0,0,.062,.051,.009,gold,10);
          m.rod(-.041*d,.033,.006,-.109*d,.027,.032,.008,bronze,6);
        });
      }
    },1,-.159-.137*hit,.059*side);
    // Move the parcel first. Derive each contact and sleeve from it
    // so the paws stay on the side boards through the shove.
    const y=-.044+.167*hit,z=.336+.217*hit;
    undyed(m,()=>surface(m,finish.timber,()=>m.group(0,y,z,0,()=>{
      rigid(m,'cargo '+i,q=>cargo(q,i),m.coarse);
    })));
    for(const d of sides){
      const hand=[d*(span[i]+.031),y,z-.016];
      const elbow=[d*(.273+.032*hit),.041-.046*step*d+.07*hit,z*.483-.029];
      m.curve([[d*.156,.129,0,.094,leather],[d*.234,.107,.048,.086,sash],
        [...elbow,.079,leather],[...hand,.051,fur]],8);
      m.rod(...elbow,...elbow.map((e,j)=>e*.438+.562*hand[j]),.072,leather,9);
      m.group(...hand,-d*.416,()=>digits(m,d,fur,.911),1,-.094,.946*d);
    }
  },1,.157+.189*hit,.073*step);
}
