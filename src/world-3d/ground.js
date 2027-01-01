import { TILE } from '../config.js';
import { mobileBattleEnabled } from '../render/mobileBattle.js';
import { TERRAIN } from '../data/terrain.js';
import { GroundCover } from './groundCover.js';
import { bank, shoreline } from './bank.js';
import { TerrainFx } from '../render/terrainfx.js';
import { drawDistrictFloors } from '../render/districtscenery.js';
import { drawBoardwalkSurface } from '../render/boardwalk.js';
import { elevation } from './view.js';
import { Mesh } from '../preview-3d/mesh.js';
import { ModelCache } from '../preview-3d/modelCache.js';
import { texturedFace } from './surface.js';

const N=16, span=N*TILE;
// Pack using the host byte order so the same storage uploads as RGBA bytes.
const colours=new Uint32Array(new Uint8Array([
  0x92,0xc6,0x6a,255, 0xdb,0xad,0x75,255, 0x46,0x9d,0xc1,255,
  0xf2,0xcc,0x8b,255, 0xe9,0xcc,0xb1,255, 0xb7,0x7a,0x4d,255, 0x67,0xa5,0x57,255,
]).buffer);

// A 16x16 patch follows the world's stairs and cliffs. It references the
// same paintings and country-specific paving as the original renderer.
// Objects stay separate so harvesting or damaging one takes effect at once.
function geometry(w,x0,z0,mesh,lean) {
  mesh.reset();
  let shore=0,street=0;
  const endX=Math.min(x0+N,w.width),endZ=Math.min(z0+N,w.height),e=.0001;
  const {stride,tiles,points}=shoreline(w,x0,z0,N,elevation);
  const corner=[0,1,stride+1,stride],offset=[-stride,1,stride,-1];
  for (let z=z0;z<endZ;z++) for (let x=x0;x<endX;x++) {
    const u=(x-x0)/N,v=(z-z0)/N;
    const index=(z-z0+1)*stride+x-x0+1,terrain=tiles[index];
    const isWater=terrain===TERRAIN.WATER;
    const cell=1<<(((x-x0)>>2)+4*((z-z0)>>2));
    const E=(a,b)=>elevation(w,x+a,z+b)-(isWater?.044:0);
    const p=[[x,E(e,e),z],[x+1,E(1-e,e),z],[x+1,E(1-e,1-e),z+1],[x,E(e,1-e),z+1]];
    if(points.length)for(let i=0;i<4;i++){
      const edge=points[index+corner[i]];
      if(edge){p[i][0]=edge.x;p[i][2]=edge.z;}
    }
    const slope=p[3][1]-p[1][1];
    const col=slope>.1?0xe4e4f8:0xffffff;
    if(isWater) {
      shore|=cell;
      // Shared corner weights keep the shallow-water colour and foam
      // continuous across patch boundaries. Piers receive a wet edge too.
      const land=(dx,dz)=>tiles[index+dx+stride*dz]!==TERRAIN.WATER;
      const north=land(0,-1),west=land(-1,0),south=land(0,1),east=land(1,0);
      const dry=[north||west||land(-1,-1),north||east||land(1,-1),
        south||east||land(1,1),south||west||land(-1,1)];
      const point=i=>mesh.vertex(...p[i],u+(i===1||i===2?1/N:0),v+(i>=2?1/N:0),1+Number(dry[i]),col);
      const banks=Number(north)+Number(east)+Number(south)+Number(west);
      const corners=Number(dry[0])+Number(dry[1])+Number(dry[2])+Number(dry[3]);
      if(banks>1||corners>=3||(!banks&&corners===2)){
        // Interpolate away from the bank, including in little channels
        // with land on both sides. A diagonal across three shallow corners
        // would otherwise fill a whole triangle with shoreline foam.
        const y=E(.5,.5);
        const centre=()=>mesh.vertex(x+.5,y,z+.5,u+.5/N,v+.5/N,banks?1.451:1.237,col);
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          point(i);
          if(dry[i]&&dry[j]&&tiles[index+offset[i]]===TERRAIN.WATER){
            // Both banks see the same midpoint on this wet edge.
            const mid=()=>mesh.vertex((p[i][0]+p[j][0])*.5,(p[i][1]+p[j][1])*.5,(p[i][2]+p[j][2])*.5,
              u+(i===1?1:i===3?0:.5)/N,v+(i===0?0:i===2?1:.5)/N,1.53,col);
            mid();centre();mid();
          }
          point(j);centre();
        }
      }else{
        point(0);point(1);point(2);point(0);point(2);point(3);
      }
      continue;
    }
    // Keep upright sprites, cliff walls and lawns dry. Negative weights
    // identify paved, wood and compacted walking surfaces on one datum.
    let surface=0;
    if (!p[0][1]&&!p[1][1]&&!p[2][1]&&!p[3][1]) {
      if(terrain===TERRAIN.STONE)surface=-1;
      else if(terrain===TERRAIN.WOOD||terrain===TERRAIN.WATER)surface=-2;
      else if(terrain===TERRAIN.PATH)surface=-3;
    }
    if(surface)street|=cell;
    else if(terrain===TERRAIN.SAND)surface=-4;
    else if(terrain===TERRAIN.GRASS||terrain===TERRAIN.DARKGRASS)surface=-5;
    // A one-pixel gutter at a natural water edge keeps the adjacent
    // water colour out of the dry sand when the page is filtered.
    if((surface===-4||surface===-5)&&points.length){
      const gutter=k=>tiles[index+k]===TERRAIN.WATER?1/span:0;
      texturedFace(mesh,...p,u+gutter(-1),v+gutter(-stride),u+1/N-gutter(1),v+1/N-gutter(stride),col,col,surface);
    }else texturedFace(mesh,...p,u,v,u+1/N,v+1/N,col,col,surface);
    for (let i=0;i<4;i++) {
      const j=(i+1)%4,a=p[i],b=p[j];
      const dx=i===0?1:i===2?-1:0,dz=i===1?1:i===3?-1:0;
      const water=tiles[index+offset[i]]===TERRAIN.WATER;
      // Read the actual neighbour on the map. The visible corner may
      // have shifted towards a dry tile or towards the sea.
      const other=(k,s)=>water?-.056:elevation(w,x+Number(k===1||k===2)+e*(dz+s*dx),z+Number(k>=2)+e*(-dx+s*dz));
      const left=other(i,1),right=other(j,-1);
      if (a[1]<=left+.001 && b[1]<=right+.001) continue;
      const shade=water?0xd5b581:0xc99972;
      if(water&&(surface===-4||surface===-5)&&a[1]===0&&b[1]===0){
        bank(mesh,a,b,u,v,N,surface===-4,lean,dx,dz,points[index+corner[i]],points[index+corner[j]]);
      }
      texturedFace(mesh,a,b,[b[0],Math.min(b[1],right),b[2]],[a[0],Math.min(a[1],left),a[2]],
        u+.004,v+.004,u+.056,v+.056,shade,0x865a56);
    }
  }
  return {shore,street};
}

// Sixteen coarse cells per patch suffice to skip a reflection pass when
// water is behind the player or the road is outside the current view.
function visible(view,p,mask) {
  while(mask) {
    const slot=31-Math.clz32(mask);
    mask^=1<<slot;
    const x=p.x+(slot%4)*4+2,z=p.z+(slot>>2)*4+2;
    if (view.inFrame(view.onScreen(x,0,z),3.2))return true;
  }
  return false;
}

export class Ground {
  constructor(renderer,surface) {
    this.renderer=renderer;
    this.surface=surface;
    this.gl=surface.gl;
    this.pages=new ModelCache();
    this.active=[];
    this.sorted=[];
    this.spares=[];
    this.mesh=new Mesh();
    this.paint=document.createElement('canvas');
    this.paint.width=this.paint.height=span;
    this.ctx=this.paint.getContext('2d',{alpha:false});
    this.tiles=new Uint32Array(N*N);
    this.preview={pixels:new Uint8Array(this.tiles.buffer),width:N,height:N};
    this.cover=new GroundCover(N);
  }
  dispose() {
    this.clear();
    for(const canvas of [this.paint,this.thumbnail?.canvas,this.cover.board]){
      if(canvas)canvas.width=canvas.height=0;
    }
  }
  clear() {
    this.cover.clear();
    const gl=this.gl;
    while (this.pages.size) {
      const p=this.pages.shift();
      gl.deleteBuffer(p.buffer);
      gl.deleteTexture(p.texture);
    }
    this.active.length=0;
    this.camera=null;
  }
  patch(w,x,z) {
    const gl=this.gl;
    const game=this.renderer.game||{};
    const zones=geometry(w,x,z,this.mesh,game.lowFx||game.desktopEco||game.deviceProfile?.detected==='phone');
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,this.mesh.buffer,gl.STATIC_DRAW);
    return {...zones,buffer,count:this.mesh.count,x,z,texture:null,quality:-1};
  }
  bake(w,p,quality,far=false) {
    const {renderer:r}=this, {x,z}=p;
    const ctx=this.ctx;
    const x1=Math.min(w.width,x+N),z1=Math.min(w.height,z+N);
    if(!quality||!ctx||ctx.isContextLost?.()){
      // Show the skyline immediately after a turn or teleport. One small
      // upload replaces hundreds of canvas operations per arriving patch.
      if(x1-x<N||z1-z<N)this.tiles.fill(colours[TERRAIN.WATER]);
      for(let b=z;b<z1;b++)for(let a=x,i=(b-z)*N;a<x1;a++)
        this.tiles[i++]=colours[w.terrainAt(a,b)]??colours[0];
      p.texture=this.surface.page(this.preview,p.texture,false);
      p.quality=0;p.far=far;
      return;
    }
    ctx.save();
    r._paintTiles(ctx,x,z,x1,z1);
    drawBoardwalkSurface(ctx,w,x,z,x1-1,z1-1,x*TILE,z*TILE);
    drawDistrictFloors(ctx,w,x*TILE,z*TILE,span,span,r.groundTex?.[TERRAIN.WOOD]);
    ctx.restore();
    // A distant street needs fewer texels than the one under the player.
    // Downsample once per upload. Keep the staging canvas off the GPU.
    let source=ctx.canvas;
    if(far){
      if(this.thumbnail===undefined){
        const target=document.createElement('canvas');
        target.width=target.height=span/2;
        this.thumbnail=target.getContext('2d',{alpha:false});
      }
      if(this.thumbnail&&!this.thumbnail.isContextLost?.()){
        this.thumbnail.drawImage(source,0,0,span/2,span/2);
        source=this.thumbnail.canvas;
      }
    }
    p.texture=this.surface.page(source,p.texture,true);
    p.quality=quality;p.finish=null;p.far=far;p.plants=null;
  }
  draw() {
    for(const p of this.active)this.surface.draw(p.buffer,p.texture,p.count);
  }
  select(view,w,radius,limit,retain=limit) {
    const {sectors}=view;
    // Standing in a fight rarely changes which terrain we can see. Only
    // rebuild the ordered patch list when a projection or budget changes.
    if(sectors?.revision&&this.camera===sectors&&this.revision===sectors.revision&&
        this.x===view.x&&this.z===view.z&&this.radius===radius&&this.limit===limit&&this.retain===retain)return false;
    this.camera=sectors;this.revision=sectors?.revision;this.limit=limit;this.retain=retain;
    this.x=view.x;this.z=view.z;this.radius=radius;
    const chunks=this.sorted;
    chunks.length=0;
    for (let z=Math.max(0,Math.floor((view.z-radius)/N)*N);z<Math.min(w.height,view.z+radius);z+=N)
      for (let x=Math.max(0,Math.floor((view.x-radius)/N)*N);x<Math.min(w.width,view.x+radius);x+=N) {
        const dx=x+N/2-view.x,dz=z+N/2-view.z;
        const offset=dx*view.right[0]+dz*view.right[2];
        const forward=dx*view.forward[0]+dz*view.forward[2];
        const d=Math.hypot(dx,dz);
        if (d>radius+6 || forward<-view.distance-10 || Math.abs(offset)>(view.distance+forward)*view.width/(2*view.focal)+16) continue;
        // Pad the entire patch for moving reeds and shoreline geometry.
        if(sectors?.revision&&sectors.margin(x+N/2,z+N/2,N/2)>2)continue;
        const row=this.spares[chunks.length]??={};
        row.x=x;row.z=z;row.d=d;
        chunks.push(row);
      }
    chunks.sort((a,b)=>a.d-b.d);
    const {pages,active}=this;
    active.length=0;
    for(let i=0;i<Math.min(limit,chunks.length);i++){
      const {x,z,d}=chunks[i],key=z*w.width+x;
      const p=pages.get(key)||pages.set(key,this.patch(w,x,z));
      p.distance=d;
      active.push(p);
    }
    while (pages.size>retain) {
      const stale=pages.shift();
      this.gl.deleteBuffer(stale.buffer);
      this.gl.deleteTexture(stale.texture);
    }
    return true;
  }
  prepare(view,wet,crowd=0,late=false) {
    const {renderer:r}=this,w=r.game.world;
    if (this.world!==w || this.terrain!==w.terrain || this.relief!==w.relief) {
      this.clear();
      this.world=w; this.terrain=w.terrain; this.relief=w.relief;
    }
    r.tfx ||= new TerrainFx();
    if (r.groundTex===undefined) r.groundTex=r._loadGroundTextures();
    const desired=this.ctx&&!this.ctx.isContextLost?.()?(r.groundTex?.ready?2:1):0;
    const phone=r.game.deviceProfile?.detected==='phone',lite=!this.surface.sun;
    // Auto Lite can return to full detail after just three seconds. Reduce
    // draw calls immediately but briefly keep already resident pages. Never
    // grow the Lite cache beyond what was in memory at the switch.
    const warm=lite&&this.liteUntil>performance.now();
    const normal=r.game.lowFx?22:phone?27:36;
    const limit=lite?20:normal;
    const retain=warm?Math.max(limit,Math.min(this.pages.size,normal)):limit;
    const changed=this.select(view,w,view.radius+6,limit,retain);
    const lean=r.game.lowFx||r.game.desktopEco||phone||(lite&&!warm);
    if(changed||this.raining!==(wet>.039)){
      this.raining=wet>.039;
      this.shore=this.active.some(p=>p.shore&&visible(view,p,p.shore));
      this.street=this.raining&&this.active.some(p=>p.street&&visible(view,p,p.street));
    }
    // Continue painting any pending pages even if the camera is still.
    const stagger=late||crowd>0||lite||mobileBattleEnabled(r.game);
    this.frame=(this.frame||0)+1;
    let painted=0;
    for(const p of this.active) {
      const d=p.distance;
      // Leave seven tiles between the two thresholds so orbiting
      // or taking a few steps back won't keep uploading the same patch.
      const far=d>(lean?18:27)+(p.quality>0&&!p.far?7:0);
      // On a phone, a corner between patches could start four detailed
      // repaints on one turn. Keep the closest sharp, and fill from there.
      // Every other late frame still advances the distant queue.
      const allow=painted<1?(!late||d<12||this.frame%2===0):(!stagger&&d<12&&p.quality<0);
      if (desired && (p.quality<desired || far!==p.far) && allow) {
        this.bake(w,p,desired,far); painted++;
      } else if (p.quality<0) this.bake(w,p,0);
    }
    if((!crowd||!painted)&&(!late||!painted&&this.frame%4===3))this.cover.refine(this,late?2:crowd);
  }
}
