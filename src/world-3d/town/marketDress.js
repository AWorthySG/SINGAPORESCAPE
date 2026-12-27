import {badge,bead,brass,gleam,gold,ink,leather,pearl,sides,steel} from '../../preview-3d/models/figure.js';
import {flower} from '../../preview-3d/models/headwear.js';
import {shade} from '../creatures/shapes.js';

const cream=0xffdeb0,red=0xc4262c,leaf=0x5f871a;
function mantle(m,cloth,trim,clasp) {
  // An open cape. Two curved edges part beneath the brooch.
  const hem=(i,v)=>{
    const a=i*Math.PI/12,s=Math.sin(a),c=Math.cos(a);
    const y=.334+.349*Math.pow(Math.max(0,c),4);
    const r=.432+.073*(1-v)+.028*Math.sin(v*3.142);
    return [r*s,y+v*(.824-y),r*c*.945];
  };
  for(let i=-12;i<12;i++){
    const light=i%3?cloth:shade(cloth,.938);
    const cuts=[0,.072,.437,.789,.969,1];
    for(let j=1;j<cuts.length;j++) {
      const a=cuts[j-1],b=cuts[j];
      m.quad(hem(i,a),hem(i+1,a),hem(i+1,b),hem(i,b),j===1||j===5?trim:light);
    }
    m.rod(...hem(i,0),...hem(i+1,0),.016,trim,5);
  }
  for(const d of sides)m.curve([[0,.709,.479,.025,trim],[d*.157,.731,.424,.041,cloth],
    [d*.372,.771,.262,.043,cloth],[d*.449,.801,.033,.009,trim]],7);
  bead(m,0,.719,.488,.086,brass);
  bead(m,0,.727,.517,.064,clasp);
  bead(m,-.018,.765,.564,.014,gleam);
}
function woven(m,s,cols) {
  const town=s.id==='villager',r=.447;
  for(let i=0;i<28;i++)for(let j=0;j<5;j++){
    const pt=(u,v)=>{
      const a=u*Math.PI/14,z=r+.043-.009*v;
      return [z*Math.sin(a),.202+v*.063,z*Math.cos(a)*.966];
    };
    m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),cols[(i%2)+(j%2)]);
  }
  m.lathe([[.184,.449,.428,ink],[.204,.491,.47,leather],[.215,.481,.468]],20);
  const c=town?0x185739:0xb12737;
  m.lathe([[.497,r,.421,ink],[.537,r+.028,.42,c],[.724,r+.029,.412,town?0x2e8c56:c,0,.04],
    [.796,.459,.399,ink,0,.093],[.808,.449,.396]],21,true,true);
}
function pocket(m,c,x=0,z=.467){
  m.ellipsoid(x,.417,z,.143,.087,.023,brass,10,5);
  m.ellipsoid(x,.426,z+.012,.137,.084,.023,c,10,5);
  m.block(x,.477,z+.024,.284,.032,.032,cream,.011);
}
function bag(m,x,y,z,colour,seal){
  m.block(x,y,z,.291,.221,.109,leather,.032);
  m.block(x,y+.014,z+.011,.276,.214,.119,colour,.034);
  m.block(x,y+.05,z+.049,.291,.107,.074,shade(colour,1.17),.019);
  m.block(x,y-.004,z+.094,.078,.074,.018,seal,.008);
  m.block(x,y+.008,z+.103,.046,.023,.019,brass,.006);
}
export function specialCoat(m,s){
  const {id}=s;
  switch(id){
    case 'light_priestess':mantle(m,pearl,gold,gleam);break;
    case 'shadow_broker':mantle(m,0x5b1d70,0x2d163f,0xbc62eb);break;
    case 'mage':mantle(m,0x922176,0x551343,gold);break;
    case 'mercenary_duellist':mantle(m,0x9e1938,gold,red);break;
    case 'villager':woven(m,s,[0x583621,0xac7239,cream]);break;
    case 'town_changi_suresh':
      woven(m,s,[0x781b39,red,0xec5942]);
      for(const d of sides)m.ellipsoid(.086*d,.561,.456,.092,.072,.043,red,9,5);
      break;
    case 'life_hiker':
      m.block(0,.623,-.467,.713,.643,.314,0x50711e,.084);
      m.block(0,.749,-.606,.688,.244,.167,leaf,.059);
      m.frustum(0,.755,0,.468,.446,.081,0x617f1a,18);
      for(const d of sides){
        m.block(.361*d,.589,-.384,.207,.288,.239,leaf,.052);
        m.group(0,.749,.431,0,()=>m.ellipsoid(0,-.094,0,.041,.137,.043,leaf,9,5),1,0,d*.814);
      }
      bead(m,0,.742,.427,.072,leaf);
      m.frustum(-.454,.599,.31,.088,.085,.271,0x1979bc,11);
      m.frustum(-.454,.753,.31,.084,.052,.053,0x8de7ff,11);
      m.frustum(-.454,.792,.31,.053,.052,.055,ink,11);
      m.frustum(-.454,.619,.31,.094,.091,.051,pearl,11);
      break;
    default:return false;
  }
  return true;
}
export function trimCoat(m,s){
  const {id}=s;
  switch(id){
    case 'story_messenger':
      m.curve([[.346,.783,.232,.038,leather],[.11,.646,.431,.044,brass],[-.197,.478,.428,.044,brass],
        [-.343,.423,.308,.038,leather]],6);
      bag(m,-.346,.366,.346,brass,gold);break;
    case 'shopkeeper':
      pocket(m,0xf7c270);
      for(const d of sides)bead(m,.147*d,.645,.413,.029,gold);
      break;
    case 'slayer_master':
      for(const d of [-1,0,1]){
        m.curve([[d*.124,.697,.447,.036,cream],[d*.128,.632,.461,.03,pearl],[d*.116,.564,.444,0,cream]],6);
      }
      for(const i of [0,1])m.rod(.21,.937+.049*i,.329,.337,.887+.049*i,.274,.009,ink,5);
      break;
    case 'jade_merchant':
      for(let i=-2;i<=2;i++){
        const a=i*.411;
        m.group(.326*Math.sin(a),1.462,.326*Math.cos(a),a,()=>badge(m,0,0,0,.05,gold,5));
      }
      for(const y of [.552,.654])m.rod(-.109,y,.433,.109,y,.433,.016,gold,6);
      bag(m,-.326,.371,.347,brass,red);break;
    case 'town_marina_jolene':
      m.group(-.261,1.448,.214,0,()=>{
        for(const d of sides)m.ellipsoid(.091*d,0,0,.11,.07,.057,gold,9,4);
        bead(m,0,0,.019,.066,0xf4b321);
      },1,0,.49);break;
    case 'town_kampong_rahim':
      bag(m,-.381,.337,.19,red,steel);
      m.block(-.382,.448,.187,.144,.066,.047,ink,.014);break;
    case 'town_chinatown_xiu':case 'town_chinatown_jia_min':
      for(let j=0;j<3;j++)m.rod(-.084,.37+.105*j,.431,.084,.37+.105*j,.431,.013,gold,5);
      break;
    case 'museum_curator':
      m.group(-.396,1.113,.067,0,()=>flower(m,0,0,0,.087,pearl));break;
    case 'life_auntie_kim':case 'town_kranji_nasreen':case 'town_ubin_siew':
      for(const d of sides)bead(m,.437*d,.941,.061,.047,gold);break;
    case 'fletcher':case 'mercenary_sellsword':
      bag(m,-.318,.407,.314,leather,brass);break;
    case 'town_rift_linette':case 'rq_lin':case 'town_rift_esme':
      for(let i=-4;i<5;i++){
        const a=i*.362;
        m.group(.455*Math.sin(a),.334+.073*Math.cos(i*3),.439*Math.cos(a),a,()=>badge(m,0,0,0,.052,gleam));
      }
      break;
  }
}
