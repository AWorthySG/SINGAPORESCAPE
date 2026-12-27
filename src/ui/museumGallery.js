import { getItem } from '../data/items.js';
import { DIG_SITE_BY_ID, RESTORE_INPUT } from '../data/archaeology.js';
import { museumSets } from '../game/archaeology.js';
import { gatheringTravel } from '../game/whatnext.js';
import { activityModel } from './activityModel.js';

export function museumGallery(ui,body,state) {
  const game=ui.game;
  if(!game.camera?.view3d?.portrait)return;
  const cards=body.querySelector('.mu-sets');
  const list=museumSets(game);
  if(!cards||!list.length)return;
  const gallery=body.ownerDocument.createElement('section');
  gallery.className='curator';
  gallery.innerHTML='<div class="curator-top"><button type="button" aria-label="Previous case">‹</button>'
    +'<select aria-label="Museum set"></select><button type="button" aria-label="Next case">›</button></div>'
    +'<div class="curator-scene"><span></span></div><div class="curator-shelf" role="group" aria-label="Choose a piece"></div>'
    +'<div class="curator-description"><h3></h3><p></p><small></small></div>'
    +'<div class="curator-actions"><button type="button" data-closeup></button><button type="button" data-site></button>'
    +'<button type="button" data-restore>Restore at bench</button></div><div role="status"></div>';
  cards.before(gallery);
  const [top,scene,shelf,description,tools,status]=gallery.children;
  const [prev,select,next]=top.children;
  const [inspect,dig,restore]=tools.children;
  const [name,story,siteName]=description.children;
  let model,press;
  if(state.set==null){
    const first=list.findIndex(s=>s.have.length);
    state.set=first<0?0:first;
    state.index=first<0?0:list[first].set.items.indexOf(list[first].have[0]);
    state.close=false;
  }
  list.forEach(({set,got},i)=>{
    const entry=select.appendChild(body.ownerDocument.createElement('option'));
    entry.value=i;
    entry.textContent=set.name+' · '+got.length+'/'+set.items.length;
  });
  const keys=Array.from({length:3},(_,i)=>{
    const b=shelf.appendChild(body.ownerDocument.createElement('button'));
    b.type='button';
    b.onclick=()=>{state.index=i;update();};
    return b;
  });
  function update(){
    const {set,got,have}=list[state.set],site=DIG_SITE_BY_ID[set.site];
    const r=site.relics[state.index];
    const count=game.inventory.count(r.encrusted);
    select.value=String(state.set);
    const given=set.items.map(id=>got.includes(id)),carried=set.items.map(id=>have.includes(id));
    const subject={type:'museum',name:r.name,items:set.items,focus:state.index,close:state.close,given,carried};
    if(!model)model=activityModel(game,scene.firstElementChild,subject,{width:760,height:382,yaw:-.334,tilt:.345,
      duration:14,interval:72,onStop:()=>{gallery.remove();}});
    else model.update(subject);
    if(!model){gallery.remove();return;}
    model.canvas.setAttribute('aria-label',r.name+'. Drag to rotate. Tap a piece, or select one below.');
    keys.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===state.index));
      const piece=site.relics[i];
      b.textContent=piece.name;
      const mark=b.appendChild(body.ownerDocument.createElement('small'));
      mark.textContent=given[i]?'On show':carried[i]?'In your bag':'Study copy';
      mark.className=given[i]?'given':carried[i]?'carried':'unknown';
    });
    name.textContent=r.name;
    story.textContent=r.examine;
    const found=given[state.index]?'On show':carried[state.index]?'Ready to donate':count?
      count+' encrusted in your bag':'Study copy';
    siteName.textContent=found+' · '+site.name+' · '+site.region+' · Dig at Lv '+site.level+' · Restore at Lv '+r.level;
    if(count)siteName.textContent+=' · Bring a brush and '+RESTORE_INPUT+' × '+getItem(site.gives).name+' ('+game.inventory.count(site.gives)+' in bag)';
    inspect.textContent=state.close?'View all three':'Inspect piece';
    dig.textContent='Go to dig site';
    restore.hidden=!count;
    restore.disabled=game.skills.level('archaeology')<r.level;
    if(!restore.hidden&&restore.disabled)restore.textContent='Restore at Lv '+r.level;
    else restore.textContent='Restore at bench';
    status.textContent='';
  }
  function change(i){
    state.set=(i+list.length)%list.length;
    state.close=false;state.index=0;
    update();
  }
  prev.onclick=()=>change(state.set-1);
  next.onclick=()=>change(state.set+1);
  select.onchange=()=>change(Number(select.value));
  inspect.onclick=()=>{state.close=!state.close;update();};
  gallery.onkeydown=ev=>{
    if(ev.target===select)return;
    if(ev.key==='PageUp'||ev.key==='PageDown'){
      ev.preventDefault();ev.stopPropagation();change(state.set+(ev.key==='PageUp'?-1:1));
    }
  };
  scene.addEventListener('pointerdown',e=>{press=e.button===0?{pointer:e.pointerId,x:e.clientX,y:e.clientY}:null;});
  scene.addEventListener('pointermove',e=>{
    if(press?.pointer===e.pointerId&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>7)press=null;
  });
  scene.addEventListener('pointercancel',()=>{press=null;});
  scene.addEventListener('pointerup',e=>{
    if(press?.pointer!==e.pointerId||!model)return;
    const distance=Math.hypot(press.x-e.clientX,press.y-e.clientY);
    press=null;
    if(distance>8)return;
    const canvas=model.canvas,rect=canvas.getBoundingClientRect(),scale=Math.min(rect.width/canvas.width,rect.height/canvas.height);
    if(!(scale>0))return;
    const u=.5+(e.clientX-rect.left-rect.width*.5)/(scale*canvas.width);
    const w=.5+(e.clientY-rect.top-rect.height*.5)/(scale*canvas.height);
    const slot=model.subject.hit?.(u,w);
    if(slot==null)return;
    if(state.index===slot)state.close=!state.close;
    state.index=slot;
    update();
  });
  function go(id){
    const modal=ui.modal;
    const nodes=game.world.objects.filter(o=>o.objId===id&&!o.depleted);
    const trip=gatheringTravel(game,nodes,{preferFastTravel:true});
    if(!trip||!game.goToObject(trip.goal,null,trip,{safe:true})){
      status.textContent='No safe route from here. Check the map or try again later.';
    }else if(ui.modal===modal)ui.closeModal();
  }
  dig.onclick=()=>go(list[state.set].set.site);
  restore.onclick=()=>go('restoration_bench');
  const close=body.ownerDocument.createElement('button');
  close.type='button';
  close.className='model-inspect';
  close.textContent='Close 3D view';
  gallery.append(close);
  let opener;
  close.onclick=()=>{
    gallery.remove();
    model?.stop();
    model=null;
    state.open=false;
    opener?.focus({preventScroll:true});
  };
  if(state.open)update();
  else gallery.remove();
  [...cards.children].forEach((card,i)=>{
    const b=body.ownerDocument.createElement('button');
    b.className='wm-go mu-look';b.type='button';b.textContent='View case in 3D';
    b.onclick=()=>{
      if(!cards.isConnected)return;
      cards.before(gallery);
      state.open=true;
      opener=b;
      change(i);
      if(!model){state.open=false;b.remove();return;}
      select.focus({preventScroll:true});
      gallery.scrollIntoView({block:'nearest'});
    };
    card.querySelector('.sgx-spot-txt')?.append(b);
  });
}
