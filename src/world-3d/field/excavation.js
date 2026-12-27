import {wood,teak,jade,cedar,jute,gold,ink,pearl,lime,slate,sides,stroke,loop,badge,rosette,shade,blossom} from './details.js';
import {scallop} from './reefs.js';
import {fieldArt} from '../paint/field.js';
const blue=0x215ca4;
function plate(m,x,z,a,s,lod){
  m.group(x,.191,z,a,()=>{
    m.frustum(0,0,0,.139,.207,.058,pearl,12);
    m.frustum(0,.033,0,.194,.181,.016,blue,12);
    m.frustum(0,.043,0,.153,.151,.013,pearl,12);
    if(!lod)m.group(0,.053,0,0,()=>blossom(m,0,0,0,.119,blue,0x8fa8dc),1,-1.571);
  },s,.328);
}
function cut(m,x,z,r,c){
  m.frustum(x,.212,z,r,r*.939,.236,c,8);
  m.frustum(x,.332,z,r*.973,r*.922,.016,shade(c,1.324),8);
  m.frustum(x,.341,z,r*.654,r*.642,.016,0x442e29,8);
}
function kiln(m,dragon,lod){
  m.ellipsoid(0,.303,-.083,.401,.31,.331,0x923527,11,6);
  for(let i=0;i<4;i++) {
    const r=.389-i*i*.021;
    for(let j=0;j<10;j++){
      const a=(j+i*.5)*.6283;
      if((j===0||j===9&&i>0)&&i<2)continue;
      m.group(r*Math.sin(a),.186+i*.102,-.083+r*Math.cos(a),a,()=>{
        m.box(0,0,0,r*.574,.095,.087,(j+i)%3?0xc6592a:cedar);
      });
    }
  }
  m.ellipsoid(0,.189,.263,.164,.192,.116,0x281c29,9,6);
  if(dragon){
    for(const d of sides){
      m.ellipsoid(d*.138,.446,.222,.163,.104,.11,cedar,8,4);
      m.ellipsoid(d*.149,.449,.318,.032,.028,.022,ink,6,4);
      stroke(m,[[.136*d,.476,.192],[.223*d,.652,.099],[.371*d,.693,-.066]],.036,0xd07936);
      m.frustum(d*.114,.344,.339,.004,.036,.113,jute,5);
    }
    m.ellipsoid(0,.407,.307,.136,.083,.089,0xb6532c,8,4);
    for(const d of sides)m.ellipsoid(d*.063,.426,.386,.026,.023,.024,teak,6,4);
  }else if(!lod)for(let i=0;i<7;i++){
    const a=3.14159*i/6;
    m.group(.194*Math.cos(a),.18+.186*Math.sin(a),.331,0,()=>m.box(0,0,0,.084,.078,.087,cedar),1,0,a);
  }
}
function pit(m,id,lod,port){
  const beach=id==='coastal_midden',stone=/stargazer|courtyard|ubin_dig/.test(id);
  const earth=beach?0xc68b4f:stone?0x806259:0x874222;
  m.ellipsoid(0,.066,0,.547,.109,.468,earth,11,4);
  const n=lod?9:15;
  for(let i=0;i<n;i++){
    const a=i*6.283/n,x=.477*Math.sin(a),z=.394*Math.cos(a);
    m.ellipsoid(x,.123,z,.094,.042+.03*(i%3),.089,i%3?earth:shade(earth,1.212),6,3);
  }
  for(const d of sides) {
    const x=.418*d;
    if(!port){
      m.frustum(x,.231,-.199,.031,.028,.423,wood,6);
      m.frustum(x,.394,-.199,.036,.034,.047,jute,6);
    }
    rosette(m,x*.846,.153,-.216,.18,lime,5);
  }
  if(!port)m.rod(-.411,.386,-.196,.411,.386,-.196,.011,jute,5);
  if(id==='dragon_kiln_dig'||id==='mandai_kiln_dig')return kiln(m,id==='dragon_kiln_dig',lod);
  if(id==='coastal_midden'){
    scallop(m,-.167,.124,.201,.334,.839,0xffb88b,lod);
    m.ellipsoid(.196,.171,-.031,.162,.044,.168,jute,9,4);
    m.ellipsoid(.196,.209,-.031,.058,.017,.061,wood,8,4);
  }else if(id==='temasek_palace_dig'||id==='river_godowns'){
    for(let i=-2;i<=2;i++)m.box(i*.153,.269,-.163,.145,.259,.194,i%2?0x8e3724:0xb5572f);
    for(let i=0;i<3;i++){
      const x=i*.196-.227,z=.069+.073*(i%2);
      m.frustum(x,.173,z,.116,.116,.041,gold,11);
      m.box(x,.196,z,.051,.011,.051,teak);
    }
    if(id==='temasek_palace_dig')m.group(0,.228,.121,0,()=>blossom(m,0,0,0,.214,0xffba32,wood,7),1,-.853);
    else plate(m,.251,.197,.294,.573,lod);
  }else if(id==='melaka_pottery_dig'){
    m.group(-.055,.142,0,.017,()=>{
      m.lathe([[0,.119,.119,blue],[.161,.263,.242,pearl],[.289,.204,.189,pearl],[.378,.136,.121,blue],[.421,.165,.15,pearl]],12);
      m.frustum(0,.421,0,.162,.162,.037,blue,12);
      m.frustum(0,.442,0,.131,.13,.011,ink,12);
      if(!lod)blossom(m,0,.207,.229,.116,blue,pearl);
    },1,0,.219);
    m.rod(.138,.161,.227,.346,.646,.137,.034,wood);
    m.block(.123,.171,.227,.131,.145,.036,slate);
  }else if(/stargazer|courtyard|empyrean/.test(id)){
    const archive=id==='empyrean_archive';
    for(let i=-1;i<=1;i++)m.block(.036*i,.193-i*.097,.146*i,.784,.111,.258,archive?0x673b75:0x584050,.033);
    if(id==='stargazer_terrace')m.group(.041,.359,-.121,0,()=>badge(m,0,0,0,.141,gold,5),1,-1.47);
    else {
      const c=archive?0x936eee:0xff7521;
      m.ellipsoid(.015,.333,-.031,.218,.102,.132,c,7,4);
      m.ellipsoid(.022,.363,-.01,.151,.086,.078,archive?0xb5e6f1:gold,7,4);
    }
  }else if(/kelong|porcelain|shipyard|netmakers/.test(id)){
    for(const d of sides){
      m.frustum(d*.346,.244,-.132,.094,.087,.377,wood,8);
      m.frustum(d*.346,.428,-.132,.079,.079,.019,jute,8);
      if(!lod)m.frustum(d*.346,.343,-.132,.106,.103,.049,cedar,8);
      m.rod(-.341,.289+d*.054,-.167,.353,.289+d*.054,-.167,.048,wood);
    }
    if(id==='old_shipyard'||id==='ubin_netmakers_dig'){
      for(let j=0;j<3;j++)m.group(.071,.169+j*.029,.086,0,()=>loop(m,0,0,0,.201,.202,.022,jute,13),1,-1.554);
      if(id==='old_shipyard')m.rod(-.359,.193,.144,.235,.351,.219,.092,teak,8);
    }else{
      plate(m,-.104,.037,.486,.956,lod);
      plate(m,.142,.17,-.916,.693,lod);
      if(id.includes('porcelain'))m.frustum(.199,.225,-.051,.071,.132,.209,pearl,11);
    }
  }else if(id==='changi_village_dig'){
    m.block(.083,.193,-.123,.446,.164,.311,0x9e794e);
    for(let i=0;i<3;i++)m.box(.083,.299+i*.124,-.123,.188,.12,.173,i%2?wood:cedar);
    for(let j=-1;j<=1;j++){
      m.block(j*.178,.168,.19,.176,.037,.161,pearl);
      if(!lod)m.group(j*.178,.196,.19,0,()=>badge(m,0,0,0,.073,blue,6),1,-1.57);
    }
  }else if(id==='kampong_ruins'||id==='hermit_camp'||id==='ubin_dig'){
    cut(m,-.057,.019,.231,id==='kampong_ruins'?0xae4f2b:0x968476);
    m.rod(.056,.172,.186,.368,.354,.079,.037,id==='hermit_camp'?0x999351:cedar);
    if(id==='ubin_dig')for(let i=-2;i<=2;i++)m.box(i*.136,.257,-.228,.124,.289,.144,0x756457);
    else if(id==='hermit_camp')for(let i=0;i<4;i++)m.ellipsoid(.092*i,.156,.303,.048,.041,.046,jade,7,4);
  }else {
    for(let j=-2;j<=2;j++){
      m.box(.151*j,.247,-.212,.157,.27,.135,earth);
      if(!lod)rosette(m,.15*j,.365,-.226,.115,lime,4);
    }
    m.group(-.033,.216,.049,.354,()=>{
      m.ellipsoid(0,0,0,.286,.047,.174,0x5b754e,7,4);
      m.ellipsoid(-.113,.039,.057,.12,.016,.051,0x95ac76,6,3);
    },1,.299,.107);
    if(id==='fort_canning_dig')m.group(.293,.168,.14,0,()=>loop(m,0,0,0,.094,.078,.019,gold,10),1,-1.3);
  }
}
export function dig(o,lod){
  const port=fieldArt(o).startsWith('port_');
  return [m=>pit(m,o.objId,lod,port),1.146,.711,'dig'];
}
