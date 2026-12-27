import { dragBasicTarget,lockedSkillAim } from '../arena/liveLock.js';
import { liveFocus,canLiveCast } from '../arena/liveCombat.js';
import { axes } from './pitch.js';

export const mapKeys=[
  {walk:['KeyW','KeyA','KeyS','KeyD'],move:['KeyQ','KeyE','KeyR','KeyF','KeyG','ShiftLeft']},
  {walk:['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'],move:['KeyJ','KeyK','KeyL','KeyI','KeyO','ShiftRight']},
];
export const padKeys=[0,2,1,3,5,4];
export const symbols=['A','X','B','Y','RB','LB'];
export const order=['Z','X','C','T','B','G'];
const zero=()=>({x:0,y:0});
const dir=(x,y)=>{
  const d=Math.hypot(x,y);
  return d>.001?{ax:x/d,ay:y/d}:null;
};
function stick(x,y,dead=.174) {
  const len=Math.hypot(x,y);
  if(len<dead)return zero();
  const gain=Math.min(1,(len-dead)/(1-dead))/len;
  return {x:x*gain,y:y*gain};
}
function fieldAim(cam,x,y){
  const v=axes(cam?.tall,x,y/(cam?-cam.up[2]:.512));
  return dir(v.x,v.y);
}
export function sticks(run,hud,toggle){
  const handles=run.locals.map((i,k)=>({
    i,k,keys:mapKeys[k],thumb:null,walk:zero(),pad:zero(),aim:null,drag:null,padHold:false,touchHold:false,
  }));
  const pressed=new Set(),last=new Map(),clear=[];
  let locked=true,arming=true;
  function listen(el,key,fn,options=true){
    el.addEventListener(key,fn,options);
    clear.push(()=>el.removeEventListener(key,fn,options));
  }
  function act(h,key,aim,opponent){
    if(!locked&&run.seats[h.i].skills[key])run.tap(h.i,key,aim,opponent);
  }
  function keyboard(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,select,textarea,[contenteditable]'))return;
    if(e.code==='Escape'||e.code==='Space'){
      if(locked&&e.code==='Space'&&e.target.closest?.('button'))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)toggle();return;
    }
    if(locked)return;
    for(const h of handles){
      if(!h.keys)continue;
      const j=h.keys.move.indexOf(e.code);
      if(j<0&&!h.keys.walk.includes(e.code))continue;
      e.preventDefault();e.stopImmediatePropagation();
      if(!pressed.has(e.code)&&!e.repeat){
        pressed.add(e.code);
        if(j>=0)act(h,order[j]);
      }
      return;
    }
  }
  listen(window,'keydown',keyboard);
  listen(window,'keyup',e=>pressed.delete(e.code));
  function claim(el,e){
    e.preventDefault();
    try{el.setPointerCapture(e.pointerId);}catch{/* Window also catches release and cancellation. */}
  }
  function track(h,e){
    const v=h.thumb;
    h.walk=stick((e.clientX-v.x)/v.r,(e.clientY-v.y)/v.r,.114);
    v.ball.style.transform='translate('+h.walk.x*v.r+'px,'+h.walk.y*v.r+'px)';
  }
  function preview(h,e){
    const d=h.drag;
    if(!d)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    const s=run.live,f=s.fighters[h.i];
    const cam=hud.camera();
    const len=Math.hypot(dx,dy);
    d.moved=d.moved||len>=13;
    d.cancel=d.moved&&len<10;
    d.el.classList.toggle('camp-cancel',d.cancel);
    d.el.classList.toggle('camp-dragging',d.moved&&!d.cancel);
    if(d.cancel){run.seats[h.i].preview=null;return;}
    d.choice=null;
    if(d.moved&&d.key==='Z'&&cam){
      const rect=hud.canvas.getBoundingClientRect();
      const screen=j=>{
        const p=s.fighters[j],spot=cam.screen(p.x,p.y,.88);
        return {x:rect.left+rect.width*spot.x/cam.width,y:rect.top+rect.height*spot.y/cam.height};
      };
      const picked=dragBasicTarget(s,h.i,s.now,{x:d.x,y:d.y,dx,dy,width:innerWidth,height:innerHeight},screen,d.prior);
      d.choice=d.prior=picked?.seat??null;
    }
    const rival=liveFocus(s,h.i),p=run.seats[h.i];
    const target=d.choice??p.lock;
    const snapped=target!=null&&lockedSkillAim(s,h.i,d.key,target);
    const fixed=d.moved?fieldAim(cam,dx,dy):null;
    const aim=d.choice!=null?snapped:fixed||snapped||rival&&dir(rival.x-f.x,rival.y-f.y);
    p.preview=aim?{key:d.key,aim}:null;d.aim=d.moved&&d.choice==null?fixed:null;
    if(d.moved)h.touchHold=false;
  }
  function letGo(h,fire){
    const d=h.drag;
    if(!d)return;
    if(fire&&!d.cancel&&!d.repeated&&(!d.moved||d.key!=='Z'||d.choice!=null))act(h,d.key,d.aim,d.choice);
    d.el.classList.remove('camp-cancel','camp-dragging','camp-hold');
    h.drag=null;h.touchHold=false;run.seats[h.i].preview=null;
  }
  function centre(h){
    if(h.thumb)h.thumb.ball.style.transform='';
    h.walk=zero();h.thumb=null;
  }
  for(const [k,row] of hud.rows.entries()){
    const h=handles[k],pad=row.pad;
    listen(pad,'pointerdown',e=>{
      if(e.button!==0||locked||h.thumb)return;
      claim(pad,e);
      const rect=pad.getBoundingClientRect();
      h.thumb={id:e.pointerId,x:rect.left+rect.width*.5,y:rect.top+rect.height*.5,r:rect.width*.345,ball:row.ball};
      track(h,e);
    });
    for(const {key,el} of row.actions){
      listen(el,'pointerdown',e=>{
        if(e.button!==0||locked)return;
        claim(el,e);
        if(key==='G'){act(h,key);return;}
        letGo(h,false);
        h.drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),el,key};
        el.classList.add('camp-hold');preview(h,e);
      });
      listen(el,'click',e=>{if(e.detail===0)act(h,key);});
    }
    listen(row.el,'contextmenu',e=>e.preventDefault());
  }
  listen(window,'pointermove',e=>{
    if(locked)return;
    for(const h of handles){
      if(h.thumb?.id===e.pointerId)track(h,e);
      else if(h.drag?.id===e.pointerId)preview(h,e);
    }
  });
  function up(e){
    for(const h of handles){
      if(h.thumb?.id===e.pointerId)centre(h);
      if(h.drag?.id===e.pointerId)letGo(h,e.type==='pointerup');
    }
  }
  listen(window,'pointerup',up);listen(window,'pointercancel',up);
  for(const row of hud.rows)listen(row.el,'lostpointercapture',up);
  function release(){
    for(const h of handles){
      centre(h);letGo(h,false);h.pad=zero();h.aim=null;h.padHold=false;
    }
    run.release();pressed.clear();last.clear();arming=true;
  }
  function poll(){
    let pads=[];
    try{pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected&&p.mapping==='standard');}
    catch{/* A standalone sandbox may not expose gamepads. */}
    for(const h of handles){
      const {k,i}=h,d=h.drag;
      if(!locked&&d?.key==='Z'&&!d.moved&&performance.now()-d.at>225){
        d.repeated=true;h.touchHold=true;
      }
      const pad=pads[(k+handles.length-run.config.first)%handles.length];
      h.pad=pad?stick(pad.axes[0]||0,pad.axes[1]||0):zero();
      const right=pad&&stick(pad.axes[2]||0,pad.axes[3]||0,.243);
      h.aim=right&&fieldAim(hud.camera(),right.x,right.y);
      for(const [j,n] of [...padKeys,9].entries()){
        const on=!!pad?.buttons[n]?.pressed;
        const id=k+'/'+n;
        if(!arming&&!last.get(id)&&on){
          if(n===9){last.set(id,true);toggle();return;}
          if(!locked)act(h,order[j],h.aim);
        }
        if(!j&&(!on||!arming&&!last.get(id)&&!locked))h.padHold=on;
        last.set(id,on);
      }
      const p=run.seats[i];
      if(!locked&&!d){
        p.preview=h.aim&&p.skills.Z?{key:'Z',aim:h.aim}:null;
      }
    }
    arming=false;
  }
  function inputs(i){
    const h=handles.find(h=>h.i===i);
    const count=j=>+!!(h.keys&&pressed.has(h.keys.walk[j]));
    const dx=count(3)-count(1),dy=count(2)-count(0);
    const manual=dx||dy?stick(dx,dy):h.thumb?h.walk:h.pad;
    const walk=axes(hud.camera()?.tall,manual.x,manual.y);
    const aim=run.seats[i].preview?.aim||h.aim;
    const hold=h.touchHold||h.padHold||!!(h.keys&&pressed.has(h.keys.move[0]));
    const held=!!(h.drag&&!h.touchHold);
    const auto=run.seats[i].auto;
    if(hold&&h.aim&&!held&&!run.seats[i].order&&canLiveCast(run.live.fighters[i],'Z',run.live.now))act(h,'Z',h.aim);
    return {...walk,hold,held,auto,aim};
  }
  return {inputs,poll,
    enabled(value){locked=!value;if(locked)release();},
    destroy(){release();clear.forEach(fn=>fn());},
  };
}
