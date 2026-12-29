import {lobe} from './silkwork.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {ruff} from '../creatures/detail.js';
import {bead,gem,shade,spike,sides,red,ice,brass,gold,slate,cream,pearl,pink,amethyst} from './forms.js';
import {gaze,blush,ink,tau,tuft,sculpture} from './finish.js';
import {grin} from './phantoms.js';
import {horseshoe} from './lodestone.js';

const tan=0xeeb562,steel=0x8da1b8;
function basket(m,x,y,z,r,h,k,n){
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,r*.939,r,h,0x78341e,n);
    for(let j=0;j<n;j++)m.group(0,0,0,j*tau/n,()=>{
      if(!m.coarse){
        const w=r*3.14/n;
        for(let i=-1;i<=1;i++){
          const tone=(i+j)%2?brass:tan;
          m.rod(-w,h*i*.263,r*.993,w,h*.268*i,r*.993,h*.106,tone,6);
        }
      }
      m.rod(0,-h*.5,r*.979,0,h*.5,r*1.019,h*.067,j%2?k:brass,6);
    });
    for(const d of sides)m.frustum(0,h*.461*d,0,r*1.069,r*1.061,h*.119,tan,n);
  });
}
export function mantle(m,p,chip){
  const {c,k}=p;
  m.lathe([[-.282,.056,.051,c,-.064],[-.236,.21,.169,c,-.042],[-.144,.279,.227,c,-.044],
    [-.039,.294,.263,c,-.038],[.103,.324,.264,c,-.033],[.168,.338,.219,c],
    [.264,.182,.149,c],[.296,.072,.067,c]],18,true,true);
  for(const d of sides){
    ruff(m,d*.21,.117,.137,d*.757,.09,.109,.193,c,shade(c,1.267),8);
    m.curve([[d*.03,.017,.223,.038,k],[d*.106,.069,.239,.041,tan],
      [d*.137,.162,.216,.019,gold],[d*.166,.199,.179,.001,k]],8);
  }
  if(!chip) {
    basket(m,0,-.103,-.067,.314,.163,k,21);
    for(const d of sides) {
      m.group(d*.32,.154,.017,0,()=>{
        basket(m,0,0,0,.162,.144,k,13);
        m.ellipsoid(0,.039,0,.138,.103,.141,k,12,7);
      },1,.281,-.426*d);
      m.curve([[.267*d,.174,.096,.016,tan],[.201*d,.079,.219,.021,tan],[.078*d,.053,.261,.018,tan],
        [.006*d,.029,.266,.022,tan]],7);
      bead(m,.218*d,.073,.237,.029,red);
    }
  }
}
export function snarl(m,p){
  const {c,k}=p;
  for(const d of sides){
    m.group(d*.217,.163,-.027,d*.842,()=>{
      pinna(m,d,.078,.101,c,k,.057);
    },1,-.179,-d*.552);
    gaze(m,d*.103,.028,.238,.043,1.133,ink,.343);
    m.rod(d*.056,.069,.256,d*.154,.108,.178,.015,k,7);
    for(let i=0;i<3;i++){
      const u=.223-.018*i;
      tuft(m,d*u,-.131+i*.074,.076,.434,d,c,shade(c,1.315),-d*1.134);
    }
  }
}
export function punch(m,p,d,b){
  const {c,k}=p;
  m.lathe([[-.117,0,0,c],[-.086,.093,.074,c,-.01],[-.011,b?.087:.127,.109,c,.013],
    [.052,b?.079:.116,.091,c,.027],[.101,.084,.047,c],[.109,.012,.013,c]],12,true);
  if(b)return;
  m.ellipsoid(0,-.038,.098,.079,.061,.027,0xa45e36,10,7);
  for(let j=-1;j<=1;j++){
    const x=j*.066,h=.061-.024*j*j;
    m.ellipsoid(x,h,.066,.05,.063,.063,0x8d4528,10,6);
    m.curve([[x,h,.086,.029,brass],[x,h+.043,.128,.024,pearl],[x,h+.016,.193,.001,cream]],6);
  }
  m.ellipsoid(-.097*d,-.036,.079,.041,.077,.06,c,10,6);
}
export function visors(m,p,shark){
  const {c,k}=p;
  for(const d of sides){
    if(shark){
      m.group(d*.157,.091,.129,.553*d,()=>{
        m.ellipsoid(0,-.004,-.011,.073,.066,.031,ink,10,6);
        m.ellipsoid(0,0,.004,.06,.055,.034,0xec5612,10,6);
        m.ellipsoid(0,-.011,.023,.047,.036,.027,gold,10,6);
        gaze(m,0,.002,.031,.034,.88,ink,.01);
      });
    }else gaze(m,d*.161,.095,.118,.047,1.299,0x9e6435,.578,.837);
    if(shark){
      m.group(d*.143,.159,.091,d*.29,()=>{
        m.block(0,0,0,.188,.064,.107,steel,.016);
        m.block(0,.027,0,.159,.074,.117,c,.016);
      },1,0,d*.368);
    }else {
      m.curve([[d*.028,.189,.041,.017,mossy],[.127*d,.188,.016,.03,0x7d942e],
        [.218*d,.171,-.077,.028,0x426326],[.287*d,.115,-.158,.019,0x669727]],7);
      for(let i=0;i<5;i++){
        const a=i*.294;
        const x=d*.261*Math.sin(a),z=.042-.156*(1-Math.cos(a));
        vaneTip(m,[x,.196-.034*i/4,z],[x+.046*d,.231-.011*i,z+.021],
          [x+.083*d,.272-.019*i,z-.029],[d*.034,-.023,.01],i%2?0x9dba39:0x76a831,0x43571d);
      }
      m.ellipsoid(.126*d,-.017,.126,.098,.085,.103,c,12,7);
      m.curve([[.05*d,.177,.019,.013,mossy],[.093*d,.227,-.016,.036,0x94ad26],
        [.161*d,.273,-.08,.002,0x6e9d29]],7);
    }
  }
}
const mossy=0x37652c;
export function bolt(m,x,y,z,d,b){
  m.group(x,y,z,d*1.396,()=>{
    m.group(0,0,.021,0,()=>{
      m.frustum(0,0,0,.122,.114,.071,steel,10);
      m.frustum(0,.051,0,.106,.111,.041,slate,10);
      m.frustum(0,.077,0,.077,.068,.024,brass,8);
      m.frustum(0,.093,0,.061,.041,.02,gold,6);
    },1,1.571);
    for(let j=0;j<7;j++)m.group(0,0,.089,0,()=>bead(m,0,.088,0,.011,steel),1,0,j*tau/7);
    if(b)bead(m,0,0,.13,.031,ink);
  });
}
export function magnet(m,p){
  m.group(0,0,0,0,()=>horseshoe(m,p.prep>.42),1.115,0,Math.PI/2);
  for(const d of sides){
    m.ellipsoid(.077*d,.123,.029,.017,.038,.038,brass,9,6);
    bead(m,.09*d,.123,.029,.023,gold);
  }
}
export function wings(m,p,d){
  lobe(m,d,{moon:true},true);
  lobe(m,d,{moon:true},false);
}
export function plumes(m,d){
  m.curve([[.104*d,.136,.106,.031,brass],[.181*d,.311,.07,.029,gold],
    [.26*d,.402,.03,.019,tan],[.36*d,.458,.01,.002,gold]],7);
  for(let i=0;i<8;i++){
    const u=i/8,x=.128+.189*u,y=.221+.211*u,z=.1-.079*u;
    for(const j of sides)m.rod(x*d,y,z,(x+.034*j)*d,y+.043-j*.016,z-.029,.009,0xffbd67,6);
  }
}
export function crest(m,p,chip){
  const {c,k}=p;
  for(let j=-4;j<=4;j++){
    if(chip&&j>=1&&j<=3)continue;
    const height=.621-.015*j*j;
    m.group(0,0,0,0,()=>{
      const col=j%2?0xb66ad3:0xcd89e1;
      const fan=vane(m,[[[-.025,.011,0],[.025,.011,0]],
        [[-.072,height*.343,.043],[.072,height*.343,.043]],
        [[-.117,height*.71,.014],[.117,height*.71,.014]],
        [[-.094,height*.954,-.032],[.094,height*.954,-.032]],
        [[-.014,height*1.048,.043],[.014,height*1.048,.043]]],col,amethyst,
        {camber:.123,band:.146,vein:0xffceee});
      if(!m.coarse)for(const u of [.22,.78])piping(m,v=>fan(v,u,.004),9,.007,gold,5);
      piping(m,v=>fan(v,.5,.009),9,.012,gold,6);
      const at=(t,u)=>fan(t,u,.014);
      m.curve([[...at(.456,.134),.009,gold],[...at(.593,.5),.018,cream],
        [...at(.456,.866),.009,gold]],7);
      bead(m,...at(.541,.496),.027,pearl);
    },1,0,j*.321);
  }
  if(!chip){
    for(const d of sides)m.curve([[.246*d,.372,.061,.041,brass],
      [.33*d,.407,.117,.028,gold],[.373*d,.529,.106,.003,cream]],7);
    for(let j=-2;j<=2;j++)m.group(0,.453,.161,0,()=>{
      m.ellipsoid(0,.121,0,.065,.129,.041,pearl,10,7);
      m.ellipsoid(0,.117,.018,.053,.119,.033,k,10,7);
    },1,0,j*.476);
  }
}
export function fringe(m,c,j,b){
  vane(m,[[[-.023,0,.071],[.023,0,.071]],[[-.077,.016,.223],[.077,.016,.223]],
    [[-.119,.009,.321],[.119,.009,.321]],[[-.091,.041,.427],[.091,.041,.427]]],
    j%2?amethyst:0xd288df,c,{camber:.066,axis:[0,1,0]});
  m.curve([[-.091,.044,.429,.019,cream],[0,.089,.439,.017,cream],[.091,.044,.429,.019,cream]],7);
  m.curve([[-.091,-.03,.426,.012,gold],[0,.011,.451,.014,gold],[.091,-.03,.426,.012,gold]],7);
  if(!b) {
    m.rod(0,.012,.447,0,-.072,.46,.011,gold,6);
    bead(m,0,-.086,.461,.039,pearl);
    bead(m,-.013,-.073,.495,.011,cream);
  }
}
export function petal(m,c){
  // Thick bumpy lobes of Rafflesia. The white warts and radial ridges
  // travel on the petal as it unfurls to reveal the central aperture.
  const at=(u,v,h=0)=>{
    const a=(u-.5)*2,s=Math.sin(Math.PI*v),r=.032+.159*Math.pow(Math.max(0,s),.677);
    return [a*r,.036+.114*s-.156*v*v+.037*a*a+.021*Math.sin(5*u+4*v)+h,
      v*.482-.055*a*a+.051*Math.sin(2*u)*v];
  };
  const n=m.coarse?6:11;
  sheet(m,at,n,n,(u,v)=>shade(c,.864+.279*Math.sin(v*2.81)+.078*Math.cos(u*32)));
  sheet(m,(u,v)=>at(u,v,-.051),n,n,0x7a1f2b,true);
  for(const side of [0,1]){
    sheet(m,(u,v)=>at(side,u,-v*.051),n,1,red);
    sheet(m,(u,v)=>at(u,side,-v*.051),n,1,0x91222d);
    piping(m,t=>at(side,t,-.004),10,.009,0xf0804b,5);
  }
  for(let j=0;j<4;j++){
    const u=.158+.222*j;
    if(!m.coarse)piping(m,v=>at(.5+(u-.5)*v,.103+.759*v,.001),9,.006,0xfc6248,5);
    for(let i=0;i<5;i++){
      const v=.126+.176*i+.046*Math.sin(17*j+3*i);
      const [x,y,z]=at(u+.052*Math.cos(j*4+i*7),v,.007);
      const r=.014+.008*Math.sin(3.67*i+2.06*j);
      m.ellipsoid(x,y,z,r,.013,r*1.293,0xffdc98,6,4);
    }
  }
}
