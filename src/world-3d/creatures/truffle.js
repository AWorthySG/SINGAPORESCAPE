// A charging confection boar. Locks start on the brow and turn over
// the shoulders. The short front legs tuck under it before each rush.
import {rigid} from '../../preview-3d/models/figure.js';
import {contour,rosette} from './contour.js';
import {eye,pearl,sides} from './shapes.js';

const cocoa=0x743c36,whip=0xffecd1,bonbon=0x522831,milk=0xb17859;
const fudge=0x392232,candy=0xff9280,caramel=0xd59969;
function crest(m,d,i){
  const t=i/4,x=d*(.04+t*.203),y=.191-.192*t*t;
  m.curve([[x*.74,y-.057,.121,.067,cocoa],[x,y+.03,.096,.063,milk],
    [x*1.32,y+.111,.014,.074,caramel],[x*1.46,y+.136,-.124,.067,whip],
    [x*1.27,y+.138,-.201,.043,whip],[x*1.06,y+.065,-.256,.001,caramel]],9);
  if(m.coarse)return;
  for(let j=0;j<4;j++){
    m.ellipsoid(x*1.336+.028*d*Math.cos(j*3.86),y+.172+j*.009,
      -.021-.037*j,.008,.006,.013,pearl,5,3);
  }
}
function face(m){
  const skin=contour(m,[[-.259,0,.014,.014],[-.176,.176,-.163,.172],
    [-.062,.239,-.217,.208],[.045,.266,-.207,.212],[.128,.236,-.187,.19],
    [.212,.169,-.137,.113],[.241,.123,-.112,.067],[.254,0,-.019,-.019]],
    cocoa,{belly:milk,bib:-.596,n:18});
  for(const d of sides){
    for(let i=0;i<4;i++)crest(m,d,i);
    m.group(.227*d,.119,.096,d*.41,()=>{
      m.curve([[0,0,0,.052,bonbon],[d*.027,.061,-.011,.082,cocoa],
        [.039*d,.138,-.046,.051,cocoa],[.024*d,.183,-.095,.001,fudge]],9);
      m.ellipsoid(.023*d,.084,.047,.044,.068,.023,0xd67165,10,6);
    },1.044,-.045,-.712*d);
    const [x,y,z]=skin(.158,1.172*d);
    m.group(x*.91,y-.009,z+.012,d*.661,()=>{
      m.ellipsoid(0,-.014,0,.084,.087,.042,caramel,10,6);
      eye(m,0,0,.025,.064,true,0x883722,d);
    });
    // Crescent tusks expand from the cheeks and hook in towards the nose.
    m.curve([[.129*d,-.118,.16,.056,caramel],[.204*d,-.098,.19,.071,0xffcc83],
      [.272*d,-.032,.222,.047,whip],[.277*d,.056,.236,.027,pearl],
      [.233*d,.116,.215,.001,pearl]],10);
  }
  m.ellipsoid(0,-.12,.223,.103,.058,.043,bonbon,12,6);
  m.ellipsoid(0,-.139,.247,.061,.033,.026,candy,9,6);
  m.ellipsoid(0,-.038,.247,.126,.094,.074,0xe56563,16,9);
  for(const d of sides){
    m.ellipsoid(.046*d,-.039,.316,.022,.037,.012,bonbon,9,6);
    m.ellipsoid(.043*d,.021,.298,.021,.009,.008,candy,8,4);
  }
}
export function truffle(m,{step,hit,t}){
  const bound=.053*Math.abs(step),thrust=.223*hit;
  m.group(0,.329+bound,.035+thrust,0,()=>{
    const back=contour(m,[[-.436,0,-.023,-.023],[-.376,.134,-.127,.093],
      [-.292,.204,-.164,.196],[-.164,.253,-.185,.267],[.006,.282,-.172,.281],
      [.141,.276,-.184,.246],[.231,.239,-.193,.162],[.341,0,.036,.036]],
      cocoa,{side:bonbon,n:18,back:milk});
    for(const d of sides){
      for(let j=0;j<4;j++)rosette(m,back,-.319+j*.101,d*(.792+j%2*.311),.041,.214,caramel);
      for(let j=0;j<2;j++){
        const reach=(j?1:-1),phase=step*reach*d;
        const x=d*(j?.193:.173),z=j?.166:-.27;
        const h=-.258-bound+.107*Math.max(0,phase)+.057*hit*(1+j);
        const tip=z+phase*.118+reach*(.061+.109*hit);
        m.curve([[x,-.012,z,.079,cocoa],[x*1.19,-.109,z-.035*reach,.112,cocoa],
          [x*1.31,h+.055,tip-.051*reach,.074,milk],[x*1.34,h,tip,.065,whip]],9);
        m.group(x*1.34,h-.015,tip,d*.139,()=>{
          for(const v of sides)m.ellipsoid(v*.032,-.025,.019,.038,.037,.063,fudge,7,4);
        });
      }
    }
    const swing=.051*Math.sin(t*6);
    m.curve([[0,0,-.379,.039,cocoa],[swing,.032,-.507,.029,bonbon],
      [swing,.121,-.521,.03,cocoa],[0,.128,-.455,.019,milk],[0,.09,-.46,.004,cocoa]],8);
    m.group(0,.059-.045*hit,.234+.052*hit,.06*step,()=>
      rigid(m,'parade/truffle',face,m.coarse),1,.074+.244*hit-.071*Math.abs(step));
  });
}
