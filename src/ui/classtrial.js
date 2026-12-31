import { BESTIARY_ART_REVISION } from '../config.js';
import { CLASS_BY_ID, starterWeapon } from '../data/classes.js';
import { getItem, MELEE_REACH } from '../data/items.js';
import { shortcutChord } from '../data/keyboard.js';
import { abilitiesFor, CLASS_TECHNIQUES, vehiclePassive } from '../data/abilities.js';
import { HERO_CLIPS } from '../render/heroanim.js';
import { arenaPlayback } from '../render/skills/arenaFx.js';
import { baseAttackSeconds } from '../game/gear.js';
import { HeroStage, heroReady, swingActor } from './title.js';
import { gameNow } from '../core/loop-controller.js';
import { laneCombos } from './laneCombos.js';
import { makeClassDrill } from './classtrial-drills.js';

const LANE_TILES = 17;
const DUMMY_TILE = 14;
const START_TILE = 5;
const SPEED = 8;
const DEFAULT_REACH = { melee: MELEE_REACH, ranged: 12, dance: 3 };
const MOVEMENT_KEYS = { arrowleft: -1, a: -1, arrowright: 1, d: 1 };
const limit = (x) => Math.max(1, Math.min(LANE_TILES - 1, x));

// Give the last two melee tiles more room than the approach. Positions,
// range marks, projectiles, the 3D portrait and tap input share one lens.
// The Sorcerer's third target needs a lane of its own on the left.
const standardLane = [[0, 0], [1, .10], [10, .25], [12, .36], [14, .69], [16, .90], [17, 1]];
const crowdLane = [[0, 0], [1, .10], [10, .20], [11, .405], [14, .68], [16, .94], [17, 1]];

export function trialLane(classId) {
  const points = classId === 'sorcerer' ? crowdLane : standardLane;
  function map(value, from, to) {
    if (value <= 0) return 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      if (value <= b[from]) return a[to] + (b[to] - a[to]) * ((value - a[from]) / (b[from] - a[from]));
    }
    return points[points.length - 1][to];
  }
  return { position: tile => map(tile, 0, 1), tileAt: fraction => map(fraction, 1, 0) };
}

/** A practice lane with its own actor and input, kept outside the live character. */
export function mountClassTrial(body, classId, { still, onBack, camera }) {
  const cls = CLASS_BY_ID[classId];
  const passive = vehiclePassive(classId);
  const speed = SPEED * (passive?.ride.speed ?? 1);
  const weapon = starterWeapon(classId), item = getItem(weapon);
  const reach = cls.style === 'magic' ? 8 : item.equip?.range || DEFAULT_REACH[cls.style];
  const interval = baseAttackSeconds(weapon, classId) * 1000;

  const { position, tileAt } = trialLane(classId);
  const heading = body.parentElement?.querySelector('#modal-title');
  const savedTitle = heading?.textContent;
  if (heading) heading.textContent = 'Practice lane';
  const picker = [...body.children];
  const pickerScroll = body.scrollTop;
  for (const el of picker) el.classList.add('class-trial-hidden');
  const trial = body.ownerDocument.createElement('section');
  trial.className = 'class-trial';
  trial.setAttribute('aria-labelledby', 'class-trial-title');
  trial.innerHTML = `<div class="class-trial-stage"><header class="class-trial-head"><button type="button" class="class-trial-back" aria-label="Back to classes">Back<span> to classes</span></button>
    <h3 id="class-trial-title"></h3><p class="class-trial-weapon"></p></header>
    <div class="class-trial-field" tabindex="0" role="group" aria-label="Practice lane" aria-describedby="class-trial-controls">
      <span class="class-trial-distance" aria-hidden="true"></span>
      <div class="class-trial-range" aria-hidden="true"></div>
      <img class="class-trial-dummy" src="assets/creatures/species/scarecrow.webp${BESTIARY_ART_REVISION}" width="256" height="256" alt="Straw training dummy" draggable="false">
      <span class="class-trial-mark" role="status" hidden></span>
      <canvas aria-hidden="true"></canvas>
    </div>
    <div class="class-trial-buttons"><button type="button" data-move="-1" aria-label="Move left">←</button>
      <button type="button" data-move="1" aria-label="Move right">→</button>
      <button type="button" class="class-trial-attack">Attack</button></div>
    <p class="class-trial-status" role="status"></p>
    <p id="class-trial-controls">Tap the ground to move.<span> Use the arrow keys to move and Space to attack when the lane has focus.</span></p></div>`;
  body.appendChild(trial);
  trial.querySelector('h3').textContent = `Try ${cls.name}`;
  const pace = new Intl.NumberFormat('en-SG', { maximumFractionDigits: 3 }).format(interval / 1000);
  trial.querySelector('.class-trial-weapon').textContent = `${item.name} · ${reach} ${reach === 1 ? 'tile' : 'tiles'} of reach · ${pace} s per attack`;
  const field = trial.querySelector('.class-trial-field');
  const dummy = trial.querySelector('.class-trial-dummy');
  const marker = trial.querySelector('.class-trial-mark');
  const status = trial.querySelector('.class-trial-status');
  const distance = trial.querySelector('.class-trial-distance');
  const percent = tile => position(tile) * 100 + '%';
  field.style.setProperty('--dummy-x', percent(DUMMY_TILE));
  field.style.setProperty('--range-left', percent(Math.max(0, DUMMY_TILE - reach)));
  field.style.setProperty('--range-right', (1 - position(DUMMY_TILE + reach)) * 100 + '%');
  const actor = { classId, fx: 1, calm: still, gait: { phase: 0, move: 0, run: false }, attackMs: Math.max(120, Math.min(380, interval * .9)) };
  if (passive) actor.rideAim = { dx: 0, dy: 0 };
  let nextAttack = 0, hitAt = 0, lastHit = 0, hits = 0, attackQueued = false;
  const say = (words) => { if (status.textContent !== words) status.textContent = words; };
  const skills = [...abilitiesFor(cls.style, classId), CLASS_TECHNIQUES[classId]];
  const showFlight = !still && (cls.style === 'ranged' || cls.style === 'magic');
  const strike = (now, key, hit = true) => {
    if (!camera?.view3d?.stage && !heroReady(classId)) { say('Loading this class…'); return false; }
    actor.fx = x <= DUMMY_TILE ? 1 : -1;
    destination = x;
    const skill = skills.find(a => a?.key?.toLowerCase() === key);
    if (!skill) return;
    const flight = hit && showFlight ? arenaPlayback(classId, skill, skill.key, true) : null;
    let struck = false;
    swingActor(actor, now, {
      id: skill.id, strike: hit, duration: skill.tier === 'ultimate' ? 620 : 480,
      draw: flight?.draw,
      capture(frame, at) {
        // The dummy reacts to the first connecting hand. A guard has
        // its own animation and does not jolt the dummy.
        if (hit && !struck && frame.u >= (frame.hits?.length ? Math.min(...frame.hits) : .5)) {
          struck = true;
          lastHit = at;
        }
        return flight?.capture(frame, at);
      },
    });
    return true;
  };
  const mark = (kind, at, label = '') => {
    if (field.dataset.drillMark === kind && marker.textContent === label) return;
    field.dataset.drillMark = kind;
    marker.hidden = !kind;
    marker.textContent = label;
    if (kind) marker.style.left = percent(at);
  };
  const drill = makeClassDrill(classId, DUMMY_TILE, { say, strike, mark });
  let x = drill ? DUMMY_TILE - drill.distance : START_TILE;
  let destination = x, previousTime = gameNow();
  const inReach = () => Math.abs(x - DUMMY_TILE) <= reach;

  if (drill) {
    say(drill.intro);
    if (classId === 'sorcerer') {
      for (const offset of [-3, 1.2]) {
        const other = dummy.cloneNode(false);
        other.classList.add('class-trial-neighbour');
        other.alt = '';
        other.style.setProperty('--dummy-x', percent(DUMMY_TILE + offset));
        field.appendChild(other);
      }
    }
  }
  const coach=laneCombos(trial,cls,skills,drill,{
    say,
    reset(guided){
      drill?.restart();
      attackQueued=false; hitAt=0; lastHit=0; nextAttack=0;
      actor.playback=actor.attackAt=actor.swingWant=null;
      mark('');
      x=destination=DUMMY_TILE-(guided?drill.distance:Math.min(reach*.876,DUMMY_TILE-START_TILE));
      actor.fx=1;
    },
    play(now,key,guided,skill) {
      attackQueued=false; hitAt=0;
      if(guided)return drill.use(key,x,now);
      const hit=skill.kind==='attack'||!!skill.strike;
      if(hit&&!inReach()){
        say('Move closer to the dummy to use '+skill.name+'.');
        return false;
      }
      return strike(now,key,hit);
    },
  });

  const attack = (now = gameNow()) => {
    if (now < nextAttack || hitAt) { attackQueued = true; return; }
    if (!camera?.view3d?.stage && !heroReady(classId)) { say('Loading this class…'); attackQueued = true; return; }
    attackQueued = false;
    actor.fx = x <= DUMMY_TILE ? 1 : -1;
    destination = x;
    const flight = showFlight && inReach() ? arenaPlayback(classId, {}, null, true) : null;
    swingActor(actor, now, flight);
    const contact = (HERO_CLIPS[actor.clip]?.hits?.[0] ?? .5) * actor.attackMs;
    nextAttack = now + Math.max(interval, contact);
    if (inReach()) hitAt = now + contact;
    else say('Out of reach. Move closer to the dummy.');
  };
  const stage = new HeroStage(trial.querySelector('canvas'), (w, h, now) => {
    const dt = Math.max(0, Math.min(80, now - previousTime));
    previousTime = now;
    const step = Math.sign(destination - x) * Math.min(Math.abs(destination - x), dt * speed / 1000);
    x += step;
    if (step) actor.fx = Math.sign(step);
    actor.gait.phase += Math.abs(step);
    actor.gait.move = Number(!!step);
    coach.watch(now, x);
    const label = inReach() ? 'In reach' : 'Move closer';
    if (distance.textContent !== label) {
      distance.textContent = label;
      distance.classList.toggle('distant', !inReach());
    }
    if (hitAt && now >= hitAt) {
      hitAt = 0;
      lastHit = now;
      hits++;
      say(`${hits} ${hits === 1 ? 'attack' : 'attacks'} landed.`);
    }
    if (attackQueued && now >= nextAttack) attack(now);
    dummy.classList.toggle('hit', !still && lastHit > 0 && now - lastHit < 140);
    const scale = Math.min(w / (passive ? 308 : 232), h / 96, 2.55);
    const centre = position(x) * w;
    const targetX = position(DUMMY_TILE) * w;
    if (actor.rideAim) actor.rideAim.dx = Math.max(1, Math.abs(targetX - centre) / scale);
    return [{ actor, x: centre, y: h * .83, scale, targetX, inReach:inReach(),
      targets: classId === 'sorcerer' ? [-3, 1.2].map(i => position(DUMMY_TILE + i) * w) : [],
      hurt:lastHit&&!still?Math.max(0,1-(now-lastHit)/192):0,mark:field.dataset.drillMark }];
  }, { fps: 40, camera, mode:'trial' });

  const move = (direction, repeat = false) => {
    attackQueued = false;
    const distance = repeat ? .8 : (drill ? 2 : 2.5);
    destination = limit((repeat ? x : destination) + direction * distance);
  };
  field.addEventListener('click', (event) => {
    const box = field.getBoundingClientRect();
    if (!(field.clientWidth > 0)) return;
    attackQueued = false;
    destination = limit(tileAt((event.clientX - box.left - field.clientLeft) / field.clientWidth));
    field.focus({ preventScroll: true });
  });
  for (const button of trial.querySelectorAll('[data-move]')) button.addEventListener('click', () => move(Number(button.dataset.move)));
  trial.querySelector('.class-trial-attack').addEventListener('click', () => attack());
  const back = () => {
    stage.stop();
    trial.remove();
    if (heading) heading.textContent = savedTitle;
    for (const el of picker) el.classList.remove('class-trial-hidden');
    body.scrollTop = pickerScroll;
    onBack();
  };
  trial.querySelector('.class-trial-back').addEventListener('click', back);
  trial.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const direction = Object.hasOwn(MOVEMENT_KEYS, key) && MOVEMENT_KEYS[key];
    const skillKey = shortcutChord(event).toLowerCase();
    // The native menu keeps focus after a choice. The player can start
    // the sequence straight away. Arrows and Space still operate the menu.
    if (coach.handles(skillKey)) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) coach.use(skillKey);
      return;
    }
    if (event.target.tagName === 'SELECT') return;
    if (!direction && key !== 'escape' && (key !== ' ' || event.target !== field)) return;
    event.preventDefault();
    event.stopPropagation();
    if (direction) move(direction, event.repeat);
    else if (key === 'escape') back();
    else attack();
  });
  body.scrollTop = 0;
  field.focus({ preventScroll: true });
}
