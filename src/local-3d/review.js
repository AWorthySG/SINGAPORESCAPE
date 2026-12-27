// Shared replay transport. Its only input is elapsed time within a closed
// recording. Seeking cannot advance the underlying simulation.
import { add,button,choose,set,timeText } from './controls.js';

export function transport(room,root,duration,marks,at,show,back){
  const tray=add(root,'div','scrub');
  const tools=add(tray,'div','tools');
  let playing=!room.calm.matches,time=at,speed=1,frame=0,prior=0,finished=false;
  const toggle=button(tools,'Play',()=>{
    if(!playing&&time>=duration)time=0;
    playing=!playing;
    flush();
  },'start');
  const bar=add(tools,'input');
  bar.type='range';bar.min='0';bar.max=String(Math.ceil(duration));bar.step='1';
  bar.setAttribute('aria-label','Replay position');
  const stamp=add(tools,'b');
  choose(tools,'Speed',[['0.25','¼×'],['0.5','½×'],['1','1×'],['1.5','1½×'],['2','2×']],1,v=>speed=Number(v));
  const spots=add(tray,'div','marks');
  button(spots,'Results',back,'accent');
  button(spots,'Start',()=>seek(0));
  for(const mark of marks){
    const b=button(spots,timeText(mark.at)+' · '+mark.label,()=>seek(mark.at));
    b.dataset.kind=mark.kind;b.title=mark.label;
  }
  button(spots,'Finish',()=>seek(duration));
  bar.oninput=()=>seek(Number(bar.value));
  function seek(t){
    playing=false;time=Math.max(0,Math.min(t,duration));flush();
  }
  function update(force){
    set(toggle,playing?'Pause':time>=duration?'Replay':'Play');
    set(stamp,timeText(time)+' / '+timeText(duration));
    bar.value=String(time);
    show(time,force);
  }
  function flush(){
    prior=0;
    try{update(true);}catch(error){room.fail(error);}
  }
  function loop(now){
    if(finished)return;
    if(playing){
      if(prior)time=Math.min(duration,time+Math.min(250,now-prior)*speed);
      if(time>=duration)playing=false;
    }
    prior=now;
    if(playing||time>=duration&&toggle.textContent!=='Replay'||!playing&&toggle.textContent==='Pause'){
      try{update(!playing);}
      catch(error){room.fail(error);return;}
    }
    frame=requestAnimationFrame(loop);
  }
  function hide(){if(document.hidden){playing=false;prior=0;}}
  const resize=()=>{if(!playing)flush();};
  room.leave(()=>{
    finished=true;cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',hide);
    window.removeEventListener('resize',resize);
  });
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('resize',resize);
  frame=requestAnimationFrame(loop);
  flush();
}
