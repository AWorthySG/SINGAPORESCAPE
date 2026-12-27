import {paintSite} from './paint/field.js';
import { catchModel,catchPigment,hasCatchModel } from '../preview-3d/models/catches.js';
import { selectCatches,TACKLE } from '../data/fishingWaters.js';

const tau=Math.PI*2,shore=0xbaf5e7;
const pools=new WeakMap();
// Resolve nearby waters only when the skill or lure changes. This sampler
// never uses the game's RNG and never predicts a future catch.
export function bankPool(game,o,hot) {
  const def=o.def;
  if(!hot||!def?.water||!game.skills?.level)return def?.catches;
  const tackle=game.fishingTackle||'grub';
  const level=game.skills.level('fishing');
  const rig=TACKLE[tackle];
  if(!rig||!game.inventory?.count(rig.itemId))return def.catches;
  let pool=pools.get(def);
  if(!pool||pool.tackle!==tackle||pool.level!==level){
    const entries=selectCatches(def,tackle,level);
    pool={tackle,level,entries:entries.length?entries:def.catches};
    pools.set(def,pool);
  }
  return pool.entries;
}
function flash(m,id){
  const colour=catchPigment(id||'sardine',0x32b1b8);
  m.ellipsoid(0,0,0,.053,.052,.132,colour,7,4);
  m.sweep([[0,0,-.067,.042,colour],[0,0,-.137,.018,colour],[0,0,-.173,.051,colour]],5);
  m.ellipsoid(-.031,.029,.068,.016,.016,.017,0x1f3544,5,3);
}
function rings(m,t,count) {
  for(let i=0;i<count;i++){
    const u=(t*.61+i/count)%1,r=.126+u*.409;
    const breaks=[.43,2.1,4.3];
    for(const start of breaks){
      const row=[];
      for(let j=0;j<5;j++){
        const a=start+.313*j+.27*t;
        row.push([Math.sin(a)*r,.012,Math.cos(a)*r,(j===0||j===4?.003:.012)*(1-u*.86),shore]);
      }
      m.sweep(row,4);
    }
  }
}
export function shoal(m,o,t,pool=o.def?.catches,detail=2,focus){
  return paintSite(m,o,()=>swim(m,o,t,pool,detail,focus),true);
}
function swim(m,o,t,pool,detail,focus){
  const n=pool?.length||0,school=o.def?.schoolFish;
  const start=focus?pool?.findIndex(c=>c.id===focus):-1;
  const phase=start>=0?start:Math.floor(Math.abs((o.x||0)*7+(o.y||0)*17));
  for(let i=0;i<3;i++){
    // Each site has its own school. Never swap species mid-orbit.
    const id=(i===0&&focus)||school||pool?.[(phase+i)%Math.max(1,n)]?.id;
    const a=t*(1.079+.06*i)+i*tau/3+.47;
    const r=.286+.033*i;
    const y=.068+.011*Math.sin(3*a);
    m.group(Math.sin(a)*r,y,Math.cos(a)*r,a+Math.PI/2,()=>{
      if(i<detail&&hasCatchModel(id))catchModel(m,id,t+i*.437,true);
      else flash(m,id);
    },i<detail&&hasCatchModel(id)?(i===0?.394:.317):1,-.087*Math.cos(3*a),.156*Math.sin(a));
  }
  rings(m,t,detail?2:1);
}
