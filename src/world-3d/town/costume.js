// Clothing follows the rounded A-Worthy body. Keep the brow and smile
// clear, including when looking down from the street camera.
import {toque,bandanna,goggles} from './headbands.js';
import {localCap} from './milliner.js';
import {scarf,veil} from './scarves.js';
import {lock} from './hair.js';
import { finish,surface } from '../../preview-3d/surfaces.js';
import {badge,bead,gold,ink,pearl,leather,sides} from '../../preview-3d/models/figure.js';
import {flower,headwear,glasses} from '../../preview-3d/models/headwear.js';
import {hatTrim} from '../../preview-3d/models/millinery.js';
import {straw} from '../../preview-3d/models/strawBrims.js';
import {salon} from './salon.js';
import {strawHat} from './headpieces.js';
import {shade} from '../creatures/shapes.js';

export function faceDetails(m,{id,extra}){
  if(extra==='specs')glasses(m,leather);
  if(extra==='moustache'){
    const grey=id==='rq_osman'||id==='rq_ah_peng'||id==='rq_uncle_seng'||id==='transit_hawker';
    const c=grey?0x86675f:0x3d222a;
    const down=id==='rq_osman'||id==='town_kranji_muthu';
    surface(m,finish.hair,()=>{
      for(const d of sides){
        lock(m,[[.009*d,.97,.344,.008],[.046*d,.979,.351,.022],[.099*d,.963,.349,.024],
          [.148*d,.953,.34,.016],[.173*d,down?.942:.978,.323,.002]],c);
        if(!m.coarse)lock(m,[[.013*d,.973,.348,.006],[.049*d,.983,.359,.008],
          [.107*d,.968,.355,.007],[.153*d,.953,.344,.001]],grey?0xc4b3a0:0x975f45);
      }
    });
  }
}

const scarlet=0xe12b3c,navy=0x21336a;
export function localHead(m,s) {
  const {cap:hat,cloth,trim,id}=s;
  const dark=shade(cloth,.68);
  if(id!=='story_messenger')salon(m,s);
  if(scarf(m,s))return;
  if(id==='life_ah_huat'||hat==='bowtie'||hat==='kerchief')return bandanna(m,s);
  if(hat==='chef')toque(m);
  else if(hat==='halo')veil(m);
  else if(hat==='conical'||hat==='straw'){
    m.group(0,.031,0,0,()=>strawHat(m,{cap:'conical',trim:leather}),1,-.082,-.077);
  } else if(hat==='sun'||hat==='feather'){
    const field=id.startsWith('rq_')||id==='transit_caretaker';
    const band=id==='rq_mei_ling'?0x156e80:id.startsWith('rq_ranger_')?0x517338:id==='marina_high_roller'?scarlet:0x96492a;
    m.group(0,.043,-.031,.043,()=>straw(m,hat==='feather'?0x6caa30:0xffbe4c,band,hat==='feather'?'felt':field?'field':'sun'),1,-.076,.083);
    if(hat==='feather'){
      m.curve([[.28,1.41,.249,.009,scarlet],[.336,1.526,.235,.069],[.439,1.638,.203,.067],[.603,1.708,.135,.002]],9);
      m.rod(.267,1.39,.29,.529,1.671,.193,.009,gold);
    }
  } else if(hat==='pilot'||hat==='diver')goggles(m,s);
  else if(hat==='wrap') {
    headwear(m,id,[dark,pearl,gold,'turban']);
  } else if(hat==='turban'&&id==='town_kranji_jit'){
    headwear(m,id,[0x192751,0x3556ad,0xff9f78,'turban']);
  } else if (!localCap(m,s)&&!['flower','curls','grey','bun','knots','comb','part','tuft'].includes(hat)) {
    const crown=id==='rq_ah_peng'?scarlet:id==='town_changi_dev'?0x335097:hat==='tricorn'?navy:cloth;
    const hatPattern=[dark,crown,trim,hat];
    headwear(m,id,hatPattern);
    if(hat==='helm'||hat==='wizard'){
      surface(m,hat==='helm'?finish.metal:finish.cloth,()=>hatTrim(m,id,hatPattern));
    }
    if(id==='rq_ah_peng')bead(m,0,1.599,0,.062,scarlet);
  }
  if(hat==='sun'){
    const c=id==='rq_mei_ling'?0x156e80:id==='rq_ranger_siti'||id==='rq_ranger_boon'?0x517338:0x96492a;
    if(id==='town_changi_adeline')flower(m,.224,1.396,.337,.105,0xf65c82);
    if(id==='rq_mei_ling'||id.startsWith('rq_ranger_')){
      bead(m,-.183,1.437,.286,.062,c);
      badge(m,-.183,1.438,.34,.042,gold,6);
    }
  }
  faceDetails(m,s);
  if (id==='mercenary_duellist') for(let i=0;i<6;i++) {
    m.ellipsoid(.287+i*.043,1.591+.096*Math.sin(i*.548),-.084,.083,.069,.046,i%2?0x26956b:0x53c882,7,4);
  }
  if (id==='town_kranji_jit'){
    for(let j=-4;j<=4;j++){
      const x=.054*j,k=Math.abs(j)/4,z=.361-.079*k*k;
      m.curve([[x,.834+.164*k,z-.043,.031,ink],[x,.814+.105*k,z,.056,ink],
        [x*.96,.732+.077*k,z+.05,.052,0x302038],[x*.83,.644+.116*k,z+.061,0]],8);
    }
  }
}
