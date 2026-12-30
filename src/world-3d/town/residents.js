import {bicycle} from './bicycle.js';
import {dressTown} from './occasion.js';
import {tailoringOf,streetStyle} from './textiles.js';
import {harvestBag} from '../../preview-3d/models/fieldCase.js';
import {fletcherCase} from '../../preview-3d/models/fieldGear.js';
import {luggage,tanks} from './luggage.js';
import { mascot,slipper } from '../../preview-3d/models/mascot.js';
import { fitJacket } from '../../preview-3d/models/fitMascot.js';
import { drape } from '../../preview-3d/models/drape.js';
import { mitten, workingHand } from '../../preview-3d/models/hands.js';
import { finish, surface } from '../../preview-3d/surfaces.js';
import { gold, ink, leather, rigid, sides, skin, smile } from '../../preview-3d/models/figure.js';
import { specialCoat,trimCoat,waterFlask } from './marketDress.js';
import { fit,finishing,foldedTowel } from './counter.js';
import {meetingDress} from './meeting.js';
import { trimmings } from './silkwork.js';
import { localHead } from './costume.js';
import {bearing} from './bearing.js';
import {portSleeve} from './workShirts.js';
import {shoes,footwearFor} from './footwear.js';
import { portDress } from './portDress.js';
import { fieldTrips } from './fieldTrips.js';
import { scout } from './lanternScout.js';
import { lucky, stray } from './lucky.js';
import { worthling } from '../../preview-3d/models/company.js';
import { shade } from '../creatures/shapes.js';
import {portWork} from './streetWork.js';
import {bend as bendElbow} from '../../preview-3d/models/sleeves.js';
import {carriesExtra,craftPose,extraHand,meal} from './handwork.js';
import {features} from './features.js';
import { plume } from './watch.js';
import { portHead } from './heads.js';
import { defend, stance } from './guard.js';
import { carries, cargo } from './cargo.js';
import { tool } from './tools.js';
import { portrait } from './portraits.js';

function outfit(m,s,guard,style){
  const {cloth:c,extra}=s;
  if(!s.port){
    if(fit(m,s)||specialCoat(m,s))return;
    if(style)trimmings(m,s,style);
    if(extra==='scuba')tanks(m);
    if(extra==='quiver')fletcherCase(m);
    finishing(m,s);
    trimCoat(m,s);
    fieldTrips(m,s);
    return;
  }
  const dark=shade(c,.62);
  const skirt=!guard&&['apron','brocade','checks','star'].includes(extra);
  const waist=guard?.334:.342;
  const r=waist+.032,bottom=skirt?.169:guard?.307:.252;
  const hem=skirt?waist:waist*.861;
  // The cloth sits over the rounded body and meets it below the smile.
  m.lathe([[bottom-.017,hem,hem*.89,ink],[bottom,hem+.011,hem*.91,dark],
    [bottom+.013,hem+.013,hem*.924,c],[.365,waist+.014,waist*.964,c],
    [.453,r-.009,r*.88,c],[.563,r,r*.917,c],[.658,r,r*.924,c,0,.012],
    [.71,.377,.353,c,0,.008],[.735,.38,.352,shade(c,.84),0,.005],
    [.745,.383,.355,s.trim],[.765,.381,.353,s.trim],
    [.778,.375,.347,shade(s.trim,.72)],[.779,.351,.317]],28,true);
  portDress(m,s);
}

const sideLoad=new Set(['farmer','life_ah_huat','life_faridah','story_messenger','rq_goh','town_marina_maya','town_transit_suhana','town_ubin_hassan']);
const rightHand=new Set(['town_kampong_rani','town_transit_mala','town_punggol_han','banker','shopkeeper','jade_merchant','life_hiker','mage','slayer_master',
  'mercenary_duellist','mercenary_sellsword','skills_tutor','rq_keeper_hui','rq_rajoo','rq_osman',
  'town_chinatown_jia_min','town_chinatown_xiu','town_kampong_rahim','town_transit_arun','transit_caretaker']);
function body(m,s,p) {
  const {swing,walk,step,t,hit,calling,hurt}=p;
  const guard=s.id.startsWith('watch_')||s.id.startsWith('mercenary_')||s.guard;
  const pose=guard?stance(p,s):null;
  const cloak=['mage','light_priestess','shadow_broker','life_hiker','mercenary_duellist'].includes(s.id);
  const style=!s.port&&tailoringOf(s.id);
  const street=!s.port&&streetStyle(s.id);
  const fabric=style||street;
  const cloth=cloak?skin:fabric?fabric[1]:s.cloth,trim=cloak?skin:fabric?fabric[3]:s.trim;
  const boots=!s.port&&footwearFor(s.id);
  const wave=calling?Math.sin(t*16)*.13:0;
  const gait=Math.cos(t*14)*walk;
  const talk=!!p.gesture&&!walk&&!swing&&!calling;
  const accent=talk?.5-.5*Math.cos(t*4.75):0;
  const turn=talk?Math.sin(2.8*t)*.058:0;
  const up=p.gesture==='greet'?.243:p.gesture==='ask'?.109:0;
  const greeting=calling?[.512+.096*Math.cos(t*16),1.079+wave*.436,.231]:
    talk?[.462+.137*accent,.681+.137*accent+up,.306+.147*accent]:null;
  for (const d of sides) {
    const lift=Math.max(0,d*gait),lead=guard&&d===-1;
    const k=lift*.098+(lead?pose.lift*(1-walk):0);
    const z=d*(step*.152+(guard?-.074:.036)*(1-walk))+(lead?pose.foot*(1-walk):0);
    const plain=!s.port&&!boots&&!guard;
    const x=d*(plain?.136:guard?.191:.154),bend=.057+lift*.099+(guard?.047*pose.pull:0);
    if(plain){
      m.sweep([[d*.094,.244,0,.062,0xf7c67f],[d*.112,.175+k*.73,z*.45,.054,skin],
        [x,.084+k,z-.022,.046,skin]],9,true);
      m.group(x,.088+k,z,d*.119,()=>rigid(m,'soles/mascot',slipper),1,-.258*lift*step*d);
      continue;
    }
    surface(m,finish.cloth,()=>m.sweep([[.137*d,.39,-.015,.119,ink],[.145*d,.318,.021+.24*z,.108,ink],
      [.153*d,.241+k*.72,bend+z*.57,.093,guard?ink:0x40354b],
      [x,.193+k,z+.029,.086,ink],[x,.091+k,z-.026,.073]],m.coarse?7:12,true));
    if(s.port||boots){
      m.group(x,.087+k,z,d*.119,()=>shoes(m,s,boots||undefined),boots?1.065:1,-.258*lift*step*d);
      continue;
    }
    m.group(x,.087+k,z,d*.119,()=>surface(m,finish.leather,()=>{
      m.lathe([[-.085,.079,.112,ink,.036],[-.07,.111,.159,ink,.048],
        [-.046,.12,.163,ink,.048],[-.009,.119,.162,ink,.047],
        [.026,.113,.139,ink,.026],[.061,.096,.098,0x472b35,-.019],
        [.099,.096,.094,trim,-.024],[.115,.103,.102,ink,-.024],
        [.129,.093,.093]],15,true);
    }),1,-.258*lift*step*d);

  }
  const bike=s.trade==='bicycle'&&bicycle(m,p);
  const load=carries(s.trade);
  const bob=.009*Math.sin(t*3.4)+step*step*.038;
  const tuck=guard?.034*pose.pull+.022*pose.hit:0;
  const move=guard?pose.twist:0;
  m.group(-.033*step-(guard?pose.hip:0),bob+.025-tuck,guard?.117*pose.hit-.048*pose.pull:.102*hit,turn+move-(load?.036:.101)*step,()=>{
    // Head and body are one continuous mascot. A greeting turns the
    // whole figure and keeps the tray and hands in the same space.
    const expression=s.id==='moral_temple_box'?'sleep':s.id==='moral_lost_child'?'upset':null;
    if(expression)rigid(m,'visitor/'+expression,b=>mascot(b,false,1,expression,m.coarse),m.coarse);
    else smile(m,0,s.cap==='bare'?0:1);
    rigid(m,'town/cap/'+s.id,b=>{
      if(s.port)portHead(b,s);
      else b.group(0,.01,0,0,()=>localHead(b,s));
    },m.coarse);
    if(s.cap==='plume'&&s.port)m.group(0,.18,-.01,0,()=>plume(m,s,p),.895);
    const dress=()=>rigid(m,'town/'+s.id,b=>{
      if(style){
        dressTown(b,s,style);
        trimCoat(b,s);
        fieldTrips(b,s);
      }else{
        outfit(b,s,guard,street);
      }
      if(!s.port){meetingDress(b,s);luggage(b,s);}
      if(s.id==='farmer')harvestBag(b);
      drape(b,0,!s.port?'hero':guard?'plate':s.extra==='apron'||s.extra==='brocade'?'gown':'tunic');
      if(!s.port)fitJacket(b);
      // Tuck the trousers under the jacket. The fabric must follow the
      // body as the legs step apart, including when a guard lunges.
      if(!cloak&&(s.port||boots||guard)){
        const wool=guard?0x31304c:0x513548;
        surface(b,finish.cloth,()=>b.lathe([
          [.114,0,0,ink],[.131,.142,.133,ink],[.163,.195,.181,shade(wool,.72)],
          [.204,.231,.217,wool],[.238,.253,.236,shade(wool,.85)],
          [.279,.274,.256,shade(wool,.61)],[.326,.295,.27,ink]
        ],m.coarse?12:20,true,true));
      }
    },m.coarse);
    if(cloak&&s.id!=='life_hiker'){
      // Hang the mantle from the collar. Motion lags behind the body,
      // including on the duellist's return from a thrust.
      const trail=.023*Math.cos(t*4.16)+.147*walk+(guard?.149*pose.follow+.113*pose.hit:0);
      m.group(0,.791,0,0,()=>m.group(0,-.791,0,0,dress),1,trail,.055*step);
    }else dress();
    const arm=(d,hand,open=hand===greeting,support=false)=>{
      const shoulder=d*.343;
      const elbow=bendElbow([shoulder,.681,.032],hand,d);
      if(cloak&&!guard){
        const bend=elbow.map((v,i)=>.58*v+.21*([shoulder,.662,.063][i]+hand[i]));
        surface(m,finish.skin,()=>{
          const low=s.id==='light_priestess'?.044:0;
          m.curve([[shoulder,.669,.091,.078,skin],[...bend,.077],
            [bend[0]*.647+hand[0]*.353,bend[1]*.647+hand[1]*.353-low,bend[2]*.647+hand[2]*.353,.069],
            [...hand,.053]],m.coarse?7:11);
        });
        workingHand(m,d,hand,elbow,skin,open,mitten);
        return;
      }
      if(s.port){
        portSleeve(m,s,guard,[shoulder,.681,.032],elbow,hand);
        if(!support)workingHand(m,d,hand,elbow,skin,open,mitten);
        return;
      }
      const upper=(t,r,c)=>[shoulder+(elbow[0]-shoulder)*t,.681+(elbow[1]-.681)*t,
        .032+(elbow[2]-.032)*t,r,c];
      m.sweep([upper(-.32,.024,cloth),upper(-.19,.091,cloth),upper(.014,.123,cloth),
        upper(.32,.117,cloth),upper(.53,.106,cloth),upper(.69,.112,guard?trim:shade(cloth,1.09)),
        upper(.785,.108,cloth),upper(.861,.094,cloth),[...elbow,.084,cloth]],m.coarse?7:12);
      m.ellipsoid(...elbow,.092,.092,.095,cloth,10,6);
      const sleeve=s.extra==='apron'||s.extra==='bow'||s.id==='hawker'?skin:street?cloth:trim;
      const fore=guard?leather:sleeve;
      const cuff=(t,r,c)=>[...hand.map((v,i)=>t*v+(1-t)*elbow[i]),r,c];
      if(guard){
        // The vambrace and both bands ride with the same elbow bend.
        const n=m.coarse?7:12;
        surface(m,finish.leather,()=>m.sweep([[...elbow,.08,ink],cuff(.105,.097,0x472737),
          cuff(.237,.099,leather),cuff(.414,.089,0x844731),cuff(.629,.08,leather),
          cuff(.819,.069,0x472737),[...hand,.061,ink]],n));
        surface(m,finish.metal,()=>{
          for(const [t,r] of [[.193,.104],[.681,.085]]){
            m.sweep([cuff(t-.061,r-.006,0x74422d),cuff(t-.036,r,gold),
              cuff(t+.022,r,0xffe59c),cuff(t+.053,r-.004,0x915727)],n);
          }
        });
      }else surface(m,sleeve===skin?finish.skin:finish.cloth,()=>m.sweep([
        [...elbow,.083,fore],cuff(.25,.09,fore),cuff(.52,.075,fore),
        cuff(.59,.082,street?trim:shade(sleeve,1.127)),cuff(.675,.082,fore),
        cuff(.79,.067,fore),[...hand,.063]],m.coarse?7:11));
      workingHand(m,d,hand,elbow,skin,open,mitten);
    };
    if(bike){
      arm(-1,bike());
      arm(1,greeting||[.484,.461-.071*step,.115+.082*step]);
    }
    else if (guard) defend(m,s,arm,p,pose);
    else if((s.port||s.trade==='tarik'||s.trade==='palette')&&portWork(m,s,p,arm,greeting))return;
    else if(!s.port&&!greeting&&craftPose(m,s,arm,p))return;
    else if(s.port&&load)bearing(m,s,p,greeting,arm);
    else if(load) {
      const y=(s.trade==='chest'?.446:s.trade==='reeds'?.406:.547)+.009*Math.cos(t*2.6),z=.562;
      const side=sideLoad.has(s.id)&&!greeting;
      const second=carriesExtra(s.id)&&!greeting;
      // Draw the weight in against the ribs before taking a hand off a
      // tray. The bearing hand must move under the new centre of mass.
      const center=side?.343:greeting?-.194:second?.183:0;
      const top=s.id==='life_faridah'?y-.117:y+(side?.109:0);
      const left=side||second?[-.477,.561,.318]:greeting?[center,y-.097,z]:[-.246,y-.043,z+.023];
      if(second)extraHand(m,s,left,p,-1);
      arm(-1,left);
      const hold=s.id==='life_faridah'?[center,top+.268,z]:[side?.421:second?.195:.242,top-(second?.096:.046),z-.025];
      arm(1,greeting||hold);
      m.group(center,top,z,0,()=>rigid(m,'load/'+s.id,g=>cargo(g,s),m.coarse),side||second?.994:1.116,0,calling?-.194:0);
    } else {
      const salute=s.trade==='salute',perch=s.trade==='bird';
      const staff=['staff','sword','key','whistle','bell','paddle','broom','stick','rod','pump','wrench','trowel','ladle','hammer','jade','telescope','lantern','lamp','spray','spatula','bird','lens','seedling','violin','bow','castnet','cable','coral','stool'].includes(s.trade);
      const hand=[-(staff?.559:.503)+.163*hit,(perch?.81:s.trade==='bell'?.774:.605)+.047*step+.091*hit,(s.port?(staff?.423:.342):.455)+.327*hit];
      if(s.id==='shopkeeper'){hand[0]=-.532;hand[1]=.701;hand[2]=.405;}
      if(s.trade==='lantern'){hand[0]=-.536;hand[1]=.777;hand[2]=.321;}
      if(s.id==='life_hiker'){hand[0]=-.532;hand[1]=.568;hand[2]=.38;}
      const free=greeting?.slice()||(salute?[.376,1.16+wave*.328,.247]:[.458,.491-.071*step+.013*Math.sin(t*3.31),.163+.051*step]);
      if(!greeting&&s.id==='life_hiker')free.splice(0,3,.448,.553-.037*step,.423);
      if(!greeting&&s.id==='light_priestess'){
        hand.splice(0,3,-.077,.579,.449);
        free.splice(0,3,.077,.579,.449);
      }
      const side=rightHand.has(s.id)?1:-1;
      hand[0]*=-side;
      arm(side,hand);
      free[0]*=-side;
      if(!greeting&&carriesExtra(s.id)){
        free[2]=.294;free[1]+=.089;
        extraHand(m,s,free,p,-side);
      }
      arm(-side,free,s.id!=='life_hiker'&&(!!greeting||salute));
      if(s.id==='life_hiker')m.group(...free,.073,()=>rigid(m,'prop/hiker/flask',waterFlask,m.coarse),1,-.079,-.071);
      if(s.id==='hawker')m.group(...free,.26,()=>rigid(m,'prop/hawker/towel',foldedTowel),1.25);
      m.group(...hand,.073+.563*hit,()=>rigid(m,'prop/'+s.id,b=>s.id==='town_transit_arun'?meal(b):tool(b,s),m.coarse),perch?1.327:s.trade==='violin'?1.436:staff?1.19:1.061,.136*step+1.211*hit,s.id==='life_hiker'?-.169:staff?.144:-.073);
    }
  },1,(guard?.145*pose.hit-.053*pose.pull:.136*hit)-.137*hurt+accent*.027+(load?-.047:.047*walk),
    calling?.071:talk&&p.gesture==='ask'?-.062*accent:.041*step);
}

const actors=new Map();
export function townModel(id) {
  if(actors.has(id))return actors.get(id);
  if(id==='life_pagoda_scout'){
    const actor={name:id,w:1.257,h:1.255,draw:scout,material:finish.cloth};
    actors.set(id,actor);return actor;
  }
  if(id==='life_lucky'||id==='moral_stray_dog'||id==='aworthling'||id==='moral_lost_aworthling'){
    const dog=id==='life_lucky'||id==='moral_stray_dog';
    const draw=dog?(m,p)=>m.group(0,0,0,0,()=>(id==='life_lucky'?lucky:stray)(m,p),.663):
      id==='aworthling'?worthling:
      (m,p)=>m.group(0,0,0,0,()=>worthling(m,{...p,lost:true}),.832);
    const actor={name:id,material:finish.cloth,w:dog?.876:1.03,h:dog?1.017:id==='aworthling'?1.643:1.366,draw};
    actors.set(id,actor);
    return actor;
  }
  const spec=portrait(id);
  if (!spec) return null;
  const scale=spec.port?features(spec.id).scale:spec.id==='moral_lost_child'?.774:1;
  const tall=['plume','wizard','halo','straw','sunhat','conical'].includes(spec.cap);
  actors.set(id,{
    material:finish.cloth,draw:(m,p)=>scale===1?body(m,spec,p):m.group(0,0,0,0,()=>body(m,spec,p),scale),
    name:id,w:1.116*scale,h:(tall?1.78:1.588)*scale,
  });
  return actors.get(id);
}
