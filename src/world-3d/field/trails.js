// Little habitats in the resource footprint. These never enter the hostile
// list. A mouse click or a tap anywhere on one still selects the Hunter site.
import { boar } from '../../preview-3d/actors.js';
import { avian } from '../creatures/aviary.js';
import { bat, mammal, bird } from '../creatures/mammals.js';
import { groveMammal, pasture, burrower, prowler } from '../creatures/forest.js';
import { chitin, mantis, moth } from '../creatures/insects.js';
import { crab, reptile, serpent } from '../creatures/wetland.js';
import { wood, teak, jute, cedar, gold, jade, glass, pearl, pink, grape, lime, ink,
  stones, rosette, sides, stroke, loop, blossom, shade, leaf, pigment, seedOf } from './details.js';

const habitats={
  bird_snare:[avian,'javan_myna',0x497ba4,'snare'],
  squirrel_trap:[groveMammal,'plantain_squirrel',0xb66c36,'snare'],
  quail_covey:[avian,'quail',0xbd824b,'nest'],
  lizard_snare:[reptile,'changeable_lizard',0x739d3e,'snare'],
  mousedeer_trail:[pasture,'kancil',0xde924a,'tracks'],
  boar_pit:[boar,'wild_boar',0xa65c3c,'den'],
  python_trap:[serpent,'reticulated_python',0xa6904e,'snare'],
  civet_trail:[mammal,'civet',0x897451,'tracks'],
  crocodile_trap:[reptile,'saltwater_crocodile',0x6f8142,'bank'],
  hornbill_nest:[bird,'hornbill',0x283445,'nest'],
  qilin_trail:[pasture,'celestial_qilin',0xe9ab3f,'tracks'],
  pangolin_burrow:[burrower,'pangolin',0xc47e31,'den'],
  colugo_trap:[groveMammal,'colugo',0x9b5942,'snare'],
  tiger_trail:[prowler,'tiger_cub',0xf48239,'tracks'],
  garuda_nest:[avian,'garuda_fledgling',0xffae41,'nest'],
  naga_track:[serpent,'king_cobra',0x419463,'tracks'],
  sunbird_nest:[avian,'crimson_sunbird',0xc23c36,'nest'],
  phoenix_roost:[avian,'phoenix_chick',0xee6736,'branch'],
  simurgh_perch:[avian,'simurgh',0x5c8dc8,'branch'],
  tailorbird_thicket:[avian,'tailorbird',0x96bd43,'nest'],
  dragonfly_pool:[moth,'scarlet_darter',0xdb4135,'bank'],
  flying_fox_roost:[bat,'flying_fox',0x83523c,'branch'],
  kingfisher_bank:[bird,'kingfisher',0x239ccd,'bank'],
  otter_holt:[mammal,'smooth_otter',0xa5794e,'den'],
  fiddler_crab_flat:[crab,'fiddler_crab',0xe9513a,'bank'],
  weaver_colony:[chitin,'weaver_ant',0xd76a2a,'leaves'],
  porcupine_den:[burrower,'malayan_porcupine',0x975432,'den'],
  owl_hollow:[avian,'spotted_wood_owl',0x875432,'den'],
  orchid_mantis_patch:[mantis,'orchid_mantis',0xfa85b6,'leaves'],
  cloud_leopard_ledge:[prowler,'clouded_leopard',0xe8b84d,'ledge'],
  moon_hare_glade:[groveMammal,'jade_hare',pearl,'leaves'],
  perak_argus:[avian,'great_argus',0x9e5423,'nest'],
  siak_roost:[avian,'kingfisher',0x1c7599,'branch'],
  siak_stork_perch:[avian,'milky_stork',pearl,'branch'],
};
const floor={nest:.353,bank:.118,ledge:.384,branch:.467,leaves:.2};
function trail(m,key,habitat,lod,active) {
  const wet=habitat==='bank',box=habitat==='den';
  m.ellipsoid(0,.035,0,.561,.106,.506,wet?glass:habitat==='tracks'?0xd6a460:0x716c39,10,4);
  for (const d of sides) {
    const x=d*.372;
    rosette(m,x,.114,-.131,.326,jade,lod?4:7,.91);
    if (habitat==='leaves') {
      rosette(m,x*.663,.172,.071,.286,lime,6,.31);
      blossom(m,x,.376,.054,.116,pink);
    }
    rosette(m,x,.089,.24,.17,lime,4);
    if (lod) continue;
    m.ellipsoid(x,.076,.362,.109,.063,.075,0x83988a,6,4);
    if (wet) for (let i=0;i<3;i++) m.rod(x+i*.022,.033,-.231,x+i*.019,.366+i*.062,-.256,.019,lime,5);
    if (!active) m.ellipsoid(x*.559,.146,.146,.049,.027,.032,teak,6,3);
  }
  if (habitat==='nest') {
    m.frustum(0,.212,0,.263,.394,.196,wood,10);
    for (let i=0;i<10;i++) {
      const a=i*.6283;
      m.rod(.373*Math.sin(a),.284,.37*Math.cos(a),.379*Math.sin(a+.76),.35,.376*Math.cos(a+.76),.039,i%2?cedar:jute,6);
    }
    if (active) for (const d of sides) m.ellipsoid(.162*d,.359,.204,.063,.101,.065,pearl,7,5);
  } else if (box||habitat==='ledge') {
    m.ellipsoid(0,.216,-.197,.493,box?.396:.237,.267,0x787267,9,5);
    if (box) m.ellipsoid(0,.263,-.046,.314,.261,.164,0x362936,9,5);
    else m.ellipsoid(0,.219,.037,.474,.19,.343,0x90958c,8,4);
    if (!lod) rosette(m,0,box?.573:.404,-.16,.281,lime,7);
  } else if (habitat==='snare') {
    for (const d of sides) m.rod(-.103+d*.319,.084,-.182,-.103,.791,-.203,.038,wood,7);
    m.rod(-.287,.665,-.195,.109,.665,-.195,.049,cedar,8);
    loop(m,-.138,.469,-.033,.137,.169,.023,jute,10);
    m.rod(-.138,.637,-.031,-.138,.694,-.195,.019,wood);
  } else if (habitat==='branch') {
    m.rod(-.332,.047,-.122,-.251,.673,-.172,.104,wood);
    m.rod(-.273,.371,-.163,.338,.427,0,.065,cedar);
    rosette(m,-.23,.65,-.17,.22,jade,5);
  } else if (habitat==='tracks') {
    for (let i=0;i<3;i++) {
      const x=.241-i*.187,z=.398-i*.089;
      m.ellipsoid(x,.144,z,.053,.018,.045,teak,6,3);
      for (const d of sides) m.ellipsoid(x+.036*d,.143,z-.053,.02,.013,.023,wood,5,3);
    }
    if (/qilin|naga/.test(key)) for (const d of sides) m.frustum(d*.432,.26,0,.084,.005,.41,0xb588ef,5);
  }
}
export function hunt(o,lod) {
  const id=o.objId;
  const entry=habitats[id];
  if (!entry) return;
  const [body,key,c,site]=entry;
  const y=floor[site]||.139;
  const x=site==='snare'?.146:0;
  const z=site==='den'?.132:site==='tracks'?-.104:0;
  const scale=/great_argus|crab/.test(key)?.548:body===pasture?.611:.714;
  const resident=(m,t)=>m.group(x,y,z,.226*Math.sin(t*2.42)+(site==='snare'?.45:-.28),()=>{
    body(m,{key,c,k:shade(c,1.5),time:t,t,hit:0,windup:false,step:0,walk:0});
  },scale);
  const active=!o.depleted;
  return [m=>{ trail(m,id,site,lod,active); if (active&&lod) resident(m,0); },1.191,
    Math.max(active?y+scale*1.04:.32,site==='snare'?.84:site==='den'?.71:.413),
    +active,lod||!active?null:resident];
}

function reef(m,o,lod) {
  const {objId:id,def}=o;
  const c=pigment(def.color,pink);
  const weed=/kelp|lettuce|grape/.test(id),rock=/glass|grotto/.test(id);
  const shell=/shell|abalone|cowrie|pearl|oyster/.test(id)||def.pearl;
  const treasure=/palace|junk/.test(id)||def.chest;
  m.ellipsoid(0,.023,0,.505,.081,.416,0x3dafb2,9,4);
  stones(m,.39,lod?5:8,0x368395);
  for (const d of sides) {
    const x=d*.268;
    rosette(m,x,.098,-.13,.211,jade,lod?3:5,.435);
    if (weed) for (let i=0;i<3;i++) {
      const v=.196+.073*i;
      stroke(m,[[x,.077,0],[x+.071,.223,.118*i],[x-.051,.261+v,.121*i]],.023,c,5);
      leaf(m,x,.184+v,.103*i,1.97,.151,lime,.918);
    } else if (rock) for (let i=0;i<3;i++) m.group(x,.13,i*.154-.17,0,()=>{
      m.frustum(0,.167,0,.069,.083,.344,c,5);
      m.frustum(0,.398,0,.084,.005,.136,glass,5);
    },1,.2*i,d*(-.47+i*.294));
    else {
      const scale=treasure||shell?.72:1;
      m.group(x,.083,-.105,0,()=>{
        for (let i=-1;i<2;i++) {
          stroke(m,[[0,.007,0],[i*.129,.203,.039],[i*.129,.338+.056*d,.039]],.036,c,5,true);
          if (!lod) m.rod(i*.129,.244,.039,i*.112-.072,.313,.07,.027,c,5);
        }
      },scale);
    }
  }
  if (shell) {
    m.ellipsoid(0,.159,.163,.232,.086,.161,0xb288bf,9,5);
    m.group(0,.146,0,0,()=>m.ellipsoid(0,.177,0,.201,.173,.059,shade(c,1.328),8,5),1,-.312);
    m.ellipsoid(0,.269,.163,.086,.084,.092,pearl,9,5);
  } else if (treasure) {
    m.block(0,.194,.125,.449,.241,.279,wood);
    m.rod(-.228,.315,.126,.228,.315,.126,.14,cedar);
    m.box(0,.288,.126,.489,.068,.317,gold);
    m.box(0,.271,.295,.079,.105,.027,ink);
  }
}
export function dive(o,lod) {
  return [m=>reef(m,o,lod),1.089,.697,'reef',lod?null:(m,t)=>{
    for (let i=0;i<4;i++) {
      const p=(t*.65+i*.25)%1;
      const r=.018+.027*p;
      m.ellipsoid(.181*Math.sin(i+t*2),.231+.594*p,.281*Math.cos(i),r,r,r,pearl,6,4);
    }
  }];
}

export function dig(o,lod) {
  const seed=seedOf(o.objId),c=pigment(o.def.color,0xc49c6f);
  const ceramic=/kiln|porcelain|pottery|village|midden|kampong|courtyard/.test(o.objId);
  const ship=/ship|coastal|wharf|netmaker|kelong|ubin|plantation/.test(o.objId);
  return [m=>{
    m.ellipsoid(0,.029,0,.552,.096,.477,0xbc8247,11,4);
    for (const d of sides) {
      m.rod(d*.372,.015,-.268,d*.372,.448,-.268,.027,wood,6);
      m.rod(d*.372,.383,-.268,d*.372,.241,.281,.013,jute,5);
      m.rod(d*.372,.015,.281,d*.372,.311,.281,.026,cedar,6);
      if (d>0) m.rod(.372,.36,-.268,-.372,.36,-.268,.014,jute,5);
    }
    for (let i=0;i<(lod?3:7);i++) {
      const a=i*2.718+seed%9;
      m.ellipsoid(.296*Math.cos(a),.119,.261*Math.sin(a),.102,.053,.071,i%2?c:jute,6,3);
    }
    m.group(.064,.099,0,seed%7*.08,()=>{
      if (ceramic) {
        m.frustum(0,.12,0,.154,.209,.229,c,10);
        m.frustum(0,.282,0,.209,.123,.111,pearl,10);
        m.frustum(0,.373,0,.143,.152,.073,grape,10);
        m.frustum(0,.407,0,.117,.111,.017,teak,10);
        loop(m,.142,.282,0,.083,.067,.023,c,7);
      } else if (ship) {
        for (let i=-2;i<=2;i++) m.box(i*.091,.104,.043,.073,.103,.476,wood);
        loop(m,0,.323,0,.076,.072,.025,c,8);
        m.rod(0,.041,0,0,.271,0,.031,ink);
        stroke(m,[[-.191,.149,0],[-.123,.076,0],[.134,.076,0],[.206,.149,0]],.035,ink);
      } else {
        const a=seed%3;
        m.frustum(0,.197,0,.148,.126,.421,c,7);
        m.box(0,.41,0,.343,.084,.331,shade(c,1.32));
        m.frustum(0,.498,0,.153,.034,.12,a===1?gold:c,6);
      }
    },1,0,-.274);
    m.rod(-.224,.119,.27,-.39,.421,.226,.021,wood,5);
    m.rod(-.232,.122,.278,-.186,.063,.284,.059,jute,5);
    rosette(m,.331,.103,.174,.153,jade,5);
  },1.123,.691,seed%7];
}
