// The local arena owns a clock while on screen. Returning from another tab
// should never spend a guard window, replay a held key or grant a free hit.
import { add,button } from './controls.js';

export function play(room,{title,kind='match',source,restart,edit,setup,done}){
  const screen=room.page(kind,title,toggle);
  const pause=room.replaceExit('Pause',toggle);
  let elapsed=0,raf=0,last=0,paused=false,dead=false,veil,session,ended=false;
  room.leave(()=>{
    dead=true;
    veil?.remove();cancelAnimationFrame(raf);
    window.removeEventListener('blur',suspend);
    document.removeEventListener('visibilitychange',visibility);
    session?.keys.destroy();
  });
  function toggle(){
    if(dead||ended)return;
    if(!paused)return suspend();
    paused=false;
    veil.remove();veil=null;
    pause.disabled=false;screen.inert=false;
    session.keys.enabled(true);
    pause.focus({preventScroll:true});
    last=0;
  }
  function suspend(){
    if(dead||paused||ended)return;
    paused=true;
    session.keys.enabled(false);
    session.pause?.();
    screen.inert=true;pause.disabled=true;
    veil=add(room.root,'div','drape');
    const card=add(veil,'div','paused');
    add(card,'h3','','Paused');
    add(card,'p','',source);
    const resume=button(card,'Resume',toggle,'start');
    button(card,'Restart',()=>{veil.remove();restart();});
    button(card,'Change lineup',()=>{veil.remove();edit();});
    button(card,'Leave practice',room.close,'exit');
    resume.focus();
  }
  function visibility(){if(document.hidden)suspend();}
  function step(now){
    if(dead)return;
    try{
      if(!ended)session.keys.poll();
      if(!paused){
        const delta=last?Math.min(300,Math.max(0,now-last)):0;
        if(!ended)elapsed+=delta;
        session.tick(elapsed,delta);
        if(!ended&&session.ended()){
          ended=true;
          session.keys.enabled(false);
          pause.disabled=true;
        }
        if(ended&&session.complete()){
          done();return;
        }
      }
      last=now;
      if(!dead)raf=requestAnimationFrame(step);
    }catch(error){veil?.remove();room.fail(error);}
  }
  try{
    session=setup(screen,toggle);
    session.keys.enabled(true);
    window.addEventListener('blur',suspend);
    document.addEventListener('visibilitychange',visibility);
    pause.focus({preventScroll:true});
    raf=requestAnimationFrame(step);
  }catch(error){room.fail(error);}
}

export function readChoice(key){
  try{return JSON.parse(localStorage.getItem('aworthy.practice.'+key));}catch{return null;}
}
export function writeChoice(key,value){
  try{localStorage.setItem('aworthy.practice.'+key,JSON.stringify(value));}catch{/* Private session */}
}
export function classRows(classes){return classes.map(c=>[c.id,c.name]).sort((a,b)=>a[1].localeCompare(b[1]));}
export function intent(main){
  const key=main.ownerDocument.activeElement;
  return {name:main.contains(key)?key.getAttribute('aria-label'):null,y:main.scrollTop};
}
export function restore(main,{name,y}){
  if(name)Array.from(main.querySelectorAll('[aria-label]')).find(b=>b.getAttribute('aria-label')===name)?.focus({preventScroll:true});
  main.scrollTop=y;
}
