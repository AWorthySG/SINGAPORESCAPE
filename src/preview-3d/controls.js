// One pointer taps or orbits. A second takes over the gesture completely,
// so lifting a finger after a pinch never sends the player across the map.
export function controls(canvas, camera, game, tap, help, openClasses) {
  const byId=id=>document.getElementById(id);
  const stick=byId('stick'), knob=byId('knob'), panel=byId('panel');
  const keys=new Set(), pointers=new Map();
  let stickId=null, joyX=0, joyZ=0;
  function releaseStick() {
    stickId=null; joyX=joyZ=0; knob.style.transform='';
  }
  function reset() {
    keys.clear(); pointers.clear(); releaseStick();
  }
  function move() {
    const x=joyX+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
    const z=joyZ+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
    const length=Math.max(1,Math.hypot(x,z));
    return camera.direction(x/length,z/length);
  }
  const act=()=>game.select(game.focus);
  const roll=()=>game.dodge(move());
  const home=()=>{ camera.reset(); camera.angle=0; };
  function bind(id,fn) {
    const b=byId(id);
    b.addEventListener('click',e=>{ if (e.detail) b.blur(); fn(); });
  }
  bind('act',act); bind('roll',roll); bind('swap',openClasses);
  bind('objective',()=>game.objective());
  bind('help',help); bind('centre',home);
  bind('closer',()=>camera.magnify(.83)); bind('farther',()=>camera.magnify(1.2));
  const shortcuts={e:act,' ':act,shift:roll,q:openClasses,p:()=>game.practice(),f:()=>game.drill.cycle(),r:home,'?':help,escape:()=>game.stop(),
    '+':()=>camera.magnify(.87), '=':()=>camera.magnify(.87), '-':()=>camera.magnify(1.15)};
  const motion=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','z','x']);
  window.addEventListener('keydown',e=>{
    if (panel.open || e.ctrlKey || e.altKey || e.metaKey) return;
    const key=e.key.toLowerCase();
    if (key===' ' && e.target.closest?.('button,a')) return;
    if (/^[1-6]$/.test(key)) { e.preventDefault(); if (!e.repeat) game.useSkill(Number(key)-1); }
    else if (motion.has(key)) { e.preventDefault(); keys.add(key); }
    else if (Object.hasOwn(shortcuts,key)) { e.preventDefault(); if (!e.repeat) shortcuts[key](); }
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',reset);

  function joystick(e) {
    if (stickId!==e.pointerId) return;
    const b=stick.getBoundingClientRect(), radius=b.width*.3;
    const dx=e.clientX-b.x-b.width/2, dz=e.clientY-b.y-b.height/2;
    const length=Math.max(radius,Math.hypot(dx,dz));
    joyX=dx/length; joyZ=dz/length;
    knob.style.transform='translate('+joyX*radius+'px,'+joyZ*radius+'px)';
  }
  stick.addEventListener('pointerdown',e=>{
    if (stickId!==null) return;
    stickId=e.pointerId; stick.setPointerCapture(stickId); joystick(e);
  });
  stick.addEventListener('pointermove',joystick);
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    stick.addEventListener(type,e=>{ if (e.pointerId===stickId) releaseStick(); });
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    camera.magnify(Math.exp(Math.sign(e.deltaY)*Math.min(.22,Math.abs(e.deltaY)*(e.deltaMode ? .04 : .0014))));
  },{passive:false});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,drag:e.button!==0});
    if (pointers.size>1) for (const p of pointers.values()) p.drag=true;
  });
  canvas.addEventListener('pointermove',e=>{
    const p=pointers.get(e.pointerId);
    if (!p) return;
    const x=e.clientX,y=e.clientY;
    if (Math.hypot(x-p.startX,y-p.startY)>6) p.drag=true;
    if (pointers.size===2) {
      const other=[...pointers.values()].find(o=>p!==o);
      camera.magnify(Math.max(8,Math.hypot(other.x-p.x,other.y-p.y))/Math.max(8,Math.hypot(other.x-x,other.y-y)));
    } else if (p.drag) camera.orbit(x-p.x,y-p.y);
    p.x=x; p.y=y;
  });
  canvas.addEventListener('pointerup',e=>{
    const p=pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (p && !p.drag) tap(e.clientX,e.clientY);
  });
  for (const type of ['pointercancel','lostpointercapture']) canvas.addEventListener(type,e=>pointers.delete(e.pointerId));
  return {
    reset,
    sample(dt) {
      camera.angle+=dt*1.85*(Number(keys.has('x'))-Number(keys.has('z')));
      return move();
    },
  };
}
