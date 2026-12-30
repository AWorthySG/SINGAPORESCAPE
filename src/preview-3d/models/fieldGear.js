import { badge, bead, brass, gold, gleam, ink, leather, pearl, rigid, sides, silver, steel, stroke } from './figure.js';
import {sheet,piping,tint} from '../modelling.js';
import {surface,finish} from '../surfaces.js';
import {stitch} from './apparel.js';
import {inlay,petal} from './etching.js';
import { leaves } from './headwear.js';

const pine=0x1d5d4a, cord=0xd18045, wine=0xa41b3b, teal=0x49e6d4;
function shaft(m,long,i,p) {
  const tip=(long?.894:.793)-.039*Math.abs(i);
  const a=tip-.3;
  surface(m,finish.wood,()=>m.rod(0,-.026,0,0,a,0,.012,0xe8b475,7));
  fletching(m,long,p,a,i);
}
export function fletching(m,long,p,a=0,i=0){
  const colour=p?.gem||(long?0xe8bb45:0x8bbd42);
  // Three angled vanes wrap around the shaft. Their barred tips and
  // separate nocks remain visible when the camera turns behind the hero.
  surface(m,finish.feather,()=>{
    for(let j=0;j<3;j++){
      const dir=.34+i*.79+j*2.0944;
      const vane=(t,k)=>{
        const theta=dir+.38*t+.103*k;
        const r=.008+k*(.037+.012*Math.sin(t*Math.PI)-.019*(1-t)**5);
        return [Math.sin(theta)*r,a-.229+t*.137+.053*k+.005*Math.sin(t*9)*k,Math.cos(theta)*r];
      };
      sheet(m,vane,8,3,(t,k)=>t===.75?pearl:t===.875?tint(colour,.53):
        tint(j===1?(p?0xffc445:pearl):colour,.76+.349*k+.187*t));
      piping(m,t=>vane(t,1),8,.0039,j===1?(p?gold:pearl):colour,4);
    }
  });
  m.frustum(0,a-.23,0,.015,.015,.026,ink,7);
  m.frustum(0,a-.213,0,.015,.015,.01,gold,7);
  m.frustum(0,a-.032,0,.016,.016,.019,colour,7);
  for(const d of sides)m.rod(0,a-.026,.007*d,0,a+.008,.011*d,.006,pearl,5);
}

function casework(m,long) {
  const dye=long?pine:leather;
  m.lathe([[-.35,.079,.079,brass],[-.327,.112,.112,gold],[-.288,.115,.115,ink],
    [-.271,.099,.099,dye],[.168,.128,.128,brass],[.205,.136,.136,gold],[.216,.136,.136,dye],
    [.27,.143,.143,brass],[.291,.151,.151,gold],[.322,.152,.152,gleam],
    [.33,.125,.125,ink],[.253,.107,.107],[.253,0,0]],12,true);
  for(const d of sides) {
    m.rod(.068*d,-.269,-.082,.083*d,.19,-.103,.009,long?0x88bd37:cord,5);
    for(let i=0;i<4;i++) {
      const y=-.187+i*.095;
      m.rod(0,y-.042,-.123-.007*i,.081*d,y,-.096-.007*i,.009,gold,5);
    }
  }
  for(const y of [-.213,.127])bead(m,0,y,-.122,.018,gleam);
  if(long)leaves(m,.067,.229,-.106,.61);
}
function arrowCase(m,p){
  m.lathe([[-.362,.084,.084,p.shadow],[-.338,.109,.109,p.edge],[-.292,.116,.116,p.c],
    [-.254,.099,.099,p.shadow],[-.233,.108,.108,p.c],[.173,.134,.134,p.shadow],
    [.201,.139,.139,p.edge],[.216,.136,.136,p.c],[.281,.143,.143,p.shadow],
    [.299,.151,.151,p.edge],[.322,.152,.152,gleam],[.33,.125,.125,ink],[.253,.107,.107],[.253,0,0]],14,true);
  for(const d of sides){
    m.rod(.078*d,-.232,-.077,.098*d,.199,-.093,.01,p.edge,6);
    for(let j=0;j<2;j++)m.rod(.069*d,.261-.031*j,-.121,0,.223-.031*j,-.147,.008,j?p.edge:p.gem,5);
    m.rod(.066*d,-.131,-.095,0,-.189,-.112,.009,p.edge,6);
    if(p.rank>=2)for(let i=0;i<3;i++)petal(m,.106*d,.197-i*.036,-.083,.022,.101,
      i===1?p.gem:p.edge,-d*.457);
    for(const y of [-.167,.143])bead(m,.069*d,y,.092,.02,p.edge);
  }
  m.group(0,0,-.127,Math.PI,()=>{
    m.ellipsoid(0,0,0,.095,.118,.019,p.shadow,11,6);
    stitch(m,p,0,0,.019,.086);
    inlay(m,0,.152,.009,.035,p);
  });
  m.curve([[-.054,-.163,.099,.021,leather],[.123,-.056,.191,.022],[.147,.236,.131,.022],[.053,.139,.082,.022]],7);
}
function arrows(m,id,long,p,walk=0,release=0,time=0,sway=0){
  for(let i=-1;i<=1;i++) {
    const spring=Math.sin(9.72*time+i)*.04*walk-.069*release;
    m.group(i*.064,.301,i?0:-.043,0,()=>{
      if(!i&&m.stance?.pickArrow){
        // Read the centre shaft after the coat, strap, case, gait and
        // spring transforms. The picking hand can now meet the real nock.
        const a=m.mat,h=(long?.894:.793)-.3;
        m.stance.nock=[a[9]+h*a[3],a[10]+h*a[4],a[11]+h*a[5],-a[3],-a[4],-a[5]];
      }
      if(i||!m.stance?.drawn)rigid(m,'arrow/'+(p?.id||id)+'/'+i,part=>shaft(part,long,i,p));
    },1,-.124+spring,-i*.147+sway+spring*.75);
  }
}
export function fletcherCase(m){
  m.group(-.013,.633,-.536,0,()=>{
    casework(m,true);
    for(let i=-1;i<=1;i++)m.group(i*.066,.293,i?0:-.04,0,()=>{
      if(m.coarse) {
        m.rod(0,0,0,0,.487,0,.012,0xecba67,5);
        for(const d of sides)m.tri([0,.292,0],[0,.439,0],[.052*d,.451,0],0xef4c32);
      }else shaft(m,false,i,{gem:i===0?0xffb146:0xd63136});
    },1,-.116,-.166*i);
  },.814,-.147,.778);
}
export function quiverRack(m,p){
  m.group(0,0,0,Math.PI,()=>{
    arrowCase(m,p);
    arrows(m,null,true,p);
  },1,-.156,.291);
}
export function backQuiver(m,id,{stride=0,release=0,time,walk},p,overCape=false) {
  const long=id==='ranger';
  const sway=Math.sin(time*5.7)*walk*.021;
  m.group(long?-.059:-.041,.699,overCape?-.641:-.527,0,()=>{
    rigid(m,'quiver/'+(p?.id||id),part=>p?arrowCase(part,p):casework(part,long));
    arrows(m,id,long,p,walk,release,time,sway);
  },1,-.092+sway,(long?.785:.864)-.044*stride+.051*release);
}
export function satchel(m,x,y,z,w,h,cloth,piping,base=leather) {
  m.block(x,y,z,w,h,.109,base,.025);
  m.block(x,y-.011,z+.021,w-.019,h-.025,.102,cloth,.019);
  m.block(x,y+h*.264,z+.067,w+.009,.078,.035,base,.013);
  m.block(x,y+h*.279,z+.079,w-.015,.061,.031,cloth,.013);
  m.block(x,y+.004,z+.088,.041,h*.667,.025,base,.009);
  bead(m,x,y-.018,z+.107,.018,piping);
}

function bandolier(m) {
  // Six short revolver rounds in individual leather loops.
  for (const d of sides) m.group(.162*d,.115,-.012,.411*d,()=>{
    for(let i=-1;i<=1;i++) {
      const x=i*.057;
      m.frustum(x,0,.048,.023,.023,.118,0xd69a42,7);
      m.frustum(x,-.056,.048,.026,.026,.018,gleam,7);
      m.frustum(x,.068,.048,.022,.013,.025,cord,7);
      m.frustum(x,0,.048,.028,.028,.043,leather,7);
    }
  },1,.082,-d*.66);
}
function sniper(m) {
  for(const d of sides){
    m.group(.189*d,-.067,-.023,d*.53,()=>{
      satchel(m,0,0,0,.214,.21,0x6a7034,0xeeb95d,0x384126);
      for(let i=-1;i<=1;i++) {
        const x=i*.046;
        m.frustum(x,.137,.006,.017,.017,.127,brass,7);
        m.frustum(x,.201,.006,.017,.01,.028,gold,7);
        m.frustum(x,.232,.006,.011,0,.042,cord,7);
      }
    });
    m.rod(.14*d,.052,.023,.292*d,.233,-.076,.032,0x323c22,6);
  }
  m.group(0,.156,.037,0,()=>{
    m.rod(-.132,0,0,.132,0,0,.079,0x475a26,9);
    for(const d of sides) m.rod(.073*d,0,0,.103*d,0,0,.084,0x9a853b,9);
  });
}
function drums(m,cloth) {
  m.block(0,.026,0,.322,.249,.103,0x501d32,.027);
  for (const d of sides) {
    m.curve([[.089*d,.128,.057,.021,leather],[.122*d,.163,.039,.028,wine],
      [.237*d,.214,-.027,.027,wine],[.299*d,.217,-.072,.027],
      [.361*d,.161,-.179,.027,leather]],8);
    bead(m,.097*d,.146,.067,.023,gold);
    for(let i=0;i<2;i++)m.frustum(d*.142,-.021+i*.108,.058,.02,.023,.038,gold,6);
  }
  m.block(0,.01,.068,.309,.205,.039,cloth,.017);
  m.block(0,.075,.085,.317,.086,.041,wine,.011);
  m.rod(-.15,.034,.103,.15,.034,.103,.011,gold,6);
  m.group(0,.029,.109,0,()=>{
    m.frustum(0,0,0,.064,.064,.022,gold,12);
    m.box(0,.016,0,.046,.017,.046,0x863f2e);
  },1,1.57);
  for(const d of sides){
    m.rod(.122*d,-.069,.062,.093*d,-.193,.033,.014,brass,6);
    bead(m,.093*d,-.193,.033,.02,gold);
  }
}
function crossedAxe(m) {
  for (const d of sides) {
    m.group(0,.014,.038,0,()=>{
      m.rod(0,-.274,0,0,.242,0,.026,leather,7);
      m.frustum(0,-.236,0,.033,.034,.028,brass,7);
      m.frustum(0,.149,0,.042,.041,.084,steel,8);
      m.quad([0,.192,.021],[d*.09,.231,.024],[d*.088,.064,.024],[0,.121,.021],steel);
      m.quad([d*.09,.231,.024],[d*.124,.25,0],[d*.122,.045,0],[d*.088,.064,.024],silver);
    },1,0,-d*.997);
  }
  m.rod(0,0,.019,0,0,.081,.092,brass,8);
  badge(m,0,0,.083,.074,gold,6);
}
function sixPoint(m,r,metal,c) {
  for (let j=0;j<6;j++) m.group(0,0,0,0,()=>{
    m.tri([-.25*r,.298*r,0],[0,r,0],[.27*r,.296*r,0],metal);
    m.tri([-.25*r,.298*r,0],[0,.86*r,.006],[-.04*r,.298*r,.007],c);
  },1,0,j*1.047);
  m.rod(0,0,-.016,0,0,.009,r*.371,metal,10);
  m.rod(0,0,.009,0,0,.025,r*.2,ink,10);
}
export function fieldGear(m,id,[shade,cloth,rim]) {
  m.group(0,.553,-.411,Math.PI,()=>{
    switch(id){
      case 'pistoler': bandolier(m); break;
      case 'sniper': sniper(m); break;
      case 'berserker': crossedAxe(m); break;
      case 'merchant': drums(m,cloth); break;
      case 'ninja':
        m.group(.07,.012,.048,0,()=>sixPoint(m,.214,silver,steel),1,0,.281);
        for(const d of sides) m.group(-.167,-.071,d*.009+.04,0,()=>{
          m.frustum(0,0,0,.021,.026,.236,shade,8);
          m.frustum(0,.096,0,.035,.035,.039,rim,7);
        },1,0,d*.305);
        break;
      case 'corsair':
        m.rod(0,-.178,.033,0,.161,.033,.019,gold,7);
        m.rod(-.124,.097,.033,.124,.097,.033,.017,gold,6);
        m.rod(0,.16,0,0,.16,.063,.044,gold,10);
        m.rod(0,.16,.046,0,.16,.071,.022,shade,10);
        for(const d of sides){
          stroke(m,[[0,-.179,.036],[.133*d,-.116,.037],[.179*d,-.051,.01]],.021,gold,7);
          m.tri([.116*d,-.054,.037],[.189*d,.008,.032],[.21*d,-.081,.023],gleam);
        }
        break;
      case 'brawler':
        for(let i=-2;i<=2;i++) {
          const x=i*.079;
          m.group(x,.016,-x*x*1.125,x*2.03,()=>{
            m.rod(0,-.059,0,0,.074,0,.027,leather,5);
            m.rod(0,.007,.027,0,.007,.046,.029,gold,8);
          });
        }
        for(const y of [-.089,.102])stroke(m,[[-.254,y,-.071],[-.116,y,.005],[.116,y,.005],[.254,y,-.071]],.021,cord);
        break;
      case 'monk':
        // The loop itself is continuous across front and back in silks.js.
        // Nest the small rear knot under the last of its wooden beads.
        m.group(0,.025,.096,0,()=>{
          for(const d of sides){
            const curve=t=>[Math.sin(t*Math.PI)*.079*d,-.066*Math.sin(2*t*Math.PI)-.03,.007+.012*d*t];
            piping(m,curve,16,.012,wine,6);
          }
          m.frustum(0,-.059,.023,.034,.041,.048,gold,11);
          for(let j=0;j<9;j++){
            const x=Math.sin(j*6.283/9),z=Math.cos(j*6.283/9);
            m.curve([[.018*x,-.073,.021+.018*z,.012,wine],[.028*x,-.12,.019+.027*z,.013],
              [.046*x,-.206,.041*z-.003,.013,j%2?0xc22938:0xdf4832]],6);
          }
        });
        break;
      case 'juggernaut': case 'halberdier': case 'samurai':
        for(const d of sides) {
          const pts=[[d*.263,.211,-.065],[d*.257,.125,-.061],[d*.252,.004,-.037],[d*.215,-.127,-.045]];
          stroke(m,pts,.018,shade,6);
          for(const [x,y,z] of pts)bead(m,x,y,z+.014,.019,id==='juggernaut'?silver:gold);
        }
        if(id==='samurai'){
          m.rod(0,0,.011,0,0,.049,.115,ink,12);
          badge(m,0,0,.053,.088,gold,5);
        } else if(id==='juggernaut'){
          for(const y of [-.076,.065])m.block(0,y,.025,.283,.064,.045,steel,.012);
          m.rod(0,0,.006,0,0,.062,.104,ink,8);
          badge(m,0,0,.063,.091,teal,6);
        } else {
          for(const d of sides) m.group(0,.025,.029,0,()=>{
            m.rod(0,.183,0,0,-.169,0,.018,gold,6);
            m.frustum(0,.189,0,.041,0,.096,silver,5);
          },1,0,d*.678);
        }
    }
  });
}
