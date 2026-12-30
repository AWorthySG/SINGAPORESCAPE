import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTER } from '../src/preview-3d/classes.js';
import { sleeveStyle } from '../src/preview-3d/models/sleeves.js';
import { portraitFit } from '../src/preview-3d/models/atelier/form.js';
import { applyStudies, cleanStudies, colourStudy, exportStudies, paintVersion,
  removeStudy, studyCount, trial, withStudy } from '../src/preview-3d/models/atelier/pigment.js';
import { encodeStudies, decodeStudies } from '../src/gallery-3d/study-link.js';
import { readStudies } from '../src/gallery-3d/study-files.js';

const card=i=>({inks:[i,0x895222+i,0xffffff-i],grain:Array.from({length:64},(_,j)=>(i+j)%49-24)});

test('each class keeps its own name and colours through a gallery link',()=>{
  const list=Object.fromEntries(ROSTER.map(({id},i)=>[id,card(i)]));
  const token=encodeStudies(list);
  assert.deepEqual({...decodeStudies(token)},list);
  assert.equal(decodeStudies(token.slice(0,-4)),null);
  assert.equal(decodeStudies(token+'$'),null);
  assert.equal(decodeStudies('1'),null);
});

test('fitting a colour affects the current sleeve only during the preview draw',()=>{
  const id='rogue';
  try {
    applyStudies({[id]:card(1)},{persist:false});
    const stamp=paintVersion(id),original=sleeveStyle(id);
    const sample=trial(id,card(2));
    assert.throws(()=>withStudy(sample,()=>{
      assert.notEqual(paintVersion(id),stamp);
      assert.equal(sleeveStyle(id).cloth,card(2).inks[1]);
      assert.equal(sleeveStyle(id,0,true).dyes,undefined);
      assert.equal(JSON.parse(exportStudies()).classes[id].inks[1],original.cloth);
      throw Error('interrupted fitting');
    }),/interrupted fitting/);
    assert.equal(paintVersion(id),stamp);
    assert.equal(sleeveStyle(id).cloth,original.cloth);
    assert.deepEqual(colourStudy(id),card(1));
  }finally{removeStudy(id,false);}
  assert.equal(studyCount(),0);
});

test('a hidden helmet cannot narrow the face underneath a uniform cap',()=>{
  const attire={helmPattern:{family:'plate'}};
  assert.equal(portraitFit({sleeve:sleeveStyle('bus_captain'),attire}),true);
  assert.equal(portraitFit({sleeve:sleeveStyle('knight'),attire}),false);
  assert.equal(portraitFit({sleeve:sleeveStyle('knight')}),true);
});

test('palette imports keep only recognised class and material data',async()=>{
  const source={rogue:{...card(7),extra:'ignored'},unknown:card(5),
    knight:{...card(3),grain:Array(64).fill(25)},archer:{...card(8),inks:[0,-1,0]}};
  const json=JSON.stringify({version:1,classes:source});
  const file=Object.assign(new Blob([json]),{name:'class.json'});
  const {cards}=await readStudies([file],'wizard');
  assert.deepEqual({...cards},{rogue:card(7)});
  assert.deepEqual(cards,cleanStudies(source));
  assert.equal(studyCount(),0);
});
