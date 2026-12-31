import {TILE} from '../config.js';
import {undergrowth} from './field/verge.js';
import {elevation} from './view.js';
import {drawDistrictFloors} from '../render/districtscenery.js';
import {drawBoardwalkSurface} from '../render/boardwalk.js';
import {TERRAIN} from '../data/terrain.js';

// Repaint only one patch at a time on a separate work surface. Soft edges,
// road kerbs, tile inlays and worn tracks are baked into the ground, leaving
// the plants free to bend in the wind. A completed patch replaces the coarse
// one atomically, never row by row under the player's feet.
function *finish(g,r,w,p,size,low,plants) {
  const {x,z}=p,a=Math.min(w.width,x+size),b=Math.min(w.height,z+size);
  const span=size*TILE;
  const spatial=(d,water)=>{
    const id=d.id;
    if(!Object.hasOwn(undergrowth,id))return false;
    const X=d.px/TILE,Z=d.py/TILE;
    if(w.boardwalkAt?.(Math.floor(X),Math.floor(Z)))return true;
    const phase=d.ph??X*3.772+Z*1.499;
    const flower=id.startsWith('flower_');
    const tuft=id==='tuft'||id==='tuft_dark';
    const lean=flower||tuft||id==='reed';
    const float=water&&id!=='reed';
    const y=elevation(w,X,Z)-(water?.044:0);
    plants.push({id,x:X,y,z:Z,angle:phase%6.283,phase,scale:d.s??1,water,float,lean,flower,tuft});
    return true;
  };
  const opts={low,spatial,paintEdgeMaterial:(ctx,t,u,v,sx,sy)=>{
    if(t===TERRAIN.STONE)r._groundTile(ctx,t,u,v,sx,sy,TILE);
  }};
  g.save();
  try{
    yield* r._paintTileRows(g,x,z,a,b);
    yield* r.tfx.bakeSteps(g,w,x,z,a,b,(ctx,t)=>r._groundFill(ctx,t),opts);
    drawBoardwalkSurface(g,w,x,z,a-1,b-1,x*TILE,z*TILE);
    drawDistrictFloors(g,w,x*TILE,z*TILE,span,span,r.groundTex?.[TERRAIN.WOOD]);
  }finally{g.restore();}
}
export class GroundCover {
  constructor(size){
    this.size=size;
    const board=this.board=document.createElement('canvas');
    board.width=board.height=size*TILE;
    this.ctx=board.getContext('2d',{alpha:false});
  }
  clear(){
    this.job?.return();
    this.job=this.patch=null;
  }
  refine(ground,crowd=0){
    // Terrain is already painted. If the browser cannot spare another
    // canvas for the finishing layer, keep that texture and keep playing.
    if(!this.ctx||this.ctx.isContextLost?.())return;
    try{this.refineTiles(ground,crowd);}
    catch(error){
      this.clear();
      this.ctx=null;
      console.warn('Using base terrain textures',error);
    }
  }
  refineTiles(ground,crowd){
    const r=ground.renderer,game=r.game,w=game.world;
    const compact=game.lowFx||game.desktopEco;
    const stamp=r.tfx.signature(compact)+'/'+(r.groundTex?.ready?2:1);
    if(this.job&&(this.stamp!==stamp||this.patch.far||!ground.active.includes(this.patch)))this.clear();
    if(!this.job){
      const p=ground.active.find(p=>!p.far&&p.quality>=1&&p.finish!==stamp);
      if(!p)return;
      this.patch=p;
      this.stamp=stamp;
      this.job=finish(this.ctx,r,w,p,this.size,compact,this.plants=[]);
    }
    const end=performance.now()+(crowd>1?.31:crowd||compact?.565:game.fxTrim?.825:1.541);
    do {
      if(this.job.next().done){
        const p=this.patch;
        p.texture=ground.surface.page(this.board,p.texture,true);
        p.finish=stamp;p.plants=this.plants;
        this.job=this.patch=null;
        return;
      }
    }while(performance.now()<end);
  }
}

export function groundCover(scene){
  const {instances,shadows,view,clock,ground,calm,game}=scene;
  const lean=game.lowFx||game.desktopEco||!instances.ext;
  const small=scene.small||game.fxTrim||scene.crowd;
  const radius=lean||scene.crowd>1||scene.renderer?.mobileLevel>=2?5.25:small?8.47:12.921;
  const edge=radius*radius,wind=calm||lean?0:1;
  const {x:px,z:pz}=scene.heroPos;
  const wet=scene.renderer.weather.state.rain||0;
  const half=ground.cover.size/2;
  for(const page of ground.active){
    if(!page.plants||Math.abs(page.x+half-view.x)>half+radius+1||Math.abs(page.z+half-view.z)>half+radius+1)continue;
    for(const plant of page.plants){
      const {id,x,y,z,phase:t,scale,water,float,angle,flower,tuft}=plant;
      const d=(x-view.x)**2+(z-view.z)**2;
      if(d>=edge)continue;
      const pt=view.onScreen(x,y,z,scene.plantPoint??={});
      if(!pt||pt.scale<13||!view.inFrame(pt,.647))continue;
      const weight=Math.min(1,(edge-d)*5.39/edge);
      const step=(x-px)**2+(z-pz)**2;
      const bend=!water&&plant.lean?Math.max(0,1-step*5.254):0;
      const size=weight*scale*(1-.595*bend);
      const breeze=plant.lean&&wind?Math.sin(t*.571+clock*2.517)*(.116+wet*.161)+.054*Math.cos(t+clock*5):0;
      const sway=float?Math.sin(t+clock*1.932)*wind:0;
      instances.put('verge/'+id,undergrowth[id],x+.02*sway,y+.007*sway,z,angle+.086*sway,size,breeze+.486*bend);
      if(!water&&!lean&&d<45&&(flower||tuft))shadows.at(x,z,.187*size,.144*size,.19);
    }
  }
}
