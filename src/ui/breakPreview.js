import { SOURCE, breakPair, bonusActive, partModifier } from '../game/bossPartRules.js';

// A private, adjustable snapshot of the moment before the next hit. A
// gallery visit has neither a player instance nor an active combat target.
function snapshot(s){
  const combo=breakPair(...s.breaks);
  const parts=s.rules.parts.map((p,i)=>({...p,broken:s.breaks.includes(i)}));
  const key=s.breaks.join('/');
  const same=s.situation?.key===key;
  const situation=s.situation={
    key,hp:s.situation?.hp??(s.phases?.[s.phase]?.at||100),
    close:s.situation?.close??true,
    stagger:same?s.situation.stagger:!!combo?.stagger,
    fresh:!same||s.situation.fresh,
  };
  return {combo,parts,player:{x:0,y:0},count:s.breaks.length,situation};
}

export function breakPreview(root,s){
  root.replaceChildren();
  root.hidden=!s.breaks.length||!s.rules;
  if(root.hidden)return;
  const doc=root.ownerDocument;
  function add(parent,tag,txt){
    const el=doc.createElement(tag);
    if(txt!=null)el.textContent=txt;
    parent.appendChild(el);return el;
  }
  const plan=snapshot(s),state=plan.situation;
  const broken=plan.parts.filter(p=>p.broken);
  const shield=broken.some(p=>p.bonus?.charges);
  const uses=key=>broken.some(p=>p.bonus?.condition===key);
  add(root,'strong',s.breaks.length>1?'Total from both breaks':'Break bonus');
  const totals=add(root,'dl');
  totals.setAttribute('aria-live','polite');
  const status=add(root,'div');
  function calculate(){
    const npc={hp:state.hp,maxHp:100,x:state.close?1:3,y:0,stunTicks:state.stagger?1:0};
    for(const p of broken)if(p.bonus?.charges)p.charges=state.fresh?p.bonus.charges:0;
    totals.replaceChildren();status.replaceChildren();
    for(const [key,desc] of [['damage','Direct damage'],['pierce','Armour pierce'],['reduction','Damage from blows']]){
      const amount=partModifier(npc,plan,key);
      const sign=amount?key==='reduction'?'−':'+':'';
      add(totals,'dt',desc);add(totals,'dd',sign+amount+'%');
    }
    if(plan.parts[SOURCE].broken)add(status,'p',plan.parts[SOURCE].effect+' once.');
    for(const p of broken){
      if(p.bonus?.when||p.bonus?.charges){
        const on=bonusActive(npc,plan,p);
        const text=add(status,'p',(on?'Included':'Inactive')+' · '+p.bonus.text);
        text.classList.toggle('included',!!on);
      }
    }
  }
  function check(label,prop){
    const row=add(root,'label'),box=add(row,'input');
    box.type='checkbox';box.checked=state[prop];
    box.onchange=()=>{state[prop]=box.checked;calculate();};
    add(row,'span',label);
  }
  if(uses('hp')){
    const label=add(root,'label'),value=add(label,'span','Boss HP '+state.hp+'%');
    const slider=add(label,'input');
    slider.type='range';slider.min='1';slider.max='100';slider.step='1';slider.value=state.hp;
    slider.setAttribute('aria-label','Boss health for bonus calculation');
    slider.oninput=()=>{
      state.hp=Number(slider.value);
      value.textContent='Boss HP '+state.hp+'%';
      calculate();
    };
  }
  if(uses('distance'))check('Within one tile','close');
  if(uses('stagger'))check('Boss staggered','stagger');
  if(shield)check('Shield charges remaining','fresh');
  calculate();
}
