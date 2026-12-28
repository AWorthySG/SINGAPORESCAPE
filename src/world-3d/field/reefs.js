import {jade,lime,red,slate,pearl,gold,jute,grape,pink,sides,rosette} from './details.js';
import {fieldArt} from '../paint/field.js';
import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {piping} from '../../preview-3d/modelling.js';

import {oyster,abalone,cowrie,spiral,scallop} from './nacre.js';
import {shoals,branching as coral,ribbon,seaGlass,starfish,wreck} from './tidal.js';

export {scallop};
function kelp(m,lod,kind){
  if(kind==='grape_sea_garden'){
    for(let i=0;i<(lod?4:7);i++){
      const a=2.4*i;
      for(let j=0;j<6;j++){
        const r=.092+j*.056;
        m.ellipsoid(r*Math.sin(a),.603-.015*j*j,.83*r*Math.cos(a),.061,.076,.067,(i+j)%3?0x88b41f:0xbeca2d,7,4);
      }
    }
    return;
  }
  const tall=kind==='kelp_channel';
  for(let i=0;i<(lod?6:tall?10:17);i++){
    const a=i*2.4;
    m.group(.137*Math.sin(a),.094,.137*Math.cos(a),a,()=>{
      ribbon(m,tall?.623:.35+.029*(i%4),tall?.061:.118,i,lod);
    },1-.074*(i%3),tall?.095:.182+.174*(i%4));
  }
}
function reef(m,o,lod){
  const id=o.objId,port=fieldArt(o).startsWith('port_');
  const c=port?0x17809f:/shell|lettuce|lagoon|grape|abalone/.test(id)?0xe4b06c:0x74614c;
  shoals(m,id,c,lod,port);
  if(!lod)for(const d of sides)rosette(m,d*.367,.1,-.185,.226,jade,5,.641);
  switch(id){
    case 'oyster_bed':case 'pearl_oyster_reef':case 'abyssal_pearl_bed':{
      const dark=id==='abyssal_pearl_bed',main=id!=='oyster_bed';
      const shell=port?0x6f5298:dark?0x422c69:0x70543c;
      if(!dark)for(const d of sides)oyster(m,.248*d,.11,-.281,.686,false,shell,lod,false);
      oyster(m,0,.131,main?-.123:.021,1.139,main||port,shell,lod,main);
      break;
    }
    case 'abalone_shelf':
      coral(m,-.341,.093,-.134,0,.61,0xe25a54,lod);
      abalone(m,lod);break;
    case 'shell_shallows':
      scallop(m,-.149,.082,.063,.356,1.32,pink,lod);
      scallop(m,.221,.118,-.019,-.364,1.017,0xf29143,lod);break;
    case 'sea_lettuce_bed':case 'grape_sea_garden':case 'kelp_channel':
      kelp(m,lod,id);if(!lod&&id!=='sea_lettuce_bed')coral(m,-.33,.107,-.16,0,.684,red,true);break;
    case 'sapphire_grotto':case 'penyengat_glass_bed':case 'sea_glass_cove':{
      const gem=id==='sapphire_grotto';
      seaGlass(m,gem,id==='penyengat_glass_bed',lod);
      if(gem)coral(m,.33,.118,.149,0,.348,pink,true);
      break;
    }
    case 'sunken_junk':
      wreck(m,lod);
      rosette(m,.227,.335,.218,.161,lime,5);break;
    case 'sunken_palace':
      m.group(.031,.287,-.131,.321,()=>{
        m.lathe([[-.297,.166,.166,0xa67352],[-.24,.158,.158,gold],[-.221,.146,.146,0xd39258],
          [-.196,.129,.129,0xebad6a],[.204,.118,.118,0xc67632],[.23,.141,.141,0xf3a444],
          [.262,.163,.163,0xa16a42],[.302,.168,.168,0xf4b658],[.317,0,0,gold]],14,true,true);
        if(!lod)for(let i=0;i<12;i++){
          const a=i*Math.PI/6,x=.124*Math.sin(a),z=.124*Math.cos(a);
          m.rod(x,-.201,z,x,.199,z,.012,i%2?jute:0xbc7348,5);
        }
      },1.129,.057,-.756);
      for(let i=0;i<3;i++)m.block(.256,.087+i*.071,.301-i*.112,.367,.098,.134,0xa1845d);
      spiral(m,-.216,.182,.217,.728,.148,lod);break;
    case 'moonlit_lagoon':
      spiral(m,-.206,.246,.081,.851,.524,lod);
      spiral(m,.171,.287,-.081,1.071,-.29,lod);
      if(!lod)ribbon(m,.418,.066,.375,true);
      break;
    case 'cowrie_reef':
      cowrie(m,-.139,.243,.051,-.811,1.186,lod);
      cowrie(m,.212,.171,.207,.802,.677,lod);
      cowrie(m,.239,.174,-.197,.411,.723,lod);
      break;
    case 'star_coral_trench':
      for(let i=0;i<3;i++){
        const a=i*2.18;
        m.group(.237*Math.sin(a),i===1?.231:.191,.231*Math.cos(a),a,
          ()=>starfish(m,i===2?0x6a46bf:0x4445bd,lod),i===1?1.311:.931,.179);
      }break;
    default:{
      const black=id==='black_coral_reef',dragon=id==='dragon_coral_reef',rift=id==='rift_reef',purple=id==='empyrean_reef';
      if(black||rift)for(const d of sides){
        m.group(.201*d,.116,.123,.83*d,()=>coral(m,0,0,0,.24,rift?.688:.718,rift?0xde4d71:0x281835,lod),1,.13,-.599*d);
      }
      coral(m,-.109,.106,-.086,.194,1.009,black?0x3f3247:dragon?0xe14a24:purple?0xb238bc:rift?0x983187:0xe63728,lod,dragon);
      coral(m,.224,.119,.078,-.48,.694,black?slate:dragon?red:purple?0x345af6:rift?grape:pink,lod);
      if(purple||port)scallop(m,-.178,.123,.212,.366,.601,0xf2ab61,lod);
    }
  }
}
export function dive(o,lod) {
  return [m=>reef(m,o,lod),1.133,.794,'reef',lod?null:(m,t)=>{
    for (let i=0;i<4;i++) {
      const p=(t*.65+i*.25)%1,r=(.019+.024*p)*Math.min(1,p*19,(1-p)*8);
      if(r<.005)continue;
      // Leave the centre transparent, even on the opaque ground pass.
      m.group(.294*Math.sin(i+.38*t)+.029*Math.sin(3*t+i),.231+.594*p,.281*Math.cos(i),i*2.693,()=>{
        surface(m,F.wet,()=>{
          piping(m,s=>[Math.cos(3.17*s),.887*Math.sin(3.17*s),0],7,s=>.084*Math.sin(Math.PI*s),pearl,3);
          piping(m,s=>[.47*Math.cos(2.68*s),-.857*Math.sin(2.68*s),.868*Math.cos(2.68*s)],6,
            s=>.074*Math.sin(Math.PI*s),0x76dee4,3);
          m.ellipsoid(-.332,.664,.361,.142,.143,.142,pearl,5,3);
        });
      },r,.184,.371);
    }
  }];
}
