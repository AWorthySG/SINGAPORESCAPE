import { motionOK } from '../render/juice.js';
import { gameNow, requestGameFrame } from '../core/loop-controller.js';
import { shortcutLabel } from '../data/keyboard.js';
import { duration, beats, sequenceStep, sequenceSkills } from '../preview-3d/awakening/timeline.js';
import { turnModel } from './turnModel.js';

const labels=['Open','Finish','Amplify'];
export function awakeningReplay(game,trigger,path) {
  const view=game.camera?.view3d;
  if(!view?.portrait)return false;
  const page=trigger.closest('.aw-page');
  page.querySelector('.aw-replay')?.remove();
  const root=document.createElement('section');
  root.className='aw-replay';
  root.style.setProperty('--accent',path.colour);
  root.innerHTML=`<div class="aw-top"><h3></h3><button type="button">Close replay</button></div>
    <canvas width="784" height="416" role="img"></canvas>
    <div class="aw-steps"></div>
    <div class="aw-transport"><button type="button"></button>
      <input type="range" min="0" max="4680" step="1" aria-label="Replay position">
      <button type="button" aria-label="Reset the viewing angle">Reset view</button>
    </div>
    <p class="aw-effect" role="status"></p>`;
  root.querySelector('h3').textContent=path.name+' · '+path.finisher;
  const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return false;
  const subject={type:'awakening',path};
  const range=root.querySelector('input'),note=root.querySelector('.aw-effect');
  const [close,toggle,reset]=root.querySelectorAll('button');
  const steps=root.querySelector('.aw-steps');
  const skills=sequenceSkills(path);
  let playing=motionOK(game),time=playing?0:beats[1]+1.024,last,dirty=false,active=-1,yaw=-.153;
  const buttons=skills.map((ab,i)=>{
    const b=document.createElement('button'),label=document.createElement('small');
    const hotkey=shortcutLabel(game.shortcutBindings,ab.key);
    b.type='button';
    label.textContent=labels[i]+(hotkey?' · '+hotkey:'');
    b.append(label,document.createTextNode(ab.name));
    b.onclick=()=>seek(beats[i]+(i===0?.555:1.017));
    steps.append(b);
    return b;
  });
  range.max=String(duration*1000);
  canvas.setAttribute('aria-label',path.finisher+' in 3D. Drag or press the arrow keys to rotate.');
  function paint(){
    if(!view.portrait(ctx,{subject,time,yaw,tilt:.324}))return false;
    const i=sequenceStep(time);
    if(active!==i) {
      active=i;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      note.textContent=[path.talent+' · Passive',path.effect,path.enhancedEffect][i];
    }
    range.value=String(Math.round(time*1000));
    range.setAttribute('aria-valuetext',labels[i]+' · '+skills[i].name+' · '+time.toFixed(1)+' seconds');
    const next=playing?'Pause':time>=duration?'Replay':'Play';
    if(toggle.textContent!==next)toggle.textContent=next;
    return true;
  }
  function schedule(){
    if(dirty)return;
    dirty=true;
    requestGameFrame(()=>{
      dirty=false;
      if(!root.isConnected||!playing)return;
      const now=gameNow();
      time=Math.min(duration,time+Math.min(.081,(now-last)/1000));
      last=now;
      if(time>=duration)playing=false;
      if(!paint()){root.remove();return;}
      if(playing)schedule();
    });
  }
  function seek(t) {playing=false;time=t;paint();}
  range.oninput=()=>seek(+range.value/1000);
  toggle.onclick=()=>{
    if(time>=duration)time=0;
    playing=!playing;
    paint();
    if(playing){last=gameNow();schedule();}
  };
  const rotation=turnModel(canvas,yaw,a=>{yaw=a;paint();});
  reset.onclick=()=>rotation.face(-.153);
  close.onclick=()=>{playing=false;root.remove();trigger.focus();};
  if(!paint())return false;
  page.querySelector('.aw-list').before(root);
  toggle.focus({preventScroll:true});
  root.scrollIntoView({block:'nearest'});
  last=gameNow();
  if(playing)schedule();
  return true;
}
