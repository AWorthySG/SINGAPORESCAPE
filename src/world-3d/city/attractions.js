// Street vignettes from the original MRT paintings. Motion belongs to
// the cable cars, rain vortex and watercraft, separate from the cached sets.
import { base,cream,white,teak,wood,cedar,sand,gold,brass,steel,navy,jade,sea,brick,
  slate,glass,clay,plaster,stone,red,ink,sides,tau,archWindow,panes,roof,templeRoof,
  corners,pillar,lantern,dial,stairs,plank,blossom,rosette,bead,loop } from '../ports/masonry.js';
import { awning,basket,hull } from '../ports/trade.js';
import { crane,loading,ripple,container } from './shore.js';
import { bank } from './vistas.js';
import { letters } from './letters.js';
import { freightTruck,terrace } from './estates.js';
import { heritage } from './heritage.js';

const lime=0x7bac3f,teal=0x23716b,blue=0x2175a5,
  ruby=0xc6223c,pink=0xef4888,orange=0xfb7823,lagoon=0x40bbd9,foam=0xbcf5ea;

export function green(m,lod,w=1.676,d=1.031){
  m.ellipsoid(0,.049,0,w,.126,d,lime,12,4);
  for(const s of sides)bank(m,s*w*.737,-.121,w*.273,lod);
}

function birds(m,lod){
  green(m,lod);
  for(let a=-1;a<=1;a++){
    const x=a*.984,h=2.507-.361*Math.abs(a),z=.172-a*a*.244;
    m.rod(x-.267,.066,z-.117,x-.267,h-.247,z-.117,.052,brass,7);
    m.curve([[x-.267,h-.26,z-.117,.046,brass],[x-.233,h-.085,z-.066,.044],
      [x-.103,h,z,.042,gold],[x+.071,h-.116,z+.091,.042],[x+.076,h-.246,z+.091,.037]],7);
    m.group(x+.076,h-1.211,z+.091,0,()=>{
      m.frustum(0,.036,0,.348,.334,.095,cedar,11);
      m.frustum(0,.107,0,.35,.354,.054,gold,12);
      m.frustum(0,.779,0,.365,.163,.279,gold,12);
      bead(m,0,.931,0,.079,brick);
      m.rod(-.33,.279,0,.331,.279,0,.029,cedar,6);
      for(let j=0;j<(lod?6:11);j++)m.group(0,0,0,j*tau/(lod?6:11),()=>{
        m.rod(0,.103,.332,0,.716,.332,.013,brass,4);
      });
      m.ellipsoid(-.048,.378,0,.152,.136,.112,a?orange:navy,9,5);
      bead(m,.067,.514,.046,.112,a?teak:gold);
      m.rod(.143,.51,.077,.227,.473,.134,.034,orange,6);
      if(!lod){
        bead(m,.104,.551,.136,.026,ink);
        m.ellipsoid(-.089,.398,.085,.107,.103,.061,a?gold:glass,7,4);
        m.rod(-.124,.356,0,-.252,.253,.092,.041,teal,6);
      }
    });
  }
}

function tomatoes(m,lod) {
  green(m,lod);
  m.frustum(0,.282,0,1.253,1.312,.291,teak,16);
  m.frustum(0,.458,0,1.327,1.309,.081,gold,16);
  for(let j=-1;j<=1;j++){
    const a=Math.abs(j),x=.863*j,y=1.149-a*.279,z=.219*a-.176,r=.774-.313*a;
    m.ellipsoid(x,y,z,r,r*.929,r,j?ruby:red,13,7);
    rosette(m,x,y+.813*r,z,r*.714,jade,6,.196,.264);
    m.rod(x,y+.801*r,z,x+.109*r,y+1.247*r,z,r*.081,0x59912c,6);
    if(!lod)bead(m,x-.314*r,y+.591*r,z+.622*r,.089*r,0xffae60);
  }
  m.box(0,.331,1.273,.949,.396,.083,navy);
  letters(m,0,.332,1.324,.74,.248,'AMK',cream);
}

function slides(m,lod) {
  green(m,lod,1.737,1.177);
  m.group(0,1.433,-.225,0,()=>{
    const n=lod?10:18;
    for(let j=0;j<n;j++){
      const point=(i,r,z)=>[r*Math.cos(i*Math.PI/n),-r*.81*Math.sin(i*Math.PI/n),z];
      for(const [r,c,z] of [[1.442,jade,.244],[1.317,cream,.257],[1.24,red,.27]]) {
        for(const s of sides)m.tri([0,0,z*s],point(j,r,z*s),point(j+1,r,z*s),c);
      }
      m.quad(point(j,1.444,-.244),point(j,1.444,.244),point(j+1,1.444,.244),point(j+1,1.444,-.244),teal);
      if(!lod&&j%2===1){
        const [x,y,z]=point(j,.869,.288);
        m.ellipsoid(x,y,z,.053,.103,.035,teak,6,4);
      }
    }
    m.box(0,0,0,2.886,.033,.543,red);
    m.ellipsoid(0,-.428,.287,.36,.381,.071,navy,9,5);
    for(const s of sides) {
      m.box(s*1.133,-.823,-.12,.106,.976,.125,gold);
      m.curve([[s*.306,-.514,.272,.046,orange],[s*.308,-.749,.671,.062],[s*.303,-1.183,1.052,.063],[s*.297,-1.189,1.516,.059]],8);
    }
    const soles=[[.311,-.557],[.672,-.801],[1.068,-1.206],[1.528,-1.226]];
    for(let i=1;i<soles.length;i++)plank(m,0,soles[i-1][1],soles[i-1][0],0,soles[i][1],soles[i][0],.581,.086,lagoon);
  });
}

export function pagoda(m,lod,levels=6,wall=white,tile=clay) {
  m.frustum(0,.142,0,.918,.899,.212,stone,8);
  for(let j=0;j<levels;j++){
    const y=.205+.496*j,r=1-.071*j;
    m.box(0,y+.221,0,1.117*r,.427,1.103*r,wall);
    for(const s of sides) {
      m.box(0,y+.237,s*.557*r,.531*r,.348,.036,teak);
      if(!lod)m.box(s*.556*r,y+.257,0,.034,.284,.446*r,teak);
    }
    templeRoof(m,y+.438,r*1.92,r*1.86,.247,tile,gold,lod);
  }
  const top=levels*.496+.255;
  m.frustum(0,top+.291,0,.113,0,.556,brass,9);
  for(let k=0;k<3;k++)bead(m,0,top+.119+.118*k,0,.108-.018*k,gold);
  if(!lod)stairs(m,0,.594,.732,.264);
}

function cableway(m,lod) {
  ripple(m,0,0,1.956,.837,lod);
  for(const s of sides){
    bank(m,s*1.404,0,.587,lod);
    m.rod(1.607*s,.099,0,1.626*s,2.188+s*.195,0,.075,slate,6);
    m.rod(1.628*s,2.18+s*.193,-.457,s*1.628,2.18+s*.193,.457,.069,steel,7);
    m.rod(-1.75,1.967,.361*s,1.75,2.387,.361*s,.031,navy,6);
  }
  if(lod)cars(m,0);
}
function cars(m,t){
  for(const s of sides){
    const x=s*(.877+.442*Math.sin(t*.792));
    m.group(x,2.177+x*.12,s*.361,0,()=>{
      const body=s<0?ruby:jade;
      m.box(0,0,0,.389,.095,.078,navy);
      m.rod(0,-.033,0,0,-.38,0,.047,brass,7);
      m.block(0,-.754,0,1.118,.886,.811,body,.155);
      m.block(0,-.697,0,1.138,.501,.872,navy,.085);
      for(const d of sides)for(let j=-1;j<=1;j++)m.box(j*.305,-.689,d*.444,.273,.377,.031,glass);
      m.box(0,-.353,0,.986,.081,.776,gold);
    },1,.053*Math.sin(t+s));
  }
}

export function waterfall(m,lod){
  // A cutaway of the torus so the waterfall is visible through the
  // opening. Structure follows the same profile as the upper glass.
  ripple(m,0,0,1.677,1.345,lod);
  const n=lod?12:24;
  const profile=[[1.696,.167],[1.531,.988],[1.146,1.671],[.703,1.992],[.411,1.719],[.249,1.409]];
  const pt=(i,j)=>{
    const [r,y]=profile[j],a=i*tau/n;
    return [Math.sin(a)*r,y,Math.cos(a)*r*.846];
  };
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){
    const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
    if((a[2]+b[2])>profile[j][0]*.556&&j<3) {
      if(i%2===0) m.rod(...a,...d,.031,cream,5);
      continue;
    }
    m.quad(a,b,c,d,[teal,blue,glass,lagoon,foam][j]);
    m.rod(...a,...b,.027,cream,5);
    if(!lod||i%2===1)m.rod(...a,...d,.031,white,5);
    if(!lod)m.rod(...a,...c,.014,0x9cdada,5);
  }
  for(const s of sides)bank(m,1.234*s,.393,.557,lod);
  m.frustum(0,.827,0,.187,.296,1.571,lagoon,12);
  m.ellipsoid(0,.117,0,.613,.112,.581,foam,12,4);
}
export function spray(m,t){
  for(let j=0;j<11;j++){
    const v=(j*.716+t*1.28)%1,y=1.471-1.334*v*v,a=j*2.4;
    m.ellipsoid(Math.cos(a)*.255,y,Math.sin(a)*.254,.028,.116,.029,foam,5,3);
    m.ellipsoid(Math.sin(a)*.469,.161+.195*v,Math.cos(a)*.449,.071,.073,.069,white,6,4);
  }
}

export function stall(m,lod,kind='fruit') {
  base(m,3.069,1.826);
  m.box(0,.876,-.617,2.656,1.49,.224,wood);
  m.box(0,.838,-.462,2.392,1.223,.179,teak);
  const garlands=kind==='garlands',cloth=kind==='bazaar';
  for(const s of sides){
    m.box(1.214*s,.931,.327,.129,1.575,.139,cedar);
    if(!lod)bank(m,s*1.326,.639,.304,lod);
  }
  if(!garlands) {
    m.group(0,0,-.283,0,()=>roof(m,1.679,2.826,1.144,.493,clay,brick,.362,lod));
    awning(m,0,1.671,.257,2.814,.669,cloth?brick:orange,lod);
  }
  if(garlands) {
    m.box(0,1.781,-.032,2.901,.188,1.578,jade);
    for(let j=-4;j<=4;j++){
      m.ellipsoid(j*.311,1.942,.11,.221,.161,.565,lime,6,4);
      if(!lod)blossom(m,.301*j,2.044,.482,.157,j%2?pink:white);
    }
    for(let j=-1;j<=1;j++) {
      for(let k=0;k<=8;k++) {
        const x=j*.781-.378+.096*k,y=1.629-.579*Math.sin(k*Math.PI/8);
        bead(m,x,y,.529,.116,[red,gold,white,orange][k%4]);
      }
      m.frustum(j*.681,.422,.122,.239,.318,.536,cedar,9);
      rosette(m,j*.681,.661,.122,.362,jade,7,.715);
      if(!lod)blossom(m,.681*j,.774,.221,.177,pink);
    }
  }else if(cloth){
    const palette=[red,gold,lagoon,0x864cb4,pink,teal,orange];
    for(let i=-4;i<=4;i++){
      const h=1.106-.156*Math.abs(i%3);
      m.frustum(i*.257,.142+h*.5,.31,.122,.122,h,palette[i+4]||gold,8);
      m.frustum(i*.257,.177+h,.31,.108,.118,.053,cream,8);
      if(!lod)for(const y of [.26,.344])m.frustum(i*.257,y,.31,.134,.132,.034,gold,8);
    }
    for(let i=-2;i<=2;i++)lantern(m,i*.559,1.92,.569,.163,red);
  }else{
    for(let j=0;j<2;j++){
      const y=.566-.333*j;
      m.box(0,y,.018+.543*j,2.307,.195,.524,cedar);
      for(let k=-1;k<=1;k++)basket(m,k*.682,y+.102,.014+.562*j,.313,[gold,lime,red,orange][k+1+j],lod);
    }
  }
}

function dockyard(m,lod){
  ripple(m,0,0,2.019,1.213,lod);
  m.group(0,.041,-.394,0,()=>crane(m,lod),.833);
  hull(m,0,.091,.573,1.32,navy,lod);
  for(const d of sides)container(m,d*.441,.511,.579,.863,.45,.471,d>0?red:sea,lod);
}
function kayaks(m,lod){
  ripple(m,0,0,1.882,1.298,lod);
  for(let i=-1;i<=1;i++){
    const x=1.224*i;
    bank(m,x,-.646,.572,lod);
    if(!lod)rosette(m,x,.269,-.736,.583,teal,7,1.105);
  }
  if(lod)paddles(m,0);
}
function paddles(m,t){
  for(const s of sides)m.group(.332*s,.079+.028*Math.sin(t*2+s),.283+.414*s,
    .407+.163*Math.cos(t+s),()=>{
      m.ellipsoid(0,.099,0,1.112,.145,.294,s>0?orange:gold,13,6);
      m.ellipsoid(0,.192,0,.411,.081,.186,teak,9,5);
      m.rod(-.343,.293,-.476,.343,.293,.476,.027,slate,6);
      for(const d of sides)m.ellipsoid(d*.351,.297,d*.486,.134,.034,.191,cream,8,4);
    });
}

export function clockTower(m,lod,col=plaster,tile=clay,clock=true) {
  base(m,3.61,2.243);
  m.box(0,.924,-.131,3.317,1.534,1.369,col);
  m.group(0,0,-.128,0,()=>roof(m,1.709,3.518,1.609,.551,tile,brick,.239,lod));
  for(const s of sides) {
    for(let i=0;i<2;i++)archWindow(m,s*(.791+i*.509),.496,.561,.357,.904,sea,cream,false,lod);
    m.box(1.543*s,.941,.567,.115,1.476,.12,cream);
    if(!lod)bank(m,s*1.36,.903,.429,lod);
  }
  m.box(0,1.531,.286,1.118,2.767,1.113,cream);
  for(let i=0;i<3;i++)m.box(0,1.38+i*.779,.282,1.222,.115,1.238,col);
  archWindow(m,0,.207,.851,.731,.991,teak,gold,true,lod);
  for(const s of sides) {
    m.box(.524*s,1.516,.85,.111,2.719,.112,col);
    if(clock)m.group(0,2.483,.286,s*1.571,()=>dial(m,0,0,.574,.303));
  }
  if(clock)dial(m,0,2.476,.869,.331);
  else archWindow(m,0,1.818,.852,.426,.83,sea,teak,false,lod);
  m.group(0,0,.287,0,()=>roof(m,2.989,1.429,1.419,.608,tile,brick,.99,lod));
  m.frustum(0,3.712,.281,.068,.016,.325,gold,8);
  stairs(m,0,.895,1.108,.25,stone,3,.086);
}
export function ridge(m,lod){
  green(m,lod,2.029,.974);
  const arc=(i,z=0)=>[-1.822+i*.227,1.138+.418*Math.sin(i*.34),z+.243*Math.sin(.396*i)];
  for(let j=0;j<=16;j++) {
    const [x,y,z]=arc(j);
    if(j%4===1)for(const d of sides)m.rod(x,.073,z+d*.224,x,y,z+d*.224,.063,steel,7);
    if(!j)continue;
    plank(m,...arc(j-1),x,y,z,.855,.096,cedar);
    for(const s of sides){
      const rail=i=>[...arc(i,s*.364)],a=rail(j-1),b=rail(j);
      m.rod(...b,b[0],b[1]+.414,b[2],.031,brass,5);
      a[1]+=.411;b[1]+=.411;
      m.rod(...a,...b,.049,gold,6);
    }
  }
}

export function workshop(m,lod,paint=clay) {
  base(m,3.53,2.411,stone);
  for(let i=-1;i<=1;i++)m.group(i*1.091,0,-.423,0,()=>{
    m.box(0,.862,0,1.082,1.567,1.363,sand);
    m.box(0,.787,.704,.817,1.15,.056,teal);
    m.box(0,1.494,.736,.901,.179,.061,glass);
    if(!lod)for(let j=0;j<6;j++)m.box(0,.335+j*.183,.748,.811,.051,.033,steel);
    for(const d of sides)m.tri([-.54,1.636,.681*d],[.547,1.636,.681*d],[.546,2.297,.681*d],plaster);
    m.box(.526,1.923,0,.048,.665,1.306,glass);
    m.group(0,1.962,0,0,()=>m.box(0,0,0,1.364,.113,1.513,paint),1,0,.546);
  });
  m.group(.352,.051,.797,.102,()=>freightTruck(m,lod),.711);
}

export function orchard(m,lod){
  base(m,3.479,2.411,stone);
  m.group(.607,0,-.337,.079,()=>terrace(m,lod,0,0,1.459,1.513,7,glass,white,true));
  m.group(0,.171,.091,0,()=>{
    m.lathe([[0,1.409,1.003,teal],[.982,1.449,1.077,cream],[1.061,1.488,1.087,0xb9496c],[1.821,1.731,1.186,gold],[1.896,1.739,1.193,glass],[2.13,1.518,1.066,glass],[2.294,.628,.435,cream],[2.307,0,0]],16);
    for(let j=0;j<18;j++){
      const p=(i,y)=>[Math.sin(i*tau/18)*(1.521+y*.242),1.061+.791*y,Math.cos(i*tau/18)*(1.111+y*.088)];
      m.rod(...p(j,0),...p(j+1,1),.04,cream,6);
      m.rod(...p(j+1,0),...p(j,1),.033,gold,5);
    }
    m.box(0,.437,1.028,.91,.815,.131,glass);
    m.box(0,.986,1.084,1.247,.447,.138,navy);
    letters(m,0,.986,1.166,1.042,.325,'ION',white);
  });
  for(const s of sides)bank(m,s*1.247,.816,.475,lod);
}
function stage(m,lod){
  green(m,lod);
  m.frustum(0,.267,0,1.496,1.456,.246,teak,14);
  m.frustum(0,.404,0,1.415,1.406,.069,sand,14);
  for(const d of sides){
    for(let j=0;j<5;j++)m.group(.556*d,.366,-.323,j*.319*d,()=>{
      m.group(0,.031,0,0,()=>{
        for(const s of sides)m.rod(0,0,0,s*.395,1.337,0,.051,brass,6);
        m.ellipsoid(0,1.022,0,.437,1.071,.139,j%2?orange:gold,10,6);
        m.rod(0,.116,.141,0,1.961,.141,.042,cream,6);
      },1,0,-d*(.157+.231*j));
    });
    m.rod(d*.239,.886,.179,d*.239,1.536,.179,.048,navy,6);
    m.ellipsoid(.236*d-.107,.844,.179,.177,.111,.077,navy,8,4);
  }
  m.box(0,1.489,.175,.543,.14,.087,navy);
}

function west(m,lod){
  base(m,3.827,2.31,stone);
  terrace(m,lod,-1.106,-.291,1.327,1.22,5,blue);
  terrace(m,lod,1.125,-.288,1.414,1.364,7,glass);
  m.group(0,1.395,.361,0,()=>{
    m.box(0,.015,0,3.22,.709,.873,teal);
    for(const d of sides)m.box(0,.339*d,0,3.321,.094,1.014,cream);
    if(!lod)for(let j=-4;j<=4;j++)m.box(j*.337,0,.451,.261,.439,.05,glass);
  },1,0,.22);
  for(const s of sides)bank(m,1.331*s,.829,.41,lod);
}

export const attractions={
  birds:[birds,3.513,2.612],tomatoes:[tomatoes,3.288,2.177],slides:[slides,3.49,1.463],
  pagoda:[pagoda,2.276,3.867],gondolas:[cableway,3.941,2.48,1,cars],
  waterfall:[waterfall,3.428,2.033,1,spray],garlands:[(m,l)=>stall(m,l,'garlands'),3.051,2.234],
  fruit:[stall,3.118,2.239],bazaar:[(m,l)=>stall(m,l,'bazaar'),3.149,2.267],
  crane:[dockyard,4.069,2.736,1,(m,t)=>m.group(0,.041,-.394,0,()=>loading(m,t),.833)],
  kayaks:[kayaks,3.818,1.102,1,paddles],shophouses:heritage.jc_terrace,
  clockTower:[clockTower,3.679,3.891],ridge:[ridge,4.057,2.031],
  workshop:[workshop,3.539,2.391],orchard:[orchard,3.577,3.848],green:[stage,3.562,2.429],west:[west,3.833,3.849]
};
