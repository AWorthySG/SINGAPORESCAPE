import {letters} from '../../world-3d/city/letters.js';
import { cabin,pressedPanels,tyre,enamel } from './bodywork.js';
import { finish,surface,illuminated } from '../surfaces.js';
import {dashboard,drive,unlean} from './cockpit.js';
import {track} from './leverage.js';
import {slingBag,fleetTrim} from './driverGear.js';
import { fittings, indicators, deliveryTrim } from './coachwork.js';
import { shoe } from './shoes.js';
import { arm, ease } from './joints.js';
import { badge, gold, ink, pearl, rigid, silver, sides, smile } from './figure.js';
import { costume } from './costume.js';

const windowBlue=0x245372,navy=0x19304a,sky=0x79cacc;
const fleet=0x008d67, cream=0xfff9e3, busPaint=0x91c938;
const axle={bus_captain:.798,grab_driver:.634,delivery_rider:.47};

function wheel(m,x,y,z,r,t,side,steer=0) {
  const small=r<.16;
  m.group(x,y,z,Math.PI/2*side+steer,()=>{
    surface(m,finish.metal,()=>rigid(m,'tyre/'+small,part=>tyre(part,small)),enamel);
    if(small)m.group(0,0,0,Math.PI,()=>m.rod(0,0,.048,0,0,.062,.074,silver,16));
  },1,0,-t*side);
}
function chassis(m,bus) {
  fittings(m,bus);
  dashboard(m,bus);
  const paint=bus?busPaint:fleet, length=bus?2.48:1.986, end=length*.5;
  pressedPanels(m,bus,paint,end);
  if (bus) {
    // Open driver cab and wraparound side glazing on the passenger cabin.
    m.block(0,.898,-.488,1.171,.739,1.431,navy,.069);
    cabin(m,busPaint);
    m.block(0,1.381,-.464,1.174,.34,1.473,navy,.081);
    m.block(0,1.759,-.598,.757,.098,.619,silver,.034);
    m.block(0,.922,-1.206,1.069,.466,.062,windowBlue,.03);
    m.block(0,1.224,-1.248,.454,.109,.045,ink);
    // Visible from the chase camera. A narrow LED panel below the
    // roofline keeps the front of the cab open around the mascot.
    m.group(0,1.408,-1.207,Math.PI,()=>{
      m.block(0,0,0,.974,.168,.053,0x122233,.025);
      surface(m,illuminated.sign,()=>letters(m,0,0,.032,.833,.123,'A-WORTHY',0xffbe32));
      for(const side of sides){
        m.box(side*.498,.006,.007,.031,.121,.034,cream);
        m.rod(side*.46,.138,-.012,side*.46,.138,.036,.031,0xff6339,8);
      }
    });
    for (const d of sides) {
      for (let j=0;j<3;j++) {
        const z=.001-.387*j;
        m.block(d*.579,.938,z,.051,.511,.339,ink,.024);
        surface(m,finish.glazing,()=>m.block(d*.597,.938,z,.027,.491,.305,windowBlue,.013));
        m.rod(d*.612,.764,z-.131,d*.612,1.152,z+.109,.007,sky,5);
        m.block(d*.615,.689,z,.016,.039,.303,0x5fb3ba);
      }
    }
    m.block(0,.653,1.202,.779,.143,.059,ink,.021);
    // Dot-matrix destination display behind an inset bezel.
    m.block(0,.649,1.24,.739,.132,.011,navy,.005);
    m.block(0,.65,1.248,.721,.12,.009,0x0f2437,.004);
    for (const d of sides) {
      m.rod(-.156,.653,1.255,-.223,.653+.032*d,1.255,.009,gold);
    }
    m.rod(-.296,.653,1.255,-.153,.653,1.255,.011,gold);
    for(let i=0;i<2;i++)for(let j=0;j<5;j++)for(let q=0;q<3;q++){
      if(q===1&&j%2)continue;
      m.box(.073+i*.119+.025*q,.612+j*.019,1.256,.019,.016,.007,0xffc341);
    }
    for(const d of sides)m.rod(d*.416,.655,1.237,d*.416,.655,1.253,.023,0xff9a20,8);
  } else {
    surface(m,finish.glazing,()=>m.block(0,.855,-.477,1.086,.566,.388,windowBlue,.081));
    m.block(0,1.157,-.457,1.144,.117,.448,cream,.058);
    for (const d of sides) {
      m.block(d*.598,.633,-.114,.036,.117,.796,cream,.017);
      m.block(d*.621,.646,-.242,.022,.05,.152,fleet);
      m.block(d*.621,.39,.064,.023,.095,.257,cream,.009);
    }
    m.ellipsoid(0,.706,.638,.081,.011,.092,pearl);
    m.ellipsoid(0,.715,.638,.052,.009,.065,fleet);
    m.block(0,1.273,-.462,.397,.131,.172,fleet,.032);
    badge(m,0,1.276,-.373,.057,gold);
    m.group(0,1.273,-.552,Math.PI,()=>{
      surface(m,illuminated.sign,()=>letters(m,0,0,.004,.273,.082,'PHV',cream));
    });
    for(const d of sides){
      m.group(.624*d,.635,.044,d*Math.PI*.5,()=>{
        surface(m,finish.matte,()=>letters(m,0,0,.003,.242,.087,'PHV',0x0b7058));
      });
    }
  }
}

const stowed=[-.572,.634,.118,0,.021,.133];
function delivery(m,p,turn,spin,recover){
  const {id,walk,time,hurt,t,slot}=p;
  deliveryTrim(m,turn);
  const wide=slot==='X',cover=slot==='C',drop=slot==='Z';
  const lead=slot==='T';
  const yaw=turn*.74;
  m.block(0,.148,0,.282,.079,.937,navy,.039);
  m.block(0,.186,0,.262,.039,.771,busPaint,.017);
  for(let i=-6;i<=6;i++)m.box(0,.208,i*.053,.226,.008,.018,0x344c54);
  for (const d of sides) wheel(m,0,.133,.475*d,.132,spin,d,d>0?turn:0);
  m.rod(0,.16,.476,0,.882,.376,.052,navy);
  m.rod(0,.325,.459,0,.783,.396,.055,busPaint);
  // Handlebar and stem stay on the same hinge. Stagger the feet on the
  // narrow deck and transfer weight over the front foot during a swing.
  m.group(0,.878,.375,yaw,()=>{
    m.rod(-.381,0,0,.381,0,0,.034,ink);
    for(const d of sides){
      m.rod(d*.243,0,0,d*.361,0,0,.043,fleet);
      for (let i=0;i<4;i++)m.rod(d*(.253+i*.024),0,0,d*(.262+i*.024),0,0,.045,navy);
      m.rod(.231*d,0,-.018,.347*d,-.037,-.064,.011,silver);
      m.curve([[.306*d,0,-.032,.009,ink],[.113*d,-.152,.021,.008],[0,-.198,.03,.008]],5);
    }
    m.block(0,.052,-.03,.103,.052,.051,navy,.019);
    m.block(0,.064,-.056,.082,.03,.007,sky,.003);
  });
  const load=ease(t,.009,.281)-ease(t,.281,.527);
  const follow=ease(t,.517,.654)-ease(t,.654,.998);
  const extension=ease(t,.246,.494)-ease(t,.607,.986);
  const coast=recover?extension:0;
  const pitch=.021*walk+(recover?-.081:wide?.124:.083)*extension-.062*load;
  const bank=-.245*turn-.082*load+.061*follow;
  const shoulders=recover?-.144*extension:-.347*load+.288*extension+.132*follow;
  const look=-turn*.103+.139*shoulders;
  const z=-.022*load+.052*extension;
  const dip=.038*load+.022*follow;
  const draw=[wide?-.826:-.698,cover?.976:.783,wide?-.184:-.129,-.616,.638,.216];
  const contact=[cover?-.512:wide?-.401:-.442,drop?.758:cover?.931:.914,.681,
    wide?.491:.169,cover?-1.13:drop?-1.873:-1.549,.077];
  const finish=[-.45,lead?.837:.742,.498,wide?1.063:.646,wide?-2.437:-2.06,-.351];
  const hold=[-.482,.78,.095,.174,.111,.082];
  const trackBag=!t?stowed:track(t,recover?
    [[0,stowed],[.281,[-.601,.767,.227,.273,.127,.179]],[.589,hold],[1,stowed]]:
    [[0,stowed],[.256,draw],[.384,[-.764,.827,.366,-.478,-.336,.369]],
      [.53,contact,1.23],[.662,finish],[.831,[-.644,.721,.327,.215,-.933,-.324]],[1,stowed]]);
  const [x,y,w,heading,lift,tilt]=trackBag;
  m.group(0,.207,-.047,0,()=>{
    for(const d of sides)m.group(d*.034,.083,.183*d,d*.136-.127,()=>shoe(m,d,id),.888);
    m.group(-.024*turn,-dip,z,0,()=>{
      const prev=m.stance;m.stance={turn:shoulders};
      m.group(0,0,0,look,()=>smile(m,hurt));
      m.group(0,0,0,shoulders,()=>costume(m,id,time,walk,p.kit,{look,turn:shoulders,drag:.349*load-.331*follow,lightCloth:p.lightCloth}));
      const grasp=unlean(.339*Math.cos(yaw)+.024*turn,.759+dip,.477-.339*Math.sin(yaw)-z,pitch,bank);
      arm(m,1,grasp,fleet);
      const hand=[x-.019*coast,y,w+.056*Math.sin(time*5.81)*walk*(1-load-extension-follow*.27)];
      arm(m,-1,hand,fleet);
      m.group(...hand,heading,()=>slingBag(m,p.kit?.pattern),1,
        lift+.087*Math.sin(time*5.81-.571)*walk*(1-extension),tilt);
      m.stance=prev;
    },1,pitch,bank);
  },.884);
}
export function vehicle(m,p) {
  const {id,time,walk,t,slot}=p;
  const bus=id==='bus_captain',cycle=id==='delivery_rider';
  const check=slot==='V',brake=slot==='C'&&bus,wide=slot==='X',swerve=slot==='C'&&!bus;
  const length=axle[id],base=length*2;
  const entry=ease(t,.009,.251)-ease(t,.251,.517);
  const cut=ease(t,.209,.469)-ease(t,.528,.955);
  const rollIn=ease(t,.16,.578)-ease(t,.578,1);
  const settle=ease(t,.523,.646)-ease(t,.646,.966);
  const shift=ease(t,.298,.533)-ease(t,.591,.993);
  const stop=brake?ease(t,.339,.556)-ease(t,.556,.863):check?.43*shift:0;
  const bite=check?0:ease(t,.528,.6)-ease(t,.6,.763);
  const amount=check?cycle?.228:.048:brake?.061:swerve?-.417:wide?bus?.565:.341:slot==='Z'?.212:.107;
  const turn=amount*(rollIn+.29*entry-.451*settle);
  const action=amount*(1.19*entry+.881*cut-.821*settle);
  const steer=Math.max(-.64,Math.min(.64,(p.steer||0)*(check?1-shift:1)+action));
  const ram=check?-.063:brake?.244:cycle?.151:wide?.491:slot==='T'?.223:.394;
  const roll=ram*shift-(check?0:.056)*entry-.046*bite;
  const travel=p.travel??time*walk*3.2;
  // Steering precedes the change of bearing. Wheel displacement uses
  // the arc of the rear axle. Only the body responds to suspension.
  m.group(Math.sin(turn)*length,0,roll+length*(Math.cos(turn)-1),turn,()=>{
    if(cycle)return delivery(m,p,steer,(travel+roll)/.132,check);
    const curvature=Math.tan(steer*.86)/base;
    for(const d of sides)for(const f of sides){
      const u=1-d*.556*curvature,w=f>0?curvature*base:0;
      const lock=Math.atan2(w,u);
      const along=roll-.556*d*turn;
      const path=f>0?along*Math.hypot(u,w)/u:along;
      wheel(m,.556*d,.207,length*f,.207,(travel+path)/.207,d,lock);
    }
    const pitch=.024*entry+.067*stop-.021*cut+.059*bite-.017*settle;
    const rock=.01*Math.sin(time*12.9)*walk-.023*stop-.019*bite;
    m.group(0,rock,0,0,()=>{
      surface(m,finish.metal,()=>rigid(m,'car/'+id,part=>chassis(part,bus)),enamel);
      fleetTrim(m,bus,p.kit?.pattern);
      indicators(m,bus,stop>.255||p.braking,steer,slot==='T'?.392*entry+.85*cut:0,
        (Math.abs(steer)>.131||slot==='T')&&Math.sin(time*11.4)>-.25);
      drive(m,p,bus,steer,turn,bite,stop,check?shift:0);
    },1,pitch,-turn*.093-.04*steer);
  });
}
