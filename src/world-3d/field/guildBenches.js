import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {mix} from '../../preview-3d/carpentry.js';
import {flask} from './studio.js';
import {teak,wood,cedar,brass,terracotta,jute,silver,gold,red,jade,slate,pearl,glass,grape,sides,bead,leaf} from './details.js';

function rack(m,h,lod,c) {
  surface(m,F.timber,()=>{
    for(const d of sides){
      m.box(.517*d,h*.5+.296,-.312,.074,h-.531,.071,teak);
      m.box(.517*d,h-.084,-.312,.086,.046,.083,brass);
      if(!lod){
        m.box(.524*d,.65,-.317,.087,.072,.089,cedar);
        m.rod(.525*d,.649,-.263,.525*d,.813,-.34,.019,wood,5);
        m.frustum(.517*d,h+.037,-.312,.054,.021,.078,jute,6);
      }
    }
    m.box(0,h,-.308,1.193,.059,.122,c);
    m.box(0,h-.045,-.301,1.106,.033,.096,teak);
    if(!lod)m.box(0,h+.023,-.308,1.196,.017,.129,jute);
  });
}

function hooked(m,x,c,j,lod){
  // Each tool hangs on the front of the rail on its own hook.
  const h=1.043;
  m.group(x,h,-.225,0,()=>{
    m.rod(0,.02,-.088,0,.02,.031,.011,brass,6);
    m.rod(0,0,0,0,-.336,0,.021,c,6);
    if(!lod)m.frustum(0,-.287,0,.031,.028,.091,c,8);
    surface(m,F.zinc,()=>{
      if(j===0){
        m.rod(-.154,-.052,0,.076,-.052,0,.047,slate,7);
        m.rod(.065,-.052,0,.102,-.052,0,.055,silver,7);
        m.tri([-.12,-.066,.021],[-.101,-.02,.021],[-.175,-.123,.018],silver);
      }else if(j===1){
        m.block(0,-.09,0,.064,.175,.043,steelBlue,.009);
        m.block(0,-.027,0,.071,.041,.046,silver,.006);
      }else if(j===2){
        m.frustum(0,-.061,0,.069,.021,.111,slate,8);
        m.rod(-.104,-.06,0,.106,-.06,0,.022,silver,7);
      }else{
        m.frustum(0,-.141,0,.039,.042,.138,silver,7);
        for(const d of sides)m.rod(.026*d,-.09,0,.053*d,.007,0,.018,steelBlue,6);
      }
      if(!lod)bead(m,0,.019,.028,.016,gold);
    });
  },1,0,j*.072-.086);
}
const steelBlue=0x42587d;

function drawers(m,c,lod){
  for(let j=-1;j<=1;j++){
    const x=j*.264;
    m.box(x,.305,.316,.246,.177,.051,teak);
    m.box(x,.305,.348,.226,.141,.029,j%2?c:mix(c,cedar,.396));
    m.box(x,.319,.367,.12,.065,.011,brass);
    m.box(x,.328,.376,.094,.028,.011,pearl);
    if(!lod){
      m.rod(x-.05,.284,.387,x+.05,.284,.387,.016,gold,6);
      for(const d of sides)m.rod(x+.043*d,.284,.351,x+.043*d,.284,.382,.01,brass,5);
    }
  }
}

function carpenter(m,build,lod){
  rack(m,1.103,lod,build?wood:jade);
  surface(m,F.timber,()=>{
    for(let j=-2;j<=2;j++)m.box(.191*j,.813,-.324,.182,.446,.036,
      build?j%2?0x985329:0xaf632d:j%2?0x146155:0x195549);
    m.box(0,.678,-.292,.972,.041,.083,teak);
  });
  for(let i=0;i<4;i++)hooked(m,-.33+i*.219,[wood,red,cedar,jute][i],i,lod);
  drawers(m,build?wood:jade,lod);
  if(lod)return;
  if(build){
    m.frustum(-.347,.873,-.078,.166,.166,.016,jute,14);
    m.frustum(-.347,.88,-.078,.103,.104,.015,wood,14);
    for(let j=0;j<3;j++){
      const a=j*2.094;
      m.frustum(-.347+.111*Math.sin(a),.891,-.078+.119*Math.cos(a),.018,.017,.014,brass,7);
    }
  }else{
    m.group(-.031,.611,.156,0,()=>{
      for(let i=0;i<4;i++)m.box(.074,.001,i*.027-.045,.125+.057*(i%2),.006,.008,steelBlue);
      m.rod(-.135,.006,-.021,-.073,.005,.036,.009,red,5);
      m.rod(-.08,.005,-.037,-.161,.005,.036,.009,red,5);
    },1,0,.002);
  }
}

function fletcher(m,lod){
  // A laminated recurve seen edge-on over a target. Show the limb tips
  // turning away from the grip, each anchored by a loop in the string.
  for(const d of sides){
    const post=.139+d*.36;
    m.rod(post,.575,-.287,post,1.052,-.287,.026,teak,7);
    m.frustum(post,1.044,-.287,.038,.039,.057,brass,6);
    m.rod(post,.966,-.317,post,.966,-.157,.019,gold,6);
    const limb=(v,u,h=0)=>{
      const f=Math.sin(3.1416*u),k=2*v-1;
      return [.139+d*(.401*u+.026*f),.749+.261*(u*u*(3-2*u))-.055*u**7+.03*k*(1-.631*u),
        -.202+.028*f+.01*(1-k*k)+h];
    };
    const n=lod?7:12;
    sheet(m,limb,4,n,(v,t)=>v===.5?tint(cedar,1.29):v===1?gold:wood,d<0);
    piping(m,t=>limb(0,t),n,t=>.016-.009*t,teak,5);
    piping(m,t=>limb(1,t),n,t=>.009-.005*t,jute,4);
    m.rod(...limb(.5,1),.139,.963,-.161,.005,pearl,4);
    if(!lod)bead(m,...limb(.5,.958),.021,gold);
  }
  m.rod(.062,.757,-.201,.21,.757,-.201,.037,teak,8);
  for(let i=0;i<5&&!lod;i++)m.rod(.082+.027*i,.767,-.201,.086+.027*i,.768,-.201,.042,brass,8);
  m.box(0,.295,.174,.718,.178,.198,teak);
  m.box(0,.298,.285,.693,.143,.043,jade);
  for(let i=0;i<6;i++)m.rod(0,.316,.313+.009*i,0,.316,.322+.009*i,.176-.029*i,
    [teak,pearl,red,pearl,red,gold][i],lod?8:16);
  for(const d of sides){
    m.rod(.19*d,.308,.318,.304*d,.308,.318,.009,jute,5);
    m.tri([.314*d,.288,.32],[.314*d,.328,.32],[.19*d,.308,.32],gold);
  }
}

export function arrow(m,x,y,z,c,lod) {
  surface(m,F.timber,()=>m.rod(x-.268,y,z,x+.244,y,z,.012,jute,6));
  surface(m,F.metal,()=>{
    for(const d of sides){
      m.tri([x-.329,y,z],[x-.23,y+.042*d,z],[x-.251,y,z+.015],d<0?slate:silver);
      m.tri([x-.329,y,z],[x-.251,y,z-.015],[x-.23,y+.042*d,z],steelBlue);
    }
    m.rod(x-.263,y,z,x-.213,y,z,.017,slate,6);
    m.rod(x+.184,y,z,x+.212,y,z,.017,gold,6);
  });
  surface(m,F.feather,()=>{
    for(let i=0;i<3;i++)m.group(x+.056,y,z,0,()=>{
      const plume=(t,v)=>[t*.138+.034*v,.054*Math.sin(t*2.037)*v,
        .014*v*Math.sin(t*4.43)];
      sheet(m,plume,lod?3:7,2,(t,v)=>t<.27||t>.971?pearl:v===0?teak:c);
      if(!lod)for(const u of [.419,.713])m.tri(plume(u,0),plume(u+.07,0),plume(u+.161,.939),gold);
    },1,2.094395*i,0);
  });
}

function apothecary(m,lod){
  rack(m,1.127,lod,0x315962);
  m.box(0,.806,-.314,1.012,.472,.058,0x27424d);
  m.box(0,.827,-.266,1.037,.061,.188,wood);
  for(let j=-2;j<=2;j++){
    const x=.185*j,c=[glass,grape,jade,red,0xe9c026][j+2];
    if(lod){
      m.frustum(x,.932,-.214,.064,.057,.168,c,6);
      m.frustum(x,1.026,-.214,.032,.031,.035,jute,6);
    }else m.group(x,.858,-.218,0,()=>flask(m,0,0,0,c),.719);
  }
  for(const d of sides)m.box(.394*d,.305,.041,.109,.233,.393,0x284658);
  for(let i=0;i<5;i++)leaf(m,.388,.742,.156,i*1.256,.26,i%2?jade:0x84a721,.86,.217);
}
function conservator(m,lod){
  m.box(0,.304,.045,.8,.196,.497,wood);
  drawers(m,0x794335,lod);
  m.box(.304,.601,.049,.412,.031,.539,0x19324a);
  m.box(.314,.618,.041,.382,.009,.512,0x27786d);
  for(let i=-1;i<=1;i++){
    const x=.286+.126*i;
    m.frustum(x,.697,-.218,.051,.061,.172,[jade,teak,terracotta][i+1],8);
    if(!lod)m.frustum(x,.758,-.218,.063,.064,.019,jute,9);
  }
  // Anglepoise magnifier. The rim is hollow, showing the pot beneath.
  m.frustum(.076,.617,-.263,.082,.074,.053,slate,8);
  m.rod(.076,.614,-.262,.115,1.036,-.243,.021,brass,8);
  m.rod(.115,1.036,-.243,.116,1.096,.173,.018,brass,7);
  bead(m,.116,1.096,.173,.029,slate);
  bead(m,.114,1.032,-.242,.04,slate);
  m.group(-.09,1.096,.069,-.466,()=>{
    const lens=t=>[.152*Math.sin(t*6.283),.152*Math.cos(t*6.283),0];
    piping(m,lens,18,.016,brass);
    if(!lod)piping(m,t=>lens(.244+t*.328),7,.017,glass);
    m.rod(.143,0,0,.273,0,0,.018,brass,7);
  },1,-.781);
}

export function equipBench(m,type,lod){
  switch(type){
    case 'craft':case 'build':return carpenter(m,type==='build',lod);
    case 'fletch':return fletcher(m,lod);
    case 'restore':return conservator(m,lod);
    case 'herblore':return apothecary(m,lod);
  }
}
