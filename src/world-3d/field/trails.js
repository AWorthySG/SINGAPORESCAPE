// Little habitats in the resource footprint. These never enter the hostile
// list. A mouse click or a tap anywhere on one still selects the Hunter site.
import {hide} from './hides.js';
import { boar } from '../../preview-3d/actors.js';
import { avian } from '../creatures/aviary.js';
import { bat, mammal, bird } from '../creatures/mammals.js';
import { groveMammal, pasture, burrower, prowler } from '../creatures/forest.js';
import { chitin, mantis, moth } from '../creatures/insects.js';
import { crab, reptile, serpent } from '../creatures/wetland.js';
import { wood, teak, jute, cedar, gold, jade, glass, pearl, pink, grape, lime, ink,
  rosette, sides, loop, blossom, shade } from './details.js';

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
  dragonfly_pool:[moth,'scarlet_darter',0x248ac7,'bank'],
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
    rosette(m,x,.114,-.131,.284,0x498926,lod?4:7,.695);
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
  } else if ((box&&key!=='boar_pit'&&key!=='owl_hollow')||habitat==='ledge') {
    m.ellipsoid(0,.216,-.197,.493,box?.396:.237,.267,0x787267,9,5);
    if (box) m.ellipsoid(0,.263,-.046,.314,.261,.164,0x362936,9,5);
    else m.ellipsoid(0,.219,.037,.474,.19,.343,0x90958c,8,4);
    if (!lod) rosette(m,0,box?.573:.404,-.16,.281,lime,7);
  } else if (habitat==='snare'&&!/colugo|squirrel|python/.test(key)) {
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
  const y=id==='dragonfly_pool'?.121:/dragonfly|crab|kingfisher/.test(id)?.17:floor[site]||.139;
  const x=site==='snare'&&!/colugo|squirrel|python/.test(id)?.146:0;
  const z=site==='den'?.132:site==='tracks'?-.104:0;
  const scale=/great_argus|crab/.test(key)?.548:body===pasture?.596:/boar|colugo|trap/.test(id)?.508:.652;
  const resident=(m,t)=>m.group(x,y,z,.173*Math.sin(t*2.42)+(site==='snare'?.44:site==='den'?.299:.102),()=>{
    body(m,{key,c,k:shade(c,1.5),time:t,t,hit:0,windup:false,step:0,walk:0});
  },scale);
  const active=!o.depleted;
  return [m=>{ trail(m,id,site,lod,active); hide(m,o,lod); if (active&&lod) resident(m,0); },1.191,
    Math.max(active?y+scale*1.04:.32,/hollow|hornbill|weaver/.test(id)?.961:site==='snare'?.84:site==='den'?.758:.594),
    +active,lod||!active?null:resident];
}

