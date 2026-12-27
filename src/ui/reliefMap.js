// Share a country map, active filters, itinerary, travel decisions and raid
// actions with the flat viewport. This layer only changes how a point is picked.
import {requestGameFrame,cancelGameFrame} from '../core/loop-controller.js';
import {walkingRoute} from '../render/maproute.js';
import {chartRail} from './chartRail.js';
import {chartInk,pinEntry} from './atlasLabels.js';
import {chartFit} from '../world-3d/atlas/camera.js';

const prefs=new WeakMap();
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const record=p=>p?[p.x,p.y,p.label,p.name,p.title,p.eventId,p.id].join(' '):'';
const at=(p,x,y)=>x>=p.left&&x<=p.right&&y>=p.top&&y<=p.bottom;
const tilt=.862;

export function reliefMap(game,flat,{read,choose,selectTile,selected,goal,event,enter,local,countryWide,rail,filters,onFlat}){
  const view=game.camera?.view3d;
  if(!view?.portrait)return;
  const {world,player}=game;
  const maxX=world.width,maxZ=world.mapHeight||world.height;
  const maxZoom=clamp(Math.max(maxX,maxZ)/29,6,48);
  const doc=flat.ownerDocument;
  const field=doc.createElement('div');
  field.className='relief-panel';
  field.innerHTML='<div class="relief-controls" role="group" aria-label="Map controls">'
    +'<button type="button" data-rm="flat">Flat map</button>'
    +'<button type="button" data-rm="me">Find me</button>'
    +'<button type="button" data-rm="left" aria-label="Rotate left" title="Rotate left (Q)">↶</button>'
    +'<button type="button" data-rm="right" aria-label="Rotate right" title="Rotate right (E)">↷</button>'
    +'<button type="button" data-rm="tilt">Overhead</button>'
    +'<button type="button" data-rm="out" aria-label="Zoom out">−</button>'
    +'<button type="button" data-rm="fit" aria-label="Fit country, north up" title="Reset the map (Home)">1×</button>'
    +'<button type="button" data-rm="in" aria-label="Zoom in">+</button></div>'
    +'<div class="relief-stage"><canvas tabindex="0" role="region" aria-label="3D terrain. Drag to pan, pinch or scroll to zoom, twist or use Q and E to rotate. Use arrow keys to pan. Select a model for details."></canvas></div>'
    +'<div class="relief-caption"><span>Tap a model or tile · Drag to pan · Twist to turn</span><span class="relief-location"></span></div>';
  const controls=Object.fromEntries(Array.from(field.querySelectorAll('[data-rm]'),el=>[el.dataset.rm,el]));
  const {flat:mode,me,left,right,tilt:angle,in:plus,out:minus,fit}=controls;
  const stage=field.querySelector('.relief-stage'),canvas=stage.firstElementChild;
  const ctx=canvas.getContext('2d');
  if(!ctx||!ctx.roundRect)return;
  const loc=field.querySelector('.relief-location');
  const home={x:maxX*.5,z:maxZ*.5,yaw:0,tilt,zoom:1};
  const s={type:'atlas',...home,w:1,h:1,entries:[],font:'sans-serif'};
  let active=prefs.get(game)!==false,dead=false,raf=null,dirty=true,follow=false;
  let lastState='',oldPath,oldCoords=[],pending,hover,observer;
  const pointers=new Map();
  const side=flat.parentElement;
  const zoomBar=flat.previousElementSibling?.classList.contains('map-zoom')?flat.previousElementSibling:null;
  (zoomBar||flat).before(field);
  const updateRail=chartRail(field,s,rail,filters,(p,stops)=>{
    if(p){choose(p);centre(p,Math.max(6,s.zoom));return;}
    dirty=true;
    if(stops?.length){
      const x=stops.map(m=>m.x+.5),z=stops.map(m=>m.y+.5);
      const x0=Math.min(...x),x1=Math.max(...x),z0=Math.min(...z),z1=Math.max(...z);
      const scale=9.5/Math.max(maxX,maxZ);
      const fit=chartFit(s,maxX*scale,maxZ*scale);
      const factor=chartFit(s,(x1-x0)*scale,(z1-z0)*scale)/fit;
      follow=false;pose((x1+x0)/2,(z1+z0)/2,factor*.842);
    }
    request();
  });
  function pose(x,z,zoom=s.zoom) {
    s.x=clamp(x,0,maxX);s.z=clamp(z,0,maxZ);
    s.zoom=clamp(zoom,1,maxZoom);
  }
  function centre(pos,zoom=Math.max(s.zoom,3.25)) {
    if(!pos)return;
    const p=pos.at||pos;
    if(!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
    follow=false;pose(p.x+.5,p.y+.5,zoom);request();
  }
  if(!countryWide&&selected())centre(selected(),local?5:2.25);
  else if(local){centre(player,4.9);follow=true;}
  function reset() {angle.textContent="Overhead";follow=false;Object.assign(s,home);request();}
  function locate(){centre(player,Math.max(s.zoom,4.5));follow=true;}
  function display(){
    flat.classList.toggle('rm-away',active);
    zoomBar?.classList.toggle('rm-away',active);
    field.classList.toggle('rm-closed',!active);
    mode.textContent=active?'Flat map':'3D terrain';
    stage.hidden=!active;
    if(!active){pointers.clear();onFlat?.();}else request();
  }
  function fail(){
    active=false;display();destroy();field.remove();
  }
  function request(){
    if(!active||raf!=null||dead)return;
    raf=requestGameFrame(paint);
  }
  function paint(){
    raf=null;
    if(dead||!active||!field.isConnected)return;
    if(game.world!==world||game.camera?.view3d!==view){fail();return;}
    updateRail?.(selected());
    s.ferries=filters?.has('ferry')??true;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    if(!s.frame||w!==s.w||h!==s.h) {
      const pixel=Math.min(game.lowFx?1:1.75,globalThis.devicePixelRatio||1);
      canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
      s.w=w;s.h=h;
      s.font=getComputedStyle(side).fontFamily||'sans-serif';
    }
    if(follow)pose((player.fx??player.x)+.5,(player.fy??player.y)+.5);
    const current=selected(),target=goal?.(),eventAt=event?.();
    s.current=current&&pinEntry(current);
    if(dirty) {
      const list=s.routeStops||read();
      s.markers=list.map(marker=>pinEntry(marker)).filter(Boolean).sort((a,b)=>a.rank-b.rank);
      dirty=false;
    }
    const overlay=[];
    if(!world.country)for(const [i,p] of (game.tripStops||[]).entries()){
      const entry=pinEntry(p,'stop');
      if(entry){entry.title=(i+1)+' · '+entry.title;overlay.push(entry);}
    }
    if(eventAt)overlay.push(pinEntry(eventAt,'event'));
    if(target)overlay.push(pinEntry(target,'goal'));
    s.entries=overlay.length?overlay.filter(Boolean).concat(s.markers):s.markers;
    if(!view.portrait?.(ctx,{subject:s})||!s.frame){fail();return;}
    chartInk(ctx,s,game,target);
    const label=Math.round(s.zoom*10)/10+'×';
    if(fit.textContent!==label)fit.textContent=label;
    minus.disabled=s.zoom<=1;plus.disabled=s.zoom>=maxZoom;
    me.setAttribute('aria-pressed',String(follow));
    loc.textContent=(world.country||'Singapore')+' · '+Math.min(maxX-1,Math.floor(s.x))+', '+Math.min(maxZ-1,Math.floor(s.z));
  }
  const refresh=(change=true)=>{if(change)dirty=true;request();};
  function travel(){
    if(!active||dead)return;
    const target=goal?.();
    const path=walkingRoute(player,target);
    const text=[player.fx??player.x,player.fy??player.y,game.jobClass,record(target),record(event?.()),
      record(selected()?.at||selected())].join('|');
    if(lastState===text&&path===oldPath&&oldCoords.length===(path?.length||0)*2&&
      !path?.some((p,i)=>p.x!==oldCoords[i*2]||p.y!==oldCoords[i*2+1]))return;
    lastState=text;
    oldPath=path;oldCoords=[];
    if(path)for(const p of path)oldCoords.push(p.x,p.y);
    request();
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    return {u:(e.clientX-r.left)/r.width*s.w,v:(e.clientY-r.top)/r.height*s.h};
  }
  function change(from,to,ratio=1,turn=0){
    const frame=s.frame;
    if(!frame)return;
    follow=false;
    const start=hover?.frame||frame;
    const hit=start.inverse(from.u,from.v);
    if(!hover){hit.x+=s.x-start.cx;hit.z+=s.z-start.cz;}
    s.yaw=(hover?.yaw0??s.yaw)+turn;
    const zoom=clamp((hover?.zoom??s.zoom)*ratio,1,maxZoom);
    const {scale}=frame,focal=chartFit(s,maxX*scale,maxZ*scale)*zoom;
    const dx=(to.u-s.w/2)/(focal*scale);
    const dz=((to.v-s.h/2)/focal-frame.mid*Math.cos(s.tilt))/(scale*Math.sin(s.tilt));
    const c=Math.cos(s.yaw),v=Math.sin(s.yaw);
    pose(hit.x-dx*c+dz*v,hit.z-dx*v-dz*c,zoom);
    request();
  }
  function zoom(by){const c={u:s.w*.5,v:s.h*.5};change(c,c,by);}
  function rotate(by){s.yaw+=by;request();}
  mode.onclick=()=>{active=!active;prefs.set(game,active);display();};
  fit.onclick=reset;me.onclick=locate;
  left.onclick=()=>rotate(-Math.PI/8);right.onclick=()=>rotate(Math.PI/8);
  plus.onclick=()=>zoom(1.541);minus.onclick=()=>zoom(1/1.541);
  angle.onclick=()=>{s.tilt=s.tilt>1.3?tilt:1.417;angle.textContent=s.tilt>1.3?'Angled':'Overhead';request();};
  const pair=()=>{
    const [a,b]=Array.from(pointers.values());
    if(!b)return {mid:a,d:1,yaw:0};
    return {mid:{u:(a.u+b.u)*.5,v:(a.v+b.v)*.5},d:Math.max(6,Math.hypot(b.v-a.v,b.u-a.u)),
      yaw:Math.atan2(b.v-a.v,b.u-a.u)};
  };
  function anchor(){
    if(!pointers.size){hover=null;return;}
    hover={...pair(),frame:s.frame,yaw0:s.yaw,zoom:s.zoom};
  }
  canvas.onpointerdown=e=>{
    if(e.button>2||pointers.size>=2)return;
    e.stopPropagation();canvas.setPointerCapture(e.pointerId);
    const p=point(e);pointers.set(e.pointerId,p);
    pending=pointers.size===1&&e.button===0?p:null;
    anchor();
  };
  canvas.onpointermove=e=>{
    const p=point(e);
    if(!pointers.has(e.pointerId)){
      const target=s.keys?.find(b=>at(b,p.u,p.v));
      canvas.style.cursor=target?'pointer':'grab';
      canvas.title=target?.entry?.title||(target?.home?'Find me':target?.reset?'Reset north':'');
      return;
    }
    pointers.set(e.pointerId,p);
    const before=hover,after=pair();
    if(!before||!s.frame)return;
    if(pending&&Math.hypot(p.u-pending.u,p.v-pending.v)<5)return;
    pending=null;
    canvas.style.cursor='grabbing';
    if(e.buttons===2||e.buttons===4||e.shiftKey){
      s.yaw=before.yaw0-(after.mid.u-before.mid.u)*.012;request();return;
    }
    change(before.mid,after.mid,after.d/before.d,before.yaw-after.yaw);
  };
  canvas.oncontextmenu=e=>e.preventDefault();
  function choosePoint(p){
    const f=s.frame;if(!f)return;
    const b=s.keys?.find(k=>at(k,p.u,p.v));
    if(b?.reset){angle.textContent='Overhead';reset();return;}
    if(b?.home){locate();return;}
    let hit=b?.entry;
    if(!hit&&s.routeStops){
      let reach=15;
      for(const mark of s.routeStops){
        const pt=f.project(mark.x+.5,mark.y+.5);
        const d=Math.hypot(pt.u-p.u,pt.v-p.v);
        if(d<reach){hit={marker:mark};reach=d;}
      }
    }
    if(hit)choose(hit.marker);
    else {
      const xy=f.hit(p.u,p.v);
      if(xy&&xy.x>=0&&xy.y>=0&&xy.x<maxX&&xy.y<maxZ)selectTile(xy);
    }
    refresh(false);
  }
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return;
    const p=point(e);
    if(pending&&e.type==='pointerup'&&Math.hypot(p.u-pending.u,p.v-pending.v)<8)choosePoint(p);
    pending=null;anchor();
    canvas.style.cursor='grab';
  };
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();e.stopPropagation();
    if(pointers.size)return;
    const p=point(e);change(p,p,Math.exp(clamp(-e.deltaY*(e.deltaMode?.041:.0023),-.531,.531)));
  },{passive:false});
  canvas.onkeydown=e=>{
    const k=e.key.toLowerCase();
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(k==='home'||k==='0')reset();
    else if(k==='='||k==='+')zoom(1.45);
    else if(k==='-')zoom(1/1.45);
    else if(k==='q'||k==='e')rotate(k==='q'?-.297:.297);
    else if(k==='f')locate();
    else if(k==='enter'){if(!e.repeat)enter?.();}
    else if(k.startsWith('arrow')){
      const p={u:s.w*.5,v:s.h*.5};
      change(p,{u:p.u+(k==='arrowleft'?64:k==='arrowright'?-64:0),v:p.v+(k==='arrowup'?64:k==='arrowdown'?-64:0)});
    }else return;
    e.preventDefault();e.stopPropagation();
  };
  function destroy(){
    dead=true;
    if(raf!=null)cancelGameFrame(raf);
    raf=null;observer?.disconnect();pointers.clear();hover=pending=null;
    s.jobClass=s.miniatures=s.detail=s.layers=s.frame=s.playerModel=s.previous=null;
  }
  function resume(){
    dead=false;observer?.observe(stage);refresh();
  }
  if(typeof ResizeObserver==='function'){
    observer=new ResizeObserver(request);observer.observe(stage);
  }
  display();
  return {refresh,travel,centre,destroy,resume,get active(){return active;}};
}
