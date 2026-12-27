import {wood,teak,cedar,jute,ink,slate,pearl,jade,lime,gold,pink,red,glass,rosette,blossom,leaf,loop,sides,stroke} from './details.js';
import {oldWood} from './habitats.js';
import {blades} from './sprays.js';
import {fieldArt} from '../paint/field.js';

// Wildlife is animated separately. The trap, trail, den or other habitat
// should still identify the species after the animal has gone.
export function hide(m,o,lod){
  const id=o.objId;
  const path=id==='qilin_trail'||id==='naga_track';
  if(id==='crocodile_trap'){
    for(const d of sides) {
      m.rod(-.403,.146,d*.331,.403,.146,d*.331,.055,cedar,7);
      m.rod(d*.424,.144,-.328,d*.424,.144,.328,.057,wood,7);
      for(const f of sides){
        m.frustum(.409*d,.149,.322*f,.043,.041,.269,cedar,7);
        m.frustum(.409*d,.181,.322*f,.061,.062,.055,jute,7);
      }
    }
  }else if(id==='squirrel_trap'||id==='python_trap'||id==='boar_pit'){
    const pit=id==='boar_pit',wire=id==='squirrel_trap';
    m.ellipsoid(.031,.137,-.029,.364,.053,.262,teak,9,4);
    for(const d of sides){
      for(const z of [-.226,.173])m.frustum(.367*d,.294,z,.037,.033,.527,wood,6);
      m.rod(.368*d,.511,-.252,.368*d,.512,.201,.046,cedar);
    }
    if(pit){
      for(const d of sides){
        m.rod(-.371,.516,d*.214,.371,.516,d*.214,.033,0xbe7628,7);
        for(let i=-1;i<=1;i++)m.frustum(.367*d,.486+i*.024,.177,.043,.043,.017,jute,7);
        if(!lod)blades(m,d*.251,.523,-.039,.319,-.484,0x457c16,9,lod,.284);
      }
      blades(m,0,.578,-.126,.401,-.269,0x558326,9,lod,.293);
    }
    else for(let i=-3;i<=3;i++) {
      m.box(.114*i,.535,-.041,.11,.04,.49,wire?cedar:wood);
      m.rod(.114*i,.124,-.226,.114*i,.51,-.226,.019,jute,6);
      if(wire&&!lod)m.rod(.114*i,.117,.211,.114*i,.518,.211,.008,slate,4);
    }
  }else if(id==='colugo_trap'){
    for(const d of sides){
      m.frustum(d*.411,.363,-.17,.074,.055,.719,wood,7);
      blades(m,d*.411,.701,-.17,.235,-.432,0x578927,7,lod,.314);
    }
    for(let i=-2;i<=2;i++)stroke(m,[[-.411,.546,-.114],[.009,.129,.102*i],[.411,.546,-.114]],.015,jute,5);
    for(let j=-1;j<=1;j++)m.rod(j*.17,.204+.082*Math.abs(j),-.176,j*.17,.204+.082*Math.abs(j),.239,.011,cedar,5);
  }else if(id==='owl_hollow'||id==='hornbill_nest'||id==='weaver_colony'){
    const weaver=id==='weaver_colony';
    if(weaver){
      m.ellipsoid(.215,.497,-.27,.159,.204,.142,jute,9,6);
      m.ellipsoid(.214,.476,-.154,.087,.091,.043,wood,7,4);
      m.sweep([[.213,.592,-.244,.059,jute],[.188,.777,-.22,.028],[0,.824,-.143,.023,wood]],6);
    }else{
      m.group(0,0,-.211,0,()=>oldWood(m,id==='owl_hollow',lod));
    }
    blades(m,0,.803,-.266,.41,-.392,0x59941f,9,lod,.274);
    if(!lod)for(const d of sides)rosette(m,.3*d,.251,-.133,.236,lime,6,.584);
  }else if(id==='otter_holt'||id==='dragonfly_pool'||id==='kingfisher_bank'){
    const blue=id==='dragonfly_pool';
    m.ellipsoid(.023,.12,.234,.399,.041,.266,glass,11,4);
    for(let i=-1;i<=1;i++){
      const z=i%2?.337:.414;
      if(blue)m.ellipsoid(.261*i,.166,z,.133,.038,.119,0x769b21,8,4);
      else m.ellipsoid(.333*i,.138,z,.083,.066,.079,0x957158,7,4);
    }
    if(blue)blossom(m,.263,.24,.286,.072,pink);
    if(id==='otter_holt')blades(m,0,.573,-.232,.424,-.193,0x60851e,7,lod,.289);
  }else if(id==='phoenix_roost'||id==='simurgh_perch'||id==='garuda_nest'||id==='siak_stork_perch'||id==='siak_roost'){
    const fire=id==='phoenix_roost',mist=id==='simurgh_perch',stork=id==='siak_stork_perch';
    for(let j=0;j<7;j++) {
      const a=j*.8976;
      if(mist||fire)m.ellipsoid(.389*Math.sin(a),.112,.317*Math.cos(a),.133,.113,.121,mist?pearl:slate,7,4);
    }
    for(let j=0;j<3;j++)m.group((j-1)*.117-.074,.136,.265,j*.411,()=>{
      m.rod(0,0,0,.061,.124,-.077,.012,jute,5);
      leaf(m,0,.031,0,.836,.236,fire?0xff8312:mist?0xb065fe:stork?ink:0x368cc3,.681,.201);
    });
  }else if(id==='orchid_mantis_patch'||id==='moon_hare_glade'||id==='tailorbird_thicket'||id==='sunbird_nest'){
    const bird=id.includes('bird');
    for(let i=0;i<(lod?4:7);i++){
      const a=i*2.399;
      const x=.374*Math.sin(a),z=.306*Math.cos(a),y=bird?.263:.181;
      if(bird)rosette(m,x,y,z,.243,jade,5,.488);
      if(bird&&i%2)continue;
      blossom(m,x,y,z,bird?.069:.107,bird?red:id==='moon_hare_glade'?0x8450d9:pink);
    }
  }else if(id==='lizard_snare'||id==='bird_snare'||id==='tiger_trail'){
    const port=fieldArt(o).startsWith('port_');
    if(port)loop(m,0,.353,-.013,.312,.294,.047,jute,13);
    else m.group(-.147,.159,.281,0,()=>loop(m,0,0,0,.184,.153,.017,jute,10),1,-1.483);
    if(id==='bird_snare')leaf(m,-.144,.181,.297,.812,.216,port?0xeb5f28:0x498bb4,.224);
    if(id==='tiger_trail'){
      m.rod(-.367,.103,-.171,-.304,.572,-.134,.03,wood,6);
      loop(m,-.241,.4,-.129,.083,.121,.021,jute,8);
    }
  }else if(id==='civet_trail'||id==='pangolin_burrow'){
    m.rod(0,.171,-.237,.067,.658,-.264,.089,wood);
    blades(m,.061,.67,-.241,.444,-.322,0x69971d,9,lod);
    for(const d of sides)m.ellipsoid(.198*d,.671,-.122,.064,.082,.059,d>0?red:gold,7,4);
  }else if(id==='flying_fox_roost'){
    blades(m,-.194,.698,-.12,.244,.1,jade,7,lod);
    for(let j=0;j<3;j++)m.ellipsoid(-.221+.099*j,.609,-.084,.055,.068,.056,j%2?red:gold,6,4);
  }else if(id==='fiddler_crab_flat'){
    for(let i=-3;i<=3;i++)m.sweep([[0,.512,-.216,.047,wood],[.1*i,.33,-.232,.031],[.118*i,.11,-.16,.016]],6);
  }else if(path){
    const naga=id==='naga_track';
    if(naga)stroke(m,[[-.336,.147,.23],[-.119,.156,.351],[.132,.153,.25],[.274,.145,.347]],.049,jade,7);
    else for(let i=0;i<3;i++)m.ellipsoid(.258-i*.206,.153,.358-i*.047,.054,.024,.079,0x58eefe,8,4);
  }else if(id==='porcupine_den'||id==='quail_covey'){
    for(const d of sides)blades(m,d*.246,.234,-.27,.297,.774,jade,6,lod,.142);
  }else if(id==='perak_argus'){
    for(let i=-2;i<=2;i++){
      const x=.177*i;
      m.rod(0,.137,-.149,x,.579,-.274,.018,teak);
      m.ellipsoid(x,.577,-.264,.077,.116,.058,cedar,7,4);
      m.ellipsoid(x,.594,-.217,.037,.049,.027,ink,6,4);
    }
  }
}
