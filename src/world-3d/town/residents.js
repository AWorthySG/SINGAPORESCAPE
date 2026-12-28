import { mascot,slipper } from '../../preview-3d/models/mascot.js';
import { fitJacket } from '../../preview-3d/models/fitMascot.js';
import { drape } from '../../preview-3d/models/drape.js';
import { mitten, workingHand } from '../../preview-3d/models/hands.js';
import { finish, surface } from '../../preview-3d/surfaces.js';
import { badge, bead, gold, ink, leather, loop, pearl, rigid, sides, skin, smile } from '../../preview-3d/models/figure.js';
import { specialCoat,trimCoat } from './marketDress.js';
import { fit,finishing,foldedTowel } from './counter.js';
import {meetingDress} from './meeting.js';
import { trimmings } from './silkwork.js';
import { localHead, villageDress } from './costume.js';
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
import {expression} from './likeness.js';
import { human } from './heads.js';
import { defend, stance } from './guard.js';
import { carries, cargo } from './cargo.js';
import { tool } from './tools.js';
import { portrait } from './portraits.js';

function outfit(m,s,guard) {
  const {cloth:c,trim,extra,cap}=s;
  const dark=shade(c,.62);
  if(fit(m,s)||specialCoat(m,s))return;
  const skirt=!guard&&['apron','brocade','checks','star'].includes(extra);
  const waist=s.skin?(guard?.334:.342):.418;
  const r=waist+.032,bottom=skirt?.169:guard?.307:.252;
  const hem=skirt?waist:waist*.861;
  if(s.skin) {
    // Leave room for a separate collar inside the sloping shoulders.
    // The broad waist supports the straps, aprons and local woven panels.
    m.lathe([[bottom-.017,hem,hem*.89,ink],[bottom,hem+.011,hem*.91,dark],
      [bottom+.013,hem+.013,hem*.924,c],[.365,waist+.014,waist*.964,c],
      [.453,r-.009,r*.88,c],[.563,r,r*.917,c],[.658,r,r*.924,c,0,.012],
      [.714,.982*r,.91*r,c,0,.026],[.747,.944*r,.839*r,c,0,.029],
      [.767,.888*r,.773*r,c,0,.037],[.791,.783*r,.696*r,c,0,.026],
      [.808,.624*r,.533*r,shade(c,.79),0,.014],[.812,.175,.147]],25,true);
  }else m.lathe([[bottom-.017,hem,hem*.89,ink],[bottom+.012,hem+.012,hem*.91,dark],
    [.352,waist+.006,waist*.93,c],[.55,r,r*.902,c],[.698,r,r*.902,trim,0,.052],
    [.759,r+.018,r*.928,dark,0,.044],[.794,r,r*.92,c],[.811,waist*.766,waist*.79]],20,true);
  if(s.skin)return portDress(m,s);
  // The camera spends as much time behind a host as in front.
  const q=.924*r;
  if (extra==='apron'||extra==='pack'||extra==='vest'||extra==='checks') {
    for (const d of sides) {
      m.rod(.171*d,.749,-q+.035,-.163*d,.413,-q+.033,.027,trim,6);
      m.rod(.173*d,.736,q-.032,.136*d,.605,q+.016,.024,trim,6);
    }
    if (extra==='apron'||extra==='checks') {
      for (const d of sides) {
        m.rod(0,.46,-q,.119*d,.313,-q+.045,.024,trim,6);
        m.ellipsoid(.069*d,.47,-q,.076,.046,.047,trim,7,4);
      }
      m.frustum(0,.468,0,r+.004,r+.006,.043,trim,16);
    }
  } else if (extra==='brocade'||extra==='star') {
    for (let i=-3;i<=3;i++) {
      const a=i*.394;
      m.group(r*Math.sin(a),.287+i%2*.029,-.973*r*Math.cos(a),Math.PI-a,()=>badge(m,0,0,0,.045,trim));
    }
    m.frustum(0,.227,0,r+.006,r+.004,.027,gold,16);
  } else {
    for (const d of sides) {
      m.tri([.251*d,.793,q-.058],[.019*d,.716,q+.023],[.15*d,.602,q],trim);
      m.rod(.204*d,.76,-q+.02,0,.672,-q-.014,.018,trim,5);
    }
    for (let j=0;j<2;j++) bead(m,0,.534+j*.084,q,.026,gold);
  }
  if (skirt) {
    const apron=extra==='apron',check=extra==='checks';
    const pt=(a,y,z)=>[Math.sin(a)*(r+z),y,.909*Math.cos(a)*(r+z)];
    for (let j=-4;j<4;j++) for (let i=0;i<3;i++) {
      const a=j*.21,y=.23+i*.14;
      if (apron||check&&(i+j)%2===0) m.quad(pt(a,y,.012),pt(a+.21,y,.012),pt(a+.21,y+.14,.012),pt(a,y+.14,.012),trim);
      if (!check && !apron && i!==1) badge(m,...pt(a+.11,y+.06,.025),.036,i?gold:trim);
    }
  }
  if (!guard&&['sash','belt','pack','pass'].includes(extra)) {
    m.frustum(0,.416,0,r+.011,r+.018,.087,guard?ink:leather,16);
    m.block(0,.427,r+.022,.122,.091,.038,gold,.012);
    if (guard||extra==='sash') {
      for (let i=-4;i<4;i++) {
        const a=i*.083;
        const v=u=>[u,.623-.437*u,.925*Math.sqrt(Math.max(.008,r*r-u*u))+.023];
        m.rod(...v(a),...v(a+.083),.039,trim,5);
      }
    }
  }
  if (extra==='star'||extra==='pass') badge(m,.128,.681,r*.873+.031,.066,gold,6);
  if (extra==='pack'||extra==='quiver'||extra==='scuba') {
    m.block(0,.583,-.417,.548,.56,.217,dark);
    m.block(0,.686,-.504,.517,.237,.096,trim);
    if (extra==='quiver') for (let i=-1;i<=1;i++) m.rod(i*.101,.841,-.428,i*.161,1.162,-.463,.022,gold);
    if (extra==='scuba') for (const d of sides) m.frustum(.131*d,.632,-.527,.117,.117,.617,gold,11);
  }
  villageDress(m,s,r);
  finishing(m,s);
  trimCoat(m,s);
  fieldTrips(m,s);
  if (extra==='bow') for (const d of sides) m.ellipsoid(.077*d,.698,r*.946,.079,.053,.041,trim,9,4);
  if (!s.skin&&extra==='moustache') for (const d of sides) {
    m.curve([[.032*d,.995,.38,.012,0x56383a],[.097*d,1,.383,.024,0x705351],
      [.16*d,.983,.356,.017,0x705351],[.195*d,1.005,.335,0]],8);
  }
}

const sideLoad=new Set(['farmer','life_ah_huat','life_faridah','story_messenger','rq_goh','town_marina_maya','town_transit_suhana','town_ubin_hassan']);
const rightHand=new Set(['town_kampong_rani','town_transit_mala','town_punggol_han','banker','shopkeeper','jade_merchant','life_hiker','mage','slayer_master',
  'mercenary_duellist','mercenary_sellsword','skills_tutor','rq_keeper_hui','rq_rajoo','rq_osman',
  'town_chinatown_jia_min','town_chinatown_xiu','town_kampong_rahim','town_transit_arun','transit_caretaker']);
function body(m,s,p) {
  const {swing,walk,step,t,hit,calling,hurt}=p;
  const guard=s.id.startsWith('watch_')||s.id.startsWith('mercenary_')||s.guard;
  const pose=guard?stance(p,s):null;
  const cloak=['mage','light_priestess','shadow_broker','life_hiker','mercenary_duellist','farmer'].includes(s.id);
  const cloth=cloak?skin:s.cloth,trim=cloak?skin:s.trim;
  const fat=!s.skin,ranger=s.id==='rq_ranger_siti';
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
    const plain=fat&&!ranger&&!guard;
    const x=d*(plain?.136:guard?.191:.154),bend=.057+lift*.099+(guard?.047*pose.pull:0);
    if(plain){
      m.sweep([[d*.094,.244,0,.062,0xf7c67f],[d*.112,.175+k*.73,z*.45,.054,skin],
        [x,.084+k,z-.022,.046,skin]],9,true);
      m.group(x,.088+k,z,d*.119,()=>rigid(m,'soles/mascot',slipper),1,-.258*lift*step*d);
      continue;
    }
    m.sweep([[.137*d,.39,-.015,.119,ink],[.145*d,.318,.021+.24*z,.108,ink],
      [.153*d,.241+k*.72,bend+z*.57,.093,guard?ink:0x40354b],
      [x,.193+k,z+.029,.086,ink],[x,.091+k,z-.026,.073]],m.coarse?7:12,true);
    const foot=guard?ink:fat&&!ranger?0xffd699:leather;
    m.group(x,.087+k,z,d*.119,()=>surface(m,fat&&!ranger?finish.skin:finish.leather,()=>{
      m.lathe([[-.085,.079,.112,ink,.036],[-.07,.111,.159,ink,.048],
        [-.046,.12,.163,foot,.048],[-.009,.119,.162,foot,.047],
        [.026,.113,.139,foot,.026],[.061,.096,.098,0x472b35,-.019],
        [.099,.096,.094,guard?trim:0xb87740,-.024],[.115,.103,.102,ink,-.024],
        [.129,.093,.093]],15,true);
      if(ranger)m.block(0,.051,.098,.093,.041,.028,0xc58346,.011);
      if(s.skin&&!m.coarse){
        const lace=guard?0x6a5864:0xdf9860;
        for(const d of sides)m.sweep([[.073*d,-.021,.171,.006,0x582a2a],
          [.066*d,.019,.151,.009],[.057*d,.043,.123,.009],[.061*d,.081,.044,.006]],5);
        for(let j=0;j<3;j++){
          const y=.023+j*.015,z=.173-.028*j;
          m.sweep([[-.066,y-.009,z-.029,.006,lace],[0,y,z,.008],[.066,y-.009,z-.029,.006]],5);
        }
      }
    }),1,-.258*lift*step*d);

  }
  const load=carries(s.trade);
  const bob=.009*Math.sin(t*3.4)+step*step*.038;
  const tuck=guard?.034*pose.pull+.022*pose.hit:0;
  const move=guard?pose.twist:0;
  m.group(-.033*step-(guard?pose.hip:0),bob+.025-tuck,guard?.117*pose.hit-.048*pose.pull:.102*hit,turn+move-(load?.036:.101)*step,()=>{
    // Keep a distinct jawline and a visible, moving neck. The habit and
    // head are separate rigid parts, so a nod leaves a carried tray level.
    if(s.skin){
      m.lathe([[.703,.145,.138,shade(s.skin,.67)],[.782,.133,.124,shade(s.skin,.78)],
        [.863,.139,.131,s.skin],[.933,.168,.157]],14,true,true);
      const nod=(talk?.063*Math.sin(t*4.76):.014*Math.sin(t*2.71))+.058*hit;
      m.group(0,1.153,.018,(talk?.095:.037)*Math.sin(t*1.59)-.059*step-.717*move,()=>{
        m.group(0,-1.113,-.026,0,()=>{
          rigid(m,'town/head/'+s.id,b=>human(b,s),m.coarse);
          expression(m,s,guard,p);
        });
      },.918,nod,-.021*step);
    }else{
      const expression=s.id==='moral_temple_box'?'sleep':s.id==='moral_lost_child'?'upset':null;
      if(expression)rigid(m,'visitor/'+expression,b=>mascot(b,false,1,expression,m.coarse),m.coarse);
      else smile(m,0,s.cap==='bare'?0:1);
      rigid(m,'town/cap/'+s.id,b=>b.group(0,.01,0,0,()=>localHead(b,s)),m.coarse);
    }
    rigid(m,'town/'+s.id,b=>{
      outfit(b,s,guard);
      if(!s.skin){trimmings(b,s);meetingDress(b,s);}
      if(s.skin){
        b.lathe([[.771,.264,.239,s.cloth,0,.032],[.797,.252,.224,s.cloth,0,.026],
          [.814,.212,.189,shade(s.cloth,.78),0,.026],[.841,.182,.167,s.trim,0,.033],
          [.852,.167,.152,s.trim,0,.037],[.851,.148,.138,shade(s.cloth,.57),0,.033],
          [.819,.119,.107]],24,true);
        for(const d of sides)b.curve([[d*.171,.817,.116,.009,s.trim],
          [d*.142,.792,.182,.011],[d*.086,.751,.264,.011],[0,.697,.324,.009]],6);
      }
      drape(b,0,!s.skin?'hero':guard?'plate':s.extra==='apron'||s.extra==='brocade'?'gown':'tunic');
      if(!s.skin)fitJacket(b);
    },m.coarse);
    const arm=(d,hand,open=hand===greeting)=>{
      const shoulder=d*(fat?.343:.319);
      const elbow=bendElbow([shoulder,.681,.032],hand,d);
      if(cloak&&hand[1]<.782&&!guard){
        if(Math.hypot(hand[0],hand[2])>.374)m.rod(shoulder,.691,.091,...hand,.065,skin,8);
        workingHand(m,d,hand,elbow,skin,open,s.skin?undefined:mitten);
        return;
      }
      const upper=(t,r,c)=>[shoulder+(elbow[0]-shoulder)*t,.681+(elbow[1]-.681)*t,
        .032+(elbow[2]-.032)*t,r,c];
      m.sweep([upper(-.32,.024,cloth),upper(-.19,.091,cloth),upper(.014,.123,cloth),
        upper(.32,.117,cloth),upper(.53,.106,cloth),upper(.69,.112,guard?trim:shade(cloth,1.09)),
        upper(.785,.108,cloth),upper(.861,.094,cloth),[...elbow,.084,cloth]],m.coarse?7:12);
      m.ellipsoid(...elbow,.092,.092,.095,cloth,10,6);
      const sleeve=s.extra==='apron'||s.extra==='bow'||s.id==='hawker'?s.skin||skin:trim;
      const fore=guard?leather:sleeve;
      const cuff=(t,r,c)=>[...hand.map((v,i)=>t*v+(1-t)*elbow[i]),r,c];
      m.sweep([[...elbow,.083,fore],cuff(.25,.09,fore),cuff(.52,.075,fore),
        cuff(.59,.082,guard?gold:shade(sleeve,1.127)),cuff(.675,.082,fore),
        cuff(.79,.067,fore),[...hand,.063]],m.coarse?7:11);
      workingHand(m,d,hand,elbow,s.skin||skin,open,s.skin?undefined:mitten);
    };
    if (guard) defend(m,s,arm,p,pose);
    else if((s.skin||s.trade==='tarik'||s.trade==='palette')&&portWork(m,s,p,arm,greeting))return;
    else if(!s.skin&&!greeting&&craftPose(m,s,arm,p))return;
    else if (carries(s.trade)) {
      const y=(s.trade==='chest'?.446:s.trade==='reeds'?.406:.547)+.009*Math.cos(t*2.6),z=fat?.562:.527;
      const side=sideLoad.has(s.id)&&!greeting;
      const second=carriesExtra(s.id)&&!greeting;
      // Draw the weight in against the ribs before taking a hand off a
      // tray. The bearing hand must move under the new centre of mass.
      const center=side?.343:greeting?-(fat?.194:.152):second?.183:0;
      const top=s.id==='life_faridah'?y-.117:y+(side?.109:0);
      const left=side||second?[-.477,.561,.318]:greeting?[center,y-.097,z]:[-.246,y-.043,z+.023];
      if(second)extraHand(m,s,left,p,-1);
      arm(-1,left);
      const hold=s.id==='life_faridah'?[center,top+.268,z]:[side?.421:second?.195:.242,top-(second?.096:.046),z-.025];
      arm(1,greeting||hold);
      m.group(center,top,z,0,()=>rigid(m,'load/'+s.id,g=>cargo(g,s)),side||second?.994:1.116,0,calling?-.194:0);
    } else {
      const salute=s.trade==='salute',perch=s.trade==='bird';
      const staff=['staff','sword','key','whistle','bell','paddle','broom','stick','rod','pump','wrench','trowel','ladle','hammer','jade','telescope','lantern','lamp','spray','spatula','bird','lens','seedling','violin','bow','castnet','cable','bicycle','coral','stool'].includes(s.trade);
      const hand=[-(staff?.559:.503)+.163*hit,(perch?.81:s.trade==='bell'?.774:.605)+.047*step+.091*hit,(fat?.455:staff?.423:.342)+.327*hit];
      if(s.id==='shopkeeper'){hand[0]=-.532;hand[1]=.701;hand[2]=.405;}
      if(s.trade==='lantern'){hand[0]=-.536;hand[1]=.777;hand[2]=.321;}
      if(s.id==='life_hiker'){hand[0]=-.494;hand[1]=.596;}
      const free=greeting?.slice()||(salute?[.376,1.16+wave*.328,.247]:[.458,.491-.071*step+.013*Math.sin(t*3.31),.163+.051*step]);
      if(!greeting&&s.id==='life_hiker')free.splice(0,3,.31,.506,.296);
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
      arm(-side,free,!!greeting||salute);
      if(s.id==='hawker')m.group(...free,.26,()=>rigid(m,'prop/hawker/towel',foldedTowel),1.25);
      m.group(...hand,.073+.563*hit,()=>rigid(m,'prop/'+s.id,b=>s.id==='town_transit_arun'?meal(b):tool(b,s)),perch?1.327:s.trade==='violin'?1.436:staff?1.19:1.061,.136*step+1.211*hit,staff?.144:-.073);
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
    const draw=id==='life_lucky'?lucky:dog?stray:id==='aworthling'?worthling:
      (m,p)=>m.group(0,0,0,0,()=>worthling(m,{...p,lost:true}),.832);
    const actor={name:id,material:dog?finish.fur:finish.cloth,w:dog?1.123:1.03,h:dog?.876:id==='aworthling'?1.643:1.366,draw};
    actors.set(id,actor);
    return actor;
  }
  const spec=portrait(id);
  if (!spec) return null;
  const scale=spec.skin?features(spec.id).scale:spec.id==='moral_lost_child'?.774:1;
  const tall=['plume','wizard','halo','straw','sunhat','conical'].includes(spec.cap);
  actors.set(id,{
    material:finish.cloth,draw:(m,p)=>scale===1?body(m,spec,p):m.group(0,0,0,0,()=>body(m,spec,p),scale),
    name:id,w:1.116*scale,h:(tall?1.78:1.588)*scale,
  });
  return actors.get(id);
}
