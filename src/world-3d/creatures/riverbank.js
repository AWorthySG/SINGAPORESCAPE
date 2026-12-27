import {bead,rigid} from '../../preview-3d/models/figure.js';
import {eye,cheek,sides,dark,pearl,lock} from './shapes.js';
const chestnut=0x9b5331,honey=0xc8814a,seal=0x673839,blush=0xfa757e;
function face(m,river){
  m.ellipsoid(0,.028,0,.264,.221,.233,chestnut,15,8);
  m.ellipsoid(0,-.059,.109,.244,.164,.165,pearl,13,8);
  for(const d of sides){
    m.ellipsoid(.239*d,.057,-.035,.064,.074,.057,chestnut,10,6);
    m.ellipsoid(.244*d,.063,-.004,.043,.041,.037,seal,9,6);
    for(let j=0;j<2;j++)lock(m,.161*d,-.044-.061*j,.121,.109*d,-.086,-.035,.063,pearl,honey);
    if(river)m.curve([[d*.054,.027,.239,.007,dark],[d*.089,.067,.229,.015,dark],
      [d*.135,.076,.199,.016,dark],[.181*d,.036,.173,.007,dark]],7);
    else{
      m.ellipsoid(.106*d,.044,.199,.061,.057,.035,pearl,10,6);
      eye(m,.106*d,.05,.216,.05,true);
    }
    cheek(m,.168*d,-.016,.223,.062);
    for(let j=-1;j<=1;j++)m.curve([[d*.121,-.051,.251,.006,dark],
      [.194*d,-.019+.033*j,.242,.008,dark],[.276*d,-.039+.061*j,.239,.004,seal]],6);
  }
  m.ellipsoid(0,-.067,.262,.077,.062,.023,0x4e1a30,12,6);
  m.ellipsoid(0,-.09,.277,.053,.033,.011,blush,10,5);
  for(const d of sides)m.ellipsoid(d*.041,-.009,.255,.057,.034,.033,pearl,10,6);
  m.ellipsoid(0,.016,.273,.039,.021,.023,dark,9,6);
  bead(m,-.012,.026,.294,.006,pearl);
}
function fish(m){
  m.curve([[-.226,0,0,.017,0xd6ffff],[-.164,0,0,.073,0x6fcdee],[0,0,0,.081,0x4a89ca],
    [.122,0,0,.039,0x5195b9],[.153,.004,-.004,.017,0x5ca4c2]],10);
  for(const d of sides){
    m.curve([[.128,0,0,.019,0x306b9c],[.188,.016*d,0,.047,0x61b1dc],
      [.247,.059*d,0,.027,0x6ee1f7],[.261,.103*d,-.006,.004,0x32618a]],7);
    m.group(-.143,.022,.071*d,d<0?Math.PI:0,()=>eye(m,0,0,0,.021));
    for(let j=0;j<3;j++)m.group(j*.041-.052,0,.076*d,d<0?Math.PI:0,()=>{
      m.ellipsoid(0,0,0,.016,.027,.009,0x9cdff5,7,4);
    },1,0,-.319);
  }
  m.ellipsoid(-.064,-.036,.038,.123,.044,.039,0xc1f6fa,11,6);
  m.curve([[-.054,.052,0,.026,0x417db3],[.007,.084,0,.039,0x57b9d4],[.096,.133,0,.002,0x3a8ec8]],7);
}
function paw(m,x,y,z,r,c){
  m.ellipsoid(x,y,z,r,.681*r,1.091*r,c,10,6);
  if(!m.coarse)for(let i=-1;i<=1;i++)
    m.ellipsoid(x+i*.479*r,y-.121*r,z+.719*r,.301*r,.383*r,.532*r,seal,8,5);
}
export function otters(m,p){
  const {t,hit,step}=p,river=p.key==='river_otter',float=river?1-(p.walk||0):0;
  const h=.296+.021*Math.sin(t*4)+.019*Math.abs(step),lift=river?.109:.077;
  const nod=hit*.16-.081*Number(p.windup),anchor=river?.067:.168;
  const tuck=river?.031:-.145;
  const up=h+.184+.086*float-.038*hit;
  m.ellipsoid(0,h,tuck,.262,.241,.341,chestnut,14,8);
  m.curve([[0,h-.058,tuck-.061,.213,honey],[0,up-.077,anchor-.068,.206,chestnut],
    [0,up,anchor,.172,chestnut]],12);
  m.ellipsoid(0,h+.006,anchor,.224,.231,.171,pearl,13,8);
  const sway=.049*Math.sin(t*3);
  if(river){
    const wrap=float*(1-.54*hit);
    m.curve([[0,h,-.211,.166,chestnut],[.203,h*.549,-.329,.114,seal],
      [.326,h*.478,-.139,.096,chestnut],[.356,h*.309,.086,.076,honey],
      [.391+.094*sway,.117,.238,.069,chestnut],[.423,.199+wrap*.038,.25,.058,honey],
      [.398,.222+wrap*.114,.251,.038,chestnut],[.351,.25+wrap*.117,.23,.002,seal]],9);
  }else m.curve([[0,.237,-.217,.127,chestnut],[.153,.139,-.453,.113,seal],
    [.298,.164,-.543,.112,chestnut],[.399+sway,.333,-.516,.086,honey],
    [.41+sway,.478,-.461,.058,chestnut],[.309+sway,.543,-.417,.021,honey],
    [.267+sway,.529,-.402,.002,seal]],10);
  for(const d of sides){
    const stride=.092*d*step;
    m.ellipsoid(d*.201,.181,.039+stride-.12*(1-float),.127,.156,.166,chestnut,10,6);
    paw(m,d*.215,.069+Math.max(0,stride),.181+stride-.195*(1-float),.087,seal);
    const y=river?h+.006-.022*d+hit*.148:.069+Math.max(-stride,0)+hit*.082;
    const z=river?.36+hit*.222:.303-stride+hit*.121;
    m.curve([[d*.157,up-.112,anchor-.077,.079,chestnut],
      [d*.211,h-.044+lift*float,anchor+.072,.081,chestnut],
      [d*.164,y,z-.037,.059,honey]],9);
    paw(m,d*.151,y,z+(river?.052:0),.078,river?chestnut:seal);
  }
  if(river)m.group(.036,h+.031+.145*hit,.376+.226*hit,Math.PI,()=>m.coarse?fish(m):rigid(m,'otter/catch',fish),1.077,0,-.514);
  m.group(0,up+.083,anchor+.063+nod,.066*Math.sin(t*3),()=>{
    if(m.coarse)face(m,river);else rigid(m,'otter/face/'+river,q=>face(q,river));
  },1,-.149+nod,river?.136:.034*step);
}
