import { sides,tau,base,stone,cream,navy,steel,slate,clay,wood,plaster,red,
  white,glass,gold,brick,bead,loop,plank,roof,panes } from '../ports/masonry.js';
import { bank } from '../city/vistas.js';
import { ripple,dock,container } from '../city/shore.js';
import { shelter } from '../city/estates.js';
import { floors,court,gateway,gable,sign,blue,sky,orange,lime,teal,fern } from './common.js';

function pitch(m,lod) {
  m.ellipsoid(0,.074,0,1.844,.196,1.342,brick,18,6);
  m.group(0,.229,0,0,()=>{
    loop(m,0,0,0,1.681,1.146,.027,white,20);
    loop(m,0,0,0,1.577,1.047,.022,white,20);
  },1,1.57);
  m.ellipsoid(0,.206,0,1.532,.116,.977,fern,16,6);
  m.box(0,.317,0,2.304,.036,1.246,lime);
  for(const d of sides) {
    m.box(0,.337,.611*d,2.291,.032,.03,cream);
    for(const j of sides)m.box(1.147*d,.459,.216*j,.035,.266,.04,cream);
    m.box(1.148*d,.584,0,.033,.047,.481,cream);
    m.box(1.143*d,.34,0,.031,.02,1.202,white);
  }
  if(!lod){
    m.group(0,.354,0,0,()=>loop(m,0,0,0,.286,.284,.023,cream,13),1,1.57);
    m.box(0,.348,0,.027,.021,1.238,cream);
  }
}
export function stands(m,lod,key) {
  pitch(m,lod);
  const score=key==='tampines',flat=key==='yio_chu_kang';
  for(let j=0;j<5;j++){
    m.box(0,.476+.161*j,-.723-.123*j,2.797,.168,.249,score?j%2?gold:red:flat?j%2?blue:clay:slate);
    if(!lod)for(let k=-1;k<=1;k++)m.box(k*.844,.503+j*.161,-.703-j*.123,.121,.163,.246,cream);
  }
  for(const d of sides){
    m.box(1.299*d,.878,-1.059,.142,1.76,.129,steel);
    if(!flat){
      m.box(1.437*d,1.254,-1.124,.057,2.267,.085,slate);
      m.box(1.431*d,2.381,-1.116,.609,.414,.107,navy);
      for(let k=-1;k<=1;k++)m.box(1.431*d+.168*k,2.373,-1.037,.122,.311,.046,gold);
    }
  }
  if(score) {
    sign(m,0,1.752,-.89,1.429,.701,'2 - 1',blue);
  }else if(flat)m.box(0,1.771,-1.032,3.134,.174,1.015,cream);
  else m.group(0,.576,-.944,0,()=>shelter(m,lod,0,0,3.077,.943,1.348,blue));
}
function stadium(m,lod){
  pitch(m,lod);
  const n=lod?12:22;
  // The open crown keeps the green field visible from high orbit.
  const p=(i,j)=>{
    const a=i*tau/n;
    const [r,y]=[[1.669,.133],[1.817,.517],[1.63,1.072],[1.161,1.481],[.788,1.576]][j];
    return [Math.sin(a)*r,y,Math.cos(a)*r*.817];
  };
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);
    m.quad(a,b,c,d,[teal,glass,sky,white][j]);
    m.rod(...a,...d,.03,cream,5);
    if(!lod)m.rod(...a,...b,.028,j?white:steel,5);
    if(j===3)m.rod(...c,...d,.056,brick,6);
  }
}
function kiteGround(m,lod) {
  ripple(m,0,0,1.991,1.117,lod);
  m.ellipsoid(-.554,.133,.277,1.263,.112,.702,fern,12,4);
  for(const d of sides)for(const s of sides){
    const x=-.581,z=.212;
    m.rod(x+.777*d,.138,z+.491*s,x,2.351,z,.062,red,7);
    m.rod(x+.593*d,.679,z+.377*s,x-.593*d,.679,z+.377*s,.041,cream,6);
    m.rod(x+.376*d,1.283,z+.249*s,x+.376*d,1.283,z-.249*s,.043,cream,6);
  }
  bead(m,-.584,2.353,.213,.149,gold);
  bank(m,1.331,-.147,.544,lod);
}
function kite(m,t) {
  const x=1.034+.211*Math.cos(t),y=2.009+.179*Math.sin(t*2.156);
  m.curve([[.762,.159,-.213,.016,white],[.774,.652,-.174,.014],[x-.133,y-.423,-.041,.014],[x,y,0,.013]],5);
  m.group(x,y,0,0,()=>{
    for(const d of sides)for(const s of sides)m.tri([0,0,0],[.378*d,0,0],[0,(s<0?.526:.341)*s,0],
      s===d?red:gold);
    m.curve([[0,-.521,0,.041,orange],[-.166,-.756,.056,.036],[.067,-1.001,.049,.034],[.14,-1.227,.047,.025]],6);
  },1,.231,.381+.234*Math.sin(t));
}
function airport(m,lod,terminal=false) {
  court(m,lod);
  floors(m,lod,0,.13,-.077,3.272,1.316,2,6,cream,glass,.501,'curtain');
  gateway(m,lod,.456,.647,.746,.719);
  if(terminal) {
    for(let i=-1;i<=1;i++){
      const x=1.09*i,y=i?1.283:1.472;
      m.group(x,y,-.079,1.571,()=>shelter(m,lod,0,0,1.626,1.254,.267,white));
    }
    sign(m,0,1.101,.688,1.199,.431,'T5');
    m.frustum(1.317,1.37,-.576,.129,.114,2.723,steel,9);
    m.frustum(1.317,2.431,-.576,.212,.283,.309,teal,9);
    bead(m,1.323,2.763,-.563,.138,red);
  }else{
    m.ellipsoid(.799,1.187,-.277,.812,.707,.768,sky,13,7);
    for(let i=0;i<4;i++)m.group(.796,1.197,-.259,i*.7854,()=>{
      loop(m,0,0,0,.821,.726,.017,white,14);
    });
    m.frustum(-.639,1.414,.011,.371,.251,2.604,plaster,11);
    m.frustum(-.639,2.387,.011,.351,.537,.441,navy,11);
    m.frustum(-.639,2.665,.011,.537,.559,.231,sky,11);
    m.frustum(-.639,2.791,.011,.596,.581,.107,gold,11);
    for(let j=0;j<9;j++)m.group(-.639,2.642,.011,j*tau/9,()=>m.box(0,0,.556,.045,.286,.043,steel));
    bead(m,-.641,3.196,.013,.376,white);
  }
}
function airliner(m,t,cargo=false){
  m.group((cargo?.153:0)+.344*Math.sin(t*.591),2.494+.093*Math.sin(t*.47),-.128,.289,()=>{
    m.ellipsoid(0,0,0,1.557,.227,.246,white,14,7);
    m.ellipsoid(1.298,.063,0,.142,.109,.127,blue,8,5);
    for(const d of sides){
      m.rod(-1.237,-.06,.107*d,.941,-.06,.18*d,.042,blue,6);
      m.quad([.471,0,.102*d],[-.243,.103,1.369*d],[-.527,.104,1.379*d],[-.279,0,.093*d],cream);
      m.rod(.33,-.112,.622*d,.004,-.112,.622*d,.115,navy,8);
      m.tri([-1.066,.03,0],[-1.483,.14,.631*d],[-1.346,.013,0],red);
      for(let j=-3;j<=3;j++)bead(m,.241*j,.031,.237*d,.038,navy);
    }
    m.tri([-.846,.083,0],[-1.416,.628,0],[-1.399,.038,0],blue);
  },cargo?1.062:.846,.047,.11);
}
function depot(m,lod) {
  court(m,lod);
  for(const d of sides){
    floors(m,lod,.813*d,.158,-.221,1.546,1.431,2,4,stone,blue,.556);
    gable(m,lod,.811*d,1.336,-.253,1.631,1.513,.406,sky,white,steel);
    container(m,d*.793,.152,.914,1.144,.533,.624,d>0?red:orange,lod);
  }
}
function expo(m,lod) {
  court(m,lod);
  for(const d of sides){
    m.rod(.879*d,.179,.366,1.291*d,1.813,.331,.092,steel,7);
    m.box(.703*d,.721,-.217,.432,1.101,.743,glass);
  }
  m.ellipsoid(.58,1.873,-.277,1.149,.516,.758,steel,16,8);
  m.frustum(-.351,1.762,.022,1.412,1.527,.154,sky,20);
  m.ellipsoid(-.351,1.829,.023,1.518,.198,1.493,white,17,7);
  m.frustum(-.357,2.023,.025,.653,.627,.032,gold,16);
  gateway(m,lod,-.23,.517,1.408,1.086);
}
export const arenas={
  ...Object.fromEntries(['yio_chu_kang','tampines','pioneer'].map(id=>[id,[(m,l)=>stands(m,l,id),3.825,2.639]])),
  stadium:[stadium,3.879,1.773],west_coast:[kiteGround,4.029,2.832,1,kite],
  expo:[expo,3.881,2.544],changi_airport:[airport,3.851,3.634],
  changi_terminal_5:[(m,l)=>airport(m,l,true),3.857,3.361,1,airliner],
  aviation_park:[depot,3.884,3.296,1,(m,t)=>airliner(m,t,true)]
};
