import { wood,teak,jade,cedar,jute,gold,ink,pearl,lime,slate,sides,tau,loop,rosette } from './details.js';
import { boulder,pebble } from '../../preview-3d/strata.js';
import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { scallop } from './nacre.js';
import { fieldArt } from '../paint/field.js';
import { brick,basalt,cutaway,masonry,porcelain,shard,relief,medallion,slat,mortar } from './relics.js';

function kiln(m,dragon,lod){
  surface(m,F.masonry,()=>{
    m.ellipsoid(0,.266,-.097,.387,.32,.361,0x753222,12,7);
    for(let i=0;i<5;i++) {
      const r=.369-.01*i*i;
      for(let j=0;j<14;j++){
        const a=(j+.5*(i%2))*tau/14;
        if(Math.cos(a)>.834&&i<3)continue;
        m.group(r*Math.sin(a),.163+i*.095,-.087+r*Math.cos(a),a,()=>{
          m.block(0,0,0,r*.429,.091,.102,(j+i)%3?0xc6592a:cedar,.013);
        });
      }
    }
    m.frustum(0,.592,-.077,.193,.182,.039,brick,14);
    m.frustum(0,.61,-.077,.139,.142,.018,0x3a1820,14);
    m.ellipsoid(0,.194,.235,.166,.163,.109,0x291d22,11,6);
    for(let i=0;i<9;i++){
      const a=Math.PI*i/8;
      m.group(.186*Math.cos(a),.18+.181*Math.sin(a),.335,0,
        ()=>m.block(0,0,0,.084,.066,.12,i%2?0xdd712c:0xb84f21,.009),1,0,a);
    }
  });
  if(dragon){
    // The head is the keystone over the firebox.
    for(const d of sides){
      m.ellipsoid(d*.086,.497,.267,.117,.084,.103,0xc75120,8,4);
      m.ellipsoid(d*.091,.504,.348,.029,.021,.022,ink,7,4);
      m.curve([[.047*d,.517,.367,.019,0xb75c23],[.14*d,.564,.253,.031,0xe99231],
        [.211*d,.636,.214,.027,cedar],[.312*d,.668,.019,.002,jute]],7);
      m.frustum(d*.108,.366,.399,.004,.029,.091,jute,7);
    }
    m.ellipsoid(0,.457,.361,.139,.061,.119,0xdd7426,9,5);
    for(const d of sides)m.ellipsoid(d*.059,.468,.457,.021,.023,.024,teak,6,4);
  }else if(!lod)for(let i=0;i<6;i++)pebble(m,.128*Math.sin(2.4*i),.094,.329+.067*Math.cos(2.4*i),.047,.066,.058,slate,i);
  if(!lod)shard(m,-.267,.112,.233,-.311,.144,.313,lod,dragon);
}

function stonework(m,id,lod){
  const archive=id==='empyrean_archive',star=id==='stargazer_terrace';
  for(let j=0;j<2;j++)for(const d of sides){
    m.group(.194*d,.117+j*.078,.198-j*.304,d*.147,
      ()=>boulder(m,.222,.144,.177,basalt,d+j,.167,true));
  }
  if(star)return medallion(m,.029,.303,-.12,.145,lod,true);
  const col=archive?0x644cbc:0xdc620f;
  m.group(.068,.254,.089,.257,()=>{
    surface(m,F.crystal,()=>m.lathe([[-.071,0,0,0x893e3c],[-.056,.216,.13,col],[0,.239,.159,col],
      [.054,.196,.129,archive?0x9267fb:0xff9312],[.107,.144,.079,archive?0x80cfed:0xffc334],
      [.119,0,0,pearl]],10,archive,true));
    if(!lod)for(const d of sides)m.group(.136*d,.044,.027,0,
      ()=>loop(m,0,0,0,.046,.121,.011,archive?0xdbc1ff:gold,13),1,-1.418);
  },1,.212,-.079);
}

function timber(m,id,lod,port) {
  const wharf=id==='porcelain_wharf_dig',ship=id==='old_shipyard';
  if(!ship)for(const d of sides){
    slat(m,d*.308,-.104,d>0?.218:.279,lod);
    if(wharf||port){
      m.rod(-.342,.308+d*.047,-.221,.343,.346+d*.047,-.221,.047,wood);
      if(!lod)for(let i=0;i<3;i++)m.frustum(d*.309,.291+i*.031,-.106,.111,.113,.024,jute,9);
    }
  }
  if(ship||id==='ubin_netmakers_dig') {
    if(ship){
      m.group(-.059,.184,-.019,.32,()=>{
        m.rod(-.369,0,0,.369,0,0,.116,wood,13);
        for(const d of sides){
          m.rod(.36*d,0,0,.391*d,0,0,.096,cedar,12);
          if(!lod)for(let j=0;j<3;j++){
            const path=[[.377*d,.012,.103,.009,teak],[.223*d,.056,.099,.019,cedar],
              [.071*d,.027,.113,.012,wood],[-.161*d,.032,.113,.005,teak]];
            m.group(0,0,0,0,()=>m.sweep(path,5,true),1,j*.71);
          }
        }
      },1,0,.103);
      medallion(m,.206,.161,.214,.151,lod,true);
    }else{
      for(let j=0;j<4;j++)m.group(.021,.149+j*.024,.038,0,
        ()=>loop(m,0,0,0,.105+.026*j,.101+.029*j,.019,jute,17),1,-1.564);
      shard(m,-.206,.123,.283,.741,.141,.307,lod);
    }
  }else{
    shard(m,-.125,.127,.139,-.716,.209,.319,lod);
    shard(m,.149,.128,.093,.224,.173,.11,lod);
    if(wharf)m.group(.123,.091,-.089,-.721,()=>porcelain(m,lod),.61,.457);
  }
}

function pit(m,id,lod,port){
  const beach=id==='coastal_midden',stone=/stargazer|courtyard|ubin_dig/.test(id);
  const earth=beach?0xc68b4f:stone?0x806259:0x874222;
  cutaway(m,stone,beach,earth,lod);
  if(!port){
    for(const d of sides) {
      const x=.421*d,z=-.179;
      m.frustum(x,.246,z,.03,.027,.442,wood,8);
      for(let i=0;i<3;i++)m.frustum(x,.371+i*.023,z,.032,.034,.019,jute,9);
      m.frustum(x,.461,z,.032,.033,.011,cedar,8);
      rosette(m,x,.183,z,.137,lime,5);
    }
    m.curve([[-.411,.407,-.183,.01,jute],[0,.383,-.188,.009,jute],[.417,.404,-.182,.01,jute]],6);
  }
  if(id==='dragon_kiln_dig'||id==='mandai_kiln_dig')return kiln(m,id==='dragon_kiln_dig',lod);
  if(/stargazer|courtyard|empyrean/.test(id))return stonework(m,id,lod);
  if(/kelong|porcelain|shipyard|netmakers/.test(id))return timber(m,id,lod,port);
  if(beach){
    scallop(m,-.167,.133,.214,.334,.887,0xffb88b,lod);
    m.group(.199,.099,.097,0,()=>mortar(m,false,false,lod),.621);
  }else if(id==='temasek_palace_dig'||id==='river_godowns'){
    masonry(m,brick,lod);
    if(id==='temasek_palace_dig')relief(m,lod);
    else {
      for(let i=0;i<3;i++)medallion(m,-.256+.094*i,.163+.016*i,.117+.059*(i%2),.116,lod);
      shard(m,.171,.133,.138,-.272,.201,.328,lod);
    }
  }else if(id==='melaka_pottery_dig'){
    m.group(-.094,.134,.002,.017,()=>porcelain(m,lod),1,0,.219);
    m.rod(.138,.161,.227,.346,.612,.137,.024,wood,8);
    m.block(.147,.201,.227,.094,.124,.039,slate);
    shard(m,.097,.14,.186,.571,.162,.155,lod);
  }else if(id==='changi_village_dig'){
    m.block(.143,.193,-.114,.294,.133,.257,0x906749);
    m.block(.143,.282,-.114,.246,.07,.226,0xd8a262);
    for(let j=-1;j<=1;j++){
      m.group(.143+.059*j,.319,-.114,0,()=>m.block(0,.124,0,.054,.219+.016*j,.167,j?wood:cedar),1,0,-.039);
      shard(m,j*.178,.147+j*.013,.167,j*.973,.169,.193,lod);
    }
  }else if(/kampong_ruins|hermit_camp|ubin_dig/.test(id)){
    const mill=id==='ubin_dig';
    if(mill)masonry(m,0x69564a,lod);
    else if(id==='kampong_ruins')slat(m,-.311,-.139,.221,lod);
    m.group(-.087,.107,.109,0,()=>mortar(m,id!=='kampong_ruins',mill,lod),mill?.88:1);
    m.rod(.061,.267,.103,.338,.389,.039,.039,id==='hermit_camp'?0x999351:cedar,8);
    if(id==='hermit_camp')for(let i=0;i<3;i++){
      m.group(.071+i*.086,.147,.283,0,()=>loop(m,0,0,0,.052,.061,.017,jade,12),1,-1.493);
    }
  }else {
    const fort=id==='fort_canning_dig';
    shard(m,-.123,.142,.112,fort?.284:-.447,.349,.529,lod,true);
    if(fort)m.group(.219,.147,.164,0,()=>loop(m,0,0,0,.125,.103,.023,gold,17),1,-1.371);
    else if(!lod)for(const d of sides)m.curve([[.181*d,.336,-.291,.012,jute],
      [.199*d,.214,-.172,.009,cedar],[.266*d,.157,-.073,.004,wood]],5);
  }
}
export function dig(o,lod){
  const port=fieldArt(o).startsWith('port_');
  return [m=>pit(m,o.objId,lod,port),1.146,.711,'dig'];
}
