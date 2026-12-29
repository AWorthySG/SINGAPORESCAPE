// Clothing follows the rounded A-Worthy body. Keep the brow and smile
// clear, including when looking down from the street camera.
import {localCap} from './milliner.js';
import {scarf} from './scarves.js';
import {lock} from './hair.js';
import { finish,surface } from '../../preview-3d/surfaces.js';
import {badge,bead,brass,gold,gleam,ink,pearl,leather,loop,sides,stroke} from '../../preview-3d/models/figure.js';
import {flower,headwear,glasses} from '../../preview-3d/models/headwear.js';
import {straw} from '../../preview-3d/models/strawBrims.js';
import {salon} from './salon.js';
import {strawHat} from './headpieces.js';
import {shade} from '../creatures/shapes.js';

const hair=0x302038,scarlet=0xe12b3c,navy=0x21336a;
function goggles(m,s) {
  const dive=s.cap==='diver',frame=dive?0x498fd0:0x66312b;
  m.ellipsoid(0,1.204,-.098,.395,.333,.291,dive?navy:hair,14,8);
  for (const d of sides) {
    m.group(.144*d,1.35,.263,d*.32,()=>{
      m.ellipsoid(0,0,0,.158,.114,.074,ink,11,6);
      m.ellipsoid(0,0,.026,.143,.096,.073,frame,10,6);
      m.ellipsoid(0,.004,.047,.124,.081,.062,0x275284,11,5);
      m.ellipsoid(-.033,.027,.106,.059,.017,.009,0xa8f5ff,7,4);
    });
    m.rod(d*.26,1.345,.199,d*.398,1.211,.024,.039,frame,7);
  }
}
export function localHead(m,s) {
  const {cap:hat,cloth,trim,id,extra}=s;
  const dark=shade(cloth,.68);
  if(id==='story_messenger'){
    m.group(0,1.375,0,.31,()=>{
      m.ellipsoid(0,.054,-.026,.334,.171,.321,pearl,18,9);
      m.frustum(0,.008,0,.351,.323,.083,0xefe2d6,17);
      for(const d of sides)m.group(-.314,0,.036,0,()=>m.ellipsoid(-.09,.018,0,.112,.05,.058,pearl,10,5),1,0,d*.54);
    },1,0,.201);
    return;
  }
  salon(m,s);
  if(scarf(m,s))return;
  if(id==='life_ah_huat'){
    m.ellipsoid(0,1.357,-.059,.374,.197,.341,scarlet,17,8);
    for(const d of sides)m.group(-.339,1.326,.11,0,()=>m.ellipsoid(-.116,.026,0,.153,.073,.076,scarlet,10,6),1,0,d*.464);
    bead(m,-.357,1.318,.133,.076,0xbd1e22);
    return;
  }
  if(localCap(m,s)){
    // Eyewear, pins, facial hair and tools are fitted below.
  }else if(hat==='halo'){
    m.group(0,1.619,0,0,()=>loop(m,0,0,0,.256,.242,.034,gold),1,1.57);
    m.ellipsoid(0,1.04,-.152,.465,.458,.296,pearl,14,7);
    for(const d of sides) stroke(m,[[d*.228,1.421,.142],[d*.383,1.21,.134],[d*.48,.837,.058],[d*.55,.722,.113]],.047,gold);
  } else if(hat==='conical'||hat==='straw'){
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
  else if(hat==='bowtie'||hat==='kerchief') {
    const c=hat==='kerchief'?pearl:trim;
    m.frustum(0,1.338,0,.382,.356,.086,c,16);
    for (const d of sides) m.group(-.175,1.413,.269,0,()=>{
      m.ellipsoid(.102*d,.05,0,.114,.065,.052,c,9,4);
    },1,0,d*.427);
    bead(m,-.175,1.424,.307,.065,c);
  } else if(hat==='wrap') {
    headwear(m,id,[dark,pearl,gold,'turban']);
  } else if(hat==='turban'&&id==='town_kranji_jit'){
    headwear(m,id,[0x192751,0x3556ad,0xff9f78,'turban']);
  } else if (!['flower','curls','grey','bun','knots','comb','part','tuft'].includes(hat)) {
    const crown=id==='rq_ah_peng'?scarlet:id==='town_changi_dev'?0x335097:hat==='tricorn'?navy:cloth;
    headwear(m,id,[dark,crown,trim,hat]);
    if(id==='rq_ah_peng'){
      bead(m,0,1.599,0,.062,scarlet);
      for(const d of sides)for(let i=0;i<3;i++)
        bead(m,.319*d,1.247-.074*i,-.084+.05*i,.099,0x82757b);
    }
  }
  if(hat==='sun'){
    const c=id==='rq_mei_ling'?0x156e80:id==='rq_ranger_siti'||id==='rq_ranger_boon'?0x517338:0x96492a;
    if(id==='town_changi_adeline')flower(m,.224,1.396,.337,.105,0xf65c82);
    if(id==='rq_mei_ling'||id.startsWith('rq_ranger_')){
      bead(m,-.183,1.437,.286,.062,c);
      badge(m,-.183,1.438,.34,.042,gold,6);
    }
  }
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
export function villageDress(m,s,r){
  const {id,cloth,trim}=s;
  if(id==='rq_diver_kai')for(const d of sides)
    stroke(m,[[d*.372,.75,-.265],[d*.49,.594,.154],[d*.26,.49,.412]],.043,gold);
  if (id==='town_ubin_kenny')for(let i=0;i<3;i++)
    m.frustum(0,.459+i*.115,0,r+.012,r+.013,.047,i%2?navy:pearl,15);
  const plaid=id==='johor_bahru_guide'||id==='hawker'||id==='town_changi_suresh';
  const pattern=plaid||s.cap==='hood'||s.cap==='scarf'||/_(shop|weaver|hawker)$/.test(id)
    ||id==='town_temasek_suraya'||s.extra==='brocade'||id==='life_ubin_mum';
  // Stitch to the two different radii of the hem and waist. An ornament
  // using the outer shoulder radius would hover beside the skirt in profile.
  const skirt=['apron','brocade','checks','star'].includes(s.extra);
  if(pattern)for(let i=0;i<14;i++){
    const a=i*Math.PI/7,top=i%2;
    const w=r-(top?.016:skirt?.021:.037);
    const depth=top?.907:.93;
    m.group(Math.sin(a)*w,.293+top*.111,Math.cos(a)*w*depth,a,()=>{
      if(plaid)m.block(0,0,0,.071,.07,.014,i%2?cloth:trim,.005);
      else {
        badge(m,0,0,.003,.04,shade(trim,1.16),5);
        bead(m,0,0,.012,.012,gold);
      }
    });
  }
  if(id==='rq_wei_jie'||id==='rq_goh'||id==='museum_curator'||id==='town_changi_dev'){
    m.block(.164,.612,r*.945,.134,.176,.039,ink,.014);
    m.box(.164,.606,r*.945+.022,.111,.136,.015,pearl);
    m.box(.164,.627,r*.945+.031,.086,.038,.009,0x2990a1);
  }
}
