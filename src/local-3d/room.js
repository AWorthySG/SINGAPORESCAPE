import { makePainter } from '../gallery-3d/painter.js';
import { enterPvpScene,leavePvpScene } from '../game/pvpScene.js';
import { add,button } from './controls.js';
import { formationFrame } from './field.js';
import { surface } from './painting.js';

let active;
const engines=new WeakMap();
function lender(game){
  if(!engines.has(game)){
    const engine=makePainter(next=>engines.set(game,next));
    engines.set(game,engine);
  }
  return {
    draw:(...args)=>engines.get(game).draw(...args),
    get software(){return engines.get(game).software;},
  };
}

// One modal, one borrowed graphics context, one clock per visit. The
// overworld and the gallery are both frozen until their owner is restored.
export function room({ui,viewer},mode,title){
  const game=ui?.game;
  if(active?.isConnected){active.focus();return null;}
  if(game?.pvpScene||game?.arenaDuel){
    game.msg('Finish the current match first.','system');return null;
  }
  const host=document.fullscreenElement||document.body;
  const root=active=add(host,'dialog','room');
  root.setAttribute('aria-label',title);
  const bar=add(root,'div','top');
  const heading=add(bar,'h2','',title);
  const nav=add(bar,'div','nav');
  const main=add(root,'div','content');
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  let dead=false,leave,onEscape,scene,engine;
  function clear(){
    const old=leave;
    leave=onEscape=null;
    old?.();main.inert=false;nav.replaceChildren();main.replaceChildren();main.scrollTop=0;
  }
  function close(){
    if(dead)return;
    dead=true;clear();
    if(root.open)root.close();
    root.remove();
    if(active===root)active=null;
    engine?.release?.();
    if(game&&scene&&scene===game.pvpScene)leavePvpScene(game);
    ui?.onWorldReturn?.();
  }
  function page(kind,label,cancel){
    clear();
    main.className='camp-content camp-'+kind;
    heading.textContent=label;
    onEscape=cancel;
    button(nav,'Close',()=>onEscape?onEscape():close(),'exit').setAttribute('aria-label','Close '+label);
    return main;
  }
  root.onkeydown=e=>e.stopPropagation();
  root.oncancel=e=>{e.preventDefault();if(onEscape)onEscape();else close();};
  root.onclose=close;
  try{
    root.showModal();
    if(game){
      ui.hideTooltip?.();
      scene=enterPvpScene(game,{practice:true,format:mode,map:'training'});
    }
    engine=viewer?viewer.lend():lender(game);
  }catch(err){close();throw err;}
  return {engine,root,nav,ui,page,close,calm,image:viewer?.image,
    leave(fn){leave=fn;},
    replaceExit(label,fn){nav.replaceChildren();return button(nav,label,fn,'exit');},
    get closed(){return dead;},
    fail(error){
      console.warn('Training scene',error);
      page('setup',title,close);
      const card=add(main,'div','settings');
      add(card,'h3','','Unable to draw the training field');
      add(card,'p','','Your character and inventory are untouched. Close practice to return.');
      button(card,'Return',close,'start');
    }};
}

export function raster(stage,engine,cap=1){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!(w>0&&h>0))return;
  const factor=Math.min(window.devicePixelRatio||1,engine.software?1:1.765,
    Math.sqrt((engine.software?223000:1350000)*cap/(w*h)));
  return {w:Math.max(2,Math.round(w*factor)),h:Math.max(2,Math.round(h*factor)),factor};
}
export function courtView(room,stage,canvas){
  const {engine}=room;
  const render=surface(canvas,engine.draw);
  let last=-Infinity;
  return (run,r,clock,force=false)=>{
    const now=performance.now();
    if(!force&&now-last<(engine.software?87:room.calm.matches?76:28))return;
    last=now;
    const size=raster(stage,engine);
    if(!size)return;
    const {w,h,factor}=size;
    const calm=room.calm.matches;
    const subject=formationFrame(run,r,w,h,calm?0:clock/1000,calm);
    render(subject,r,factor);
  };
}
