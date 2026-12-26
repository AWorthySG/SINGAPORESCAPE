import { TICK_MS } from '../config.js';
import { gameNow, requestGameFrame } from '../core/loop-controller.js';
import { motionOK } from '../render/juice.js';

// A thin layer over boss practice. Buttons remain the real board, so keyboard,
// touch, screen reader descriptions, and the illustrated fallback all agree.
export function drillCamera(board,game,id,def,initial) {
  const view=game.camera?.view3d;
  if(!view?.portrait)return;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=game.lowFx?456:814;
  canvas.className='drill-figurines';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const time=document.createElement('div');
  time.className='drill-beat';
  time.setAttribute('aria-hidden','true');
  board.before(time); board.appendChild(canvas);
  const subject={type:'drill',id,def,position:initial,last:initial,burst:[],squares:[],next:[]};
  let active=true,queued=false,previous=0,walk=-Infinity,hit=-Infinity,start=0,due=Infinity,delay=0;
  function paint(now) {
    if(!active)return;
    const current=game.camera?.view3d;
    const calm=subject.calm=!motionOK(game);
    subject.phase=Math.min(1,Math.max(0,(now-hit)/396));
    subject.left=Math.max(0,due-now)/1000;
    subject.stride=Math.min(1,(now-walk)/104);
    const ready=subject.squares.length>0;
    const atEnd=subject.phase>=1&&!ready;
    const count=ready?'Impact in '+subject.left.toFixed(1)+'s':atEnd?'Tap one tile away or use the arrow keys':subject.caught?'Hit':'Clear';
    if(count!==time.textContent)time.textContent=count;
    time.style.setProperty('--time',ready?Math.min(100,100*(due-now)/delay)+'%':'0%');
    time.classList.toggle('near',ready&&subject.left<=.65);
    if(current!==view||!view.portrait?.(ctx,{subject,time:calm?0:now/1000})) {
      board.classList.remove('models');time.remove();canvas.remove();active=false;return;
    }
    board.classList.add('models');
    previous=now;
    if(!queued&&!atEnd) { queued=true;requestGameFrame(tick); }
  }
  function tick() {
    queued=false;
    if(!board.isConnected||!active)return;
    const now=gameNow();
    if(now-previous>=(game.lowFx||game.desktopEco?80:40))paint(now);
    else { queued=true;requestGameFrame(tick); }
  }
  return (position,squares,caught,burst,reset=false)=>{
    if(!active)return;
    const now=gameNow();
    if(reset){start=now;walk=hit=-Infinity;subject.last=position;subject.burst=[];}
    else if(position!==subject.position){subject.last=subject.position;walk=now;}
    if(burst?.length){subject.burst=burst;hit=now;}
    const step=Math.min(...squares.map(s=>s.delay));
    const next=squares.filter(s=>s.delay===step);
    due=start+step*TICK_MS;
    delay=Math.max(1,due-Math.max(start,hit));
    Object.assign(subject,{position,squares,caught,next});
    paint(now);
  };
}
