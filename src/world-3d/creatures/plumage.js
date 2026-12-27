import {plumage} from './flight.js';
import {lock,shade,gold,pearl,dark,sides} from './shapes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';
import {blossom,leaf} from '../field/details.js';

// Back, face, breast, coverts, primaries and foot colour.
export const feathers={
  batik_sunbird:[0xf4a11a,0xffbe22,0x234fb7,0x283892,0x478cf7,0x352b44],
  crimson_sunbird:[0x91ae21,0xd4213a,0xffba27,0x4c8e22,0xebda49,0x4d3522],
  kingcup_sunbird:[0xcd3837,0xe4372d,0x109060,0x892457,0xf98425,0x49404a],
  white_bellied_sea_eagle:[0x606282,0xfff4da,0xffefdc,0x52485d,0xb2aab9,0xffb629],
  saltglass_tern:[0xc2e6ec,0xfdfdfa,0xfffae9,0x9ccfea,0x2e9cca,0xe8712f],
  nightferry_petrel:[0x354478,0x3a4071,0xfff0dc,0x27325e,0x5466ac,0xe8a54b],
  foampath_plover:[0x996448,0x895936,0xffedde,0x885239,0xd9a26b,0xe6862e],
  chinaberry_finch:[0xf99732,0xf8bd45,0xffeac4,0xca5525,0xffc04b,0x8b4c2a],
  house_crow:[0x383044,0x2d2a38,0x4d455a,0x251f33,0x5c5e76,0x413543],
  javan_myna:[0x4c4457,0x3d3548,0x564a61,0x2e253b,0xecedf2,0xec9e2c],
  asian_koel:[0x39334c,0x333150,0x46365d,0x29273c,0x6951a7,0x4b3e63],
  rock_pigeon:[0x89839a,0x676e9a,0x96798d,0x5a5a74,0xb8adb8,0xe2676f],
  sunrise_pitta:[0x137169,0xffb83a,0xff9849,0x117c66,0x1e72bf,0xe78343],
  red_junglefowl:[0xa3361c,0xdf461e,0x863328,0x936338,0xf19436,0xffbd36],
  phoenix_chick:[0xe74618,0xffb931,0xffd267,0xe74b1a,0xfecc3d,0xe78131],
  garuda_fledgling:[0xe39322,0xffedbb,0xf2bc5f,0xe6a22f,0xffde5f,0xba6029],
  grey_heron:[0x848bab,0xd6e0ee,0xffeed9,0x656f88,0xbdc9d6,0xa26939],
  milky_stork:[0xfff7df,0xffede2,0xfbe4ce,0x3c4258,0x605776,0xdf594c],
  runaway_cassowary:[0x3d3344,0x316dc6,0x594458,0x241e33,0x584554,0xb38c72],
  spotted_wood_owl:[0xac5528,0xc4703e,0xffdda5,0x7c4229,0xfeae55,0xbf6628],
  rainbarrel_owlet:[0xac7c58,0xbe9062,0xffdfb8,0x764d36,0xcd9557,0xe3a134],
  strawcap_owl:[0xd99655,0xdbb970,0xffe4bc,0xb86d3a,0xf9bf56,0xed9c21],
  reedpipe_owl:[0x838246,0x9ba558,0xfff5d1,0x645827,0xb7a74c,0x714121],
  watchtower_owl:[0x6d6e88,0x504960,0xffdfaf,0x3f3952,0xb5acac,0xd18a1e],
  celadon_screech:[0x24867d,0x4c9b87,0xc1deaa,0x205552,0x7bc584,0x914118],
};
export function wingSet(m,p,h,swift,coat,edge){
  const {key,t,hit}=p;
  const phase=t*12+2.86*hit;
  const plover=key==='foampath_plover',petrel=key==='nightferry_petrel';
  const wide=swift&&!plover;
  for(const d of sides) {
    m.group(0,h,0,0,()=>{
      if(wide){
        const billow=key==='garuda_fledgling'?.672:/(sunbird|eagle|tern|firebird)/.test(key)?.445:.195;
        plumage(m,d,phase,key==='garuda_fledgling'?.716:.613,coat,shade(coat,1.201),edge,7,billow);
      }else{
        const lift=.067+.057*Math.sin(t*4)+1.164*hit+(p.windup?.372:0);
        m.group(d*.199,.081,.057,-d*.135,()=>{
          m.ellipsoid(.039*d,-.031,-.109,.082,.112,.201,coat,10,7);
          for(let i=0;i<4;i++){
            m.sweep([[d*.014,0,-.021,.046,coat],[d*.081,-.082,-i*.047,.047,edge],
              [d*.081,-.157+.022*i,-i*.097-.033,.049,coat],[d*.059,-.212+.026*i,-.098-.101*i,.007]],7);
          }
          if(!m.coarse||key.includes('owl'))for(let i=-1;i<2;i++)
            bead(m,d*.119,-.022,.065*i-.089,.022,key==='spotted_wood_owl'?pearl:edge);
        },1,.154,lift*d);
      }
      if(key==='batik_sunbird'||petrel||key==='kingcup_sunbird'){
        m.group(.143*d,.074,-.022,0,()=>{
          const x=.274*d;
          if(key==='batik_sunbird'&&p.art!=='wildform_batik_sunbird') {
            m.group(x,.126,.033,0,()=>{
              blossom(m,0,0,0,.109,0xff451f);
              for(const s of sides)leaf(m,0,0,0,s*1.28,.172,gold,.339,.183);
            },1,.37);
          } else if(petrel) {
            m.ellipsoid(x,.112,-.055,.074,.018,.068,pearl,10,5);
            m.ellipsoid(x-.023,.118,-.087,.061,.018,.062,coat,10,5);
          }
          for(let i=0;i<4;i++)bead(m,d*(.238+i*.068),.105,.037-i*.047,.015,petrel?pearl:gold);
        },1,-.156,d*(.723*Math.sin(phase)+.152));
      }
    });
  }
}
export function tailFan(m,p,h){
  const {key,t}=p;
  const rooster=key==='red_junglefowl';
  const flame=key==='phoenix_chick';
  const night=key==='nightferry_petrel';
  if(!rooster&&!flame&&!night)return false;
  const sway=.07*Math.sin(t*5);
  for(let i=-2;i<=2;i++){
    const c=rooster?(i%2?0x13736d:0x27374b):night?0x3d4583:(i%2?0xffbc25:0xe93419);
    const a=.344+.046*i;
    m.curve([[0,h-.022,-.182,.039,c],[.054*i,h+.183,-.326,.072],
      [.096*i+sway,h+a,-.441,.061,flame?gold:shade(c,1.171)],
      [.091*i+sway,h+a-.063,-.595,.051,c],[.086*i+sway,h+a-(flame?-.059:.232),-.689,.007]],7);
  }
  return true;
}
export function headMark(m,key){
  if(key==='red_junglefowl'){
    for(let i=-1;i<2;i++)m.ellipsoid(0,.194-.019*i*i,i*.083,.046,.097,.068,0xe92e21,9,5);
    m.ellipsoid(0,-.124,.201,.041,.088,.051,0xbe171c,9,5);
  }
  if(key==='chinaberry_finch'){
    bead(m,0,-.047,.281,.069,0xb51d32);
    leaf(m,0,.018,.282,1.32,.083,0x369c3e,.682);
  }
  if(key==='reedpipe_owl'){
    m.rod(-.227,-.113,.293,.227,-.111,.313,.029,0xc88038,8);
    for(let i=-2;i<=2;i++)bead(m,.077*i,-.112,.332,.011,0x6c3318);
  }
  if(key==='strawcap_owl') {
    m.frustum(0,.213,0,.312,.284,.03,0xe4a04b,15);
    m.lathe([[.217,.227,.193,0x9c6232],[.248,.212,.191,0xffca69],[.337,.149,.142],[.358,0,0]],14,true);
    for(let i=0;i<14;i++) {
      const a=i*.449,x=Math.sin(a),z=Math.cos(a);
      m.rod(.264*x,.206,.264*z,x*.339,.185+.01*(i%2),z*.321,.012,0xfabe53,5);
    }
  }
  if(key==='celadon_screech')badge(m,0,.188,.208,.077,gold);
  for(const d of sides){
    if(/heron|koel|crow|phoenix|myna/.test(key))for(let i=0;i<3;i++){
      const c=key==='grey_heron'?0x283751:key==='phoenix_chick'?0xec431f:key==='asian_koel'?0x5a4281:dark;
      lock(m,d*.063,.082+i*.024,-.027,.077*d,.01+.047*i,-.194-i*.036,.043,c,shade(c,1.166));
    }
    if(/pitta|plover/.test(key)){
      m.curve([[.049*d,.021,.159,.03,dark],[d*.121,.023,.129,.043],
        [d*.191,.049,.033,.034],[d*.157,.087,-.093,.015]],7);
      m.curve([[0,.117,.141,.019,pearl],[.142*d,.109,.094,.034],[.19*d,.064,-.028,.016]],7);
    }
    if(key==='asian_koel')bead(m,d*.108,.021,.202,.021,0xf5472e);
    if(key==='spotted_wood_owl')for(let j=0;j<5;j++){
      const a=j*.261;
      bead(m,d*.254*Math.sin(a),.24*Math.cos(a),.101,.017,pearl);
    }
    if(key==='grey_heron')lock(m,.071*d,.141,0,.071*d,.051,-.298,.027,dark);
  }
}
