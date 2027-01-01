import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Mesh } from '../src/preview-3d/mesh.js';
import { LabelBands, overlaps, numberAt } from '../src/world-3d/plates.js';
import { Ground } from '../src/world-3d/ground.js';
import { Instances } from '../src/world-3d/instances.js';
import { crowdBudget } from '../src/world-3d/crowd.js';
import { TERRAIN } from '../src/data/terrain.js';

test('shared corners preserve every gradient, seam, material and winding after growth', () => {
  const base = new Mesh(), actual = new Mesh();
  base.joinRings = function(n, lo, hi, add) {
    for (let i = 0; i < n; i++) {
      add(lo,i); add(lo,i+1); add(hi,i+1);
      add(lo,i); add(hi,i+1); add(hi,i);
    }
  };
  for (const m of [base, actual]) {
    m.material = 2;
    m.swatches = new Map([[0x654321, 4], [0xe4bfa1, 7]]);
    m.paint = col => ({ low:0x654321, mid:col, light:0xe4bfa1 });
    m.group(1,2,3,.73, () => {
      for (let i=0; i<11; i++) {
        m.lathe([[0,.2,.3,0x654321,0,.014],[.1,.45,.51,0xe4bfa1],[.3,.2,.4],[.5,0,0]],12,true,true);
        m.sweep([[0,0,0,.07,0xe4bfa1],[0,.25,.01,.1,0x654321],[.05,.43,.013,.03]],8,true);
        m.ellipsoid(.31,.24,.1,.3,.46,.22,0x883315,13,8);
      }
    }, .81, .29, .44);
  }
  assert.ok(actual.count > 8192);
  assert.deepEqual(actual.buffer, base.buffer);
  assert.deepEqual(actual.modelView.surfaces, base.modelView.surfaces);
});

test('a tapered sleeve keeps separate top and bottom normals and exact side vertices', () => {
  const a=new Mesh(), b=new Mesh();
  const ink=0xbc7833, wash={low:0x805020,mid:ink,light:0xf6bd65};
  for(const m of [a,b]) {
    m.material=4;
    m.swatches=new Map([[wash.low,2],[wash.light,6]]);
    m.paint=()=>wash;
  }
  a.frustum(0,0,0,.45,.22,1,ink,12);
  const v=(i,r,y,cap=0)=>{
    const x=Math.sin(i*2*Math.PI/12),z=Math.cos(i*2*Math.PI/12);
    b.vertex(0+r*x,y,0+r*z,cap?0:x,cap||(.45-.22),cap?0:z,y<0?wash.low:wash.light);
  };
  for (let i=0;i<12;i++) {
    v(i,.45,-.5);v(i+1,.45,-.5);v(i+1,.22,.5);
    v(i+1,.45,-.5,-1);v(i,.45,-.5,-1);v(0,0,-.5,-1);
    v(i,.45,-.5);v(i+1,.22,.5);v(i,.22,.5);
    v(i,.22,.5,1);v(i+1,.22,.5,1);v(0,0,.5,1);
  }
  assert.deepEqual(a.buffer,b.buffer);
  assert.deepEqual(a.modelView.surfaces,b.modelView.surfaces);
});

test('label bands preserve first collision, two pixel padding and HUD priority across frames', () => {
  const bands=new LabelBands();
  for (const height of [390,844,2160,4200]) {
    bands.clear();
    const taken=[];
    for(let i=0;i<120;i++){
      const x=i*57%330,y=i*119%height;
      taken.push({left:x,right:x+84,y,end:y+i%4*17+20,hud:i%7===0});
      for(const only of [true,false]){
        const left=x-16,top=y-48;
        const expected=taken.find(r=>(!only||r.hud)&&overlaps(r,left,top,100,60));
        assert.equal(bands.first(taken,left,top,100,60,only),expected);
      }
    }
  }
  const overlay={scene:{crowd:2,view:{width:380,height:640}},taken:[],bands};
  bands.clear();
  const hit=()=>numberAt(overlay,{x:160,y:18},60,22,0,0,false);
  const first=hit(),second=hit();
  assert.ok(second.y-first.y>=22);
});

test('the terrain preview overwrites edge pixels with water without a staging context', () => {
  const tiles=new Uint32Array(256), pixels=new Uint8Array(tiles.buffer);
  const ground=Object.assign(Object.create(Ground.prototype),{
    tiles, preview:{pixels,width:16,height:16}, surface:{ page: data=>data.pixels.slice() }
  });
  const w={width:17,height:17,terrainAt:()=>TERRAIN.GRASS};
  const q={x:0,z:0}, p={x:16,z:16};
  ground.bake(w,q,0);
  ground.bake(w,p,2);
  assert.equal(p.quality,0);
  assert.deepEqual([...p.texture.slice(0,8)],[0x92,0xc6,0x6a,255,0x46,0x9d,0xc1,255]);
  assert.deepEqual([...q.texture.slice(-4)],[0x92,0xc6,0x6a,255]);
});

test('the sun pass omits distant geometry but retains a slanted, elevated shadow and every colour draw', () => {
  const calls=[], gl={
    getExtension(){return null;}, createBuffer(){return {};}, bindBuffer(){}, bufferData(){},
    enableVertexAttribArray(){}, disableVertexAttribArray(){}, vertexAttribPointer(){}, vertexAttrib4f(){},
    drawArrays(){calls.push(1);}, drawElements(){calls.push(1);},
  };
  const models=new Instances({gl});
  const draw=m=>m.ellipsoid(0,.4,0,.3,.4,.3,0xffffff,3,2);
  models.begin({game:{},view:{x:0,z:0},crowd:0});
  for(const [x,y] of [[32,0],[0,0],[15,5],[11,0]])models.put('tower',draw,x,y,0);
  models.prepare();
  models.render(true,{grid:[0,0,1/20],light:{slope:[-1,0]}});
  assert.equal(calls.length,3);
  calls.length=0;
  models.render(false);
  assert.equal(calls.length,4);
  models.packer.grow(70000);
  models.packer.age(29999);
  assert.ok(models.packer.bytes);
  models.packer.age(1);
  assert.equal(models.packer.bytes,null);
  assert.ok(models.items.size);
});

test('busy phones reserve slots for threats and relax again on a quiet street', () => {
  const scene={game:{world:{},player:{},graphicsProfile:'automatic'},small:true,renderer:{mobileLevel:2},
    heroPos:{x:15,z:20},now:500};
  crowdBudget(scene,32,12);
  assert.equal(scene.prioritizeAttacks,true);
  assert.equal(scene.idleBudget,1);
  scene.renderer.mobileLevel=0;
  scene.now+=2000;
  crowdBudget(scene,3,0);
  assert.equal(scene.prioritizeAttacks,false);
  assert.equal(scene.idleBudget,scene.actorBudget);
});

test('a shared grove trims only the shadow instance range and reuses the whole colour buffer', () => {
  const regions = [], counts = [];
  const ext = {
    vertexAttribDivisorANGLE() {},
    drawArraysInstancedANGLE(mode,first,n,count) { counts.push(count); },
    drawElementsInstancedANGLE(mode,n,type,first,count) { counts.push(count); },
  };
  const gl = {
    getExtension(name) { return name === 'ANGLE_instanced_arrays' ? ext : null; },
    createBuffer() { return {}; }, bindBuffer() {}, bufferData() {},
    enableVertexAttribArray() {}, disableVertexAttribArray() {},
    vertexAttribPointer(id,n,t,norm,stride,offset) { if (id === 3) regions.push(offset); },
  };
  const models = new Instances({gl});
  const tree = m => m.ellipsoid(0,.4,0,.3,.4,.3,0x63bd74,6,4);
  models.begin({game:{}, view:{x:0,z:0}, crowd:0});
  for (const x of [12,0,-3,13]) models.put('trees',tree,x,0,0);
  models.prepare();
  models.render(true,{grid:[0,0,.1],light:{slope:[0,0]}});
  models.render(false);
  assert.deepEqual(counts,[2,4]);
  assert.deepEqual(regions,[32,0]);
});
