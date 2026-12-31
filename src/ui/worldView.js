import { loadWorld, worldFailure } from './worldLoad.js';
import { browserEdition } from '../core/privateEdition.js';
import { installWorldZoom } from './worldZoom.js';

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
  installWorldZoom(ui,menu,redraw);
  const retry=document.getElementById('view-retry');
  const enter=document.querySelector('#splash-enter .splash-enter-label');
  const quality=menu.querySelector('[data-view="quality"]');
  const automatic=menu.querySelector('[data-view="auto-lite"]');
  let autoLite=true;
  let unavailable='', message='', rememberChoice=false, request=null, recovered=false;
  const initial=new URLSearchParams(location.search).get('render');
  let mode=initial==='lite'||initial==='full'?initial:'auto';
  // Keep the existing detailed artwork on Adaptive, High and Ultra. Low
  // and battery-saving settings can opt out of the heavier shaders.
  const lightView=()=>mode==='lite'||mode==='auto'&&game.lowFx;
  let portraitScene=null;
  function refreshPortrait() {
    if(portraitScene===renderer.three)return;
    portraitScene=renderer.three;
    // A wardrobe thumbnail is optional. It must never block the camera.
    try { ui.phoneDock?.gear?.(); ui.redrawLaunchPortrait?.(); }
    catch(error){ console.warn('Could not update 3D preview',error); }
  }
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
  // A brief look around in 2.5D uses the same camera and inverse projection
  // as the map. On release its existing follow spring recentres the hero.
  let pan;
  const glance={
    transform(dx,dy,factor) {
      const c=game.camera;
      if (factor>0 && factor!==1) ui.worldZoom.scale(1/factor);
      pan ??= {x:c.panX,y:c.panY};
      c.panBy(-dx/c.zoom,-dy/c.zoom,game.world);
      redraw();
    },
    release() {
      if (!pan) return;
      game.camera.panX=pan.x;
      game.camera.panY=pan.y;
      pan=null;
      redraw();
    }
  };
  game.input.pad=movepad;
  game.input.canLook=()=>game.touchControls?.freeLook!==false;
  game.input.canSteer=()=>!ui.modal&&!game.story?.scene&&!game.cine?.held&&!game.cine?.intro
    &&!game.pvpScene&&!game.photoMode;
  game.input.cameraGesture=()=>game.input.canSteer()&&!game.aim&&(renderer.three?.view||glance);
  let loading=false,gesture=null;
  function matchCamera(button) {
    button.disabled=loading;
    button.textContent=loading?'Loading…':renderer.three?'Use 2.5D':'Use 3D';
    button.title=unavailable || (renderer.three?.quality?.lite?
      'Automatic 3D Lite · Change your view while the battle continues':'Change your view while the battle continues');
    button.setAttribute('aria-label',button.textContent+' · '+button.title);
  }
  // A modal match covers the minimap. Let its own board ask for the
  // same camera, leaving the match, input bindings and network clock intact.
  ui.matchCameraButton=()=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='match-camera';
    button.addEventListener('click',()=>ui.setWorldView(!renderer.three));
    matchCamera(button);
    return button;
  };
  function refresh() {
    // Follow the actual renderer, including failed loads and context recovery.
    const root=document.getElementById('game-root'), spatial=!!renderer.three;
    if(root && root.classList.contains('world-3d')!==spatial){
      root.classList.toggle('world-3d',spatial);
      ui.refreshDeskView?.();
      ui.lane?.placeSoon?.();
    }
    markPreset();
    ui.worldZoom.refresh();
    const choice=renderer.three||loading?'3d':'2d';
    for(const b of atLaunch) b.setAttribute('aria-pressed',String(b.dataset.worldView===choice));
    const online = document.querySelector('#splash a.launch-together');
    if (online) online.search = '?view=' + choice + (choice==='3d'&&mode==='lite'?'&render=lite':'');
    if (note) {
      note.hidden=!message&&!unavailable;
      note.textContent=unavailable||(spatial&&!loading?message+' · '+(enter?.textContent||'Begin adventure'):message);
    }
    if(retry)retry.hidden=!unavailable;
    refreshPortrait();
    const preview=document.getElementById('open-wardrobe');
    if(preview)preview.textContent=renderer.three?'3D character preview':'Character preview';
    refreshQuality();
    ui.refreshIslandCamera?.(spatial, loading);
    if (ui.viewSwitch) {
      ui.viewSwitch.textContent=loading?'Cancel 3D loading':renderer.three?'Switch to 2.5D':
        unavailable?'Retry 3D Lite':'Play this character in 3D';
    }
  }
  // A quality change can happen between drawing the arena into WebGL
  // and copying it to the board. Never redraw portraits on that surface here.
  function refreshQuality() {
    const spatial=!!renderer.three, temporary=renderer.three?.quality?.lite===true;
    if(automatic){
      automatic.hidden=!renderer.three?.quality;
      automatic.textContent=temporary?'Auto Lite · Active':autoLite?'Auto Lite · On':'Auto Lite · Off';
      automatic.setAttribute('aria-pressed',String(autoLite));
    }
    if(quality)quality.textContent=temporary?'Keep 3D Lite':renderer.three?.compact?'Use detailed 3D':'Use 3D Lite';
    // The photo-on stylesheet temporarily hides the whole HUD. Keeping a
    // second hidden flag here could strand the control after a retake.
    launcher.disabled=false;
    launcher.textContent=loading?'×':temporary?'Lite':'3D';
    launcher.toggleAttribute('data-auto-lite',temporary);
    launcher.setAttribute('data-current-view',loading?'…':spatial?'3D':'2.5D');
    launcher.title=loading?'Cancel 3D loading':temporary?'Automatic 3D Lite · Open camera options':
      spatial?'3D camera options or switch to 2.5D':'Using 2.5D · Switch to 3D';
    launcher.setAttribute('aria-label',launcher.title);
    launcher.setAttribute('aria-expanded',String(!menu.hidden));
    for (const button of document.querySelectorAll('button.match-camera')) matchCamera(button);
    if(ui.viewStatus){
      ui.viewStatus.hidden=!message&&!unavailable;
      ui.viewStatus.textContent=unavailable||message;
    }
  }
  function changed() {
    movepad.refreshDirection();
    redraw();
  }
  function flat() {
    game.input.cancelWorldTouches?.();
    if(game.photoMode&&renderer.three)game.photoCamera?.close();
    rememberCamera();
    const previous=renderer.three;
    renderer.three=null;
    game.camera.view3d=null;
    menu.hidden=true;
    try { previous?.dispose(); } catch(error) { console.warn('Releasing 3D graphics',error); }
    changed();
  }
  function prefer(on) {
    try { localStorage.setItem(key,on?'3d':'2d'); } catch { /* Session only. */ }
    // Consume a direct camera link once a different view is explicitly
    // selected. Preserve the invitation, account and other launch parameters.
    try {
      const url=new URL(location.href);
      if (url.searchParams.has('view')) {
        url.searchParams.delete('view');
        if(['lite','full'].includes(url.searchParams.get('render')))url.searchParams.delete('render');
        history.replaceState(history.state,'',url.href);
      }
    } catch { /* Some installed web views disallow URL changes. */ }
  }
  function cancel() {
    request?.abort();
    request=null;
    loading=false;
    unavailable=message='';
  }
  // A failed draw and a failed download are different. The former gets
  // one attempt with the same meshes and a cheaper graphics pipeline.
  renderer.leave3D=error=>{
    const previous=renderer.three;
    const phase=previous?.phase||(previous?.presented?'frame':null);
    cancel();
    flat();
    if(error&&previous&&!recovered&&(!previous.compact||error.stage==='lost')){
      console.warn('Recovering the 3D view',phase,error);
      return launch(true,true);
    }
    if(error){
      unavailable=worldFailure(error,phase);
      console.warn('3D view unavailable',phase,error);
      game.msg(unavailable,'system');
    }
    // A transient failure must not overwrite the player's camera setting.
    refresh();
  };
  async function launch(compact,recovering=false) {
    cancel();
    const attempt=request=new AbortController();
    const {signal}=attempt;
    recovered=recovering;
    loading=true;
    const progress=text=>{
      if(signal.aborted)return;
      message=text;
      refresh();
    };
    try {
      progress(recovering?'Reopening with 3D Lite…':'Loading the 3D world…');
      const Scene=await loadWorld(signal,compact,progress);
      if(signal.aborted)return;
      // Yield before allocating the canvas so Safari can paint the new
      // status and accept a tap on 2.5D, even with cached modules.
      progress(compact?'Starting 3D Lite…':'Starting 3D graphics…');
      await new Promise(resolve=>setTimeout(resolve,recovering?160:32));
      if(signal.aborted)return;
      game.input.cancelWorldTouches?.();
      if(compact||game.deviceProfile?.detected==='phone'){
        try { renderer.island?.releaseForWorld?.(); }
        catch(error) { console.warn('Could not release the previous terrain buffer',error); }
      }
      let scene;
      try {
        scene=new Scene(renderer,changed,compact);
      } catch(error) {
        if(compact)throw error;
        console.warn('Switching to 3D Lite',error);
        return launch(true,true);
      }
      renderer.three=scene;
      if(scene.quality){
        scene.autoLite=autoLite;
        scene.onQualityChange=()=>{
          if(renderer.three!==scene)return;
          message=scene.compact?'3D Lite · Automatic during battle':'3D selected';
          refreshQuality();
        };
      }
      game.camera.panX=game.camera.panY=game.camera.tilt=0;
      game.camera.view3d=scene.view;
      if(!last)try { last=JSON.parse(localStorage.getItem(cameraKey)); } catch { /* New player. */ }
      scene.view.restore(last);
      scene.view.update(0);
      if(scene.view.width>0&&scene.view.height>0)scene.resize();
      message=scene.compact?'3D Lite selected':'3D selected';
      if(rememberChoice)prefer(true);
      game.msg(message+(matchMedia('(pointer:coarse)').matches
        ?' · Drag the ground to turn. Pinch to zoom.'
        :' · Drag the ground to turn. Scroll to zoom.'),'system');
      changed();
    } catch (error) {
      if(!signal.aborted)renderer.leave3D(error);
    } finally {
      if(request===attempt){
        loading=false;
        request=null;
        refresh();
      }
    }
  }
  ui.setWorldView=function(on,remember=true,choice) {
    if(!on){
      cancel();
      if(remember)prefer(false);
      flat(); refresh();
      return;
    }
    rememberChoice=remember;
    if(choice)mode=choice;
    if(renderer.three&&!choice){
      if(remember)prefer(true);
      refresh();
      return;
    }
    if(loading&&!choice)return;
    if(renderer.three)flat();
    return launch(choice?choice==='lite':!!unavailable||lightView());
  };
  ui.toggleWorldView=()=>ui.setWorldView(!loading&&!renderer.three);
  ui.syncWorldStatus=refresh;
  if(retry)retry.onclick=()=>ui.setWorldView(true,true,'lite');
  for (const b of atLaunch) b.addEventListener('click',()=>{
    ui.setWorldView(b.dataset.worldView==='3d');
  });
  function showOptions() {
    if (!renderer.three) ui.toggleWorldView();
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
    if (action==='auto-lite' && renderer.three.quality) {
      autoLite=!autoLite;
      renderer.three.autoLite=autoLite;
      renderer.three.resetQuality();
      refreshQuality();
      return;
    }
    if (action==='quality') {
      menu.hidden=true;
      if(renderer.three.quality?.lite){
        renderer.three.keepLite();
        mode='lite';
        message='3D Lite selected';
        prefer(true);
        refresh();
      }else ui.setWorldView(true,true,renderer.three.compact?'full':'lite');
      return;
    }
    if (action==='sight') { view.clearSight=!view.clearSight; markPreset(); rememberCamera(); changed(); }
    if (action==='north') { view.reset(); ui.worldZoom.set(1); markPreset(); }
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
    if (mode!=='2d' && mode!=='3d') mode=null;
    const fromLink=!!mode;
    if (!mode) try { mode=localStorage.getItem(key); } catch { /* Optional. */ }
    if (!mode && browserEdition) mode='3d';
    if (mode==='3d') ui.setWorldView(true,!fromLink);
  };
}
