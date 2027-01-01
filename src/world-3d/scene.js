import { contactLight } from '../preview-3d/contactLight.js';
import { fitting } from './fitting.js';
import { canDisplayItem } from './replica.js';
import { collected,noteGathering } from './gathered.js';
import { hasRelative } from './items/bycatch.js';
import { itemSeries } from './items/series.js';
import { hasCatchModel } from '../preview-3d/models/catches.js';
import { Reflection } from './reflection.js';
// One presentation of the live Adventure. The 2.5D and 3D views share the
// engine, combat clock, pointer surface, interface, save and network session.
import { TILE } from '../config.js';
import { mobileBattleDpr } from '../render/mobileBattle.js';
import { inConversation, worldSpeaker } from '../render/worldlabels.js';
import { motionOK } from '../render/juice.js';
import { Mesh } from '../preview-3d/mesh.js';
import { Painter, bindMesh } from '../preview-3d/paint.js';
import { Horizon, skyPaint } from './horizon.js';
import { daylight } from './daylight.js';
import { Sun } from './sun.js';
import { IslandView } from './view.js';
import { Instances, Shadows } from './instances.js';
import { Surfaces } from './surface.js';
import { groundCover } from './groundCover.js';
import { Ground } from './ground.js';
import { Illustrations } from './illustrations.js';
import { neighbours, stallCats } from './neighbours.js';
import { footsteps } from './footsteps.js';
import { seasonalDecor } from './city/festive.js';
import { activities } from './activities.js';
import { Marks } from './marks.js';
import { scenery } from './scenery.js';
import { characters, drawHero, prepareHero } from './characters.js';
import { companions } from './companions.js';
import { impacts } from './impact.js';
import { effectLayer } from './effects.js';
import { arenaLayer } from './arena.js';
import { Portrait, stage } from './portrait.js';
import { Overlay } from './overlay.js';
import { CompactPainter, LITE_PIXELS } from './compact.js';
import { BattleQuality } from './battleQuality.js';
import { graphicsError, worldContext } from './startup.js';

const unlit={begin(){},add(){},ambient:0};

export class WorldScene {
  constructor(renderer,changed,compact=false) {
    this.game=renderer.game;
    this.renderer=renderer;
    this.view=new IslandView(renderer.game,changed);
    this.view.face=()=>this.heroPos?.yaw||0;
    this.view.arena=frame=>this.drawArena(frame);
    const canvas=this.canvas=document.createElement('canvas');
    const context=worldContext(canvas,compact,this.game.lowFx);
    const gl=this.gl=context.gl;
    this.compact=context.compact;
    this.onLost=()=>{ if (renderer.three===this) renderer.leave3D(graphicsError('lost','Lost the 3D graphics context')); };
    canvas.addEventListener('webglcontextlost',this.onLost);
    let stage='lighting';
    try {
      this.small=this.game.deviceProfile?.detected==='phone';
      if(this.compact){
        this.lamps=unlit;
        this.painter=new CompactPainter(gl);
        this.horizon=new Horizon(gl,this.painter);
      }else{
        this.sun=new Sun(gl);
        this.lamps=this.sun.lanterns;
        this.horizon=new Horizon(gl);
        this.painter=new Painter(gl,this.sun,!this.game.lowFx&&!this.game.desktopEco);
        this.reflection=new Reflection(gl);
      }
      stage='terrain';
      this.surface=new Surfaces(gl,this.sun,this.reflection);
      // A manual Lite choice or a compatibility fallback never acquires
      // the detailed shaders, and must never be upgraded by frame timing.
      if(!this.compact){
        this.detailed={painter:this.painter,sky:this.horizon.painter,surface:this.surface};
        this.quality=new BattleQuality();
        this.autoLite=true;
        this.view.raidFrame=(gap,work)=>this.battleFrame('raid',gap,work,30,true);
      }
      this.ground=new Ground(renderer,this.surface);
      stage='models';
      this.art=new Illustrations(this.surface,this.compact||this.small||this.game.lowFx||this.game.desktopEco);
      this.instances=new Instances(this.painter);
      this.shadows=new Shadows(gl);
      this.marks=new Marks(gl);
      this.overlay=new Overlay();
      this.mesh=new Mesh();
      this.figures=new Mesh();
      this.foreground=[];
      this.stream=gl.createBuffer();
      this.limit=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
      if(!this.limit||!this.stream||gl.isContextLost())throw graphicsError('lost','World buffer unavailable');
      stage='setup';
      this.connect();
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      gl.clearColor(0,0,0,0);
    } catch (error) {
      this.dispose();
      throw error?.stage ? error : graphicsError(stage,'Could not prepare 3D '+stage,error);
    }
  }
  prepareLite() {
    if(this.lite||this.disposed||!this.quality)return;
    try {
      const painter=new CompactPainter(this.gl);
      this.lite={painter,sky:painter,surface:new Surfaces(this.gl,null,null)};
    } catch(error) {
      // If this driver rejects an optional shader, keep the working view.
      this.quality=null;
      this.autoLite=false;
      this.view.raidFrame=null;
      this.onQualityChange?.();
      console.warn('Automatic 3D Lite unavailable',error);
    }
  }
  switchQuality(lite) {
    if(lite===this.compact||!this.detailed)return;
    if(lite)this.prepareLite();
    const pipeline=lite?this.lite:this.detailed;
    if(!pipeline)return;
    // Swap only between frames. Reuse the context, terrain pages, model
    // buffers, camera and hit testing, including the shared raid viewport.
    const {surface,painter,sky}=pipeline;
    this.surface=this.ground.surface=this.art.surface=surface;
    this.ground.liteUntil=lite&&this.autoLite?performance.now()+10000:0;
    this.sun=surface.sun;
    this.reflection=surface.reflection;
    this.lamps=this.sun?.lanterns||unlit;
    this.painter=this.instances.painter=painter;
    this.horizon.painter=sky;
    if(this.portrait)this.portrait.painter=sky;
    this.compact=lite;
    this.onQualityChange?.();
  }
  resetQuality() {
    if(!this.quality)return;
    this.quality=new BattleQuality();
    this.switchQuality(false);
  }
  keepLite() {
    if(!this.compact)return;
    this.autoLite=false;
    this.ground.liteUntil=0;
    this.quality=this.view.raidFrame=null;
  }
  battleFrame(source,gap,work,hz,fighting) {
    if(!this.quality||!this.autoLite||this.disposed)return;
    if(this.game.photoMode||globalThis.document?.hidden)return this.quality.interrupt();
    const change=this.quality.sample(source,gap,work,hz,fighting);
    if(change!==undefined)this.switchQuality(change);
  }
  drawArena(frame) {
    if(!this.quality||!this.autoLite)return arenaLayer(this,frame);
    const start=performance.now();
    const image=arenaLayer(this,frame);
    const gap=start-this.lastArena;
    this.lastArena=start;
    const hz=this.game.worldFrameTarget;
    if(image)this.battleFrame('arena',gap,performance.now()-start,hz>30?hz:60,frame.fighters.length>=4);
    return image;
  }
  connect() {
    this.offGathered=this.game.bus?.on('skill-yield',row=>noteGathering(this,row));
    this.offConsumed=this.game.bus?.on('consumed',id=>{
      const game=this.game;
      if(game.skipPresentation||game.backgroundProgress||!this.now)return;
      this.served={id,at:this.now};
    });
    this.offCasket=this.game.bus?.on('casketOpened',event=>{
      const game=this.game;
      if(game.skipPresentation||game.backgroundProgress||!this.now)return;
      this.treasure={...event,world:game.world,at:this.now};
    });
    this.view.itemSeries=itemSeries;
    this.view.fitting=(id,slot)=>fitting(this.game,id,slot);
    this.view.itemType=id=>hasCatchModel(id)&&(id==='koi'||id.startsWith('raw_'))?'catch':hasRelative(id)?'bycatch':canDisplayItem(id)?'gear':null;
    this.view.portrait=(ctx,pose)=>{
      try {
        this.portrait??=new Portrait(this);
        this.portraitIdleMs=0;
        return this.portrait.draw(ctx,pose);
      } catch(error) {
        // A lost menu surface must not strand the player on a modal.
        console.warn('Using illustrated portraits',error);
        if(!pose?.subject)this.view.portrait=this.view.stage=null;
        return false;
      }
    };
    this.view.stage=(...args)=>stage(this.view,...args);
    this.facing=new WeakMap(); this.flights=new WeakMap();
    this.objects=[]; this.decor=[];
    this.locations=new Map();
  }
  ring(x,z,r,col,width=.05) { this.marks.ring(x,z,r,col,width); }
  resize() {
    const {gl,view,game,canvas}=this;
    const w=view.width,h=view.height;
    const compact=this.compact||game.lowFx||game.desktopEco;
    const phone=game.deviceProfile?.detected==='phone';
    // Give fine edges (plumes, fingers and the grips on weapons) a few
    // more samples on high-density desktops with headroom. Keep the
    // existing mobile, power-saving and adaptive performance budgets.
    const desktop=game.autoRenderStep>=1||game.deviceProfile?.detected==='tablet'?2310000:3080000;
    const budget=game.photoMode?(compact?1360000:phone?2340000:4800000):this.compact?LITE_PIXELS:compact?763000:phone?1240000:desktop;
    const base=Math.min(this.limit/Math.max(w,h),Math.sqrt(budget/(w*h)),game.camera.dpr||1);
    // Only the world buffer changes. Projection, HUD, targeting, and the
    // positions of labels and hit rings all remain in the same CSS pixels.
    const res=mobileBattleDpr(base,w,h,this.renderer.mobileLevel);
    const width=Math.max(1,Math.round(w*res)),height=Math.max(1,Math.round(h*res));
    if (canvas.width!==width||canvas.height!==height) {
      if (canvas.width!==width) canvas.width=width;
      if (canvas.height!==height) canvas.height=height;
      gl.viewport(0,0,width,height);
    }
  }
  covering(mask,normal) {
    if(!mask)return normal;
    const m=this.foreground[mask]??=new Mesh();
    m.coarse=normal.coarse;
    return m;
  }
  batch(mesh,border,tint,cut=0) {
    if (!mesh.count) return;
    const {gl,painter,stream,view}=this;
    bindMesh(gl,stream);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.finishBuffer(),gl.STREAM_DRAW);
    painter.begin(view,tint);
    painter.instance(view,0,mesh.count,border,0,0,0,0,1,cut);
  }
  // Read on demand by the performance overlays, never in the draw loop.
  performanceView() {
    const {ground,instances,visibleActors,canvas}=this;
    return {
      actors:visibleActors?.length||0,
      pages:ground.active.length,
      cached:ground.pages.size,
      instances:instances.qty,
      models:instances.list.length,
      cachedModels:instances.items.size,
      modelBytes:instances.bytes,
      crowd:['Normal','Busy','Heavy'][this.crowd||0],
      quality:this.compact?(this.quality?.lite?'3D Lite (automatic)':'3D Lite'):'Detailed 3D',
      width:canvas.width,height:canvas.height,
    };
  }
  draw(ctx,now,dt,frame) {
    if(this.compact&&this.game.photoMode)this.resetQuality();
    const {gl,view,renderer:r,game,art,overlay,surface,mesh,figures,marks,shadows}=this;
    if (gl.isContextLost()) throw graphicsError('lost','Lost the 3D graphics context');
    this.phase='camera';
    this.now=r._now=now;
    this.dt=dt;
    this.calm=!motionOK(game);
    this.clock=now/1000;
    // The 2D renderer also records hand tips at release. A 3D shot samples
    // its muzzle directly from the rig and never consumes that frame queue.
    if (r._shotHands) r._shotHands.shots.length=0;
    r.weather.update(game,dt);
    this.light=daylight(game.dayPhase(),game.daylightFactor(),this.calm?0:this.clock,r.weather.state.wet);
    view.update(dt);
    this.resize();
    const {radius,x,z}=view;
    this.bounds=[Math.floor(x-radius),Math.floor(z-radius),Math.ceil(x+radius),Math.ceil(z+radius)];
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    view.mist=this.light.mist;
    this.instances.begin(this);
    this.lamps.begin(this);
    mesh.reset(dt); figures.reset(dt); this.locations.clear();
    // Party raids borrow a much larger portrait mesh than a menu card.
    // Let go of it once the player has been back in the world for a while.
    if(this.portrait&&(this.portraitIdleMs+=dt)>=30000)this.portrait=null;
    art.begin(view,now); shadows.begin(game.world); overlay.begin(this); marks.begin(this);
    this.conversation=inConversation(game);
    this.speaker=worldSpeaker(game);
    this.phase='player';
    prepareHero(this,frame,dt);
    this.phase='actors';
    characters(this);
    neighbours(this);
    footsteps(this);
    seasonalDecor(this);
    activities(this);
    marks.prepare();
    companions(this);
    figures.coarse=game.lowFx||game.fxTrim||this.small?1:0;
    view.sight.frame(this);
    this.foreground.forEach(m=>m.reset(dt));
    this.phase='scenery';
    scenery(this);
    stallCats(this);
    figures.coarse=0;
    this.phase='hero';
    drawHero(this);
    collected(this);
    this.phase='effects';
    game.cfx.update(game.hitStop>0?dt*.12:dt);
    impacts(this);
    effectLayer(this);
    if(figures.count){
      gl.bindBuffer(gl.ARRAY_BUFFER,this.stream);
      gl.bufferData(gl.ARRAY_BUFFER,figures.finishBuffer(),gl.STREAM_DRAW);
    }
    // Leave the first usable surface and all combat geometry in the frame.
    // Far texture upgrades, fine grass and walk-cycle bakes can wait.
    const late=this.detailDeadline>0&&performance.now()>=this.detailDeadline;
    this.phase='ground';
    this.ground.prepare(view,this.light.wet,this.crowd,late);
    groundCover(this);
    this.phase='geometry';
    this.instances.prepare();
    if(this.sun)this.sun.cast(this);
    else this.painter.light=this.light;
    this.horizon.draw(this);
    this.reflection?.draw(this);
    this.phase='paint';
    surface.start(view,this.light);
    this.ground.draw();
    shadows.draw(view);
    marks.draw(view);
    this.instances.draw(view,this.light.tint);
    surface.start(view,this.light,true);
    art.draw();
    if(figures.count){
      bindMesh(gl,this.stream);
      this.painter.draw(view,0,figures.count,game.lowFx?0:Math.min(2.15,1.19+5.1/view.distance),this.light.actor);
    }
    if(!this.compact)contactLight(gl,view,this.stream,figures.count,this);
    this.foreground.forEach((m,cut)=>this.batch(m,0,this.light.actor,cut));
    this.batch(mesh,0,[1,1,1]);
    marks.draw(view,marks.glass);
    if(!this.presented && (!gl.drawingBufferWidth||!gl.drawingBufferHeight||gl.isContextLost()))
      throw graphicsError('lost','The first frame lost its graphics buffer');
    this.phase='display';
    this.present(ctx);
    // Warm the two small programs once if the browser offers spare time.
    // Never hold up the first picture or allocate a second WebGL context.
    if(!this.presented&&this.autoLite&&globalThis.requestIdleCallback){
      this.warmLite=requestIdleCallback(deadline=>{
        if(this.autoLite&&deadline.timeRemaining()>8)this.prepareLite();
      });
    }
    this.presented=true;
    this.phase=null;
  }
  present(g) {
    const {game,view,renderer:r}=this;
    const {width:w,height:h}=view;
    const dpr=game.camera.dpr||1;
    g.save();
    try {
      g.setTransform(dpr,0,0,dpr,0,0);
      g.globalAlpha=1;
      g.globalCompositeOperation='source-over';
      skyPaint(g,this);
      g.drawImage(this.canvas,0,0,w,h);
      r.weather.drawAir(g,view.x*TILE,view.z*TILE,w,h,this.now,this.dt,game.lowFx||game.fxTrim);
      r.fest.drawSky(g,game,w,h,this.dt,game.lowFx||game.fxTrim||this.calm);
      this.overlay.draw(g);
      if (!game.photoMode) {
        r._drawHurtFlash(w,h,this.now);
        if (!this.calm) game.cfx.drawPulse(g,w,h);
        r._drawCinematics(w,h);
      }
    } finally { g.restore(); }
  }
  dispose() {
    if(this.disposed)return;
    this.disposed=true;
    if(this.warmLite!=null)globalThis.cancelIdleCallback?.(this.warmLite);
    this.onQualityChange=this.view.raidFrame=null;
    this.offGathered?.();
    this.offConsumed?.();this.offCasket?.();
    this.view.fitting=this.view.itemSeries=this.view.itemType=this.view.arena=this.view.portrait=this.view.stage=null;
    this.canvas.removeEventListener('webglcontextlost',this.onLost);
    this.ground?.dispose();
    if(this.art?.g)this.art.g.canvas.width=this.art.g.canvas.height=0;
    if(!this.gl.isContextLost())this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.canvas.width=this.canvas.height=0;
  }
}
