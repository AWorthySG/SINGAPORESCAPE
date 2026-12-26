// These courts retain their own 640 × 410 play coordinates. The rules already
// project moving targets, so unproject each anchor onto its playing surface.
import { match } from './badminton.js';
import { regatta } from './boat.js';
import { shootout } from './penalties.js';
import { pieces } from './carrom.js';

const games={
  badminton:[.301,match],
  boat:[.229,regatta],
  penalties:[.225,shootout],
  carrom:[.984,pieces],
};
export function sport(game,m,s,width,height) {
  const [sn,draw]=games[s.id];
  const cs=Math.sqrt(1-sn*sn),pitch=Math.asin(sn);
  const unit=52;
  const light=game.lowFx||game.fxTrim||game.desktopEco;
  s.floor=0;
  m.group(-320/unit,0,-205/(unit*sn),0,()=>draw(m,s,{
    sn,cs,pitch,light,classId:game.jobClass||'novice',
    shadow(x,y,w,d,c=0x224e57){
      m.ellipsoid(x,.025,y/sn,w,.098,d/sn,c,light?11:18,3);
    },
  }),1/unit);
  s.edge=Math.min(2.27,width/640*(s.id==='carrom'?.68:s.id==='boat'?.77:1.151));
  return {width,height,parallelView:true,focal:unit*width/640,
    right:[1,0,0],up:[0,cs,-sn],forward:[0,-sn,-cs],eye:[0,sn*6,cs*6]};
}
