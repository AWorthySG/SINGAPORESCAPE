import { eye, shade, wing, dark, pearl, gold, sides } from './shapes.js';

export function ghost(m,p) {
  const {c,k,t,hit,key}=p;
  const up=.618+.089*Math.cos(t*4)-.216*hit;
  const wisp=key==='will_o_wisp';
  m.group(0,up,hit*.162,0,()=>{
    m.lathe([[-.38,0,0,c,-.381],[-.217,.235,.197,c,-.097],[.05,.315,.251,k],
      [.257,.221,.192,k],[.329,0,0]],10,true);
    if (wisp) {
      m.frustum(.046,.326,0,.176,.013,.355,k,8);
      m.frustum(-.067,.47,0,.078,.008,.25,pearl,7);
    }
    for (const d of sides) {
      eye(m,.134*d,.073,.208,.052,!wisp);
      m.ellipsoid(.313*d,.021*d,.051+.211*hit,.087,.106,.091,k,7,5);
    }
    m.ellipsoid(0,-.047,.237,.046,.073,.018,dark,7,4);
  });
}
export function brute(m,p) {
  const {key,c,k,step,hit}=p;
  const stone=key==='stone_golem',skeletal=key==='skeleton',imp=key==='imp';
  const face=stone?shade(c,.82):c,torso=stone?c:0x693f3b;
  for (const d of sides) {
    const foot=.068+Math.max(0,d*step*.092);
    m.rod(d*.107,.41,0,d*.146,foot,-d*step*.146,stone?.117:.061,c,6);
    m.ellipsoid(d*.152,foot,.049-d*step*.146,.116,.093,.151,torso,7,5);
    const a=[d*.339,.438+(d<0?.197*hit:0),d<0?.167+.336*hit:.13];
    m.rod(.207*d,.575,.017,...a,stone?.123:.067,face,7);
    if (stone) m.block(...a,.29,.271,.29,c,.055);
    else m.ellipsoid(...a,.102,.103,.094,face,8,5);
    if (!stone&&d<0&&!p.unarmed) m.group(...a,.157,()=>{
      m.frustum(0,.17,0,.041,.038,.564,0x75422b,7);
      m.frustum(0,.426,0,.077,.132,.361,skeletal?0x859da6:0x9a5435,7);
      m.frustum(0,.543,0,.139,.136,.048,gold,7);
    },1,.427+hit*1.256);
  }
  if (imp) wing(m,.196,.56,-.056,.311,.381,0x713753);
  if (stone) m.block(0,.469,0,.535,.544,.391,torso,.075);
  else m.ellipsoid(0,.446,0,.247,.259,.205,torso,9,6);
  m.frustum(0,.38,0,.251,.25,.081,dark,10);
  m.box(0,.38,.241,.126,.11,.031,gold);
  if (skeletal) for (let i=0;i<3;i++) m.box(0,.474+i*.067,.209,.304,.038,.038,pearl);
  m.group(0,.829-.094*hit,.059+.112*hit,0,()=>{
    if (stone) m.block(0,0,0,.582,.481,.489,face,.093);
    else m.ellipsoid(0,0,0,.318,.302,.27,face,10,7);
    for (const d of sides) {
      if (imp) m.frustum(.185*d,.254,0,.09,0,.288,pearl,6);
      if (key==='goblin'||key==='toyol') m.group(.324*d,.04,0,0,()=>{
        m.frustum(0,0,0,.099,0,.317,c,6);
      },1,0,-1.22*d);
      eye(m,.127*d,.038,.238,.059,true);
      if (!stone&&!skeletal) m.frustum(.073*d,-.096,.254,.035,0,.081,pearl,6);
      if (stone) m.box(.128*d,.055,.278,.054,.028,.019,0xffaa38);
    }
    m.box(0,-.128,.238,.142,.033,.03,dark);
    if (key==='outlaw'||key==='bandit') {
      m.frustum(0,.139,0,.311,.26,.131,0x923343,10);
      m.ellipsoid(0,.186,0,.259,.153,.233,0xc64a37,9,5);
    }
    if (key==='goblin') m.frustum(0,.237,0,.253,.054,.224,0x4b3241,8);
  });
}
export function pitcher(m,p) {
  const {t,c,k,hit}=p;
  const z=.056+.331*hit,y=.697+.05*Math.sin(t*4)-.216*hit;
  for (let i=0;i<6;i++) m.group(0,.133,0,i*1.047,()=>{
    m.ellipsoid(0,0,.246,.146,.108,.283,i%2?k:c,7,5);
  },1,-.2);
  m.rod(0,.06,0,0,y,z,.078,c,7);
  m.ellipsoid(0,y,z,.263,.218,.242,0xa23a47,9,6);
  for (const d of sides) {
    m.group(0,y,z,0,()=>{
      m.ellipsoid(0,d*.108,.116,.271,.125,.303,0xdf5543,9,6);
      for (let i=-1;i<=1;i++) m.frustum(i*.123,d*.04,.361-Math.abs(i)*.028,d>0?0:.045,d>0?.045:0,.123,pearl,5);
    },1,-d*(.294-.286*hit));
    eye(m,d*.15,y+.21,z+.211,.048,true);
  }
}
