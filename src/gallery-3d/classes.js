import { openLocalArena } from '../local-3d/arena.js';
import { openPartyPractice } from '../local-3d/party.js';
import { ELEMENTS, spellsFor } from '../data/magic.js';
import { partners, duoSteps } from '../arena/teamViews.js';
import { LINK_MS, RAID_BOSSES } from '../arena/islandRaid.js';
import { greetings } from '../preview-3d/models/greeting.js';
import { ITEMS } from '../data/items.js';
import { ammoKind, ofKind } from '../game/rounds.js';
import { sequenceSkills, beats } from '../preview-3d/awakening/timeline.js';
import { byKey,human } from './catalogue.js';
import { paletteBox } from './paint-box.js';
import { slots,optionsFor,dress } from './outfits.js';
import { el,key,image,option,save,read,note } from './library.js';

const looks=new Map();
export const savedKit=id=>looks.get(id)||read('outfit/'+id,null);
const poseNames={idle:'Stand',walk:'Walk',dodge:'Dodge',attack:'Attack',ride:'Drive',foot:'On foot'};
function actionButtons(root,api) {
  const {s,row,move}=api;
  const rider=['bus_captain','delivery_rider','grab_driver'].includes(row.id);
  const p=el(root,'div','pillset');
  for(const id of rider?['idle','ride','foot','attack']:['idle','walk','dodge','attack']){
    key(p,id==='ride'&&row.id==='delivery_rider'?'Ride':poseNames[id],()=>move(id),s.action===id);
  }
  const social=el(root,'div','pillset');
  for(const [name,tag] of Object.entries(greetings))key(social,tag,()=>move('greet/'+name),s.emote===name);
}
function effectKeys(root,api,path=false) {
  const {s,update}=api;
  const group=el(root,'div','pillset stage-row');
  if(!path){
    key(group,'Target',()=>{s.target=!s.target;update();},s.target);
    const extra={never_skip_leg_day:'Spend rest · 2 kicks',queue_marshal_b:'On the line · 3 sweeps',karung_guni_b:'2 scrap · 5 swings'};
    key(group,extra[s.action]||'Other swing',()=>{s.variant=1-s.variant;api.viewer.seek(0);update();},!!s.variant);
  }
  key(group,'Effects',()=>{s.effects=!s.effects;update();},s.effects);
}
function chooseAmmo(root,api){
  const {s,update}=api,weapon=s.clothes.weapon;
  const type=weapon&&ammoKind(weapon);
  if(!type)return;
  const options=[['',type==='arrow'?'Standard arrow':'Standard round']];
  for(const [id,item] of Object.entries(ITEMS))if(item.name&&ofKind(id,type))options.push([id,item.name]);
  if(options.length<2)return;
  const field=type==='arrow'?'ammo':'roundId';
  option(root,'Projectile',options,s[field]||'',id=>{s[field]=id||null;update();});
}
function classKit(root,api){
  const {s,row,update}=api;
  const id=row.id;
  el(root,'h2','',row.name+' wardrobe');
  actionButtons(root,api);
  const footer=el(root,'div','pillset');
  key(footer,'Keep look',()=>{
    looks.set(id,s.saved);
    const local=save('outfit/'+id,s.saved);
    note(row.name+' look saved'+(local?' on this device':' for this session'));
  },undefined,'accent');
  key(footer,'Restore look',()=>{dress(s,savedKit(id));update();});
  key(footer,'Class look',()=>{dress(s,null);update();});
  el(root,'p','help','Try compatible gear without level requirements. Keep one look per class on this device.');
  paletteBox(root,api);
  const active=api.slot||'weapon';
  const slotSet=el(root,'div','pillset');
  for(const [k,name] of Object.entries(slots)){
    key(slotSet,name,()=>{api.slot=k;update();},active===k);
  }
  const current=s.clothes[active];
  const group=el(root,'div','card');
  el(group,'strong','',current?ITEMS[current]?.name:slots[active]+' · Class look');
  const clear=el(group,'div','pillset');
  if(current)key(clear,'Inspect piece',()=>api.visit(byKey.get('armour/'+current)));
  key(clear,'Reset slot',()=>{
    dress(s,{...s.clothes,[active]:undefined});
    update();
  });
  if(active==='shield')key(clear,'Empty hand',()=>{dress(s,{...s.clothes,shield:null});update();});
  const find=el(root,'input');find.type='search';find.placeholder='Find '+slots[active].toLowerCase()+' gear';
  find.setAttribute('aria-label','Search compatible pieces for '+slots[active]);
  const pieces=el(root,'div','moves'),selected=el(root,'p','help');
  function showPage(page=0){
    const matches=optionsFor(s,active,find.value.trim().toLowerCase());
    pieces.replaceChildren();
    const count=18,begin=page*count;
    selected.textContent=matches.length?'Showing '+(begin+1)+'–'+Math.min(begin+count,matches.length)+' of '+matches.length:'No matching pieces for this class and slot.';
    if(matches.length>count) {
      const bar=el(pieces,'div','page');
      key(bar,'Prev',()=>showPage(page-1)).disabled=!page;
      key(bar,'Next',()=>showPage(page+1)).disabled=begin+count>=matches.length;
    }
    for(const item of matches.slice(begin,begin+count)){
      key(pieces,item.name,()=>{
        const next={...s.saved,[active]:item.id};
        dress(s,next);
        if(active==='weapon')s.ammo=s.roundId=null;
        api.viewer.request();
        group.querySelector('strong').textContent=item.name;
        for(const b of pieces.querySelectorAll('button[data-item]'))b.setAttribute('aria-pressed',String(b.dataset.item===item.id));
        clear.replaceChildren();
        key(clear,'Inspect piece',()=>api.visit(item));
        key(clear,'Reset slot',()=>{dress(s,{...s.clothes,[active]:undefined});update();});
        if(active==='shield')key(clear,'Empty hand',()=>{dress(s,{...s.clothes,shield:null});update();});
      },s.clothes[active]===item.id).dataset.item=item.id;
    }
  }
  find.oninput=()=>showPage();
  showPage();
}
function teamSkills(root,api){
  const {row,s,move,viewer}=api;
  const {boss,pair,steps,members}=s.duet;
  const cls=members[1].cls;
  const options=partners(row.id);
  const member=options.find(o=>o.id===cls);
  const names=[row.name,member.name];
  el(root,'h2','','Team skills');
  option(root,'Partner',options.map(o=>[o.id,(o.special?'★ ':'')+o.name+' · '+o.skill.name]),cls,id=>move('team/'+id+'/'+boss.id));
  option(root,'Raid boss',Object.values(RAID_BOSSES).map(b=>[b.id,b.name+' · '+b.difficulty]),boss.id,id=>move('team/'+cls+'/'+id));
  const card=el(root,'div','card');
  el(card,'strong','',(member.special?'★ ':'')+pair.name);
  el(card,'p','stat',pair.detail);
  el(card,'p','','Use Skill for both classes within '+LINK_MS/1000+' seconds. Either class can go first.');
  const order=el(root,'div','moves');
  for(const [i,step] of steps.entries()){
    const label=i===2?'Team bonus':names[i];
    const b=key(order,null,()=>viewer.seek(duoSteps[i]+[.567,.63,.869][i]),undefined,'btn-row');
    const text=el(b,'span','duo-name');
    el(text,'small','',label);
    el(text,'strong','',step.name);
    b.title=step.description||step.detail;
  }
  const group=el(root,'div','pillset');
  key(root,'Practise with this team',()=>openPartyPractice({
    viewer,ids:[row.id,cls],boss:boss.id,lookFor:savedKit,costumes:members,
  }),undefined,'accent wide');
  key(root,'Face off in Local Arena',()=>openLocalArena({
    viewer,ids:[row.id,cls],lookFor:savedKit,costumes:members,
  }),undefined,'wide');
  key(group,'Arrange party',()=>api.visit(byKey.get('hall/party'),[row.id,cls]));
  key(group,'Swap order',()=>api.visit(byKey.get('class/'+cls),'team/'+row.id+'/'+boss.id));
  key(group,'Replay',()=>viewer.preview());
  effectKeys(root,api,true);
  const notes=el(root,'div','card');
  el(notes,'strong','',boss.name);
  el(notes,'p','',boss.tactic);
  for(let i=0;i<2;i++){
    el(notes,'strong','',names[i]+' · '+steps[i].role);
    el(notes,'p','',steps[i].description);
  }
  el(root,'p','help','Stars mark a signature pairing. Use the slider to study the timing. Both characters wear your saved gallery outfits.');
}
function trainingLink(root,row,path){
  // The standalone gallery can be opened without a local game service.
  if(document.getElementById('album-art'))return;
  const label=path?'Practise this path':'Practise as '+row.name;
  const params=new URLSearchParams({class:row.id,practice:'1'});
  if(path)params.set('path',String(path.path));
  const buttons=el(root,'div','pillset');
  key(buttons,label,()=>location.assign('../preview-3d/?'+params),undefined,'accent');
}
export function classDetails(root,api){
  const {row,s,move,tab}=api;
  if(tab==='team'&&s.duet)return teamSkills(root,api);
  if(tab==='outfit')return classKit(root,api);
  if(tab==='paths'){
    el(root,'h2','','Specialisations');
    const choices=el(root,'div','pillset');
    for(const path of row.paths) {
      const b=key(choices,null,()=>move('path/'+path.path),s.path===path,'wide btn-row');
      el(b,'i','chip').style.background=path.colour;
      el(b,'span','',path.name);
    }
    const path=s.path||row.paths[0],skills=sequenceSkills(path);
    el(root,'h3','','Combo sequence');
    const steps=el(root,'div','moves');
    skills.forEach((a,i)=>{
      const b=key(steps,null,()=>{
        if(!s.path)move('path/'+path.path);
        api.viewer.seek(beats[i]+.006);
      },undefined,'btn-row');
      el(b,'b','',i+1);
      el(b,'span','',a.name);
    });
    const details=el(root,'div','card');
    el(details,'strong','',path.finisher);
    el(details,'p','stat',path.enhancedEffect);
    el(details,'p','','Passive bonus · '+path.talent);
    el(details,'p','','Combo bonus · '+path.effect);
    el(root,'p','help','Select a step to jump to it. The gallery slows the sequence so you can see each impact.');
    effectKeys(root,api,true);
    trainingLink(root,row,path);
    return;
  }
  el(root,'h2','',human(row.job.weapon)+' · '+row.group);
  actionButtons(root,api);
  trainingLink(root,row);
  if(row.job.style==='magic'){
    const spells=spellsFor(row.id),current=spells.find(sp=>sp.id===s.spell);
    option(root,'Preview spell',[['','Use skill default'],...spells.map(sp=>[sp.id,sp.name+' · Lv '+sp.level])],
      current?.id||'',value=>{
        s.spell=value;
        if(!s.move?.attack)move('attack');
        else {api.update();api.viewer.seek(0);}
      });
    if(current){
      const box=el(root,'div','card');
      const element=ELEMENTS[current.element];
      el(box,'strong','',current.name);
      if(element?.effect)el(box,'p','',element.effect);
      const costs=Object.entries(current.runes||{}).map(([id,n])=>n+' '+(ITEMS[id]?.name||human(id)));
      el(box,'p','stat',costs.length?'Per cast · '+costs.join(' · '):'No rune cost');
      el(box,'p','help','This preview spends no runes. Support skills keep their own effects.');
    }
  }
  el(root,'h3','','Skills');
  el(root,'p','key-guide','Practice uses 1 to 6. The keys on the right are the defaults in Adventure.');
  const options=el(root,'div','moves');
  for(const skill of row.job.skills) {
    const b=key(options,null,()=>move(skill.id),s.action===skill.id,'btn-row');
    image(b,'icons/ability-'+(skill.art||skill.id)+'.webp');
    const passive=skill.kind==='passive';
    el(b,'b','practice-key',passive?'∞':skill.slot);
    el(b,'span','',skill.name);
    // The combo book uses T internally. Adventure binds T to auto battle
    // and gives the class technique its own shortcut (normally Shift+Z).
    if(!passive)el(b,'kbd','field-key',skill.key);
    b.title=skill.fieldDesc;
    b.setAttribute('aria-label',skill.name+(passive?' · Passive':' · Practice '+skill.slot+' · Adventure '+skill.key));
  }
  const info=el(root,'div','card');
  if(s.emote){
    el(info,'strong','',greetings[s.emote]+' · Shared island');
    el(info,'p','','Use this greeting in the People tab when you meet someone. A driver steps out here for the portrait.');
  }else if(s.move){
    const a=s.move;
    el(info,'strong','',a.name);
    el(info,'p','stat',a.kind==='passive'?'Always active':[
      a.costSP?a.costSP+' SP':'',a.cooldown?a.cooldown+'s cooldown':'',a.cast?a.cast+'s cast':'',
    ].filter(Boolean).join(' · '));
    el(info,'p','',a.fieldDesc);
  }else{
    el(info,'strong','','Playing the '+row.name);
    el(info,'p','',row.note);
  }
  if(s.action==='attack'||s.move&&s.move.kind!=='passive'){
    effectKeys(root,api);
    chooseAmmo(root,api);
  }
  el(root,'p','help','Attack and skill previews loop independently of combat cooldowns. Try the Paths tab to chain moves.');
}
