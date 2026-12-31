import { contactLight } from '../preview-3d/contactLight.js';
// Borrow a small viewport of the world canvas after it has been composited.
// Each consumer keeps a 2D copy, so opening a roster of 57 cards never
// creates 57 WebGL contexts or 57 additional animation loops.
import { stageHero } from './moveStage.js';
import { displayModel } from './display.js';
import { dummy } from '../preview-3d/dummy.js';
import { arenaVolley } from '../render/skills/arenaFx.js';
import { bindMesh } from '../preview-3d/paint.js';
import { hero } from '../preview-3d/actors.js';
import { Mesh } from '../preview-3d/mesh.js';
import { effects } from '../preview-3d/awakening/studio.js';
import { wardrobes } from '../preview-3d/models/wardrobe.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { contactPose } from './beats.js';
import { LITE_PIXELS } from './compact.js';
import { gearFor, materialKit } from './kit.js';

function base(m,cls,cab) {
  const [dark,cloth,edge]=wardrobes[cls]||wardrobes.novice;
  const r=cab?1.34:.938;
  m.lathe([[-.184,.73*r,.73*r,dark],[-.142,.893*r,.893*r,edge],
    [-.105,.92*r,.92*r,cloth],[-.082,.91*r,.91*r,dark],[-.041,.977*r,.977*r,edge],
    [-.023,.977*r,.977*r,cloth],[-.009,.865*r,.865*r,0xffefc1],[-.009,0,0]],42,true);
  m.ellipsoid(0,-.009,0,r*.532,.01,r*(cab?.822:.345),0xb4a891,24,4);
}

export class Portrait {
  constructor(scene) {
    this.scene=scene;
    this.painter=scene.horizon.painter;
    this.mesh=new Mesh();
  }
  draw(ctx,{subject=null,classId,frame=null,skillId=null,shot=null,gear=null,worn=false,yaw=-.364,walk=0,time=0,
    x=.5,y=.829,zoom=.40,tilt=.206,range=0,podium=true,lane=null}) {
    const {gl,canvas,game}=this.scene;
    if(!ctx||gl.isContextLost()||!canvas.width||!canvas.height)return false;
    classId=CLASS_BY_ID[classId]?classId:'novice';
    const cab=classId==='bus_captain'||classId==='grab_driver',ride=cab||classId==='delivery_rider';
    const kit=subject?.kit||(worn?gearFor(game,classId):gear?materialKit(gear,classId):null);
    const {width:w,height:h}=ctx.canvas;
    if(!(w&&h))return false;
    // The overworld is asleep during a party raid. Let the borrowed surface
    // follow a phone rotation instead of squeezing a wide battle into the
    // previous portrait buffer (or vice versa). Ordinary menu cards share it.
    if(subject?.raidLayer&&game.pvpScene?.format==='island-raid'){
      // Keep aim, health bars and warnings at the board's full resolution.
      // Only the borrowed 3D layer needs the Lite pixel budget.
      if(this.scene.compact&&!subject.mobileLevel)subject.mobileLevel=1;
      const scale=Math.min(1,this.scene.limit/Math.max(w,h),
        this.scene.compact?Math.sqrt(LITE_PIXELS/(w*h)):Infinity);
      const rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
      if(canvas.width!==rw)canvas.width=rw;
      if(canvas.height!==rh)canvas.height=rh;
    }
    const fit=Math.min(1,canvas.width/w,canvas.height/h);
    const width=Math.max(1,Math.round(w*fit)),height=Math.max(1,Math.round(h*fit));
    if(subject?.type==='lesson'){
      // Freeze equipment at the opening of a replay, even if auto combat
      // swaps the weapon or changes ammunition while the player scrubs.
      subject.kit??=kit;
      const cam=stageHero(subject,this.mesh,time,yaw,tilt,width,height);
      return this.copy(ctx,cam,subject.floor,subject.actorsEnd);
    }
    if(subject){
      const cam=displayModel(game,this.mesh,subject,time,yaw,tilt,width,height);
      return !!cam&&this.copy(ctx,cam,subject.floor||0,subject.actorsEnd??this.mesh.count,subject.edge,
        subject.type==='squad'&&subject.raidLayer);
    }
    const focal=height*zoom;
    const c=Math.cos(tilt),s=Math.sin(tilt);
    // In parallel projection the mark under the boots stays fixed while turning.
    const cam={width,height,parallelView:true,focal,
      eye:[(.5-x)*width/focal,(y-.5)*height/focal/c+6*s,6*c],
      right:[1,0,0],up:[0,c,-s],forward:[0,-s,-c]};
    const m=this.mesh;
    const p={x:0,z:0,classId,kit,time,walk,skillId,yaw,strike:frame?frame.kind==='combat':undefined,tool:CLASS_BY_ID[classId]?.weapon,
      ...contactPose(frame?.u||0,frame?.hits,skillId)};
    m.reset();
    if(podium)base(m,classId,cab);
    else m.ellipsoid(0,-.017,0,ride?.727:.451,.027,.343,0x89a489,20,4);
    if(lane){
      const drawTarget=(offset,hurt,small,marked)=>{
        m.group(offset,0,small?-.2:0,offset>0?-.37:.37,()=>{
          dummy(m,{hurt});
          if(marked)for(let i=0;i<8;i++)m.ellipsoid(Math.sin(i*.785)*.635,.902+Math.cos(i*.785)*.637,.195,
            .071,.071,.071,0xbd64f7,6,4);
        },small?.633:.896);
      };
      for(const t of lane.neighbours)drawTarget(t,lane.mark==='spread'?lane.hurt:0,true,lane.mark==='spread');
      drawTarget(lane.offset,lane.hurt,false,lane.mark==='hex');
    }
    const pre=m.count;
    m.group(0,0,0,yaw,()=>hero(m,p));
    const body=m.count;
    if(frame&&range)effects(m,p,frame,range,shot);
    return this.copy(ctx,cam,pre,body);
  }
  copy(ctx,cam,pre,body,edge,raidLayer=false) {
    const {width,height}=cam;
    const {width:w,height:h}=ctx.canvas;
    const {gl,canvas,stream}=this.scene;
    const m=this.mesh;
    gl.enable(gl.SCISSOR_TEST);
    try {
      gl.scissor(0,0,width,height);
      gl.viewport(0,0,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
      bindMesh(gl,stream);
      gl.bufferData(gl.ARRAY_BUFFER,raidLayer?m.finishBuffer():m.litBuffer,gl.STREAM_DRAW);
      this.painter.draw(cam,0,pre,0);
      this.painter.draw(cam,pre,body-pre,edge??Math.min(2.4,Math.max(1,height*.0065)));
      if(!this.scene.compact&&!raidLayer&&!this.scene.game.lowFx&&!this.scene.game.desktopEco&&!this.scene.game.fxTrim)contactLight(gl,cam,stream,body);
      this.painter.draw(cam,body,m.count-body,0);
      ctx.save();
      try {
        ctx.setTransform(1,0,0,1,0,0);
        if(!raidLayer)ctx.clearRect(0,0,w,h);
        ctx.drawImage(canvas,0,canvas.height-height,width,height,0,0,w,h);
      } finally {ctx.restore();}
    } finally {
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    return true;
  }
}

// Class cards hold a single still. Only the spotlight and the practice lane
// advance clip time. Keep the existing lane's ground coordinates and drill.
export function stage(view,ctx,mode,a,frame,now,w,h) {
  const {actor}=a,classId=actor.classId;
  const cls=CLASS_BY_ID[classId];
  const ride=['grab_driver','bus_captain','delivery_rider'].includes(classId);
  const trial=mode==='trial',card=mode==='card';
  const active=frame.kind==='combat'||frame.supportId;
  const time=actor.calm||card?0:now/1000;
  const pose={classId,time,frame:active?frame:null,skillId:frame.ability||frame.supportId,
    walk:actor.calm?0:actor.gait?.move||0};
  if(trial) {
    const zoom=Math.min(.388,w/h*.143)*(ride?.79:1);
    const unit=zoom*h,offset=(a.targetX-a.x)/unit;
    const lane={offset,hurt:a.hurt,mark:a.mark,neighbours:a.targets.map(t=>(t-a.x)/unit)};
    const {kind,magic}=frame.kind==='combat'&&a.inReach&&!actor.calm?arenaVolley(classId,cls.weapon,pose.skillId):{};
    return view.portrait(ctx,{...pose,x:a.x/w,y:a.y/h,yaw:1.326*(actor.fx||1),zoom,podium:false,
      tilt:.134,range:a.inReach?Math.abs(offset)/Math.sin(1.326):0,lane,
      shot:kind?{kind,color:magic?.color,form:magic?.form,element:magic?.el}:null});
  }
  // The phone spotlight is square and has room for a closer portrait.
  // Keep more space around a vehicle or a long weapon on the wider stage.
  const spot=mode==='spot' && w<116 && h>=w*.95;
  const zoom=Math.min(1,w/h)*(ride?.3:card?.426:spot?.404:.376);
  return view.portrait(ctx,{...pose,yaw:card?-.297:.403+.094*Math.sin(time*1.72),zoom,
    y:ride?.765:.816,x:card?.5:.466});
}
