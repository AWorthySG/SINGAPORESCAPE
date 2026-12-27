import {slingBag,keyFob,steeringWheel,fleetTrim} from './driverGear.js';
import { fittings, indicators, deliveryTrim } from './coachwork.js';
import { shoe } from './shoes.js';
import { arm, ease } from './joints.js';
import { badge, boots, gold, gleam, ink, pearl, rigid, silver, sides, smile } from './figure.js';
import { costume } from './costume.js';

const rubber=0x1c2434,windowBlue=0x245372,navy=0x19304a,sky=0x79cacc,red=0xf54b3c;
const fleet=0x008d67, cream=0xfff9e3, busPaint=0x91c938;
const axle={bus_captain:.798,grab_driver:.634,delivery_rider:.47};

function wheel(m,x,y,z,r,t,side,steer=0) {
  m.group(x,y,z,Math.PI/2+steer,()=>{
    m.rod(0,0,-.075,0,0,.075,r,rubber,18);
    m.rod(0,0,side*.074,0,0,side*.089,r*.62,silver,14);
    m.rod(0,0,side*.088,0,0,side*.098,r*.309,navy,10);
    for (let i=0;i<5;i++) {
      const a=i*1.257+t;
      m.rod(.276*r*Math.sin(a),.276*r*Math.cos(a),side*.101,.5*r*Math.sin(a),.5*r*Math.cos(a),side*.101,r*.074,ink,4);
    }
  });
}
function chassis(m,bus) {
  fittings(m,bus);
  const paint=bus?busPaint:fleet, length=bus?2.48:1.986, end=length*.5;
  m.block(0,.359,0,1.22,.384,length,paint,.096);
  m.block(0,.241,0,1.18,.12,length+.042,navy,.038);
  m.block(0,.488,0,1.232,.073,length-.036,cream,.032);
  m.block(0,.566,0,1.222,.104,length-.026,paint,.045);
  for (const d of sides) {
    m.block(d*.607,.49,0,.031,.076,length-.193,cream,.012);
    m.block(d*.448,.409,end-.02,.192,.115,.062,cream,.026);
    m.block(d*.449,.416,end+.014,.131,.061,.014,gleam);
    m.block(d*.449,.403,-end+.01,.203,.141,.071,red,.025);
    m.block(d*.449,.421,-end-.027,.141,.036,.014,gleam,.007);
    m.rod(d*.535,.753,.406,d*.685,.839,.44,.031,navy);
    m.block(d*.691,.869,.433,.119,.118,.087,paint,.035);
  }
  m.block(0,.388,end,.499,.119,.031,navy,.011);
  for (let i=0;i<2;i++) m.block(0,.367+i*.048,end+.018,.396,.013,.009,silver,.004);
  for (const d of sides) m.block(0,.259,d*(end+.022),.243,.073,.026,gold,.009);
  if (bus) {
    // Open driver cab and wraparound side glazing on the passenger cabin.
    m.block(0,.898,-.488,1.171,.739,1.431,navy,.069);
    m.block(0,1.323,-.461,1.229,.156,1.576,cream,.068);
    m.block(0,1.414,-.598,.757,.098,.619,silver,.034);
    m.block(0,.922,-1.206,1.069,.466,.062,windowBlue,.03);
    m.block(0,1.224,-1.248,.454,.109,.045,ink);
    for (const d of sides) {
      for (let j=0;j<3;j++) {
        const z=.001-.387*j;
        m.block(d*.579,.938,z,.051,.511,.339,windowBlue,.024);
        m.rod(d*.608,.764,z-.131,d*.608,1.152,z+.109,.011,sky,5);
        m.block(d*.615,.689,z,.016,.039,.303,0x5fb3ba);
      }
      m.rod(d*.546,.593,.988,d*.546,1.327,.968,.046,navy);
      m.rod(d*.549,1.327,.968,d*.549,1.327,.198,.046,busPaint);
    }
    m.block(0,.634,1.202,.779,.143,.059,ink,.021);
    // Amber destination display with an arrow and a double-digit route.
    for (const d of sides) {
      m.rod(-.144,.633,1.238,-.218,.633+.04*d,1.238,.013,gold);
      m.rod(-.259,.633,1.238,-.144,.633,1.238,.013,gold);
    }
    for (const x of [.083,.191]) {
      for (const y of [.593,.633,.673]) m.box(x,y,1.239,.068,.012,.009,gold);
      for (const d of sides) m.box(x+.033*d,.633,1.239,.012,.079,.01,gold);
    }
  } else {
    m.block(0,.658,.656,1.128,.139,.611,paint,.064);
    m.block(0,.666,-.717,1.134,.191,.507,paint,.072);
    m.block(0,.855,-.477,1.086,.566,.388,windowBlue,.081);
    m.block(0,1.157,-.457,1.144,.117,.448,cream,.058);
    for (const d of sides) {
      m.rod(d*.512,.638,.43,d*.516,1.177,-.36,.046,paint);
      m.block(d*.598,.633,-.114,.036,.117,.796,cream,.017);
      m.block(d*.621,.646,-.242,.022,.05,.152,fleet);
      m.block(d*.621,.39,.064,.023,.095,.257,cream,.009);
    }
    m.ellipsoid(0,.737,.66,.108,.021,.136,pearl);
    m.ellipsoid(0,.751,.66,.066,.016,.084,fleet);
    m.block(0,1.273,-.462,.397,.131,.172,fleet,.044);
    badge(m,0,1.276,-.373,.057,gold);
  }
}

function scooter(m,p,turn,spin) {
  const {id,walk,time,hurt,release:k,ready:r,t,slot}=p;
  deliveryTrim(m,turn);
  const wide=slot==='X', cover=slot==='C';
  m.block(0,.148,0,.262,.079,.937,navy,.039);
  m.block(0,.186,0,.242,.039,.771,busPaint,.017);
  for (const d of sides) wheel(m,0,.133,.475*d,.132,spin,d,d>0?turn:0);
  m.rod(0,.16,.476,0,.882,.376,.052,navy);
  m.rod(0,.325,.459,0,.783,.396,.055,busPaint);
  m.group(0,.206,-.083,0,()=>{
    boots(m,0,0,false,side=>shoe(m,side,id));
    smile(m,hurt); costume(m,id,time,walk,p.kit);
    const end=ease(t,.53,.763)-ease(t,.763,1);
    const yaw=turn*.74;
    m.group(0,.765,.516,yaw,()=>{
      m.rod(-.386,0,0,.386,0,0,.035,ink);
      for (const d of sides) m.rod(d*.278,0,0,d*.39,0,0,.045,fleet);
      m.rod(0,0,0,0,0,.088,.069,pearl);
    });
    arm(m,1,[.322*Math.cos(yaw),.765,.516-.322*Math.sin(yaw)],fleet);
    const reach=cover?.1:wide?.39:.231;
    const through=Math.max(0,Math.sin(t*Math.PI));
    const hand=[-.563-r*.176+k*reach-.112*through,.617+.247*r+(cover?.339:.244)*k,.081+.493*k-.219*r+.246*end];
    arm(m,-1,hand,fleet);
    m.group(...hand,-.698*r+(wide?1.053:.791)*end,()=>slingBag(m,p.kit?.pattern),1,-(cover?.786:1.61)*k-(wide?1.214:.52)*end,.16-.704*r);
  },.884,0,-.224*turn);
}

export function vehicle(m,p) {
  const {id,time,walk,hurt,ready:r,release:k,t,slot}=p;
  const bus=id==='bus_captain',cycle=id==='delivery_rider', axleZ=axle[id];
  const brake=slot==='C'&&bus, bend=slot==='X'&&bus;
  const cut=slot==='C'&&!bus;
  const follow=ease(t,.53,.717)-ease(t,.717,1);
  const turn=(slot==='T'?.127:slot==='Z'?.271:.159)*(r-follow)+
    (cut?-.468:bend?.603:.062)*k;
  const steer=Math.max(-.64,Math.min(.64,(p.steer||0)+turn));
  const ram=brake?.085:cycle?.122:slot==='X'?.52:slot==='T'?.21:.364;
  const roll=ram*k-.073*r;
  const travel=p.travel??time*walk*3.2;
  const spin=(travel+roll)/(cycle?.132:.207);
  // Steering enters the turn before translation. Roll is applied to the
  // sprung body only. Both axles stay in contact with the ground.
  m.group(Math.sin(turn)*axleZ,0,roll+axleZ*(Math.cos(turn)-1),turn,()=>{
    if (cycle) return scooter(m,p,steer,spin);
    // Each front tyre follows a circle centred on the same point of
    // the rear axle. The outside wheel travels further on a tight turn.
    const wheelbase=2*axleZ,curvature=Math.tan(steer*.86)/wheelbase;
    for(const d of sides)for(const f of sides){
      const u=1-d*.556*curvature,w=f>0?curvature*wheelbase:0;
      const lock=Math.atan2(w,u);
      const travelAtWheel=roll*Math.hypot(u,w);
      wheel(m,.556*d,.207,axleZ*f,.207,(travel+travelAtWheel)/.207,d,lock);
    }
    m.group(0,.014*Math.sin(time*12.9)*walk,0,0,()=>{
      rigid(m,'car/'+id,part=>chassis(part,bus));
      fleetTrim(m,bus,p.kit?.pattern);
      indicators(m,bus,(brake&&k>.14)||p.braking,steer,slot==='T'?.392*r+.85*k:0,
        (Math.abs(steer)>.131||slot==='T')&&Math.sin(time*11.4)>-.25);
      m.group(0,bus?.493:.412,bus?.481:.007,-steer*.374,()=>{
        smile(m,hurt);
        costume(m,id,time,walk,p.kit);
        m.group(0,.609,.557,0,()=>steeringWheel(m,bus?p.kit?.pattern:null),1,-.508,-steer*1.58);
        if(!bus&&p.kit?.pattern)m.group(.194,.548,.577,.262,()=>{
          m.group(0,-.254,0,0,()=>keyFob(m,p.kit.pattern));
        },.282,-.346*k+.051*Math.sin(time*3),steer*.773);
        for (const d of sides) {
          const angle=.333*d-steer*1.58;
          const y=d*.31*Math.sin(angle);
          arm(m,d,[d*.31*Math.cos(angle),.609+y*.874,.557-y*.486],bus?0xb878b4:fleet);
        }
      },bus?.675:.759,.086*r-.115*k);
    },1,.014*r+(brake?.072:-.018)*k+.023*follow,-steer*.093);
  });
}
