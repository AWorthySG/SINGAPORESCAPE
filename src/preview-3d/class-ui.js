import { AWAKENINGS, COMBO_TICKS } from '../data/awakenings.js';
import { TICK_MS } from '../config.js';
import { sequenceSkills } from './awakening/timeline.js';
import { practiceCondition, practiceReward } from './awakening/practice.js';
import { classPortrait, classShelf, CLASS_TIPS } from '../data/classRoster.js';
import { ROSTER } from './classes.js';
import { moves, conditions, practiceOpener } from './combos.js';
import { prize } from '../data/comboRewards.js';
import { showcase } from './showcase.js';
import { MAX_SP } from '../game/skillTiming.js';

const byId=id=>document.getElementById(id);
function element(tag,cls='',text='') {
  const node=document.createElement(tag);
  if (cls) node.className=cls;
  if (text) node.textContent=text;
  return node;
}
function update(node,value) {
  if (node.textContent!==value) node.textContent=value;
}
const seconds=n=>+(n.toFixed(2))+'s';
const stats=skill=>skill.kind==='passive'?'Passive · Always active':
  skill.costSP+' SP · '+seconds(skill.cooldown)+' cooldown'+(skill.cast?' · '+seconds(skill.cast)+' cast':'');
const timer=n=>n>=1 ? Math.ceil(n)+'s' : (Math.ceil(n*10)/10)+'s';

// The downloadable preview embeds these same paintings so it also works offline.
export function classUI(game,panel,reset) {
  const embedded=JSON.parse(byId('class-art')?.textContent || '{}');
  const file=path=>embedded[path.split('?')[0]] || '../assets/'+path;
  const portrait=job=>file(classPortrait(job.id));
  function picture(src) {
    const img=element('img');
    img.alt=''; img.draggable=false; img.src=src;
    return img;
  }
  const icon=skill=>picture(file('icons/ability-'+(skill.art || skill.id)+'.webp'));
  const slots=byId('skillSlots'), tip=byId('skillTip'), cue=byId('skillCue');
  const tactic=byId('tactic'), resource=byId('momentum'), advice=byId('suggestion'), order=byId('nextOrder');
  order.onclick=()=>{ game.drill.cycle(); order.blur(); };
  const book=byId('classBook'), list=byId('classList'), details=byId('classDetails');
  const actions=byId('classActions'), play=byId('playClass');
  const activePaths=new Map();
  let current, selected, buttons, press, viewer;
  const search=byId('findClass'), filter=byId('classType');
  function narrow() {
    const term=search.value.trim().toLowerCase();
    let visible=0;
    for (const button of list.children) {
      button.hidden=!!((filter.value && !button.dataset.style.split(' ').includes(filter.value)) ||
        (term && !button.dataset.terms.includes(term)));
      if (!button.hidden) visible++;
    }
    update(byId('classTotal'),visible+' of '+ROSTER.length);
    list.scrollTop=list.scrollLeft=0;
  }
  filter.onchange=search.oninput=narrow;
  search.onkeydown=e=>{
    if (e.key==='Enter') { e.preventDefault(); list.querySelector('button:not([hidden])')?.click(); }
  };

  function describe(skill) {
    tip.replaceChildren(element('strong','',skill.name),element('span','cost',stats(skill)),skill.desc);
    tip.hidden=false;
  }
  function dismiss() { tip.hidden=true; press=null; }
  function slot(skill,index) {
    const button=element('button'), state=element('span','skillState'), counter=element('span','countdown');
    const key=String(index+1);
    button.type='button';
    button.setAttribute('aria-keyshortcuts',key);
    button.setAttribute('aria-label',key+'. '+skill.name+'. '+stats(skill)+'. '+skill.desc);
    button.append(icon(skill),counter,state,element('kbd','',key));
    // A long press reads the skill without spending it. Use the game clock so
    // a paused preview never fires a delayed action underneath a dialogue.
    let suppress=false;
    button.onpointerenter=e=>{ if (e.pointerType==='mouse') describe(skill); };
    button.onfocus=()=>{ if (button.matches(':focus-visible')) describe(skill); };
    button.onpointerdown=e=>{
      suppress=false;
      if (e.pointerType!=='mouse') {
        press={start:game.time,show(){ suppress=true; describe(skill); }};
      }
    };
    button.onpointerup=e=>{ if (e.pointerType!=='mouse') dismiss(); };
    button.onpointerleave=button.onpointercancel=button.onblur=dismiss;
    button.oncontextmenu=e=>e.preventDefault();
    button.onclick=e=>{
      if (e.detail) button.blur();
      if (!suppress || !e.detail) game.useSkill(index);
      suppress=false;
    };
    slots.append(button);
    const cost=skill.kind==='passive'?'On':skill.costSP+' SP';
    return (combo,ready,path,opener)=>{
      const cd=game.cooldowns[skill.id]-game.time;
      const active=game.buffs[skill.id]?.until-game.time;
      const queued=skill.id===game.queuedSkill?.id;
      const follow=opener===skill || combo?.next.includes(skill.id);
      const cls=(skill.alternate?'technique ':'')+(active>0?'buff ':'')+
        (game.sp<skill.costSP?'short ':'')+(queued?'queued':follow?'follow':ready===skill.key&&!(cd>0)?'opening':'')+
        (path?.key===skill.key?' pathCue':'');
      if (button.className!==cls) button.className=cls;
      update(counter,cd>0?timer(cd):'');
      update(state,queued?'Queued':active>0?'Active':cost);
    };
  }

  function sync() {
    if (game.job!==current) {
      current=game.job;
      dismiss();
      byId('portrait').src=portrait(current);
      update(byId('weapon'),current.name);
      slots.replaceChildren();
      buttons=current.skills.map(slot);
    }
    if (press && game.time-press.start>=.38) { press.show(); press=null; }
    const sp=Math.floor(game.sp);
    if (byId('sp').textContent!==sp+'/'+MAX_SP) {
      update(byId('sp'),sp+'/'+MAX_SP);
      byId('spfill').style.width=(100*sp/MAX_SP)+'%';
    }
    const combo=game.combo?.until>game.time ? game.combo : null;
    const drill=game.drill, info=drill.summary();
    const orderName=current.id==='tuition_teacher'?drill.subject.name:current.id==='merchant'?drill.order.name:null;
    let gauge=info.resource?info.resource+' '+info.points+'/'+info.max:'';
    if (current.id==='monk') gauge='Chi '+drill.chi+'/10';
    if (current.id==='dancer') gauge='Rhythm '+drill.rhythm+'/5';
    if (current.id==='merchant') gauge='Crew '+drill.crew.length+'/6';
    const path=drill.pathCue();
    const hint=path?.text||info.cue?.text||'';
    if(path&&info.cue?.text)tactic.title=info.cue.text;
    else if(tactic.title)tactic.title='';
    tactic.hidden=!(gauge||hint||orderName);
    order.hidden=!orderName;
    if (orderName) update(order,orderName+' ↻');
    update(resource,gauge);
    update(advice,hint);
    const opener=practiceOpener(game);
    for (const refresh of buttons) refresh(combo,info.cue?.readyKey,path,opener);
    const notices=[], effects=[];
    if (opener) notices.push('Start with '+opener.name+' · '+opener.slot);
    if (combo) {
      const next=current.skills.filter(s=>combo.next.includes(s.id)).map(s=>s.slot);
      notices.push(combo.label+' with '+next.join(' or ')+' · '+timer(combo.until-game.time));
    }
    // An effect from a successful chain may outlive the highlighted follow-up.
    for (const id in game.buffs) {
      const buff=game.buffs[id];
      if (id!=='manualLink' && buff.name && buff.until>game.time)
        effects.push(buff.name+' '+timer(buff.until-game.time));
    }
    update(byId('effects'),effects.join(' · '));
    const message=notices.join(' · ');
    update(cue,message);
    // Announce a new move once. Keep tenths of a second out of live speech.
    update(byId('spokenMove'),combo?message.split(' · ')[0]:message);
  }

  function choose(job) {
    selected=job;
    const paths=AWAKENINGS[job.id];
    if(!activePaths.has(job))activePaths.set(job,paths[game.specialisations.get(job.id)?.path]||null);
    const equipped=activePaths.get(job);
    for (const btn of list.children) btn.setAttribute('aria-pressed',String(btn.dataset.id===job.id));
    const heading=element('div','classHero'), summary=element('div'), title=element('h3','',job.name);
    title.id='className';
    title.append(element('span','',job.style));
    summary.append(title,element('p','',CLASS_TIPS[job.id] || job.desc));
    viewer?.select(job);
    heading.append(viewer?.node||picture(portrait(job)),summary);
    const skills=element('div','skillList');
    job.skills.forEach((skill,i)=>{
      const item=element('article'), top=element('header'), name=element('div');
      if (viewer) {
        item.className='previewMove';
        item.tabIndex=0;
        item.setAttribute('role','button');
        item.setAttribute('aria-label','Preview '+skill.name+'. '+stats(skill)+'. '+skill.desc);
        item.setAttribute('aria-pressed','false');
        item.onclick=()=>{
          heading.classList.remove('trialHeading');
          viewer.select(job,skill);
          for (const move of skills.children) move.setAttribute('aria-pressed',String(move===item));
          if (heading.getBoundingClientRect().bottom<details.getBoundingClientRect().top+100) details.scrollTop=0;
        };
        item.onkeydown=e=>{ if (e.key===' '||e.key==='Enter') { e.preventDefault(); item.click(); } };
      }
      const art=element('span',skill.alternate?'art technique':'art');
      art.append(icon(skill),element('kbd','',String(i+1)));
      name.append(element('h4','',skill.name),element('span','cost',stats(skill)));
      top.append(art,name);
      item.append(top,element('p','',skill.desc));
      skills.append(item);
    });
    const combo=element('details','comboExample');
    const routes=moves[job.id];
    const find=k=>job.skills.find(s=>s.code===k);
    const row=routes[0], i=row[0].includes(row[6])?2:6;
    combo.append(element('summary','',row[i+1]+' · '+[...row[0],row[i]].map(k=>find(k).slot).join(' → ')+' · All combos'));
    for (const r of routes) {
      const pair=[...r[0]].map(k=>find(k).slot+' '+find(k).name).join(' → ');
      const p=element('p');
      p.append(element('strong','',pair+' · '+prize(r[1],0).text));
      combo.append(p);
      for (const j of [2,6]) {
        const move=find(r[j]), type=r[j+2]==='special'?'focus':r[j+2];
        combo.append(element('p','','→ '+move.slot+' '+move.name+' · '+r[j+1]+' · '+prize(type,1).text+
          '. Finish '+conditions[r[j+3]]+' for '+prize(type,2).text+'.'));
      }
    }
    const picker=element('details','comboExample pathPicker');
    const legend=element('summary');
    const group=element('div','pathButtons');
    const outcome=element('div','pathOutcome');
    picker.append(legend,group,outcome);
    picker.open=!!equipped;
    function specialise(path,show){
      activePaths.set(job,path);
      update(legend,'Awakening · '+(path?.name||'Choose a path'));
      for(const [i,node] of [...group.children].entries()){
        node.setAttribute('aria-pressed',String(i===0?!path:i===path?.path+1));
      }
      if(show&&viewer){
        heading.classList.toggle('trialHeading',!!path);
        viewer.select(job,null,path);
        for(const move of skills.children)move.setAttribute('aria-pressed','false');
        details.scrollTop=0;
      }
      outcome.replaceChildren();
      if(!path){
        outcome.append(element('p','','Choose one of three paths to try its passive, finisher and signature on the practice targets.'));
        return;
      }
      const flow=sequenceSkills(path).map(a=>job.skills.find(s=>s.id===a.id));
      const step=i=>flow[i].slot+' '+flow[i].name;
      outcome.append(element('p','','Passive · '+path.talent),
        element('p','comboLine',step(0)+' → '+step(1)+' within '+seconds(COMBO_TICKS*TICK_MS/1000)),
        element('p','',path.finisher+' · '+path.effect),
        element('p','',practiceCondition(path)+' · '+practiceReward(path)),
        element('p','','Amplify with '+step(2)+' · '+path.enhancedEffect));
    }
    for(const p of [null,...paths]){
      const option=element('button','',p?.name||'No path');
      option.type='button';
      option.onclick=()=>specialise(p,true);
      group.append(option);
    }
    specialise(equipped,!!equipped);
    const note=element('p','switchNote','Switching clears your target and active buffs. Your health, SP and cooldowns carry over.');
    details.replaceChildren(heading);
    if (viewer) details.append(element('p','tryMove','Pick a move to see it in action.'));
    const guide=element('details','comboExample');
    guide.append(element('summary','','Playing as '+job.name),element('p','',job.desc));
    details.append(skills,combo,picker,guide,note);
    details.scrollTop=0;
    update(play,job===game.job?'Resume as '+job.name:'Play as '+job.name);
    update(byId('classWarning'),'');
  }

  function begin(practice) {
    if (selected!==game.job && !game.changeClass(selected.id)) {
      update(byId('classWarning'),'Unable to switch right now.');
      return;
    }
    game.drill.specialise(activePaths.get(selected));
    panel.close();
    if (practice) game.practice();
  }
  play.onclick=()=>begin(false);
  byId('practise').onclick=()=>begin(true);
  panel.addEventListener('keydown',e=>{
    if (e.target===search || e.target===filter || book.hidden || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.key.toLowerCase()!=='p') return;
    e.preventDefault();
    e.stopPropagation();
    begin(true);
  });
  panel.addEventListener('close',()=>{
    // A completed patrol can open the catalogue in the same input event.
    if (panel.open||book.hidden) return;
    book.hidden=actions.hidden=true;
    panel.classList.remove('choosing');
  });
  function open() {
    if (panel.open) return;
    reset();
    dismiss();
    activePaths.clear();
    byId('guideFace').hidden=true;
    update(byId('panelTitle'),'Classes & skills');
    if (viewer===undefined) {
      try { viewer=showcase(); } catch { viewer=null; }
    }
    update(byId('panelText'),'Choose a class, then play or practise on the training targets.');
    byId('panelActions').replaceChildren();
    if (!list.children.length) for (const job of classShelf(ROSTER)) {
      const button=element('button');
      button.type='button';
      button.dataset.id=job.id;
      button.dataset.style=job.style+(job.ride?' ride':'');
      button.dataset.terms=[job.name,job.weapon.replaceAll('_',' '),...job.skills.map(s=>s.name),
        ...AWAKENINGS[job.id].flatMap(p=>[p.name,p.finisher])].join(' ').toLowerCase();
      button.append(picture(portrait(job)),job.name);
      button.onclick=()=>choose(job);
      list.append(button);
    }
    search.value=filter.value='';
    narrow();
    choose(game.job);
    panel.classList.add('choosing');
    book.hidden=actions.hidden=false;
    panel.showModal();
    book.scrollTop=0;
    list.querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest',inline:'nearest'});
  }
  return {sync,open,file,showing:()=>!book.hidden && !!viewer,frame:now=>viewer?.frame(now)};
}
