import { boardPick,paintBoard } from '../ui/raidBoard.js';
import { Mesh } from '../preview-3d/mesh.js';
import { clamp } from '../preview-3d/camera.js';
import { sequenceSkills, sequenceStep } from '../preview-3d/awakening/timeline.js';
import { makePainter } from './painter.js';
import { paintBack,shade } from './backdrop.js';
import { stage } from './stage.js';

export function viewer(notify,selectSite) {
  const $=id=>document.getElementById(id);
  const canvas=$('stage'),ctx=canvas.getContext('2d'),frame=$('frame'),track=$('progress'),play=$('play');
  const m=new Mesh(),wall=document.createElement('canvas'),background=wall.getContext('2d');
  const label=$('spin-hint');
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  let tilt=.22,yaw=-.384,zoom=1,spin=false,running=!calm.matches,last=0,scheduled=0,backKey='',dirty=false;
  let row,s,elapsed=0,ready=false,failed=false;
  const painterFallback=next=>{painter=next;notify('Switched to the software viewer');request();};
  let painter=makePainter(painterFallback);
  const pointers=new Map();
  const started=()=>{
    play.textContent=running?'Pause':'Play';
    play.setAttribute('aria-label',running?'Pause animation':'Play animation');
    $('turn').setAttribute('aria-pressed',String(spin));
    $('hint').textContent='Drag to turn or tilt · Pinch or scroll to zoom'+(painter.software?' · Software view':'');
    request();
  };
  function reset(){
    yaw=row.job?(s.path?-.093:s.action==='idle'?-.384:s.action==='walk'?-.633:s.action==='ride'?-.739:-.139):
      s.fit?s.fit.angle:row.kind==='catch'?1.162:row.section==='rail'?-.329:-.417;
    tilt=row.job?s.path?.287:.222:['trail','rail','work'].includes(row.section)?.36:s.fit?.167:.228;
    if(row.section==='port'&&!s.face){yaw=0;tilt=.969;}
    zoom=1;
  }
  function display(newRow,subject,keepView=false) {
    row=newRow;s=subject;
    if(!keepView)reset();
    elapsed=calm.matches&&!running?s.path?3.889:s.move?.kind==='passive'?0:s.period*.373:0;
    canvas.setAttribute('aria-label',row.name+' · Drag or use arrow keys to rotate');
    label.hidden=true;
    backKey='';last=0;failed=false;
    started();
  }
  function backgroundFor(w,h,key){
    const stamp=[key,w,h,row.accent].join('/');
    if(stamp===backKey)return;
    backKey=stamp;wall.width=w;wall.height=h;
    paintBack(background,w,h,key,row.accent);
    frame.classList.toggle('transparent',key==='none');
  }
  function failure(error) {
    console.warn('Unable to display this model',row.key,error);
    failed=true;
    $('loading').hidden=false;
    $('loading').textContent='This view is unavailable. Choose another entry or pose.';
    canvas.hidden=true;
    $('poster').hidden=ready||row.id!=='pistoler';
    label.hidden=true;
  }
  function compose(target,w,h,capture=false) {
    const key=$('light').value;
    const cam=stage(m,row,s,elapsed,yaw,tilt,w,h);
    if(!cam||!m.count)throw Error('Empty subject');
    cam.focal*=zoom;
    const model=painter.draw(m,cam,s);
    target.clearRect(0,0,w,h);
    if(capture){
      paintBack(target,w,h,key,row.accent);
    }else{
      backgroundFor(w,h,key);
      target.drawImage(wall,0,0);
    }
    shade(target,w,h,key,zoom);
    target.drawImage(model,0,0);
    if(s.type==='stronghold')paintBoard(s,target,w,h,zoom);
    if(s.point&&s.part>=0){
      const x=.5*w+(s.point.x-.5)*w*zoom,y=.5*h+(s.point.y-.5)*h*zoom;
      const r=s.point.radius*h*zoom;
      target.beginPath();target.arc(x,y,r,0,Math.PI*2);
      target.strokeStyle='#10324b';target.lineWidth=h*.009;target.stroke();
      target.strokeStyle=s.break?'#ffb28c':'#ffe967';target.lineWidth=h*.005;target.stroke();
    }
  }
  function present() {
    if(!row)return;
    const view=frame.getBoundingClientRect();
    if(view.width<1||view.height<1)return;
    const pixels=painter.software?(running||spin||pointers.size?189000:670000):2270000;
    const scale=Math.min(Math.max(1,window.devicePixelRatio||1),Math.sqrt(pixels/(view.width*view.height)),3712/Math.max(view.width,view.height));
    const width=Math.max(1,Math.round(view.width*scale)),height=Math.max(1,Math.round(view.height*scale));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    try{
      compose(ctx,width,height);
    }catch(error){failure(error);return;}
    if(canvas.hidden||!ready){
      canvas.hidden=false;$('poster').hidden=true;$('loading').hidden=true;ready=true;
    }
    track.value=Math.round((elapsed%s.period)*1000/s.period);
    if(s.path) {
      const index=sequenceStep(elapsed%s.period),move=sequenceSkills(s.path)[index];
      const text=(index+1)+' / 3  ·  '+move.name;
      if(label.textContent!==text)label.textContent=text;
      label.hidden=false;
    } else label.hidden=true;
  }
  function animate(now){
    scheduled=0;
    if(document.hidden||failed||!row)return;
    const ms=last?Math.max(0,now-last):0;
    if(dirty||!last||ms>=(painter.software?79:31)){
      const step=Math.min(.116,ms/1000);
      last=now;
      if(running)elapsed+=step*Number($('speed').value);
      if(spin)yaw=(yaw+step*.546)%(2*Math.PI);
      dirty=false;present();
    }
    if((running||spin)&&!failed)next();
  }
  function next(){
    if(!scheduled&&!document.hidden)scheduled=requestAnimationFrame(animate);
  }
  function request(){
    dirty=true;failed=false;next();
  }
  function zoomBy(factor){zoom=clamp(zoom*factor,.421,3.67);request();}
  function rotate(x,y,factor=1){
    spin=false;
    yaw=(yaw+x)%(Math.PI*2);
    tilt=clamp(tilt+y,row.job?-.176:-.51,1.294);
    zoomBy(factor);started();
  }
  function pinch(){
    const [a,b]=pointers.values();
    return !b?a:{x:(a.x+b.x)/2,y:(a.y+b.y)/2,length:Math.max(15,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  let tap;
  canvas.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return;
    tap=pointers.size?null:{id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const a=pinch();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const b=pinch();
    rotate((b.x-a.x)*.013,(b.y-a.y)*.008,b.length?b.length/a.length:1);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{pointers.delete(e.pointerId);request();};
  canvas.addEventListener('pointerup',e=>{
    if(s.type!=='stronghold'||!tap||tap.id!==e.pointerId||Math.hypot(tap.x-e.clientX,tap.y-e.clientY)>5)return;
    const b=canvas.getBoundingClientRect();
    const site=boardPick(s,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,b.width,b.height,zoom);
    if(site)selectSite(site);
  });
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();zoomBy(Math.exp(clamp(-e.deltaY*(e.deltaMode?.046:.00141),-.24,.24)));
  },{passive:false});
  canvas.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const arrows={ArrowUp:[0,.099],ArrowDown:[0,-.099],ArrowLeft:[-.176,0],ArrowRight:[.176,0]};
    if(arrows[e.key])rotate(...arrows[e.key]);
    else if(e.key==='+'||e.key==='=')zoomBy(1.15);
    else if(e.key==='-')zoomBy(1/1.15);
    else if(e.key==='Home')$('reset').click();
    else if(e.key===' ')play.click();
    else return;
    e.preventDefault();
  };
  $('minus').onclick=()=>zoomBy(1/1.2);$('plus').onclick=()=>zoomBy(1.2);
  $('turn').onclick=()=>{spin=!spin;started();};
  $('reset').onclick=()=>{reset();spin=false;started();};
  $('light').onchange=request;
  track.oninput=()=>{running=spin=false;elapsed=Math.min(.99999,Number(track.value)*.001)*s.period;started();};
  play.onclick=()=>{running=!running;if(!running)spin=false;last=0;started();};
  $('print').onclick=()=>{
    if(!row||failed)return;
    const out=document.createElement('canvas');
    const aspect=clamp(canvas.width/canvas.height,.54,2.75);
    out.width=Math.round(2280*Math.min(1,aspect));out.height=Math.round(2280/Math.max(1,aspect));
    try{compose(out.getContext('2d'),out.width,out.height,true);}
    catch(error){notify('Could not save this view');request();return;}
    out.toBlob(blob=>{
      if(!blob){notify('Could not save this view');return;}
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.download='A-Worthy-'+[row.id,s.action||s.mode].filter(Boolean).join('-').replaceAll('/','-')+'.png';
      a.href=url;document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    },'image/png');
    request();
  };
  if(window.ResizeObserver)new ResizeObserver(request).observe(frame);
  window.addEventListener('resize',request);
  document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)request();});
  calm.addEventListener?.('change',()=>{if(calm.matches){running=spin=false;started();}});
  return {display,request,seek:t=>{elapsed=t;last=0;request();},reset:()=>{reset();request();}};
}
