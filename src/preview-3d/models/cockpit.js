import {bead,gleam,gold,ink,pearl,sides,silver,smile,stroke} from './figure.js';
import {steeringWheel,keyFob} from './driverGear.js';
import {arm} from './joints.js';
import {costume} from './costume.js';

const navy=0x1d3451,suede=0x375568,piping=0x708590,green=0x0d8e6e;
function dial(m,x,y,z,r){
  m.rod(x,y,z,x,y,z-.021,r,silver,13);
  m.rod(x,y,z-.021,x,y,z-.026,r*.837,ink,13);
  for(let j=0;j<7;j++){
    const a=(j-3)*.63;
    bead(m,x+Math.sin(a)*r*.65,y+Math.cos(a)*r*.65,z-.026,.004,j>4?gold:pearl);
  }
  m.rod(x,y,z-.027,x-.24*r,y+.57*r,z-.027,.005,0xfa6a41,5);
}
// Dashboard details have an inside and an outside face. The bus fare
// reader and PHV satnav stay mounted to the dash on cobbles and turns.
export function dashboard(m,bus){
  const axle=bus?.954:.502,h=bus?.779:.773;
  const seatZ=bus?.244:-.267;
  if(bus){
    for(const d of sides){
      // Recessed front handrail and yellow stowage rail, behind the fare reader.
      m.curve([[.479*d,.564,.434,.019,gold],[.478*d,.862,.441,.019],
        [.472*d,.962,.373,.019],[.469*d,.984,.236,.019]],7);
      m.block(.478*d,.653,.434,.054,.052,.049,navy,.017);

    }
  }else{
    // A leather head restraint and two chrome adjustment pins.
    for(const d of sides)m.rod(d*.155,1.011,-.197,d*.155,1.202,-.197,.017,silver,7);
    m.block(0,1.214,-.196,.532,.176,.156,navy,.063);
    m.block(0,1.194,-.134,.477,.127,.046,suede,.021);
  }
  m.group(0,h-.037,seatZ,0,()=>{
    m.block(0,.056,0,.714,.751,.113,navy,.052);
    for(const d of sides) {
      m.curve([[.28*d,-.17,.077,.084,suede],[.306*d,.034,.078,.076],[.295*d,.296,.064,.065],[.218*d,.374,.064,.042]],9);
      m.curve([[.33*d,-.144,.116,.011,piping],[.345*d,.041,.13,.011],[.327*d,.307,.117,.011],[.234*d,.387,.076,.011]],6);
    }
    m.block(0,.373,.004,.48,.191,.117,suede,.058);
    for(let i=0;i<3;i++)m.box(0,.324+.042*i,.067,.312,.009,.008,navy);
  });
  m.group(0,h,axle,0,()=>{
    m.block(0,-.026,0,.908,.136,.168,navy,.056);
    m.block(0,.016,0,.817,.077,.171,suede,.033);
    m.block(0,.047,-.013,.348,.159,.123,ink,.046);
    for(const d of sides)dial(m,.077*d,.06,-.071,.061);
    m.rod(0,.021,-.035,0,.146,-.078,.051,ink,10);
    m.group(-.377,.096,-.051,-.41,()=>{
      m.rod(0,-.102,.023,0,.057,.019,.024,ink,7);
      m.block(0,.039,0,.15,.214,.056,ink,.025);
      m.block(0,.056,-.034,.129,.143,.014,bus?green:0x66adb8,.006);
      m.block(0,.036,.028,.117,.149,.009,bus?0x4c6170:navy,.004);
      if(bus) {
        for(let i=1;i<=3;i++)m.curve([[.022*i,.071,-.046,.005,gleam],[0,.082+.017*i,-.046,.005],[-.022*i,.071,-.046,.005]],5);
        for(let i=-1;i<=1;i++)m.box(i*.032,-.041,-.03,.016,.013,.013,i===0?gold:silver);
        m.box(0,.056,.036,.085,.061,.009,green);
      }else{
        stroke(m,[[-.041,-.004,-.048],[-.012,.019,-.048],[-.036,.052,-.048],[.026,.066,-.048],[.02,.093,-.048]],.006,gleam,5);
        bead(m,.02,.093,-.05,.012,0xfd6355);
        bead(m,.031,.092,.037,.014,silver);
      }
    },1,-.184);
    for(const d of sides) {
      m.rod(.238*d,.032,.064,.238*d,.032,.097,.031,ink,10);
      m.block(.265*d,.039,-.013,.126,.046,.081,navy,.019);
      for(let i=-1;i<2;i++)m.box(.269*d+.027*i,.063,-.015,.009,.009,.05,silver);
    }
  });
}

// Map a grip on the fixed rim back to the swaying driver's coordinates.
// Apply inverse pitch then inverse bank. No steering column follows a
// bobbing chest, and the hands always stay on opposite sides of the rim.
export function unlean(x,y,z,tilt,bank) {
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const h=c*y+s*z;
  return [Math.cos(bank)*x+Math.sin(bank)*h,
    -Math.sin(bank)*x+Math.cos(bank)*h,c*z-s*y];
}
export function drive(m,p,bus,motion){
  const {wheel:steer,turn:yaw,bump,stop,check,nod,drive,back,recoil,load}=motion;
  const {id,kit,time,walk,hurt}=p;
  const turn=-steer*(bus?1.66:1.52);
  const tilt=-.572;
  const z=bus?.58:.548,y=bus?.578:.599;
  const radius=bus?.916:.963;
  // The belts take the driver's weight just after the wheels stop.
  // Keep the head partly level while the shoulders wind the wheel.
  const lean=nod-.067*drive+.052*check+.038*load;
  const bank=.132*yaw-.086*steer+.053*back*yaw;
  const x=-.091*yaw+.031*steer;
  const down=.047*bump+.036*check-.013*recoil-.005*Math.sin(time*2.42);
  const forward=.046*stop+.018*bump-.034*check-.023*drive;
  m.group(0,bus?.507:.413,bus?.518:.005,0,()=>{
    m.group(0,y,z,0,()=>steeringWheel(m,bus?kit?.pattern:null),radius,tilt,turn);
    if(!bus&&kit?.pattern) m.group(.197,.548,.577,.262,()=>{
      m.group(0,-.254,0,0,()=>keyFob(m,kit.pattern));
    },.282,-.481*bump+.347*recoil+.111*drive+.054*Math.sin(time*3),steer*.552-.381*yaw);
    m.group(x,-down,forward,0,()=>{
      const look=motion.look-.203*yaw;
      const shoulders=.298*steer-.175*yaw+.042*load;
      m.group(0,0,0,look,()=>smile(m,hurt));
      m.group(0,0,0,shoulders,()=>costume(m,id,time,walk,kit,{turn:shoulders,look,drag:-yaw*.31,lightCloth:p.lightCloth}));
      const last=m.stance;
      m.stance={turn:shoulders};
      for(const d of sides){
        const a=.298*d+turn;
        const w=d*radius*.317*Math.sin(a);
        const position=unlean(d*radius*.317*Math.cos(a)-x,
          y+w*Math.cos(tilt)+down,z+w*Math.sin(tilt)-forward,lean,bank);
        arm(m,d,position,bus?0xb878b4:green);
      }
      m.stance=last;
    },1,lean,bank);
  },bus?.68:.76);
}
