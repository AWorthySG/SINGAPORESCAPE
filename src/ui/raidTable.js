import { motionOff } from './motion.js';
import { activityModel } from './activityModel.js';
import { raidBoard,boardPick,boardFace,refreshBoard,boardCondition,paintBoard } from './raidBoard.js';
import { goToRaidObjective,goToRaidFoe } from '../game/townRaid.js';
import { raidDefenceStatus } from '../game/raidDefence.js';
import { condition } from '../world-3d/ports/siege.js';
import { ITEMS } from '../data/items.js';

function append(root,tag,text,cls){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  root.append(el);return el;
}
function button(root,label,fn){
  const b=append(root,'button',label);b.type='button';b.onclick=fn;return b;
}
function label(t,copy){
  if(t.textContent!==copy)t.textContent=copy;
}
function cargo(row){
  const loot=row.loot;
  if(!loot)return row.note||'';
  const names=loot.goods.map(([id,n,extra])=>n+(extra?'–'+(n+1):'')+' × '+ITEMS[id].name);
  const [bonus,qty,extra]=loot.bonus;
  names.push(Math.round(100*loot.chance)+'% chance of '+qty+(extra?'–'+(qty+1):'')+' × '+ITEMS[bonus].name);
  return names.join(' · ');
}
function stateKey(row) {
  return row.site?condition(row.site.siege?.hp??100)+'/'+!!row.site.siege?.rebuilding:'';
}
export function tableOfStreets(ui,parent,place,buildings,tier,{raid=null,focus=null,pillage=true,attack}={}){
  const game=ui.game;
  if(!game.camera?.view3d?.portrait||!place||!buildings.size)return;
  const board=raidBoard(game.world,place,buildings,tier,raid,raid?game.player:null,pillage);
  if(!board?.selected)return;
  if(focus)board.selected=board.rows.find(r=>r.key===focus||r.id===focus)||board.selected;
  const box=append(parent,'details','','raid-table');
  const title=append(box,'summary','Street plan · 3D');
  const inside=append(box,'div','','rt-inner');
  const prompt=append(inside,'p',raid?'Select a marker to inspect it. The fight continues.':'Drag to turn the plan. Tap a marker to inspect it.');
  const shell=append(inside,'div','','rt-map'),placeholder=append(shell,'span');
  const caption=append(inside,'div','','rt-legend');
  const choices=append(inside,'div','','rt-chooser');
  const pick=append(choices,'select');
  pick.setAttribute('aria-label','Inspect a building or person in '+place.name);
  const tools=append(inside,'div','','rt-tools');
  const item=append(inside,'strong');
  const info=append(inside,'p','','rt-info');
  const goods=append(inside,'p','','rt-goods');
  let display,shape,selected,closed=false;
  const canUse=()=>box.open&&box.isConnected&&(!raid||game.townRaid===raid)&&
    !!game.camera?.view3d?.portrait&&box.getClientRects().length>0;
  function stop() {
    closed=true;display=null;box.remove();
  }
  function setFace(){
    shape=stateKey(board.selected);
    board.face=boardFace(board.selected);
    if(board.face)board.face.bounds=null;
  }
  function controls(){
    const r=board.selected;
    const face=!!board.face;
    close.disabled=face;
    close.setAttribute('aria-pressed',String(!face&&!!board.close));
    close.textContent=board.close?'Full plan':'Zoom in';
    inspect.disabled=!boardFace(r);
    inspect.textContent=face?'Back to plan':'Inspect model';
    replay.hidden=!!raid||!r.site||motionOff(game,true);
    replay.setAttribute('aria-pressed',String(!!board.face?.replay));
    replay.textContent=board.face?.replay?'Stop preview':'Preview damage';
    caption.hidden=face;
    label(prompt,face?'Drag to turn the model.':raid?'Tap a marker to inspect. The fight continues.':'Drag to turn the plan. Tap a marker to inspect.');
    if(board.face?.replay)label(prompt,'Preview only · Damage and five minutes of repairs shown in seconds.');
    label(item,r.name);
    label(goods,cargo(r));goods.hidden=!goods.textContent;
    pick.value=r.key;
  }
  function select(r) {
    if(!r||r.gone||r.kind==='player')return;
    board.selected=r;
    if(board.face){setFace();display?.update({},true);}
    controls();refresh(true);
  }
  function step(dir){
    const ordered=board.rows.filter(r=>!r.gone&&r.kind!=='player');
    if(!ordered.length)return;
    const i=ordered.indexOf(board.selected);
    select(ordered[(i+dir+ordered.length)%ordered.length]);
  }
  const prev=button(choices,'‹',()=>step(-1));prev.setAttribute('aria-label','Previous marker');
  choices.prepend(prev);
  const next=button(choices,'›',()=>step(1));next.setAttribute('aria-label','Next marker');
  pick.onchange=()=>select(board.rows.find(r=>r.key===pick.value));
  const close=button(tools,'Zoom in',()=>{board.close=!board.close;controls();refresh(true);});
  const inspect=button(tools,'Inspect model',()=>{
    if(board.face)board.face=null;
    else setFace();
    display?.orbit?.face(board.face?-.393:0);display?.update({},true);controls();refresh(true);
  });
  const replay=button(tools,'Preview damage',()=>{
    const play=!board.face?.replay;
    setFace();
    board.face.replay=play;
    display?.orbit?.face(-.393);
    display?.update({},true);
    controls();refresh(true);
  });
  function order(){
    const r=board.selected,n=r.actor;
    if(!raid||game.townRaid!==raid||raid.paid||r.gone)return;
    if(r.kind==='objective'){
      if(n===raid.objective&&goToRaidObjective(game))ui.closeModal();
    }else if(r.kind==='foe'){
      if(n===raid.foe&&goToRaidFoe(game))ui.closeModal();
    }else if(n?.alive&&n.hp>0&&(!r.site||r.site.siege?.target===n))attack?.(n);
  }
  const engage=button(inside,'Attack',order);
  engage.className='rt-engage';engage.hidden=!raid;
  caption.textContent=(raid?'Mint · You   ':'')+'Gold · Buildings   '+(pillage?'Orange · Guards   ':'')+
    (raid&&pillage?'Lilac · Residents   Red · Enemies   ':'')+'Green · Objective';
  function refresh(redraw=false){
    if(closed||!canUse())return;
    refreshBoard(board);
    if(!display){
      display=activityModel(game,placeholder,board,{
        width:928,height:584,yaw:0,tilt:.969,duration:()=>board.face?.replay?5.48:board.face&&!raid?4:0,
        onDraw:(s,canvas)=>paintBoard(s,canvas.getContext('2d'),canvas.width,canvas.height),
        onStop:stop,
      });
      if(!display)return stop();
      const {canvas}=display;
      let tap=null;
      canvas.addEventListener('pointerdown',e=>{tap={x:e.clientX,y:e.clientY,id:e.pointerId};});
      canvas.addEventListener('pointerup',e=>{
        if(!tap||e.pointerId!==tap.id||Math.hypot(tap.x-e.clientX,tap.y-e.clientY)>5)return;
        const b=canvas.getBoundingClientRect();
        const r=boardPick(board,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,b.width,b.height);
        if(r)select(r);
      });
      controls();
    }
    const rows=board.rows.filter(r=>r.kind!=='player'&&(!r.gone||r===board.selected));
    const keys=rows.map(r=>r.key).join('/');
    if(keys!==selected){
      selected=keys;
      pick.replaceChildren(...rows.map(r=>new Option(r.name,r.key)));
      pick.value=board.selected.key;
    }
    const r=board.selected;
    const state=boardCondition(r);
    if(board.face&&shape!==stateKey(r))setFace();
    let line=state;
    if(raid){
      const {seconds,incoming}=raidDefenceStatus(game,raid);
      const tiles=Math.ceil(Math.max(Math.abs(game.player.x-r.x),Math.abs(game.player.y-r.z)));
      line+=' · '+tiles+' '+(tiles===1?'tile':'tiles');
      if(incoming)line+=' · '+incoming+' incoming'+(seconds?' in '+seconds+'s':'');
      const can=r.kind==='objective'?r.actor===raid.objective&&!r.actor.done:r.actor?.alive&&r.actor.hp>0;
      engage.disabled=raid.paid||r.gone||!can;
      label(engage,engage.disabled?'Unavailable':r.kind==='objective'?'Walk to '+r.name:'Attack '+r.name);
      label(title,'Street plan · '+raid.razed+'/'+buildings.size+' razed');
    }
    label(info,line);
    if(redraw||raid)display.update({},false);
  }
  box.addEventListener('toggle',()=>refresh(true));
  const plan=parent.closest('details.oa-plan');
  if(plan)plan.ontoggle=()=>refresh(true);
  box.open=true;
  return refresh;
}
