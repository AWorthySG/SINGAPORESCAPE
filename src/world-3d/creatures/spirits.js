import {firefly,kerisSpirit} from '../forms/firefly.js';
import {weather} from '../forms/weather.js';
import {tide} from '../forms/tideSpirits.js';
import {jinn,kuning} from '../forms/haze.js';
import {pocong,kumKum} from '../forms/veil.js';
import {bunian} from '../forms/groveSpirit.js';
import {duyung} from '../forms/shellSpirit.js';
import {pontianak,langsuir} from '../forms/nightSpirits.js';
import {riftThief} from '../forms/toyols.js';
import {polong,jembalang} from './familiars.js';
import {jenglot} from '../forms/jenglot.js';
import {tatters,whisper} from '../forms/haunts.js';
// Folklore spirits. Loops trail the body and catch up with each lunge.
// All accessories follow their owner's local frame, including from behind.
import {apparition} from '../forms/fireflight.js';
import {streamingBody,rainWing} from './vapours.js';
import {blackwater} from './blackwater.js';
import { wisps } from './folklore.js';
import { eye, smile, cheek, pearl, dark, gold, sides, shade } from './shapes.js';
import { badge, bead } from '../../preview-3d/models/figure.js';
import { rosette, blossom } from '../field/details.js';
import { prowler } from './forest.js';
import {pelesit} from '../forms/bottles.js';
const ice=0x6de8f8,bronze=0xd78b26;

const flameTone={
  penanggal:0xe64453,hantu_raya:0x8549c7,puddle_wisp:0x36bcfb,typhoon_wisp:0x6295ed,
  mist_nozzle_sprite:0x65d4e2,signal_box_ghost:0xff842a,star_syrup_wisp:0xf96ca9,
  paper_lantern_wisp:0xff923a,rainwindow_spirit:0x553077,keris_spirit:0xe58a39,
  minyak_shade:0x331837,kunang_kunang:0x9bdf2b,hantu_air:0x25b1a8,hantu_laut:0x2e73b5,
  will_o_wisp:0x65dcf3, violet_whisper:0xb083d6, jinn:0x7453ae,
};
function face(m,z,y,x,r,angry,glow,closed=false) {
  for (const d of sides) {
    if (glow) {
      m.ellipsoid(x*d,y,z,r*1.146,r*.934,r*.531,glow,7,4);
      bead(m,x*d,y,z+.033,r*.531,pearl);
    } else if(closed) {
      m.rod(x*d-r,y,z,x*d,y+.027,z,.012,dark,6);
      m.rod(x*d,y+.027,z,x*d+r,y,z,.012,dark,6);
    } else eye(m,x*d,y,z,r,angry);
    if(!angry&&!glow) cheek(m,x*d*1.411,y-r,z-r*.462,r*.77);
  }
  if(!glow){
    if(angry)m.ellipsoid(0,y-.062,z+.023,.041,.012,.017,dark,8,4);
    else smile(m,0,y-.067,z+.021,.038,.011);
  }
}
function cloud(m,c,x,y,z,r) {
  for(let i=0;i<5;i++) {
    const a=i*1.257;
    bead(m,x+Math.sin(a)*r*.57,y+Math.cos(a)*r*.41,z,r*(i%2?.53:.866),i%2?shade(c,1.243):c);
  }
}
function flame(m,c,x,y,z,d,q=0) {
  m.sweep([[x,y,z,.113,c],[x+.054*d,y+.104,z-.038,.092,shade(c,1.24)],[x-.051*d,y+.183,z-.112,.062,c],
    [x-.045*d,y+.273,z-.163,.029,c],[x+.051*d+q,y+.325,z-.141,.002,c]],7);
}
function kris(m,p) {
  const {stage,habitat,reach=1}=p.form||{};
  const count=stage==='ancient'?10:stage==='elder'?8:habitat?7:6;
  m.group(-.181,-.206,.221,.216,()=>{
    m.frustum(0,-.066,0,.027,.049,.168,bronze,7);
    m.rod(-.129,.012,0,.125,.012,0,.029,gold,6);
    const segment=.516*reach/count;
    for(let i=0;i<count;i++) {
      const x=i%2?.022:-.022,y=.013+i*segment,r=.054-.041*i/count,w=i===count-1?0:r-.041/count;
      const a=[x-r,y,0],b=[x+r,y,0],u=[-x+w,y+segment,0],v=[-x-w,y+segment,0];
      m.quad(a,b,u,v,0xffc038);
      m.quad(v,u,b,a,0xc57823);
      m.rod(x,y,.009,-x,y+segment,.009,.009,0xffefab,5);
    }
    bead(m,0,.017,.014,.038,0xa13529);
  },1,.367+p.hit*.867,.594);
}

export function flameSprite(m,p) {
  if(p.key==='kunang_kunang')return firefly(m,p);
  if(p.key==='keris_spirit')return kerisSpirit(m,p);
  if(['rainwindow_spirit','thunderwindow_spirit','typhoon_wisp','puddle_wisp'].includes(p.key))return weather(m,p);
  if(p.key==='hantu_air'||p.key==='hantu_laut')return tide(m,p);
  const {key,t,hit}=p,c=p.art==='thunderwindow_spirit'?0x3c72c6:flameTone[key]??p.c,k=shade(c,1.313);
  const lantern=key==='paper_lantern_wisp', beetle=key==='kunang_kunang', water=key==='puddle_wisp',signal=key==='signal_box_ghost';
  const fog=key==='mist_nozzle_sprite',vortex=key==='typhoon_wisp',bat=key==='rainwindow_spirit'&&p.art!=='thunderwindow_spirit';
  const sharp=/penanggal|hantu_raya|minyak|rainwindow|typhoon/.test(key);
  const phantom=key==='penanggal'||key==='minyak_shade';
  const y=.644+.078*Math.sin(t*4)-hit*.092,z=.306*hit;
  if(phantom||key==='hantu_raya'){
    m.group(0,y,z,.081*Math.sin(t*3),()=>apparition(m,p),1,.279*hit,.034*Math.sin(t*4));
    return;
  }
  if (water) {
    m.ellipsoid(0,.084,0,.419,.047,.366,0x258fe6,10,4);
    m.ellipsoid(0,.117,0,.324,.036,.283,ice,10,4);
  }
  m.group(0,y,z,0,()=>{
    wisps(m,p,c,k);
    if(lantern) {
      m.lathe([[-.228,.104,.103,bronze],[-.184,.211,.219,c],
        [-.074,.277,.269,k],[.057,.283,.283,k],[.19,.193,.197,c],
        [.239,.091,.111,bronze]],18,true,true);
      m.frustum(0,.268,0,.144,.118,.101,0x9e2e22,10);
      m.frustum(0,-.259,0,.117,.144,.106,0xb2462b,10);
      m.rod(0,-.287,0,0,-.409,0,.017,gold,6);
      m.frustum(0,-.438,0,.079,.034,.154,0xd82d3b,8);
      for(let i=0;i<12;i++)m.group(0,0,0,i*.5236,()=>{
        m.sweep([[0,-.233,.104,.01,bronze],[0,-.18,.219,.009,c],[0,-.069,.269,.008,c],
          [0,.054,.286,.009,c],[0,.188,.197,.01,c],[0,.232,.119,.013,bronze]],5,true);
      });
    } else streamingBody(m,p,c,k);
    face(m,lantern?.266:beetle?.232:.241,.01,beetle?.097:.112,.048,sharp,bat?gold:null,fog||water);
    if(water)flame(m,k,0,.162,-.081,1,.059*Math.sin(t*3));
    if(water||fog) for(let i=0;i<3;i++)bead(m,.342+.05*i,-.096+.091*Math.sin(t*4+i),.15,.037+i*.012,ice);
    if(vortex) {
      cloud(m,0xb6edff,-.107,.194,-.067,.131);
      m.tri([-.188,.163,.232],[-.303,.037,.22],[-.186,.068,.244],gold);
      m.tri([-.281,.066,.234],[-.303,-.05,.242],[-.194,.068,.234],gold);
    }
    if (beetle) {
      m.sweep([[0,.171,.012,.033,green],[.082,.427,.046,.026,green],[.216,.391,.081,.021,green]],6);
      bead(m,.216,.391,.081,.081,0xffdb29);
    }
    if (bat) {
      for(const d of sides)rainWing(m,p,d,0x713c92);
      badge(m,0,.191,.21,.081,gold,5);
    }
    if (signal) {
      m.block(0,-.221,.184,.471,.222,.156,0x91432a);
      for(const d of sides) {
        bead(m,d*.107,-.213,.269,.078,d<0?0xf34622:0x55ca5f);
        m.rod(.19*d,-.219,.184,.344*d,-.1,.229,.026,bronze,6);
        bead(m,.344*d,-.091,.229,.048,0xdf342d);
      }
    }
    if (fog) m.group(.026,.192,.052,.421,()=>{
      m.frustum(0,.128,0,.063,.101,.251,bronze,9);
      m.frustum(0,.258,0,.161,.163,.049,gold,10);
      for(let i=0;i<6;i++) bead(m,.084*Math.cos(i*1.047),.279,.084*Math.sin(i*1.047),.019,0x663d25);
    },1,.85);
    if(key==='keris_spirit') kris(m,p);
    if(key==='star_syrup_wisp') {
      badge(m,.053,.245,.147,.147,gold,5);
      badge(m,-.218,-.086,.189,.061,pearl,5);
    }
    if(key==='hantu_air') {
      rosette(m,0,.211,0,.33,green,7,-.096,.33);
      blossom(m,.064,.292,.109,.117,0xfc74ad);
    }
    if(key==='hantu_laut') {
      cloud(m,0x66e9e4,-.046,.197,-.007,.128);
      for(let j=-2;j<=2;j++) for(const a of sides) m.rod(j*.082,-.241,.161,j*.068+a*.088,-.052,.274,.01,bronze,5);
    }
    if(!beetle&&!water&&!signal&&!vortex&&!bat) for(const d of sides) {
      const h=-.071+.063*Math.sin(t*5)*d;
      m.curve([[.158*d,-.071,.006,.066,c],[.247*d,h-.04,.061,.053,c],
        [.302*d,h,.119+.131*hit,.041,k],[.333*d,h+.129,.129+.161*hit,.001,lantern?gold:k]],7);
      if(sharp) flame(m,c,.179*d,.02,-.163,d);
    }
  },1,.23*hit);
}
const green=0x54833d;

const spectres={blackwater_ghoul:blackwater,pontianak,langsuir,pocong,bunian,duyung,
  ruin_wraith:tatters,violet_whisper:whisper,jinn,mambang_kuning:kuning,hantu_kum_kum:kumKum};

export function spectre(m,p){
  return spectres[p.key](m,p);
}

export function imp(m,p) {
  const {key}=p;
  if(key==='rift_toyol')return riftThief(m,p);
  if(key==='pelesit')return pelesit(m,p);
  if(key==='bajang')return prowler(m,{...p,key:'bajang_fox',c:0x764071,k:0x9d5baf});
  if(key==='polong')polong(m,p);
  else if(key==='jembalang')jembalang(m,p);
  else jenglot(m,p);
}
