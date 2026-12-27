import { browserEdition } from '../core/privateEdition.js';

// Keep the main game alive during a view change. No navigation, save write,
// extra simulation clock or second input surface is involved.
export function installWorldView(renderer,ui,movepad,redraw) {
  const {game}=renderer;
  const launcher=document.getElementById('view-3d'), menu=document.getElementById('view-actions');
  const orbit=document.getElementById('view-orbit'), switcher=document.getElementById('view-switch');
  const key='aw-adventure-view', cameraKey='aw-adventure-camera';
  const presets=menu.querySelectorAll('[data-camera]');
  const guide=menu.querySelector('.camera-guide');
  const description={
    explore:'Look down over the area around you.',
    street:'See outfits and nearby buildings up close.',
    follow:'Turn along routes and towards opponents. Steering and aiming hold the view steady.',
    battle:'Keep your character and target in view without turning.'
  };
  const cutaway=menu.querySelector('[data-view="sight"]');
  const atLaunch=document.querySelectorAll('#splash [data-world-view]');
  const note=document.getElementById('view-note');
  let unavailable=false;
  let last=null;
  function rememberCamera() {
    const view=renderer.three?.view;
    if(!view)return;
    last=view.postcard||view.snapshot();
    try { localStorage.setItem(cameraKey,JSON.stringify(last)); } catch { /* Session only. */ }
  }
  window.addEventListener('pagehide',rememberCamera);
  function markPreset() {
    const clear=renderer.three?.view.clearSight!==false;
    const mode=renderer.three?.view.mode;
    const text=description[mode]||'';
    if(guide.textContent!==text)guide.textContent=text;
    cutaway.textContent=clear?'Clear view · On':'Clear view · Off';
    cutaway.setAttribute('aria-pressed',String(clear));
    for(const el of presets)
      el.setAttribute('aria-pressed',String(el.dataset.camera===renderer.three?.view.mode));
  }
  game.input.cameraGesture=()=>!ui.modal&&!game.story?.scene&&!game.cine?.held&&!game.pvpScene&&!game.photoMode
    &&renderer.three?.view;
  let wanted=false,loading=false,gesture=null;
  function refresh() {
    markPreset();
    const choice=renderer.three||loading&&wanted?'3d':'2d';
    for(const b of atLaunch) b.setAttribute('aria-pressed',String(b.dataset.worldView===choice));
    if (note) {
      note.hidden=(!loading||!wanted)&&!unavailable;
      note.textContent=unavailable?'WebGL unavailable. Continuing in 2.5D.':loading?'Preparing the 3D world…':'';
    }
    ui.redrawLaunchPortrait?.();
    // The photo-on stylesheet temporarily hides the whole HUD. Keeping a
    // second hidden flag here could strand the control after a retake.
    launcher.disabled=loading;
    launcher.textContent=loading?'…':renderer.three?'↻':'3D';
    launcher.title=renderer.three?'Camera controls · Drag to orbit':'Play in 3D';
    launcher.setAttribute('aria-label',launcher.title);
    launcher.setAttribute('aria-expanded',String(!menu.hidden));
    if (ui.viewSwitch) {
      ui.viewSwitch.disabled=loading;
      ui.viewSwitch.textContent=loading?'Preparing the 3D world…':renderer.three?'Switch to 2.5D':'Play this character in 3D';
    }
  }
  function changed() {
    movepad.refreshDirection();
    redraw();
  }
  function flat() {
    if(game.photoMode&&renderer.three)game.photoCamera?.close();
    rememberCamera();
    const previous=renderer.three;
    renderer.three=null;
    game.camera.view3d=null;
    menu.hidden=true;
    previous?.dispose();
    ui.phoneDock?.gear?.();
    changed();
  }
  function prefer(on) {
    try { localStorage.setItem(key,on?'3d':'2d'); } catch { /* Session only. */ }
  }
  renderer.leave3D=error=>{
    unavailable=!!error;
    wanted=loading=false;
    flat(); prefer(false); refresh();
    if (error) {
      console.warn('3D view unavailable',error);
      game.msg('3D needs WebGL and hardware acceleration. Your game continues in 2.5D.','system');
    }
  };
  ui.setWorldView=async function(on,remember=true) {
    unavailable=false;
    wanted=on;
    if (!on) {
      if (remember) prefer(false);
      flat(); refresh(); return;
    }
    if (renderer.three || loading) { refresh(); return; }
    loading=true; refresh();
    try {
      const { WorldScene }=await import('../world-3d/scene.js');
      if (!wanted) return;
      const scene=new WorldScene(renderer,changed);
      renderer.three=scene;
      game.camera.panX=game.camera.panY=game.camera.tilt=0;
      game.camera.view3d=scene.view;
      if(!last)try { last=JSON.parse(localStorage.getItem(cameraKey)); } catch { /* New player. */ }
      scene.view.restore(last);
      scene.view.update(0);
      ui.phoneDock?.gear?.();
      if (remember) prefer(true);
      game.msg(matchMedia('(pointer:coarse)').matches
        ?'3D view · Drag two fingers to turn or tilt. Pinch to zoom. Tap ↻ for camera options.'
        :'3D view · Middle drag or drag ↻ to turn. Scroll to zoom. Tap ↻ for camera options.','system');
      changed();
    } catch (error) { renderer.leave3D(error); }
    finally { loading=false; refresh(); }
  };
  for (const b of atLaunch) b.addEventListener('click',()=>{
    const on=b.dataset.worldView==='3d';
    if (!!renderer.three===on&&!loading) { prefer(on);unavailable=false;refresh(); }
    else ui.setWorldView(on);
  });
  function showOptions() {
    if (!renderer.three) ui.setWorldView(true);
    else { menu.hidden=!menu.hidden; refresh(); }
  }
  function start(e) {
    if (!renderer.three||e.button!==0||gesture?.id!=null) return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e) {
    if (!gesture||e.pointerId!==gesture.id) return;
    const dx=e.clientX-gesture.x, dy=e.clientY-gesture.y;
    if (!gesture.moved && Math.hypot(dx,dy)<4) return;
    gesture.moved=true;
    renderer.three?.view.orbit(dx,dy);
    gesture.x=e.clientX; gesture.y=e.clientY;
  }
  for (const btn of [launcher,orbit]) {
    btn.onpointerdown=start;
    btn.onpointermove=drag;
    btn.onpointercancel=()=>{gesture=null;};
    btn.onclick=e=>{
      const moved=gesture?.moved;
      gesture=null;
      if (moved && e.detail) return;
      if (btn===launcher) showOptions();
      else renderer.three?.view.orbit(-Math.PI/.036,0);
    };
    btn.onpointerup=e=>{
      if (gesture?.id===e.pointerId) gesture.id=null;
    };
  }
  switcher.onclick=()=>ui.setWorldView(false);
  menu.addEventListener('click',e=>{
    const button=e.target.closest('button');
    const action=button?.dataset.view;
    const view=renderer.three?.view;
    if (!button||!view) return;
    if (button.dataset.camera) { view.preset(button.dataset.camera); markPreset(); }
    if (['behind','front','target'].includes(action)){
      if(action==='target'&&!game.player.target?.alive){
        game.msg('Select a target to face it.','system');return;
      }
      view.align(action);menu.hidden=true;refresh();
    }
    if (action==='sight') { view.clearSight=!view.clearSight; markPreset(); rememberCamera(); changed(); }
    if (action==='north') { view.reset(); markPreset(); }
    if (action==='in'||action==='out') view.magnify(action==='in'?.82:1.22);
    if (action==='higher'||action==='lower') view.orbit(0,action==='higher'?26:-26);
    if (action==='guide') { menu.hidden=true; refresh(); launcher.focus(); ui.openGuide3D(); }
    if (action==='close') { menu.hidden=true; refresh(); launcher.focus(); }
  });
  menu.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    e.preventDefault();e.stopPropagation();
    menu.hidden=true;refresh();launcher.focus();
  });
  document.addEventListener('pointerdown',e=>{
    if (menu.hidden||launcher.contains(e.target)||menu.contains(e.target)) return;
    menu.hidden=true; refresh();
  },true);
  window.addEventListener('blur',()=>{ gesture=null; });
  refresh();
  return ()=>{
    let mode=new URLSearchParams(location.search).get('view');
    const fromLink=!!mode;
    if (!mode) try { mode=localStorage.getItem(key); } catch { /* Optional. */ }
    if (!mode && browserEdition) mode='3d';
    if (mode==='3d') ui.setWorldView(true,!fromLink);
  };
}
