// Match dishes to actual customer objects. A touch that started on a guest
// who has since left can never be redirected to the next customer in line.
import { getItem } from '../data/items.js';
import { ORDER_BY_ID } from '../data/hawkering.js';
import { shortNumber } from '../core/utils.js';
import { TICK_MS } from '../config.js';
import { activityModel } from './activityModel.js';

const gallery=new WeakMap();
export function dishCard(game,id,host,size=96) {
  const view=game.camera?.view3d;
  if(!view?.portrait||!host||!ORDER_BY_ID[id])return;
  let cards=gallery.get(view);
  if(!cards)gallery.set(view,cards=new Map());
  const canvas=host.ownerDocument.createElement('canvas');
  canvas.className='dish-card';
  canvas.width=184;canvas.height=160;
  canvas.style.width=size+'px';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  let image=cards.get(id);
  if(!image) {
    if(!view.portrait(ctx,{subject:{type:'dish',id,still:true},time:0,yaw:-.333,tilt:.599}))return;
    // The gallery only retains the most frequent orders.
    image=host.ownerDocument.createElement('canvas');
    image.width=canvas.width;image.height=canvas.height;
    image.getContext('2d').drawImage(canvas,0,0);
    if(cards.size>19)cards.delete(cards.keys().next().value);
    cards.set(id,image);
  } else ctx.drawImage(image,0,0);
  host.replaceChildren(canvas);
  return canvas;
}

export function plateViewer(game,anchor){
  const view=game.camera?.view3d;
  if(!view?.portrait)return;
  const host=anchor.ownerDocument.createElement('div');
  host.className='hawker-dish';
  const pin=host.appendChild(anchor.ownerDocument.createElement('span'));
  host.hidden=true;
  anchor.after(host);
  let model;
  return (id,hideIfSame=false)=>{
    if(!id||hideIfSame&&!host.hidden&&id===model?.subject.id){
      host.hidden=true;
      model?.stop();
      model=null;
      return;
    }
    host.hidden=false;
    const subject={type:'dish',id,name:getItem(id).name};
    if(!model)model=activityModel(game,pin,subject,{width:414,height:315,yaw:-.318,tilt:.566,duration:14,interval:95,
      onStop:()=>{host.hidden=true;model=null;}});
    else if(id!==model.subject.id){
      model.update(subject);
      model.canvas.setAttribute('aria-label',subject.name+' in 3D. Drag to turn.');
    }
    if(!model)host.hidden=true;
    return model;
  };
}

function newButton(parent,cls,caption=''){
  const button=parent.ownerDocument.createElement('button');
  button.type='button';
  button.className=cls;
  button.textContent=caption;
  parent.append(button);
  return button;
}
const name=id=>getItem(id).name;
const seconds=n=>Math.ceil(n*TICK_MS/100)/10+'s';
const setText=(e,v)=>{if(e.textContent!==v)e.textContent=v;};

// The compact counter complements the detailed receipts. A single click
// chooses a tray. A second click or a deliberate drag completes a handoff.
export function servingBoard(game,before){
  if(!game.camera?.view3d?.portrait)return;
  const h=game.hawker,doc=before.ownerDocument;
  const board=doc.createElement('section');
  board.className='hawker-desk';
  board.hidden=true;
  board.innerHTML='<div class="desk-guests"></div><small class="desk-tip"></small>'
    +'<div class="desk-trays" aria-label="Select a dish"></div>'
    +'<div class="desk-bill" role="status"></div>';
  const [guests,hint,shelf,bill]=board.children;
  before.before(board);
  const seats=new Map(),trays=new Map();
  let selected,drag,until=0;
  const announce=message=>{bill.textContent=message;until=h.t+5;};
  function choose(id){
    selected=selected===id?null:id;
    highlight();
  }
  function highlight(){
    for(const [id,b] of trays)b.setAttribute('aria-pressed',String(id===selected));
    for(const [c,card] of seats){
      const match=c.order===selected;
      card.button.classList.toggle('match',match);
      if(card.model&&match!==card.model.subject.selected)card.model.update({selected:match},false);
    }
    setText(hint,selected?'Hand '+name(selected)+' to a highlighted customer':'Drag a dish to a customer, or tap the dish and then the customer.');
  }
  function handoff(c,id){
    if(!id){announce('Choose a dish below first.');return;}
    if(id!==c.order){announce(c.name+' wants '+name(c.order)+'.');return;}
    const i=h.queue.indexOf(c);
    if(i<0||!h.isOpen()||!h.obj||!game._isReached(h.obj,true)||game.tickCount-h.lastTick>2){
      announce('That order is no longer open.');return;
    }
    if(h.serveReady>h.t){announce('Ready in '+seconds(h.serveReady-h.t));return;}
    if(h.have(id)<c.qty){announce('Need '+c.qty+' × '+name(id));return;}
    const cost=h.price(id,c.qty),tip=h.tip(cost,c);
    // serve() returns whether another order is possible after this one.
    h.serve(i);
    if(!h.queue.includes(c)){
      selected=null;
      board.hidden=false;
      announce('Served '+c.name+' · '+shortNumber(cost+tip)+' coins including '+shortNumber(tip)+' tip');
      highlight();
    }
  }
  function seat(c){
    const b=newButton(guests,'desk-customer');
    b.innerHTML='<span class="desk-guest"><i></i></span><strong></strong><span></span><time></time><progress max="1"></progress>';
    const [art,guest,order,time,bar]=b.children;
    guest.textContent=(c.vip?'★ ':'')+c.name;
    order.textContent=c.qty+' × '+name(c.order);
    b.classList.toggle('vip',!!c.vip);
    b.onclick=e=>{e.stopPropagation();handoff(c,selected);};
    const model=activityModel(game,art.firstElementChild,{type:'guest',npcId:c.npcId,name:c.name,vip:c.vip,
      urgent:c.patience<c.max*.271,selected:false},{width:205,height:165,yaw:0,tilt:.127,rotate:false,duration:3.1,interval:113,
      onStop:()=>{art.hidden=true;}});
    if(!model)art.hidden=true;
    return {button:b,model,time,bar};
  }
  function finish(){
    if(!drag)return;
    drag.ghost?.remove();
    drag.observer?.disconnect();
    drag=null;
    for(const card of seats.values())card.button.classList.remove('over');
  }
  function hit(e){
    const at=doc.elementFromPoint(e.clientX,e.clientY);
    for(const [c,card] of seats)if(card.button.contains(at))return c;
  }
  function tray(id){
    const b=newButton(shelf,'desk-dish');
    const art=b.appendChild(doc.createElement('span'));
    dishCard(game,id,art,90);
    b.appendChild(doc.createElement('span')).textContent=name(id);
    b.appendChild(doc.createElement('small'));
    b.setAttribute('aria-pressed','false');
    let moved=false;
    b.onclick=e=>{e.stopPropagation();if(!moved||e.detail===0)choose(id);moved=false;};
    b.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      finish();
      moved=false;
      drag={id,pointer:e.pointerId,x:e.clientX,y:e.clientY};
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove=e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      if(!moved){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
        moved=true;
        selected=id;
        highlight();
        const ghost=doc.createElement('div');
        ghost.className='dish-drag';
        if(!dishCard(game,id,ghost,77))ghost.textContent=name(id);
        doc.body.append(ghost);
        drag.ghost=ghost;
        drag.observer=new MutationObserver(()=>{if(!b.isConnected)finish();});
        drag.observer.observe(doc.body,{childList:true,subtree:true});
      }
      drag.ghost.style.left=e.clientX+'px';
      drag.ghost.style.top=e.clientY+'px';
      drag.customer=hit(e);
      for(const [c,card] of seats)card.button.classList.toggle('over',c===drag.customer);
    };
    b.onpointerup=e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      const c=drag.customer;
      finish();
      if(moved&&c&&hit(e)===c)handoff(c,id);
    };
    b.onlostpointercapture=b.onpointercancel=finish;
    return b;
  }
  return (customers,cooldown)=>{
    if(!customers.length&&(!h.isOpen()||h.t>=until))bill.textContent='';
    board.hidden=!customers.length&&!bill.textContent;
    hint.hidden=guests.hidden=shelf.hidden=!customers.length;
    const ids=new Set(customers.map(c=>c.order));
    for(const [c,card] of seats)if(!customers.includes(c)){
      card.model?.stop();
      card.button.remove();seats.delete(c);
    }
    for(const [id,b] of trays)if(!ids.has(id)){
      if(drag?.id===id)finish();
      if(selected===id)selected=null;
      b.remove();trays.delete(id);
    }
    if(!customers.length)return;
    if(h.t>=until)bill.textContent='';
    for(const c of customers){
      if(!seats.has(c))seats.set(c,seat(c));
      const {button,model,time,bar}=seats.get(c);
      const p=c.patience/c.max,urgent=p<=.27;
      button.classList.toggle('urgent',urgent);
      if(model&&model.subject.urgent!==urgent)model.update({urgent});
      const left=seconds(c.patience),reward=h.tip(h.price(c.order,c.qty),c);
      setText(time,left+' · +'+shortNumber(reward)+' tip');
      bar.value=Math.max(0,p);
      bar.setAttribute('aria-label','Patience remaining for '+c.name);
    }
    for(const id of ids){
      if(!trays.has(id))trays.set(id,tray(id));
      const b=trays.get(id),n=h.have(id);
      b.disabled=n<=0;
      setText(b.lastElementChild,cooldown?'Wait '+seconds(cooldown):shortNumber(n)+' in stock');
    }
    highlight();
  };
}
