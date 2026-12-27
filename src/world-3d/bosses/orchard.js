import {fruit} from './husk.js';
import {critter} from './hare.js';
import {alpha} from './macaque.js';
import { rig, joint, anchor, bead, badge, eyes, toe, crown, shade, spike, arc, gem, leaf, rosette, blossom,
  dark, red, brass, gold, pearl, gleam, wood, cream, moss, pink, teal, slate, ice, sides } from './forms.js';

function branch(m,p,d,c,snapped) {
  const rain=p.key==='rain_tree_stag', sun=p.key==='sunwheel_stag', star=p.key==='parade_aurora';
  const path=[[d*.122,.177,.014,.053,c],[d*.263,.317,.029,.045,c],[d*.357,.414,.017,.038,c],
    [d*.342,.538,-.032,.019,c]];
  if(snapped&&d>0) path.splice(2);
  m.sweep(path,7);
  if(!snapped||d<0) for(let i=0;i<2;i++) {
    const x=(.205+i*.262)*d;
    m.sweep([[d*.31,.364,.021,.032,c],[x,.414,.006,.026,c],[x+.042*d,.517,.013,.014,c]],6);
    if(rain) {
      m.ellipsoid(x,.521,.018,.156,.083,.121,i?0x58892c:0x7aaf38,8,5);
      m.ellipsoid(x+.061,.552,.063,.077,.049,.061,0xa1d349,7,4);
    } else if(star||sun) gem(m,x,.491,.025,.049,star?ice:gold);
    else for(const a of sides)leaf(m,x,.45,.017,a*1.2,.129,moss,.747);
  }
}
function hoof(m,p) {
  const {key,t,step,drive,prep,c,k,accent,beat}=p;
  const elk=/stag|monarch|aurora/.test(key), boar=/boar|tusk/.test(key),buff=!elk&&!boar;
  const rock=key==='granite_tusker',wheat=key==='sorghum_tusk',grass=key==='coney_behemoth';
  const festival=key==='parade_aurora',sun=key==='sunwheel_stag';
  const y=(elk?.48:.373)+.041*Math.abs(step);
  for(const d of sides) for(const a of sides) {
    const stride=d*a*step,ankle=[.192*d,.082+Math.max(0,stride)*.112+(d<0&&a>0?prep*.111:0),.245*a+stride*.153-.024];
    const f=chipped=>{
      m.rod(.183*d,y,.2*a,...ankle,elk?.062:.083,c);
      m.frustum(...ankle,chipped?.069:.096,.074,.137,chipped?dark:k,7);
      if(festival) m.frustum(ankle[0],ankle[1]+.083,ankle[2],.087,.094,.055,teal,7);
    };
    if(d<0&&elk&&a===1) joint(m,p,1,...ankle,.104,f);
    else if(d>0&&buff&&a===-1) joint(m,p,2,...ankle,.137,f);
    else f(false);
  }
  joint(m,p,0,-.124,y+.192,-.082,.191,chipped=>{
    m.ellipsoid(0,y,-.091,elk?.253:.329,elk?.231:.311,.418,c,11,7);
    if(rock) {
      for(let j=-1;j<=1;j++)for(let i=-2;i<=1;i++){
        if(chipped&&i===0&&j<1) continue;
        const z=.163*i,x=.198*j,h=y+.225-.092*Math.abs(j)-i*i*.014;
        m.ellipsoid(x,h,z,.181,.154,.173,i%2?slate:c,6,4);
        if(i<1&&j===0)spike(m,x,h+.076,z,.108,.248+i*.027,ice,-.333);
      }
    } else if(boar||grass) {
      for(let i=-2;i<=1;i++) {
        if (chipped&&i===0)continue;
        const z=.151*i,h=y+.271-i*i*.019;
        if(grass) rosette(m,0,h,z,.223,0x648527,5,.56);
        else spike(m,0,h,z,.136,.196,wheat?gold:k,-.735);
      }
    } else if(festival){
      m.sweep([[0,y+.171,.096,.132,teal],[-.089,y+.241,-.184,.163,0x327ac4],[-.146,y+.172,-.493,.168,0x663c98],[-.081,y+.237,-.686,.066,pink]],8);
      badge(m,0,y+.209,-.027,.079,pearl);
    } else for(const d of sides) for(let j=0;j<4;j++) bead(m,d*.201,y+.115+.036*(j%2),-.371+j*.113,.046,accent);
  });
  m.rod(0,y+.01,-.394,Math.sin(t*4)*.114,y+.196,-.542,.033,k,6);
  const ny=y+(elk?.389:buff?.237:.142)-.132*(prep+drive);
  m.rod(0,y,.161,0,ny,.253,elk?.129:.178,c,8);
  m.group(0,ny,.297+drive*.221,step*.121,()=>{
    m.ellipsoid(0,0,.019,elk?.24:.297,elk?.232:.274,.266,c,11,7);
    for(const d of sides) {
      m.ellipsoid(d*.213,.124,-.008,.084,.119,.064,c,7,5);
      m.ellipsoid(d*.221,.154,.026,.058,.079,.045,pink,7,4);
    }
    eyes(m,.128,.051,.226,.046,!festival);
    if(boar) {
      if(wheat) joint(m,p,2,-.24,.169,-.027,.143,chipped=>{
        for(let j=0;j<13;j++) m.group(0,0,0,0,()=>{
          if(!chipped||j%3!==0) m.ellipsoid(0,.279,-.047,.072,.131,.091,j%2?brass:gold,7,5);
        },1,-.331,j*.483);
      });
      joint(m,p,1,-.216,-.079,.331,.117,chipped=>{
        for(const d of sides) m.sweep([[d*.126,-.149,.187,.064,pearl],[d*.215,-.106,.313,.048,rock?ice:pearl],
          [d*.25,chipped&&d<0?-.056:.071,.391,.005,rock?ice:cream]],8);
      });
    }
    const snout=chipped=>{
      const z=.286;
      m.ellipsoid(0,-.061,z,boar?.153:.146,.105,.103,boar?chipped?0xce7465:pink:buff?shade(c,1.236):pearl,10,6);
      for (const d of sides) bead(m,.057*d,-.044,z+.089,.027,dark);
    };
    if(boar&&!wheat)joint(m,p,2,0,-.066,.346,.115,snout);
    else if(grass)joint(m,p,1,0,-.063,.333,.111,snout);
    else snout(false);
    if (elk) joint(m,p,2,.289,.37,.012,.172,chipped=>{
      for(const d of sides) branch(m,p,d,festival||sun?gold:wood,chipped);
      if(sun&&!chipped)arc(m,0,.326,-.025,.287,gold,16);
    });
    if (buff) joint(m,p,grass?0:1,.307,.207,.013,.182,chipped=>{
      for(const d of sides) {
        const end=chipped&&d>0;
        const horn=[[.14*d,.133,-.091,.091,k],[.312*d,.141,-.017,.086,k],[.441*d,.202,.041,.057,pearl]];
        if(!end) horn.push([.488*d,.302,.035,.029,pearl],[.378*d,.382,.024,.002,dark]);
        m.sweep(horn,8);
        if(grass) leaf(m,.347*d,.211,.044,d*1.041,.221,0x759c3e,.549);
      }
    });
    if(festival)gem(m,0,.173,.201,.084,ice);
    if(wheat||key==='boar_king'||key==='meranti_monarch'||key==='kranji_buffalo_king')crown(m,0,.281,.036,.138, gold,accent);
  },1,.166*prep-.224*drive+.044*beat);
}

export const orchardBosses={
  boar_king:rig(hoof,.998,.999,0xb46539,0x643335,red),
  granite_tusker:rig(hoof,1.138,1.047,0x5c5463,0x875757,ice),
  sorghum_tusk:rig(hoof,1.014,1.03,0x985126,0xb15a25,ice),
  coney_behemoth:rig(hoof,1.124,1.038,0x975635,0x835733,moss),
  kranji_buffalo_king:rig(hoof,1.141,1.064,0x514241,0x895336,gold),
  sunwheel_stag:rig(hoof,1.147,1.458,0xce8649,0x81532d,gold),
  meranti_monarch:rig(hoof,1.112,1.501,0xb7764b,0x684026,0xede46d),
  parade_aurora:rig(hoof,1.143,1.465,0xffefdc,0x5b528a,0x34dab8),
  rain_tree_stag:rig(hoof,1.24,1.538,0x98b968,0x593625,cream),
  durian_behemoth:rig(fruit,1.188,1.204,0x639229,0xc8c83a,gold),
  jade_moon_hare:rig(critter,.871,1.267,0xfff5cd,0xc2eb9c,0x4a8941),
  harvest_moon:rig(critter,.897,1.249,0xffddb0,0xe79d52,0xd57134),
  ricecake_regent:rig(critter,.884,1.272,0xef9fad,0xbe78a6,0x87426f),
  datin_berang:rig(critter,.917,.994,0xad6744,0xd2884c),
  macaque_alpha:alpha,
};
