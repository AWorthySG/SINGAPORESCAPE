import {GLYPH_KINDS} from '../../data/enchanting.js';
import {stroke,pigment,bead,pearl,tau} from './materials.js';
import {crest} from './sigils.js';

function fork(m,start,end,t,c) {
  const path=[start];
  for(let j=1;j<8;j++){
    const f=j/8;
    const a=Math.sin(t*22.341+j*9.134);
    path.push(start.map((v,k)=>v+(end[k]-v)*f+(k===1?.23:.101)*a));
  }
  path.push(end);
  stroke(m,path,.04,c,4);
  stroke(m,path,.021,pearl,4);
}
// A short seal beside the target, plus the contact itself. No damage, rolls
// or target acquisition here. All three positions come from resolved hits.
export function pulse(scene,pt,e,t) {
  const {mesh:m,view,game,heroPos:p}=scene,def=GLYPH_KINDS[e.kind];
  if(!def||t<=0||t>=1)return;
  const c=pigment(def.color),light=pigment(def.hi);
  const loc=scene.locations.get(e.entity),player=e.entity===game.player;
  const h=player?1.1:Math.min(2.011,loc?.h||1.14);
  const {x,y,z}=player?p:pt;
  const k=scene.calm?1:Math.sin(t*Math.PI)**.384;
  if(!scene.calm)scene.lamps.add(x,y+h*.636,z,1.501,c,k*.17,false);
  m.group(x,y+h*.74,z,view.angle,()=>{
    const dx=player?-.634:.378+Math.min(.776,(loc?.w||.718)*.339);
    const side=e.slot%2?-1:1;
    m.group(dx*side,.284*Math.floor(e.slot/2)+(scene.calm?0:t*.19),.141,0,()=>{
      m.rod(0,0,-.017,0,0,.017,.287,0x27324d,def.side==='offence'?6:8);
      m.group(0,0,.033,0,()=>crest(m,e.kind,c,light),.896);
    },k*(scene.calm?.679:.816),-.364);
    if(scene.calm||game.lowFx||player)return;
    if(e.kind==='riposte'){
      const y=t*1.013-.407;
      for(const d of [-1,1])m.sweep([[-d*.487,y-.409,.297,.006,c],[0,y,.354,.054,light],[d*.465,y+.369,.296,.004]],5);
    }else if(e.kind==='ember'||e.kind==='venom'){
      for(let j=0;j<6;j++){
        const a=tau*j/6+t*1.639;
        const u=(t+j*.11)%1;
        const x=.311*Math.sin(a),z=.397*Math.cos(a);
        if(e.kind==='ember')m.sweep([[x,-.467+u,z,.061*k,c],[x+.034,.177+u*.593,z,.041*k,light],[x-.047,.403+u*.572,z,.004]],5);
        else bead(m,x,-.419+u,z,(.044+.043*u)*k,c);
      }
    }else if(e.kind==='frost'){
      for(let i=0;i<5;i++)m.group(0,-.459,0,tau*i/5,()=>{
        m.sweep([[0,0,.237,.117*k,c],[0,.244*k,.327,.072*k,light],[0,.647*k,.462,.002]],5);
      });
    }
  });
  if(player||scene.calm||e.kind!=='storm'||t>.81)return;
  const at=[x,y+.56*h,z];
  fork(m,[x-.374,y+h+1.033,z],at,t,c);
  if(e.jump){
    const other=scene.locations.get(e.jump);
    if(other)fork(m,at,[other.x,other.y+(other.h||1)*.588,other.z],t,light);
  }
}
