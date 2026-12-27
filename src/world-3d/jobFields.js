import { TICK_MS } from '../config.js';
import { hostBeat } from '../game/jobs/index.js';
import { holdingLine,framingHints } from '../game/photoAndQueue.js';
import { barrierPost, tape } from '../preview-3d/actions/patrol.js';
import { pin, tripod } from '../preview-3d/actions/stations.js';
import { signal } from '../preview-3d/actions/transit.js';
import { gold, mint, star } from '../preview-3d/actions/shapes.js';
import { elevation } from './view.js';

function cue(at) {
  if(at.kind==='signal'){
    if(at.ready)return at.inward?'Follow up for guard':'Express · +15% damage';
    return at.inward?'Move within 2 tiles':'Move beyond 2 tiles';
  }
  if(at.kind==='tripod')return at.ready?'6 shots · +12% pierce':'Return for +12% pierce';
  return at.ready?'Drop-off · +16% pierce':at.inward?'Move closer · 2–6 tiles':'Move 2–6 tiles from pickup';
}

// Props are set on the rim of the live marker. The highlighted tile
// remains the destination. None of these ornaments become a move target.
export function jobStation(scene,at){
  const {mesh:m,view,game,shadows,clock,calm,overlay}=scene;
  const a=view.angle,x=at.x+.5,z=at.y+.5;
  const left=at.kind==='signal',size=at.kind==='tripod'?.897:1;
  const dx=left?-.434:.36;
  const u=x+dx,w=z-.159;
  const floor=elevation(game.world,u,w);
  const pulse=calm?.5:.5+.5*Math.cos(clock*6);
  shadows.at(u,w,.191,.147,.31);
  m.group(u,floor,w,a,()=>{
    if(left)signal(m,at.inward);
    else if(at.kind==='tripod')tripod(m,at.ready);
    else pin(m,at.ready);
    if(at.ready)star(m,.013,.89+.048*pulse,.038,.093+.041*pulse,gold);
  },size);
  overlay.tag(view.project(u,w,1.06),cue(at),7,at.ready?'friend':'mrt');
}

// The queue can end early against an obstacle or consist of one tile.
// Anchor its two posts to the outer edges of exactly those cells. Keeping
// the separate segments on the slope prevents a floating tape or buried feet.
export function queueField(scene,field) {
  const {mesh:m,shadows,view,clock,game,calm,overlay}=scene;
  const dx=field.x2-field.x,dz=field.y2-field.y;
  const count=Math.max(Math.abs(dx),Math.abs(dz));
  const a=dx||dz?Math.atan2(dx,dz):Math.PI/2;
  const ready=holdingLine(field,game.player),active=ready?mint:gold;
  const start=field.x+.5,end=field.y+.5;
  const spans=count+1;
  const bob=calm?0:Math.sin(clock*7);
  let prev;
  for(let j=0;j<=spans;j++){
    const off=-.367+j*(count+.734)/spans;
    const x=start+Math.sin(a)*off,z=end+Math.cos(a)*off;
    const y=elevation(game.world,x,z);
    m.group(x,y,z,a,()=>barrierPost(m,active),.81);
    shadows.at(x,z,.146,.137,.29);
    if(prev){
      const len=Math.hypot(prev.x-x,prev.z-z,prev.y-y);
      const slope=Math.atan2(prev.y-y,Math.hypot(x-prev.x,z-prev.z));
      m.group((prev.x+x)/2,(prev.y+y)/2+.452,(prev.z+z)/2,a,()=>{
        m.group(0,-.557,0,0,()=>tape(m,len/.81,bob));
      },.81,slope);
    }
    prev={x,y,z};
  }
  overlay.tag(view.project(start+dx*.5,end+dz*.5,.716),
    ready?'Holding the line · +Order':'Return within 2 tiles',5,ready?'friend':'mrt');
}

export function manualCue(scene){
  const {game,marks,view,overlay,calm,heroPos:p}=scene;
  if(!p)return;
  if(game.jobClass==='event_photographer'){
    const cue=framingHints(game);
    if(!cue)return;
    if(cue.ready){
      overlay.tag(view.project(p.x,p.z,1.962),cue.close?'Close-up lined up':'New angle lined up',7,'friend');
    }else if(cue.steps.length){
      for(const a of cue.steps)marks.square(a.x,a.y,0,mint,.061,.171);
      overlay.tag(view.project(p.x,p.z,1.962),'Step onto a lit tile',7,'friend');
    }
    return;
  }
  if(game.jobClass!=='karaoke_host')return;
  const beat=hostBeat(game);
  if(!beat)return;
  const phase=Math.max(0,Math.min(1,(game.tickAcc||0)/TICK_MS));
  const r=calm?.746:beat.pulse?.648+.209*phase:1.129-.481*phase;
  const c=beat.reply?gold:beat.pulse?mint:0xdcb8ff;
  marks.ring(p.x,p.z,r,c,.061);
  marks.ring(p.x,p.z,.586,beat.pulse?c:0xf8dfff,.023);
  const reply=beat.key==='C'?'Mute Button':'Key Change';
  const text=beat.reply?'Duet · '+reply:beat.soon?'Next · '+reply:beat.booth?'Booth · on beat':
    beat.pulse?'On beat':'Get ready';
  overlay.tag(view.project(p.x,p.z,1.962),text,7,beat.pulse?'friend':'mrt');
}
