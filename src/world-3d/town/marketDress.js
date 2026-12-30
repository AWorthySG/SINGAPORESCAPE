import {badge,bead,brass,gleam,gold,ink,leather,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {flower} from '../../preview-3d/models/headwear.js';
import {shade} from '../creatures/shapes.js';

const cream=0xffdeb0,red=0xc4262c,leaf=0x5f871a;
function mantle(m,cloth,trim,clasp,id){
  const nun=id==='light_priestess',rogue=id==='shadow_broker',red=id==='mercenary_duellist';
  const bias=red?.127:rogue?-.069:.019;
  const last=rogue?.119:red?.178:nun?.264:.176;
  const at=(u,v,z=0)=>{
    const a=(u-.5)*tau,x=Math.sin(a),c=Math.cos(a);
    const front=Math.max(0,c);
    const opening=.696-.053*Math.abs(x);
    const turn=(red||rogue?.063:.041)*Math.sin(a*(red?3:4))**2;
    const bottom=last+(opening-last)*front**4+.036*Math.cos(a*2)+bias*x-.059*c+turn;
    const h=bottom+(.804-.053*front-bottom)*v;
    const w=(.107+.148*Math.max(0,-c))*(1-v);
    const low=1-v,slack=low*(.036*Math.cos(11*a+.211*v)+.009*Math.cos(7*a+v*.713));
    const r=.435+w+slack+.019*Math.sin(v*3.14)+z;
    return [x*r,h+.018*low*Math.sin(8*a),c*r*.943];
  };
  const n=m.coarse?25:58;
  const facing=nun?0xeaca77:red?0x4b1b39:rogue?0x8c2865:0x4f1e74;
  const braid=rogue?0xbe73db:gold;
  // A turned lining is visible between the arms and the body.
  sheet(m,(u,v)=>at(u,v,-.022),n,6,tint(facing,.761),true);
  sheet(m,at,n,m.coarse?6:12,(u,v)=>tint(cloth,.923+.092*v+.091*Math.sin(tau*11*u+v*.213)));
  for(const k of [0,1]){
    sheet(m,(u,v)=>at(u,k,-.023*v),n,2,trim,k===0);
    piping(m,u=>at(u,k),n,k===1?.017:.012,trim);
  }
  piping(m,t=>at(t,.081,.003),n,.007,braid);
  piping(m,t=>at(t,.135,.004),n,.005,nun?brass:tint(trim,1.419),5);
  for(const d of sides){
    const front=u=>at(.5+d*.283*u,.759-.238*Math.sin(Math.PI*u),.01);
    piping(m,front,18,.012,nun?gold:tint(cloth,1.341));
    if(!m.coarse)for(let i=0;i<7;i++){
      const u=.5+d*(i+.519)/14;
      m.group(...at(u,.251+.041*Math.sin(i*8),.006),d*tau*Math.abs(u-.5),()=>{
        if(nun){
          m.rod(0,-.023,.008,0,.033,.008,.007,gold,5);
          m.rod(-.018,.013,.008,.018,.013,.008,.007,gold,5);
        }else badge(m,0,0,.009,i===6?.055:.029,braid,red?6:4);
      });
    }
  }
  // A broad inset laid against the gathered back. The collar covers
  // both ends of the facing and the clasp sits in its own mount.
  for(const d of sides){
    const panel=(u,v)=>at(.5+.5*d-d*(.137*u+.062*v*(.253+.747*u)),
      .336+.562*u-.111*v,.015+.018*Math.sin(Math.PI*v));
    sheet(m,panel,11,3,(u,v)=>v===0?trim:v===1?braid:tint(facing,1.168),d<0);
    piping(m,t=>panel(t,.158),11,.009,braid,4);
  }
  const [x,cy,z]=at(0,nun?.415:.579,.034);
  m.group(x,cy,z,Math.PI,()=>{
    m.ellipsoid(0,0,0,.113,.109,.022,facing,12,5);
    if(nun){
      m.block(0,0,.026,.046,.199,.034,gold,.006);
      m.block(0,.031,.027,.137,.046,.034,gold,.006);
    }else badge(m,0,0,.026,.131,clasp,red?6:rogue?4:5);
    bead(m,0,0,.074,.026,red?0xbd2641:0x53cbe4);
  },nun?.767:1,-.476);
  const fold=(u,v)=>at(u,.788+.211*v,.007+.032*Math.sin(Math.PI*v));
  sheet(m,fold,n,6,(u,v)=>tint(cloth,.778+.237*v));
  piping(m,u=>fold(u,.089),n,.013,tint(trim,.875));
  m.group(...at(.5,.681,.011),0,()=>{
    surface(m,finish.metal,()=>{
      m.rod(0,0,-.008,0,0,.045,.081,brass,14);
      m.rod(0,0,.041,0,0,.059,.075,gold,16);
      if(!m.coarse)for(let j=0;j<12;j++){
        const a=tau*j/12;
        bead(m,.069*Math.sin(a),.069*Math.cos(a),.055,.009,gleam);
      }
    });
    surface(m,finish.crystal,()=>{
      m.ellipsoid(0,0,.058,.057,.059,.042,clasp,13,8);
      bead(m,-.02,.022,.092,.012,pearl);
    });
  });
}
function neckerchief(m){
  const at=(u,v,b=0)=>{
    const a=u*tau,fold=Math.sin(8*v+1.78*a);
    const w=.429+.018*fold+.031*Math.sin(Math.PI*v)+b;
    return [w*Math.sin(a),.683+.124*v+.046*Math.sin(a)**2+.036*Math.cos(a)*Math.sin(a),
      .914*w*Math.cos(a)];
  };
  sheet(m,at,m.coarse?19:38,7,(u,v)=>tint(leaf,.873+.17*Math.sin(8*v+u*tau*2)));
  for(const j of [0,1])piping(m,t=>at(t,j,.003),31,.009,0x576923);
  for(const d of sides){
    const tip=(u,v)=>{
      const w=(.123-.041*u)*(v-.5);
      return [d*(.034+.151*u+w),.737-.163*u+w-.059*u*u*Math.abs(2*v-1),
        .424+.017*Math.sin(9*v)+.011*Math.sin(6*u)];
    };
    sheet(m,tip,10,7,(u,v)=>tint(leaf,.891+.194*Math.sin(9*v)),d<0);
    piping(m,t=>tip(.94,t),9,.007,0x4d6118);
  }
  // Short lanyard and a pocket compass pinned below the scarf knot.
  surface(m,finish.leather,()=>m.curve([[-.028,.685,.453,.009,leather],
    [-.019,.607,.436,.009],[0,.583,.43,.008],[.026,.667,.451,.009]],6));
  m.group(0,.505,.415,0,()=>{
    surface(m,finish.metal,()=>{
      m.rod(0,0,-.019,0,0,.013,.099,brass,18);
      m.rod(0,0,.01,0,0,.028,.092,gold,18);
      m.rod(0,0,.024,0,0,.031,.079,0x13374b,18);
      if(!m.coarse)for(let i=0;i<8;i++){
        const a=tau*i/8;
        bead(m,.065*Math.sin(a),.065*Math.cos(a),.032,.007,cream);
      }
      for(const d of sides)m.sweep([[0,0,.04,.019,d>0?red:pearl],
        [.031*d,.057*d,.04,.001,d>0?0xf78453:pearl]],5,true);
      bead(m,0,0,.049,.012,gleam);
    });
  },1,-.139);
  m.block(0,.733,.438,.114,.121,.098,0x6a9429,.036);
  m.curve([[-.02,.68,.479,.007,0x567120],[-.01,.739,.487,.006],[.019,.786,.481,.009]],5);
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
    case 'light_priestess':mantle(m,pearl,gold,gleam,id);break;
    case 'shadow_broker':mantle(m,0x5b1d70,0x2d163f,0xbc62eb,id);break;
    case 'mage':mantle(m,0x922176,0x551343,gold,id);break;
    case 'mercenary_duellist':mantle(m,0x9e1938,gold,red,id);break;
    case 'life_hiker':
      neckerchief(m);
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
    case 'museum_curator':
      m.group(-.396,1.113,.067,0,()=>flower(m,0,0,0,.087,pearl));break;
    case 'life_auntie_kim':case 'town_kranji_nasreen':case 'town_ubin_siew':
      for(const d of sides)bead(m,.437*d,.941,.061,.047,gold);break;
    case 'fletcher':case 'mercenary_sellsword':
      bag(m,-.318,.407,.314,leather,brass);break;
  }
}

export function waterFlask(m){
  m.lathe([[-.079,.063,.061,0x1b354d],[-.065,.082,.083,0x1a5587],
    [-.029,.085,.085,0x4790c6],[.017,.079,.079,0x326286],[.089,.078,.079,0x4199b4],
    [.101,.083,.083,pearl],[.156,.083,.083,pearl],[.167,.084,.084,0x167db0],
    [.196,.086,.086,0x62c6df],[.223,.059,.059,0x6fc5de],[.234,.051,.051,0x286fa0],
    [.239,.054,.054,ink],[.283,.059,.059,ink],[.287,0,0]],m.coarse?9:18,true);
  m.curve([[.041,.264,0,.011,ink],[.092,.297,0,.009],[.09,.231,0,.009],
    [.047,.218,0,.008]],6);
  if(!m.coarse)for(let j=0;j<12;j++){
    const a=tau*j/12,x=Math.sin(a),z=Math.cos(a);
    m.rod(.055*x,.244,.055*z,.058*x,.279,.058*z,.004,0x47414e,4);
  }
}
