import { applyStudies, colourStudy, removeStudy, studyCount } from '../preview-3d/models/atelier/pigment.js';
import { ROSTER } from '../preview-3d/classes.js';
import { el, key, note } from './library.js';
import { readStudies } from './study-files.js';

const names=new Map(ROSTER.map(job=>[job.id,job.name]));
const countLabel=n=>n+' '+(n===1?'class':'classes');
function swatches(root,inks){
  const samples=el(root,'span','dye-set');
  samples.setAttribute('aria-hidden','true');
  for(const c of inks)el(samples,'i').style.backgroundColor='#'+c.toString(16).padStart(6,'0');
}

export function paletteBox(root,api) {
  const {row}=api,id=row.id,card=colourStudy(id);
  const box=el(root,'details','card fabric');
  box.open=!!api.showPaint;
  box.ontoggle=()=>{if(box.isConnected)api.showPaint=box.open;};
  const title=el(box,'summary','','Paint from artwork');
  if(card)swatches(title,card.inks);
  el(box,'p','help','Choose a 3,584 × 2,016 class painting, a set of PNGs named by class, the class ZIP or an atelier palette. Only colours and brush texture stay in this browser.');
  el(box,'p','stat',studyCount()?countLabel(studyCount())+' painted'+(card?' · '+row.name+' included':''):'Class colours');
  const input=el(box,'input');
  input.type='file';input.multiple=true;
  input.accept='.png,.zip,.json,image/png,application/zip,application/json';
  input.hidden=true;
  const buttons=el(box,'div','pillset');
  key(buttons,'Choose artwork',()=>{input.value='';input.click();},undefined,'accent');
  const pending=el(box,'div','preview');
  const message=el(box,'p','help');
  message.setAttribute('role','status');
  const refresh=stored=>{
    note(stored?'Updated on this device':'Updated in this gallery only. Browser storage is unavailable.');
    api.showPaint=true;
    api.update();
  };
  if(card)key(buttons,'Reset '+row.name,()=>refresh(removeStudy(id)));
  if(studyCount()>1||studyCount()&&!card)key(buttons,'Reset all',()=>{
    pending.replaceChildren();
    message.textContent='Remove all imported colours on this device?';
    const row=el(pending,'div','pillset');
    key(row,'Remove colours',()=>refresh(removeStudy()));
    key(row,'Cancel',()=>{pending.replaceChildren();message.textContent='';});
  });
  input.onchange=async()=>{
    if(!input.files?.length)return;
    const controller=new AbortController();
    const requests=Array.from(input.files);
    buttons.hidden=true;
    pending.replaceChildren();
    key(pending,'Stop',()=>controller.abort());
    try{
      const {cards,skipped}=await readStudies(requests,id,(i,n,job)=>{
        if(!box.isConnected||!box.open)controller.abort();
        message.textContent='Sampling '+names.get(job)+' · '+i+' of '+n;
      },controller.signal);
      if(!box.isConnected||controller.signal.aborted)throw Error('Stopped. No changes applied.');
      const classes=Object.keys(cards),first=cards[id]?id:classes[0];
      pending.replaceChildren();
      const sample=el(pending,'p','stat',names.get(first));
      swatches(sample,cards[first].inks);
      const bar=el(pending,'div','pillset');
      key(bar,'Apply to '+countLabel(classes.length),()=>refresh(applyStudies(cards)),undefined,'accent');
      key(bar,'Cancel',()=>{pending.replaceChildren();message.textContent='';buttons.hidden=false;});
      message.textContent='Changes the 3D class fabric here and in your game. Equipped gear keeps its own finish.'+
        (skipped?' Skipped '+skipped+' unreadable or unmatched files.':'');
    }catch(e){
      pending.replaceChildren();buttons.hidden=false;
      message.textContent=e.name==='SyntaxError'?'Choose an atelier palette file.':e.message||'Could not read that artwork.';
    }finally{
      input.value='';
    }
  };
}
