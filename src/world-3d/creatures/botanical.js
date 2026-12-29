import {urn,fluting} from '../forms/traps.js';
import {nectar} from '../forms/canopy.js';
import {gardens,inflorescence} from '../forms/sprouts.js';
import {blade,whorl,trap} from './foliage.js';
import {vane,vaneTip} from './vanes.js';
import {streamer} from './vapours.js';
import { eye, cheek, smile, shade, dark, gold, pearl, sides } from './shapes.js';
import { bead } from '../../preview-3d/models/figure.js';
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
    const y=.041+.068*Math.max(0,w);
    m.curve([[0,h,0,.084,c],[x*.412,h*.761,z*.33,.094,shade(c,1.2)],
      [x*.685,h*.306,z*.668,.057,c],[x*.809,y+.048,z*.88+w*.069,.049,c],
      [x,y,z*1.172+w*.081,.026,shade(c,1.168)],[x+.036,y,z*1.233+w*.079,.003,c]],8);
    if(!m.coarse)m.curve([[x*.62,h*.368,z*.66,.038,c],[x*.699-.081,y+.101,z*.837,.031,c],
      [x*.811-.106,y-.009,z*.919,.018,shade(c,1.163)],[x*.876-.18,y,z,.002,wood]],6);
  }
}

function fig(m,p){
  const bark=0x6f402a;
  m.lathe([[-.241,0,0,bark],[-.187,.244,.216,wood],[-.033,.201,.189,bark,-.015],
    [.086,.222,.194,bark],[.198,.268,.242,wood,.002],[.264,.213,.187,wood],[.294,0,0]],14,true,true);
  // The face sits in the hollow between two living roots.
  m.lathe([[-.147,0,0,dark,.12],[-.126,.108,.043,dark,.161],[-.011,.176,.058,0x2a1b22,.179],
    [.101,.122,.054,dark,.162],[.164,0,0,dark,.179]],14,true);
  for(const d of sides){
    m.ellipsoid(d*.066,.01,.237,.021,.039,.012,0xffc644,10,6);
    for(let j=0;j<4;j++){
      const x=.126+j*.049,z=.223-.099*j;
      const u=.034*Math.cos(p.t*4.6+j);
      m.curve([[-x*d,.269,z-.051,.047,bark],[d*.062,.152,z,.056,0xc3894e],
        [d*x,.086,z+.027,.054,wood],[d*(x+.037),-.021,z,.049,bark],
        [d*(x-.018),-.123,z+.018,.037,wood],[d*(x+.052),-.207,z+u,.031,0xc39256],
        [d*(x+.106),-.229,z-.054,.006,bark]],8);
    }
    m.curve([[.168*d,.227,.063,.02,bark],[.31*d,.216,.109,.015,wood],[.329*d,.086,.169,.012,bark]],6);
    for(let j=0;j<3;j++){
      const f=.026*j;
      m.ellipsoid(d*(.307+f),.101+.041*(j%2),.171-.039*j,.041,.063,.043,j===0?0xb6262d:0xe84537,9,6);
    }
  }
  m.group(0,.22,0,.377,()=>whorl(m,8,.511,.169,0x50822d,-.061,.167,.031*p.step,true));
  m.group(0,.268,0,.426,()=>whorl(m,6,.356,.122,lime,.408,.394,.024*p.hit,true));
}
function bud(m,base,radius,top,c,tip){
  m.lathe([[base,0,0,shade(c,.732)],[base+.039,radius*.47,radius*.49,shade(c,.83)],
    [base+.103,radius*.868,radius*.791,c],[.012,radius,.261,c],[.093,radius*.917,.237,c],
    [top-.03,radius*.623,.148,tip],[top,0,0,tip]],16,true,true);
}

function bracts(m,p,ginger,lotus,c,petal){
  // The torch closes in upward tiers. The lotus opens outwards, and
  // the overlapping folds of the gardenia all turn the same way.
  const n=ginger?8:lotus?7:6;
  for(let row=0;row<3;row++)for(let j=0;j<n;j++){
    const a=j*6.283/n+.479*row;
    const atFront=Math.cos(a)>.644;
    const root=.173-.048*row;
    const y=(ginger?-.036:lotus?-.107:.036)+row*(ginger?.101:.067);
    const rise=ginger?.211:lotus?.269:.111;
    const tilt=ginger?.084:lotus?.691:.944;
    const spread=ginger?.095:.142;
    const tint=ginger?row?petal:0xe62a51:lotus?row?0xffabc8:petal:row?pearl:0xded6ff;
    if(!row&&atFront)continue;
    m.group(Math.sin(a)*root,y,Math.cos(a)*root,a,()=>{
      const q=atFront&&!ginger?.691:1;
      const w=spread*(1-.146*row);
      const turn=ginger?.027:lotus?.011:.093;
      const fan=tilt-.261*row+.138*p.hit;
      const bladeRows=[0,.19,.377,.59,.78,.953,1].map(t=>{
        const width=w*(Math.sin(Math.PI*t)**(ginger?.746:.368)+.014);
        const height=q*t*rise*(1+.107*row)+(!ginger&&!lotus?.044*Math.sin(t*Math.PI):0);
        const front=.064*Math.sin(t*2.661)+fan*t*.213;
        return sides.map(d=>[d*width+turn*t*t,height+d*turn*.201*t,front-.041*d*turn]);
      });
      vane(m,bladeRows,tint,ginger?0xa01731:lotus?0xc84083:0xd6b5c1,
        {camber:ginger?.031:-.044,vein:shade(tint,1.227)});
    });
  }
  if(lotus)for(let i=-2;i<=2;i++){
    const y=.239-.011*i*i;
    m.rod(.037*i,.141,.073,.059*i,y,.139,.01,0xe9a125,5);
    bead(m,.059*i,y,.141,.027,gold);
  }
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
    m.group(0,.074,0,.174,()=>whorl(m,6,.451,.207,0x428552,.114,.112,.083*hit,true));
    for(let j=0;j<5;j++) bead(m,.23*Math.sin(t*3+j*1.26),h-.253+.08*Math.cos(j+t*4),.23*Math.cos(t*3+j*1.26),.027,pearl);
  }
  if(violet||wisp||vine)for(let i=-2;i<=2;i++){
    const x=.117*i;
    const q=.071*Math.sin(t*4.181+i),z=.043+.073*Math.sin(i*1.168);
    if(wisp){
      streamer(m,p,[[x,h-.124,z,.051],[x+q,h-.217,z+.034,.093],
        [x-.079,h-.373+.021*i,z,.057],[x+.019,h-.471+.033*i*i,z+.018,.032],
        [x+.109,h-.414,z+.058,.001]],0x57ade8,0x3448a7,i*.789);
    }else{
      const root=violet?0x653a8d:0x407931;
      m.curve([[x,h-.12,z,.034,c],[x+q,h-.247,z,.044,root],
        [x-.51*q,h-.308,z+.051,.031,violet?petal:lime],[x+.031,h-.413,z+.084,.023,root],
        [x+.079,h-.439,z+.11,.014,root],[x+.114,h-.381,z+.136,.002,c]],7);
    }
  }
  if(ixora) for(const d of sides) {
    const y=.061+Math.max(0,d*step*.13);
    const z=-step*d*.208;
    m.curve([[0,h-.098,0,.061,green],[.092*d,h-.212,z*.433,.056,lime],
      [.168*d,y+.109,z,.049,green],[.154*d,y,z,.071,wood],
      [.167*d,y+.02,z+.133,.063,shade(wood,1.247)],[.178*d,y+.052,z+.169,.009,wood]],8);
  }
  m.group(0,h,.255*hit,.054*Math.sin(t*2),()=>{
    if(tree){fig(m,p);gardens(m,p);return;}
    m.group(0,-.228,0,.434,()=>whorl(m,wisp?5:violet?8:7,cloud?.379:.452,.177,
      cloud?0xec83a2:wisp?0x6b9b72:0x6caa31,cloud?.133:.027,wisp?.062:.094,-.061*hit,true));
    bud(m,-.224,red?.253:.281,red?.312:.238,c,petal);
    if(vine||violet)inflorescence(m,p,petal);
    else if(wisp||red||cloud)bracts(m,p,red,cloud,c,petal);
    else{
      const n=ixora?10:vine?4:6;
      for(let j=0;j<=n;j++){
        const a=6.283*j/n,r=j===n?0:.241;
        const x=r*Math.sin(a),z=r*Math.cos(a);
        const top=j===n?.339:.201+.051*(j%2)-(ixora?.051*Math.cos(a):0);
        m.curve([[.53*x,.062,.56*z,.025,green],[.939*x,top-.074,.921*z,.019,lime],
          [x,top,z,.012,green]],6);
        m.group(x,top,z,a,()=>{
          blossom(m,0,0,0,ixora?.147:.138,j%2?petal:shade(petal,1.216),gold,ixora?4:5);
          for(let k=-1;k<=1;k++)bead(m,.031*k,.038+.018*(k%2),0,.016,gold);
        },1,j===n?-.524:.184);
      }
    }
    if(cloud){
      for(const d of sides){
        const x=.102*d;
        m.curve([[x-.047,.046,.248,.008,dark],[x,.067,.249,.014,dark],[x+.047,.046,.242,.008,dark]],6);
        cheek(m,d*.149,-.012,.229,.034);
      }
      smile(m,0,-.029,.262,.048);
    }else if(violet||vine){
      for(const d of sides){
        eye(m,d*.11,.06,.239,.042,false,0x784897);
        cheek(m,d*.145,.006,.23,.037);
      }
      smile(m,0,.009,.268,.053);
    }else{
      grin(m,.116,.065,.238,wisp?.044:.047,red);
    }
    if(vine)for(const d of sides) {
      m.curve([[.139*d,-.147,0,.039,green],[.311*d,-.133,.136,.035,lime],[d*.412,.059,.174+hit*.264,.027,green],
        [d*.389,.127,.192+hit*.268,.022,lime],[d*.337,.101,.19+hit*.274,.016,green],[d*.357,.061,.208+hit*.274,.004,lime]],7);
      vaneTip(m,[d*.371,-.062,.153+hit*.231],[d*.463,.016,.111+hit*.212],
        [d*.547,.122,.063+hit*.206],[d*.033,.037,.012],lime,green);
    }
  },1,.18*hit,step*.134);
}

export function jug(m,p) {
  const {key,t,hit}=p, lure=key==='perfume_pitcher';
  const c=lure?0xb43258:0xe54148,lip=lure?0xe87d56:0xffc12d;
  const plan=urn(p),{width,cap,roll,angle,shoulder,mode}=plan;
  const y=.313+.029*Math.sin(t*4+mode)+.041*Math.abs(p.step);
  m.group(0,.088,0,0,()=>whorl(m,lure?9:5+mode,.49+.017*mode,.158,green,.078+mode*.038,.116,.07*hit,true));
  m.group(0,y,.169*hit,0,()=>{
    gardens(m,p);
    m.lathe([[-.19,0,0,c],[-.146,.172,.154,shade(c,.711),-.017],
      [-.07,.242*width,.21,c],[.049,.275*width,.243,c],[.148,.245*width,.235,c],[.218,shoulder,lure?.152:.193,c],
      [.311,.219,.191,shade(c,1.258)],[.372,.286,.263,c],[.39,.264,.249,lip],
      [.391,.235,.22,0x6f233e],[.193,.137,.123,dark],[.128,0,0]],18,true,true);
    for(const d of sides) {
      m.curve([[.167*d,.013,-.081,.034,green],[d*.314,.032,.006,.039,lime],
        [d*.39,.141,.021,.032,green],[d*.396,.251,.006,.024,lime],
        [d*.347,.266,.013,.017,green],[d*.333,.223,.03,.004,lime]],7);
      if(lure){
        for(let i=0;i<7;i++){
          const h=.089+.081*Math.sin(i*2.412),a=d*(.909+i*.282);
          m.ellipsoid(.242*Math.sin(a),h,.232*Math.cos(a),.024,.031,.019,i%2?gold:0xf57344,7,4);
        }
        m.group(.113*d,.046,-.116,d*2.671,()=>blade(m,.47,.087,.237,lime,d*.037),1,-.778);
      }
    }
    fluting(m,p,plan,lip,c);
    grin(m,.104*width,.118,.221,.048,lure);
    trap(m,lip,c,dark,(-angle+.093*Math.cos(t*3+mode))*(1-hit),false,cap);
  },1,.357*hit,roll*(1-hit));
}

export function dryad(m,p) {
  const {hit,t,key}=p, fern=key==='casuarina_dryad', hair=fern?0x66a735:0x9375b3;
  const y=.433+.073*Math.sin(t*3);
  m.group(0,y,.173*hit,0,()=>{
    gardens(m,p);
    m.lathe([[-.294,0,0,green,-.276,0,-.105],[-.206,.134,.106,hair,-.121],
      [-.092,.136,.111,green,-.019],[.008,.092,.085,0x577f31],
      [.093,.104,.128,hair],[.149,.117,.103,0x6d9c23],
      [.176,.076,.073,0xf4cb92],[.214,.069,.068,0xffe2ac],[.239,0,0,0xffcc93]],14,true,true);
    for(let j=0;j<9;j++){
      const a=j*.698,tone=j%2?hair:shade(hair,.766);
      const v=Math.sin(a),w=Math.cos(a);
      const lag=.073*Math.sin(t*3.341+j);
      streamer(m,p,[[v*.074,.039,w*.073,.024],[v*.139,-.096,w*.118-.047,.082],
        [v*.166+lag,-.159,w*.141-.162,.061],[v*.229+lag,-.299,w*.126-.277,.043],
        [v*.354,-.236+lag,w*.157-.339,.002]],tone,fern?0x3c722a:0x644278,j,[v,.24,w]);
    }
    for(const d of sides) {
      const tip=[d*.354,.092+.061*d*Math.sin(t*3),.237*hit];
      m.curve([[d*.071,.137,0,.049,green],[d*.162,.139,.021,.037,0xffd598],
        [d*.219,.061,.072*hit,.027,0xf5bd7c],[d*.273,.076,.177*hit,.032,0xffdeb3],
        [d*.321,.081+.049*d*Math.sin(t*3),.214*hit,.018,0xf7c686],[...tip,.029,0xffdc9d]],8);
      for(let j=0;j<3;j++)m.curve([[...tip,.013,0xffd699],
        [tip[0]+.029*d,tip[1]+.008+.017*(j-1),tip[2]+j*.014,.013,0xffcb8a],
        [tip[0]+.054*d,tip[1]+.012*j,tip[2]+.02*j,.004,0xffdc9d]],5);
      vaneTip(m,[.056*d,.154,0],[.124*d,.17,.037],[.204*d,.12,-.03],[d*.014,.034,.018],hair,green);
      vaneTip(m,[.143*d,.293,.031],[.231*d,.331,.053],[.304*d,.409,-.05],
        [.016*d,.032,-.01],0xffc67a,0xbe6444);
    }
    m.lathe([[.167,0,0,0xffbd70,.086],[.201,.121,.122,0xffce86,.061],
      [.277,.207,.17,0xffda9f,.033],[.353,.21,.193,0xffd391,.014],[.413,.195,.187,0xffdf9e],
      [.493,.127,.131,0xffdc9c],[.514,0,0,hair]],17,true,true);
    grin(m,.096,.318,.192,.039);
    m.lathe([[.347,.192,.177,hair,-.047],[.413,.237,.229,hair,-.048],
      [.492,.219,.195,shade(hair,1.241),-.049],[.558,.132,.133,hair,-.058],
      [.58,0,0,hair,-.064]],14,true,true);
    for(let j=0;j<14;j++){
      const a=.449*j,d=Math.sin(a),v=Math.cos(a),rear=v<.426,wind=.054*Math.sin(t*3.53+j);
      const base=j%3===0?shade(hair,.872):hair;
      const h=rear?.122+.09*wind:.38;
      streamer(m,p,[[0,.527,-.052,.055],[.161*d,.533,.131*v-.031,.099],
        [.214*d-.067,.448,.209*v,.071],[.268*d-.128,h+.046,.26*v-.046,.056],
        [.31*d-.194-wind,h+.012+j%3*.029,.374*v-.094,.001]],base,shade(hair,.651),a,[d,.489,v]);
    }
    if(!fern){
      for(const d of sides)nectar(m,p,d,hair);
    }else for(let i=0;i<2;i++){
      m.group(-.269,.224-i*.119,.047-i*.144,0,()=>{
        m.lathe([[-.071,0,0,wood],[-.043,.036,.037,0xbd8526],[.013,.052,.051,wood],
          [.069,.024,.024,0xc87e27],[.112,0,0,hair]],9,true);
        for(let j=0;j<7;j++)bead(m,.039*Math.sin(j*2.4),.051-.015*j,.036*Math.cos(j*2.4),.018,j%2?wood:gold);
      },1,.521,-.332);
    }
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
