import { FISHING,HERO_CLIPS,sampleHeroClip } from '../render/heroanim.js';
import { hero } from '../preview-3d/actors.js';
import { rigid,tau,leather,brass,gold,pearl } from '../preview-3d/models/figure.js';
import { TACKLE } from '../data/fishingWaters.js';
import { OBJECTS } from '../data/objects.js';
import { shoal } from './waters.js';
import { contactPose } from './beats.js';
import { gearFor } from './kit.js';
import { itemShape } from './replica.js';

function pier(m,water){
  const colours=water==='freshwater'?[0x255967,0x31848b,0x4fc3ab,0x96ecd0]:
    water==='brackish'?[0x2b5364,0x2a7585,0x459e9b,0xacddd6]:[0x244674,0x2f749e,0x36abd1,0x72e7ed];
  const [bed,deep,light,crest]=colours;
  const side=(x,y,z,w,h,d,c)=>m.block(x,y,z,w,h,d,c,.056);
  side(0,-.401,1.083,2.293,.319,3.893,bed);
  side(0,-.483,1.083,2.307,.059,3.91,brass);
  side(0,-.313,1.083,2.301,.038,3.905,gold);
  side(0,-.262,1.083,2.298,.083,3.894,deep);
  side(0,-.199,1.083,2.273,.08,3.867,light);
  // Three shallow shelves round the edge while the centre is in shade.
  for(let i=0;i<3;i++)m.ellipsoid(0,-.159+i*.003,1.762,1.053-.125*i,.004,1.172-.148*i,
    water==='saltwater'?[0x37a2c7,0x2e96bf,0x2985b4][i]:[0x43b097,0x33a09a,0x289493][i],21,3);
  for(let i=0;i<22;i++){
    const x=((i*29)%67-33)*.028,z=.625+((i*37)%53)*.043;
    m.ellipsoid(x,-.146,z,.081+i%5*.027,.003,.013,i%4?crest:pearl,7,4);
  }
  for(const d of [-1,1]){
    for(const z of [-.676,.461]){
      m.frustum(d*.894,-.023,z,.113,.097,.365,leather,10);
      m.frustum(d*.894,.131,z,.101,.101,.073,0xc78445,10);
      m.frustum(d*.894,.05,z,.112,.112,.073,brass,10);
      for(const j of [0,1])m.frustum(d*.894,.036+.037*j,z,.115,.112,.022,0xefd195,10);
    }
    side(d*.702,-.102,-.105,.146,.125,1.441,leather);
  }
  for(let i=0;i<8;i++){
    const z=i*.176-.726;
    side(0,-.047,z,1.708,.094,.172,[0xab6535,0xd9914c,0xc68045,0xe2a956][i%4]);
    for(const d of [-1,1])m.frustum(.701*d,.001,z,.019,.018,.009,leather,6);
    m.ellipsoid(Math.sin(i*31)*.486,.001,z+.018,.206,.002,.008,0xf6bf70,7,4);
  }
  for(let i=0;i<4;i++){
    const x=i%2?.879:-.862,z=.856+Math.floor(i/2)*1.868;
    if(water==='saltwater'){
      m.ellipsoid(x,-.131,z,.173,.096,.189,i===2?0xc69568:0x78879b,8,5);
      for(let j=0;j<3;j++)m.rod(x,-.137,z,x-.124*Math.cos(j*2.09),-.017-.024*j,z+.117*Math.sin(j*2.09),.044,0xff8255,7);
    }else{
      m.frustum(x,-.146,z,.151,.142,.022,0x538844,10);
      if(i%3===0)for(let j=0;j<5;j++){
        const a=j*tau/5;
        m.ellipsoid(x+Math.cos(a)*.064,-.096,z+Math.sin(a)*.064,.045,.061,.045,0xffb2ac,6,4);
      }
      if(i===1)for(let j=0;j<5;j++){
        const h=.233+.109*(j%3);
        m.sweep([[x,-.17,z,.036,0x477443],[x+j*.026-.06,-.053,z,.044,0x85c23b],[x+j*.068-.148,h-.12,z+.074,.004,0xcade57]],6);
      }
    }
  }
}
function shower(m,s,t){
  if(!s.wet)return;
  const count=s.wet===2?50:24;
  for(let i=0;i<count;i++){
    const x=(i*59%103-48)*.019,z=.57+(i*41%83)*.028;
    const u=(t*1.8+i*.382)%1,y=1.889-2.04*u;
    if(u<.914)m.rod(x,y,z,x+.035,y+.146,z,.008,0xbfecff,4);
    if(u>.753)m.ellipsoid(x,-.135,z,(u-.753)*.456,.006,(u-.753)*.172,0xc1f4ff,7,3);
  }
}
function movement(tool,time) {
  const plan=FISHING[tool]||FISHING.rod;
  const cast=HERO_CLIPS[plan.cast]?.dur||0,wait=HERO_CLIPS[plan.wait].dur,haul=HERO_CLIPS[plan.haul].dur;
  const total=(cast+wait+haul)*.001;
  const ms=(time%total)*1000;
  const phase=ms<cast?'cast':ms<cast+wait?'wait':'haul';
  const clip=plan[phase],u=phase==='cast'?ms/cast:phase==='wait'?(ms-cast)/wait:(ms-cast-wait)/haul;
  return {clip,phase,u,total};
}
export const castPeriod=def=>movement(def.tool,0).total;
export function fishingLesson(game,m,s,time,yaw,tilt,width,height){
  const def=OBJECTS[s.site||s.id],tool=def.tool;
  const {clip,phase,u}=movement(tool,time);
  const lift=phase==='haul';
  const water=def.water||'saltwater';
  const take=s.fish||s.pool?.[0]?.id||def.catches?.[0]?.id;
  const {ch}=sampleHeroClip(clip,u,{kind:'skill'});
  const classId=s.angler||game.jobClass||'merchant';
  const action={classId,kit:s.anglerKit??(game.equipment?gearFor(game,classId):null),
    gather:clip,time,phase:u,fishing:{phase},bend:ch.bend,channels:ch,reach:2.021,bank:-.158,
    caught:lift?take:null,implement:{colour:0x28889c,hook:s.rig&&itemShape(TACKLE[s.rig]?.itemId,s.wear||0)},
    ...contactPose(u,[HERO_CLIPS[clip].beat??.46])};
  const angle=1.132,centre=1.063;
  const x=-centre*Math.sin(angle),z=-centre*Math.cos(angle);
  s.animated=true;
  m.group(x,0,z,angle,()=>{
    rigid(m,'pier/'+water,b=>pier(b,water));
    shower(m,s,time);
    m.ellipsoid(0,.006,0,.457,.007,.347,0x805036,14,3);
    s.floor=m.count;
    m.group(0,-.157,2.031,0,()=>shoal(m,{def,objId:s.site||s.id,art:s.art},time,s.pool,3,take),1.343);
    hero(m,action);
    s.actorsEnd=m.count;
  });
  const c=Math.cos(yaw),a=Math.sin(yaw),h=Math.cos(tilt),b=Math.sin(tilt);
  const right=[c,0,a],up=[b*a,h,-b*c],forward=[a*h,-b,-c*h];
  const focal=Math.min(width/4.78,height/(3.027+1.398*Math.abs(b)));
  return {parallelView:true,width,height,focal,right,up,forward,eye:[-forward[0]*8,.646-forward[1]*8,-forward[2]*8]};
}
