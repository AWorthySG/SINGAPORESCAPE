// The practice dummy pays no prizes and consumes no items. Reuse the
// class's real routes, next inputs and time window, including Shift+Z.
// Conditions that need a living opponent are explained at the finish.
import { comboGuide, MANUAL_COMBO_MS } from '../game/manualCombos.js';
import { abilityTiming } from '../game/skillTiming.js';
import { timingSummary } from './skillTimingText.js';
import { gameNow } from '../core/loop-controller.js';

export function laneCombos(trial,cls,skills,drill,{say,reset,play}) {
  const routes=comboGuide({jobClass:cls.id});
  const moves=skills.filter(skill=>skill&&skill.kind!=='passive');
  const shortcuts=new Map(moves.map(skill=>[skill.key.toLowerCase(),skill]));
  const controls=document.createElement('section');
  controls.className='lane-combos';
  controls.innerHTML='<label>Practice <select></select></label><div class="lane-steps"></div>'
    +'<div class="lane-time" hidden><progress aria-label="Time to use the next skill"></progress><span></span></div>'
    +'<div class="class-trial-skills"></div><p class="lane-lesson"></p>';
  const select=controls.querySelector('select'),steps=controls.querySelector('.lane-steps');
  const meter=controls.querySelector('progress'),seconds=controls.querySelector('.lane-time span');
  const row=controls.querySelector('.class-trial-skills'),lesson=controls.querySelector('.lane-lesson');
  const menu=trial.querySelector('.class-trial-buttons');
  menu.after(controls);
  meter.max=MANUAL_COMBO_MS;
  if(drill)select.add(new Option('Class drill','drill'));
  select.add(new Option('All moves','free'));
  const chains=[];
  for(const route of routes)for(const finish of route.finishes) {
    const sequence=[route.opener,route.link,finish.skill];
    if(!sequence.every(a=>a&&shortcuts.has(a.key.toLowerCase())))continue;
    const value=String(chains.length);
    chains.push({sequence,finish});
    select.add(new Option(finish.name+' · '+sequence.map(a=>a.key).join(' › '),value));
  }
  const buttons=new Map();
  let index=0,chain=null,end=0,last,showDrill;
  function render() {
    const waiting=!!chain&&index<3;
    const next=waiting?chain.sequence[index]:null;
    for(const [id,button] of buttons) {
      const on=id===next?.id;
      button.classList.toggle('lane-next',on);
      if(on)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    }
    for(const [i,node] of [...steps.children].entries()) {
      node.classList.toggle('done',i<index);
      node.classList.toggle('now',i===index);
    }
    meter.parentNode.hidden=!waiting||!index;
    if(next)say((index?'Next · ':'Start · ')+next.key+' '+next.name);
  }
  function enter() {
    index=0; end=0; last=null;
    showDrill=select.value==='drill';
    chain=chains[select.value];
    steps.replaceChildren();
    steps.hidden=!chain;
    buttons.clear(); row.replaceChildren();
    for(const skill of moves) {
      const key=skill.key.toLowerCase();
      const drillButton=drill?.buttons.find(([k])=>k===key);
      if(showDrill&&!drillButton)continue;
      const button=document.createElement('button');
      button.type='button';
      const kbd=document.createElement('kbd');
      kbd.textContent=skill.key;
      button.append(kbd,' '+(showDrill?drillButton[1]:skill.name));
      button.title=skill.desc;
      button.onclick=()=>use(key);
      row.append(button);
      buttons.set(skill.id,button);
    }
    for(const skill of chain?.sequence||[]) {
      const part=document.createElement('span');
      part.textContent=skill.key+' '+skill.name;
      steps.append(part);
    }
    lesson.textContent=showDrill?drill.intro:chain?
      'Use each highlighted move within '+(MANUAL_COMBO_MS/1000)+'s. '+chain.finish.condition+' for the stronger finish.':
      'Try any move here. Skills reset immediately. Your gear, supplies and SP stay unchanged.';
    reset(showDrill);
    say(showDrill?drill.intro:cls.desc);
    render();
  }
  function watch(now,position) {
    if(showDrill)return drill.watch(now,position);
    if(!end||!chain||index===3)return;
    if(now>=end){
      index=end=0; render();
      say('Window closed. Start again with '+chain.sequence[0].name+'.');
      return;
    }
    const tenths=Math.ceil((end-now)/100);
    if(tenths!==last) {
      last=tenths; seconds.textContent=(tenths/10).toFixed(1)+'s';
      meter.value=end-now;
    }
  }
  function use(key) {
    const skill=shortcuts.get(key);
    if(!skill)return;
    const now=gameNow();
    if(showDrill)return play(now,key,true);
    if(!play(now,key,false,skill))return;
    if(!chain){
      const timing=abilityTiming(skill);
      say(skill.name+' · '+timing.sp+' SP · '+timingSummary(timing));
      lesson.textContent=skill.desc;
      return;
    }
    if(skill.key==='V') {
      if(!chain||index===3)say(skill.name);
      return;
    }
    if(index===3||now>=end)index=0;
    const correct=chain.sequence[index].id===skill.id;
    index=correct?index+1:chain.sequence[0].id===skill.id?1:0;
    end=index&&index<3?now+MANUAL_COMBO_MS:0;
    render();
    if (index===3) {
      const f=chain.finish;
      say('Sequence complete · '+f.name);
      lesson.textContent='In combat you gain '+f.reward+'. '+f.condition+' to gain '+f.bonus+' instead.';
    } else if(!correct&&!index)say('Start with '+chain.sequence[0].name+'. You can try again immediately.');
    if(end) {
      lesson.textContent=chain.finish.condition+' for the stronger finish.';
      watch(now);
    }
  }
  select.onchange=enter;
  enter();
  return {use,watch,handles:key=>showDrill?drill.buttons.some(([k])=>k===key):shortcuts.has(key)};
}
