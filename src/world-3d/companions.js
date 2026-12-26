import { TILE } from '../config.js';
import { followBaby } from '../render/baby.js';
import { followPet, petArtAlias } from '../render/petsprite.js';
import { bead, ink, pearl, sides, stroke } from '../preview-3d/models/figure.js';
import { hasPetModel, petModel } from './creatures/pets.js';
import { speciesFor, creature } from './wildlife.js';
import { elevation } from './view.js';

function baby(m,b,s,moving) {
  const recent=b.last&&b.cooldown>6;
  const sleepy=!moving&&(recent?b.last==='nap':b.need==='nap');
  const happy=recent&&b.lastMatched&&!sleepy;
  for (const d of sides) {
    m.ellipsoid(.092*d,.044+.04*Math.max(0,s*d),.057*s*d,.077,.04,.062,pearl,10,6);
  }
  m.group(0,0,0,0,()=>{
    m.lathe([[.054,0,0,0xf2af76],[.087,.136,.112,0xffdfa5],[.172,.202,.171,pearl],[.336,.219,.189,pearl],
      [.511,.191,.169,pearl],[.632,.136,.114,pearl],[.686,.076,.066,pearl],[.704,0,0]],18,true);
    m.rod(0,.528,.174,0,.627,.121,.013,ink);
    m.rod(-.041,.577,.143,.041,.577,.143,.012,ink);
    for (const d of sides) {
      const x=.092*d,y=.444;
      stroke(m,[[x-d*.043,y,.182],[x,y+(sleepy?-.024:.032),.164],[x+d*.04,y,.136]],.011,ink,7,true);
      m.ellipsoid(.124*d,.388,.149,.039,.036,.018,0xff8199,10,5);
      const arm=happy?.411:.272+.044*d*s;
      m.rod(.19*d,.304,.016,.248*d,arm,.069,.036,pearl);
      bead(m,.25*d,arm,.069,.049,pearl);
    }
    if (sleepy) m.ellipsoid(0,.366,.187,.019,.024,.011,ink);
    else {
      m.ellipsoid(0,.379,.189,.05,happy?.057:.039,.018,ink);
      m.ellipsoid(0,.37,.196,.04,happy?.04:.027,.018,0xf67893);
    }
    m.lathe([[.091,.14,.123,0xa1daf1],[.144,.194,.174,0xe9f6fe],
      [.203,.214,.186,0x6ec3e6],[.222,.215,.189,0xabe8f8]],15,true);
    m.ellipsoid(0,.163,.181,.032,.04,.011,0xffce54,8,4);
  },1,sleepy?.193:0,.054*s+(sleepy?-.126:0));
}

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
