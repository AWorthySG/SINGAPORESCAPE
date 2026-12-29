import { contactLight } from './contactLight.js';
import { Software } from '../gallery-3d/software.js';
import { harbourBehind } from '../gallery-3d/backdrop.js';
import { Perspective } from './perspective.js';
import { replay } from './awakening/studio.js';
import { duration, beats, sequenceSkills, sequenceStep } from './awakening/timeline.js';
import { gameNow } from '../core/loop-controller.js';
import { Mesh } from './mesh.js';
import { hero } from './actors.js';
import { projectile, skillEffect } from './combat-effects.js';
import { Painter, bindMesh } from './paint.js';

// A single surface is reused by every class page. It shares the scene's
// clock and pose code, but cannot mutate combat, cooldowns or the real hero.
export function showcase() {
  const node=document.createElement('div'), canvas=document.createElement('canvas');
  const reset=document.createElement('button'), info=document.createElement('span');
  info.className='pathBeat'; info.hidden=true;
  node.className='editPose';
  reset.type='button'; reset.textContent='Turn around';
  canvas.setAttribute('role','img');
  node.append(canvas,info,reset);
  const gpu=document.createElement('canvas');
  const screen=canvas.getContext('2d');
  if(!screen)return null;
  let gl=new URLSearchParams(location.search).get('graphics')==='software'?null:
    gpu.getContext('webgl',{antialias:true,alpha:true,stencil:true});
  let parallel,lens;
  const m=new Mesh();
  let trial, painter, stream, last=0, rotation=-.16, job, skill, start, dragging, opposite=false;
  function setup() {
    if(!gl)return;
    try {
      painter=new Painter(gl);
      stream=gl.createBuffer();
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      gl.viewport(0,0,canvas.width,canvas.height);
    } catch { gl=null; }
  }
  setup();
  gpu.addEventListener('webglcontextlost',e=>e.preventDefault());
  gpu.addEventListener('webglcontextrestored',setup);
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    dragging={x:e.clientX,angle:rotation};
  };
  canvas.onpointermove=e=>{ if (dragging) rotation=dragging.angle+(e.clientX-dragging.x)*.024; };
  canvas.onpointerup=canvas.onlostpointercapture=()=>{ dragging=null; };
  reset.onclick=()=>{
    opposite=!opposite;
    rotation=opposite?Math.PI-.31:-.16;
    reset.textContent=opposite?'Face front':'Turn around';
  };
  function select(next,move=null,path=null) {
    trial=path?{path}:null;
    node.classList.toggle('pathPreview',!!trial);
    info.hidden=!trial;
    if (job!==next) { rotation=-.16; opposite=false; reset.textContent='Turn around'; }
    job=next; skill=move; start=gameNow(); last=0;
    canvas.setAttribute('aria-label',job.name+' · '+(path?.finisher||skill?.name||'Ready pose')+'. Drag to rotate.');
  }
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  function frame(now) {
    if (!job || !node.isConnected || now-last<1000/(gl?30:20)) return;
    last=now;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if (!width || !height) return;
    if (canvas.width!==width*2 || canvas.height!==height*2 || canvas.width!==gpu.width) {
      gpu.width=canvas.width=width*2; gpu.height=canvas.height=height*2;
      gl?.viewport(0,0,canvas.width,canvas.height);
    }
    const time=(now-start)/1000;
    if(trial) {
      m.reset();
      const at=calm.matches?beats[1]+1.043:time%(duration+.421);
      const step=sequenceStep(at),ab=sequenceSkills(trial.path)[step];
      const label=['Open','Finish','Amplify'][step]+' · '+ab.name;
      if(info.textContent!==label)info.textContent=label;
      const cam=replay(m,trial,at,rotation,.336,width,height);
      paint(cam,trial.floor,trial.actorsEnd);
      return;
    }
    const ride=skill?.kind==='passive';
    const hits=skill?.id==='quickdraw'?3:skill?.attack?.hits||1, length=hits>1?.44:.91;
    const progress=time%(length*hits+.96)/length;
    const playing=skill && !ride && progress<hits;
    const t=calm.matches?.53:progress%1;
    const swing=playing?t:0;
    const phase=playing?Math.floor(progress):0;
    const yaw=rotation+(calm.matches?0:.115*Math.sin(time*1.35));
    const id=job.id;
    const p={x:0,z:0,classId:id,skillId:playing?skill.id:null,hitIndex:phase,hitCount:hits,
      swing,time:calm.matches?0:time,walk:ride && !calm.matches?1:0,tool:job.weapon};
    m.reset();
    m.frustum(0,-.021,0,.61,.61,.036,0x739a88,32);
    m.frustum(0,-.04,0,.86,.86,.038,0xa7cabb,32);
    const pre=m.count;
    m.group(0,0,0,yaw,()=>hero(m,p));
    const body=m.count;
    if (playing) {
      const e={x:0,z:0,yaw,skillId:skill.id,classId:id,phase:'cast',t:swing};
      skillEffect(m,e,p);
      if (skill.attack && (job.style==='magic'||job.style==='ranged') && swing>=.53) {
        projectile(m,{...e,t:(swing-.53)*2,from:e,to:{x:Math.sin(yaw)*3,z:Math.cos(yaw)*3},hitIndex:phase},p);
      }
    }
    const tilt=.215, c=Math.cos(tilt), s=Math.sin(tilt);
    const cam={width,height,eye:[0,.86+6*s,6*c],right:[1,0,0],up:[0,c,-s],forward:[0,-s,-c],
      focal:Math.min(width,height)*(job.ride?.ram?1.94:skill?2.13:2.55)};
    paint(cam,pre,body);
    harbourBehind(screen);
  }
  function paint(cam,pre,body){
    if (!gl || gl.isContextLost()){
      const {width,height}=canvas;
      const scaled={...cam,width,height,focal:cam.focal*2};
      if(cam.parallelView){
        parallel??=new Software();
        parallel.draw(m,scaled,{floor:pre,actorsEnd:body,edge:1.6});
        screen.clearRect(0,0,width,height);
        screen.drawImage(parallel.canvas,0,0);
      }else{
        lens??=new Perspective(canvas);
        lens.begin(cam,width,height);
        lens.draw(m,pre,body);
        lens.end(1.6);
      }
      return;
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    bindMesh(gl,stream);
    gl.bufferData(gl.ARRAY_BUFFER,m.litBuffer,gl.STREAM_DRAW);
    painter.draw(cam,0,pre,0);
    painter.draw(cam,pre,body-pre,1.2);
    contactLight(gl,cam,stream,body,null,gpu);
    painter.draw(cam,body,m.count-body,0);
    screen.clearRect(0,0,canvas.width,canvas.height);
    screen.drawImage(gpu,0,0);
  }
  return {node,frame,select};
}
