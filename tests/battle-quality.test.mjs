import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BattleQuality } from '../src/world-3d/battleQuality.js';
import { crowdBudget } from '../src/world-3d/crowd.js';

function frames(q, count, gap, work, hz=60, battle=true, clock='world') {
  const changes=[];
  for(let i=0;i<count;i++){
    const change=q.sample(clock,gap,work,hz,battle);
    if(change!==undefined)changes.push(change);
  }
  return changes;
}

test('only fights and raids qualify, even when a town is crowded or Ultra hides the crowd limits',()=>{
  const scene={now:0,heroPos:{x:0,z:1},game:{world:{},player:{},graphicsProfile:'ultra'}};
  crowdBudget(scene,50,0);
  assert.equal(scene.battleLoad,false);
  scene.game.player.target={};
  crowdBudget(scene,26,0);
  assert.equal(scene.battleLoad,true);
  scene.game.player.target=null;
  scene.now+=1600;
  crowdBudget(scene,2,0);
  assert.equal(scene.battleLoad,false);
  scene.game.townRaid={pillage:false};
  crowdBudget(scene,1,0);
  assert.equal(scene.battleLoad,true);
  scene.game.townRaid=null;
  scene.now+=1600;
  crowdBudget(scene,6,5);
  assert.equal(scene.battleLoad,true);
});

test('slow exploration, an isolated hitch, a pause and healthy combat do not select Lite',()=>{
  const q=new BattleQuality();
  assert.deepEqual(frames(q,120,50,44,60,false),[]);
  frames(q,90,17,5);
  q.sample('world',350,290,60,true);
  frames(q,90,17,5);
  frames(q,15,40,22);
  q.sample('world',8000,6,60,true);
  frames(q,15,40,22);
  assert.equal(q.lite,false);
});

test('a sustained drop switches once and needs spare time to recover during battle',()=>{
  const q=new BattleQuality();
  assert.deepEqual(frames(q,16,40,22),[]);
  assert.deepEqual(frames(q,15,40,22),[true]);
  assert.deepEqual(frames(q,400,17,16),[]);
  assert.deepEqual(frames(q,290,17,6),[]);
  assert.deepEqual(frames(q,120,17,6),[false]);
  assert.equal(q.lite,false);
});

test('a failed return to detail delays the next attempt until the fight clears or stays smooth',()=>{
  const q=new BattleQuality();
  frames(q,31,40,28);
  assert.deepEqual(frames(q,360,17,8),[false]);
  assert.deepEqual(frames(q,30,40,28),[true]);
  assert.deepEqual(frames(q,600,17,8),[]);
  assert.deepEqual(frames(q,45,17,8,60,false),[false]);
});

test('shared raids measure 30 FPS on their own clock and let the overworld recover',()=>{
  const q=new BattleQuality();
  frames(q,16,40,28);
  assert.deepEqual(frames(q,90,1000/30,19,30,true,'raid'),[]);
  assert.deepEqual(frames(q,33,50,36,30,true,'raid'),[true]);
  assert.deepEqual(frames(q,190,17,6,60,false),[false]);
});

test('an established slow refresh differs from a drop to half speed on a faster device',()=>{
  const q=new BattleQuality();
  assert.deepEqual(frames(q,150,1000/30,6),[]);
  assert.deepEqual(frames(q,150,1000/45,8,45),[]);
  frames(q,50,17,6,60,false);
  assert.deepEqual(frames(q,65,1000/30,6),[true]);
});
