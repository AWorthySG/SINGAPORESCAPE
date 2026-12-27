import { base, stairs, pillar, sides, tau, navy, white, red, steel, cream, wood, teak, cedar, stone,
  plaster, gold, brass, ink, sand, jade, sea, clay, brick, badge, bead, bench, loop,
  crate, rosette, blossom, plantPot, shade, lantern } from '../ports/masonry.js';
import { finish as F,surface } from '../../preview-3d/surfaces.js';
import { courses,mix } from '../../preview-3d/carpentry.js';
import { board } from '../field/details.js';
import { archway } from './gates.js';

const purple=0x694178,night=0x3b3473,pink=0xe7587d;
const fabric=[sand,0xe66a3a,0xb33743,0x288889,purple];
const timber=[wood,cedar,teak,0x82372a,night];

export function chest(m,frame=wood,band=brass,trim=gold,emblem=true) {
  const body=shade(frame,1.296),deep=mix(frame,ink,.374),lod=m.coarse===2;
  surface(m,F.timber,()=>{
    courses(m,0,0,[[.041,1.072,.786,.059,deep],[.066,1.118,.821,.071,frame],
      [.147,1.123,.824,.061,body],[.177,1.067,.769,.044,frame],[.526,1.064,.764,.044,deep],
      [.574,1.093,.797,.048,ink],[.592,1.041,.772,.05,frame]]);
    if(!lod)for(const d of sides)for(let j=0;j<3;j++){
      m.block(0,.237+j*.114,.377*d,1.017,.107,.038,j%2?frame:mix(frame,body,.218),.01);
    }
    // Barrel lid in parallel slats, with straps that follow its curvature.
    const angle=t=>Math.PI*t;
    const point=(s,t,q)=>[s,.597+Math.sin(angle(t))*(.241+q),Math.cos(angle(t))*(.423+q)];
    const n=lod?6:13;
    for(let i=0;i<n;i++){
      const t=i/n,k=(i+1)/n;
      m.quad(point(-.549,t,0),point(.549,t,0),point(.549,k,0),point(-.549,k,0),i%2?body:mix(frame,body,.646));
      for(const d of sides){
        m.tri([d*.549,.596,0],point(d*.549,t,0),point(d*.549,k,0),body);
        const x=.384*d;
        surface(m,F.bronze,()=>m.quad(point(x-.052,t,.009),point(x+.052,t,.009),
          point(x+.052,k,.009),point(x-.052,k,.009),band));
        if(!lod&&i%3===0)bead(m,...point(x,t,.014),.021,trim);
      }
    }
  });
  surface(m,F.bronze,()=>{
    for(const s of sides){
      const x=.384*s;
      for(const d of sides){
        m.block(x,.387,.394*d,.089,.479,.041,band,.009);
        m.block(x,.158,.407*d,.152,.106,.046,trim,.016);
        m.block(x,.589,.409*d,.119,.096,.058,trim,.016);
        if(!lod)for(let i=0;i<3;i++)bead(m,x,.226+.121*i,.421*d,.019,trim);
      }
      m.group(s*.538,.433,0,s*1.571,()=>loop(m,0,0,.023,.107,.096,.021,trim,14));
      if(emblem)badge(m,.232*s,.379,.408,.087,trim,6);
    }
    m.block(0,.518,.417,.203,.231,.069,trim,.022);
    m.box(0,.471,.461,.032,.078,.02,ink);
    bead(m,0,.52,.459,.043,ink);
  });
}
function plotSign(m,owned) {
  m.frustum(0,.081,0,.631,.59,.154,0x79a134,10);
  const c=owned?0x18645d:wood;
  board(m,0,1.008,0,1.178,.621,c);
  for(const d of sides){
    m.frustum(.51*d,.393,.012,.071,.062,.751,teak,8);
    m.frustum(.51*d,1.411,0,.087,.106,.074,brass,8);
    rosette(m,.461*d,.168,.143,.211,jade);
    blossom(m,.438*d,.273,.213,.104,cream);
  }
  m.box(-.172,.971,.087,.422,.328,.053,white);
  m.box(-.169,.917,.133,.115,.201,.051,teak);
  for(const d of sides)m.rod(-.17+.268*d,1.086,.124,-.17,1.275,.124,.051,red,6);
  if(owned)badge(m,.278,1.06,.114,.173,gold,5);
  else m.group(.289,1.057,.111,0,()=>m.frustum(0,0,0,.156,.129,.109,gold,12),1,1.571);
}
function trophy(m) {
  board(m,0,.793,-.064,1.302,.936,teak);
  for(const d of sides){
    m.frustum(.641*d,.747,-.045,.087,.081,1.449,wood,9);
    bead(m,.641*d,1.491,-.045,.104,gold);
    m.box(.142*d-.248,.901,.064,.137,.094,.128,brass);
    loop(m,-.243+.157*d,1.113,.091,.093,.081,.023,gold,9);
    m.rod(.295,.965,.103,.284+d*.126,1.183,.103,.048,d>0?red:white,6);
  }
  m.frustum(-.244,1.05,.107,.062,.174,.239,gold,12);
  badge(m,.281,.858,.114,.162,gold,7);
  m.ellipsoid(-.087,.553,.089,.302,.095,.108,0x5d93b2,9,5);
  m.tri([.211,.545,.106],[.366,.683,.094],[.366,.415,.109],0x56798a);
  bead(m,-.281,.579,.174,.035,navy);
}
export function chair(m,tier=1,lod=false){
  const c=timber[tier],f=fabric[tier];
  bench(m,0,.396,0,.607,.598,c);
  for(const s of sides){
    m.curve([[.249*s,.439,-.245,.04,c],[.287*s,.971,-.287,.054,c],[.212*s,1.108,-.29,.047,c],
      [0,1.176,-.29,.059,c]],7);
    m.curve([[.261*s,.421,.218,.047,c],[.294*s,.603,.216,.043,c],[.283*s,.702,-.231,.044,c]],7);
  }
  m.block(0,.504,0,.499,.111,.509,cream,.05);
  m.block(0,.79,-.208,.474,.482,.136,f,.061);
  if(!lod){
    for(let i=-1;i<=1;i++)m.box(i*.134,.598,-.279,.036,.86,.054,wood);
    blossom(m,0,.811,-.124,.124,tier>=3?pink:white);
  }
}
function parlour(m,tier,lod){
  const t=Math.max(1,tier);
  m.block(0,.053,0,1.804,.091,1.448,fabric[t],.05);
  m.box(0,.098,0,1.687,.029,1.335,plaster);
  m.box(0,.114,0,1.527,.011,1.218,fabric[t]);
  for(const d of sides) {
    m.group(.478*d,.079,-.241,-d*.417,()=>chair(m,t,lod));
    if(t>1)m.box(.356*d,.543,-.281,.374,.162,.429,cream);
  }
  if(t>=2)m.group(0,0,-.217,0,()=>{m.block(0,.828,-.245,.638,.379,.177,fabric[t],.061);m.block(0,.556,.039,.682,.164,.488,cream,.061);m.block(0,.34,.041,.618,.279,.359,timber[t],.056);});
  m.frustum(0,.266,.422,.137,.081,.287,teak,8);
  m.frustum(0,.459,.422,.413,.403,.104,t>1?timber[t]:cedar,14);
  m.ellipsoid(.061,.617,.414,.157,.142,.14,white,10,6);
  m.frustum(.065,.751,.412,.106,.041,.061,sea,9);
  m.rod(-.025,.584,.416,-.158,.71,.422,.037,cream,7);
  loop(m,.21,.659,.43,.053,.077,.02,white,8);
  for(const s of sides)m.frustum(s*.192,.568,.599,.062,.078,.125,cream,7);
  if(t>=4)for(const d of sides)badge(m,.486*d,1.04,-.237,.124,gold,5);
}
function sleeping(m,tier,lod) {
  const t=Math.max(1,tier),c=timber[t];
  const y=t===1?.091:.341;
  if(t>1)bench(m,0,y-.068,0,1.097,1.581,c);
  m.block(0,y+.083,0,1.017,.17,1.499,white,.078);
  m.block(0,y+.157,.261,1.073,.182,.96,fabric[t],.069);
  m.box(0,y+.251,-.082,1.04,.021,.072,gold);
  for(const d of sides){
    m.block(.238*d,y+.215,-.469,.447,.113,.327,cream,.048);
    if(t>=3)for(const s of sides){
      pillar(m,.537*d,.7*s,.071,1.491,.046,c,brass);
      bead(m,.537*d,1.578,.707*s,.071,gold);
    }
  }
  for(let i=-1;i<=1;i++)m.group(.319*i,y+.26,.305,0,()=>badge(m,0,0,0,.119,t===4?gold:cream,6),1,-1.571);
  if(t>=3){
    for(const d of sides)for(const s of sides) {
      m.curve([[d*.537,1.501,s*.712,.051,cream],[d*.474,1.423,s*.459,.073,pink],
        [d*.541,1.401,0,.072,cream]],7);
      m.curve([[d*.537,1.501,s*.712,.081,white],[d*.329,1.344,s*.721,.077,cream],
        [0,1.317,s*.72,.066,white]],7);
    }
    if(!lod)for(const d of sides)lantern(m,.577*d,1.223,-.614,.083,t===4?0x8babed:red);
  }
}
function altar(m,tier) {
  const c=timber[tier]||wood;
  bench(m,0,.737,0,1.46,.711,c);
  m.box(0,.458,0,1.111,.49,.412,c);
  for(const s of sides) {
    m.box(.403*s,.49,.227,.287,.403,.036,brass);
    badge(m,.401*s,.501,.269,.14,gold,5);
    plantPot(m,.524*s,.811,0,.127,0x2675a8);
    rosette(m,.525*s,.959,0,.216,jade,7,.972,.211);
    blossom(m,.512*s,1.141,.068,.091,pink);
  }
  m.box(0,.474,.368,.48,.659,.048,tier>3?purple:0x2c7493);
  m.box(0,.917,.401,.062,.739,.046,gold);
  m.box(0,1.089,.401,.302,.066,.045,gold);
  m.frustum(0,.934,-.007,.142,.281,.224,gold,10);
  m.frustum(0,1.011,-.007,.287,.294,.052,brass,10);
}
function flame(m,t) {
  for(let j=0;j<4;j++) {
    const y=1.279+.069*Math.sin(t*5.023+j*2.387);
    const x=.111*Math.sin(j*1.571);
    m.curve([[x,1.031,.024,.098,red],[x*.661,1.142,0,.084,0xff9f25],[x*.556+.037*Math.cos(t*5),y,-.041,.009,gold]],7);
  }
}

const rooms={
  home_plot:['decor',plotSign,1.341,1.483],
  home_trophy:['decor',trophy,1.49,1.579],
  home_parlour:['parlour',parlour,1.621,1.197,.889],
  home_bed:['bedroom',sleeping,1.278,1.67],
  home_altar:['altar',altar,1.49,1.351,1,flame],
  home_chest:['storage',(m,t)=>chest(m,timber[Math.min(4,t)],t>=2?gold:brass),1.151,.81],
  home_bank:['bank',m=>chest(m,0x15658a,0xf6a835,0xffdc77),1.151,.81]
};
export function furniture(o,game,lod) {
  const id=o.objId,home=game?.home;
  if(id==='home_portal')return archway(id,game,lod,home?.tiers?.portals||1);
  const room=rooms[id];
  if(!room)return null;
  const [key,draw,w,h,scale=1,motion]=room;
  const tier=id==='home_plot'?Number(!!home?.owned):home?.tiers?.[key]??3;
  return [m=>{draw(m,tier,lod);if(motion&&lod)motion(m,0);},w,id==='home_bed'&&tier<3?.623:h,scale,
    [id,tier,Number(lod)].join('/'),lod?null:motion];
}
