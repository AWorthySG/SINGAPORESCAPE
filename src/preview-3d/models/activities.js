import { kite } from './kite.js';
import { badge, bead, gold, brass, pearl, steel, silver, leather, sides, loop, stroke } from './figure.js';
import { arm } from './joints.js';

const tau=Math.PI*2, jade=0x3c9d72, rose=0xf576a2, blue=0x60cad9;

export function obstaclePose(id,t,calm=false) {
  const pulse=Math.sin(t*Math.PI),pump=Math.sin(t*tau),stride=Math.sin(t*tau*2);
  const gentle=calm?.19:1;
  let pitch=0,roll=0,z=0,h=0,step=0,foot=0;
  switch (id) {
    case 'climb':
      h=.473*pulse; z=.176*pulse; pitch=.121*pulse; foot=stride; step=.58*Math.cos(t*tau*2); break;
    case 'stairs':
      h=.226*pulse; pitch=.211*pulse; z=.28*pulse; step=stride; foot=Math.cos(t*tau*2); break;
    case 'hop':
      h=.371*Math.abs(pump); pitch=-.13*stride; z=.173*pulse; roll=.146*pump; step=pump; break;
    case 'balance':
      h=.188*pulse; roll=.187*pump; step=stride*.62; foot=.442*Math.cos(t*tau*2); break;
    case 'ledge':
      h=.129*pulse; roll=-.204*pulse; step=.442*stride; foot=Math.cos(t*tau*2); break;
    case 'rope':
      h=.185*pulse+.139*pump*pump; z=.168*pump; pitch=.431*pump; step=.52*pump; break;
    case 'zip':
      h=.471*pulse; pitch=-.368*pulse; z=.282*pulse; step=.568*pulse; break;
    case 'jump':
      h=.611*pulse; z=.271*pulse; pitch=.339*pump; foot=pulse; step=.963*pulse; break;
    case 'slide':
      z=.287*pulse; h=.087*pulse; pitch=-.821*pulse; step=.36*pulse; break;
    case 'portal':
      h=.41*pulse; z=.312*pulse; pitch=.798*pulse; roll=-.233*pulse; step=-.712*pulse; break;
  }
  return {pitch:pitch*gentle,roll:roll*gentle,z:z*gentle,h:h*gentle,step:step*gentle,foot:foot*gentle};
}
export function obstacleHands(m,p) {
  const id=p.work.slice(8),t=p.phase;
  const pulse=Math.sin(t*Math.PI),pump=Math.sin(t*tau),climb=Math.sin(t*tau*2);
  let left,right;
  for (const d of sides) {
    let pt;
    switch (id) {
      case 'climb': pt=[.283*d,1.009+d*.297*climb,.442]; break;
      case 'stairs': pt=[.479*d,.553+.134*d*climb,.229+climb*.241*d]; break;
      case 'balance': pt=[.797*d,.712-.249*d*pump,.136+.156*climb*d]; break;
      case 'ledge': pt=[.413*d,.785+d*.155*climb,.458]; break;
      case 'rope': pt=[.346,.962+(d+1)*.092,.423]; break;
      case 'zip': pt=[.319*d,1.202,.453]; break;
      case 'jump': pt=[.492*d,.577+.281*pulse,.172+.316*pump]; break;
      case 'hop': pt=[.502*d,.587+.284*d*pump,.212-.174*d*climb]; break;
      case 'slide': pt=[.47*d,.462-.14*pulse,.261-.277*pulse]; break;
      default: pt=[.359*d,.684+.273*pulse,.366+.263*pulse];
    }
    arm(m,d,pt,p.trim);
    if (d<0) left=pt; else right=pt;
  }
  if (id==='zip') {
    m.rod(-.384,1.205,.452,.384,1.205,.452,.038,steel);
    m.rod(0,1.205,.452,0,1.764,.452,.024,leather);
    m.rod(-.054,1.752,.452,.054,1.752,.452,.073,gold);
    m.rod(0,1.87,-.294,0,1.791,.896,.018,steel);
  } else if (id==='rope') {
    m.rod(.354,.453,.423,.354,1.827,.423,.036,brass);
    m.rod(...left,...right,.046,leather);
    bead(m,.354,.437,.418,.072,gold);
  }
}

export function tradeHands(m,p) {
  const {work:id,t,release:q,ready:a,time,trim}=p;
  const grip=(d,x,y,z)=>{arm(m,d,[x,y,z],trim);return [x,y,z];};
  if (id.startsWith('wau_')) {
    const pt=grip(1,.242,.603+.261*a,.508);
    grip(-1,-.204,.611+.261*a,.515);
    m.rod(-.212,pt[1],.503,.251,pt[1],.503,.038,leather);
    m.rod(-.137,pt[1],.503,.164,pt[1],.503,.086,gold,9);
    if (id==='wau_frame') {
      m.group(0,.639,.61,0,()=>kite(m,p.kite,0),.878,-.676);
    } else {
      const launch=id==='wau_launch'?Math.min(1,p.phase*1.32):1;
      const pull=id==='wau_tug'?q:.19*Math.sin(time*4);
      const end=[.33+.493*Math.sin(time*1.922)*launch,.711+launch*(1.566+.108*Math.sin(time*2)-.29*pull),
        .802+launch*(1.539-.361*pull)];
      m.group(...end,0,()=>kite(m,p.kite,.338*Math.sin(time*3),time,p.wind),1.36,-.287);
      stroke(m,[[0,pt[1],.569],[end[0]*.5,(end[1]+pt[1])*.448,end[2]*.67],end],.009,pearl,4);
    }
  } else if (id==='throw_pot') {
    const r=.151+.071*a,high=.208+q*.131;
    for (const d of sides) grip(d,(r+.058)*d,.534+q*.117,.579);
    m.group(0,.409,.571,time*4,()=>{
      m.frustum(0,0,0,.271,.284,.041,steel,12);
      m.frustum(0,high*.5,0,.126,r,high,0xbb5529,11);
      m.frustum(0,high+.029,0,r,r*.61,.077,0xde7743,11);
      m.frustum(0,high+.083,0,r*.674,r*.621,.044,brass,10);
      m.frustum(0,high+.107,0,r*.491,r*.491,.009,leather,10);
    });
  } else if (id==='blend_tea'||id==='hive_smoke') {
    const tea=id==='blend_tea';
    const up=grip(-1,-.298,.783+.199*q,.491);
    m.group(...up,0,()=>{
      m.frustum(0,0,0,.099,.137,.204,tea?gold:steel,10);
      m.frustum(0,.112,0,.143,.052,.059,steel,9);
      m.rod(.093,.045,0,.214,.148,0,.037,brass);
      if (q>.3) m.rod(.213,.146,0,.129+.312*q,.007-.071*q,0,.015,tea?brass:pearl);
    },1,0,-.85*q);
    const cup=grip(1,.128,.513,.527);
    m.frustum(...cup,.081,.136,.157,pearl,10);
    m.frustum(.128,.598,.527,.111,.12,.014,tea?jade:gold,10);
  } else if (id==='press_paper'||id==='hive_stock'||id==='fletch_bind') {
    const y=.607+.136*a-.114*q;
    for (const d of sides) grip(d,.259*d,y,.518);
    if (id==='fletch_bind') {
      for (const j of sides) m.rod(-.368,y,.502+j*.031,.361,y,.502+j*.031,.027,brass);
      m.rod(.334,y,.494,.429,y,.494,.055,steel,5);
    } else {
      m.group(0,y,.536,0,()=>{
        m.box(0,0,0,.509,.033,.316,id==='hive_stock'?gold:pearl);
        for (const d of sides) {
          m.box(.23*d,0,0,.042,.057,.327,brass);
          m.box(0,0,d*.147,.514,.057,.047,leather);
        }
      },1,id==='hive_stock'?-.838:.046);
    }
  } else if (id==='tune_gear'||id==='weave_glyph') {
    const tune=id==='tune_gear';
    const pt=grip(-1,-.251+.073*q,.846+.068*a,.542);
    grip(1,.184,.513,.541);
    if (tune) {
      m.rod(...pt,.021,.639,.656,.026,steel);
      m.rod(...pt,-.32,.945,.502,.051,brass);
      m.group(.074,.587,.648,0,()=>{
        loop(m,0,0,0,.106,.106,.039,gold,9);
        for (let i=0;i<7;i++) m.group(0,0,0,0,()=>m.box(0,.128,0,.043,.083,.041,brass),1,0,q+i*tau/7);
      });
    } else {
      m.block(.091,.551,.543,.26,.063,.241,0x865ccd);
      m.rod(...pt,.032,.587,.573,.019,gold);
      badge(m,.057,.72+.169*q,.626,.143,blue,6);
    }
  } else if (id.startsWith('orchid_')) {
    grip(1,.216,.497,.508);
    m.frustum(.114,.49,.542,.107,.136,.167,brass,9);
    m.rod(.109,.54,.539,.068,.731,.506,.014,jade);
    if (id!=='orchid_pot') for (let i=0;i<5;i++) bead(m,.084+.058*Math.sin(i*1.257),.753+.05*Math.cos(i*1.257),.524,.048,rose);
    const pt=grip(-1,-.32+.129*q,.756+.17*a,.469);
    for (const d of sides) m.rod(...pt,.06,.743+d*.091*(1-q),.517,.017,id==='orchid_cut'?silver:jade);
  } else if (id.startsWith('bird_')) {
    grip(-1,-.421,.979,.169);
    const pt=grip(1,.175,.836+.079*q,.478);
    if (id==='bird_whistle') m.rod(...pt,.01,.873,.435,.03,gold);
    if (q>.26) {
      bead(m,.527,1.117+.119*q,.17,.047,gold);
      m.rod(.566,1.117+.119*q,.17,.567,1.283+.119*q,.17,.014,gold);
    }
  } else if (id==='hunt') {
    const pt=grip(-1,-.341+.179*q,.417,.566);
    grip(1,.35,.472+.087*q,.464);
    m.group(...pt,0,()=>loop(m,0,.127,0,.16,.186,.024,brass,9),1,-1.19+.978*a);
    m.rod(.321,.206,.411,.331,.704,.509,.026,leather);
  } else if (id==='serve') {
    for (const d of sides) grip(d,d*.296,.599+.029*q,.514+.235*q);
    m.group(0,.6+.028*q,.529+.234*q,0,()=>{
      m.box(0,0,0,.663,.048,.415,redTray);
      if(p.serve){m.group(0,.025,0,0,()=>p.serve(m,p.prop),.322);return;}
      m.frustum(0,.076,0,.154,.214,.121,pearl,11);
      m.ellipsoid(0,.144,0,.178,.077,.143,gold,8,4);
      bead(m,.082,.193,0,.043,jade);
    });
  } else if (id==='pickpocket'||id==='stall') {
    const pt=grip(-1,-.381+.236*q,.473+.137*a,.314+.391*q);
    grip(1,.289,.49,.209);
    if (t>.453) {
      m.ellipsoid(pt[0],pt[1]-.093,pt[2],.088,.117,.079,leather,9,5);
      m.frustum(pt[0],pt[1]-.034,pt[2],.056,.034,.061,gold,8);
    }
  } else return false;
  return true;
}
const redTray=0xad3b34;
