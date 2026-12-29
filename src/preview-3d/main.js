import { AWAKENINGS } from '../data/awakenings.js';
import { PortableDistrict } from './portable.js';
import { LoopController, useLoopController } from '../core/loop-controller.js';
import { Adventure, distance } from './adventure.js';
import { Camera } from './camera.js';
import { DistrictRenderer } from './renderer.js';
import { controls } from './controls.js';
import { drawLiving } from './live.js';
import { buildTown } from './town.js';
import { classUI } from './class-ui.js';

const byId = id => document.getElementById(id);
const preview=byId('district-preview');
const canvas=byId('world'), panel=byId('panel'), overlay=byId('markers');
const route=new URLSearchParams(location.search);
const camera=new Camera(), game=new Adventure(event,route.get('class'));
const touch=matchMedia('(pointer: coarse)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
game.calm=reduced.matches;
reduced.addEventListener?.('change',()=>{game.calm=reduced.matches;});
const pins=new Map(), numbers=[];
// Repeat the player's own log symbol from the bag at every hand-off.
function logIcon() {
  const icon=byId('logs').parentElement.querySelector('svg').cloneNode(true);
  icon.classList.add('log-mark');
  return icon;
}
const objective=byId('objective');
objective.prepend(logIcon());
const labels={guide:'Talk',bank:'Bank',chicken:'Attack',boar:'Attack',tree:'Chop',dummy:'Practise'};
const heights={guide:1.72,bank:2.18,boar:1.28,chicken:1.1,tree:3.95,dummy:1.7};
let renderer, lost=false, noticeUntil=0, updateSun=false, cpuCanvas;
const lowGraphics=route.get('graphics')==='software';

function text(el,value) {
  if (el.textContent!==String(value)) el.textContent=value;
}
function dialog(title,body,actions,guide=false) {
  input.reset();
  const face=byId('guideFace');
  face.hidden=!guide;
  if (guide && !face.src) {
    face.src=classes.file('creatures/townsfolk/guide.webp?v=3');
  }
  text(byId('panelTitle'),title); text(byId('panelText'),body);
  const buttons=byId('panelActions');
  buttons.replaceChildren();
  for (const [label,action] of actions) {
    const button=document.createElement('button');
    button.textContent=label;
    if (guide && action && game.goal?.[0]==='tree') button.prepend(logIcon());
    button.onclick=()=>{ panel.close(); action?.(); };
    buttons.appendChild(button);
  }
  if (!panel.open) panel.showModal();
}
const portable=!!byId('class-art');
function fullGame() {
  if(portable) {
    dialog('Play the full adventure',
      'This single file is for practice. To visit Singapore, Malaysia and Indonesia in 3D, extract the Adventure desktop edition. Open Play.command on Mac or Play.cmd on Windows.\n\nCreate a separate local account there. Training coins, equipment and progress stay in the practice district until you close it.',
      [['Continue practising'],['On the web · 2.5D',()=>location.assign('https://adventure.a-worthy.com/?view=2d')]]);
    return;
  }
  dialog('Leave practice?',
    'The full adventure has its own characters, equipment, quests and saves. Choose the view you want to start in. You can switch views by the minimap.\n\nLeaving resets this patrol and the practice bank.',
    [['Play in 3D',()=>location.assign('../?view=3d')],['2.5D',()=>location.assign('../?view=2d')],['Stay here']]);
}
function help() {
  const instructions=touch.matches?[
    'Tap the gold objective to walk to your next stop. You can also tap the ground or use the thumbstick.',
    'Drag to turn the camera. Pinch to zoom. Tap the compass to face north.',
    'Tap a character, tree or name to interact. Move away to stop attacking.',
    'Tap your class and choose Practise on targets. Start with the gold skill, then follow the next gold edge. Hold a skill to read what it does.',
    'A mint edge marks an opening. To change a lesson or crew order, tap the subject or order.',
    'Tap Dodge before the red circle fills.',
  ]:[
    'Tap the gold objective to walk to your next stop. Or tap the ground, use the thumbstick or move with WASD.',
    'Drag to orbit and tilt. Pinch or scroll to zoom. Z and X rotate the camera. R faces north.',
    'Tap a character, tree or nameplate to interact. E picks a nearby target. Attacks continue until you move or press Esc.',
    'Press Q or tap your class to see its moves and try another. Press P to practise on three wooden targets. Press Esc to stop.',
    'Use 1–6 or tap a skill. Gold edges mark combo follow-ups. Each step gives you 4.8 seconds. Attacks wait for the current swing to finish. You regain 6 SP each second.',
    'Mint edges mark an opening for your class. Tap your subject or order, or press F, to change lessons as a Tuition Teacher or direct the Merchant’s crew. The square supplies training ammunition and coins.',
    'Press Shift or tap Dodge to roll clear before a red circle fills. Training weapons have unlimited ammunition.',
  ];
  dialog('Explore Kampong Glam',[
    ...instructions,
    renderer.software?'Compatibility graphics are active. The camera and controls work the same way. Enable graphics acceleration for fuller shadows and smoother animation.':'Accelerated 3D graphics are active.',
    'This is a practice district. Leaving resets the preview, including its bank. Your main character keeps their own progress.',
  ].join('\n\n'),[['Continue'],['Full game',fullGame]]);
}
function event(type,data) {
  if (type==='notice') {
    text(byId('notice'),data);
    noticeUntil=game.time+2.3;
  } else if (type==='float') {
    const el=document.createElement('div');
    el.textContent=data.text;
    el.className='pop'+(data.text.startsWith('+')?' heal':data.e===game.player?' hurt':'');
    overlay.appendChild(el);
    const lane=numbers.filter(n=>n.e===data.e).length%3;
    numbers.push({el,at:game.time,e:data.e,offset:[22,-23,0][lane]});
  } else if (type==='practice') {
    text(byId('notice'),'');
    camera.angle=-1.29; camera.tilt=.47; camera.zoom=11;
  } else if (type==='trees') updateSun=true;
  else if (type==='guide') {
    const tree=game.goal?.[0]==='tree' && game.nearest('tree');
    const request=tree
      ? 'Could you gather a log for me? I’ve marked the '+tree.name+' for you.'
      : 'The boars are just beyond the arch. Look for the gold coin on the west side of the square to find the bank.';
    dialog('Kampong Guide','You’re back at full health.\n\n'+request,
      game.goal ? [[game.goal[1],()=>game.objective()],['Explore on my own']] : [['Keep exploring']],true);
  } else if (type==='bank') {
    const line=bag=>bag.coins+' coins · '+bag.logs+' logs';
    const {bank,bag}=game;
    const options=[];
    if (bag.coins+bag.logs) options.push(['Deposit all',()=>game.banking(false)]);
    if (bank.coins+bank.logs) options.push(['Withdraw all',()=>game.banking(true)]);
    dialog('Bank of Singapore','In your bag   '+line(bag)+'\nIn the vault   '+line(bank)+'\n\nThis vault lasts until you leave the 3D preview.',
      options.length ? options : [['Return to the square']]);
  } else if (type==='complete') {
    dialog('Market patrol complete','You helped the guide, gathered timber, defeated both creatures and used the bank.\n\nTry a different class on the targets or explore three countries with a saved character in the full game.',[['Full game',fullGame],['Try another class',()=>classes.open()],['Keep exploring']]);
  }
}

function syncHud() {
  const p=game.player;
  const goal=game.goal;
  const first=goal?.[0]==='guide' && !game.target;
  const gathering=!game.practising && goal?.[0]==='tree';
  if (objective.classList.contains('gathering')!==gathering) objective.classList.toggle('gathering',gathering);
  text(byId('goal'),game.practising && goal?'Resume patrol':
    first && touch.matches?'Tap to meet the guide':goal?.[1] || 'Patrol complete');
  text(byId('progress'),game.done.size+'/5');
  text(byId('coins'),game.bag.coins);
  text(byId('logs'),game.bag.logs);
  text(byId('health'),p.hp+'/'+p.max);
  byId('hpfill').style.width=(100*p.hp/p.max)+'%';
  classes.sync();
  text(byId('actLabel'),labels[game.focus?.kind] || 'Attack');
  byId('roll').disabled=game.time<game.rollReady;
  byId('needle').style.transform='rotate('+camera.angle+'rad)';
  if (game.time>=noticeUntil) text(byId('notice'),'');
}
function position(el,x,y) {
  el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';
}
function projectPins() {
  const practising=game.practising;
  const next=!practising && game.goal && game.nearest(game.goal[0]);
  const hero=camera.onScreen(game.player.x,1.1,game.player.z);
  const visible=[];
  const focus=game.focus;
  const candidates=[game.target,next,focus,...game.entities];
  const shown=new Set();
  for (const e of candidates) {
    if (!e?.active || shown.has(e)) continue;
    const lock=e===game.target, goal=e===next;
    if (practising && e.kind!=='dummy' && !e.alert) continue;
    const d=distance(e,game.player);
    if (!lock && !goal && !(e.enemy && (d<5.8 || e.alert)) && !(e.kind==='guide' && d<5)
        && !(e.kind==='bank' && d<4 && !next) && !(e.kind==='tree' && e===focus)) continue;
    const pt=camera.onScreen(e.x,heights[e.kind],e.z);
    if (!pt || pt.x<54 || pt.x>camera.width-54 || pt.y<47 || pt.y>camera.height-22) continue;
    const x=pt.x,y=pt.y-5;
    // Never place a bystander's label through the player’s face.
    if (hero && Math.abs(hero.x-x)<96 && Math.abs(hero.y-y+16)<42 && !lock && !goal) continue;
    if (visible.some(p=>Math.abs(p.x-x)<134 && Math.abs(p.y-y)<44)) continue;
    visible.push({x,y}); shown.add(e);
    if (!pins.has(e)) {
      const b=document.createElement('button');
      b.appendChild(document.createElement('span'));
      if (e.kind==='tree') b.appendChild(logIcon());
      b.appendChild(document.createElement('b'));
      b.onclick=()=>{ b.blur(); game.select(e); };
      overlay.appendChild(b); pins.set(e,b);
    }
    const b=pins.get(e);
    b.hidden=false;
    b.className='pin'+(lock&&e.enemy?' lock':goal||lock?' goal':'')+(e.kind==='tree'?' timber':'');
    const hp=e.max && (lock || e.alert);
    text(b.firstChild,(goal && e.kind!=='tree'?'◆ ':'')+(e.kind==='bank'?'Bank':e.name)+(hp?' · '+e.hp:''));
    b.lastChild.hidden=!hp;
    if (hp) b.style.setProperty('--left-hp',100*e.hp/e.max+'%');
    position(b,x,y);
  }
  for (const [e,el] of pins) if (!shown.has(e)) el.hidden=true;
  for (let i=numbers.length-1;i>=0;i--) {
    const {el,at,e,offset}=numbers[i], age=(game.time-at)/.78;
    if (age>=1) { el.remove(); numbers.splice(i,1); continue; }
    const pt=camera.onScreen(e.x,e.kind==='chicken' ? .68 : 1.32,e.z);
    el.hidden=!pt;
    if (pt) position(el,pt.x+offset,pt.y-age*67);
    el.style.opacity=Math.min(1,3*(1-age));
  }
}

// Projected vertical capsules make small enemies tappable even in a high
// camera view. The closest matching model wins over ground behind it.
function pick(x,y) {
  let choice=null, score=Infinity;
  for (const e of game.entities) {
    if (!e.active) continue;
    const tree=e.kind==='tree';
    const top=camera.onScreen(e.x,heights[e.kind],e.z), foot=camera.onScreen(e.x,0,e.z);
    if (!top || !foot) continue;
    const radius=Math.max(18,foot.scale*(tree ? .89 : e.kind==='bank'?1.13:.54));
    const midY=(foot.y+top.y)/2;
    const a=(x-(top.x+foot.x)/2)/radius, b=(y-midY)/Math.max(21,Math.abs(foot.y-top.y)*.56);
    const value=a*a+b*b;
    if (value<1.15 && value<score) { choice=e; score=value; }
  }
  return choice;
}
const input=controls(canvas,camera,game,(x,y)=>{
  const e=pick(x,y);
  if (e) game.select(e);
  else game.walkTo(camera.ground(x,y));
},help,()=>classes.open());
const classes=classUI(game,panel,()=>{input.reset();loop.invalidate();});
byId('home').onclick=fullGame;
byId('close').onclick=()=>panel.close();
panel.onclose=()=>{ document.activeElement?.blur(); loop.invalidate(); };
canvas.addEventListener('pointermove',e=>{
  if (e.pointerType==='mouse' && !e.buttons) canvas.classList.toggle('aim',!!pick(e.clientX,e.clientY));
});

function paint(delta=0) {
  if (lost) return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if (!w || !h) return;
  const density=renderer.software?0:Math.min(2,window.devicePixelRatio||1,Math.sqrt(2200000/(w*h)));
  const width=Math.round(w*density), height=Math.round(h*density);
  if (density && (canvas.width!==width || canvas.height!==height)) { canvas.width=width; canvas.height=height; }
  if (delta>0 && !panel.open) {
    const dt=Math.min(renderer.software?.185:.075,delta/1000), movement=input.sample(dt);
    const steps=Math.max(1,Math.ceil(dt*60));
    for (let i=0;i<steps && !panel.open;i++) game.tick(dt/steps,movement);
  }
  camera.follow(game.player,w,h);
  if (updateSun) { renderer.sunlight(); updateSun=false; }
  renderer.moving.reset();
  drawLiving(renderer.moving,game,camera);
  renderer.draw(camera,game.player);
  syncHud();
  projectPins();
  if (preview.classList.contains('loading')) {
    if (!renderer.software && (renderer.gl.isContextLost() || renderer.gl.getError()!==renderer.gl.NO_ERROR)) {
      throw Error('Could not render the opening scene');
    }
    preview.classList.remove('loading');
  }
}

function unavailable(err,failed=renderer?.software||lowGraphics) {
  if (!failed) {
    // Keep the original canvas as the input and focus surface even if
    // its WebGL context was already created and then lost.
    start(true);
    return;
  }
  if (err) console.error(err);
  lost=true;
  input.reset();
  preview.classList.add('loading');
  byId('error').hidden=false;
}
function frame(_time,delta) {
  try {
    if (panel.open && classes.showing()) classes.frame(_time);
    else paint(delta);
  } catch (err) { unavailable(err); }
}

const loop=new LoopController({
  onFrame:frame,
  wantsFrame:()=>!lost && (!panel.open || classes.showing()),
  onPause:input.reset,
});
useLoopController(loop);
function start(soft=lowGraphics) {
  try {
    if(soft){
      if(!cpuCanvas){
        cpuCanvas=document.createElement('canvas');
        cpuCanvas.className='districtSurface';
        cpuCanvas.setAttribute('aria-hidden','true');
        canvas.before(cpuCanvas);
      }
      renderer=new PortableDistrict(cpuCanvas);
      renderer.setTown(buildTown(game,1));
      preview.classList.add('software');
    } else {
      renderer=new DistrictRenderer(canvas);
      renderer.setTown(buildTown(game));
      preview.classList.remove('software');
    }
    lost=false; byId('error').hidden=true;
    // An embedded document can be visible without keyboard focus. Render
    // its opening view before the clock decides whether gameplay can run.
    paint();
    loop.start(); loop.invalidate();
  } catch (err) {
    unavailable(err,soft);
  }
}
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault(); if(!renderer?.software)unavailable();
});
canvas.addEventListener('webglcontextrestored',()=>{if(!lowGraphics)start(false);});
function resize() {
  if (!renderer || lost) return;
  if (loop.active) loop.invalidate();
  else frame(0,0);
}
window.addEventListener('resize',resize);
if (typeof ResizeObserver!=='undefined') new ResizeObserver(resize).observe(canvas);
// A link from the class reference may request one of the three paths
// and a walk to the dummies. It can never equip real gear or issue a cast.
const selected=route.get('path');
const path=game.job.id===route.get('class')&&/^[0-2]$/.test(selected)
  ? AWAKENINGS[game.job.id]?.[Number(selected)] : null;
if(path)game.drill.specialise(path);
if(route.get('practice')==='1')game.practice();
if(path)event('notice',game.job.name+' · '+path.name);
if (touch.matches) {
  text(byId('controls'),'Tap the ground to walk. Drag to turn and pinch to zoom. Tap your class to change it. Hold a skill to read its effects.');
  byId('swap').title='Change class and view skills';
}
start();
