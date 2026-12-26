import { ROSTER } from './classes.js';
import { CLASSIC_COMBOS } from '../data/classicCombos.js';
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
const stats=skill=>skill.costSP+' SP · '+seconds(skill.cooldown)+' cooldown';
const timer=n=>n>=1 ? Math.ceil(n)+'s' : (Math.ceil(n*10)/10)+'s';

// The downloadable preview embeds these same paintings so it also works offline.
export function classUI(game,panel,reset) {
  const embedded=JSON.parse(byId('class-art')?.textContent || '{}');
  const file=path=>embedded[path] || '../assets/'+path;
  const portrait=job=>file('creatures/hero/'+job.id+'.webp');
  function picture(src) {
    const img=element('img');
    img.alt=''; img.draggable=false; img.src=src;
    return img;
  }
  const icon=skill=>picture(file('icons/ability-'+(skill.art || skill.id)+'.webp'));
  const slots=byId('skillSlots'), tip=byId('skillTip'), cue=byId('skillCue');
  const book=byId('classBook'), list=byId('classList'), details=byId('classDetails');
  const actions=byId('classActions'), play=byId('playClass');
  let current, selected, buttons, press;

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
    const cost=skill.costSP+' SP';
    return combo=>{
      const cd=game.cooldowns[skill.id]-game.time;
      const active=game.buffs[skill.id]?.until-game.time;
      const queued=skill.id===game.queuedSkill?.id;
      const follow=combo?.next.includes(skill.id);
      const cls=(skill.alternate?'technique ':'')+(active>0?'buff ':'')+
        (game.sp<skill.costSP?'short ':'')+(queued?'queued':follow?'follow':'');
      if (button.className!==cls) button.className=cls;
      update(counter,cd>0?timer(cd):'');
      update(state,queued?'Queued':active>0?'↑ '+timer(active):cost);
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
    for (const refresh of buttons) refresh(combo);
    const notices=[];
    if (combo) {
      const next=current.skills.filter(s=>combo.next.includes(s.id)).map(s=>s.slot);
      notices.push(combo.label+' with '+next.join(' or ')+' · '+timer(combo.until-game.time));
    }
    // An effect from a successful chain may outlive the highlighted follow-up.
    for (const id in game.buffs) {
      const buff=game.buffs[id];
      if (id!=='manualLink' && buff.name && buff.until>game.time && !current.skills.some(s=>s.id===id))
        notices.push(buff.name+' '+timer(buff.until-game.time));
    }
    update(cue,notices.join(' · '));
  }

  function choose(job) {
    selected=job;
    for (const btn of list.children) btn.setAttribute('aria-pressed',String(btn.dataset.id===job.id));
    const heading=element('div','classHero'), summary=element('div'), title=element('h3','',job.name);
    title.id='className';
    title.append(element('span','',job.style));
    summary.append(title,element('p','',job.desc));
    heading.append(picture(portrait(job)),summary);
    const skills=element('div','skillList');
    job.skills.forEach((skill,i)=>{
      const item=element('article'), top=element('header'), name=element('div');
      const art=element('span',skill.alternate?'art technique':'art');
      art.append(icon(skill),element('kbd','',String(i+1)));
      name.append(element('h4','',skill.name),element('span','cost',stats(skill)));
      top.append(art,name);
      item.append(top,element('p','',skill.desc));
      skills.append(item);
    });
    // Use the branch with a distinct third skill so a new player can
    // immediately try the example without waiting for the first cooldown.
    const [opener,,,,,,finish,comboName]=CLASSIC_COMBOS[job.id][0];
    const path=[...opener,finish].map(k=>job.skills.find(s=>s.code===k));
    const combo=element('p','comboExample');
    combo.append(element('strong','',comboName+' combo'),path.map(s=>s.slot+' · '+s.name).join(' → '));
    const note=element('p','switchNote','Switching clears your target and active buffs. Your health, SP and cooldowns carry over.');
    details.replaceChildren(heading,combo,skills,note);
    details.scrollTop=0;
    update(play,job===game.job?'Resume as '+job.name:'Play as '+job.name);
    update(byId('classWarning'),'');
  }

  function begin(practice) {
    if (selected!==game.job && !game.changeClass(selected.id)) {
      update(byId('classWarning'),'Unable to switch right now.');
      return;
    }
    panel.close();
    if (practice) game.practice();
  }
  play.onclick=()=>begin(false);
  byId('practise').onclick=()=>begin(true);
  panel.addEventListener('keydown',e=>{
    if (book.hidden || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.key.toLowerCase()!=='p') return;
    e.preventDefault();
    e.stopPropagation();
    begin(true);
  });
  panel.addEventListener('close',()=>{
    if (book.hidden) return;
    book.hidden=actions.hidden=true;
    panel.classList.remove('choosing');
  });
  function open() {
    if (panel.open) return;
    reset();
    dismiss();
    update(byId('panelTitle'),'Classes & skills');
    update(byId('panelText'),'Choose a class, then play or practise on the training targets.');
    byId('panelActions').replaceChildren();
    if (!list.children.length) for (const job of ROSTER) {
      const button=element('button');
      button.type='button';
      button.dataset.id=job.id;
      button.append(picture(portrait(job)),job.name);
      button.onclick=()=>choose(job);
      list.append(button);
    }
    choose(game.job);
    panel.classList.add('choosing');
    book.hidden=actions.hidden=false;
    panel.showModal();
    book.scrollTop=0;
    list.querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest'});
  }
  return {sync,open};
}
