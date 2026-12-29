// The older golems carry what has grown or been built around them.
// These details sit on the turning shoulder frame, below the nameplate.
import {rigid,bead} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,shade,gold} from '../creatures/shapes.js';
import {leaf} from '../field/details.js';

const rail=0x493842,iron=0x7e5553,zinc=0xc5d3d8,paint=0xe96b23;

function jib(m){
  // Triangular truss, two tie rods and a short stack of counterweights.
  for(const d of sides){
    const z=d*.056;
    m.rod(-.978,.012,z,.424,.012,z,.022,paint,6);
    m.rod(-.955,.114,z,.374,.114,z,.019,gold,6);
    m.rod(.013,.248,z,-.697,.114,z,.008,rail,5);
    m.rod(0,.248,z,.337,.114,z,.009,rail,5);
    if(d>0||!m.coarse)for(let i=0;i<10;i++){
      const x=.394-.137*i;
      m.rod(x,.012,z,x-.068,.114,z,.014,iron,6);
      m.rod(x-.068,.114,z,x-.137,.012,z,.011,gold,6);
    }
    m.rod(-.069,.113,z,0,.266,z,.021,paint,6);
    m.rod(.069,.113,z,0,.266,z,.021,paint,6);
  }
  m.block(0,.036,0,.174,.132,.187,paint,.018);
  m.block(-.047,.042,.074,.172,.096,.061,rail,.014);
  m.block(-.047,.047,.103,.129,.059,.019,0xb1dddd,.007);
  m.block(0,.254,0,.071,.052,.172,gold,.009);
  for(let i=0;i<3;i++)m.block(.215+.081*i,.002,0,.076,.171,.197,i===1?iron:rail,.017);
}
export function hoist(m,p){
  const {t,hit,step}=p;
  surface(m,finish.metal,()=>{
    const x=.159,z=-.184,h=.814;
    rigid(m,'ancient/mast',q=>{
      for(const d of sides){
        q.rod(.284*d,.122,z,x+.069*d,h,z,.036,iron,7);
        q.rod(x+.069*d,.511,z-.106,x+.069*d,h,z,.025,paint,7);
      }
      for(let i=0;i<5;i++){
        const a=.393+.083*i,u=(a-.122)/(h-.122);
        q.block(x*u,a,z,.606-.425*u,.022,.073,paint,.006);
      }
      q.frustum(x,h,z,.149,.147,.074,rail,12);
      q.frustum(x,h+.043,z,.128,.123,.027,gold,12);
    },m.coarse);
    const yaw=.197+.129*Math.sin(t*1.858)-.471*hit;
    m.group(x,h+.053,z,yaw,()=>{
      rigid(m,'ancient/truss',jib,m.coarse);
      // The cable pivots under the trolley and lags behind a punch.
      m.group(-.902+.054*Math.sin(t*1.51),.007,0,0,()=>{
        m.block(0,0,0,.109,.068,.14,rail,.011);
        for(const d of sides)m.rod(.034*d,-.019,0,.011*d,-.273,0,.008,rail,5);
        m.frustum(0,-.283,0,.039,.061,.082,gold,8);
        m.sweep([[0,-.298,0,.024,iron],[0,-.356,0,.021,zinc],[.032,-.392,0,.018,rail],
          [.072,-.393,0,.017,iron],[.103,-.369,0,.014,zinc],[.114,-.327,0,.001,zinc]],7,true);
      },1,.16*Math.sin(t*3.3)-.36*hit,.136*step+.044*Math.sin(t*4.22));
    });
  });
}

export function seaGate(m,p,c,cap){
  const rim=shade(c,.744),brick=0xc74128;
  m.group(0,0,-.22,0,()=>{
    // Keep an actual gap under the arch, visible from both sides.
    for(const d of sides){
      m.block(.202*d,.487,0,.126,.464,.151,c,.021);
      m.block(.201*d,.707,0,.144,.041,.192,cap,.011);
      for(let j=0;j<5;j++){
        const a=(j+.48)*.314;
        m.group(.194*Math.cos(a)*d,.704+.208*Math.sin(a),0,0,()=>{
          m.block(0,0,0,.129,.063,.186,j%2?cap:c,.009);
        },1,0,d*a);
      }
      m.group(.303*d,.821,0,0,()=>{
        m.lathe([[-.196,.071,.077,rim],[.034,.111,.102,c],
          [.077,.118,.117,cap],[.121,.084,.087,brick],[.274,.003,.003,brick]],10,true);
      },1,0,-d*.176);
    }
    m.block(0,.93,0,.521,.091,.202,cap,.016);
    for(let j=-2;j<=2;j++)m.block(j*.093,1.009,0,.064,.102,.182,c,.008);
    m.rod(0,.983,0,0,1.208,0,.017,rim,6);
    m.curve([[0,1.159,0,.054,brick],[.107,1.14,-.037,.061,brick],
      [.194,1.129,-.088+.035*Math.sin(p.t*5),.003,0xf83528]],5);
    bead(m,0,1.212,0,.023,gold);
  });
}

// A rain-soaked earthen shoulder bed. The overlapping bracts hide
// the fruit stems, with the pendant flower moving under its own weight.
export function plantain(m,p){
  const stem=0x536920,heart=0xb42c59;
  const sway=.031*Math.sin(p.t*3.869)-.117*p.hit;
  for(const d of sides){
    const h=d===1?.662:.547;
    m.curve([[.281*d,.146,-.152,.077,stem],[.237*d,.324,-.237,.064,0x91a62a],
      [.259*d,h-.119,-.22+sway,.043,stem],[.336*d,h,-.17+sway,.021,stem]],8);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3+.117,x=Math.cos(a)*.309,z=Math.sin(a)*.256;
      const u=.333*d,v=-.17+sway;
      const y=h+.119+.065*(j%2);
      const blade=vaneTip(m,[u,h-.016,v],[u+x*.51,y,v+z*.5],[u+x,h+.03*(j-2),v+z],
        [-z*.311,0,x*.302],j%2?0x3c832a:0x7faa25,stem,[0,1,0]);
      if(!m.coarse)m.sweep([[...blade(.07,.5,.005),.012,stem],
        [...blade(.52,.5,.004),.009,0xdbdc49],[...blade(.978,.5,.003),.001,stem]],5);
    }
    if(d<0)continue;
    m.curve([[.318,h-.019,-.194+sway,.032,stem],[.416,h-.053,-.108+sway,.023,stem],
      [.471,h-.176,-.017+sway,.016,stem]],7);
    m.group(.454,h-.161,-.021+sway,0,()=>{
      for(let i=0;i<5;i++){
        const a=i*1.257;
        m.group(0,-.023*(i%2),0,a,()=>m.curve([[0,0,0,.023,stem],[0,-.046,.092,.042,0xffbd2c],
          [0,.014,.141,.03,0xffef44],[0,.066,.149,.006,0x613620]],7));
      }
      m.lathe([[-.191,0,0,heart],[-.089,.065,.061,0xe25e76],[-.058,.049,.043,heart],
        [-.026,.005,.006,stem],[.016,0,0,stem]],8,true,true);
    },1,sway,-.133);
  }
}
export function mudSapling(m,p){
  // Retain the seedling on the forehead. A second, heavier stem takes
  // root in the back and its leaves follow the topmost branch.
  const bark=0x653622,bud=0xc4dc5b;
  const bend=.048*Math.sin(3*p.t)+.154*p.hit;
  for(const d of sides){
    m.curve([[.351*d,.049,-.13,.026,bark],[.193*d,.141,-.272,.057,bark],
      [.173*d,.316,-.226,.042,bark],[-.026,.479,-.199,.046,0x895329]],8);
  }
  m.curve([[0,.223,-.188,.085,bark],[-.034,.455,-.196,.072,0x905937],
    [.079,.564,-.198-bend*.45,.053,0x815333],[.048,.739,-.221-bend,.019,bark]],8);
  for(const d of sides){
    const v=d===1?.518:.612;
    m.curve([[.015,v-.036,-.197-bend*.42,.036,bark],[d*.166,v-.023,-.208-bend*.56,.029,bark],
      [d*.307,v+.103,-.164-bend,.012,bark]],6);
    for(let j=0;j<5;j++){
      leaf(m,.305*d,v+.098,-.164-bend,j*1.33*d,.181+.027*(j%2),
        j%2?0x548427:0x89a327,j%2?-.462:.321,.337);
    }
    vaneTip(m,[.048,.71,-.218-bend],[.079*d,.789,-.194-bend],
      [.169*d,.891,-.145-bend],[.074,.008,.046*d],bud,0x608236);
  }
}
