import {phase} from './smallFolk.js';
import {weapon,shield} from './armaments.js';
import {sides,gold,pearl} from '../creatures/shapes.js';
import {deathMask} from '../creatures/bone.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {bead,rigid,loop} from '../../preview-3d/models/figure.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';

const bone=0xffdfaa,ink=0x392030,bronze=0x8e4229,brass=0xc57535,light=0xffdf84,
  red=0xc42b36,wine=0x831638,teal=0x205858,mint=0x59efd4;

// The enlarged upper cranium still sits beneath the metal, including
// when the mandible is open. The neck guard flares out over the cape.
function galea(m,i){
  m.lathe([[.079,.249,.241,bronze],[.09,.291,.259,gold],[.104,.287,.258,brass],
    [.148,.276,.25,bronze],[.176,.259,.233,brass],[.247,.204,.19,gold],
    [.292,.116,.109,brass],[.321,0,0,gold]],18,true,true);
  for(const d of sides){
    m.group(.211*d,.007,.111,d*.914,()=>{
      const cheek=[[[.061*d,.113,0],[-.089*d,.108,.016]],
        [[.101*d,.023,.027],[-.087*d,.031,.044]],[[.103*d,-.091,.009],[-.046*d,-.086,.043]],
        [[-.031*d,-.169,.022],[-.083*d,-.136,.025]]];
      vane(m,cheek,brass,gold,{camber:.047,band:.163});
      bead(m,0,.036,.067,.024,bronze);
    });
    m.curve([[0,.088,.267,.013,gold],[.122*d,.121,.233,.016,gold],
      [.234*d,.088,.148,.014,brass]],6);
    if(i===2||i===5)for(let j=0;j<3;j++){
      vaneTip(m,[.221*d,.047,-.056],[.304*d,.167-.049*j,-.09],
        [.371*d,.266-.093*j,-.211],[.036,.051,.02],brass,gold);
    }
  }
  for(let j=0;j<3;j++){
    const a=.248+.024*j;
    m.ellipsoid(0,.039-j*.058,-.13,a,.053,.157+j*.029,brass,12,5);
  }
  m.block(0,.151,.237,.073,.112,.052,brass,.012);
  m.sweep([[0,.13,.251,.031,gold],[0,.029,.264,.026,brass],[0,-.032,.271,.013,gold]],6,true);
  m.ellipsoid(0,.306,0,.069,.069,.131,bronze,10,6);
}

function horsehair(m,p,i){
  const transverse=i===1||i===4;
  const n=transverse?11:i===2||i===5?8:5;
  for(let j=0;j<n;j++){
    const u=(j/(n-1)-.5)*2;
    const c=j%2?red:wine;
    const bend=.046*Math.sin(4.97*p.t-u*1.18);
    if(transverse){
      const x=(i===1?.376:.487)*u,h=.546-u*u*.216;
      m.curve([[x*.264,.278,0,.024,bronze],[x*.633,.334-.079*u*u,0,.061,c],
        [x*.876,h-.076,.014,.058,red],[x,h+bend*.21,-.017,.031,gold]],7);
    }else{
      const s=i===3?.511:i===5?1.32:1;
      const x=(i===2?.193:.068)*u;
      const h=i===2||i===5?.581-.047*u*u:.49-.11*u;
      m.curve([[x*.229,.301,.021,.052,bronze],[x*.379,.393,.063,.059,red],
        [x*.823,h,-.104,.063,c],[x,h-.054,-.306*s,.064,red],
        [x+bend,h-.167,-.493*s,.05,c],
        [x+bend*1.414,h-.181+.064*u+bend,-(.661+.094*Math.cos(u*4))*s,.022,red],
        [x+bend*1.262,h-.161+.067*u+bend,-(.746+.087*Math.cos(u*3.93))*s,.002,red]],8);
    }
  }
}

function diadem(m,i){
  const h=[.471,.41,.652,.427,.546,.712][i];
  const n=[4,3,5,3,4,6][i];
  const f=[.474,.392,.571,.546,.477,.635][i];
  const w=[.251,.298,.403,.156,.348,.427][i];
  m.lathe([[.078,.246,.217,bronze],[.107,.268,.243,gold],[.167,.251,.234,brass],
    [.207,.242,.209,gold],[.299,.156,.141,brass],[Math.max(.31,h*.784),.126,.118,gold],
    [h*.881,.083,.078,brass],[h,0,0,gold]],16,true,true);
  for(let j=0;j<(i===5?4:2);j++){
    m.frustum(0,.262+(h-.264)*(j+.187)/(i===5?4:2),0,.162-.028*j,.177-.028*j,.034,brass,11);
  }
  for(const d of sides){
    for(let j=0;j<n;j++){
      const u=j/(n-1);
      const x=d*(f-.137*u);
      const v=w-.294*u;
      const z=-.167+.038*u;
      vaneTip(m,[.184*d,.074-u*.036,.113],[x*.864,v-.079,-.044],
        [x,v+.041,z],[d*.014,.067,.023],gold,brass);
    }
    m.group(.239*d,.009,.063,.827*d,()=>{
      m.ellipsoid(0,0,0,.073,.079,.051,brass,11,6);
      loop(m,0,0,.028,.068,.071,.012,gold,13);
      bead(m,0,0,.056,.036,light);
    });
    m.curve([[0,.089,.244,.013,bronze],[.11*d,.159,.224,.027,gold],
      [.233*d,.113,.143,.033,bronze],[.264*d,.061,.026,.019,gold]],8);
    for(let j=0;j<3;j++){
      const x=d*(.029+.074*j);
      vaneTip(m,[x,.167,.226-.024*j],[x*1.04,.231,.237-.043*j],
        [x*1.08,.319-.031*j,.189-.047*j],[.047,0,0],light,brass);
    }
  }
  m.ellipsoid(0,.162,.246,.052,.071,.041,red,10,5);
}

function oathMask(m){
  m.lathe([[.099,.274,.248,brass],[.134,.29,.264,gold],[.146,.267,.245,teal],
    [.247,.224,.202,teal],[.312,.127,.113,bronze],[.404,0,0,brass]],9,true,true);
  for(const d of sides){
    m.curve([[d*.173,.189,0,.066,bronze],[d*.278,.219,-.053,.079,teal],
      [d*.369,.334,-.074,.051,brass],[d*.373,.476,-.019,.017,mint],
      [d*.337,.512,.023,.003,mint]],9);
    m.group(.169*d,-.018,.141,.723*d,()=>{
      m.block(0,0,0,.139,.309,.079,teal,.024);
      for(let j=-1;j<=1;j++)m.block(.017*d,j*.061,.039,.091,.026,.016,brass,.007);
    });
    m.curve([[0,.07,.252,.019,bronze],[.097*d,.14,.239,.026,gold],
      [.234*d,.077,.129,.011,mint]],6);
  }
  m.group(0,.143,.263,0,()=>m.block(0,0,0,.112,.112,.044,mint,.009),1,0,.785);
}

function head(m,p,i,kind){
  const k=kind+'/'+i;
  const oath=kind==='oath';
  const tint=oath?0xa2d3bb:bone;
  deathMask(m,p,tint,oath?mint:kind==='revenant'?red:gold,.044+.57*p.hit,oath?.947:1);
  surface(m,finish.bronze,()=>{
    rigid(m,'legion head/'+k,q=>{
      if(oath)oathMask(q);
      else if(kind==='revenant')diadem(q,i);
      else galea(q,i);
    },m.coarse);
  });
  if(kind==='warrior')horsehair(m,p,i);
}

function ankle(m,p,d,y,kind,lead){
  const s=d*p.step,f=Math.max(0,s);
  const h=.058+.107*f,z=.159*s+(lead?.093:-.111);
  const foot=[.161*d,h,z];
  const knee=[d*.171,.261+.046*f,.082+.708*z+.136*p.hit];
  const c=kind==='oath'?teal:brass;
  m.rod(d*.116,y-.051,0,...knee,.048,bone,8);
  m.rod(...knee,...foot,.033,bone,7);
  m.ellipsoid(...knee,.071,.076,.069,c,9,6);
  bead(m,knee[0],knee[1],knee[2]+.064,.039,gold);
  for(const v of [.21,.36,.759]){
    const [x,y,z]=knee.map((e,j)=>e*(1-v)+foot[j]*v);
    m.frustum(x,y,z,.052,.056,.036,v===.36?bronze:gold,8);
  }
  m.group(...foot,.24*d,()=>{
    m.ellipsoid(0,-.031,.048,.089,.029,.133,bronze,11,5);
    m.ellipsoid(0,.013,.013,.068,.053,.083,bone,10,5);
    for(let j=-1;j<=1;j++)m.sweep([[j*.037,.013,.049,.022,bone],
      [j*.046,-.002,.133,.024,pearl],[j*.049,-.009,.162,.013,bone]],6,true);
    m.curve([[-.066,-.012,.103,.017,bronze],[0,.049,.091,.021,gold],
      [.063,-.012,.104,.017,bronze]],6);
  },1,.069+.241*f);
}

function streamers(m,p,i,kind){
  const c=kind==='oath'?teal:kind==='warrior'?wine:red;
  const length=[.431,.506,.381,.337,.427,.484][i];
  const n=kind==='revenant'?6:5;
  function edge(row,u,j){
    const a=(row/n-.5)*2,r=Math.abs(a);
    const x=a*(.136+u*(.19+.11*i/5));
    const h=length-.119*r*r+.065*Math.sin(row*5.131);
    const y=.132-h*u+.117*u*p.hit+j*u**5;
    const flutter=.033*Math.sin(5.993*p.t+a*3+u*4)+.033*p.step*a;
    const z=-.133-u*(.152+length*.253+.203*p.hit)-.046*(1-r)+flutter*u+.071*Math.sin(a*6.43)*u;
    return [x,y,z];
  }
  for(let j=0;j<n;j++){
    const rows=[0,.23,.41,.583,.789,.909,1].map(u=>
      [edge(j,u,j%2?.048:-.032),edge(j+1,u,-.023)]);
    vane(m,rows,c,kind==='oath'?gold:ink,
      {axis:[0,0,-1],band:.068,camber:.031,vein:kind==='oath'?mint:red});
  }
}

function mail(m,kind,i){
  const c=kind==='oath'?teal:brass;
  const n=kind==='revenant'?3:2;
  m.lathe([[-.163,0,0,bronze],[-.131,.196,.114,bronze],[-.092,.169,.132,c],
    [-.041,.167,.136,ink],[.049,.207,.142,c],[.123,.227,.146,c],[.167,.189,.124,brass],
    [.201,.097,.083,bone],[.289,.067,.063,bone]],16,true,true);
  for(let j=0;j<n;j++){
    const h=-.029+.067*j,r=.201+.013*j;
    m.lathe([[h,r,.173,bronze],[h+.014,r+.007,.183,gold],[h+.059,r-.026,.159,c]],14,true,true);
    if(kind==='revenant')for(let k=-2;k<=2;k++){
      m.group(0,0,k%2?.014:0,k*.38,()=>{
        m.ellipsoid(0,h+.048,r-.022,.041,.049,.027,gold,7,4);
      });
    }
  }
  for(const d of sides){
    m.group(.209*d,.133,0,.147*d,()=>{
      const n=i===1||i===4?3:2;
      for(let j=0;j<n;j++){
        const y=.049-j*.049;
        m.lathe([[y-.029,.12,.118,bronze],[y-.014,.131,.126,gold],
          [y,.119,.123,c],[y+.047,.103,.104,c],[y+.084,0,0,brass]],11,true,true);
      }
      bead(m,0,.021,.126,.026,light);
    },1,0,-.436*d);
  }
  m.frustum(0,-.071,.009,.201,.196,.071,kind==='revenant'?red:bronze,13);
  m.ellipsoid(0,-.073,.172,.061,.066,.031,gold,11,5);
  for(let j=-3;j<=3;j++)m.group(0,-.096,0,j*.509,()=>{
    m.group(0,-.072,.219,0,()=>{
      m.block(0,0,0,.096,.161,.039,c,.013);
      m.block(0,-.041,.018,.092,.019,.018,gold,.006);
      bead(m,0,.01,.017,.017,bronze);
    },1,-.271);
  });
}

// A planted lead foot, a projecting shield during the approach, then
// the sword arm extends as the shield elbow retracts. A long pike is
// thrust from the shoulder with less yaw than the sweeping blades.
function legion(m,p,kind){
  const {step,hit}=p,i=phase(p);
  const left=i===3||i===4;
  const oath=kind==='oath',king=kind==='revenant';
  const d=left?1:-1,y=(king?.477:oath?.599:.526)+.04*Math.abs(step)-.087*hit;
  const yaw=d*(.195-.499*hit-.148*step)*(oath?.396:1);
  for(const s of sides)ankle(m,p,s,y,kind,s!==d);
  m.group(0,y,.126*hit,yaw,()=>{
    streamers(m,p,i,kind);
    surface(m,finish.bronze,()=>rigid(m,'breastplate '+kind+'/'+i,q=>mail(q,kind,i),m.coarse));
    m.group(0,.393,.026,-yaw*.743,()=>head(m,p,i,kind),king?.966:1,-.143*hit-.006,.062*d);
    for(const s of sides){
      const armed=s===d;
      const grip=armed?
        [d*((king?.398:.361)-.211*hit),-.03+.091*hit-.039*step,.161+.373*hit]:
        [-d*(.324+.072*hit),.013-.11*hit,.251-.158*hit];
      const elbow=[s*(.293+.062*hit),-.024+.037*step*s,grip[2]*.273];
      m.rod(.17*s,.121,0,...elbow,.044,bone,7);
      m.ellipsoid(...elbow,.052,.053,.051,bronze,8,6);
      m.rod(...elbow,...grip,.039,bone,7);
      m.rod(...elbow.map((v,j)=>v*.747+grip[j]*.253),
        ...elbow.map((v,j)=>v*.213+grip[j]*.787),.061,brass,8);
      m.group(...grip,armed?-s*.141:s*(.419+.25*hit),()=>{
        closedHand(m,s,bone,pearl);
        undyed(m,()=>{
          if(armed)rigid(m,'legion weapon '+kind+'/'+i,q=>weapon(q,kind,i),m.coarse);
          else m.group(0,0,.077,0,()=>rigid(m,'legion shield '+kind+'/'+i,q=>shield(q,kind,i),m.coarse));
        });
      },armed?.884:.938,armed?(oath?.163:king?.126:.404)+(oath?1.179:king?1.286:1.133)*hit:-.103,
        armed?-d*((oath?.184:king?.452:.559)-.292*hit):.126*s);
    }
  },1,.132*hit+.014);
}

export const warrior=(m,p)=>legion(m,p,'warrior');
export const revenant=(m,p)=>legion(m,p,'revenant');
export const oath=(m,p)=>legion(m,p,'oath');
