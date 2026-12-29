import {reefBack} from './intertidal.js';
import {shoreDress} from './shoreline.js';
import {lobsterTail} from './uropods.js';
import {sideRidge} from '../creatures/tideline.js';
import {sting as segments} from '../creatures/arachnids.js';
import {joint,shade,sides,gold,gleam,brass,cream,dark,ice,loop,bead} from './forms.js';
import {sculpture,frown,blush,gaze,ink,rouge} from './finish.js';
import {cape,trim,cobalt,glaze,juice} from './reef.js';
import {mudVent,circlet} from './estuary.js';
import {pincer} from './pincer.js';
import {carapace} from '../creatures/carapace.js';
import {mantle,walkingLeg} from '../creatures/shellwork.js';

const shore={
  my_slipway_lobster:{long:1,twin:1,coil:1},
  my_tidal_admiral:{admiral:1,twin:1},
  id_ropecutter:{long:1,shear:1,twin:1},
  chilli_crab:{hot:1},
  kelong_king_crab:{net:1},
  sand_scorpion_king:{sand:1},
  bakau_mud_lobster:{mud:1,long:1},
  sergeant_ketam:{cap:1,twin:1},
  porcelain_tide_queen:{queen:1},
  pearl_pincer:{pearls:1},
  coral_outrigger:{coral:1,twin:1},
  kelp_cavalier:{kelp:1,twin:1},
};
function claws(m,p,s,d,y) {
  const c=p.c;
  const pace=p.step*d;
  for(let i=0;i<4;i++){
    const phase=i%2===0?1:-1;
    const x=.249+.082*Math.sin(.937*i);
    const z=.221-.151*i,ankle=z+.113*phase*pace+.19*z;
    const h=Math.max(0,phase*pace)*.081;
    const spread=p.form?.lair?0:s.sand?.068:s.net?.046:s.queen?.022:s.long?-.018:s.cap?.016:s.coral?.08:0;
    const kx=x+.131+spread+.027*Math.sin(i+1);
    const foot=x+.19+spread+.046*Math.sin(i*1.811);
    const height=.207+.019*i+.041*phase*p.step;
    const tone=s.cap?gold:s.queen?glaze:s.mud?0xba5121:c;
    if(!m.coarse)walkingLeg(m,s,d,[x*d,y-.083,z*.693],[kx*d,height,z],
      [(foot+.022)*d,.158+h,ankle],[(foot-.046)*d,.012+h,ankle+.03],tone);
    else m.curve([[x*d,y-.083,z*.693,.066,shade(tone,.713)],[kx*d,height,z,.067,tone],
      [(foot+.022)*d,.158+h,ankle,.056,tone],[foot*d,.071+h,ankle+.016,.034,shade(tone,.889)],
      [(foot-.046)*d,.012+h,ankle+.03,.003,s.kelp||s.queen?gold:tone]],9);
    m.ellipsoid(kx*d,height,z,.068,.063,.067,s.queen?cobalt:s.cap?juice:tone,9,6);
    if(s.queen||s.kelp||s.pearls||s.coral)bead(m,(kx+.057)*d,height+.016,z,.041,s.pearls?ice:gold);
  }
}
function body(m,p,s,broken){
  const {c}=p;
  const col=s.queen?glaze:s.cap?gold:s.sand?0xffbe31:c;
  const face=s.kelp?0x98b653:s.queen?0xe48848:s.cap?0xffd463:s.long?shade(c,1.21):shade(col,1.057);
  carapace(m,col,face,s.long?0xe57b55:0xffd9a4,{broken,spots:s.net||s.long||s.mud,tall:true});
  if(!m.coarse)mantle(m,col,broken,s.net||s.mud||s.long||s.coral);
  if(!broken){
    const serrations=s.mud?6:s.long?5:s.cap?2:s.net?3:s.hot?4:s.queen?6:5;
    const w=s.admiral?.101:s.kelp?.132:s.net?.139:s.hot?.094:s.mud?.056:s.pearls?.066:.054;
    for(const d of sides)sideRidge(m,{},d,col,s.coral?gold:s.queen?cobalt:s.shear?0xef4194:p.k,serrations,w);
  }
  const sailor=s.coral||s.pearls;
  if(sailor)circlet(m,s);
  for(const d of sides) {
    if(sailor){
      m.curve([[.131*d,.089,.283,.046,face],[.137*d,.142,.329,.049,face],
        [.14*d,.155,.369,.043,face]],9);
      gaze(m,.14*d,.155,.38,.042,0,ink,.179,.952);
    }
    else if(s.cap||s.queen){
      m.ellipsoid(d*.129,.139,.266,.091,.11,.077,brass,11,7);
      m.ellipsoid(d*.129,.132,.28,.081,.089,.075,s.cap?cream:gold,10,6);
      gaze(m,d*.134,.126,.341,.049,s.cap?.46:.836,ink,.257);
    }else gaze(m,d*.132,.074,.349,s.hot||s.net?.046:.041,.797,ink,.388,.927);
    if(!broken&&s.pearls){
      m.ellipsoid(.289*d,.017,.251,.076,.044,.067,0x7bb0be,9,5);
      loop(m,.29*d,.039,.301,.043,.038,.007,cream,8);
    }
    if(!broken&&s.queen)for(let i=0;i<3;i++){
      const x=d*(.217+.047*i);
      m.ellipsoid(x,.016-.031*i,.283-.044*i,.04,.039,.031,cobalt,7,5);
      bead(m,x,.029-.031*i,.31-.044*i,.013,glaze);
    }
    if(!s.queen&&!sailor)blush(m,.187*d,.002,.332,s.net||s.hot?.047:.041,.619,s.hot||s.net?0xff7992:rouge);
    if(!m.coarse&&s.pearls) {
      m.curve([[d*.083,.183,.348,.014,brass],[d*.169,.228,.317,.022,gold],[d*.25,.219,.173,.002,brass]],7);
    }
  }
  if(s.cap||s.long){
    m.ellipsoid(0,-.019,.379,.088,.057,.019,dark,13,8);
    m.ellipsoid(0,.023,.398,.091,.024,.011,face,10,5);
    m.ellipsoid(0,-.047,.392,.056,.028,.011,rouge,11,6);
  }else if(!sailor)frown(m,0,-.026,.392,.077);
  if(broken){
    m.curve([[-.018,.284,-.044,.006,dark],[-.06,.258,.111,.012,ink],
      [-.019,.232,.129,.01,dark],[-.11,.202,.217,.004,ink]],6);
  }
  if(!broken&&(s.coil||s.shear||s.admiral)){
    for(const d of sides){
      if(s.coil) {
        for(let j=0;j<3;j++){
          m.curve([[d*.382,.119,-.159,.022,0x178595],[d*(.381-.018*j),-.061+j*.022,.176,.027,0x1db5be],
            [d*.217,-.113+j*.021,.312,.029,0x31bcc3],[d*.021,-.123+.018*j,.36,.023,0x69ebdf]],8);
        }
        loop(m,d*.071,-.138,.391,.068,.054,.023,0x329da8,11);
        m.curve([[0,-.122,.399,.017,0x238e96],[d*.067,-.204,.371,.031,0x58d6dc],
          [d*.141,-.221,.336,.024,0x2da4b7]],8);
      }
      if(s.shear)for(let j=0;j<4;j++){
        m.group(d*(.103+.054*j),.209-.044*j,-.061*j,0,()=>{
          m.sweep([[0,0,-.01,.053,gold],[0,.09,.043,.041,[0xff4249,0xee6741,0xed4baf,0x712abc][j]],
            [0,.149,.086,.001,cream]],6);
        },1,-.816,-.61*d);
      }
      if(s.admiral){
        m.ellipsoid(.309*d,.138,.069,.159,.056,.108,gold,12,6);
        for(let j=-2;j<=2;j++)m.rod(d*(.323+.048*j),.149,.151,d*(.323+.053*j),.033,.187,.017,j%2?brass:gold,6);
        for(let j=0;j<3;j++)m.ellipsoid(d*.043,-.071-.043*j,.376-.013*j,.079,.031,.038,cream,10,6);
      }
    }
  }
  cape(m,p,s,broken);
}
function whistle(m,p,y){
  const z=.364+.017*p.beat+.071*p.drive;
  for(const d of sides)m.curve([[d*.303,y+.041,.117,.016,brass],[d*.274,y-.083,.277,.014,dark],
    [d*.164,y-.112,.349,.013,brass],[.042,y-.136,z,.011,dark]],7);
  m.group(.047,y-.147,z,0,()=>{
    loop(m,0,.018,0,.026,.026,.009,brass,10);
    m.block(0,-.026,0,.081,.069,.079,gold,.012);
    m.block(0,-.073,0,.062,.047,.037,gleam,.006);
    m.block(0,-.027,.04,.043,.019,.006,ink,.002);
  },1,-.117-p.drive*.521,.147+.193*p.beat);
}
function feelers(m,p,s,y) {
  for(const d of sides){
    const movement=p.beat*d*.093;
    if(s.mud){
      m.curve([[d*.035,y+.117,.306,.019,0x8c3c24],[d*.089,y+.361,.271,.017,p.c],
        [d*.225,y+.514,.182+movement,.014,0xeb7731],[d*.396,y+.507+movement,.141,.011,p.c],
        [d*.482,y+.402+movement,.132,.004,0x833627]],8);
      continue;
    }
    m.curve([[.066*d,y+.163,.127,.019,brass],[.171*d,y+.332,.197,.016,p.c],
      [.318*d,y+.373,.168+movement,.014,shade(p.c,1.316)],[.41*d,y+.319+movement,.082,.011,p.c],
      [.453*d,y+.193+movement,.018,.006,p.k]],8);
  }
  if(s.shear||s.coil)for(const d of sides){
    const c=s.shear?0x9a115b:0x871e35;
    const tip=s.shear?0xff44a8:0xfd8058;
    m.curve([[d*.072,y+.132,.186,.021,c],[d*.208,y+.369,.211,.014,c],
      [d*.432,y+.504,.106,.011,tip],[d*.616,y+.497+.083*p.beat,-.073,.003,tip]],6);
    for(let i=0;i<3;i++){
      const col=s.shear?[0xfdb829,0xc2146e,0x77dddc][i]:i%2?0x178c96:0xe2381c;
      m.curve([[d*.18,y-.061,.213,.034,col],[d*(.186+.062*i),y-.163,.293,.042,col],
        [d*(.239+.081*i),y-.227,.372,.019,col],[d*(.303+.091*i),y-.181,.426,.001,cream]],8);
    }
  }
  if(s.mud)mudVent(m,p,y);
}
// A single armoured root branches above the back. Both tips belong to
// the tail target and break away together. Wind-up separates the barbs
// before their arcs converge just in front of the crown.
function splitSting(m,p,y){
  const hit=p.drive,draw=p.prep;
  const end=y+.765-.252*hit+.096*draw,reach=.099+.622*hit-.099*draw;
  const gap=.226-.148*hit+.123*draw;
  joint(m,p,2,0,end,reach,.249,chip=>{
    for(const d of sides){
      const sway=.028*p.beat*d;
      const path=[
        [0,y,-.233],[d*.126,y+.067,-.376],
        [d*.245,y+.212,-.437+.044*hit],[d*.326,y+.419,-.384+.192*hit],
        [d*.384,y+.626+sway,-.296+.361*hit],
        [d*.391,y+.767+sway,-.131+.423*hit],
        [d*(gap+.067),end+.112,reach-.091],[d*gap,end+sway,reach]
      ];
      if(chip)path.splice(-3);
      for(let j=2;j<path.length-1;j++){
        const [x,h,z]=path[j];
        m.sweep([[x,h,z,.041,0x914823],[x+.091*d,h+.057,z,.033,0xe78b28],
          [x+.153*d,h+.133,z+.034,.002,cream]],7);
      }
      segments(m,path,0xc96c18,0xffc746,.967,chip);
    }
  });
}
function sting(m,p,y){
  if(p.form?.lair)return splitSting(m,p,y);
  // Keep the telson outboard of the crown before the strike. The tail
  // uncurls from the base, so the distal joints cover the most ground.
  const swing=p.drive,draw=p.prep;
  const x=-.351+.029*p.beat;
  const tip=[x+.175*swing,y+.593-.198*swing+.028*draw,.147+.534*swing-.131*draw];
  joint(m,p,2,...tip,.133,chip=>{
    const path=[[0,y,-.175],[-.166,y+.039,-.374],
      [-.311,y+.162,-.421+.043*swing],[-.438,y+.356,-.379+.14*swing],
      [-.512,y+.563,-.257+.263*swing],[-.497+.07*swing,y+.678,-.111+.394*swing-.044*draw],
      [x-.063+.126*swing,y+.682-.049*swing,.024+.482*swing-.064*draw],tip];
    if(chip)path.splice(-3);
    segments(m,path,0xc96c18,0xffc746,1.216,chip);
  });
}
export function crustacean(m,p) {
  const s=shore[p.key];
  const y=.329+.018*p.beat+.048*Math.abs(p.step)-.043*p.prep;
  for(const side of sides)claws(m,p,s,side,y);
  if(s.sand)sting(m,p,y);
  m.group(.027*p.step,y,.059*p.drive,.129*p.step,()=>{
    shoreDress(m,p,s);
    reefBack(m,p,s);
    joint(m,p,0,0,.157,.008,.216,chip=>sculpture(m,p.key+'/armour/'+p.c+'/'+chip,q=>body(q,p,s,chip)));
    if(s.hot||s.net||s.queen||s.pearls){
      const a=s.pearls?-.108:s.queen?.149:.296;
      joint(m,p,2,0,a,s.pearls?.386:.131,.153,chip=>sculpture(m,p.key+'/cap/'+chip,q=>{
        if(s.queen)q.group(0,.151,-.013,0,()=>trim(q,p,s,chip),1,-.121);
        else trim(q,p,s,chip);
      }));
    }
  },1,.069*p.drive,-.045*p.step);
  for(const d of sides)pincer(m,p,s,d,y);
  if(s.cap)whistle(m,p,y);
  if(s.long){
    feelers(m,p,s,y);
    m.group(0,y,0,0,()=>lobsterTail(m,p,s));
  }
}
