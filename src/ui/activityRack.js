// The screen is redrawn by the normal skill events, including every pause
// and gust. Move the same figure back into the panel so the player's angle,
// species selection and animation clock survive these updates.
import { activityModel } from './activityModel.js';

export function activityRack(game) {
  let frame,model,select,caption,action,previous,next,pin,area,context,origin,gesture;
  const chosen=new Map();
  function dispose(){
    model?.stop();
    frame?.remove();
    model=frame=origin=null;
  }
  function init(body) {
    const doc=body.ownerDocument;
    frame=doc.createElement('figure');
    frame.className='life-model';
    frame.innerHTML='<div class="life-model-nav"><button type="button" aria-label="Previous">‹</button>'
      +'<select aria-label="Choose a model"></select><button type="button" aria-label="Next">›</button></div>'
      +'<div class="life-model-art"><span></span></div>'
      +'<figcaption aria-live="polite"></figcaption><button type="button" class="wm-go life-model-action"></button>';
    area=frame.querySelector('.life-model-art');
    pin=area.firstElementChild;
    caption=frame.querySelector('figcaption');
    action=frame.lastElementChild;
    [previous,select,next]=frame.firstElementChild.children;
    previous.onclick=()=>move(-1);
    next.onclick=()=>move(1);
    select.onchange=()=>move(0);
    frame.onclick=e=>e.stopPropagation();
    action.onclick=()=>context.current?.run?.();
    area.addEventListener('pointerdown',e=>{
      if(e.button===0)gesture={id:e.pointerId,x:e.clientX,y:e.clientY,entry:context.current};
    });
    area.addEventListener('pointermove',e=>{
      if(e.pointerId===gesture?.id&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7)gesture=null;
    });
    area.addEventListener('pointerup',e=>{
      const tapped=e.pointerId===gesture?.id&&gesture?.entry?.tap&&gesture.entry.key===context.current.key
        &&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<8;
      gesture=null;
      if(tapped&&context.current.tap)action.click();
    });
    area.addEventListener('pointercancel',()=>{gesture=null;});
    area.addEventListener('keydown',e=>{
      if((e.key===' '||e.key==='Enter')&&context.current.tap){
        e.preventDefault();e.stopPropagation();action.click();
      }
    });
  }
  function move(dir) {
    const {items,tab}=context;
    const index=(select.selectedIndex+dir+items.length)%items.length;
    chosen.set(tab,String(items[index].key));
    refresh();
  }
  function refresh(){
    const {items,tab,preferred,options}=context;
    const pick=chosen.get(tab)??String(preferred);
    const entry=items.find(o=>String(o.key)===pick)||items[0];
    context.current=entry;
    select.value=String(entry.key);
    caption.textContent=entry.hint||'Drag to turn';
    const active=!!entry.run;
    action.disabled=!active;
    action.hidden=!entry.label||!!entry.tap;
    action.textContent=entry.label||'';
    frame.classList.toggle('live',!!entry.tap&&active);
    const s=entry.subject;
    const token=s.type+'/'+s.id+'/'+tab+'/'+entry.key;
    frame.dataset.model=s.type;
    if(!model){
      model=activityModel(game,pin,{...s,name:entry.name},{
        width:582,height:305,interval:58,duration:36,...options,
        onStop:()=>{frame?.remove();model=null;}
      });
      if(!model){dispose();return;}
    }else{
      model.update({...s,name:entry.name},origin!==token);
    }
    origin=token;
    const canvas=model.canvas;
    canvas.setAttribute('aria-label',entry.name+' in 3D. Drag to turn.'+(entry.tap?' Tap or press Enter to '+entry.label+'.':''));
  }
  let focus,button,tabKey,expanded=false;
  function display(){
    button.setAttribute('aria-expanded',String(expanded));
    button.textContent=expanded?'Close 3D view':'Inspect in 3D';
    if(!expanded){dispose();return;}
    if(!frame)init(button);
    button.after(frame);
    const {items}=context;
    if(select.options.length!==items.length||items.some((item,i)=>select.options[i].value!==String(item.key)||select.options[i].textContent!==item.name)){
      const entries=items.map(item=>{
        const opt=button.ownerDocument.createElement('option');
        opt.value=String(item.key);
        opt.textContent=item.name;
        return opt;
      });
      select.replaceChildren(...entries);
    }
    previous.hidden=next.hidden=select.disabled=items.length===1;
    refresh();
  }
  const mount=(body,tab,items,preferred,options={})=>{
    if(!game.camera?.view3d?.portrait||!items?.length){button?.remove();dispose();return;}
    const parent=body.querySelector('.home-body');
    if(!parent){dispose();return;}
    if(!button){
      button=body.ownerDocument.createElement('button');
      button.className='model-inspect';
      button.type='button';
      button.onclick=e=>{e.stopPropagation();expanded=!expanded;display();};
    }
    if(tab!==tabKey){
      tabKey=tab;
      // Keep the on-screen controls of an active flight or training session.
      expanded=tab==='in-air'||tab==='session';
    }
    context={tab,items,preferred,options};
    const after=options.after?parent.querySelector(options.after):null;
    if(after)after.after(button);
    else parent.prepend(button);
    display();
    if(focus&&(focus===button||frame?.contains(focus))&&!focus.hidden&&!focus.disabled)focus.focus({preventScroll:true});
    focus=null;
  };
  mount.remember=()=>{
    const active=button?.ownerDocument?.activeElement;
    focus=(frame?.contains(active)||active===button)?active:null;
  };
  return mount;
}
