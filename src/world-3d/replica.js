import {focus,orb,censer} from '../preview-3d/models/foci.js';
import {archedBow} from '../preview-3d/models/bows.js';
import {fan,shuriken,gauntlet} from '../preview-3d/models/handwear.js';
import {heavyWeapon} from '../preview-3d/models/blades.js';
import {patternFor} from './items/patterns.js';
import {revolver,scopeRifle,serviceCarbine} from '../preview-3d/models/firearms.js';
// Replicas live on their own mesh. They cannot change either hand or the
// character's saved outfit. Reuse the action rig at rest, leaving off arms.
import { CLASSES } from '../data/classRoster.js';
import { TRAIL_BY_ITEM } from '../data/hiddenTrails.js';
import { keepsake } from './trails/finds.js';
import { ITEMS } from '../data/items.js';
import { isTome } from '../data/classes.js';
import { wield } from '../preview-3d/classPoses.js';
import { Mesh } from '../preview-3d/mesh.js';
import { implementInHand } from '../preview-3d/models/tools.js';
import { badge, bead, stroke, pearl, loop, ink, leather, gleam, gold, silver, steel, sides, tau } from '../preview-3d/models/figure.js';
import { shade } from './creatures/shapes.js';
import { pigment,seedOf } from './groves.js';
import { finish } from './kit.js';
import { toolArt } from './items/tools.js';
import { finds, findColour, setInlay } from './items/inlay.js';
import { supply, supplyKind } from './items/stock.js';

const grips=new Map(CLASSES.map(c=>[c.weapon,c.id]));
const gems=[0x27ddea,0xb841ce,0x1bb276,0xff5458,0x3b6cef,0xffa341,0x58ccaf];
const family={plate:0x6684ab,robes:0x7c42b6,leather:0xb4714a,hide:0x308569,dancewear:0xde4768};
const gemColour=id=>/ruby|garnet|fire|blood/.test(id)?0xf53945:/jade|emerald/.test(id)?0x2ee18b:
  /sapphire|sea|water/.test(id)?0x248cec:/diamond|ice|frost/.test(id)?0x96f6ff:gems[seedOf(id)%gems.length];
function medallion(m,x,y,z,r,colour,n=6) {
  m.ellipsoid(x,y,z,r,r,r*.431,gold,n,5);
  m.ellipsoid(x,y,z+r*.232,r*.718,r*.721,r*.495,colour,n,4);
  bead(m,x-.229*r,y+.223*r,z+.666*r,.113*r,pearl);
}
function trophyWeapon(m,eq,c,g,pattern) {
  const cls=eq.weaponType==='fan'?'dancer':eq.weaponType==='monk_gloves'?'monk':grips.get(eq.weaponType);
  if(!cls)return false;
  const gun={pistoler:revolver,sniper:scopeRifle,ns_regular:serviceCarbine}[cls];
  if(gun){
    m.group(0,0,0,1.561,()=>gun(m,pattern),1,cls==='pistoler'?-.127:-.23);
  }else if(['rogue','corsair','swordsman','knight','samurai','gladiator','berserker','juggernaut','paladin','lancer','halberdier'].includes(cls)){
    const profile=['berserker','juggernaut','halberdier'].includes(cls);
    m.group(0,0,0,profile?1.446:.199,()=>heavyWeapon(m,cls,pattern),1,profile?-.561:0,profile?0:.79);
  }else if(cls==='archer'||cls==='ranger'){
    m.group(0,0,0,1.697,()=>archedBow(m,cls==='ranger',.352,.045,cls==='ranger'?-.314:-.289,pattern),1,-.561);
  }else if(eq.weaponType==='fan'){
    m.group(0,0,0,.114,()=>fan(m,1.274,pattern),1,-.092,.168);
  }else if(cls==='ninja'){
    m.group(0,0,0,.376,()=>shuriken(m,.26,pattern),1,1.278,.307);
  }else if(cls==='monk'||cls==='brawler'){
    m.group(0,0,0,1.133,()=>gauntlet(m,1,eq.weaponType,false,pattern),1,-.341);
  }else if(cls==='fisher'||cls==='hawker'||cls==='firefighter'||cls==='policeman'){
    const tilt=cls==='fisher'?-.487:cls==='policeman'?-.337:cls==='hawker'?.287:-.234;
    m.group(0,0,0,1.391,()=>implementInHand(m,cls,{kit:{pattern},t:0,ready:0,time:0,active:0,release:0}),1,tilt);
  }else if(cls==='wizard'||cls==='sorcerer'){
    m.group(0,0,0,.264,()=>focus(m,cls==='wizard',1.2,pattern),1,-.144,.658);
  }else if(cls==='priest')orb(m,1.2,0,pattern);
  else if(cls==='zealot')censer(m,.242,0,pattern);
  else if(cls==='grab_driver'){
    loop(m,0,.26,0,.076,.092,.017,gold);
    m.block(0,.058,0,.212,.271,.111,ink,.032);
    for(const y of [.012,.096])m.block(0,y,.066,.149,.052,.024,0x45c982,.01);
    m.box(.027,-.251,0,.075,.368,.043,silver);
    for(let i=0;i<3;i++)m.box(-.031,-.398+i*.051,0,.071,.023,.038,steel);
  }else if(cls==='bus_captain'){
    loop(m,0,0,0,.35,.35,.046,ink,24);
    for(let i=0;i<3;i++)m.group(0,0,0,0,()=>m.block(0,-.194,0,.104,.293,.078,steel,.02),1,0,i*tau/3);
    m.ellipsoid(0,0,.019,.149,.137,.071,ink,12,6);
    badge(m,0,0,.097,.075,gold);
  }else if(cls==='delivery_rider'){
    m.block(0,0,0,.662,.589,.418,0x26a44a,.047);
    for(const d of sides)stroke(m,[[.291*d,.13,0],[.227*d,.46,0],[0,.54,0]],.027,ink,6);
    m.block(0,.227,0,.688,.123,.452,0x99d83a,.021);
    m.box(0,-.212,.219,.616,.051,.021,pearl);
    badge(m,0,.028,.224,.121,pearl);
  }else{
    const p={id:cls,kit:{main:c,pattern,dual:false,armed:true,shield:false,weaponType:eq.weaponType},trim:g,time:0,t:0,
      ready:0,release:0,active:0,stride:0,tuck:0,hit:0,total:1,side:-1,slot:null};
    if(CLASSES.find(x=>x.id===cls)?.weaponName||['merchant','priest','zealot'].includes(cls))
      implementInHand(m,cls,p);
    else wield(m,p);
  }
  return !!m.count;
}
function armour(m,id,eq,c,g) {
  const dark=shade(c,.53),bright=shade(c,1.367);
  const plate=eq.family==='plate',robes=eq.family==='robes',dancing=eq.family==='dancewear';
  const edge=plate?gold:bright;
  const sidesN=plate?12:17;
  switch(eq.slot) {
    case 'head':
      if(/halo/.test(id)){
        m.group(0,0,0,0,()=>loop(m,0,0,0,.38,.38,.034,gold,24),1,1.017);
        badge(m,0,.11,.273,.089,gleam);
        break;
      }
      if(robes){
        m.ellipsoid(0,-.166,0,.487,.046,.409,dark,18,5);
        m.lathe([[-.175,.339,.299,c],[.072,.246,.214,c],[.314,.151,.124,c,-.054],
          [.441,.107,.071,c,-.179],[.462,0,0,edge,-.329]],16,true);
        m.frustum(0,-.077,0,.329,.31,.107,gold,14);
        medallion(m,0,-.062,.309,.077,g);
      }else if(dancing||/crown|tiara/.test(id)){
        m.frustum(0,-.125,0,.34,.37,.151,gold,16);
        for(let i=0;i<9;i++)m.group(0,0,0,i*tau/9,()=>{
          const h=i?.201:.31;
          m.frustum(0,-.084+.5*h,.337,.111,0,h,gold,6);
          bead(m,0,h-.083,.337,.033,g);
        });
      }else{
        m.lathe([[-.16,.336,.314,dark],[-.071,.34,.331,c],[.112,.321,.324,c],[.249,.216,.205,bright],[.292,0,0]],sidesN,true);
        m.ellipsoid(0,-.082,.258,.267,.094,.078,ink,12,5);
        for (const d of sides){
          m.block(.247*d,-.131,.172,.114,.293,.12,c,.035);
          m.rod(0,.025,.338,.263*d,.057,.231,.031,edge,6);
        }
        if(plate){
          m.box(0,-.067,.327,.077,.212,.056,edge);
          for(let i=0;i<6;i++)m.ellipsoid(0,.213+.149*Math.cos(i*.521),.167-i*.091,.039,.122,.094,g,7,5);
        } else medallion(m,0,.093,.334,.068,g);
      }
      break;
    case 'body':
      m.lathe([[-.421,.363,.241,dark],[-.348,.35,.231,c],[-.204,.291,.218,edge],
        [-.168,.29,.221,c],[.107,.374,.269,c],[.238,.412,.19,bright],
        [.319,.207,.146,edge],[.32,.163,.129,ink],[.28,.159,.128,ink],[.27,0,0]],sidesN,true);
      for(const d of sides){
        m.group(.393*d,.116,0,0,()=>{
          m.frustum(0,-.049,0,.176,.136,.241,dark,10);
          m.ellipsoid(0,.071,0,.207,.181,.233,c,9,6);
          m.frustum(0,-.008,0,.192,.197,.049,edge,11);
        },1,0,.39*d);
        stroke(m,[[.245*d,.251,.11],[.185*d,.196,.221],[0,.019,.259]],.023,edge,6);
      }
      if(plate)for(const y of [-.064,-.127])m.ellipsoid(0,y,.118,.298,.084,.14,bright,11,4);
      medallion(m,0,.041,.265,.095,g);
      break;
    case 'legs':
      if(robes||dancing) {
        m.lathe([[-.363,.427,.312,bright],[-.309,.413,.303,c],[.135,.282,.204,c],
          [.248,.274,.199,dark],[.319,.285,.205,edge],[.346,0,0]],14);
        for(let i=0;i<10;i++)m.group(0,0,0,i*tau/10,()=>m.tri([0,.183,.251],[-.066,-.338,.416],[.066,-.338,.416],dark));
      }else{
        for(const d of sides){
          m.frustum(.161*d,-.036,0,.124,.179,.641,c,10);
          m.ellipsoid(.174*d,-.106,.124,.138,.159,.052,edge,9,5);
          m.frustum(.161*d,-.291,0,.139,.147,.067,dark,9);
        }
        m.block(0,.217,0,.679,.195,.401,c,.057);
        m.box(0,.283,0,.698,.095,.424,dark);
      }
      medallion(m,0,.249,.216,.074,g);
      break;
    case 'feet':
    case 'hands':
      for(const d of sides) {
        const boots=eq.slot==='feet';
        m.group(.197*d,0,0,d*.236,()=>{
          m.frustum(0,.036,0,.133,.177,.329,c,10);
          m.frustum(0,.173,0,.188,.185,.082,edge,10);
          m.ellipsoid(0,-.134,.089,.161,.139,boots?.278:.166,c,10,6);
          if(boots){
            m.block(0,-.231,.089,.328,.076,.56,dark,.027);
            m.ellipsoid(0,-.136,.243,.165,.101,.131,bright,9,5);
          }else{
            for(let i=0;i<4;i++)m.ellipsoid(i*.069-.104,-.249,.115,.04,.115,.061,bright,7,4);
            m.ellipsoid(-.161*d,-.134,.119,.066,.102,.082,dark,7,5);
          }
          medallion(m,0,.086,.163,.046,g);
        });
      }
      break;
    case 'shield':
      if(isTome(id)) {
        m.block(0,0,0,.481,.604,.115,pearl,.024);
        for(const d of sides)m.block(0,0,.067*d,.53,.649,.036,c,.012);
        m.block(-.249,0,0,.076,.652,.176,dark,.024);
        for(const y of [-.223,.223])m.box(.014,y,.087,.504,.031,.013,gold);
        medallion(m,0,0,.109,.123,g,8);
      } else if(eq.tackleBox) {
        m.block(0,0,0,.783,.38,.491,0x2a795e,.037);
        m.block(0,.178,0,.806,.107,.506,0xfbbb34,.031);
        m.box(0,.119,.251,.126,.144,.028,silver);
        stroke(m,[[-.15,.21,0],[-.15,.326,0],[.15,.326,0],[.15,.21,0]],.032,ink,6);
      } else {
        m.ellipsoid(0,0,0,.371,.444,.101,gold,12,5);
        m.ellipsoid(0,0,.031,.337,.409,.107,c,12,5);
        badge(m,0,0,.139,.27,bright,6);
        medallion(m,0,0,.162,.123,g);
        for(let i=0;i<10;i++)bead(m,.315*Math.sin(i*tau/10),.38*Math.cos(i*tau/10),.084,.019,gold);
      }
      break;
    case 'ring':
    case 'amulet': {
      const ring=eq.slot==='ring';
      loop(m,0,.061,0,ring?.212:.234,ring?.214:.337,ring?.042:.021,gold,21);
      if(!ring)for(let i=0;i<15;i++)bead(m,.232*Math.sin(tau*i/15),.061+.337*Math.cos(tau*i/15),0,.026,c);
      medallion(m,0,ring?.274:-.231,0,ring?.11:.159,g,5+seedOf(id)%4);
      break;
    }
    case 'cape':
      for(let j=0;j<9;j++){
        const x=j-4,h=.819-.016*x*x;
        const z=.027*Math.cos(j*2);
        m.quad([x*.073,.365,z],[(x+1)*.073,.365,z],[(x+1)*.093,.365-h,z+.089],[x*.093,.365-h,z+.104],j%2?c:dark);
        m.rod(x*.093,.365-h,z+.104,(x+1)*.093,.365-h,z+.089,.019,edge,6);
      }
      stroke(m,[[-.315,.396,.019],[0,.286,.093],[.361,.396,.019]],.034,edge,6);
      badge(m,0,-.056,.15,.19,edge,5);
      medallion(m,0,.292,.124,.081,g);
  }
}

function arrows(m,holder,c,edge) {
  for(let i=-1;i<=1;i++){
    m.group(.106*i,0,0,0,()=>{
      m.frustum(0,0,0,.021,.028,.875,leather,6);
      m.frustum(0,-.452,0,0,.057,.154,c,5);
      for(const d of sides)m.ellipsoid(d*.031,.335,0,.044,.099,.021,edge,6,4);
    },1,0,-.146*i);
  }
  if(holder){
    m.frustum(0,-.126,0,.182,.232,.82,leather,11);
    for(const y of [-.487,.247])m.frustum(0,y,0,.238,.238,.078,c,11);
    medallion(m,0,-.116,.19,.126,edge);
  }
}
function cartridges(m,rifle,c,accent) {
  for(let j=-1;j<=1;j++){
    m.group(j*.233,0,0,0,()=>{
      const z=rifle?.264:.133;
      m.frustum(0,-z,0,.092,.092,.046,gold,12);
      m.frustum(0,.001,0,.089,.082,2*z-.021,0xcd8540,12);
      if(rifle)m.frustum(0,z,0,.082,.056,.076,gold,11);
      m.frustum(0,z+.059,0,rifle?.056:.08,rifle?.053:.08,.083,c,12);
      m.frustum(0,z+.109,0,rifle?.054:.081,rifle?.05:.074,.026,accent,12);
      if(rifle)m.frustum(0,z+.192,0,.051,0,.152,c,12);
      else m.ellipsoid(0,z+.112,0,.074,.069,.074,c,12,6);
    },1,0,-.161*j);
  }
}

export const canDisplayItem=id=>{
  const it=ITEMS[id];
  return !!(TRAIL_BY_ITEM.has(id)||it?.equip||it?.roundKind||it?.tags?.includes('ammo')||(it&&supplyKind(id,it)));
};
function make(id,damage){
  const item=ITEMS[id],eq=item?.equip;
  if(!canDisplayItem(id))return;
  const m=new Mesh();
  m.rack=true;
  const pattern=patternFor(id);
  const c=finish(id)||pigment(item.color,family[eq?.family]||steel);
  const find=finds.get(item.fieldMaterial);
  const gem=pattern?.gem||(find?findColour(find):gemColour(item.fieldBase||id));
  const trail=TRAIL_BY_ITEM.get(id);
  if(trail)keepsake(m,trail.id);
  else if(item.roundKind) cartridges(m,item.roundKind==='rifle',c,gem);
  else if(!eq&&supplyKind(id,item)) supply(m,id,item,supplyKind(id,item),damage);
  else if(!eq||eq.slot==='ammo'||id.includes('quiver'))arrows(m,id.includes('quiver'),c,gem);
  else if(item.tool)toolArt(m,item.fieldBase||id,item);
  else if(eq.slot==='weapon')trophyWeapon(m,eq,c,gem,pattern);
  else armour(m,id,eq,c,gem);
  if(!m.count)return;
  if(item.fieldBase)setInlay(m,item);
  // Normalise a copy for a shared display case. A pike and a signet have
  // very different origins in their hand coordinates.
  const a=m.buffer;
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
  for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){
    lo[j]=Math.min(lo[j],a[i+j]);hi[j]=Math.max(hi[j],a[i+j]);
  }
  const k=Math.max(...hi.map((x,i)=>x-lo[i]));
  if(!Number.isFinite(k)||k<=0)return;
  const mid=hi.map((x,i)=>(x+lo[i])/2);
  for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++)a[i+j]=(a[i+j]-mid[j])/k;
  return a.slice();
}
const models=new Map();
let count=0;
export function itemShape(id,damage=0) {
  const key=damage?id+'@'+damage:id;
  let shape=models.get(key);
  if(shape)models.delete(key);
  else{
    shape=make(id,damage);
    if(!shape)return false;
    count+=shape.length;
    while(models.size&&(count>1240000||models.size>=64)){
      const first=models.keys().next().value;
      count-=models.get(first).length;models.delete(first);
    }
  }
  models.set(key,shape);return shape;
}
export function replica(m,id,damage=0) {
  const shape=itemShape(id,damage);
  if(!shape)return false;
  m.append(shape);
  return true;
}
