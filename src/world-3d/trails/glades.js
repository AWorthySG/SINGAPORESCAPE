import {tau,teak,red,sides,sidesOf,pearl,ink,wood,cedar,brass,gold,glass,lime,jade,slate,
  leaf,blossom,rosette,bead,badge,plank,loop,stroke} from '../field/details.js';
import {crown,mail,lantern} from './guests.js';

function trunk(m,x,z,s,wet,night){
  const bark=wet?0x34314a:night?teak:wood;
  m.group(x,0,z,0,()=>{
    m.curve([[0,0,0,.224,bark],[-.059,.714,0,.155],[.072,1.162,.067,.134],[0,1.671,0,.083]]);
    for(let i=0;i<6;i++){
      const a=tau*i/6,c=Math.cos(a),v=Math.sin(a);
      m.curve([[0,wet?.892:.29,0,.082,bark],[.34*c,wet?.643:.105,.34*v,.071],
        [.59*c,wet?.337:.067,.59*v,.043],[.644*c,-.05,.656*v,.032]]);
      const h=1.279+.379*(i%2)+.188*Math.sin(i*5);
      m.rod(0,.784,0,.529*c,h,.529*v,.071,bark);
      m.ellipsoid(.466*c,h+.206,.481*v,.61,.493,.553,
        wet?i%2?0x164467:0x136068:night?i%2?0x1e605c:0x27604c:i%2?0x87bb33:0x549e32,8,5);
      m.ellipsoid(.519*c,h+.406,.514*v,.397,.354,.477,wet?0x246a70:night?jade:lime,8,4);
      if(!wet) {
        m.rod(.746*c,h+.043,.741*v,.836*c,h-.211,.831*v,.022,teak);
        bead(m,.836*c,h-.213,.831*v,.157,i%2?gold:0xff8541);
        leaf(m,.826*c,h-.067,.834*v,a,.205,lime);
      }
    }
    m.ellipsoid(0,1.967,0,.62,.535,.615,wet?0x245e65:night?0x31855c:0xb4d346);
  },s);
}
function pavilion(m,x,z,s,wet){
  m.group(x,0,z,.067,()=>{
    m.block(0,.117,0,1.797,.251,1.37,wet?teak:slate);
    m.block(0,.275,0,1.852,.092,1.454,wet?cedar:0xffdfa7);
    for(let i=0;i<3;i++)m.box(0,.26-i*.085,.748+i*.16,1.098,.121,.23,wet?wood:0xedbe81);
    sidesOf((a,b)=>{
      const u=.693*a,v=.494*b;
      m.frustum(u,.936,v,.084,.074,1.258,wet?brass:red);
      for(const h of [.412,1.38])m.frustum(u,h,v,.096,.107,.11,gold);
      m.rod(.394*a,1.526,v,u,1.247,v,.035,wood);
    });
    for(const d of sides){
      m.box(0,1.558,.527*d,1.938,.14,.135,red);
      m.box(0,1.565,.594*d,1.912,.031,.032,gold);
      m.box(d*.705,.547,-.019,.08,.066,1,red);
      for(let i=0;i<5;i++)m.box(d*.706,.395,-.4+i*.204,.04,.29,.037,wood);
    }
    m.box(0,1.632,0,1.938,.081,1.513,brass);
    for(let i=-8;i<=8;i++)for(const d of sides){
      const x=.116*i;
      const c=wet?(i%2?0x137287:0x168398):(i%2?0x98412a:red);
      m.curve([[x*.487,2.073,0,.064,c],[x*.872,1.79,.431*d,.065],[x,1.698+.115*(i/8)**4,.807*d,.074]]);
      bead(m,x,1.695+.115*(i/8)**4,.812*d,.054,gold);
    }
    m.rod(-.532,2.095,0,.532,2.095,0,.069,gold);
    for(const d of sides)m.rod(d*.539,2.101,0,d*.66,2.214,0,.043,brass);
    if(wet){
      m.frustum(0,1.202,0,.221,.123,.467,gold,14);
      m.frustum(0,.971,0,.244,.241,.044,brass,14);
      m.rod(0,1.316,0,0,1.609,0,.027,teak);
      bead(m,0,.903,0,.066,gold);
    }
  },s);
}
export function orchard(m,night) {
  for(let i=0;i<12;i++){
    const x=.526*Math.sin(i*.49);
    plank(m,x,0,3.102-i*.418,.526*Math.sin((i+1)*.49),0,2.684-i*.418,
      .987-i*.029,.053,night?0xc29a77:0xffcf79);
  }
  for(let i=0;i<7;i++)trunk(m,-4+i*1.3,-3.06-.337*Math.sin(i*12),.811+i%3*.069,false,night);
  trunk(m,3.263,.29,.864,false,night);
  trunk(m,-2.166,-.074,1.03,false,night);
  for(let i=0;i<21;i++){
    const a=i*2.4,x=(1.62+.897*Math.sin(i*1.7))*(i%2?1:-1);
    rosette(m,x,.056,.918+Math.cos(a),.26+i%4*.039,jade,5);
    if(i%3)blossom(m,x,.22,.928+Math.cos(a),.109,pearl);
  }
  pavilion(m,1.313,-.764,1,false);
  m.block(.656,.843,-.238,.137,.19,.065,teak);
  for(let i=0;i<5;i++)bead(m,.601+i*.027,.912+i%2*.024,-.202,.012,pearl);
  mail(m,.702,.848,-.124,1.158);
  m.rod(-2.153,.99,.173,-1.48,1.51,.88,.056,wood);
  for(const d of sides) {
    const x=-1.491+.275*d;
    m.rod(-1.499,1.439,.782,x,1.259,.925,.03,wood);
    bead(m,x,1.238,.927,.193,d===1?gold:0xff9631);
    leaf(m,x,1.429,.926,1.55*d,.261,lime);
    loop(m,-1.489+.066*d,1.36,.993,.083,.054,.018,red,9);
  }
}
export function ribbon(m,t){
  const f=Math.sin(t*4);
  bead(m,-1.5,1.338,.994,.061,red);
  m.curve([[-1.5,1.376,.974,.041,red],[-1.48,1.131,1.097,.048],
    [-1.367+.046*f,.922,1.144,.048],[-1.433+.178*f,.699,1.252,.032]]);
}
function shelves(m) {
  const covers=[0x276272,0x9e4141,0xc77038,0x3e875e,0x784769];
  m.box(0,1.424,0,1.708,2.866,.323,teak);
  for(const d of sides)m.box(.828*d,1.409,.147,.121,2.886,.505,wood);
  for(let i=0;i<5;i++){
    const h=i*.526+.234;
    m.box(0,h,.234,1.628,.074,.454,wood);
    m.box(0,h+.022,.457,1.655,.025,.038,cedar);
    for(let j=0;j<10;j++){
      const x=-.669+j*.149,b=.344+.079*Math.sin(j*4+i);
      m.box(x,h+.029+b*.5,.298,.128,b,.232,covers[(i*3+j*7)%5]);
      m.box(x,h+.029+b*.74,.417,.104,.019,.011,gold);
    }
  }
}
export function hollow(m,rain) {
  for(let i=-6;i<7;i++)m.box(0,-.042,i*.433,10,.118,.418,i%2?0xa25939:wood);
  m.box(0,1.842,-3.25,11,4.666,.305,teak);
  for(const d of sides) {
    m.group(d*2.709,0,-2.181,-d*.491,()=>shelves(m));
    m.group(d*1.337,0,-2.483,-d*.019,()=>shelves(m));
    m.group(d*3.861,0,-1.189,-d*1.15,()=>shelves(m));
    lantern(m,d*1.981,1.844,-1.109,1.661);
    m.rod(d*1.981,2.063,-1.109,d*1.981,3.04,-1.109,.032,teak);
  }
  m.group(0,1.52,-2.595,0,()=>{
    m.ellipsoid(0,0,0,.936,1.411,.171,brass,18,11);
    m.ellipsoid(0,0,.077,.753,1.26,.16,rain?glass:0xffcf73,18,11);
    for(let i=-2;i<=2;i++){
      m.box(i*.295,0,.218,.037,i%2?2.315:2.15,.054,wood);
      m.box(0,i*.423,.223,1.432,.046,.058,wood);
    }
  });
  m.ellipsoid(-.784,.026,.448,1.653,.019,.938,red,24,4);
  m.ellipsoid(-.784,.036,.448,1.413,.022,.801,gold,24,4);
  m.ellipsoid(-.784,.048,.448,1.361,.028,.749,0x9a3245,24,4);
  m.group(-1.497,0,.369,.126,()=>{
    sidesOf((a,b)=>m.frustum(a*.54,.414,b*.307,.048,.074,.806,teak));
    m.block(0,.791,0,1.557,.136,.947,cedar);
    for(const d of sides)m.group(.205*d,.903,.03,0,()=>{
      m.block(0,0,0,.419,.101,.581,teak);
      m.block(0,.036,0,.401,.095,.559,pearl);
      for(let i=0;i<4;i++)m.box(0,.087,-.154+i*.071,.258,.009,.016,brass);
    },1,0,-d*.137);
    loop(m,-.183,1.051,.138,.104,.102,.032,gold);
    m.rod(-.089,1.051,.17,.374,1.031,.182,.032,gold);
    for(const x of [.253,.355])m.box(x,1.081,.177,.046,.103,.053,gold);
    m.frustum(-.567,1.007,-.207,.071,.069,.357,pearl,12);
    m.frustum(-.567,.899,-.207,.134,.081,.097,gold,12);
    m.ellipsoid(-.567,1.242,-.207,.038,.103,.038,gold);
  });
  for(let i=0;i<10;i++){
    const x=.328+i*.209,h=.132+i*.158,z=1.143-i*.246;
    m.box(x,h,z,1.215,.172,.346,i%2?wood:0x985536);
    m.box(x,h+.082,z+.156,1.222,.03,.071,cedar);
    m.ellipsoid(x+.164*Math.sin(i*1.75),h+.093,z,.071,.016,.103,ink,8,4);
    m.rod(x+.516,h,z,x+.516,h+.476,z,.023,brass);
  }
  m.rod(.844,.608,1.143,2.732,2.024,-1.076,.056,gold);
  m.frustum(2.276,1.761,-1.114,.112,.07,.287,ink);
  m.rod(2.265,1.781,-1.119,2.504,2.212,-1.163,.031,pearl);
}
export function mangrove(m,low){
  for(const d of sides) {
    trunk(m,d*3.184,-.405,1.181,true,true);
    trunk(m,d*2.321,-2.582,.971,true,true);
    trunk(m,d*4.099,1.889,1.196,true,true);
  }
  pavilion(m,1.414,-.992,1.036,true);
  for(let i=0;i<13;i++){
    const x=-.613+.596*Math.sin(i*.411+2.107),z=2.386-i*.293;
    m.box(x,.133,z,1.165,.112,.276,i%2?wood:teak);
    if(i%4===0)for(const d of sides) {
      m.frustum(x+d*.564,.233,z,.074,.093,.843,brass);
      if(i!==4)lantern(m,x+d*.564,.751,z,.882);
    }
    if(i%3===1) {
      for(let k=-1;k<2;k++)bead(m,x+.052*k,.208,z-.087+.016*Math.abs(k),.022,glass);
      m.ellipsoid(x,.208,z,.066,.014,.053,glass,9,4);
    }
  }
  stroke(m,[[-1.55,.633,1.216],[-1.972,.705,1.271],[-1.96,.5,1.276]],.018,0xf4bb73);
  lantern(m,-1.96,.331,1.276,.998,false);
  for(let i=0;i<9;i++) {
    const x=1.508+Math.sin(i*3.7)*.962,z=.757+Math.cos(i*4.5)*.665;
    m.ellipsoid(x,low?-.081:.028,z,.286,.034,.236,jade,8,4);
    m.rod(x,-.107,z,x,.221,z,.023,jade);
    for(let j=0;j<6;j++)leaf(m,x,.184,z,j*tau/6,.232,j%2?0xff97ca:pearl,.986,.337);
    bead(m,x,.3,z,.047,gold);
  }
  crown(m,1.532,.352,.781,1.19);
}
