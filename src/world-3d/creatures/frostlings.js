// The Star Waffle Bat and Comet Hatchling have their own wing spar,
// membrane, head profile and stroke. The wing is drawn in the shoulder's
// frame so the pastry lattice and the ice veins travel with the fold.
import {sheet,piping} from '../../preview-3d/modelling.js';
import {badge,rigid} from '../../preview-3d/models/figure.js';
import {contour,rosette} from './contour.js';
import {shade,eye,cheek,gold,pearl,dark,sides} from './shapes.js';

const plum=0x582958,berry=0x8f4d91,butter=0xffc35c,crumb=0xbb5c25,toast=0xe88a36;
const cobalt=0x334f9a,ice=0xe4feff,frost=0x88deff,sea=0x23b1ad,blush=0xff8397;
const pi=Math.PI;
function scallop(m,d,waffle){
  const edge=waffle?butter:frost,base=waffle?crumb:cobalt;
  const n=m.coarse?9:21;
  const pos=(u,v,side=1)=>{
    const arch=Math.sin(pi*u);
    const notch=Math.abs(Math.sin(pi*3*u))**.74;
    const top=.119+.226*arch+.099*u;
    const bottom=-.132+.046*u+.081*notch;
    const lift=top+(bottom-top)*v;
    return [d*(u*.561+.018-.054*v-.035*notch*v*v),lift,
      -.058*u-.113*v+.121*arch*(.32+v)+side*(waffle?.024:.009)];
  };
  const tint=(u,v)=>waffle?shade(crumb,.89+.204*(1-v)+.071*Math.cos(u*12)):
    shade(u>.937||v<.14?cobalt:0x61b6f2,1+.31*v+.128*Math.sin(6*pi*u));
  sheet(m,(u,v)=>pos(u,v),n,6,tint,d>0);
  if(m.coarse!==2)sheet(m,(u,v)=>pos(u,v,-1),n,4,tint,d<0);
  for(const v of [0,1])piping(m,u=>pos(u,v,0),n,waffle?.036:.017,edge,6);
  piping(m,v=>pos(1,v,0),7,waffle?.031:.014,base);
  if(waffle){
    // Clip the raised lattice to the scalloped edge.
    for(const s of sides)for(let i=-2;i<=4;i++){
      const at=t=>i*.267+t*s*.55;
      const lo=Math.max(0,s>0?-at(0)/.55:(at(0)-1)/.55);
      const hi=Math.min(1,s>0?(1-at(0))/.55:at(0)/.55);
      if(hi-lo<.104)continue;
      for(const face of m.coarse?[1]:sides)piping(m,t=>{
        const v=lo+t*(hi-lo);
        return pos(at(v),v,face);
      },m.coarse?4:10,.017,s>0?butter:0xffb44b,5);
    }
  }else{
    for(let i=1;i<=3;i++){
      const j=i/3;
      piping(m,t=>pos(.331+(j-.331)*t,t),9,t=>.019-.014*t,ice,6);
    }
    m.curve([[.043*d,.16,0,.032,cobalt],[d*.163,.327,.019,.043,cobalt],
      [d*.323,.432,.019,.034,frost],[.429*d,.443,-.048,.001,ice]],8);
  }
}
function wing(m,d,waffle,t,hit){
  const cycle=t*(waffle?8.84:6.28);
  const beat=Math.sin(cycle);
  const sweep=.223+.182*Math.cos(cycle)+.317*hit;
  const roll=.238+beat*(waffle?.541:.436)-.253*hit;
  m.group(.127*d,.045,-.063,d*sweep,()=>rigid(m,
    'festive/airfoil/'+waffle+'/'+d,q=>scallop(q,d,waffle),m.coarse),1,-.23-.135*beat,d*roll);
}
function batEar(m,d){
  m.group(d*.154,.127,-.023,d*.413,()=>{
    m.lathe([[-.046,0,0,plum],[-.002,.082,.051,plum],[.091,.107,.053,berry],
      [.177,.078,.039,plum,.004,0,d*.018],[.256,.039,.028,berry,.017,0,d*.04],
      [.292,0,0,plum,.017,0,d*.059]],12,true,true);
    const form=(u,v)=>[d*(.042*v+(2*u-1)*.073*Math.sin(v*pi)**.72),
      .017+.228*v,.049+.017*Math.cos(2*u*pi)+.019*v];
    sheet(m,form,5,6,(u,v)=>v<.24?0xc74870:shade(blush,.822+.47*v),d<0);
  },1,-.166,-d*.294);
}
function head(m,bat){
  const c=bat?berry:sea;
  m.lathe([[-.198,0,0,bat?plum:pearl,.048],[-.173,.143,.132,bat?plum:pearl,.045],
    [-.117,.216,.194,bat?berry:pearl,.039],[-.042,.244,.219,c,.017],
    [.058,.229,.213,c],[.147,.188,.164,shade(c,1.126),-.012],
    [.196,.108,.096,c,-.028],[.218,0,0,c,-.036]],18,true,true);
  for(const d of sides){
    if(bat)batEar(m,d);
    else for(let j=0;j<4;j++){
      const y=.129-.063*j;
      m.curve([[d*.138,y,-.035,.049,sea],[d*.214,y+.013,-.09,.052,frost],
        [d*(.265+.023*j),y+.089-.042*j,-.179,.001,ice]],8);
    }
    m.group(.097*d,.017,.205,d*.404,()=>{
      eye(m,0,0,0,.062,false,bat?0xa85e2a:0x714cb5,d);
      cheek(m,.057*d,-.061,.002,.039);
    });
  }
  m.ellipsoid(0,-.08,.238,.061,.051,.018,dark,10,6);
  m.ellipsoid(0,-.099,.251,.039,.026,.012,blush,10,5);
  if(bat){
    m.ellipsoid(0,-.023,.241,.033,.021,.019,plum,10,5);
    for(const d of sides)m.frustum(.043*d,-.066,.253,.001,.013,.032,pearl,6);
  }
  m.group(0,.154,.166,0,()=>badge(m,0,0,0,bat?.087:.114,gold,5),1,-.451);
}
export function confectionFlier(m,p,bat){
  const {hit,t}=p,c=bat?plum:sea;
  const hover=.056*Math.sin(t*(bat?8.84:6.28)-.446);
  m.group(0,.557+hover-.178*hit,.269*hit,0,()=>{
    const hide=contour(m,[[-.371,0,-.108,-.108],[-.302,.096,-.168,.017],
      [-.199,.178,-.21,.087],[-.068,.196,-.207,.139],[.077,.175,-.168,.141],
      [.186,.139,-.119,.132],[.283,0,.033,.033]],c,
      {n:18,belly:pearl,bib:-.391,side:bat?berry:0x9cead9});
    for(const d of sides){
      wing(m,d,bat,t,hit);
      const x=d*(bat?.098:.119);
      m.curve([[x,-.084,-.144,.053,c],[x,-.19,-.249,.064,c],
        [x,-.234,-.317,.051,bat?berry:ice],[x,-.241,-.364,.001,c]],9);
      if(!bat){
        const y=-.134+.093*d*Math.sin(t*6);
        m.curve([[.144*d,-.01,.069,.055,c],[.192*d,y,.121,.047,c],
          [.188*d,y-.041,.201,.047,frost],[.182*d,y-.037,.254,.013,pearl]],9);
        for(let j=0;j<3;j++)rosette(m,hide,-.231+.077*j,d*(1.028+.305*(j%2)),.019,.118,ice);
      }
    }
    if(!bat){
      const x=.259*Math.sin(t*4.12),y=-.074+.123*Math.cos(t*4.12);
      m.curve([[0,-.064,-.245,.074,c],[x*.41,-.072,-.411,.062,c],
        [x,.032,-.563,.044,0x4caed7],[x,y,-.764,.021,cobalt]],9);
      m.group(x,y,-.764,.382*Math.sin(4*t),()=>{
        for(const s of sides)m.group(0,0,0,s<0?pi:0,()=>badge(m,0,0,.001,.154,s<0?frost:ice,7));
      },1,-.44,t*.7);
    }
    m.group(0,.139-.048*hit,.202+.083*hit,.08*Math.sin(t*3.12),()=>
      rigid(m,'festive/smile/'+bat,q=>head(q,bat),m.coarse),1,.121-.16*hit);
  },1,-.239+.621*hit,.072*Math.cos(t*3.76));
}
