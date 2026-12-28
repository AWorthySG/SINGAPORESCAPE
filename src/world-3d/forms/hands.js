import {sides,pearl,gold,dark} from '../creatures/shapes.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {vaneTip} from '../creatures/vanes.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

const brass=0xa86534,steel=0x657393,wood=0x673921,wine=0x953334,teal=0x187a76;

// Fit additions inside the actual hand transform, in the axes of
// the held prop. Recoil, wind-up, release and return all share this origin.
export function fittings(m,p){
  const {stage,habitat,fan,reach,rays}=p.form||{};
  if(!stage&&!habitat)return;
  const young=stage==='young',veteran=stage==='elder'||stage==='divine'||stage==='ancient';
  const {key}=p;
  const tint=habitat?teal:veteran?gold:wine;
  if(key==='outlaw'){
    if(stage==='dire'||stage==='feral')for(const d of sides){
      const x=.06*d;
      m.rod(x,.067,.037,x,.071,.279,.038,steel,8);
      m.rod(x,.071,.279,x,.071,.318,.043,brass,8);
      m.rod(x,.071,.316,x,.071,.324,.028,dark,8);
    }
    if(veteran||habitat){
      m.rod(0,.129,.04,0,.152,.031,.018,gold,6);
      m.rod(0,.128,.163,0,.152,.165,.016,gold,6);
      m.rod(0,.157,-.013,0,.157,.227,.028,wood,7);
      m.rod(0,.157,.176,0,.157,.233,.041,gold,9);
      m.rod(0,.157,.234,0,.157,.24,.03,teal,10);
    }
    loop(m,.041,.007,.064,.041,.047,.011,tint,9);
    return;
  }
  if(key==='imp'){
    const pale=veteran?gold:0xe47a4c;
    for(const d of sides){
      m.sweep([[.117*d,.301,0,.026,brass],[.189*d,.339,0,.032,pale],
        [.208*d,.431,0,.018,tint],[.24*d,.484,0,.001,pearl]],6);
      if(!young)for(let j=0;j<(rays>5?3:1);j++){
        const y=.194-.076*j;
        m.sweep([[0,y,0,.02,brass],[.067*d*fan,y-.014,0,.014,tint],
          [.101*d*fan,y+.042,0,.001,gold]],6);
      }
    }
    return;
  }
  const spear=key==='goblin',h=spear?.298:.115;
  const hook=stage==='wild'||stage==='feral'||stage==='dire';
  m.curve([[0,-.096,0,.014,brass],[.118,-.037,0,.022,tint],[.123,.076,.006,.022,gold],
    [.079,h,.008,.016,brass]],6);
  if(hook||veteran)for(const d of sides){
    m.curve([[d*.026,h,0,.024,brass],[d*.134,h+.043,.004,.025,tint],
      [d*.181*fan,h+.143,.007,.003,pearl]],7);
    if(veteran)bead(m,.136*d,h+.05,.018,.024,teal);
  }
  if(habitat||veteran){
    m.rod(0,-.099,0,0,-.171,0,.028,brass,6);
    for(let j=-1;j<=1;j++)m.curve([[0,-.142,.011,.011,tint],
      [.047*j,-.209,.035-.066*p.hit,.019,tint],[.072*j,-.257*reach,-.012-.127*p.hit,.004,gold]],5);
  }
}

// The pirate's free hand balances his sword. The item is mounted on
// the moving grip, but the weight hangs down as he lunges.
export function spoils(m,p){
  const {stage,habitat,reach}=p.form||{};
  if(!stage&&!habitat)return;
  const c=stage==='divine'?gold:habitat?teal:brass;
  m.group(.038,.031,.043,0,()=>{
    if(stage==='young'||stage==='wild'){
      m.lathe([[-.167,0,0,wood],[-.141,.073,.081,wood],[-.071,.089,.084,teal],
        [.022,.083,.079,teal],[.066,.032,.027,0x7bb587],[.137,.026,.026,0x68c19a],
        [.149,.033,.034,brass],[.178,0,0,brass]],10,true);
    }else if(stage==='elder'||stage==='celestial'||stage==='divine'){
      m.group(0,0,0,0,()=>{
        for(let i=0;i<3;i++)m.frustum(0,.029+i*.136,0,.067+.023*i,.067+.023*i,.156,i===1?wood:c,12);
        for(const h of [.086,.205,.381])m.frustum(0,h,0,.122,.122,.029,gold,13);
        m.frustum(0,.404,0,.096,.102,.025,teal,14);
        m.ellipsoid(0,.413,0,.08,.029,.08,0x96dece,10,6);
      },reach*.768,.937-p.hit*.433,-.792);
    }else if(stage==='primordial'||stage==='feral'){
      loop(m,0,.126,0,.063,.062,.016,c,13);
      m.rod(0,.068,0,0,-.212,0,.027,steel,7);
      m.rod(-.103,-.043,0,.103,-.043,0,.018,c,6);
      for(const d of sides)m.curve([[0,-.194,0,.037,steel],[.134*d,-.166,.017,.026,steel],
        [.187*d,-.099,.031,.018,steel],[.14*d,-.039,.031,.003,pearl]],7);
    }else{
      loop(m,.021,-.031,.027,.066,.072,.011,brass,11);
      surface(m,finish.metal,()=>{
        m.lathe([[-.293,0,0,c],[-.239,.113,.102,c],[-.207,.107,.098,c],
          [-.207,.086,.087,0xff9b35],[-.16,.094,.088,0xffeb94],[-.117,.074,.076,0xffad35],
          [-.114,.106,.104,c],[-.094,.068,.064,c],[-.067,.029,.03,brass],[-.061,0,0,c]],9,true);
        for(let j=0;j<6;j++){
          const a=j*1.047;
          m.rod(.091*Math.sin(a),-.232,.091*Math.cos(a),.086*Math.sin(a),-.103,.09*Math.cos(a),.008,gold,5);
        }
      });
    }
  },stage==='young'?.706:1,-.118-.173*p.step,-.25+.17*p.hit);
}
