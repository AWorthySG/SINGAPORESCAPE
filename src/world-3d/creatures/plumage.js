import {contour,rosette} from './contour.js';
import {plumage} from './flight.js';
import {lock,shade,gold,pearl,dark,sides} from './shapes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';
import {leaf} from '../field/details.js';

// Back, face, breast, coverts, primaries and foot colour.
export const feathers={
  great_argus:[0xac5125,0x2799cd,0xd98443,0xb67538,0xffe7b2,0x975033],
  sentosa_peafowl:[0x104898,0x1264c2,0x1697be,0x138875,0xfff1d6,0x995339],
  crimson_sunbird:[0x91ae21,0xd4213a,0xffba27,0x4c8e22,0xebda49,0x4d3522],
  kingcup_sunbird:[0xcd3837,0xe4372d,0x109060,0x892457,0xf98425,0x49404a],
  white_bellied_sea_eagle:[0x606282,0xfff4da,0xffefdc,0x52485d,0xb2aab9,0xffb629],
  saltglass_tern:[0xc2e6ec,0xfdfdfa,0xfffae9,0x9ccfea,0x2e9cca,0xe8712f],
  nightferry_petrel:[0x354478,0x3a4071,0xfff0dc,0x27325e,0x5466ac,0xe8a54b],
  foampath_plover:[0x996448,0x895936,0xffedde,0x885239,0xd9a26b,0xe6862e],
  chinaberry_finch:[0xf99732,0xf8bd45,0xffeac4,0xca5525,0xffc04b,0x8b4c2a],
  house_crow:[0x383044,0x2d2a38,0x4d455a,0x251f33,0x5c5e76,0x413543],
  javan_myna:[0x4c4457,0x3d3548,0x564a61,0x2e253b,0xecedf2,0xec9e2c],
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
// Taper each vane on both sides of a raised shaft. Coordinates run
// from the shoulder back toward the tail, on the moving wing.
export function quill(m,x,y,z,w,len,rise,drift,c,tip,tilt=0,bar=0){
  const base=m.paint?.(c)?.mid??c,end=m.paint?.(tip)?.mid??tip;
  let prev;
  const bands=bar&&!m.coarse?
    [[0,.03],[.24,.709],[.431,.968],[.489,1],[.554,.994],[.63,.933],[.75,.895],[.78,.831],[.936,.543],[1,.004]]:
    m.coarse?[[0,.03],[.44,.99],[.81,.729],[1,.004]]:
    [[0,.03],[.244,.735],[.47,1],[.738,.914],[.901,.631],[1,.004]];
  const cos=Math.cos(tilt),sin=Math.sin(tilt);
  for(const [v,width] of bands){
    const d=w*width,ink=bar&&v>.45&&v<.6?(m.paint?.(bar)?.mid??bar):v>.76?end:base;
    const section=[-1,0,1].map(u=>{
      const xx=d*u,xx2=d*(1-u*u)*.307;
      const nx=.31*u,nz=rise/len+.143*Math.cos(v*3.14);
      return [x+drift*v+xx*cos-xx2*sin,y+rise*v+.041*Math.sin(v*Math.PI)+xx*sin+xx2*cos,
        z-len*v-.013*u*width,nx*cos-sin,cos+nx*sin,nz,u===0?ink:shade(ink,.828)];
    });
    if(prev)for(let j=0;j<2;j++){
      m.vertex(...prev[j]);m.vertex(...prev[j+1]);m.vertex(...section[j]);
      m.vertex(...prev[j+1]);m.vertex(...section[j+1]);m.vertex(...section[j]);
    }
    prev=section;
  }
}

export function wingSet(m,p,h,swift,coat,edge,form){
  const {key,t,hit}=p;
  const phase=t*12+2.86*hit;
  const plover=key==='foampath_plover',petrel=key==='nightferry_petrel';
  const wide=swift&&!plover;
  for(const d of sides) {
    m.group(0,h,0,0,()=>{
      if(wide){
        const billow=key==='garuda_fledgling'?.752:/(sunbird|eagle|kite|tern|firebird)/.test(key)?.598:.285;
        const reach=form.wing*(/eagle|kite|garuda/.test(key)?.782:.624);
        const n=key==='white_bellied_sea_eagle'?9:key==='copper_kite'?6:7;
        plumage(m,d,phase,reach,coat,shade(coat,1.201),edge,n,billow+(form.raise||0));
      }else{
        const lift=.067+.057*Math.sin(t*4)+1.164*hit+(p.windup?.372:0)+(form.raise||0);
        const owl=/owl|screech/.test(key);
        m.group(d*(owl?.168:.143)*form.w,.064,.027,-d*(.11+(form.raise||0)*.871),()=>{
          const folded=contour(m,[[-.389,0,-.072,-.072],[-.329,.037,-.109,.006],
            [-.173,.067,-.151,.039],[-.063,.078,-.158,.068],[.054,.052,-.091,.049],
            [.099,0,-.038,-.038]],coat,{n:10,back:shade(coat,1.137)});
          const wood=key==='spotted_wood_owl';
          if(wood&&!m.coarse)for(let i=0;i<4;i++){
            rosette(m,folded,.047-.086*i,d*(.916+.369*(i%2)),.026,.229,pearl);
          }
          const patterned=key==='great_argus'||key==='sentosa_peafowl';
          for(let j=0;j<5;j++){
            const f=j/4;
            quill(m,d*(.024+.031*f),.003-f*.076,.043,.047,
              (.473-.134*f)*form.wing,-.048-.091*f,.044*d,patterned?edge:coat,shade(edge,.806),-1.076*d,wood?0xedab67:0);
            if(!m.coarse)quill(m,d*(.037+.045*f),.061-f*.099,.073,.045,
              (.301-.084*f)*form.wing,-.061-.044*f,.009*d,shade(coat,1.128),
              wood?pearl:edge,-1.213*d,wood?0xffdd9b:0);
          }
          if(patterned&&m.coarse!==2)for(let j=0;j<3;j++){
            const argus=key==='great_argus';
            const cream=j===2?edge:argus?j===1?0xffce7a:0xf3ab67:j===1?0x1aac86:0x77cb64;
            for(let i=0;i<4-j;i++){
              const u=i*.42+j*.19+.853;
              const [x,y,z]=folded(.021-.079*j,u*d,.021);
              quill(m,x,y,z,.035,.147,-.019-.014*i,d*.03,cream,shade(cream,.906),d*-1.31);
            }
          }
        },.869+.131*form.wing,.064,lift*d);
      }
      if(petrel||key==='kingcup_sunbird'){
        m.group(.143*d,.074,-.022,0,()=>{
          if(petrel)quill(m,.052*d,.011,.028,.027,.111,.097,d*.273,coat,pearl,0);
          else quill(m,.059*d,.019,.036,.031,.138,.064,d*.212,coat,gold,0);
        },1,-.156,d*(.723*Math.sin(phase)+(petrel?.285:.598)));
      }
    });
  }
}
export function tailFan(m,p,h){
  if(p.key==='nightferry_petrel'){
    for(let i=-3;i<=3;i++){
      quill(m,i*.024,h+.022,-.182,.041,.574-.062*Math.abs(i),-.018,.029*i,0x354371,0x71789a);
    }
    return true;
  }
  return false;
}
export function headMark(m,key){
  if(key==='chinaberry_finch'){
    bead(m,0,-.047,.281,.069,0xb51d32);
    leaf(m,0,.018,.282,1.32,.083,0x369c3e,.682);
  }
  if(key==='strawcap_owl') {
    // The woven brim tips down at the back. Keep the leading edge
    // high enough for both eyes to remain visible on the downstroke.
    m.lathe([[.148,.484,.418,0x8a5428,-.059,-.08],
      [.168,.502,.431,0xd38f36,-.054,-.08],[.189,.47,.394,0xe9bb65,-.052,-.073],
      [.237,.252,.222,0xf7cd77,0,-.017],[.253,.219,.19,0xc68e41],
      [.273,.147,.11,0x996231],[.212,.216,.18,0x9c562c],
      [.148,.484,.418,0x744521,-.059,-.08]],28,true,true);
    m.lathe([[.128,.133,.131,0x71421a],[.182,.195,.167,0x98672a],[.217,.227,.193,0x9c6232],[.248,.212,.191,0xffca69],[.337,.149,.142],[.358,0,0]],14,true);
    for(let j=0;j<3;j++)m.lathe([[.235+j*.017,.235-j*.014,.218-j*.013,j===1?gold:0x8a4d1e],
      [.253+j*.017,.222-j*.014,.204-j*.013,j===1?gold:0x79391c]],19,true,true);
    if(!m.coarse)for(let i=0;i<2;i++){
      const strand=[];
      for(let j=0;j<=64;j++){
        const a=j*.09817477,b=12*a+i*Math.PI;
        const r=.23+.006*Math.cos(b);
        strand.push([Math.sin(a)*r,.259+.011*Math.sin(b),Math.cos(a)*(r-.014),
          .008,i?0xffdc87:0x97471f]);
      }
      m.sweep(strand,5);
    }
    for(let i=0;i<28;i++) {
      const a=i*.224399475,x=Math.sin(a),z=Math.cos(a);
      const r=.521+.032*Math.sin(a*7+.24);
      m.sweep([[.246*x,.232+.009*z,.212*z,.011,0xad692d],
        [.467*x,.193+.073*Math.max(0,z),.392*z-.053,.009,0xffda7d],
        [x*r,.157+.08*Math.max(0,z)+.021*Math.sin(5*a),z*r*.86-.054,.004,0xbf853a]],5,true);
    }
  }
  if(key==='celadon_screech')badge(m,0,.188,.208,.077,gold);
  for(const d of sides){
    if(/myna/.test(key))for(let i=0;i<3;i++){
      const c=dark;
      lock(m,d*.047,.064+i*.012,-.027,.049*d,.007+.023*i,-.148-i*.025,.024,c,shade(c,1.166));
    }
    if(/pitta|plover/.test(key)){
      m.curve([[.049*d,.021,.159,.03,dark],[d*.121,.023,.129,.043],
        [d*.191,.049,.033,.034],[d*.157,.087,-.093,.015]],7);
      m.curve([[0,.117,.141,.019,pearl],[.142*d,.109,.094,.034],[.19*d,.064,-.028,.016]],7);
    }
  }
}
