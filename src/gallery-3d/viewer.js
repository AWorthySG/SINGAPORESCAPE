import { portraitPane, strikeLabel } from './bestiary.js';
import { drawTargets, pickPart } from '../ui/bossStudy.js';
import { duoLabel } from '../arena/teamViews.js';
import { boardPick,paintBoard } from '../ui/raidBoard.js';
import { Mesh } from '../preview-3d/mesh.js';
import { clamp } from '../preview-3d/camera.js';
import { sequenceSkills, sequenceStep } from '../preview-3d/awakening/timeline.js';
import { makePainter } from './painter.js';
import { paintBack,shade } from './backdrop.js';
import { stage } from './stage.js';
import { image } from './library.js';

export function viewer(notify,selectSite,selectPart) {
  const $=id=>document.getElementById(id);
  const canvas=$('stage'),ctx=canvas.getContext('2d'),frame=$('frame'),track=$('progress'),play=$('play');
  const m=new Mesh(),wall=document.createElement('canvas'),background=wall.getContext('2d');
  const label=$('spin-hint'),pan=$('pan'),bar=$('playback');
  let offsetX=0,offsetY=0,panning=false;
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  let tilt=.22,yaw=-.384,zoom=1,spin=false,running=!calm.matches,last=0,scheduled=0,backKey='',dirty=false;
  let borrowed=false;
  let row,s,elapsed=0,ready=false,failed=false;
  const painterFallback=next=>{painter=next;notify('Switched to the software viewer');request();};
  let painter=makePainter(painterFallback);
  const pointers=new Map();
  function motion(){
    if(!s)return false;
    const subject=s.type==='stronghold'?s.face:s;
    if(!subject)return false;
    if(subject.type==='address')return !!subject.replay||!subject.models||subject.models.some(model=>model.motion);
    if(subject.type==='source')return subject.animated!==false;
    return subject.type!=='gear'||!!subject.fit;
  }
  const playing=()=>running&&motion();
  function panState(){
    const far=zoom>1.003;
    if(!far)panning=false;
    pan.hidden=!far;
    pan.setAttribute('aria-pressed',String(panning));
    frame.classList.toggle('panning',panning);
    const help=panning?'Drag to reposition · Tap Pan to turn again':
      far?'Drag to turn · Shift-drag or use Pan to reposition':'Drag to turn or tilt · Pinch or scroll to zoom';
    const text=help+(painter.software?' · Software view':'');
    if($('hint').textContent!==text)$('hint').textContent=text;
  }
  const started=()=>{
    play.textContent=running?'Pause':'Play';
    play.setAttribute('aria-label',running?'Pause animation':'Play animation');
    $('turn').setAttribute('aria-pressed',String(spin));
    panState();
    request();
  };
  function reset(){
    yaw=row.job?(s.path?-.093:s.action==='idle'?-.384:s.action==='walk'?-.633:s.action==='ride'?-.739:s.target?.053:-.324):
      s.fit?s.fit.angle:row.kind==='catch'?1.162:row.section==='rail'?-.329:-.417;
    tilt=row.job?s.path?.287:.222:['trail','rail','work'].includes(row.section)?.36:s.fit?.167:.228;
    if(s.mode==='cast'||s.mode==='work'){yaw=-.092;tilt=.249;}
    if(s.type==='textile'){yaw=s.mode==='wear'?-.383:-.207;tilt=.133;}
    if(s.type==='pilot'){yaw=0;tilt=.735;}
    if(s.type==='lineup'){yaw=.036;tilt=.213;}
    if(s.duet){yaw=.065;tilt=.412;}
    if(row.section==='port'&&!s.face){yaw=0;tilt=.969;}
    zoom=1;offsetX=offsetY=0;panning=false;tap=null;
    panState();
  }
  function display(newRow,subject,keepView=false) {
    row=newRow;s=subject;
    if(!keepView)reset();
    if(!keepView)elapsed=calm.matches&&!running?s.path?3.889:s.move?.kind==='passive'?0:s.period*.373:0;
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
    const left=s.compare?portraitPane(target,s,w,h):0;
    if(!capture)s.portraitRatio=left/w;
    target.save();
    try{
      target.translate(left,0);
      drawSubject(target,w-left,h,capture);
    }finally{target.restore();}
  }
  function drawSubject(target,w,h,capture) {
    const key=$('light').value;
    const cam=stage(m,row,s,elapsed,yaw,tilt,w,h);
    if(!cam||!m.count)throw Error('Empty subject');
    cam.focal*=zoom;
    // Normalised offsets also work at the larger PNG export resolution.
    for(let i=0;i<3;i++)cam.eye[i]+=(-offsetX*w*cam.right[i]+offsetY*h*cam.up[i])/cam.focal;
    const model=painter.draw(m,cam,s);
    target.clearRect(0,0,w,h);
    if(capture){
      paintBack(target,w,h,key,row.accent);
    }else{
      backgroundFor(w,h,key);
      target.drawImage(wall,0,0);
    }
    target.save();
    target.translate(w*offsetX,h*(offsetY+.361*(zoom-1)));
    shade(target,w,h,key,zoom);
    target.restore();
    target.drawImage(model,0,0);
    if(s.type==='stronghold'&&!s.face){
      target.save();target.translate(w*offsetX,h*offsetY);
      paintBoard(s,target,w,h,zoom);target.restore();
    }
    if(s.inspect)drawTargets(target,s,w,h,zoom,offsetX,offsetY);
    else if(s.point&&s.part>=0){
      const x=(.5+offsetX)*w+(s.point.x-.5)*w*zoom,y=(.5+offsetY)*h+(s.point.y-.5)*h*zoom;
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
    const pixels=painter.software?(playing()||spin||pointers.size?189000:670000):2270000;
    const scale=Math.min(Math.max(1,window.devicePixelRatio||1),Math.sqrt(pixels/(view.width*view.height)),3712/Math.max(view.width,view.height));
    const width=Math.max(1,Math.round(view.width*scale)),height=Math.max(1,Math.round(view.height*scale));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    try{
      compose(ctx,width,height);
    }catch(error){failure(error);return;}
    if(canvas.hidden||!ready){
      canvas.hidden=false;$('poster').hidden=true;$('loading').hidden=true;ready=true;
    }
    const hide=!motion();
    if(bar.hidden!==hide){bar.hidden=hide;request();}
    if(!hide)track.value=Math.round((elapsed%s.period)*1000/s.period);
    if(s.path) {
      const index=sequenceStep(elapsed%s.period),move=sequenceSkills(s.path)[index];
      const text=(index+1)+' / 3  ·  '+move.name;
      if(label.textContent!==text)label.textContent=text;
      label.hidden=false;
    }else if(s.duet){
      label.hidden=false;
      const text=duoLabel(s.duet,elapsed);
      if(label.textContent!==text)label.textContent=text;
    }else if(s.inspect&&s.mode==='attack'){
      label.hidden=false;
      const text=strikeLabel(elapsed)+(s.part<0?'':' · '+s.parts[s.part]);
      if(label.textContent!==text)label.textContent=text;
    }else if(s.type==='textile'&&s.mode==='demo'&&s.techniques){
      const index=Math.floor((elapsed%s.period)/1.218);
      label.hidden=false;
      const text=(index+1)+' / '+s.steps.length+' · '+s.techniques[index];
      if(label.textContent!==text)label.textContent=text;
    }else if(s.face?.replay){
      const t=elapsed%s.period;
      label.hidden=false;
      const text=t<.79||t>=4.964?'Intact':t<1.26?'Weathered':t<1.794?'Damaged':t<2.4?'Critical':t<3.193?'Collapsing':t<3.813?'Razed':'Rebuilding';
      if(label.textContent!==text)label.textContent=text;
    }else label.hidden=true;
  }
  function animate(now){
    scheduled=0;
    if(borrowed||document.hidden||failed||!row)return;
    const ms=last?Math.max(0,now-last):0;
    if(dirty||!last||ms>=(painter.software?79:31)){
      const step=Math.min(.116,ms/1000);
      last=now;
      if(playing())elapsed+=step*Number($('speed').value);
      if(spin)yaw=(yaw+step*.546)%(2*Math.PI);
      dirty=false;present();
    }
    if((playing()||spin||dirty)&&!failed)next();
  }
  function next(){
    if(!borrowed&&!scheduled&&!document.hidden)scheduled=requestAnimationFrame(animate);
  }
  function request(){
    dirty=true;failed=false;next();
  }
  function reframe(x,y){
    const radius=Math.max(0,(zoom-1)*.494);
    offsetX=clamp(x,-radius,radius);
    offsetY=clamp(y,-radius,radius);
  }
  function zoomBy(factor,point,nextPoint=point){
    const before=zoom;
    zoom=clamp(zoom*factor,.421,3.67);
    const k=zoom/before;
    let x=offsetX*k,y=offsetY*k;
    if(point){
      const b=canvas.getBoundingClientRect();
      const split=b.width*s.portraitRatio||0,edge=b.left+split;
      const width=Math.max(1,b.width-split);
      x+=((Math.max(edge,nextPoint.x)-edge)/width-.5)-k*((Math.max(edge,point.x)-edge)/width-.5);
      y+=((nextPoint.y-b.top)/b.height-.5)-k*((point.y-b.top)/b.height-.5);
    }
    reframe(x,y);
    panState();request();
  }
  function rotate(x,y){
    spin=false;
    yaw=(yaw+x)%(Math.PI*2);
    tilt=clamp(tilt+y,row.job?-.176:-.51,1.294);
    started();
  }
  function pinch(){
    const [a,b]=pointers.values();
    return !b?a:{x:(a.x+b.x)/2,y:(a.y+b.y)/2,length:Math.max(15,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  let tap;
  canvas.onpointerdown=e=>{
    if((e.button!==0&&e.button!==1)||pointers.size>=2)return;
    if(e.button===1)e.preventDefault();
    tap=pointers.size?null:{id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const a=pinch();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const b=pinch();
    if(b.length)zoomBy(b.length/a.length,a,b);
    else if(zoom>1&&(panning||e.shiftKey||e.buttons&4))zoomBy(1,a,b);
    else rotate((b.x-a.x)*.013,(b.y-a.y)*.008);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{pointers.delete(e.pointerId);request();};
  canvas.addEventListener('pointerup',e=>{
    if((s.type!=='stronghold'&&!s.inspect)||!tap||tap.id!==e.pointerId||Math.hypot(tap.x-e.clientX,tap.y-e.clientY)>5)return;
    const b=canvas.getBoundingClientRect();
    if(s.inspect){
      const left=b.width*s.portraitRatio||0,w=b.width-left;
      const x=e.clientX-b.left-left,y=e.clientY-b.top;
      if(x>=0&&w>0&&b.height>0){
        const index=pickPart(s,x/w,y/b.height,w,b.height,zoom,offsetX,offsetY);
        if(index>=0)selectPart(index);
      }
      return;
    }
    const site=boardPick(s,(e.clientX-b.left)/b.width-offsetX,(e.clientY-b.top)/b.height-offsetY,b.width,b.height,zoom);
    if(site)selectSite(site);
  });
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();zoomBy(Math.exp(clamp(-e.deltaY*(e.deltaMode?.046:.00141),-.24,.24)),{x:e.clientX,y:e.clientY});
  },{passive:false});
  canvas.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const arrows={ArrowUp:[0,.099],ArrowDown:[0,-.099],ArrowLeft:[-.176,0],ArrowRight:[.176,0]};
    if(arrows[e.key]&&zoom>1&&(e.shiftKey||panning)){
      const [dx,dy]=arrows[e.key];
      reframe(offsetX+dx*.413,offsetY-dy*.691);
      request();
    }else if(arrows[e.key])rotate(...arrows[e.key]);
    else if(e.key==='+'||e.key==='=')zoomBy(1.15);
    else if(e.key==='-')zoomBy(1/1.15);
    else if(e.key==='Home')$('reset').click();
    else if(e.key===' '&&motion())play.click();
    else if(e.key.toLowerCase()==='p'&&!pan.hidden)pan.click();
    else return;
    e.preventDefault();
  };
  pan.onclick=()=>{panning=!panning;panState();canvas.focus({preventScroll:true});};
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
  function lend(){
    borrowed=true;
    if(scheduled)cancelAnimationFrame(scheduled);
    scheduled=0;
    return {
      get software(){return painter.software;},
      draw:(...args)=>painter.draw(...args),
      release(){borrowed=false;last=0;request();},
    };
  }
  return {display,request,lend,image,current:()=>s,
    freeze:t=>{elapsed=t;running=spin=false;last=0;started();},
    preview:(still=0)=>{elapsed=calm.matches?still:0;running=!calm.matches;last=0;started();},seek:t=>{elapsed=t;last=0;request();},reset:()=>{reset();request();}};
}
