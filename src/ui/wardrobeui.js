import { turnModel } from './turnModel.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { requestGameFrame, setGameTimeout } from '../core/loop-controller.js';
import { CLASS_BY_ID, weaponTypeOf } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { outfitOptions } from '../game/personal.js';
import { drawPlayer } from '../render/sprites.js';

// A static frame shared by the wardrobe and the small phone gear preview.
// Repaint on a loadout change, with a bounded retry while the art loads.
export function drawWardrobe(canvas, game, scale = 3) {
  const weapons = { ...equippedWeaponAppearance(game.equipment, game.jobClass), ...outfitOptions(game) };
  const weaponType = game.combatMode();
  const jobClass = game.jobClass;
  const view=game.camera?.view3d;
  const signature = JSON.stringify([jobClass, weaponType, weapons, scale, !!view,
    game.islandLife?.scarf, ...['body','head','cape'].map(slot=>game.equipment?.get?.(slot))]);
  if (canvas.dataset.appearance === signature) return;
  canvas.dataset.appearance = signature;
  canvas.width = canvas.height = scale * 80;
  canvas.setAttribute('role', 'img');
  const role = CLASS_BY_ID[jobClass]?.name || 'Character';
  const items = [weapons.weaponId, weapons.offhandWeaponId, weapons.shieldId].filter(Boolean).map((id) => getItem(id).name);
  canvas.setAttribute('aria-label', items.length ? role + ' wielding ' + items.join(' and ') : role + ', unarmed');
  const context = canvas.getContext('2d');
  if (!context) return;
  if (view?.portrait) {
    const pose=ready(game);
    canvas.width = canvas.height = scale===3 ? 524 : 210;
    if (view.portrait(context,pose)) {
      if(scale===3)turnModel(canvas,pose.yaw,yaw=>view.portrait?.(context,{...pose,yaw}));
      return;
    }
  }
  const draw = () => {
    if (!canvas.isConnected || canvas.dataset.appearance !== signature) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.scale(scale, scale);
    drawPlayer(context, 40, 48, {
      ...weapons, jobClass, weaponType, fx: 1,
      calm: true, finish: { time: 0, still: true },
    });
    context.restore();
  };
  draw();
  for (const ms of [100, 400, 1000]) setGameTimeout(draw, ms);
}

export function openWardrobe(ui) {
  ui.openModal('Character preview', (body) => {
    const wrap = document.createElement('div');
    wrap.className = 'field-panel wardrobe';
    const canvas = document.createElement('canvas');
    wrap.append(canvas);
    body.replaceChildren(wrap);
    if (!ui.game.camera?.view3d?.portrait || !inspect(wrap,canvas,ui.game)) drawWardrobe(canvas, ui.game);
    const edit = document.createElement('button');
    edit.className = 'wm-go';
    edit.textContent = 'Change outfit and weapon finish';
    edit.onclick = () => ui.openPersonal('wardrobe');
    wrap.append(edit);
  });
  ui.modal.kind = 'wardrobe';
}

function ready(game) {
  const classId=game.jobClass||'novice';
  const ride=['grab_driver','bus_captain','delivery_rider'].includes(classId);
  return {classId,worn:true,zoom:ride?.303:.395,yaw:-.349,y:ride?.766:.806};
}

function inspect(wrap,canvas,game) {
  const view=game.camera.view3d;
  const ctx=canvas.getContext('2d'), pose=ready(game);
  if (!ctx) return false;
  canvas.width=canvas.height=720;
  if(!view.portrait(ctx,pose))return false;
  wrap.classList.add('is-3d');
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',(CLASS_BY_ID[pose.classId]?.name||'Player')+' in your current gear');
  const controls=document.createElement('div');
  controls.className='pose-tools';
  controls.innerHTML='<p>Drag to turn your character</p>'
    +'<div><button type="button">↶ Left</button><button type="button">Front</button><button type="button">Right ↷</button></div>'
    +'<div><select aria-label="Preview a move"><option value="rest">Ready stance</option><option value="move">Travel</option>'
    +'<option value="basic">Basic attack</option></select><button type="button" class="pose-play">Play</button></div>';
  const gear=equippedWeaponAppearance(game.equipment,game.jobClass);
  const info={jobClass:game.jobClass,weapon:weaponTypeOf(gear.weaponId),offhand:gear.offhandWeaponId,
    dual:gear.dualWield,variant:0,calm:!!game.reduceMotion};
  const [left,face,right,play]=controls.querySelectorAll('button');
  const pick=controls.querySelector('select');
  const skills=game.currentAbilities().filter(a=>a.kind!=='passive');
  for(const a of skills)pick.add(new Option(a.name,a.id));
  let yaw=pose.yaw,elapsed=0,playing=false,last=null,queued=false;
  const redraw=()=>{
    if (!canvas.isConnected || !view.portrait) return;
    const mode=pick.value,walk=mode==='move'||mode==='rest';
    const skill=skills.find(a=>a.id===mode);
    const progress=elapsed/(walk?2900:skill?.tier==='ultimate'?1530:1190);
    const u=Math.min(1,progress);
    const frame=walk?null:sampleActiveSkill(skill?.id,u,{...info,strike:mode==='basic'?true:undefined});
    const zoom=walk?pose.zoom:pose.zoom*.87;
    view.portrait(ctx,{...pose,zoom,yaw,frame,skillId:skill?.id,walk:mode==='move'?1:0,
      time:elapsed/1000,range:skill?1.098:0});
    if(u>=1){ playing=false; play.textContent='Replay'; }
  };
  const dial=turnModel(canvas,yaw,v=>{yaw=v;redraw();});
  function schedule(){
    if(!queued){queued=true;requestGameFrame(tick);}
  }
  function tick(now){
    queued=false;
    if (!playing||!canvas.isConnected||!view.portrait)return;
    if(last==null||now-last>=30){
      if(last!=null)elapsed+=Math.min(85,now-last);
      last=now;
      redraw();
    }
    if(playing)schedule();
  }
  left.onclick=()=>dial.turn(-Math.PI/4);
  right.onclick=()=>dial.turn(Math.PI/4);
  face.onclick=()=>dial.face(0);
  play.onclick=()=>{
    if(play.textContent==='Replay'){elapsed=0;info.variant++;}
    playing=!playing;
    last=null;
    play.textContent=playing?'Pause':'Play';
    if(playing)schedule();
  };
  pick.onchange=()=>{
    elapsed=0; playing=false;
    play.textContent='Play';
    redraw();
    if(!game.reduceMotion&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)play.click();
  };
  wrap.append(controls);
  return true;
}
