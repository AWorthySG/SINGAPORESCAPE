// The bronze guardian wears an eight-panel metal hat. Its crane arm
// unfolds and the gantry hook drops out of the opposite gauntlet.
import {eave} from './shipyard.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {joint,gem,sides,bead,brass,gold,gleam} from './forms.js';
import {ink,sculpture,tau} from './finish.js';

function roof(m,p,chip){
  m.lathe([[.471,0,0,ink],[.526,.178,.169,ink],[.592,.246,.191,ink],
    [.686,.278,.224,ink],[.734,.268,.209,ink],[.804,.212,.167,ink],[.878,0,0,ink]],13,false);
  for(const d of sides){
    m.curve([[0,.612,.21,.013,brass],[d*.09,.561,.187,.014,gold],
      [d*.219,.635,.117,.023,brass],[d*.251,.729,.093,.009,gold]],6);
  }
  for(const d of sides){
    m.group(d*.091,.682,.211,d*.23,()=>{
      m.ellipsoid(0,0,0,.069,.033,.019,gold,10,5);
      m.rod(-d*.038,-.023,.018,d*.05,.022,.019,.013,gleam,6);
    },1,0,d*.264);
  }
  if(chip)return;
  m.lathe([[.773,.266,.266,ink],[.799,.46,.46,0x592638],[.834,.465,.465,brass],
    [.849,.413,.413,0x592638],[.969,.143,.143,0x673833],[1.039,.056,.056,gleam],[1.038,0,0,gold]],8,false);
  for(let j=0;j<8;j++)m.group(0,.832,0,j*tau/8,()=>{
    m.rod(0,0,.459,0,.182,.071,.018,0x6f3927,6);
    m.rod(0,.026,.456,0,.188,.071,.009,gleam,5);
  });
  eave(m,p.c);
  gem(m,0,.867,.48,.058,gold);
}
function apron(m,p){
  const {c,k}=p;
  m.lathe([[.079,0,0,ink],[.092,.25,.172,c],[.219,.286,.191,0x573240],
    [.267,.264,.181,brass],[.301,.281,.184,k],[.482,.29,.203,c],[.529,.213,.176,brass],
    [.559,.162,.107,0x5a3748],[.581,0,0,ink]],10,false);
  for(const d of sides){
    m.group(.174*d,.272,.126,d*.248,()=>{
      m.block(0,-.073,.023,.197,.194,.088,gold,.027);
      m.block(0,-.071,.064,.17,.161,.054,c,.022);
      if(!m.coarse)for(let i=-1;i<=1;i++)m.rod(i*.039,-.109,.094,i*.039,-.021,.094,.008,brass,5);
    },1,-.19,d*.436);
    m.curve([[.236*d,.522,.049,.041,brass],[.136*d,.491,.142,.026,gold],[.008*d,.417,.229,.021,gleam]],7);
  }
  gem(m,0,.402,.212,.106,0xffdf89);
}
function tackle(m,p,d,chip){
  if(chip)return;
  const swing=.057+.243*p.prep+.336*p.drive;
  if(d<0){
    for(const i of sides)m.rod(i*.061,-.048,-.069,i*.061,-.026,-.114-swing,.021,gold,6);
    for(let j=0;j<4;j++)m.rod((j%2?.061:-.061),-.026,-.109-swing*j*.25,
      (j%2?-.061:.061),-.026,-.109-swing*(j+1)*.25,.014,brass,6);
    return;
  }
  m.group(0,-.116,.031,0,()=>{
    const y=-.086-.267*p.prep-.129*p.drive;
    m.rod(0,0,0,0,y,0,.014,ink,6);
    m.curve([[0,y,0,.028,gold],[0,y-.063,.041,.034,brass],[.076,y-.099,.058,.026,gold],
      [.118,y-.049,.071,.008,gleam]],8);
  },1,-p.drive*1.285,.209*p.beat);
}
// Broad articulated bronze grips protect the pulley and gantry mechanism.
function gauntlet(m,p,chip,d){
  const alloy=chip?0x4e3949:p.c;
  m.group(0,0,-.044,0,()=>m.lathe([[-.128,.104,.114,ink],[-.105,.133,.147,brass],
    [-.086,.149,.161,gold],[-.067,.145,.148,alloy],[.025,.16,.158,alloy],
    [.059,.163,.166,brass],[.074,.17,.174,gold],[.089,.159,.166,p.k],
    [.117,.139,.148,alloy],[.118,0,0,alloy]],16,true),1,1.571);
  if(chip)return;
  for(let j=-1;j<=1;j++){
    const v=d*.094*j;
    m.group(v,.008,.113-.021*j*j,.216*j*d,()=>{
      m.curve([[0,.092,-.053,.034,brass],[0,.081,-.004,.058,p.k],
        [0,.03,.051,.057,p.c],[0,-.019,.054,.048,brass],
        [0,-.06,.022,.046,p.k],[0,-.088,-.026,.028,ink]],10);
      m.ellipsoid(0,.042,.103,.029,.026,.012,gold,9,5);
      if(!m.coarse)m.curve([[-.04,-.011,.081,.005,ink],[0,-.012,.105,.006,brass],
        [.041,-.011,.084,.005,ink]],6);
    });
  }
  m.curve([[-.121*d,.013,0,.059,alloy],[-.16*d,-.042,.046,.054,brass],
    [-.131*d,-.083,.104,.046,p.k],[-.079*d,-.094,.133,.036,gold]],9);
}
export function guardian(m,p){
  const y=.082*Math.abs(p.step)-.046*p.prep;
  for(const d of sides) {
    const h=.084+.069*Math.max(0,p.step*d);
    m.group(.129*d,h,.103*p.step*d,d*.156,()=>{
      m.lathe([[-.084,0,0,ink],[-.079,.113,.153,ink,.029],[-.059,.126,.164,brass,.038],
        [-.036,.125,.162,p.c,.039],[.016,.119,.144,p.c,.027],[.071,.113,.102,0x4b3343],
        [.137,.108,.095,gold],[.165,0,0,p.c]],16,true);
      for(const i of sides)bead(m,i*.051,.018,.153,.012,gleam);
    });
  }
  m.group(0,y,.083*p.drive,.128*p.drive,()=>{
    sculpture(m,'guardian/coats/'+p.c,q=>apron(q,p));
    joint(m,p,0,.084,.883,.251,.211,chip=>sculpture(m,'guardian/roof/'+chip,q=>roof(q,p,chip)));
    for(const d of sides){
      const slam=p.drive*(d<0?1:.621),x=d*(.342-.112*slam);
      const h=.416+.028*p.beat+.179*p.prep-.114*slam;
      const z=.141+.337*slam;
      m.rod(d*.221,.474,0,x,h,z,.134,0x633c39,8);
      m.group(x,h,z,-.12*d,()=>{
        joint(m,p,d<0?1:2,0,0,.104,.187,chip=>{
          tackle(m,p,d,chip);
          sculpture(m,'guardian/arm/'+p.c+'/'+d+'/'+chip,q=>surface(q,finish.metal,()=>gauntlet(q,p,chip,d)));
        });
      },1,.349*slam-.389*p.prep,d*(.425+.098*p.beat));
    }
  },1,.186*p.drive-.107*p.prep);
}
