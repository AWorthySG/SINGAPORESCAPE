// Both 3D lanes share one clock. Seeking never advances the life/combat loop.
import { requestGameFrame, gameNow } from '../core/loop-controller.js';
import { motionOff } from './motion.js';
import { shortNumber } from '../core/utils.js';

const compact=v=>v>=10000?shortNumber(Math.round(v)):Math.round(v).toLocaleString('en-SG');
function set(e,value){if(e.textContent!==value)e.textContent=value;}
function lane(root,index){
  const el=root.ownerDocument.createElement('article');
  const label=index?'B':'A';
  el.className='sim-lane sim-'+label;
  el.innerHTML='<header><b>'+label+'</b><strong></strong></header>'
    +'<canvas width="492" height="338" role="img" aria-label="Build '+label+'"></canvas>'
    +'<progress max="1" aria-label="Damage compared to the stronger build"></progress>'
    +'<div><b></b><span></span></div>';
  root.append(el);
  const canvas=el.querySelector('canvas');
  return {total:el.querySelector('strong'),bar:el.querySelector('progress'),move:el.lastElementChild.firstElementChild,
    stats:el.lastElementChild.lastElementChild,ctx:canvas.getContext('2d')};
}
export function simulatorReplay(game,before) {
  const view=game.camera?.view3d;
  if(!view?.portrait)return;
  const root=before.ownerDocument.createElement('section');
  root.className='sim-cinema';
  root.innerHTML='<div class="sim-stage"></div>'
    +'<div class="sim-bar"><button type="button" data-prev aria-label="Previous impact">‹ Hit</button>'
    +'<button type="button" data-play>Play</button><button type="button" data-next aria-label="Next impact">Hit ›</button>'
    +'<select aria-label="Replay speed"><option value="0.25">¼×</option><option value="0.5">½×</option>'
    +'<option value="1" selected>1×</option><option value="2">2×</option></select></div>'
    +'<div class="sim-timeline"><time></time><input type="range" min="0" step="0.1" aria-label="Replay time"></div>'
    +'<div class="sim-bar"><button type="button" data-skill>Next skill</button>'
    +'<button type="button" data-view>Side view</button></div>'
    +'<p>Estimated damage. Each attack’s average includes critical hits and extra strikes. The bar fills as its hits land.</p>';
  const [a,b]=[0,1].map(i=>lane(root.firstElementChild,i));
  if(!a.ctx||!b.ctx)return;
  before.before(root);
  const play=root.querySelector('[data-play]'),prev=root.querySelector('[data-prev]'),next=root.querySelector('[data-next]');
  const seek=root.querySelector('input'),speed=root.querySelector('select'),clock=root.querySelector('time');
  const skill=root.querySelector('[data-skill]'),angle=root.querySelector('[data-view]');
  const angles=[['Side view',0,.232],['High view',.217,.692],['Behind',-1.262,.424],['Front',1.796,.39]];
  const calm=motionOff(game,true);
  const interval=game.lowFx||game.desktopEco?75:32;
  let time=0,end=30000,last=0,pending=false,playing=false,peak=1,impacts=[],skills=[],camera=0;
  // The parent uses change for recalculation. These change only the replay.
  root.addEventListener('change',e=>e.stopPropagation());
  function draw(){
    if(game.camera?.view3d!==view||!view.portrait)return false;
    const [,yaw,tilt]=angles[camera];
    for(const lane of [a,b]){
      const {ctx,subject}=lane;
      if(!view.portrait(ctx,{subject,yaw,tilt,time:time/1000})||!subject.frame)return false;
      const {e,sum,casting,rest}=subject.frame;
      set(lane.total,compact(sum)+' damage');
      set(lane.move,(casting?'Casting · ':'')+e.name);
      set(lane.stats,(rest?'Recovering · ':'')+compact(e.damage)+' per use · '+e.hits.toFixed(1)+' hits');
      lane.bar.value=Math.min(1,sum/peak);
    }
    set(play,playing?'Pause':time>=end?'Replay':'Play');
    const value=(time*.001).toFixed(2)+' / '+(end*.001)+'s';
    set(clock,value);
    seek.value=String(time);
    seek.setAttribute('aria-valuetext',value);
    prev.disabled=time<=0;
    next.disabled=time>=end;
    skill.disabled=!skills.some(n=>n>time+.75);
    return true;
  }
  function paint(){
    if(draw())return true;
    playing=false;
    root.hidden=true;
    return false;
  }
  function request(){
    if(!playing||pending)return;
    pending=true;
    requestGameFrame(()=>{
      pending=false;
      if(!root.isConnected||!playing)return;
      const now=gameNow(),dt=now-last;
      if(dt>=interval){
        const rect=root.getBoundingClientRect();
        if(rect.height&&rect.bottom>0&&rect.top<innerHeight){
          time=Math.min(end,time+Math.min(130,dt)*Number(speed.value));
          if(time===end)playing=false;
          paint();
        }
        last=now;
      }
      request();
    });
  }
  function at(ms){time=ms;playing=false;paint();}
  seek.oninput=()=>at(+seek.value);
  prev.onclick=()=>{
    let until=0;
    for(const cue of impacts)if(cue<time-.75)until=cue;else break;
    at(until);
  };
  next.onclick=()=>at(impacts.find(n=>n>time+.75)??end);
  skill.onclick=()=>at(skills.find(n=>n>time+.75)??end);
  angle.onclick=()=>{
    camera=(camera+1)%angles.length;
    set(angle,angles[camera][0]);paint();
  };
  play.onclick=()=>{
    if(time>=end)time=0;
    playing=!playing;last=gameNow();paint();request();
  };
  return (traces,results)=>{
    [a,b].forEach((lane,i)=>{
      lane.subject={type:'simulator',trace:traces[i],accent:i?0xff9651:0x57d9c5};
    });
    root.hidden=false;
    peak=Math.max(1,...results.map(r=>r.total));
    end=traces[0].duration;
    seek.max=String(end);
    playing=false;time=0;
    if(!paint())return;
    const both=[...a.subject.track,...b.subject.track];
    impacts=both.flatMap(e=>e.impacts).sort((p,q)=>p-q);
    skills=both.filter(e=>e.id).map(e=>e.impacts[0]).sort((p,q)=>p-q);
    time=calm?impacts[0]??0:0;
    playing=!calm;
    last=gameNow();
    if(paint())request();
  };
}
