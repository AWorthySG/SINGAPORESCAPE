// Ask the active scene for a display type. Opening a 2D item page must not
// fetch the mesh library or initialise a WebGL context.
import {getItem} from '../data/items.js';
import {tackleForItem} from '../data/fishingWaters.js';
import {lureCondition} from '../game/lureWear.js';
import {showModel} from './modelViewer.js';

export function showItemModel(anchor,game,id,opts={}){
  const type=game.camera?.view3d?.itemType?.(id);
  if(!anchor||!type)return;
  const item=getItem(id),name=item.name;
  if(type==='bycatch')return showModel(anchor,game,{type,id,name},
    {angle:-.333,tilt:.202,animate:true,caption:name+' · Drag to rotate'});
  if(type==='catch'){
    const ray=/ray|crab|lobster/.test(id);
    return showModel(anchor,game,{type,id,name},{angle:ray?-.392:-1.221,tilt:ray?.748:.204,
      animate:true,caption:name+' · Drag to rotate'});
  }
  const rig=tackleForItem(id);
  const wear=rig&&lureCondition(game,rig);
  const damage=wear?.grade||0;
  const captions=damage?{current:wear.damage,fresh:'New lure'}:null;
  const modes=damage?[['current','Current'],['fresh','As new']]:null;
  const caption=opts.caption||captions?.current||name+' · Drag to rotate';
  const subject={type,id,name,mode:'current',damage,captions,modes,...opts.subject};
  return showModel(anchor,game,subject,{angle:rig?.076:-.437,tilt:rig?.19:.328,caption});
}

// Show the harvest and the place to obtain it in the same space. Unmount
// the previous model, so an animated fishing spot never keeps drawing behind it.
export function chooseItemModel(anchor,game,id,source){
  if(!game.camera?.view3d?.itemType?.(id))return source(anchor);
  const bar=document.createElement('div');
  bar.className='model-switch';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','3D view');
  anchor.after(bar);
  let viewer,index=-1;
  const views=[['Source',source],['Item',after=>showItemModel(after,game,id)]];
  function show(i){
    if(index===i)return;
    const next=views[i][1](bar);
    if(!next)return;
    viewer?.root.remove();
    viewer=next;
    index=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===index));
  }
  const buttons=views.map(([label],i)=>{
    const b=document.createElement('button');
    b.textContent=label;b.type='button';b.onclick=()=>show(i);
    bar.append(b);
    return b;
  });
  show(0);
  if(!viewer){
    bar.remove();
    return showItemModel(anchor,game,id);
  }
  return viewer;
}
