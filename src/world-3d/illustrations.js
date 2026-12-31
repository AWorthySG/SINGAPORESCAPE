import { TILE } from '../config.js';
import { Mesh } from '../preview-3d/mesh.js';
import { drawCreature, drawObjectSprite, drawGroundItem, worldArtMax, worldArtBox, creatureCastArt } from '../render/sprites.js';
import { drawDistrictScenery } from '../render/districtscenery.js';
import { partVisual } from '../game/bossParts.js';
import { preparePartArt } from '../render/bossPartArt.js';
import { texturedFace } from './surface.js';

// Preserve hand-painted species, quest props and architecture without a
// dedicated mesh. Original cutouts sit in the depth buffer among the models.
// Only the visible region owns texture slots. Never fetch a second art pack.
export class Illustrations {
  constructor(surface,compact=false) {
    const gl=this.gl=surface.gl;
    this.surface=surface;
    this.mesh=new Mesh();
    const size=this.size=Math.min(compact?1024:2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    // Retain 128px portraits on phones. Most actors have their own mesh,
    // so one quarter of the atlas slots is enough at street level.
    const n=this.columns=compact?8:16;
    const dim=this.dim=size/n;
    const cv=document.createElement('canvas');
    cv.width=cv.height=dim;
    this.g=cv.getContext('2d',{willReadFrequently:true});
    this.slots=new Map();
    const tex=this.texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for (const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER]) gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    this.frame=0;
  }
  begin(view,now) {
    this.view=view;
    if (this.world!==view.world) { this.world=view.world; this.slots.clear(); }
    this.frame++;
    this.now=now;
    this.budget=view.game.lowFx?4:9;
    this.mesh.reset();
  }
  sprite(key,stamp,w,h,draw) {
    const {gl,slots,g,dim,size,columns,now}=this;
    if(!g||g.isContextLost?.())return null;
    let entry=slots.get(key),index;
    if (entry) {
      slots.delete(key); slots.set(key,entry);
      if (entry.frame===this.frame) return entry;
      entry.frame=this.frame;
      if (entry.stamp===stamp && entry.retry>now || this.budget<=0) return entry;
      index=entry.index;
    } else if (this.budget<=0) return null;
    else if (slots.size<columns*columns) index=slots.size;
    else {
      const [k,old]=slots.entries().next().value;
      if (old.frame===this.frame) return null;
      index=old.index;
      slots.delete(k);
    }
    // Include padding for tall plumes, shadows and limbs. Crop transparent
    // margins once on upload rather than guessing every monster's baseline.
    const scale=(dim-6)/Math.max(w,h);
    g.clearRect(0,0,dim,dim);
    g.save();
    g.translate(dim/2,dim/2);
    g.scale(scale,scale);
    try { draw(g); } finally { g.restore(); }
    const pixels=g.getImageData(0,0,dim,dim).data;
    let l=dim,r=0,a=dim,b=0;
    for (let j=0,k=3;j<dim;j++) for (let i=0;i<dim;i++,k+=4) {
      if (pixels[k]<73) continue;
      if (l>i) l=i;
      if (r<i) r=i;
      if (a>j) a=j;
      if (b<j) b=j;
    }
    const x=index%columns*dim,y=Math.floor(index/columns)*dim;
    const blank=l>=r||a>=b;
    const tries=(entry?.tries||0)+1;
    const retry=stamp&&stamp!=='pending'&&!blank?Infinity:now+Math.min(12000,180*2**Math.min(tries,6));
    entry={index,frame:this.frame,stamp,retry,tries,blank,w:(r-l+1)/scale,h:(b-a+1)/scale,
      u0:(x+l+.15)/size,u1:(x+r+.85)/size,v0:(y+a+.15)/size,v1:(y+b+.85)/size};
    slots.set(key,entry);
    if (!blank) {
      gl.bindTexture(gl.TEXTURE_2D,this.texture);
      gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,g.canvas);
    }
    this.budget--;
    return entry;
  }
  npc(n,game) {
    const id=n.artId||n.npcId,d=n.def;
    const plan=!n.pet&&(d.boss||n.champion)&&partVisual(n);
    const partArt=plan?preparePartArt(game,n,plan):null;
    const art=creatureCastArt(id,d,{});
    const key='n:'+id+(partArt?'#'+n.uid:'');
    const stamp=partArt?Math.floor(this.now/175)+1:art?.img||'pending';
    return this.sprite(key,stamp,64,64,ctx=>drawCreature(ctx,id,0,4,{
      sprite:d.sprite, family:d.family, fieldTint:d.fieldTint, artFamily:d.artFamily,
      boss:d.boss, color:d.color, scale:1, fx:1, low:true, calm:true, time:this.now,partArt,
    }));
  }
  object(o,decor=false) {
    if (decor) {
      const key='p:'+(o.art||o.design?.id||o.objId||o.scene)+':'+o.x+','+o.y;
      return this.sprite(key,'pending',186,164,ctx=>{
        drawDistrictScenery(ctx,o,(o.x+.5)*TILE,(o.y+.5)*TILE-35,1);
      });
    }
    const t=o.def.type;
    const [w,h,foot]=worldArtMax(o,this.now)||[84,81,14];
    const image=worldArtBox(o,this.now,{})?.img;
    const key='o:'+o.objId+'/'+(o.art||o.stationId||'')+'/'+(o.depleted?'empty':'full')+
      ((o.siege||o.sign||o.def.footprint||t==='transport'||t==='orchid')?'@'+o.x+','+o.y:'');
    const stamp=o.siege?Math.floor(this.now/410)+1:image||'pending';
    return this.sprite(key,stamp,Math.max(w+14,56),Math.max(h+22,60),ctx=>{
      drawObjectSprite(ctx,o,0,h*.5-foot,this.now,true,true);
    });
  }
  loot(id) {
    return this.sprite('i:'+id,'pending',48,46,ctx=>drawGroundItem(ctx,id,0,0));
  }
  stand(pic,x,y,z,w,h,{flip=false,tint=0xffffff,slope=.81,cut=0}={}) {
    if (!pic||pic.blank) return null;
    const {right,up}=this.view;
    const dx=right[0]*w*.5,dz=right[2]*w*.5;
    const ax=up[0]*h*slope,ay=h*(1-slope+up[1]*slope),az=up[2]*h*slope;
    const top=this.view.onScreen(x+ax,y+ay,z+az),base=this.view.onScreen(x,y,z);
    if (!base||!top) return null;
    texturedFace(this.mesh,[x-dx+ax,y+ay,z-dz+az],[x+dx+ax,y+ay,z+dz+az],
      [x+dx,y,z+dz],[x-dx,y,z-dz],flip?pic.u1:pic.u0,pic.v0,flip?pic.u0:pic.u1,pic.v1,tint,tint,-1-cut);
    return {base,top,w:w*Math.max(base.scale,top.scale),h:Math.max(1,base.y-top.y)};
  }
  draw() { this.surface.moving(this.mesh,this.texture); }
}
