// The bronze guardian wears an eight-panel metal hat. Its crane arm
// unfolds and the gantry hook drops out of the opposite gauntlet.
import {joint,gem,sides,bead,brass,gold,gleam} from './forms.js';
import {ink,sculpture,tau} from './finish.js';

function roof(m,p,chip){
  m.ellipsoid(0,.676,0,.281,.218,.239,ink,14,8);
  for(const d of sides){
    m.group(d*.091,.682,.211,d*.23,()=>{
      m.ellipsoid(0,0,0,.069,.033,.019,gold,10,5);
      m.rod(-d*.038,-.023,.018,d*.05,.022,.019,.013,gleam,6);
    },1,0,d*.264);
  }
  if(chip)return;
  m.lathe([[.773,.266,.266,ink],[.799,.46,.46,0x592638],[.834,.465,.465,brass],
    [.854,.456,.456,gold],[.985,.141,.141,0xdd8626],[1.03,.041,.041,gleam],[1.038,0,0,gold]],8,false);
  for(let j=0;j<8;j++)m.group(0,.832,0,j*tau/8,()=>{
    m.rod(0,0,.459,0,.182,.071,.018,0x6f3927,6);
    m.rod(0,.026,.456,0,.188,.071,.009,gleam,5);
  });
  gem(m,0,.837,.466,.051,gold);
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
function gauntlet(m,p,chip){
  m.block(0,0,0,.326,.329,.297,chip?0x4e3949:p.c,.062);
  if(chip)return;
  m.block(0,0,.129,.292,.287,.094,brass,.027);
  m.block(0,0,.17,.248,.242,.047,p.k,.019);
  m.block(0,0,.19,.217,.204,.035,0x9b5028,.015);
  m.block(0,0,.208,.178,.17,.023,0xca7c27,.009);
  for(const d of sides)bead(m,d*.104,.097,.201,.014,gleam);
  if(!m.coarse)for(const d of sides)m.rod(d*.079,-.082,.222,d*.079,.079,.222,.009,gold,5);
}
export function guardian(m,p){
  const y=.082*Math.abs(p.step)-.046*p.prep;
  for(const d of sides) {
    const h=.084+.069*Math.max(0,p.step*d);
    m.block(.129*d,h,.103*p.step*d,.202,.149,.243,0x4b3343,.043);
    m.block(.129*d,h-.019,.118+.103*p.step*d,.193,.087,.026,p.c,.012);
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
          sculpture(m,'guardian/arm/'+p.c+'/'+chip,q=>gauntlet(q,p,chip));
        });
      },1,.349*slam-.389*p.prep,d*(.425+.098*p.beat));
    }
  },1,.186*p.drive-.107*p.prep);
}
