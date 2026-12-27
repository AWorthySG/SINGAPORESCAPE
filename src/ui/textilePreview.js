import {PATTERNS} from '../data/islandlife.js';
import {TEXTILE_PROJECTS,TEXTILE_SWATCHES} from '../data/textiles.js';
import {showModel} from './modelViewer.js';
import {activityModel} from './activityModel.js';

export function clothStudio(body,game,attempt,id,finished){
  if(!game.camera?.view3d?.portrait)return;
  if(attempt){
    const {entry,steps,values}=attempt;
    const heading=body.querySelector('.island-challenge h3');
    if(!heading)return;
    const stub=document.createElement('span');
    heading.after(stub);
    activityModel(game,stub,{name:entry.name,type:'textile',entry,mode:'studio',steps,completed:values.length},
      {width:462,height:352,duration:values.length?1.38:0,yaw:-.209,tilt:.147});
    return;
  }
  if(!id)return;
  const row=body.querySelector('[data-island="cloth:'+id+'"]')?.closest('.island-row');
  const entry=PATTERNS.find(p=>p.id===id)||TEXTILE_PROJECTS.find(p=>p.id===id);
  if(!entry||!row)return;
  const steps=entry.steps||[TEXTILE_SWATCHES[id]];
  const modes=[['cloth','Design'],['demo','Watch']];
  if(entry.dye)modes.push(['wear','Try on']);
  const mode=finished&&entry.dye?'wear':'cloth';
  const captions={cloth:entry.name+' · Drag to rotate',demo:steps.length+' printing '+(steps.length===1?'step':'steps')+' · Demonstration',
    wear:entry.name+' · '+(game.islandLife?.scarf===id?'Wearing now':'Preview only')};
  return showModel(row,game,{name:entry.name,type:'textile',entry,mode,modes,steps,captions},
    {animate:true,caption:captions[mode],angle:-.244,tilt:.143});
}
