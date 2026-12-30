import {holdCatch,oar} from '../forms/harvest.js';
import {winterCoat} from '../forms/coat.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';
import {eye,iris,sides,dark,pearl,lock} from './shapes.js';
import {ruff,haunch} from './detail.js';
import {paddedFoot} from './prowlers.js';
import {contour,rosette} from './contour.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
const chestnut=0x9b5331,honey=0xc8814a,seal=0x673839,blush=0xfa757e;
function face(m,river){
  const skull=contour(m,[[-.222,0,.003,.003],[-.168,.133,-.097,.118],
    [-.08,.181,-.136,.155],[-.012,.198,-.147,.167,-.127],
    [.081,.189,-.137,.139,-.141],[.147,.152,-.122,.092],
    [.186,.106,-.114,.047],[.217,.073,-.094,.022],[.232,0,-.042,-.042]],
    chestnut,{n:20,back:honey,belly:pearl,bib:.006});
  for(const d of sides){
    m.group(.174*d,.062,-.061,d*.951,()=>pinna(m,d,.041,.047,chestnut,seal));
    if(river){
      const line=[[-.027,1.206,.002],[0,1.074,.009],[.03,1.127,.011],[.058,1.343,.003]];
      m.curve(line.map(([z,a,r])=>[...skull(.136-z,a*d,.011).slice(0,3),r,dark]),6);
    }else{
      const [x,y,z]=skull(.157,d*1.16);
      m.group(x,y,z,d*.637,()=>{
        m.ellipsoid(0,0,-.008,.046,.041,.016,seal,9,5);
        iris(m,0,0,.008,.036,0x783828,0xfffaf1,.946);
        m.curve([[-.024*d,.022,.007,.001,dark],[0,.036,.002,.006,dark],
          [.044*d,.043,-.015,.002,dark]],6);
      });
    }
    rosette(m,skull,.125,d*1.817,.034,.134,river?0xffada1:0xfbc4a8);
    lock(m,.135*d,-.043,.096,.078*d,-.046,-.067,.038,pearl,honey);
    for(let j=-1;j<=1;j++){
      m.curve([[d*.057,-.037+.009*j,.215,.002,seal],
        [.137*d,-.019+.029*j,.218,.0018,dark],[.264*d,-.047+.054*j,.172,.0003,seal]],5);
    }
    m.ellipsoid(.044*d,-.024,.207,.061,.039,.036,pearl,10,6);
  }
  m.ellipsoid(0,-.066,.219,.067,river?.042:.032,.015,0x4e1a30,11,6);
  m.ellipsoid(0,-.079,.229,.041,river?.024:.014,.008,blush,10,5);
  surface(m,finish.wet,()=>{
    m.lathe([[-.021,0,0,dark,.249],[-.009,.029,.012,dark,.243],
      [.006,.042,.021,dark,.235],[.017,.032,.014,seal,.231],[.02,0,0,seal,.222]],11,true,true);
    bead(m,-.012,.008,.254,.005,pearl);
  });
}
function fish(m){
  m.curve([[-.226,0,0,.017,0xd6ffff],[-.164,0,0,.073,0x6fcdee],[0,0,0,.081,0x4a89ca],
    [.122,0,0,.039,0x5195b9],[.153,.004,-.004,.017,0x5ca4c2]],10);
  for(const d of sides){
    m.curve([[.128,0,0,.019,0x306b9c],[.188,.016*d,0,.047,0x61b1dc],
      [.247,.059*d,0,.027,0x6ee1f7],[.261,.103*d,-.006,.004,0x32618a]],7);
    m.group(-.143,.022,.071*d,d<0?Math.PI:0,()=>eye(m,0,0,0,.021));
    for(let j=0;j<3;j++)m.group(j*.041-.052,0,.076*d,d<0?Math.PI:0,()=>{
      m.ellipsoid(0,0,0,.016,.027,.009,0x9cdff5,7,4);
    },1,0,-.319);
  }
  m.ellipsoid(-.064,-.036,.038,.123,.044,.039,0xc1f6fa,11,6);
  m.curve([[-.054,.052,0,.026,0x417db3],[.007,.084,0,.039,0x57b9d4],[.096,.133,0,.002,0x3a8ec8]],7);
}
export function otters(m,p){
  const {t,hit,step}=p,river=p.key==='river_otter',float=river?1-(p.walk||0):0;
  const h=(river?.29:.271)+.017*Math.sin(t*4)+.019*Math.abs(step);
  const nod=hit*.142-.044*Number(p.windup),anchor=river?.096:.271;
  const {stage,habitat}=p.form||{};
  const stalk=!river&&stage==='wild'&&habitat?.126:stage==='feral'?-.059:stage==='young'?.044:stage==='dire'?.117:stage==='elder'?.066:0;
  const interest=(1-(p.walk||0))*(1-hit);
  const alert=river||stage||habitat?0:.873*interest;
  const up=h+(river?.244:.128)+.121*alert+.058*float-.035*hit+stalk*interest;
  const rows=river?
    [[-.367,0,h-.077,h-.077],[-.305,.12,h-.164,h+.028],
      [-.244,.181,h-.199,h+.124],[-.134,.209,h-.231,h+.228],
      [-.041,.204,h-.233,h+.301],[.05,.181,h-.217,h+.288],
      [.143,.157,h-.169,h+.205],[.225,.129,h-.082,h+.124],
      [.267,0,h+.03,h+.03]]:
    [[-.594,0,h-.013,h-.013],[-.512,.122,h-.099,h+.084],
      [-.381,.174,h-.127,h+.136],[-.209,.169,h-.111,h+.123],
      [-.029,.156,h-.109,h+.126],[.096,.154,h-.139,h+.147+alert*.048],
      [.209,.166,h-.128,h+.155+alert*.127],[.291,.142,h-.071,h+.149+alert*.078],[.364,0,h+.044,h+.044]];
  const backFur=contour(m,rows,chestnut,{n:18,back:honey,belly:pearl,bib:river?-.11:-.647});
  m.curve([[0,h-.036,anchor-.07,.117,honey],[0,up-.08,anchor-.041,.159,chestnut],
    [0,up+.036,anchor+.051+nod,.129,chestnut]],12);
  if(!river){
    const bib=0xffdbb7;
    m.sweep([[0,h-.098,.166,.069,honey],[0,h-.043,.236,.102,bib],
      [0,h+.061,.293,.091,bib],[0,up-.043,.334+nod,.094,bib],
      [0,up+.064,.303+nod,.104,pearl],[0,up+.089,.306+nod,.033,pearl]],11,true);
  }
  const sway=.049*Math.sin(t*3);
  if(stage||habitat)oar(m,p,h,chestnut,honey,seal);
  else if(river){
    const wrap=float*(1-.54*hit);
    m.curve([[0,h,-.211,.166,chestnut],[.203,h*.549,-.329,.114,seal],
      [.326,h*.478,-.139,.096,chestnut],[.356,h*.309,.086,.076,honey],
      [.391+.094*sway,.117,.238,.069,chestnut],[.423,.199+wrap*.038,.25,.058,honey],
      [.398,.222+wrap*.114,.251,.038,chestnut],[.351,.25+wrap*.117,.23,.002,seal]],9);
  }else m.curve([[0,h-.014,-.381,.133,chestnut],[.038,h-.089,-.523,.106,chestnut],
    [.149,.123,-.712,.103,chestnut],[.297,.136+.074*alert,-.812,.092,honey],
    [.437+sway,.164+.181*alert,-.781,.073,chestnut],[.477+sway,.254+.247*alert,-.696,.037,honey],
    [.446+sway,.289+.264*alert,-.622,.002,seal]],11);
  for(const d of sides){
    const stride=.101*d*step;
    const tuck=(p.form?.mane??1);
    for(let j=0;j<3;j++){
      const a=(1.64-.129*j)*d;
      const [x,y,z]=backFur((river?.054:.155)-j*.087,a);
      ruff(m,x,y,z,d*1.481,.311,.054,.059*tuck,chestnut,honey,4);
    }
    ruff(m,.087*d,up-.014,anchor+.139+nod,d*.563,.174,.069,.071*tuck,
      0xe5b98c,river?0xffd2ad:0xeeceb1,6);
    const back=river?-.117:-.322,z=back+stride+(river?.277:.021),ankle=.051+Math.max(0,stride);
    haunch(m,.131*d,h,back,.166*d,ankle,z,.069,chestnut,false,d,river);
    paddedFoot(m,d*.166,ankle,z,.074,seal);
    if(river){
      const y=h-.026-.039*d+hit*.15,grasp=.341+hit*.219;
      m.curve([[d*.125,up-.099,anchor-.093,.066,chestnut],
        [d*.208,h+.068,anchor+.061,.061,chestnut],
        [d*.163,y,grasp-.012,.054,honey]],9);
      m.group(d*.161,y,grasp,-.445*d,()=>paddedFoot(m,0,0,0,.066,chestnut),1,-.231);
    }else{
      const lead=d===(habitat?-1:1)?(stage==='wild'?.124:stage==='young'?.057:habitat?.089:0)*interest:0;
      const y=.047+Math.max(-stride,0)+hit*.054+lead,foot=.194-stride+hit*.129+lead;
      haunch(m,.117*d,h,.168,.121*d,y,foot,.057,chestnut,true,d);
      paddedFoot(m,d*.121,y,foot,.067,seal);
    }
  }
  if(river)holdCatch(m,p,fish,h+.031+.145*hit,.376+.226*hit);
  m.group(0,up+.083,anchor+.063+nod,.066*Math.sin(t*3)+(habitat?-.222:stage?.142:0)*interest,()=>{
    if(!river)holdCatch(m,p);
    winterCoat(m,p,chestnut,pearl);
    if(m.coarse)face(m,river);else rigid(m,'otter/face/'+river,q=>face(q,river));
  },river?1.072:1.049+.119*alert,-.059+nod-.083*alert,river?.136:.034*step);
}
