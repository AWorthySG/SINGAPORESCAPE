import { breakPreview } from '../ui/breakPreview.js';
import { el, image, key, option, note } from './library.js';
import { byKey, collections } from './catalogue.js';
import { ITEMS } from '../data/items.js';
import { partInfo } from '../game/bossPartInfo.js';
import { pointAt, changeBreak, pairCaption, breakLabel } from '../ui/bossStudy.js';
import { FOLLOW_MS, FOLLOW_BOOST } from '../game/bossPartRules.js';

const num=n=>n.toLocaleString('en-SG');
const beats=[['Wind-up',.641],['Strike',1.38],['Recovery',1.928]];
export function strikeLabel(t){
  const age=t%2.4;
  return age<.408?'Ready':age<.888?'Wind-up':age<1.195?'Approach':age<1.535?'Strike':'Recovery';
}

// An independent drawing area keeps the portrait alongside the model in
// exported pictures without stretching or covering a moving target.
export function portraitPane(ctx,s,w,h) {
  const image=s.painting;
  if(!s.compare||!image?.naturalWidth)return 0;
  const left=Math.max(1,Math.round(w*.424));
  const fit=Math.min(.888*left/image.naturalWidth,h*.797/image.naturalHeight);
  const iw=fit*image.naturalWidth,ih=fit*image.naturalHeight;
  ctx.save();
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#fff7e3');gradient.addColorStop(1,'#f5ddaa');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,left,h);
  ctx.drawImage(image,(left-iw)/2,(h-ih)/2,iw,ih);
  ctx.fillStyle='#143e48';ctx.fillRect(left-Math.max(1,left*.007),0,Math.max(1,left*.007),h);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 '+Math.max(9,Math.min(h*.044,left*.084))+'px Nunito, sans-serif';
  ctx.fillText(s.parts?'Original portrait':'Species artwork',left*.5,h*.93,left*.934);
  ctx.restore();
  return left;
}
export function specimen(root,api){
  const {s,row,viewer,update}=api;
  if(row.lineage){
    const group=collections.get(row.section).filter(r=>r.lineage===row.lineage);
    if(group.length>1){
      const entries=group.sort((a,b)=>a.level-b.level).map(r=>[r.key,r.name+' · Lv '+num(r.level)]);
      option(root,'Related forms',entries,row.key,key=>api.visit(byKey.get(key),{mode:s.mode,compare:s.compare,related:true}));
    }
  }
  const row1=el(root,'div','pillset');
  const art=row.reference||row.portrait;
  if(art&&!s.missingPicture){
    key(row1,'Compare artwork',()=>{
      s.compare=!s.compare;
      update();
    },!!s.compare);
    if(s.compare&&!s.painting){
      s.painting=image(document.createElement('div'),art);
      s.painting.onload=viewer.request;
      s.painting.onerror=()=>{
        s.compare=false;
        s.missingPicture=true;
        if(s===viewer.current()){
          note('The original painting is unavailable here.');
          update();
        }
      };
    }
  }
  if(s.parts)key(row1,s.hideTargets?'Show markers':'Hide markers',()=>{s.hideTargets=!s.hideTargets;update();},!s.hideTargets);
  const row2=el(root,'div','pillset');
  for(const [name,at] of beats)key(row2,name,()=>{
    s.mode='attack';viewer.freeze(at);update();
  });
}
export function encounter(root,api) {
  const {s,row,update,viewer}=api;
  s.rules??=partInfo(row.id,row.def);
  const {parts,limit}=s.rules;
  specimen(root,api);
  el(root,'h3','','Weak points · '+s.breaks.length+' / '+limit+' broken');
  const targets=el(root,'div','moves weak-points');
  parts.forEach((p,index)=>{
    const b=key(targets,null,()=>{pointAt(s,index);update();},s.part===index,'btn-row');
    el(b,'b','',index+1);
    const copy=el(b,'span','',p.name);
    el(copy,'small','',s.breaks.includes(index)?'Broken':Math.round(100*p.fraction)+'% of boss HP');
  });
  const hint=s.part<0?'Tap a marker on the model or choose a part. Break two parts to see a combined effect.':null;
  if(hint)el(root,'p','help',hint);
  else{
    const p=parts[s.part];
    const card=el(root,'div','card weak-point');
    el(card,'strong','',p.name+' · '+(s.break?'Broken':'Intact'));
    if(!s.break)el(card,'p','','On its own · '+p.effect);
    if(!s.break&&p.bonus)el(card,'p','stat',p.bonus.text);
    if(Number.isFinite(p.need))el(card,'p','',num(p.need)+' part damage at base health.');
    const controls=el(card,'div','pillset');
    const toggle=key(controls,breakLabel(s),()=>{changeBreak(s);update();},s.break,'wide');
    toggle.disabled=!s.break&&s.breaks.length>=limit;
    if(s.breaks.length)key(controls,'Restore all',()=>{s.breaks=[];s.situation=null;pointAt(s,s.part);update();});
    key(controls,'Whole boss',()=>{pointAt(s,-1);update();});
    const reward=ITEMS[p.item];
    if(reward){
      const link=byKey.get('stock/'+p.item)||byKey.get('armour/'+p.item);
      if(link)key(controls,'Drop · '+reward.name,()=>api.visit(link),undefined,'wide');
      else el(card,'p','',reward.name+' drops on defeat.');
    }
  }
  if(s.breaks.length)breakPreview(el(root,'section','model-break-summary'),s);
  const pair=pairCaption(s);
  if(pair){
    const reward=el(root,'div','card break-combo');
    el(reward,'strong','',pair);
    el(reward,'p','','Restore a part to try a different pair.');
  }else if(s.breaks.length===1){
    el(root,'p','help','During a fight, aim for a second part within '+(FOLLOW_MS/1000)+'s for ×'+FOLLOW_BOOST+' part damage.');
  }
  if(s.phases?.length){
    const choices=s.phases.map((phase,i)=>[i,phase.at+'% · '+phase.name]);
    option(root,'Fight phase',choices,s.phase,value=>{
      s.phase=Number(value);if(s.situation)s.situation.hp=s.phases[s.phase].at;s.mode='attack';viewer.seek(.641);update();
    });
    const active=s.phases[s.phase],card=el(root,'div','card');
    el(card,'strong','',active.ability?.name||active.name);
    if(active.hint)el(card,'p','',active.hint);
    if(active.ability?.desc)el(card,'p','help',active.ability.desc);
  }else if(row.def.ability?.name){
    const card=el(root,'div','card');
    el(card,'strong','',row.def.ability.name);
    if(row.def.ability.desc)el(card,'p','',row.def.ability.desc);
  }
  const status=el(root,'p','help');
  status.textContent='These previews leave your character, loot and current fights unchanged.';
}
