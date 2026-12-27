// The field guides' equipment should identify the job even when the name
// label is hidden. These attachments share the torso's cached transform.
import {badge,bead,brass,gleam,gold,ink,leather,loop,pearl,sides,silver,steel,stroke} from '../../preview-3d/models/figure.js';
import {leaves} from '../../preview-3d/models/headwear.js';

const red=0xee3424,canvas=0xc68038,green=0x525e24;
function fieldGlass(m,x,y,z,k){
  m.group(x,y,z,0,()=>{
    for(const d of sides){
      m.rod(.114*d,.109,-.046,.135*d,-.094,.044,.085,ink,9);
      m.rod(.135*d,-.082,.038,.142*d,-.124,.069,.098,steel,9);
      m.ellipsoid(.144*d,-.128,.069,.073,.046,.066,0x33527d,8,5);
      bead(m,.144*d-.019,-.146,.103,.024,silver);
    }
    m.block(0,.021,-.004,.206,.092,.075,0x45465a,.019);
  },k);
}
function trailPack(m,id){
  const camp=id==='rq_kamal'||id==='life_hiker';
  const color=camp?canvas:green;
  for(const d of sides) {
    m.block(.31*d,.488,-.382,.168,.279,.187,color,.031);
    m.block(.312*d,.551,-.33,.179,.093,.143,leather,.024);
    m.box(.307*d,.528,-.26,.042,.049,.016,gold);
  }
  if(camp){
    m.rod(-.394,.921,-.478,.394,.921,-.478,.14,0xd99346,11);
    for(const d of sides){
      m.rod(.203*d,.921,-.478,.264*d,.921,-.478,.151,leather,11);
      m.rod(.394*d,.921,-.478,.409*d,.921,-.478,.089,gleam,10);
      m.rod(.408*d,.921,-.478,.416*d,.921,-.478,.042,canvas,8);
    }
  }
}
function waterBottle(m,x,y,z){
  m.frustum(x,y,z,.072,.069,.213,0x206eb7,10);
  m.frustum(x,y+.11,z,.072,.041,.04,0x83ccf0,10);
  m.frustum(x,y+.144,z,.049,.05,.043,ink,9);
  m.frustum(x,y-.01,z,.073,.073,.059,pearl,10);
}
function pocket(m,x,y,z,c) {
  m.block(x,y,z,.143,.151,.035,c,.019);
  m.block(x,y+.042,z+.026,.155,.053,.033,leather,.013);
  bead(m,x,y+.022,z+.049,.016,gold);
}

export function fieldTrips(m,s) {
  const {id,extra}=s;
  if(extra==='pack' && id!=='event_merchant') trailPack(m,id);
  if(id==='event_merchant'){
    m.frustum(0,.501,-.456,.25,.338,.513,canvas,12);
    for(const y of [.336,.519,.688])m.frustum(0,y,-.456,.283+(y-.336)*.193,.291+(y-.336)*.193,.022,leather,11);
    for(let j=-1;j<2;j++){
      const x=.24*j;
      bead(m,x,.768,-.411,.138,j===1?0xd52a2d:gold);
      m.rod(x,.792,-.397,x+.029,1.136,-.42,.039,leather,6);
      bead(m,x+.031,1.146,-.417,.057,brass);
    }
  }
  if(id==='rq_ah_peng') {
    m.frustum(0,.397,0,.466,.468,.066,red,16);
    const cup=0x9f4223;
    m.group(.323,.504,.39,-.24,()=>{
      m.frustum(0,0,0,.108,.132,.143,cup,11);
      m.frustum(0,.085,0,.15,.142,.032,gold,11);
      m.frustum(0,.105,0,.121,.125,.018,0x9c1d1a,11);
      badge(m,0,-.004,.119,.054,pearl,5);
    });
  }
  if(id==='life_hiker'||id==='rq_diver_kai'||id==='rq_ranger_boon')waterBottle(m,.331,.482,.333);
  if(id==='rq_keeper_hui'||id==='transit_caretaker'||id==='rq_diver_kai') {
    for (const d of sides) m.rod(.208*d,.753,.386,.113*d,.542,.476,.014,ink,5);
    fieldGlass(m,0,.482,.482,id==='rq_diver_kai'?.768:.947);
  }
  if(id==='rq_ranger_siti'||id==='rq_kamal'||id==='rq_mei_ling'){
    const sign=id==='rq_ranger_siti'?1:-1;
    m.group(.321*sign,.62,.333,.463*sign,()=>{
      m.block(0,.036,0,.135,.204,.072,ink,.021);
      m.box(0,.047,.041,.097,.082,.014,0x3c7f86);
      m.rod(.025,.118,0,.046,.329,0,.016,ink,6);
      bead(m,0,-.019,.049,.017,red);
    });
    if(id==='rq_kamal'){
      m.frustum(0,.741,0,.465,.452,.086,red,16);
      m.tri([-.186,.729,.416],[0,.553,.471],[.16,.737,.438],red);
    }
  }
  if(id==='pest_officer'||id==='rq_hafiz'||id==='town_kampong_rahim'){
    for(const d of sides)pocket(m,d*.18,.553,.412,id==='pest_officer'?0x96a34e:canvas);
    if(id==='pest_officer'){
      m.frustum(0,.555,-.447,.2,.187,.561,pearl,11);
      for(const y of [.337,.781])m.frustum(0,y,-.451,.215,.216,.044,gold,10);
      m.frustum(0,.87,-.447,.111,.119,.09,ink,9);
      stroke(m,[[.12,.301,-.471],[.434,.254,-.311],[.572,.234,.028],[.563,.331,.192],[.455,.503,.265]],.027,ink,6,true);
      m.rod(.455,.46,.265,.447,.866,.283,.042,brass,8);
      m.rod(.447,.866,.283,.535,.924,.316,.029,ink,6);
      m.rod(.535,.924,.316,.602,.941,.338,.041,gold,7);
    }
  }
  if(id==='rq_darren'){
    m.group(.397,.448,.143,.772,()=>{
      const at=i=>[Math.cos(i*Math.PI/8)*.263,Math.sin(i*Math.PI/8)*.29,0];
      for(let i=0;i<16;i++) {
        const c=i%4===2?pearl:red;
        m.rod(...at(i),...at(i+1),.079,c,8);
        bead(m,...at(i),.077,c,7);
      }
      loop(m,0,0,.012,.35,.382,.014,leather,16);
    });
    for(const d of sides) m.rod(.169*d,.737,.414,0,.497,.466,.013,pearl,5);
    m.ellipsoid(0,.472,.472,.048,.063,.035,gold,7,4);
  }
  if (id==='rq_rajoo'||id==='rq_monk'){
    for(let i=0;i<8;i++){const a=(i-3.5)*.229;bead(m,.466*Math.sin(a),.651-.097*Math.cos(2*a),.443*Math.cos(a),.031,leather);}
  }
  if(id==='life_ah_huat'||id==='life_auntie_kim'||id==='hawker'||id==='town_punggol_fen'){
    m.block(0,.382,.408,.257,.157,.045,id==='life_ah_huat'?pearl:0xd62735,.019);
    m.box(0,.441,.435,.259,.024,.012,pearl);
    if(id==='life_ah_huat') {m.rod(-.307,.927,.325,-.408,.855,.259,.012,leather,5);}
  }
  if(id==='jade_merchant'){
    m.frustum(0,.435,0,.475,.473,.087,0xa53125,16);
    m.block(0,.447,.469,.142,.103,.036,gold,.012);
    bead(m,0,.448,.498,.045,0x169a66);
    m.frustum(.353,.388,.349,.079,.118,.123,brass,8);
    leaves(m,.353,.46,.349,.84);
  }
}
