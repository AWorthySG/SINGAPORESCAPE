import { slipper } from './mascot.js';
import { finish, surface, tailoring } from '../surfaces.js';
import {inlay} from './etching.js';
import {bootShape} from './apparel.js';
import { rigid, brass, gold, ink, leather, pearl, silver, stroke } from './figure.js';
import { outfits, wardrobes } from './wardrobe.js';

const armour = new Set(['swordsman','knight','lancer','juggernaut','gladiator','halberdier','paladin']);
const sneakers = new Set(['delivery_rider','unemployed','personal_trainer','startup_founder','social_influencer','carpark_attendant']);
const clogs = new Set(['hawker','tailor','florist','kopitiam_barista','staff_nurse','bubble_tea_barista','barber']);
const sandals = new Set(['monk','fisher','durian_seller','karung_guni','dancer','samurai']);
function style(id,cut,look) {
  if(look===5)return 'trainer';
  if(look===1)return 'dress';
  if(look===3||look===6)return 'sandal';
  if(look===7)return 'boot';
  if(look===8||armour.has(id))return 'sabatons';
  if(sneakers.has(id))return 'trainer';
  if(clogs.has(id))return 'clog';
  if(sandals.has(id))return 'sandal';
  if(id==='firefighter'||id==='estate_technician')return 'safety';
  if(cut==='suit'||cut==='tunic'||id==='mrt_controller'||id==='policeman')return 'dress';
  if(cut==='mantle'||cut==='robe'||cut==='wrap')return 'soft';
  return 'boot';
}
function pair(m,id,cut,kind,side,shade,cloth,trim) {
  const trainer=kind==='trainer',clog=kind==='clog',plate=kind==='sabatons',sandal=kind==='sandal';
  const dark=kind==='dress'?0x28223b:kind==='safety'?ink:shade;
  const mid=trainer?pearl:plate?silver:sandal?0xf7b66a:clog&&id==='staff_nurse'?pearl:
    kind==='boot'?(cut==='field'?0x443039:0x9e4a2e):dark;
  m.lathe([[-.085,.092,.123,ink,.003],[-.068,.126,.167,trainer||clog?0xe8e9ea:ink,.009],
    [-.038,.135,.171,sandal?0xcc7e36:mid,.009],[-.013,.135,.166,mid,.005],
    [.038,.121,.151,mid,-.009],[.068,.099,.105,dark,-.039],[.14,.099,.093,dark,-.039],
    [.159,.082,.079,dark,-.039],[.159,0,0,dark,-.039]],14,true);
  if(!sandal) {
    const seam=plate?0x536587:trainer?pearl:kind==='dress'?0x51455c:0xc98042;
    m.lathe([[-.052,.132,.173,ink,.011],[-.047,.137,.177,seam,.012],
      [-.038,.137,.177,mid,.012],[-.033,.131,.171,mid,.011]],19,true);
    // A true toe seam turns around the foot, even on a lifted heel.
    if(!trainer&&!clog)m.curve([[-.115,-.015,.097,.004,seam],[-.084,.022,.127,.007],
      [0,.045,.134,.007],[.084,.022,.127,.007],[.115,-.015,.097,.004]],6);
  }
  if(sandal) {
    m.ellipsoid(0,.005,.059,.122,.061,.119,0xffe6ae,10,5);
    for(const d of [-1,1])stroke(m,[[0,.022,.18],[0,.055,.121],[.082*d,.058,.073],[.128*d,.018,.036]],.013,cloth,5);
    return;
  }
  if(trainer||clog) {
    m.ellipsoid(0,-.01,.083,.124,.055,.108,clog?mid:cloth,10,5);
    if(clog) {
      for(const i of [-1,0,1])m.ellipsoid(i*.045,.036,.103,.011,.008,.017,dark,5,3);
      m.rod(side*.132,-.012,-.007,side*.103,.044,-.119,.016,trim,6);
    } else {
      for(let i=0;i<3;i++)m.rod(-.062,.033+.011*i,.13-.031*i,.062,.034+.011*i,.13-.031*i,.01,pearl,5);
      m.rod(.132*side,-.018,.069,.117*side,.022,-.061,.012,cloth,6);
      m.block(0,.044,-.141,.093,.071,.021,cloth,.006);
    }
    return;
  }
  if(plate) {
    m.ellipsoid(0,.002,.077,.134,.059,.111,0x6478a2,11,5);
    for(let j=-1;j<=1;j++) {
      const x=.104*j;
      m.rod(x,.034-j*j*.021,.153-j*j*.033,x*.84,.066-j*j*.014,.039,.011,j?silver:trim,6);
    }
    m.frustum(0,.081,-.039,.117,.112,.049,trim,11);
  } else if(kind==='dress') {
    stroke(m,[[-.116,.01,.08],[-.068,.04,.108],[0,.046,.111],[.068,.04,.108],[.116,.01,.08]],.009,0x584560,5);
    m.block(0,.058,.093,.056,.031,.019,trim,.006);
  } else {
    const soft=kind==='soft',safety=kind==='safety';
    m.frustum(0,.078,-.039,.109,.127,.059,safety?trim:soft?cloth:leather,12);
    m.frustum(0,.121,-.039,.128,.123,.026,safety?silver:soft?trim:brass,12);
    m.block(0,.061,.088,.083,.04,.027,safety?ink:gold,.006);
    m.block(0,.061,.103,.059,.021,.009,dark,.004);
    for(const x of [-.052,.052])m.sweep([[x,.034,.123,.005,leather],
      [x*.848,.058,.087,.006],[x*.712,.088,.071,.005]],6);
    for(let j=0;j<2;j++){
      const y=.027+.018*j,z=.155-.026*j;
      m.sweep([[-.056,y-.007,z-.023,.004,0xe8ac66],[0,y,z,.005],
        [.056,y-.007,z-.023,.004]],6);
    }
  }
}
export function shoe(m,side,id,look) {
  const p=m.attire?.greaves;
  if(p&&p.family!=='robes'&&p.family!=='dancewear'){
    rigid(m,'shin/'+p.id,part=>{
      const plate=p.family==='plate';
      part.frustum(0,.159,-.034,.117,.129,.088,p.c,11);
      part.frustum(0,.124,-.034,.12,.124,.021,p.edge,11);
      if(plate){
        part.ellipsoid(0,.163,.092,.107,.073,.048,p.shadow,10,5);
        inlay(part,0,.153,.137,.046,p);
      }
    });
  }
  if(m.attire?.footwear)return bootShape(m,side,m.attire.footwear);
  // A player's starting uniform includes fitted shoes. Equipment above
  // still owns the whole foot, and a plain mascot keeps its ivory soles.
  if(!look&&!p&&(!id||id==='novice'||!Object.hasOwn(wardrobes,id)))return rigid(m,'soles/mascot',slipper);
  const [shade,cloth,trim,,cut]=outfits[look]||wardrobes[id]||wardrobes.novice;
  const kind=style(id,cut,look);
  const material=kind==='sabatons'?finish.metal:kind==='soft'||kind==='trainer'?finish.cloth:finish.leather;
  rigid(m,'shoe/'+(look||id)+'/'+side+'/'+kind,obj=>surface(obj,material,
    ()=>pair(obj,id,cut,kind,side,shade,cloth,trim),tailoring),m.coarse);
}
