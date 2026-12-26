import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Adventure } from '../src/preview-3d/adventure.js';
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
  game.objective();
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
  game.swap();
  game.select(chicken);
  advance(game,.5);
  assert.equal(game.shots.length,1);
  game.swap();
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
