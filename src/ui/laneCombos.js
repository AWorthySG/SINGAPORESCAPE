// The practice dummy pays no prizes and consumes no items. Reuse the
// class's real routes, next inputs and time window, including Shift+Z.
// Conditions that need a living opponent are explained at the finish.
import { comboGuide, MANUAL_COMBO_MS } from '../game/manualCombos.js';
import { abilityTiming } from '../game/skillTiming.js';
import { abilityIconHTML } from '../render/icons.js';
import { CLASS_TIPS } from '../data/classRoster.js';
import { timingSummary } from './skillTimingText.js';
import { gameNow } from '../core/loop-controller.js';

export function laneCombos(trial,cls,skills,drill,{say,reset,play}) {
  const routes=comboGuide({jobClass:cls.id});
  const moves=skills.filter(skill=>skill&&skill.kind!=='passive');
  const shortcuts=new Map(moves.map(skill=>[skill.key.toLowerCase(),skill]));
  const doc = trial.ownerDocument;
  const controls = doc.createElement('section');
  controls.className='lane-combos';
  controls.innerHTML='<label>Practice <select></select></label><div class="lane-steps"></div>'
    +'<div class="lane-time" hidden><progress aria-label="Time to use the next skill"></progress><span></span></div>'
    +'<div class="class-trial-skills"></div><p class="lane-lesson"></p>';
  const select=controls.querySelector('select'),steps=controls.querySelector('.lane-steps');
  const meter=controls.querySelector('progress'),seconds=controls.querySelector('.lane-time span');
  const row=controls.querySelector('.class-trial-skills'),lesson=controls.querySelector('.lane-lesson');
  trial.append(controls);
  meter.max=MANUAL_COMBO_MS;
  if(drill)select.add(new Option('Class drill','drill'));
  select.add(new Option('All moves','free'));
  const chains=[];
  const group = doc.createElement('optgroup');
  group.label = 'Combos';
  for(const route of routes)for(const finish of route.finishes) {
    const sequence=[route.opener,route.link,finish.skill];
    if(!sequence.every(a=>a&&shortcuts.has(a.key.toLowerCase())))continue;
    const value=String(chains.length);
    chains.push({sequence,finish});
    group.append(new Option(finish.name+' · '+sequence.map(a=>a.key).join(' › '),value));
  }
  if (chains.length) select.append(group);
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
    meter.parentNode.hidden = !chain;
    if (chain && (!index || !waiting)) {
      last = null;
      meter.value = MANUAL_COMBO_MS;
      seconds.textContent = waiting ? (MANUAL_COMBO_MS / 1000) + 's' : 'Done';
    }
    if (next) say((index ? 'Next, use ' : 'Start with ') + next.name + '.');
  }
  function enter() {
    index=0; end=0; last=null;
    showDrill=select.value==='drill';
    chain=chains[select.value];
    steps.replaceChildren();
    steps.hidden=!chain;
    controls.dataset.mode = chain ? 'combo' : showDrill ? 'drill' : 'free';
    buttons.clear(); row.replaceChildren();
    for(const skill of moves) {
      const key=skill.key.toLowerCase();
      const drillButton=drill?.buttons.find(([k])=>k===key);
      if(showDrill&&!drillButton)continue;
      const button = doc.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-keyshortcuts', skill.key);
      const art = doc.createElement('span');
      art.setAttribute('aria-hidden', 'true');
      art.className = 'lane-icon';
      art.innerHTML = abilityIconHTML(skill.id, 36);
      const kbd = doc.createElement('kbd');
      kbd.setAttribute('aria-hidden', 'true');
      kbd.textContent = skill.key;
      const text = doc.createElement('span');
      text.textContent = showDrill ? drillButton[1] : skill.name;
      button.append(art, kbd, text);
      button.title=skill.desc;
      button.onclick=()=>use(key);
      row.append(button);
      buttons.set(skill.id,button);
    }
    for (const [i, skill] of (chain?.sequence || []).entries()) {
      const part = doc.createElement('span');
      part.textContent = (i + 1) + '. ' + skill.name;
      steps.append(part);
    }
    reset(showDrill);
    if (chain) describeCombo();
    else {
      say(showDrill ? drill.intro : CLASS_TIPS[cls.id] || cls.desc);
      lesson.textContent = showDrill ? 'Choose All moves to practise the rest of your skills.'
        : 'Try a move or pick a combo above. Practice uses no SP or supplies.';
    }
    render();
  }
  function describeCombo(complete = false) {
    const f = chain.finish;
    lesson.textContent = complete ? 'In combat · ' + f.reward :
      'Use the highlighted move within ' + MANUAL_COMBO_MS / 1000 + ' seconds of the last one.';
    const extra = doc.createElement('span');
    extra.className = 'lane-bonus';
    extra.textContent = 'Stronger finish · ' + f.condition + (complete ? ' · ' + f.bonus : '');
    lesson.append(extra);
  }
  function watch(now,position) {
    if(showDrill)return drill.watch(now,position);
    if(!end||!chain||index===3)return;
    if(now>=end){
      index=end=0; render();
      say('Time’s up. Try again with '+chain.sequence[0].name+'.');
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
      describeCombo(true);
    } else if(!correct&&!index)say('Start with '+chain.sequence[0].name+'. You can try again immediately.');
    if(end) {
      if (index === 1) describeCombo();
      watch(now);
    }
  }
  select.onchange=enter;
  enter();
  return {use,watch,handles:key=>showDrill?drill.buttons.some(([k])=>k===key):shortcuts.has(key)};
}
