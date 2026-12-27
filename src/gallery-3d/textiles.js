import {CLASSES} from '../data/classRoster.js';
import {TEXTILE_METHODS} from '../data/textiles.js';
import {ITEMS} from '../data/items.js';
import {key,option,el} from './library.js';
import {byKey} from './catalogue.js';
import {dress} from './outfits.js';

const wearers=CLASSES.map(c=>[c.id,c.name]).sort((a,b)=>a[1].localeCompare(b[1]));
const methods=new Map(TEXTILE_METHODS.map(m=>[m.id,m]));

export function fabric(root,api,lookFor){
  const {s,viewer,update}=api;
  const e=s.entry,n=s.steps.length;
  function fit(id){
    s.artist=api.wearer=id;
    s.kit=dress({classId:id},lookFor(id)).kit;
  }
  function start(mode){
    if(mode==='wear')fit(api.wearer||api.classId);
    s.mode=mode;
    s.completed=0;
    s.hint='';
    s.bounds=null;
    s.period=mode==='demo'?n*1.218:mode==='studio'?45:5.5;
    viewer.reset();viewer.preview(mode==='demo'?.733:0);update();
  }
  const bar=el(root,'div','pillset');
  for(const [id,label] of [['cloth','Design'],['demo','Watch'],['studio','Make'],['wear','Try on']]){
    if(id==='wear'&&!e.dye)continue;
    key(bar,label,()=>start(id),s.mode===id);
  }
  if(s.mode==='wear'){
    option(root,'Wearer',wearers,s.artist,id=>{fit(id);update();});
    el(root,'p','','Drag to see the knot at the back. The scarf sits over this class’s gallery outfit.');
  }else if(s.mode==='demo'){
    s.techniques=s.steps.map(step=>methods.get(step.method).name);
    el(root,'p','','Pick a step to pause on the technique.');
    s.steps.forEach(({method},i)=>key(root,(i+1)+' · '+methods.get(method).name,()=>viewer.freeze((i+.624)*1.218),undefined,'wide'));
  }else if(s.mode==='studio'){
    const card=el(root,'div','card');
    card.setAttribute('aria-live','polite');
    if(s.completed===n){
      el(card,'strong','','Finished · '+e.name);
      key(card,'Make again',()=>start('studio'),undefined,'wide');
    }else{
      const step=s.steps[s.completed];
      el(card,'strong','','Step '+(s.completed+1)+' / '+n);
      el(card,'p','',step.clue);
      if(s.hint)el(card,'p','stat',s.hint);
      for(const m of TEXTILE_METHODS)key(card,m.name,()=>{
        if(m.id===step.method){
          s.completed++;
          s.hint='';
          viewer.preview(1.077);
        }else s.hint=m.use+' Try another tool.';
        update();
      },undefined,'wide');
    }
    el(root,'p','','Practise here for free. Print at a loom in Adventure to earn XP and keep the piece.');
  }
  const card=el(root,'div','card');
  el(card,'strong','','Textile Arts · Level '+e.level);
  const dyes=e.dye?[[e.dye,1]]:e.dyes;
  el(card,'p','',e.free?'Free sampler at the market':(e.dye?'At either loom':'In Chinatown')+' · '+(e.coins??8)+' coins');
  for(const [id,amount] of dyes){
    const item=byKey.get('stock/'+id);
    const text=amount+' × '+(item?.name||ITEMS[id]?.name||id);
    if(item)key(card,text,()=>api.visit(item),undefined,'wide');
    else el(card,'p','',text);
  }
  if(!e.dye)el(card,'p','','Display a finished hanging at your home in Kranji.');
  const prize=byKey.get('armour/'+e.reward)||byKey.get('stock/'+e.reward);
  if(prize)key(card,'Order reward · '+prize.name,()=>api.visit(prize),undefined,'wide');
}
