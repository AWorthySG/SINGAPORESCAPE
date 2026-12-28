// A player can study a move without equipping another class, using an
// ability, spending supplies, or starting a fight. Use the world renderer
// directly so scrubbing backwards never creates gameplay events.
import { studyControls } from './moveStudy.js';
import { turnModel } from './turnModel.js';
import { requestGameFrame } from '../core/loop-controller.js';
import { abilityForClass, vehiclePassive } from '../data/abilities.js';
import { classAttackArt, skillFlourish } from '../data/classAttackArt.js';
import { classSpell } from '../data/magic.js';
import { magicContact, magicShot } from '../data/magicShots.js';
import { burstSize } from '../data/rangedShots.js';
import { CLASS_BY_ID, starterWeapon, weaponTypeOf } from '../data/classes.js';
import { canDualWield, starterOffhand } from '../game/equipment.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { isArrow, loadedRound } from '../game/rounds.js';
import { SHORTBOW_ARROWS } from '../game/volleys.js';
import { shotFlightProgress } from '../render/airdepth.js';
import { drawClassAttack } from '../render/classAttackFx.js';
import { shotContactMs } from '../render/fxdepth.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { itemIconImage } from '../render/icons.js';
import { drawFlight, rangedKind } from '../render/skills/flight.js';
import { drawShadow, drawPlayer } from '../render/sprites.js';
import { drawRide } from '../render/vehicleRide.js';
import { heroReady, prefersReducedMotion } from './title.js';

function loadout(game, cls, skill) {
  if (game.jobClass === cls && game.currentAbilities().includes(skill)) {
    return equippedWeaponAppearance(game.equipment, cls);
  }
  const weaponId = starterWeapon(cls);
  const dualWield = canDualWield(weaponId, cls);
  return { hasWeapon: true, weaponId, dualWield, offhandWeaponId: dualWield ? starterOffhand(cls) : null };
}

function skillMark(cls, skill, weaponType, stage) {
  return { ...classAttackArt(cls, skill, stage, weaponType), stage, weaponType, key: skill.key,
    flourish: skillFlourish(skill, stage), size: skill.tier === 'ultimate' ? 1.5 : 1.06 };
}

function preview(button, game, skill, cls) {
  const view = document.createElement('span');
  view.className = 'skill-view';
  view.innerHTML = '<canvas width="640" height="320" aria-hidden="true"></canvas>'
    + '<span><button type="button">Pause</button><input type="range" min="0" max="1000" step="1" aria-label="Animation position"></span>';
  button.after(view);
  const canvas = view.querySelector('canvas'), ctx = canvas.getContext('2d');
  const control = view.querySelector('button'), slider = view.querySelector('input');
  const gear = loadout(game, cls, skill);
  const equippedHere = game.jobClass === cls && game.currentAbilities().includes(skill);
  const mounted = vehiclePassive(cls);
  const demo = mounted?.id === skill.id;
  const calm = game.reduceMotion || prefersReducedMotion();
  const info = { jobClass: cls, weapon: weaponTypeOf(gear.weaponId), dual: gear.dualWield,
    offhand: gear.offhandWeaponId, variant: 0 };
  // The passive has no cast of its own. Show a normal mounted attack
  // during the ride, without inventing an ultimate or spending supplies.
  if (demo) info.strike = true;
  if (mounted) info.calm = calm;
  const opts = { ...gear, jobClass: cls, weaponType: CLASS_BY_ID[cls].style, fx: 1,
    gait: { phase: 0, move: 0, turn: 0, run: false } };
  const first = sampleActiveSkill(skill.id, 0, info);
  const peak = first.hits?.length ? Math.min(...first.hits) : .5;
  const magic = (skill.mode || opts.weaponType) === 'magic';
  const attacks = first.kind === 'combat' && first.hits?.length;
  const chosen = game.jobClass === cls ? game.player?.spell : null;
  const spell = magic && attacks ? magicShot(info.weapon, classSpell(cls, chosen), skill.id) : null;
  const kind = attacks && (spell?.kind || rangedKind(info.weapon));
  const caster = (magic || (mounted && !demo && skill.kind !== 'attack'))
    && skillMark(cls, skill, info.weapon, spell && !skill.strike ? 'cast' : 'support');
  const impact = spell && skillMark(cls, skill, info.weapon, 'hit');
  // Keep the target in the frame for falling blades, rings and landings.
  // Sanctuary spreads up to 84 rig pixels either side of the target.
  const wide = spell?.el === 'sanctuary';
  const scale = wide ? 2.9 : magic ? 3.7 : 4.4;
  const originX = wide ? 147 : spell ? 196 : kind ? 162 : 282;
  const originY = wide ? 237 : magic ? 244 : 253;
  const equipped = game.jobClass === cls ? game.equipment : null;
  const roundId = kind === 'bullet' && equipped ? loadedRound(equipped, info.weapon) : null;
  const quiver = equipped?.ammo;
  const ammo = kind === 'arrow' && quiver?.qty > 0 && isArrow(quiver.id) ? quiver.id : null;
  const rodTip = kind === 'rod_hook' ? {} : null;
  const releases = [];
  const staged=!!game.camera?.view3d?.portrait;
  const duration = staged ? 1710 : demo ? 1800 : 1250;
  // Leave the end of the clip for the spell's impact. Reduced motion
  // starts on a visible spell frame, including the blade entering from above.
  const travel = spell ? Math.min(.31, (1 - peak) * .58) : 0;
  const still = peak + travel * (spell?.el === 'judgement' ? .65 : .46);
  let playing = !calm;
  let u = playing ? 0 : still, last = null, pending = false;

  // The slider can jump straight to recovery. Sample each hand at its
  // actual release marker before clearing the canvas for the requested
  // pose. No combat events or supply changes are needed for a replay.
  function capture(index, marker, span) {
    const hand = { want: 1 }, tool = {};
    const anim = sampleActiveSkill(skill.id, marker, info);
    anim.attackSerial = hand.want;
    ctx.setTransform(scale, 0, 0, scale, originX, originY);
    drawPlayer(ctx, 0, -15, { ...opts, anim, time: marker * duration, swingK: marker,
      shotHands: { [index ? 'off' : 'main']: hand }, professionHand: tool, rodTip });
    const tip = rodTip?.x != null ? rodTip : hand.serial === hand.want ? hand : tool;
    if (tip.x == null && !spell) return null;
    const x = tip.x == null ? 15 : (tip.x - originX) / scale;
    const y = tip.y == null ? -18 : (tip.y - originY) / scale;
    if (spell) {
      const contact = Math.min(magicContact(kind), (1 - marker - travel) * duration);
      return [{ ...spell, x, y, ex: (canvas.width - originX) / scale - (wide ? 87 : 32), ey: -17,
        fromCaster: true, contact, maxLife: travel * duration + contact }];
    }
    const ex = (canvas.width - originX) / scale + 20;
    const ey = kind === 'bullet' ? y : -17;
    const count = info.weapon === 'shortbow' ? SHORTBOW_ARROWS : 1;
    return Array.from({ length: count }, (_, i) => ({
      kind, gun: info.weapon, ability: skill.id, roundId, ammo,
      burst: burstSize(info.weapon, skill, info.dual, index > 0),
      thrown: kind === 'shuriken' ? (index ? gear.offhandWeaponId : gear.weaponId) : null, fromCaster: true,
      x, y, ex, ey: ey + (i - (count - 1) / 2) * 15, arc: Math.min(9, (ex - x) * .075),
      // The hook starts at the release point. The line follows the live tip.
      rodX: x, rodY: y, maxLife: span * duration,
    }));
  }

  let angle=attacks?.053:-.344;
  let study;
  const subject={type:'lesson',classId:cls,move:skill,action:demo?'attack':skill.id,
    target:!!attacks,effects:true,variant:0,period:duration*.001,roundId,ammo,
    volley:{kind,magic:spell}};
  function seek(at){
    playing=false;
    u=Math.max(0,Math.min(1,at));
    last=null;
    paintSoon();
  }
  if (staged) {
    canvas.removeAttribute('aria-hidden');
    canvas.height=390;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',skill.name + ' in 3D. Drag or press the arrow keys to rotate.');
    turnModel(canvas,angle,value=>{ angle=value; paintSoon(); });
    study=studyControls(view,subject,equippedHere,seek,paintSoon);
  }
  function draw() {
    slider.value = String(Math.round(1000 * u));
    const label = playing ? 'Pause' : u >= 1 ? 'Replay' : 'Play';
    if (control.textContent !== label) control.textContent = label;
    if(study){
      subject.phase=u;
      const shown=!!game.camera?.view3d?.portrait?.(ctx,{classId:cls,subject,
        worn:equippedHere,gear,time:u*duration/1000,yaw:angle,tilt:.222});
      study.show(shown);
      if(shown)return;
    }
    const anim = sampleActiveSkill(skill.id, u, info);
    const time = u * duration;
    if (kind) {
      // Paired clips may lead with the far hand. Keep the weapon's own
      // marker order and leave time to finish both flights before replay.
      anim.hits.forEach((marker, index) => {
        const span = spell ? 1 - marker : Math.min(kind === 'bullet' ? .26 : .39, 1 - marker);
        if (u >= marker && u < marker + span) releases[index] ??= capture(index, marker, span);
      });
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (mounted) {
      // Leave room ahead for the bumper or the fully extended sling.
      const x = demo ? 165 + 237 * u : 261;
      drawRide(ctx, cls, x, 263, demo ? 172 : 210, 1, time, !calm && (demo || !!attacks), anim);
      if (caster && u >= .12) {
        ctx.setTransform(3.5, 0, 0, 3.5, x, 263);
        drawClassAttack(ctx, caster, 0, -19, (u - .12) / .82, game.lowFx, calm);
      }
    } else {
      ctx.setTransform(scale, 0, 0, scale, originX, originY);
      drawShadow(ctx, 0, 0, 11, 4);
      drawPlayer(ctx, 0, -15, { ...opts, anim, time, rodTip, swingK: anim.kind === 'combat' ? u : -1 });
      if (caster && u >= .12) {
        const support = caster.stage === 'support';
        drawClassAttack(ctx, caster, 0, support ? -14 : -21, (u - .12) / (support ? .82 : peak + .1), game.lowFx, calm);
      }
      releases.forEach((shots, index) => {
        if (!shots) return;
        const elapsed = (u - anim.hits[index]) * duration;
        if (elapsed < 0) return;
        for (const shot of shots) {
          shot.life = shot.maxLife - elapsed;
          if (shot.life > 0) drawFlight(ctx, shot, shotFlightProgress(shot), { rodTip, calm, detail: !game.lowFx });
          if (impact) {
            const at = shotContactMs(shot);
            const age = (elapsed - at) / ((1 - peak) * duration - at);
            // Leave space for the teacher's marking and other tool landings.
            if (age >= 0) drawClassAttack(ctx, impact, shot.ex, shot.ey - (shot.contact ? 25 : 6), age, game.lowFx, calm);
          }
        }
      });
    }
  }

  function tick(now) {
    pending = false;
    if (!view.isConnected) return;
    if (!view.getClientRects().length) {
      playing = false;
      control.textContent = 'Play';
      return;
    }
    if ((!study || !game.camera?.view3d?.portrait) && !heroReady(cls)) return paintSoon();
    if (playing && last != null) {
      u = Math.min(1, u + Math.min(75, now - last) * (study?.speed ?? 1) / duration);
      if (u >= 1) playing = false;
    }
    last = now;
    draw();
    if (playing) paintSoon();
  }
  function paintSoon() {
    if (!pending) { pending = true; requestGameFrame(tick); }
  }
  slider.oninput = () => seek(Number(slider.value) / 1000);
  control.onclick = () => {
    if (!playing && u >= 1) { u = 0; if(!study)info.variant++; releases.length = 0; }
    playing = !playing;
    last = null;
    paintSoon();
  };
  // On a still frame there is no subsequent draw to pick up a late
  // weapon image. Listen on each actual image, not on the canvas.
  for (const id of [gear.weaponId, gear.offhandWeaponId, gear.shieldId]) {
    const img = id && itemIconImage(id);
    if (img && !img.complete) img.addEventListener('load', () => { releases.length = 0; paintSoon(); }, { once: true });
  }
  paintSoon();
}

export function bindSkillPreviews(container, game) {
  container.addEventListener('click', e => {
    const button = e.target.closest('[data-preview-skill]');
    if (!button || !container.contains(button)) return;
    const cls = button.dataset.previewClass, skill = abilityForClass(button.dataset.previewSkill, cls);
    if (!skill || !CLASS_BY_ID[cls]) return;
    const open = container.querySelector('[data-preview-skill][aria-expanded="true"]');
    if (open) {
      if (open.nextElementSibling?.classList.contains('skill-view')) open.nextElementSibling.remove();
      open.setAttribute('aria-expanded', 'false');
      open.setAttribute('aria-label', 'Preview ' + abilityForClass(open.dataset.previewSkill, open.dataset.previewClass).name);
      open.textContent = game.camera?.view3d?.portrait ? '3D preview' : 'Preview';
    }
    if (open === button) return;
    button.textContent = 'Close preview';
    button.setAttribute('aria-label', 'Close preview of ' + skill.name);
    button.setAttribute('aria-expanded', 'true');
    preview(button, game, skill, cls);
  });
}
