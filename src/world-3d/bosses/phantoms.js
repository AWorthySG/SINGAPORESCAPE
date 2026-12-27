import {closedHand} from '../../preview-3d/models/hands.js';
import {scroll} from './brush.js';
import {joint,bead,loop,gem,shade,sides,slate,red,gold,brass,pearl,cream,wood,ice,gleam,leaf,pink} from './forms.js';
import {gaze,blush,coronet,frown,ink,sculpture,tau} from './finish.js';
import {billow} from './gales.js';

const navy=0x263253, lilac=0xb863db;
export function smile(m,x,y,z,r,d,c=ink){
  m.curve([[x-.967*d*r,y-r*.328,z+r*.092,r*.112,c],[x-.651*d*r,y+r*.239,z+r*.12,r*.241,c],
    [x+.091*d*r,y+.524*r,z,r*.247,c],[x+.756*d*r,y+.167*r,z-.129*r,r*.181,c],
    [x+.97*d*r,y-r*.312,z-.286*r,r*.066,c]],7);
}
export function grin(m,x,y,z,r,wide,fang=false){
  const h=r*wide;
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,r,h,r*.226,ink,13,8);
    if(wide>.419)m.ellipsoid(0,-h*.416,r*.192,r*.694,h*.492,r*.109,0xff708e,10,6);
    if(fang)for(const d of sides)m.frustum(.639*d*r,-.043*h,.259*r,.002,.191*r,r*.533,cream,7);
  });
}
function anchor(m){
  loop(m,0,.027,.001,.011,.011,.004,gold,10);
  m.rod(0,.018,0,0,-.031,0,.005,gold,5);
  m.rod(-.021,.006,0,.021,.006,0,.004,gold,6);
  for(const d of sides)m.curve([[0,-.032,0,.004,gold],[.031*d,-.019,0,.006,gold],[d*.036,-.006,0,.002,gold]],5);
}
function uniform(m,chip){
  m.lathe([[-.127,.314,.293,navy],[-.1,.319,.291,navy],[-.071,.31,.279,0x334579],
    [.061,.281,.277,navy],[.084,.327,.304,pearl],[.114,.309,.299,cream],[.127,.283,.261,navy]],15);
  for(const d of sides){
    for(let i=0;i<2;i++)bead(m,.098*d,-.059+.072*i,.271,.019,gold);
    m.rod(0,.063,.314,.234*d,.139,.174,.015,cream,7);
    m.rod(0,.082,.31,.211*d,.156,.191,.019,navy,7);
  }
  if(!chip)m.group(-.019,.508,0,0,()=>{
    m.lathe([[-.048,.199,.199,navy],[-.011,.222,.221,pearl],[.039,.252,.25,cream],[.069,.251,.251,pearl],
      [.092,.194,.192,cream],[.101,0,0]],17,true);
    m.ellipsoid(0,-.031,.173,.157,.027,.106,navy,13,6);
  },1,.049,.218);
}
function sheet(m,p,s,chip){
  const {c,k}=p;
  if(s.shroud)m.lathe([[-.444,.381,.294,k],[-.333,.332,.252,c],[-.137,.267,.207,c],
    [.204,.247,.204,c],[.371,.21,.175,c],[.446,.139,.102,c],[.471,0,0,c]],16,true);
  else m.ellipsoid(0,-.039,0,.318,.284,.279,c,16,10);
  const n=s.shroud?10:8;
  for(let i=0;i<n;i++){
    if(chip&&i>4&&i<8)continue;
    const a=i*tau/n;
    const x=(s.shroud?.316:.224)*Math.sin(a);
    const z=(s.shroud?.221:.176)*Math.cos(a);
    if(s.shroud)billow(m,x,-.351,z,.126,c,a);
    else{
      const height=-.206+.024*Math.sin(i*2.117);
      m.ellipsoid(x,height,z,.116,.113,.119,c,11,6);
      if(s.sailor)m.curve([[x,height,z,.104,c],[x*1.168,height-.071,z,.066,c],[x*1.376,height-.032,z,.002,ice]],7);
    }
  }
  if(s.sailor||s.shroud)for(const d of sides){
    for(let j=0;j<3;j++){
      const y=s.sailor?-.257:-.39;
      if(chip&&d>0)continue;
      scroll(m,d*(.118+.093*j),y+.011*j,.204-.083*j,d,.567,
        s.sailor?0x6698d1:0x665f94,s.sailor?ice:0xc7a3ed,d*.093,.634*d);
    }
    if(s.shroud){
      m.curve([[.063*d,.361,.094,.026,0xedd5ef],[d*.166,.224,.107,.032,0xc3a6d3],
        [.204*d,.041,.113,.029,0x98779e],[.229*d,-.151,.178,.024,0xe59ccb],
        [d*.293,-.272,.24,.008,0xe3bdf6]],8);
    }
  }
  if(s.shroud)for(const d of sides)m.curve([[.121*d,.403,.022,.028,k],[.194*d,.261,.071,.038,k],
    [.186*d,-.096,.102,.043,k],[d*.221,-.331,.155,.069,c]],7);
  if(s.sailor)m.group(0,-.057,0,0,()=>uniform(m,chip));
  if(s.hungry){
    if(!chip)for(const d of sides){
      scroll(m,.264*d,-.069,.082,d,.593,0x8cce69,0xc3e695,.42*d);
      m.curve([[.018*d,.237,.273,.018,gold],[.106*d,.267,.212,.013,0xffeb8a],[.141*d,.29,.184,.005,gleam]],6);
    }
    if(!chip)m.group(.029,.438,0,0,()=>coronet(m,.164,red),1,.14,-.197);
    m.group(0,-.013,0,0,()=>{
      m.frustum(0,0,0,.327,.326,.097,gold,15);
      for(let i=-1;i<=1;i++)m.group(0,0,0,.31*i,()=>{
        m.block(0,0,.322,.073,.076,.014,red,.004);
        m.box(0,0,.332,.049,.051,.013,0xffdc65);
      });
    },1,0,.41);
  }
}
function mantle(m,p,s,chip){
  const {c,k}=p;
  const cape=s.shade?0xad226b:0x8c1b3b;
  m.ellipsoid(0,-.052,0,.318,.291,.262,c,15,9);
  m.ellipsoid(0,-.077,.134,.224,.206,.163,s.shade?lilac:0xff8974,14,9);
  if(!chip) {
    m.lathe([[-.353,.427,.242,k,-.119],[-.283,.414,.219,cape,-.107],[.082,.326,.187,k,-.093],
      [.142,.239,.121,k,-.058]],14,true);
    for(const d of sides){
      const edge=s.shade?0xf84495:gold;
      m.curve([[.009*d,.059,.289,.031,edge],[.253*d,.014,.221,.081,cape],
        [.34*d,-.111,.077,.107,cape],[.37*d,-.249,.056,.089,cape],[.39*d,-.324,-.024,.011,k]],8);
      m.curve([[.009*d,.062,.344,.018,edge],[.249*d,-.05,.263,.019,edge],
        [.332*d,-.19,.177,.018,edge],[.39*d,-.321,.026,.017,edge]],7);
      m.ellipsoid(.229*d,.067,.119,.177,.052,.135,cape,11,7);
    }
  }
  if(s.demon)for(const d of sides){
    const horn=[[.18*d,.307,.004,.083,k],[.296*d,.284,.008,.098,0x8c2144],
      [.349*d,.386,-.021,.069,k],[.32*d,.452,.036,.037,0xaf3341],[.251*d,.493,.047,.002,cream]];
    m.curve(horn,9);
    m.rod(.304*d,.311,-.001,.319*d,.329,-.002,.091,0x571537,10);
  }
}
function bully(m,p,s,chip){
  const {c,k}=p;
  m.ellipsoid(0,-.071,0,.305,.253,.261,c,13,8);
  if(s.earth){
    for(let i=0;i<8;i++) {
      if(chip&&i>3)continue;
      m.group(0,0,0,i*tau/8,()=>{
        if(i>0)m.ellipsoid(0,.116,.218,.149,.182,.147,i%2?0x744632:k,8,5);
        if(i>1&&i<7)m.ellipsoid(0,.241,.22,.164,.163,.154,0x62504e,8,5);
      });
    }
    for(const d of sides){
      m.curve([[.213*d,.283,.083,.062,brass],[.372*d,.334,.064,.101,gold],[.411*d,.219,.104,.073,brass],
        [.322*d,.193,.19,.051,gold],[.29*d,.263,.209,.023,cream]],9);
      for(let i=0;i<4;i++) {
        m.group(.226*d,.341,-.091,0,()=>leaf(m,0,0,0,0,.154,i%2?0x7fbf24:0x499228),1,.77*i,d*.641*i);
      }
    }
    return;
  }
  m.frustum(0,-.137,0,.291,.269,.131,k,13);
  for(let i=-3;i<=3;i++)m.group(0,0,0,i*.251,()=>bead(m,0,-.028+.011*i*i,.265,.036,gold));
  gem(m,0,-.052,.301,.084,gold);
  if(!chip)m.group(.026,.392,0,0,()=>{
    m.frustum(0,.051,0,.19,.171,.153,0x352549,13);
    m.frustum(0,-.026,0,.199,.201,.03,gold,13);
  },1,0,.209);
  for(const d of sides){
    m.sweep([[.199*d,.199,.011,.063,c],[.306*d,.182,.021,.083,c],[.434*d,.257,-.019,.002,c]],8);
    for(let i=0;i<3;i++)m.frustum(d*(.226+.056*i),-.343,.189-i*.064,.053,.053,.042+.052*i,gold,10);
  }
}
function visage(m,p,s,chip){
  const {c}=p;
  m.ellipsoid(0,.198,0,s.shroud?.216:.296,.218,s.shroud?.191:.246,c,15,9);
  const z=s.shroud?.169:.231, open=s.shade||s.sailor;
  if(s.demon)m.group(0,.402,-.006,0,()=>coronet(m,.159,red));
  if(s.earth) {
    grin(m,0,.067,.222,.102,.474,true);
    m.ellipsoid(0,.117,.197,.153,.077,.081,0xe06338,12,7);
    for(const d of sides)m.ellipsoid(.043*d,.123,.268,.019,.024,.011,ink,8,5);
  }
  for(const d of sides){
    if(open||s.hungry||s.shroud) {
      smile(m,d*.113,.231,z,.051,d,chip?slate:ink);
      if(!open&&!chip)m.rod(d*.046,.288,z-.004,d*.152,.336,z-.059,.015,ink,6);
    }else gaze(m,d*.117,.211,z,.041,1,ink,.401);
    if(!s.earth)blush(m,d*.173,.166,z-.039,.046);
  }
  if(open)grin(m,0,.157,z+.015,.069,.757);
  else if(s.demon||s.toy)grin(m,0,.146,z+.031,.086,.351,true);
  else if(s.hungry)frown(m,0,.16,z+.013,.043);
}
export function phantom(m,p) {
  const {key,c,drive,prep,beat,step}=p;
  const s={shroud:key==='hantu_tinggi',demon:key==='demon_lord',hungry:key==='hungry_ghost_king',
    sailor:key==='changi_phantom',shade:key==='shadow_sovereign',toy:key==='toyol_kingpin',earth:key==='jembalang_lord'};
  const float=s.shroud||s.sailor||s.hungry;
  const h=float?.572+.047*beat:.381+.042*Math.abs(step)+.012*beat;
  if(!float)for(const d of sides){
    const y=.086+.085*Math.max(d*step,0),z=.126+.083*d*step;
    m.ellipsoid(.169*d,y,z,.142,.091,.143,c,12,7);
    for(let i=-1;i<=1;i++)m.ellipsoid(.169*d+.067*i,y-.015,z+.083,.051,.064,.087,c,9,6);
  }
  m.group(0,h-.059*prep,.174*drive,.211*step,()=>{
    joint(m,p,0,-.237,s.shroud?-.087:.022,0,.137,chip=>{
      sculpture(m,key+'/drape/'+c+'/'+chip,q=>{
        if(float)sheet(q,p,s,chip);
        else if(s.shade||s.demon)mantle(q,p,s,chip);
        else bully(q,p,s,chip);
      });
    });
    if(!p.arm&&(s.shade||s.demon))for(const d of sides){
      const tone=s.demon?0x88263a:0x5e1e62;
      scroll(m,d*.238,-.126,.083,d,.751,tone,s.demon?gold:pink,d*.419);
      m.curve([[.236*d,.04,.153,.046,tone],[.168*d,-.034,.286,.039,tone],
        [.091*d,-.071,.311,.024,s.demon?gold:pink],[0,-.063,.319,.013,gleam]],8);
      if(s.demon)m.curve([[.183*d,.367,.023,.057,0x68173b],[.274*d,.414,.006,.067,0x93213e],
        [.322*d,.482,.01,.044,0xd84d53],[.278*d,.521,.04,.008,cream]],9);
    }
    if(!p.arm&&s.toy)for(let i=0;i<8;i++) {
      const a=i*tau/8;
      m.frustum(.267*Math.sin(a),-.323,.312*Math.cos(a),.048,.048,.023,gold,9);
    }
    const expression=chip=>m.group(0,s.shroud||s.toy||s.earth?0:s.sailor?.016:.044,s.shroud?.039:s.earth?.077:.049,0,()=>
      sculpture(m,key+'/face/'+c+'/'+chip,q=>visage(q,p,s,chip)));
    if(s.hungry||s.shroud)joint(m,p,2,0,.192,.172,.091,expression);
    else{
      expression(false);
      const x=s.toy?.283:0,y=s.shade?.431:s.toy?-.092:s.sailor?.416:.021;
      const z=s.toy?-.176:s.shade?0:s.sailor?.249:.342;
      joint(m,p,2,x,y,z,.104,chip=>{
        if(s.toy){
          m.ellipsoid(x,y,z,.186,.151,.171,wood,11,7);
          m.frustum(x,y+.143,z,.078,.052,.057,brass,9);
          if(!chip)for(let i=-1;i<=1;i++)bead(m,x+.039*i,y+.187,z,.028,gold);
        }
        if(chip)return;
        if(s.shade)m.group(0,.447,0,0,()=>coronet(m,.164,pink));
        if(s.sailor)m.group(-.017,.466,.248,0,()=>anchor(m),1.296);
        if(s.earth)gem(m,0,-.034,.264,.079,red);
        if(s.demon)gem(m,0,.046,.326,.079,gold);
      });
    }
    if(s.shade)gem(m,0,.041,.32,.079,gold);
    for(const d of sides){
      const reach=d<0?drive:drive*.786,wide=s.shroud?.352:s.shade?.269:.341;
      const x=d*(wide-.127*reach+.056*prep);
      const y=(s.shade||s.demon?-.132:.003)+.097*prep+.05*reach+.029*d*beat;
      const z=(s.shade||s.demon?.172:s.earth?.225:.123)+(s.shroud?.48:.36)*reach;
      const hand=chip=>{
        m.curve([[.216*d,.067,0,.081,c],[x,.011,.016,.085,s.sailor?navy:c],
          [x,y,z,.067,s.sailor?pearl:c]],8);
        const radius=s.earth?.145:.09;
        if(s.sailor)m.rod(x,y,z-.087,x,y,z-.013,.105,navy,10);
        if(!chip&&!s.earth&&!s.demon){
          m.group(x,y,z,-.344*d,()=>closedHand(m,d,c,shade(c,1.153),false,s.shroud),.94,.228,-d*.459);
          return;
        }
        m.ellipsoid(x,y,z,radius,radius,radius,c,11,7);
        if(s.earth&&!chip){
          for(let j=0;j<3;j++)m.ellipsoid(x+.083*d,y+.024*j,z+.067*j,.086,.067,.061,
            j%2?0xaa5827:0xdd7b18,8,6);
          m.sweep([[x-.085,y+.058,z+.114,.009,gold],[x+.004,y+.007,z+.148,.016,0xff7812],
            [x+.077,y+.039,z+.132,.009,gold],[x+.119,y-.009,z+.079,.004,gold]],6);
          m.sweep([[x,y,z+.148,.011,0xff7821],[x-.023,y-.107,z+.097,.006,gold]],6);
        }
        if(!chip&&!s.shade&&!s.sailor)for(let i=-1;i<=1;i++){
          const u=x+i*radius*.449;
          m.curve([[u,y,z+.033,.031,c],[u,y-.013,z+.071,.027,c],
            [u,y-.057,z+.096,s.demon||s.earth?.003:.019,s.earth?cream:c]],6);
        }
      };
      if(d<0)joint(m,p,1,x,y,z,.103,hand);else hand(false);
    }
  },1,.21*drive-.112*prep,.076*step);
}
