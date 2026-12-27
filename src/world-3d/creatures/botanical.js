import { eye, cheek, shade, dark, gold, pearl, sides } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';
import { leaf, rosette, blossom } from '../field/details.js';
import { groveMammal } from './forest.js';
import { frog } from './river.js';

const green=0x418840,lime=0x93ca30,wood=0x97502f;
function grin(m,x,y,z,r,angry=false) {
  for(const d of sides) {
    eye(m,x*d,y,z,r,angry);
    cheek(m,x*d*1.44,y-.057,z-r*.42,r*.788);
  }
  m.ellipsoid(0,y-.056,z+.027,.049,.037,.022,dark,7,4);
  bead(m,0,y-.073,z+.033,.022,0xfa7161);
}
function roots(m,p,h,r=.39,c=wood) {
  for(let i=0;i<6;i++) {
    const a=1.047*i+.32,w=p.step*(i%2?-1:1);
    const x=Math.sin(a)*r,z=Math.cos(a)*r;
    m.sweep([[0,h,0,.087,c],[x*.4,h*.761,z*.34,.076,shade(c,1.2)],
      [x*.66,h*.217,z*.668,.061,c],[x,.049+.067*Math.max(0,w),z+w*.069,.053,c],
      [x+.039,.032+.074*Math.max(0,w),z*1.172+w*.081,.009,c]],6);
  }
}
function petals(m,y,z,c,inner,open,n=9) {
  const k=shade(c,1.411);
  for(let i=0;i<n;i++) m.group(0,y,z,i*6.283/n,()=>{
    m.lathe([[0,0,0,c],[.058,.096,.057,c],[.157,.132,.068,i%2===0?c:inner],[.272,.111,.052,k],
      [.344,.042,.026,k],[.397,0,0,k]],7,true);
  },1,open+.103*(i%2));
}
export function bloom(m,p) {
  const {key,hit,step,t}=p;
  const red=key==='wild_torch_ginger',cloud=key==='sky_lotus',wisp=key==='ghost_gardenia', ixora=key==='dancing_ixora';
  const tree=key==='strangler_fig',violet=key==='hyacinth_tangle',vine=key==='supertree_vine';
  const lift=cloud||wisp||violet;
  const h=.477+.044*Math.sin(3*t)+.067*Math.abs(step)+.108*Number(lift)-hit*.043;
  const c=red?0xcc1c40:wisp?0xffffe8:ixora?0xffc84a:tree?0x5a3320:cloud?0xf695b3:vine?0x98bd3e:0x459a3e;
  const petal=red?0xfb4267:wisp?0xffedc6:cloud?0xff79ae:ixora?0xff581f:0xb36ddb;
  if(tree||red) roots(m,p,h);
  if (cloud) {
    m.ellipsoid(0,.096,0,.423,.061,.411,0x3d8853,11,5);
    for(let j=0;j<5;j++) bead(m,.23*Math.sin(t*3+j*1.26),h-.253+.08*Math.cos(j+t*4),.23*Math.cos(t*3+j*1.26),.027,pearl);
  }
  if(violet||wisp||vine) for(let i=-1;i<=1;i++) {
    const q=.096*Math.sin(t*5+i);
    const x=.174*i;
    m.curve([[x,h,.037,.081,c],[x+q,h-.239,.051,.059,wisp?0x89ceec:vine?green:petal],
      [x-.67*q,h-.334,.097,.053],[x+.031,h-.46,.113,.036],[x+.094,h-.443,.144,.023],
      [x+.074,h-.391,.164,.004]],8);
  }
  if(ixora) for(const d of sides) {
    const y=.061+Math.max(0,d*step*.13);
    m.rod(0,h-.107,0,.154*d,y,-step*d*.208,.061,green);
    m.ellipsoid(.154*d,y,.056-step*d*.208,.123,.063,.138,wood,7,4);
  }
  m.group(0,h,.255*hit,.054*Math.sin(t*2),()=>{
    if(!tree) {
      for(let i=0;i<9;i++) m.group(0,-.213,0,i*.69813,()=>{
        const c=i%2?0x92bf2f:0x4d8f2d;
        m.curve([[0,0,0,.041,green],[0,.012,.196,.106,c],
          [0,.041,.328,.073,shade(c,1.177)],[0,-.031+hit*.088,.456,.002]],7);
        if(!m.coarse)m.rod(0,.116,.167,0,.103,.332,.011,0xb7d645,5);
      });
    }
    if(tree) m.frustum(0,.021,0,.239,.214,.459,wood,9);
    m.ellipsoid(0,0,0,.284,.261,.269,c,10,6);
    if (wisp||red||cloud) {
      petals(m,-.196,0,petal,c,1.145+hit*.35);
      for(let i=0;i<6;i++) m.group(0,.056,0,2.1+i*.796,()=>{
        m.ellipsoid(0,.091,.092,.112,.168,.13,i%2?c:petal,7,5);
      },1,.404);
      if(red||cloud||wisp)for(let j=0;j<3;j++)for(let i=0;i<7;i++){
        const a=i*.898+j*.376,r=.195-j*.058;
        m.group(Math.sin(a)*r,.174+j*.074,Math.cos(a)*r,a,()=>{
          m.lathe([[-.082,0,0,c],[0,.093,.068,petal],[.09,.074,.044,shade(c,1.291)],
            [.154,0,0]],8,true);
        },1,red?.216:wisp?.916:.47);
      }
      if(cloud) for(let i=-2;i<=2;i++) bead(m,.073*i,.229-.015*i*i,.109,.036,gold);
    } else if(tree) {
      rosette(m,0,.216,0,.537,0x47782e,11,-.191,.397);
      rosette(m,0,.266,0,.338,lime,8,.322,.41);
      for(let i=0;i<6;i++) bead(m,.29*Math.sin(1.047*i),.166,.291*Math.cos(1.047*i),.045,0xd63243);
      for(const d of sides) m.sweep([[d*.201,.257,0,.074,wood],[d*.15,.129,.193,.064,0x975c35],[d*.216,-.039,.249,.047,wood],[d*.149,-.164,.154,.038,wood]],7);
    } else {
      rosette(m,0,.174,0,.516,0x336338,8,-.192,.383);
      for (let j=0;j<8;j++) {
        const a=.897*j,r=j===7?0:.253;
        blossom(m,r*Math.sin(a),j===7?.317:.197+.028*(j%2),r*Math.cos(a),.133,j%2?petal:shade(petal,1.302));
      }
    }
    grin(m,.119,.022,.243,.048,red||ixora);
    if(vine)for(const d of sides) {
      m.sweep([[.151*d,-.143,0,.036,green],[.347*d,-.108,.171,.043,lime],[.437*d,.017,.247+hit*.294,.032,green],[d*.366,.065,.264+hit*.274,.018,lime]],6);
    }
  },1,.18*hit,step*.134);
}

export function jug(m,p) {
  const {key,t,hit}=p, lure=key==='perfume_pitcher';
  const c=lure?0xb43258:0xe54148,lip=lure?0xe87d56:0xffc12d;
  const y=.286+.029*Math.sin(t*4)+.041*Math.abs(p.step);
  rosette(m,0,.1,0,.512,green,8,.034,.384);
  m.group(0,y,.169*hit,0,()=>{
    m.lathe([[-.19,0,0,c],[-.131,.216,.209,c],[.065,.273,.241,c],[.276,.223,.205,lip],
      [.338,.303,.291,c],[.39,.296,.289,lip],[.391,.235,.22,0x6f233e],[.193,.156,.142,dark],[.128,0,0]],12,true);
    for(const d of sides) {
      m.sweep([[.074*d,.162,0,.037,green],[d*.351,.156,.036,.041,lime],[d*.419,.229,.021,.026,green],[d*.39,.264,.016,.005,lime]],6);
      if(lure) for(let i=0;i<3;i++) bead(m,d*.216,.028+i*.063,.117,.026,gold);
    }
    grin(m,.107,.118,.219,.048,lure);
    m.rod(0,.116,-.156,0,.416,-.244,.033,green);
    m.group(0,.394,-.218,0,()=>{
      m.ellipsoid(0,.021,.196,.274,.078,.275,c,10,6);
      m.ellipsoid(0,-.021,.207,.262,.046,.247,lip,10,6);
    },1,(-.964+.166*Math.cos(t*3))*(1-hit));
  },1,.361*hit);
}

export function dryad(m,p) {
  const {hit,t,key}=p, fern=key==='casuarina_dryad', hair=fern?0x66a735:0x9375b3;
  const y=.433+.073*Math.sin(t*3);
  m.group(0,y,.173*hit,0,()=>{
    m.lathe([[-.342,0,0,green,-.308,0,-.105],[-.232,.161,.111,hair,-.087],
      [-.02,.172,.136,0x497338],[.182,.092,.114,hair],[.23,0,0]],9,true);
    for(let i=0;i<7;i++) leaf(m,0,.121,0,.898*i,.282,hair,-.786,.325);
    for(const d of sides) {
      const tip=[d*.336,.111+.074*d*Math.sin(t*3),.211*hit];
      m.rod(d*.073,.143,0,...tip,.031,pearl,7);
      bead(m,...tip,.049,pearl);
      m.ellipsoid(d*.206,.221,0,.074,.168,.104,hair,8,5);
    }
    m.ellipsoid(0,.321,.024,.231,.221,.204,0xffd498,10,6);
    grin(m,.102,.328,.207,.041);
    m.ellipsoid(0,.428,-.044,.279,.185,.239,hair,10,6);
    for (let j=0;j<9;j++) {
      const a=j*.697;
      m.group(0,.557,0,a,()=>{
        m.sweep([[0,0,0,.079,hair],[.021,.022,.18,.059,j%2?hair:shade(hair,1.36)],
          [.034,-.076,.266,.043,hair],[.054+.03*Math.sin(t*5+j),-.134+(Math.cos(a)*.108),.346,.003,hair]],6);
      });
    }
    if(!fern) blossom(m,-.137,.508,.178,.122,0xff9adf);
    else for(let i=0;i<3;i++) m.ellipsoid(-.231,.207-.082*i,.078,.046,.072,.048,i%2?wood:gold,7,4);
  },1,.187*hit,.081*p.step);
}
export function pondFriend(m,p) {
  if (p.key==='dewdrop_paddler') {
    frog(m,{...p,c:0x159f9e,k:0x67e1c7});
    for (let i=0;i<3;i++) bead(m,-.198+.121*i,.174+.087*Math.sin(p.t*4+i),.519,.037,0x70eaff);
  } else {
    groveMammal(m,{...p,key:'radish_hare',c:0xf5d2aa,k:pearl});
    m.group(0,.251,.371,.368,()=>{
      m.lathe([[-.126,0,0,pearl],[-.073,.084,.078,0xd93559],[.047,.146,.127,0xb4254a],[.137,0,0]],9,true);
      rosette(m,0,.081,0,.126,lime,4,1.338);
    },1,.714,.52);
  }
}
