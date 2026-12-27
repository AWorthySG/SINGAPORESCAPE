import {postcardPoses} from './postcardPoses.js';

// The viewfinder handles its own gestures. A drag never selects a monster,
// accepts a journey or hands a stale tap back to the world after capture.
export function postcardCamera(photo) {
  const {game,el,canvas}=photo;
  const frame=el.querySelector('.pm-frame');
  const tools=document.createElement('div');
  tools.className='pm-framing pm-tools';
  tools.setAttribute('role','group');
  tools.setAttribute('aria-label','Postcard camera');
  el.appendChild(tools);
  const fingers=new Map();
  const active=()=>photo.state==='framing'&&!photo.capture&&game.camera?.view3d;
  const button=(name,label,action)=>{
    const b=document.createElement('button');
    b.className='pm-btn'; b.type='button'; b.title=label; b.textContent=name;
    b.setAttribute('aria-label',label);
    b.onclick=()=>{
      const view=active();
      if(view)action(view);
    };
    tools.appendChild(b);
    return b;
  };
  button('−','Zoom out',v=>v.magnify(1.176));
  button('+','Zoom in',v=>v.magnify(.85));
  button('Portrait','Turn towards your character',v=>{
    v.angle=v.still?.angle??v.face(); v.zoom=4.51; v.tilt=.149;
    v.changed();
  });
  const clear=button('Clear view','Show your character through nearby scenery',v=>{
    v.clearSight=!v.clearSight;
    label(v);
    v.changed();
  });
  function label(v){
    clear.setAttribute('aria-pressed',String(v.clearSight));
    clear.textContent=v.clearSight?'Clear view ✓':'Clear view';
  }
  button('Reset','Restore the angle from before the postcard',v=>{v.restore(v.postcard); label(v);});
  const poses=postcardPoses(photo,button,active);
  function measure(){
    const [a,b]=fingers.values();
    return b?{x:(b.x+a.x)/2,y:(b.y+a.y)/2,len:Math.max(16,Math.hypot(b.x-a.x,b.y-a.y))}:a;
  }
  let moved=false;
  frame.onpointerdown=e=>{
    if(!active()||e.button!==0||fingers.size>=2)return;
    moved=fingers.size>0;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    frame.setPointerCapture(e.pointerId);
  };
  frame.onpointermove=e=>{
    const v=active();
    if(!v||!fingers.has(e.pointerId))return;
    const a=measure();
    if(!moved&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<5)return;
    moved=true;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const b=measure();
    v.transform(b.x-a.x,b.y-a.y,b.len?a.len/b.len:1);
  };
  frame.onpointerup=e=>{
    const v=active();
    if(!fingers.delete(e.pointerId)||!v||moved)return;
    const rect=canvas.getBoundingClientRect();
    const tile=game.camera.screenToTile((e.clientX-rect.left)*v.width/rect.width,
      (e.clientY-rect.top)*v.height/rect.height,game.world.relief);
    game.walkOnTap(tile.x,tile.y,e.pointerType==='mouse');
  };
  frame.onlostpointercapture=frame.onpointercancel=e=>fingers.delete(e.pointerId);
  frame.addEventListener('wheel',e=>{
    const v=active();
    if(!v||e.ctrlKey||e.metaKey)return;
    e.preventDefault(); e.stopPropagation();
    v.magnify(Math.exp(Math.max(-.25,Math.min(.25,e.deltaY*(e.deltaMode?.04:.0016)))));
  },{passive:false});
  return {
    start() {
      const view=game.camera?.view3d;
      poses.close();
      if(view&&!view.postcard)view.postcard=view.snapshot();
      if(view)label(view);
      el.classList.toggle('pm-spatial',!!view);
      fingers.clear();
    },
    stop() {
      const view=game.camera?.view3d;
      poses.reset(view);
      if(view?.postcard) {
        const original=view.postcard; view.postcard=null;
        view.restore(original);
      }
      fingers.clear();
    }
  };
}
