import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Adventure } from '../src/preview-3d/adventure.js';
import { CLASSES } from '../src/data/classes.js';
import { ROSTER } from '../src/preview-3d/classes.js';
import { abilitiesFor, CLASS_TECHNIQUES } from '../src/data/abilities.js';
import { abilityTiming } from '../src/game/skillTiming.js';
import { Camera } from '../src/preview-3d/camera.js';
import { buildTown } from '../src/preview-3d/town.js';
import { Mesh } from '../src/preview-3d/mesh.js';
import { drawLiving } from '../src/preview-3d/live.js';

const still = {x:0,z:0};
function advance(game, seconds) {
  for (let i=0;i<60*seconds;i++) game.tick(1/60,still);
}

test('ground picking follows the orbit, screen size and camera zoom', () => {
  const cam=new Camera();
  for (const angle of [0, .8, Math.PI, -1.5]) for (const [w,h] of [[400,820],[1300,780]]) {
    cam.angle=angle;
    cam.follow(still,w,h);
    const p=cam.onScreen(1,0,-2);
    const point=cam.ground(p.x,p.y);
    assert.ok(Math.abs(point.x-1)<1e-6 && Math.abs(point.z+2)<1e-6);
  }
});

test('3D field trip has local inventory, a working bank, and regrowing trees', () => {
  const game=new Adventure();
  assert.equal(game.focus.kind, 'guide', 'Talk and the gold objective agree before the first tap');
  game.select(game.focus);
  advance(game,3);
  assert.equal(game.goal[0],'tree');
  const tree=game.nearest('tree');
  game.objective();
  advance(game,6);
  assert.equal(game.bag.logs,1);
  assert.equal(tree.active,false);
  game.banking(false);
  assert.equal(game.bank.logs,1);
  assert.equal(new Adventure().bank.logs,0);
  game.banking(true);
  assert.equal(game.bag.logs,1);
  advance(game,25);
  assert.equal(tree.active,true);
});

test('a bow attack releases one arrow and switching weapons does not cancel its flight', () => {
  const game=new Adventure(), chicken=game.nearest('chicken');
  game.changeClass('archer');
  game.select(chicken);
  advance(game,.5);
  assert.equal(game.shots.length,1);
  game.changeClass('swordsman');
  game.stop();
  advance(game,.5);
  assert.equal(chicken.hp,chicken.max-5);
  assert.equal(game.player.tool,'sword');
});

test('static and animated models have complete triangles with finite coordinates', () => {
  const game=new Adventure(), cam=new Camera(), moving=new Mesh();
  cam.follow(game.player,1200,720);
  const {mesh,parts}=buildTown(game);
  assert.equal(parts.reduce((sum,p)=>sum+p.count,0),mesh.count);
  assert.ok(parts.some(p=>p.hidden?.()));
  drawLiving(moving,game,cam);
  for (const m of [mesh,moving]) {
    assert.ok(m.count>0);
    assert.equal(m.count%3,0);
    assert.ok(m.buffer.every(Number.isFinite));
  }
});

function training(id) {
  const g=new Adventure(undefined,id);
  Object.assign(g.player,{x:8.1,z:5.5});
  g.practice();
  return g;
}

test('3D loadouts use the world skills, technique, SP and cooldown timing',()=>{
  assert.deepEqual(ROSTER.map(j=>j.id),CLASSES.map(c=>c.id));
  for (const job of ROSTER) {
    const core=[...abilitiesFor(job.style,job.id),CLASS_TECHNIQUES[job.id]];
    assert.equal(core.length,6);
    assert.deepEqual(job.skills.map(s=>s.id),core.map(s=>s.id));
    for (const [i,skill] of core.entries()) {
      const timing=abilityTiming(skill);
      assert.equal(job.skills[i].costSP,timing.sp);
      assert.equal(job.skills[i].cooldown,timing.cdMs/1000);
      const g=training(job.id), mesh=new Mesh(), cam=new Camera();
      cam.follow(g.player,1200,720);
      if (skill.kind==='passive') {
        assert.equal(g.useSkill(i),false);
        assert.deepEqual(job.ride,skill.ride);
        assert.equal(g.sp,100);
        continue;
      }
      assert.equal(g.useSkill(i),true);
      assert.equal(g.useSkill(i),false);
      assert.equal(g.sp,100-timing.sp);
      assert.equal(g.player.skillId,skill.id);
      for (const seconds of [.1,.2,.2,.2,.3]) {
        advance(g,seconds);
        mesh.reset();
        drawLiving(mesh,g,cam);
        assert.ok(mesh.actorCount>0 && mesh.buffer.every(Number.isFinite),skill.id);
      }
      assert.equal(g.done.size,0);
      assert.equal(g.bag.coins,0);
    }
  }
});

test('basic attacks keep their contact frame and a buffered strike pays once',()=>{
  const g=training('swordsman'), e=g.target;
  advance(g,.1);
  g.useSkill(1);
  assert.equal(g.queuedSkill.id,'battle_focus');
  assert.equal(g.sp,100);
  advance(g,.3);
  assert.equal(e.hp,e.max-5);
  advance(g,.2);
  assert.equal(g.player.skillId,'battle_focus');
  assert.equal(g.queuedSkill,null);
  assert.equal(Math.floor(g.sp),82);
});

test('the three targets receive a shortbow volley or a lined-up rifle shot',()=>{
  for (const id of ['archer','sniper']) {
    const game=training(id);
    game.useSkill(0);
    advance(game,.8);
    assert.ok(game.entities.filter(e=>e.kind==='dummy').every(e=>e.hp<e.max));
    assert.equal(game.bag.coins,0);
  }
});

test('practice class swaps preserve the shared heal cooldown and SP, clearing temporary effects',()=>{
  const g=training('ranger');
  g.player.hp=10;
  g.useSkill(1);
  g.useSkill(0);
  assert.ok(g.buffs.steady_aim && g.buffs.aimed_shot);
  assert.ok(g.combo.next.includes('deadeye'));
  g.useSkill(4);
  assert.equal(g.buffs.manualFinish.name,'Full Draw');
  g.useSkill(3);
  const {sp}=g;
  g.changeClass('wizard');
  assert.equal(g.sp,sp);
  assert.equal(g.player.hp,17);
  assert.equal(g.useSkill(3),false);
  assert.deepEqual(g.buffs,{});
  assert.equal(g.combo,null);
  assert.equal(g.target,null);
  assert.equal(g.changeClass('unknown'),false);
  assert.equal(new Adventure(undefined,'unknown').job.id,'swordsman');
});

test('Hex and Chaos Storm spread one curse and Soul Siphon heals its caster',()=>{
  const g=training('sorcerer');
  g.player.hp=5;
  g.useSkill(0);
  advance(g,.8);
  assert.ok(g.target.curseUntil>g.time);
  g.useSkill(2);
  advance(g,.8);
  assert.ok(g.player.hp>5);
  g.useSkill(4);
  advance(g,1.1);
  assert.ok(g.entities.filter(e=>e.kind==='dummy').every(e=>e.curseUntil>g.time));
});

test('the class shelf mixes styles and local jobs without reordering saved classes', async () => {
  const { CLASS_PLAY, CLASS_TIPS, classShelf } = await import('../src/data/classRoster.js');
  const before = ROSTER.map(job => job.id);
  const shelf = classShelf(ROSTER);
  assert.deepEqual(shelf.slice(0, 2).map(job => job.id), ['swordsman', 'hawker']);
  assert.deepEqual(new Set(shelf), new Set(ROSTER));
  assert.equal(shelf.length, ROSTER.length);
  assert.deepEqual(ROSTER.map(job => job.id), before);
  for (const job of shelf) {
    assert.match(CLASS_PLAY[job.id], /^.{10,54}\.$/, job.id);
    assert.match(CLASS_TIPS[job.id], /^.{10,72}\.$/, job.id);
    assert.notEqual(CLASS_PLAY[job.id], CLASS_TIPS[job.id]);
  }
});

test('the gallery pairs the sixth practice slot with the Adventure shortcut, including for screen readers', async (t) => {
  const { classDetails } = await import('../src/gallery-3d/classes.js');
  const { CLASS_TECHNIQUE_SHORTCUT } = await import('../src/data/keyboard.js');
  const job = ROSTER.find(j => j.id === 'hawker');
  const nodes = [];
  function element() {
    const node = { children: [], appendChild(child) { this.children.push(child); },
      setAttribute(key, value) { this[key] = value; } };
    nodes.push(node);
    return node;
  }
  const previous = globalThis.document;
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  globalThis.document = { createElement: element, getElementById: () => null };
  classDetails(element(), { row: { ...job, job }, s: { action: 'idle' }, tab: 'moves' });
  const skills = nodes.filter(n => n.className === 'btn-row');
  assert.equal(skills.length, 6);
  const last = skills[5];
  const label = cls => last.children.find(n => n.className === cls).textContent;
  assert.equal(String(label('practice-key')), '6');
  assert.equal(label('field-key'), CLASS_TECHNIQUE_SHORTCUT);
  assert.equal(last['aria-label'], job.skills[5].name + ' · Practice 6 · Adventure ' + CLASS_TECHNIQUE_SHORTCUT);
});

test('practice guides the first usable move, yields to a combo and returns to patrol', async () => {
  const { practiceOpener, moves } = await import('../src/preview-3d/combos.js');
  for (const job of ROSTER) {
    const g = new Adventure(() => {}, job.id);
    assert.equal(practiceOpener(g), null);
    g.practice();
    const opener = practiceOpener(g);
    assert.ok(opener && opener.kind !== 'passive', job.id);
    assert.ok(moves[job.id].some(([pair]) => pair[0] === opener.code), job.id);
    if (job.id === 'swordsman') {
      assert.equal(opener.name, 'Parry');
      assert.equal(opener.slot, 3);
      assert.equal(job.skills[5].art, 'shield_wall');
    }
    g.cooldowns[opener.id] = g.time + 3;
    assert.notEqual(practiceOpener(g), opener);
    g.combo = { until: g.time + 1 };
    assert.equal(practiceOpener(g), null);
    g.combo = null;
    g.objective();
    assert.equal(g.target.kind, 'guide');
    assert.equal(g.practising, false);
    assert.equal(practiceOpener(g), null);
  }
});

test('a ground tap and a dodge use a snapshot of their original practice coordinates', () => {
  const g = new Adventure();
  const tile = { x: g.player.x, z: g.player.z };
  const start = { ...tile };
  g.walkTo(tile);
  g.burst(tile, 'dodge');
  tile.x += 1;
  assert.deepEqual(g.path.at(-1), start);
  assert.deepEqual(g.bursts.at(-1), { ...start, kind: 'dodge', t: 0 });
});
