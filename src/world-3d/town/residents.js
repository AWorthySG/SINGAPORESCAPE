import { badge, bead, gold, ink, leather, loop, pearl, rigid, sides, skin, smile } from '../../preview-3d/models/figure.js';
import { localHead, villageDress } from './costume.js';
import { portDress } from './portDress.js';
import { fieldTrips } from './fieldTrips.js';
import { lucky } from './lucky.js';
import { worthling } from '../../preview-3d/models/company.js';
import { shade } from '../creatures/shapes.js';
import { human } from './heads.js';
import { defend } from './guard.js';
import { carries, cargo } from './cargo.js';
import { tool } from './tools.js';
import { portrait } from './portraits.js';

function outfit(m,s,guard) {
  const {cloth:c,trim,extra,cap}=s;
  const dark=shade(c,.62);
  if (s.skin) human(m,s,guard);
  else {
    const first=m.count;
    smile(m);
    // The town paintings use warm ivory under the hat and amber at the feet.
    for(let i=first*9+6;i<m.count*9;i+=9) {
      if(m.data[i]<.89||m.data[i+1]<.81)continue;
      const warm=Math.max(0,1.41-m.data[i-5]);
      m.data[i+1]*=.985-.124*warm;
      m.data[i+2]*=.93-.336*warm;
    }
    localHead(m,s);
  }
  const skirt=!guard&&['apron','brocade','checks','star'].includes(extra);
  const waist=s.skin?(guard?.334:.342):.418;
  const r=waist+.032,bottom=skirt?.169:guard?.307:.252;
  m.lathe([[bottom,waist,waist*.88,ink],[bottom+.027,r,r*.91,dark],
    [.352,waist,waist*.91,c],[.55,r,r*.902,c],[.698,r,r*.902,trim,0,.052],
    [.759,r+.018,r*.928,dark,0,.044],[.794,r,r*.92,c],[.811,waist*.766,waist*.79]],16);
  // The camera spends as much time behind a host as in front.
  const q=.924*r;
  if (guard) {
    m.group(0,.602,-q-.041,Math.PI,()=>{
      m.block(0,.007,0,.217,.197,.03,trim,.013);
      badge(m,0,.017,.021,.079,gold,6);
    });
    for (const d of sides) {
      m.rod(d*.114,.628,q-.002,d*.268,.76,q-.102,.023,gold,5);
      m.rod(d*.134,.623,-q,d*.284,.78,-q+.092,.021,gold,5);
    }
  } else if (extra==='apron'||extra==='pack'||extra==='vest'||extra==='checks') {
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
  if (guard||['sash','belt','pack','pass'].includes(extra)) {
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
  if (guard||extra==='star'||extra==='pass') badge(m,.128,.681,r*.873+.031,.066,gold,6);
  if (extra==='pack'||extra==='quiver'||extra==='scuba') {
    m.block(0,.583,-.417,.548,.56,.217,dark);
    m.block(0,.686,-.504,.517,.237,.096,trim);
    if (extra==='quiver') for (let i=-1;i<=1;i++) m.rod(i*.101,.841,-.428,i*.161,1.162,-.463,.022,gold);
    if (extra==='scuba') for (const d of sides) m.frustum(.131*d,.632,-.527,.117,.117,.617,gold,11);
  }
  villageDress(m,s,r);
  if(s.skin)portDress(m,s,r);
  else fieldTrips(m,s);
  if (extra==='bow') for (const d of sides) m.ellipsoid(.077*d,.698,r*.946,.079,.053,.041,trim,9,4);
  if (!s.skin&&extra==='moustache') for (const d of sides) {
    m.group(d*.078,.929,.407,0,()=>m.ellipsoid(0,0,0,.078,.037,.023,0x705351,8,4),1,0,-d*.321);
  }
}

function body(m,s,p) {
  const {swing,walk,step,t,hit,calling,hurt}=p;
  const guard=s.id.startsWith('watch_')||s.id.startsWith('mercenary_')&&s.trade!=='fists';
  const cloth=s.cloth,trim=s.trim;
  const fat=!s.skin;
  const wave=calling?Math.sin(t*16)*.13:0;
  const gait=Math.cos(t*14)*walk;
  const talk=!!p.gesture&&!walk&&!swing&&!calling;
  const accent=talk?.5-.5*Math.cos(t*4.75):0;
  const turn=talk?Math.sin(2.8*t)*.058:0;
  const up=p.gesture==='greet'?.243:p.gesture==='ask'?.109:0;
  const greeting=calling?[.477,1.206+wave,.246]:talk?[.462+.137*accent,.681+.151*accent+up,.306+.161*accent]:null;
  for (const d of sides) {
    const k=Math.max(0,d*gait)*.087, z=d*step*.139;
    m.rod(.146*d,.336,0,.167*d,.113+k,z,.087,ink,7);
    m.ellipsoid(.167*d,.087+k,z+.019,.109,.084,.134,guard?ink:fat?0xffcf87:leather,8,4);
    if (guard||s.skin) {
      m.frustum(.161*d,.154+k,z,.104,.098,.094,guard?ink:0x472b35,8);
      m.frustum(.161*d,.181+k,z,.108,.109,.026,guard?trim:0xb87740,8);
      m.ellipsoid(.169*d,.049+k,z+.026,.118,.026,.144,ink,8,4);
    }
  }
  const bob=.016*Math.sin(t*3.4)+Math.abs(step)*.046;
  m.group(0,bob,.102*hit,turn,()=>{
    rigid(m,'town/'+s.id,b=>outfit(b,s,guard));
    const arm=(d,hand)=>{
      const shoulder= d*(fat?.388:.319);
      const elbow=[d*(fat?.47:.395),.49+.56*(hand[1]-.47),.12+.21*hand[2]];
      m.rod(shoulder,.673,.032,...elbow,.108,cloth,7);
      m.ellipsoid(shoulder,.684,.024,.124,.111,.131,guard?trim:cloth,8,4);
      m.rod(...elbow,...hand,.082,guard?leather:trim,7);
      const cuff=hand.map((v,i)=>.689*v+.311*elbow[i]);
      m.ellipsoid(...cuff,.09,.081,.087,guard?gold:shade(trim,1.24),7,4);
      m.ellipsoid(...hand,.094,.101,.096,s.skin||skin,8,5);
    };
    if (guard) defend(m,s,arm,p);
    else if (carries(s.trade)) {
      const y=.547+.009*Math.cos(t*2.6),z=fat?.601:.527;
      arm(-1,[-.242,y-.046,z]);
      arm(1,greeting||[.242,y-.046,z]);
      m.group(greeting?-.116:0,y,z,0,()=>rigid(m,'load/'+s.id,g=>cargo(g,s)),1.175,0,calling?-.194:0);
    } else {
      const a=s.trade==='tarik',salute=s.trade==='salute',perch=s.trade==='bird';
      const staff=['staff','sword','key','whistle','bell','paddle','broom','stick','rod','pump','wrench','trowel','ladle','hammer','jade','telescope','lantern','lamp','spray','spatula','bird','lens','seedling','violin','bow','castnet','cable','bicycle','coral','stool'].includes(s.trade);
      const hand=[-(staff?.559:.503)+.163*hit,(perch?.81:a?.891:s.trade==='bell'?.774:.605)+.047*step+.091*hit,(fat?.455:staff?.423:.342)+.327*hit];
      arm(-1,hand);
      arm(1,greeting||(salute?[.477,1.206+wave,.246]:[.461,.583-.061*step,.211]));
      m.group(...hand,.073+.563*hit,()=>rigid(m,'prop/'+s.id,b=>tool(b,s)),perch?1.327:s.trade==='violin'?1.436:staff?1.19:1.061,.136*step+1.211*hit,a?-.429:staff?.144:-.073);
    }
  },1,.136*hit-.137*hurt+accent*.027,calling?.071:talk&&p.gesture==='ask'?-.062*accent:0);
}

const actors=new Map();
export function townModel(id) {
  if(actors.has(id))return actors.get(id);
  if(id==='life_lucky'||id==='aworthling'){
    const dog=id==='life_lucky';
    const actor={name:id,w:dog?1.123:1.03,h:dog?.876:1.643,draw:dog?lucky:worthling};
    actors.set(id,actor);
    return actor;
  }
  const spec=portrait(id);
  if (!spec) return null;
  if (!actors.has(id)) actors.set(id,{
    draw:(m,p)=>body(m,spec,p),name:id,w:1.116,h:['plume','wizard','halo'].includes(spec.cap)?1.744:1.588,
  });
  return actors.get(id);
}
