import { eye, cheek, pearl, dark, gold, sides, shade } from './shapes.js';
import { bead, badge, gleam } from '../../preview-3d/models/figure.js';

// Curved finger bones carry the whole wing membrane through the fold.
// The leading edge drives each stroke, with a slight lag at the tips.
export function sails(m,p,r,c,k,feathers=false) {
  const {hit,t}=p;
  const lift=Math.sin(t*6.2);
  for (const d of sides) m.group(d*.167,.502,-.026,.432*d,()=>{
    const start=[0,0,0],joint=[r*.47*d,.29*r,.012],tip=[r*d,.248*r,-.128];
    const ribs=[[-.032*d,-.051,-.324],[.29*r*d,-r*.101,-.433],[.639*r*d,r*.052,-.341],tip];
    for(let i=0;i<3;i++){
      const a=ribs[i],b=ribs[i+1];
      const edge=[(a[0]+b[0])*.5,(a[1]+b[1])*.5+.042,(a[2]+b[2])*.5+.034];
      m.tri(joint,a,edge,i%2?c:shade(c,1.193));
      m.tri(joint,b,edge,c);
      m.rod(...joint,...a,.016,k,5);
      if (feathers) m.group(...a,0,()=>m.ellipsoid(0,0,0,.064,.037,.193,k,7,4),1,-.33);
    }
    m.tri(start,joint,ribs[0],shade(c,.829));
    m.sweep([[...start,.038,k],[...joint,.044,k],[...tip,.005,k]],7);
    m.frustum(...joint,.036,.006,.105,pearl,5);
  },1,.059*lift,.471*d+d*(.621*lift+.39*hit));
}
function muzzle(m,p,c,k,mer) {
  const {hit,t}=p;
  const beard=p.key==='chimney_wyrm',comet=p.key==='comet_mane_drake';
  if (mer||comet||beard) for (let j=0;j<10;j++) {
    const a=j*.628;
    m.group(.221*Math.sin(a),.221*Math.cos(a),-.009,0,()=>{
      m.ellipsoid(0,0,0,.113,.159,.117,mer?j%2?0xf6992b:0xffbd52:comet?0xd63d73:0x472832,8,5);
    },1,-.671,-a);
  }
  m.ellipsoid(0,0,.054,.264,.224,.244,c,10,7);
  const nose=mer?.224:.26;
  m.ellipsoid(0,-.079,nose,.184,.127,.155,k,9,5);
  if(!mer)m.ellipsoid(0,-.156-.074*hit,.256,.151,.053,.138,pearl,8,5);
  if(mer)bead(m,0,-.022,.371,.047,0x8c462c);
  for (const d of sides) {
    if(!mer) {
      m.sweep([[.143*d,.121,0,.068,k],[.191*d,.259,-.08,.049,0xffd684],[.211*d,.296,-.229,.005,gold]],7);
      m.frustum(.092*d,-.164,.343,0,.028,.112,pearl,5);
      eye(m,.14*d,.044,.244,.053,!comet);
      bead(m,.081*d,-.038,.389,.014,dark);
      m.ellipsoid(.229*d,.031,-.037,.092,.087,.149,k,8,5);
    } else {
      m.rod(.089*d,.047,.282,.152*d,.081,.249,.015,dark,5);
      m.rod(.152*d,.081,.249,.197*d,.037,.208,.015,dark,5);
      cheek(m,.19*d,-.031,.237,.05);
      m.ellipsoid(.188*d,.163,-.041,.097,.091,.059,c,8,5);
    }
    if(beard||p.key==='inkpool_dragon') {
      m.sweep([[d*.103,-.102,.353,.017,pearl],[d*.198,-.142,.403,.015,pearl],[d*.294,-.057+.051*Math.sin(t*5),.32,.005,pearl]],5);
    }
  }
  if(mer) {
    const r=.047+.011*Math.sin(t*7);
    m.sweep([[0,-.098,.329,.037,0x4faad8],[0,.006,.511,r,0x85ecff],[0,-.073,.641+.283*hit,.019,0x49b7e3]],6);
    bead(m,0,-.102,.671+.284*hit,.037,0x4bbcda);
  }
}
export function drake(m,p) {
  const {key,hit,t,step}=p,mer=key==='merlion_whelp',ash=key==='chimney_wyrm';
  const cloud=key==='squall_drake',ink=key==='inkpool_dragon',kiln=key==='kiln_dragonet';
  const comet=key==='comet_mane_drake', airborne=cloud||comet||ink||key==='moonwake_drake';
  const c=mer?0xffc56b:ash?0x924026:kiln?0xd24a28:ink?0x433977:cloud?0x2474a2:comet?0xeb4c79:p.c;
  const k=mer?0xffe6a8:ash?0xe4af6e:kiln?0xffc352:airborne?0xffe9b0:shade(c,1.49);
  const lift=Math.sin(t*6.2),swish=Math.sin(t*3);
  const y=airborne?.203-.069*lift:.024*Math.abs(step);
  m.group(0,y,hit*.169,0,()=>{
    const tx=-.301+swish*.137,tail=mer?0x28afa5:c;
    m.sweep([[0,.301,-.086,.204,tail],[.047,.254,-.316,.172,tail],[.017,.213,-.545,.129,tail],
      [-.189,.246,-.613,.089,tail],[tx,.361,-.581,.061,tail],[tx-.103,.456+swish*.082,-.458,.029,k]],9);
    if(mer||comet) for(const d of sides) {
      m.group(tx-.091,.456+swish*.082,-.464,.631*d,()=>{
        m.ellipsoid(0,.087,0,.071,.159,.073,mer?0x55d8c7:k,7,5);
      },1,-.264,-.677*d);
    }
    if (!mer&&!kiln&&!ash) sails(m,p,airborne?.65:.604,shade(c,1.232),comet?gleam:shade(c,.683),comet);
    m.ellipsoid(0,.351,-.031,.286,.29,.383,c,11,6);
    m.ellipsoid(0,.273,.164,.216,.222,.22,k,9,6);
    for(const d of sides) for(const v of sides) {
      if(mer&&v<0) continue;
      const q=d*v*step,x=.175*d,z=.189*v+q*.094,y=.081+.093*Math.max(0,q)+(airborne?.094*v:0);
      m.rod(x,.276,z,x*1.32,y,z+.03,.093,c,7);
      m.ellipsoid(x*1.32,y,z+.074,.112,.081,.158,c,8,5);
      for(let j=-1;j<=1;j++) bead(m,x*1.32+j*.051,y-.029,z+.191-j*j*.017,.032,k);
    }
    if(kiln||ash) for(let i=0;i<6;i++) {
      const r=i*.117;
      m.frustum(0,.633-r*.454,.016-r,.114,.015,.223,ash?0x342538:i%2?0x893133:gold,6);
    }
    if(ink) m.sweep([[0,.391,.113,.155,c],[.104,.607,.17,.147,c],[.097,.762,.131,.121,k],[0,.857,.157,.118,c]],8);
    m.group(0,(ink?.883:.641)+.029*swish-hit*.152,.27+.166*hit,swish*.127,()=>muzzle(m,p,c,k,mer),1,hit*.171);
    if(key==='moonwake_drake') badge(m,0,.529,.521,.092,0x69fff5,5);
  });
}
