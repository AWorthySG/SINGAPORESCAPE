import { sides, corners, tau, base, pillar, stairs, red, brick, clay, cream, sand, white, cedar,
  glass, steel, sea, jade, slate, navy, gold, wood, teak, brass, stone, archWindow, panes, plantPot,
  lantern, plank, rosette, blossom, roof, templeRoof, loop, badge, bead, shade } from '../ports/masonry.js';
import { rail } from '../ports/trade.js';
import { eye } from '../creatures/shapes.js';
import { ripple } from './shore.js';
const cyan=0x2c96bc,green=0x89bf37,azure=0x304899,pink=0xed4f93;

// Tiled playground with a hollow spine. The steps, mosaic hoops and
// head all share one centreline so it still reads from the reverse angle.
export function dragon(m,lod) {
  m.ellipsoid(0,.092,.023,1.691,.122,1.202,sand,18,5);
  m.frustum(0,.103,.038,1.198,1.197,.082,cream,18);
  const colours=[red,clay,gold,green,sea,azure,pink];
  for(let i=0;i<=12;i++){
    const f=i/12,x=-.731+f*2.133;
    const y=1.376-.781*f+.189*Math.sin(f*Math.PI*3);
    m.group(x,y-.142,-.219,.115,()=>{
      m.box(0,-.118,0,.179,.092,.459,cream);
      if(i%3===1)m.box(0,-(y-.019)*.5,0,.197,Math.max(.052,y-.343),.168,clay);
      if(!lod||!(i%2))m.group(0,.141,0,1.571,()=>loop(m,0,0,0,.31,.326,.04,colours[i%7],10));
    });
    for(const d of sides){
      m.box(x,y+.052,-.213+.26*d,.19,.512,.104,i%3===0?red:clay);
      m.box(x,y+.319,-.213+.266*d,.19,.108,.136,gold);
      if(!lod)m.box(x,y-.118,-.21+.322*d,.114,.107,.021,i%2?plasterGold:cream);
    }
  }
  m.group(-.939,0,-.066,-.236,()=>{
    m.frustum(0,.791,0,.34,.364,1.263,clay,8);
    m.ellipsoid(0,1.57,0,.541,.584,.471,clay,11,7);
    m.ellipsoid(0,1.373,.359,.411,.308,.226,brick,11,6);
    m.ellipsoid(0,1.57,.492,.428,.112,.167,red,11,5);
    loop(m,0,1.374,.521,.381,.207,.041,cream,14);
    for(const d of sides) {
      m.ellipsoid(.273*d,1.83,.393,.146,.173,.126,cream,10,5);
      eye(m,.267*d,1.827,.478,.082);
      m.ellipsoid(.162*d,1.651,.567,.079,.05,.068,teak,7,4);
      m.curve([[.209*d,1.912,-.03,.112,gold],[.328*d,2.164,-.138,.101,gold],[.304*d,2.339,-.203,.023,cream]],6);
      m.rod(.437*d,1.531,.078,.633*d,1.786,-.009,.126,gold,6);
      m.curve([[.262*d,1.27,.451,.061,white],[.251*d,1.016,.669,.053,white],
        [.278*d,.463,.886,.053,white],[.34*d,.25,1.202,.061,cream]],7);
    }
    plank(m,0,1.239,.427,0,.346,.927,.513,.111,cyan);
    plank(m,0,.349,.915,0,.196,1.203,.49,.096,cyan);
  });
}
const plasterGold=0xf3c176;

export function temple(m,lod,kusu=false){
  const c=kusu?clay:jade;
  if(kusu)ripple(m,0,0,1.628,1.642,lod);
  m.group(0,0,kusu?-.39:0,0,()=>{
    base(m,2.843,2.24,stone);
    m.box(0,.228,0,2.636,.221,1.992,brick);
    m.box(0,.324,0,2.68,.119,2.021,cream);
    m.box(0,1.026,-.197,2.293,1.429,1.447,brick);
    for(const d of sides){
      m.box(0,1.051,.621*d,2.187,1.289,.108,red);
      for(let j=-2;j<=2;j++){
        const x=j*.423;
        archWindow(m,x,.412,.726*d,.341,1.029,j===0?teak:jade,gold,j===0,lod);
      }
      for(const b of sides)pillar(m,1.177*d,b*.828,.366,1.46,.112,red,cream,true);
      lantern(m,.779*d,1.267,.934,.157,0xff4626);
      if(!lod) {
        pillar(m,.503*d,.911,.32,1.428,.063,teak,brass,true);
        m.box(.328*d,.901,.722,.077,.971,.143,brass);
      }
    }
    templeRoof(m,1.662,2.945,2.274,.551,c,brass,lod);
    m.block(0,1.629,1.073,1.136,.291,.141,navy,.041);
    for(let i=-1;i<=1;i++)badge(m,i*.312,1.634,1.151,.119,gold,6);
    if(!kusu) {
      m.box(0,2.152,0,1.859,.518,1.149,clay);
      for(let j=-3;j<=3;j++)m.box(.272*j,2.183,.583,.104,.418,.048,teak);
      templeRoof(m,2.367,2.356,1.788,.497,slate,brass,lod);
    }
    m.frustum(0,kusu?2.29:2.986,0,.129,.016,.313,gold,7);
    stairs(m,0,1.031,.782,.387,stone,4,.116);
  },kusu?.841:1);
  if(kusu){
    for(const d of sides){
      for(let j=0;j<3;j++)m.ellipsoid(1.201*d,.202,.213+j*.336,.293,.277,.336,j%2?stone:slate,7,5);
      m.group(.758*d,.184,.797,.397*d,()=>{
        m.ellipsoid(0,.177,0,.301,.211,.344,jade,9,6);
        for(const a of sides)for(const b of sides)bead(m,.226*a,.074,.281*b,.109,green);
        bead(m,0,.139,.366,.138,green);
        eye(m,.053,.189,.463,.036);
      });
    }
  }
}

export function span(m,lod,ropes=false) {
  const frame=ropes?teak:brass,rail=ropes?slate:cream;
  const h=u=>ropes?1.167+u*u*.623:.652+1.223*(1-u*u);
  const n=lod?10:18;
  for(let i=0;i<n;i++){
    const u=i*2/n-1,v=u+2/n;
    plank(m,u*1.693,h(u),0,v*1.693,h(v),0,.881,.126,i%2?frame:wood);
    for(const d of sides){
      const z=.443*d;
      m.rod(1.693*u,h(u)+.372,z,1.693*v,h(v)+.372,z,ropes?.033:.047,rail,6);
      if(!ropes)m.rod(1.693*u,h(u)+.111,z+.077*d,1.693*v,h(v)+.111,z+.077*d,.118,clay,7);
      if(!lod||i%2===0)m.rod(1.693*u,h(u),z,1.693*u,h(u)+.394,z,.023,frame,5);
    }
  }
  for(const d of sides) {
    const x=d*1.691;
    for(const s of sides) {
      pillar(m,x,s*.457,.044,h(1)+.286,.117,ropes?sea:cream,frame,false);
      if(ropes)for(let k=0;k<3;k++){
        m.rod(x,.137+k*.551,s*.477,x,.561+k*.551,-s*.477,.044,jade,5);
        m.box(x,.156+k*.551,0,.16,.078,.958,steel);
      }
    }
    m.box(x,h(1),0,.595,.144,1.18,wood);
    if(ropes){
      m.box(x,2.074,0,.677,.093,1.201,teak);
      m.group(x,0,0,0,()=>roof(m,2.117,.767,1.314,.318,jade,brass,.77,lod));
      rosette(m,x,.032,.427,.318,jade);
    }else{
      m.frustum(x,.222,0,.449,.298,.428,stone,10);
      m.frustum(x,1.296,0,.09,.018,.963,sea,8);
    }
  }
}

export function farmhouse(m,lod) {
  base(m,3.044,2.051,wood);
  m.group(-.189,0,-.238,0,()=>{
    m.box(0,.884,-.062,2.062,1.408,1.228,cedar);
    for(let j=-5;j<=5;j++)m.box(.176*j,.894,.559,.159,1.373,.056,j%2?wood:cedar);
    m.box(.417,.772,.621,.491,1.102,.099,teak);
    panes(m,-.394,.961,.631,.66,.52,jade,cream,lod);
    for(const s of sides)pillar(m,.929*s,.862,.095,1.356,.061,wood,teak);
    roof(m,1.48,2.419,2.106,.659,steel,wood,.132,lod);
    if(!lod)lantern(m,.431,1.384,.729,.088,0xdb5924);
  });
  for(const s of sides) {
    for(const d of sides)m.box(1.181+d*.21,.547,-.25+s*.217,.062,.922,.069,teak);
    m.box(1.18,.935,-.213,.612,.073,.62,teak);
  }
  m.frustum(1.154,1.268,-.211,.283,.282,.64,steel,10);
  for(let j=0;j<3;j++)m.frustum(1.154,1.035+.21*j,-.211,.309,.309,.062,navy,10);
  m.frustum(1.154,1.634,-.211,.322,.07,.169,brick,10);
  for(let j=-3;j<=3;j++){
    const x=-.779+j*.185;
    m.box(x,.311,.709,.156,.421,.56,j%2?teak:wood);
    rosette(m,x,.518,.719,.204,j%2?jade:green,5,.842);
  }
}
function obelisk(m,lod){
  base(m,1.941,1.658,slate);
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    if(j===0)continue;
    const h=.531+.494*Math.cos(a*2)**2;
    m.frustum(.782*Math.sin(a),h*.547,.681*Math.cos(a),.266,.141,h,slate,6);
  }
  stairs(m,0,.61,.573,.46,stone,4,.103);
  m.frustum(0,.863,0,.636,.379,.971,navy,8);
  m.lathe([[.62,0,0,0x663697],[1.156,.414,.437,0x6a2b96],[2.831,.301,.291,0xc75eef],
    [3.253,0,0]],6);
  for(let j=0;j<4;j++){
    const a=j*tau/4+.863;
    for(let k=0;k<6;k++) {
      const r=.727-.067*k;
      m.group(r*Math.sin(a),.694+k*.127,r*Math.cos(a),a,()=>{
        if(!lod)loop(m,0,0,0,.043,.101,.019,k%2?brass:gold,7);
        else bead(m,0,0,0,.061,gold);
      },1,-.344,k%2?.296:-.198);
    }
  }
}
function glow(m,t){
  for(let j=0;j<7;j++){
    const a=j*2.43+t*.725;
    m.frustum(.594*Math.sin(a),1.706+.51*Math.cos(j+t),.558*Math.cos(a),.059,.012,.184,0xe7a6ff,5);
  }
}
export const parkModels={
  dragon_playground:[dragon,3.391,2.368],
  tp_dragon:[dragon,3.391,2.368],
  chinese_temple:[temple,3.328,3.156],
  kusu_turtle_temple:[(m,lod)=>temple(m,lod,true),3.233,2.165],
  treetop_bridge:[(m,lod)=>span(m,lod,true),4.157,2.531],
  punggol_footbridge:[(m,lod)=>span(m,lod,false),4.206,2.346],
  kranji_farmhouse:[farmhouse,3.143,2.163],
  rift_obelisk:[obelisk,2.017,3.296,1,glow],
};
