import { baby } from './life/nursery.js';
import { TILE } from '../config.js';
import { followBaby } from '../render/baby.js';
import { followPet, petArtAlias } from '../render/petsprite.js';
import { hasPetModel, petModel } from './creatures/pets.js';
import { speciesFor, creature } from './wildlife.js';
import { elevation } from './view.js';

// Followers are scenery as far as picking and pathfinding are concerned.
// Reuse their actual trails, even while viewing another player up close.
function follow(scene,record,isBaby) {
  const {f}=record;
  const {figures:m,heroPos:hero,game,calm,clock,view,art}=scene;
  const x=f.px/TILE,z=f.py/TILE,y=elevation(game.world,x,z);
  const dx=(isBaby?f.tx/TILE:f.x+.5)-x,dz=(isBaby?f.ty/TILE:f.y+.5)-z;
  const moving=isBaby?record.distance>2:record.moving;
  const t=calm?0:clock;
  const s=moving?Math.sin(16*t):0;
  const a=moving&&Math.hypot(dx,dz)>.052?Math.atan2(dx,dz):Math.atan2(hero.x-x,hero.z-z);
  const prev=scene.facing.get(f)??a;
  const yaw=calm?a:prev+Math.atan2(Math.sin(a-prev),Math.cos(a-prev))*(1-Math.exp(-scene.dt/136));
  scene.facing.set(f,yaw);
  const hop=calm?0:moving?.089*Math.abs(s):.012*(1+Math.sin(t*4));
  const scale=1+(record.level||0)*.1;
  scene.shadows.at(x,z,.293*scale,.197*scale,.345-hop);
  if (isBaby) {
    m.group(x,y+hop,z,yaw,()=>baby(m,record.b,s,moving));
    return;
  }
  const {def,P,pal,child,level}=record;
  const sk=f.id.slice(4);
  const id=hasPetModel(sk)?sk:petArtAlias[f.id]?.slice(4);
  if (hasPetModel(id)) {
    const shade=f.id==='pet_community_gardening'&&!pal?.coat?{...pal,coat:3}:pal;
    m.group(x,y+hop,z,yaw,()=>petModel(m,id,t,s,shade,level,child?.id===f.id?pal.pattern:0),scale);
    return;
  }
  const n={npcId:P.npcId,def,pet:true};
  const model=speciesFor(n);
  if (model) {
    m.group(x,y+hop,z,yaw,()=>creature(m,model,n,t,moving?1:0,0,0),scale*.83/Math.max(model.h,model.w));
  } else {
    const pic=art.npc(n,game);
    if (pic&&!pic.blank) {
      const fit=scale*.873/Math.max(pic.h,pic.w);
      art.stand(pic,x,y+hop,z,pic.w*fit,pic.h*fit,{flip:Math.sin(yaw-view.angle)<0});
    }
  }
}

export function companions(scene) {
  const pet=followPet(scene.game,scene.now),kid=followBaby(scene.game,scene.now);
  if (pet) follow(scene,pet,false);
  if (kid) follow(scene,kid,true);
}
