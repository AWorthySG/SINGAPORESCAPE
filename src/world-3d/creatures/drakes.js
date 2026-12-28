import { eye, cheek, pearl, dark, gold, sides, shade } from './shapes.js';
import { bead, badge, gleam } from '../../preview-3d/models/figure.js';
import {scales,web} from './hide.js';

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
      if(!m.coarse)web(m,d,joint,a,b,c,k,lift);
      else {
        m.tri(joint,a,edge,i%2?c:shade(c,1.193));
        m.tri(joint,b,edge,c);
        m.rod(...joint,...a,.016,k,5);
      }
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
  if(!mer&&!comet&&!beard)m.group(0,0,.054,0,()=>scales(m,.264,.224,.244,c,5));
  const nose=mer?.224:.26;
  m.ellipsoid(0,-.079,nose,.184,.127,.155,k,9,5);
  if(!mer)m.ellipsoid(0,-.156-.074*hit,.256,.151,.053,.138,pearl,8,5);
  if(mer)bead(m,0,-.022,.371,.047,0x8c462c);
  for (const d of sides) {
    if(!mer) {
      m.sweep([[.143*d,.121,0,.068,k],[.191*d,.259,-.08,.049,0xffd684],[.211*d,.296,-.229,.005,gold]],7);
      m.frustum(.092*d,-.164,.343,0,.028,.112,pearl,5);
      eye(m,.14*d,.044,.244,.053,!comet,comet?0x613962:0xb3782a);
      bead(m,.081*d,-.038,.389,.014,dark);
      m.ellipsoid(.229*d,.031,-.037,.092,.087,.149,k,8,5);
    } else {
      m.rod(.089*d,.047,.282,.152*d,.081,.249,.015,dark,5);
      m.rod(.152*d,.081,.249,.197*d,.037,.208,.015,dark,5);
      cheek(m,.19*d,-.031,.237,.05);
      m.ellipsoid(.188*d,.163,-.041,.097,.091,.059,c,8,5);
    }
    if(beard||p.key==='inkpool_dragon'||mer||comet) {
      const pale=beard||mer?0xffddb2:pearl;
      for(let i=0;i<4;i++){
        m.curve([[d*.065,-.076,.171,.069,pale],[d*(.089+.039*i),-.192+.033*i,.194,.062],
          [d*(.126+.06*i),-.289+.041*i,.183,.032],
          [d*(.104+.063*i),-.364+.077*i,.217,.003]],8);
      }
    }
    if(beard) m.curve([[d*.121,.141,-.067,.066,0x674032],[d*.289,.212,-.139,.056,dark],
      [d*.318,.31,-.173,.041],[d*.217,.343,-.237,.003]],8);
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
function inkDragon(m,p,c) {
  const {t,hit}=p,x=.061*Math.sin(t*3),z=.238+.26*hit;
  const path=[[-.19,.249,.081,.004,c],[-.338,.303,.174,.044],[-.422,.172,.048,.072],
    [-.326,.118,-.213,.093],[-.127,.284,-.319,.126],[.142,.343,-.231,.157],
    [.237,.571,-.133,.129],[.131,.678,-.087,.141],[-.109,.731,-.014,.113],
    [-.116,.882-.154*hit,z*.591,.148],[x,.919-.167*hit,z,.133]];
  m.curve(path,11);
  m.curve(path.slice(2).map(([x,y,z,r],i)=>[x,y-.022,z+r*.753,r*.371,i%2?pearl:0xcab9fd]),8);
  for(let i=2;i<9;i++){
    const [a,b,f]=path[i];
    m.curve([[a,b,f-.073,.082,0x9889e5],[a-.1,b+.095,f-.114,.059],
      [a-.159,b+.108,f-.221,.002]],6);
  }
  m.group(x,.918-.167*hit,z,.144*Math.sin(t*2.81),()=>{
    for(const d of sides)for(let j=0;j<4;j++)m.curve([[d*.118,.151,-.053,.073,0x372671],
      [d*(.228+.011*j),.21-j*.074,-.253,.071,0x6352b6],
      [d*.354,.211-j*.087+x,-.303,.037],[d*.424,.259-j*.084,-.431,.002]],7);
    muzzle(m,p,c,0xdfceff,false);
  },1,.103*hit);
}
export function drake(m,p) {
  const {key,hit,t,step}=p,mer=key==='merlion_whelp',ash=key==='chimney_wyrm';
  const cloud=key==='squall_drake',ink=key==='inkpool_dragon',kiln=key==='kiln_dragonet';
  const comet=key==='comet_mane_drake', airborne=cloud||comet||ink||key==='moonwake_drake';
  const forest=key==='forest_drake',storm=key==='storm_drake',rift=key==='rift_wyvern';
  const c=forest?0x438d2d:storm?0x1f74cc:rift?0x914699:mer?0xffc56b:ash?0x924026:kiln?0xd24a28:ink?0x433977:cloud?0x2474a2:comet?0xeb4c79:p.c;
  const k=forest?0xb4d644:storm?0xc7eaff:rift?0xf79adc:mer?0xffe6a8:ash?0xe4af6e:kiln?0xffc352:airborne?0xffe9b0:shade(c,1.49);
  if(ink)return inkDragon(m,p,c);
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
    if (!mer&&!ash) sails(m,p,kiln?.418:airborne?.67:.649,comet?0xff9d9a:shade(c,1.237),comet?gleam:shade(c,.648),comet);
    if(mer||comet||cloud||storm)for(const d of sides)for(let i=0;i<3;i++) {
      const colour=mer?0x66e8c8:comet?i%2?0xffcf66:0xf25488:i%2?0xa5eeff:0x6b97de;
      m.curve([[tx,.361,-.581,.058,colour],[tx-.106,.45+swish*.082,-.458,.05],
        [tx-.185+d*.087,.563+i*.059,-.509,.033],[tx-.194+d*.201,.59+lift*.05,-.448,.001]],7);
    }
    m.ellipsoid(0,.351,-.031,.286,.29,.383,c,11,6);
    if(!mer)m.group(0,.351,-.031,0,()=>scales(m,.286,.29,.383,c));
    m.ellipsoid(0,.273,.164,.216,.222,.22,k,9,6);
    for(const d of sides) for(const v of sides) {
      if(mer&&v<0) continue;
      const q=d*v*step,x=.175*d,z=.189*v+q*.094,y=.081+.093*Math.max(0,q)+(airborne?.094*v:0);
      m.rod(x,.276,z,x*1.32,y,z+.03,.093,c,7);
      m.ellipsoid(x*1.32,y,z+.074,.112,.081,.158,c,8,5);
      for(let j=-1;j<=1;j++) bead(m,x*1.32+j*.051,y-.029,z+.191-j*j*.017,.032,k);
    }
    if(kiln||ash||storm||forest||rift) for(let i=0;i<6;i++) {
      const r=i*.117;
      const plate=ash?0x342538:kiln?i%2?0x893133:gold:k;
      const root=.592-r*.454;
      if(m.coarse)m.frustum(0,.633-r*.454,.016-r,.114,.015,.223,plate,6);
      else m.curve([[0,root-.061,.016-r,.091,shade(plate,.721)],[0,root+.037,-.001-r,.077,plate],
        [0,root+.118,-.069-r,.033,shade(plate,1.224)],[0,root+.166,-.131-r,.001,pearl]],9);
    }

    m.group(0,.641+.029*swish-hit*.152,.27+.166*hit,swish*.127,()=>muzzle(m,p,c,k,mer),1,hit*.171);
    if(key==='moonwake_drake') badge(m,0,.529,.521,.092,0x69fff5,5);
  });
}
