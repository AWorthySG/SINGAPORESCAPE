import {letters} from '../../world-3d/city/letters.js';
import { cabin,pressedPanels,tyre,enamel } from './bodywork.js';
import { finish,surface,illuminated } from '../surfaces.js';
import {dashboard,drive,unlean} from './cockpit.js';
import {manoeuvre,riderPose} from './dynamics.js';
import {slingBag,fleetTrim} from './driverGear.js';
import { fittings, indicators, deliveryTrim } from './coachwork.js';
import { shoe } from './shoes.js';
import { arm } from './joints.js';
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
  },1,0,t*side);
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

function delivery(m,p,turn,spin){
  const {id,walk,time,hurt}=p;
  deliveryTrim(m,turn);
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
  const pose=riderPose(p,turn);
  const {path,pitch,bank,look,shoulders,z,dip,drag,foot,sway}=pose;
  const [x,y,w,heading,lift,tilt]=path;
  m.group(0,.207,-.047,0,()=>{
    for(const d of sides){
      const heel=d<0?foot:0;
      m.group(d*.034,.083+heel*.14,.183*d,d*.136-.127+d*.42*heel,()=>shoe(m,d,id),.888,heel);
    }
    const side=-.024*turn+sway;
    m.group(side,-dip,z,0,()=>{
      const prev=m.stance;m.stance={turn:shoulders};
      m.group(0,0,0,look,()=>smile(m,hurt));
      m.group(0,0,0,shoulders,()=>costume(m,id,time,walk,p.kit,{look,turn:shoulders,drag,lightCloth:p.lightCloth}));
      // Invert the deck transform and the rider's lean. The palm stays
      // on the rotating rubber grip as the torso swings away from it.
      const grasp=unlean(.299*Math.cos(yaw)/.884-side,(.878-.207)/.884+dip,
        (.375-.299*Math.sin(yaw)+.047)/.884-z,pitch,bank);
      arm(m,1,grasp,fleet);
      arm(m,-1,[x,y,w],fleet);
      m.group(x,y,w,heading,()=>slingBag(m,p.kit?.pattern,pose.lag,pose.tilt),1,lift,tilt);
      m.stance=prev;
    },1,pitch,bank);
  },.884);
}
export function vehicle(m,p) {
  const {id,time,walk}=p;
  const bus=id==='bus_captain',cycle=id==='delivery_rider';
  const length=axle[id],base=length*2;
  const motion=manoeuvre(p);
  const {wheel:steer,advance,turn,bank,spring,pitch,stop,door}=motion;
  const travel=(p.travel??time*walk*3.2)/(p.scale||1);
  // Lock the tyres to the ground. The inner and outer front wheels
  // describe different arcs about the same centre of rotation.
  m.group(Math.sin(turn)*length,0,advance+length*(Math.cos(turn)-1),turn,()=>{
    if(cycle){
      const lean=-.231*steer-.162*turn;
      m.group(0,0,0,0,()=>delivery(m,p,steer,(travel+advance)/.132),1,0,lean);
      return;
    }
    const curvature=Math.tan(steer*.86)/base;
    for(const d of sides)for(const f of sides){
      const u=1-d*.556*curvature,w=f>0?curvature*base:0;
      const lock=Math.atan2(w,u);
      const along=advance-.556*d*turn;
      const path=f>0?along*Math.hypot(u,w)/u:along;
      wheel(m,.556*d,.207,length*f,.207,(travel+path)/.207,d,lock);
    }
    const pivot=bus?.464:.361;
    m.group(0,pivot+spring,0,0,()=>m.group(0,-pivot,0,0,()=>{
      surface(m,finish.metal,()=>rigid(m,'car/'+id,part=>chassis(part,bus)),enamel);
      fleetTrim(m,bus,p.kit?.pattern);
      indicators(m,bus,stop>.193||p.braking,steer,door,
        (Math.abs(steer)>.131||door>.01)&&Math.sin(time*11.4)>-.25);
      drive(m,p,bus,motion);
    }),1,pitch,bank);
  });
}
