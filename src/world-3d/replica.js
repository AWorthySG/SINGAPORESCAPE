import { finishItem } from './modelFinish.js';
import { wash } from '../preview-3d/models/wash.js';
import {mantle} from '../preview-3d/models/mantles.js';
import {jewellery} from '../preview-3d/models/jewels.js';
import {shield} from '../preview-3d/models/shields.js';
import {jacketShape,hem,pairOfGloves,pairOfBoots} from '../preview-3d/models/apparel.js';
import {headpiece} from '../preview-3d/models/hats/gear.js';
import {slingBag,keyFob,steeringWheel} from '../preview-3d/models/driverGear.js';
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
import {grimoire,creel} from '../preview-3d/models/offhand.js';
import {fletching,quiverRack} from '../preview-3d/models/fieldGear.js';
import { wield } from '../preview-3d/classPoses.js';
import { Mesh } from '../preview-3d/mesh.js';
import { implementInHand } from '../preview-3d/models/tools.js';
import { finish as material, surface } from '../preview-3d/surfaces.js';
import { shade } from './items/materials.js';
import { leather, gold, steel, sides } from '../preview-3d/models/figure.js';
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
    for(const d of sides)m.group(.184*d,-.046*d,.031*d,.239*d,()=>{
      gauntlet(m,d,eq.weaponType,false,pattern);
    },1,-.822,-d*.109);
  }else if(cls==='fisher'||cls==='hawker'||cls==='firefighter'||cls==='policeman'){
    const tilt=cls==='fisher'?-.487:cls==='policeman'?-.337:cls==='hawker'?.287:-.234;
    m.group(0,0,0,1.391,()=>implementInHand(m,cls,{kit:{pattern},t:0,ready:0,time:0,active:0,release:0}),1,tilt);
  }else if(cls==='wizard'||cls==='sorcerer'){
    m.group(0,0,0,.264,()=>focus(m,cls==='wizard',1.2,pattern),1,-.144,.658);
  }else if(cls==='priest')orb(m,1.2,0,pattern);
  else if(cls==='zealot')censer(m,.242,0,pattern);
  else if(cls==='grab_driver')keyFob(m,pattern);
  else if(cls==='bus_captain')steeringWheel(m,pattern);
  else if(cls==='delivery_rider')slingBag(m,pattern);
  else{
    const p={id:cls,kit:{main:c,pattern,dual:false,armed:true,shield:false,weaponType:eq.weaponType},trim:g,time:0,t:0,
      ready:0,release:0,active:0,stride:0,tuck:0,hit:0,total:1,side:-1,slot:null};
    if(CLASSES.find(x=>x.id===cls)?.weaponName||['merchant','priest','zealot'].includes(cls))
      implementInHand(m,cls,p);
    else wield(m,p);
  }
  return !!m.count;
}
function armour(m,id,eq) {
  switch(eq.slot) {
    case 'head':return headpiece(m,patternFor(id));
    case 'body':return jacketShape(m,patternFor(id),true);
    case 'legs':return hem(m,patternFor(id),true);
    case 'feet':return pairOfBoots(m,patternFor(id));
    case 'hands':return pairOfGloves(m,patternFor(id));
    case 'shield': {
      const p=patternFor(id);
      if(p.tome)return grimoire(m,p);
      if(p.box)return creel(m,p);
      if(p.quiver)return quiverRack(m,p);
      return shield(m,p);
    }
    case 'ring':
    case 'amulet': return jewellery(m,patternFor(id),eq.slot==='ring');
    case 'cape': {
      const p=patternFor(id);
      return m.group(0,0,0,Math.PI,()=>mantle(m,'novice',{time:1,walk:0},p.shadow,p.c,p.edge,p));
    }

  }
}

function arrows(m,c,edge) {
  // Display the same split nock and three barred feathers as a nocked
  // arrow. Space the blades apart at both ends of the fan.
  for(let i=-1;i<=1;i++){
    m.group(.194*i,.052*Math.abs(i),i===0?.031:0,-.061+i*.53,()=>{
      surface(m,material.wood,()=>m.lathe([
        [-.391,.019,.019,leather],[-.312,.021,.021,0xbb612a],
        [.274,.019,.019,0xb75d24],[.473,.012,.012,leather]
      ],9,true,true));
      m.group(0,.493,0,0,()=>fletching(m,false,{gem:edge},0,i),1.16);
      surface(m,material.metal,()=>{
        const collar=shade(c,.63),ridge=shade(c,1.38);
        m.lathe([[-.396,.013,.013,collar],[-.339,.027,.027,c],
          [-.317,.027,.027,gold],[-.311,.027,.027,collar],[-.297,.022,.022,c]],8);
        for(const d of sides){
          const point=[0,-.537,0],barb=[d*.075,-.318,0];
          const heel=[0,-.364,0],lip=[.066*d,-.343,0];
          for(const h of sides){
            const peak=[0,-.385,.023*h],seam=[d*.046,-.351,.009*h];
            m.tri(point,peak,seam,d===h?ridge:c);
            m.tri(point,seam,lip,d===h?0xe8faff:ridge);
            m.tri(peak,heel,seam,collar);
            m.tri(seam,heel,barb,c);
            m.tri(seam,barb,lip,collar);
          }
        }
      });
      for(const end of [-.274,.224])for(let j=0;j<3;j++)
        m.frustum(0,end+j*.012,0,.022,.022,.009,j===1?edge:leather,9);
    },1,0,-.142*i);
  }
}
function cartridges(m,rifle,c,accent) {
  const brass=0xd5923e,lacquer=0x9c571f,shadow=0x592e21,rim=0xffdf82;
  for(let j=-1;j<=1;j++){
    m.group(j*.242,.043*Math.abs(j),j?-.014:.061,j*.297,()=>{
      // Draw a single continuous profile. An earlier gap between the
      // pistol projectile and the case was most visible from the side.
      const z=rifle?.264:.133;
      const base=rifle?.093:.102;
      const profile=[[-z-.026,0,shadow],[-z-.026,.034,brass],[-z-.031,.037,lacquer],
        [-z-.031,base*.93,gold],[-z-.025,base,rim],[-z-.006,base,brass],
        [-z,.079,lacquer],[-z+.012,.079,shadow],[-z+.023,.091,rim],
        [-z+.04,.091,brass],[z-.049,.086,brass]];
      if(rifle)profile.push([z-.04,.085,rim],[z+.004,.059,brass],[z+.029,.059,lacquer],
        [z+.034,.059,gold],[z+.035,.051,shadow],[z+.049,.051,shade(c,.791)],
        [z+.095,.051,c],[z+.11,.051,accent],[z+.176,.039,c],[z+.235,.018,shade(c,1.16)],
        [z+.269,0,shade(c,1.28)]);
      else profile.push([z-.012,.086,lacquer],[z-.005,.086,rim],[z,.085,gold],
        [z+.003,.078,shadow],[z+.019,.078,shade(c,.811)],[z+.051,.078,c],
        [z+.064,.078,accent],[z+.088,.075,c],[z+.121,.062,shade(c,1.063)],
        [z+.139,.039,shade(c,1.167)],[z+.145,.018,shade(c,1.239)],[z+.145,0,c]);
      m.lathe(profile.map(([h,r,t])=>[h,r,r,t]),18,true);
      for(let i=0;i<8;i++){
        const a=i*.785398;
        m.frustum(.062*Math.sin(a),-z-.031,.062*Math.cos(a),.006,.005,.004,lacquer,5);
      }
    },1,0,-.142*j);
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
  finishItem(m,item,id,pattern,!eq&&supplyKind(id,item));
  const c=finish(id)||pigment(item.color,family[eq?.family]||steel);
  const find=finds.get(item.fieldMaterial);
  const gem=pattern?.gem||(find?findColour(find):gemColour(item.fieldBase||id));
  const trail=TRAIL_BY_ITEM.get(id);
  if(trail)keepsake(m,trail.id);
  else if(item.roundKind) cartridges(m,item.roundKind==='rifle',c,gem);
  else if(!eq&&supplyKind(id,item)) supply(m,id,item,supplyKind(id,item),damage);
  else if(!eq||eq.slot==='ammo')arrows(m,c,gem);
  else if(item.tool)toolArt(m,item.fieldBase||id,item);
  else if(eq.slot==='weapon')trophyWeapon(m,eq,c,gem,pattern);
  else armour(m,id,eq);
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
  wash(m,'display/'+id);
  return m.copy();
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
