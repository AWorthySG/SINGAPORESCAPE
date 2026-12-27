// Guild identity is separate from Shared Island identity. Show enrolment
// classes at a guild meeting. Only a visible party member can bring an
// opted-in island wardrobe to a party portrait.
import { hero } from '../../preview-3d/actors.js';
import { rigid } from '../../preview-3d/models/figure.js';
import { sharedKit } from './guests.js';
import { gearFor } from '../kit.js';
import { replica } from '../replica.js';
import { gold, ink, brass, pearl, jade, glass, teak, silver, slate, shade, badge, hoop, sides, stroke, bead } from '../items/materials.js';

const ranks={Bronze:0xc17841,Jade:0x21936d,Dragon:0xd44a36,Aurora:0x627df2,Celestial:0x3bbed1,Eternal:0xac59c3};
const deep=0x214253;
function step(m,leader,colour){
  m.frustum(0,-.24,0,.645,.737,.091,teak,22);
  m.frustum(0,-.186,0,.741,.728,.061,leader?gold:brass,22);
  m.frustum(0,-.122,0,.719,.746,.094,shade(colour,.728),22);
  m.frustum(0,-.056,0,.747,.713,.047,leader?gold:silver,22);
  m.frustum(0,-.032,0,.704,.694,.034,colour,22);
  m.frustum(0,-.009,0,.59,.584,.012,0xe6ce9b,22);
  m.ellipsoid(0,.004,0,.442,.01,.323,0xb6956c,14,3);
  for(const d of sides)for(let i=0;i<5;i++){
    const a=(i+.875)*.543*d;
    m.group(.741*Math.sin(a),-.124,.741*Math.cos(a),a,()=>{
      m.block(0,0,0,.186,.034,.025,i%2?colour:leader?gold:pearl,.01);
    });
  }
}
function mark(m,leader,ready,online){
  const colour=ready?0x158457:online?deep:0x635c62;
  m.ellipsoid(0,-.113,.737,.158,.158,.061,leader?gold:brass,12,6);
  m.ellipsoid(0,-.113,.749,.129,.129,.063,colour,12,6);
  if(leader)badge(m,0,-.105,.821,.108,0xffbd2f,5);
  else if(!online)m.rod(-.062,-.118,.818,.062,-.118,.818,.021,pearl,5);
  else if(ready)stroke(m,[[-.072,-.101,.815],[-.021,-.159,.815],[.074,-.061,.815]],.021,pearl,6,true);
  else bead(m,0,-.115,.799,.046,pearl);
}
function flag(m,rank,t,d){
  const color=ranks[rank]??jade;
  const rest=.912;
  m.frustum(0,-.078,0,.191,.153,.243,deep,8);
  m.frustum(0,.091,0,.161,.086,.122,gold,8);
  m.rod(0,0,0,0,1.715,0,.037,teak,7);
  m.rod(-.338,1.493,0,.338,1.493,0,.023,gold,7);
  m.frustum(0,1.698,0,.083,.014,.153,gold,7);
  for(const x of sides)bead(m,x*.347,1.492,0,.045,brass);
  const pos=(i,j)=>{
    const x=i*.27;
    const roll=.063*j*Math.sin(i+t*3.616+2*j+d);
    return [x+.031*j*Math.sin(i*.78+t*2.2),1.475-j*.832+Math.abs(i)*.174*j,.062+roll];
  };
  for(let i=0;i<8;i++)for(let j=0;j<7;j++){
    const x=i*.25-1,y=j/7;
    const a=pos(x,y),b=pos(x+.25,y),c=pos(x+.25,y+1/7),e=pos(x,y+1/7);
    const edge=i===0||i===7||j===6;
    m.quad(e,c,b,a,edge?gold:shade(color,1+Math.sin(i*.65+t)*.146));
    m.quad(a,b,c,e,edge?brass:shade(color,.71));
  }
  m.group(0,rest+.194,.162,0,()=>{
    if(!rank||!replica(m,rank.toLowerCase()+'_kiteshield'))badge(m,0,0,0,.492,pearl,5);
  },.336);
}
export function locker(game,member){
  if(member.kit)return member.kit;
  if(member.guild)return;
  if(member.self)return game?.jobClass===member.cls?gearFor(game,member.cls):null;
  const island=game?.sharedIsland;
  if(!member.id||island?.hiddenPeers?.has(member.id))return;
  const peer=island?.peers?.get(member.id);
  if(peer?.cls===member.cls)return sharedKit(peer);
}
export function lineup(game,m,s,t,yaw,tilt,width,height){
  const {members,rank}=s;
  const n=members.length,solo=n===1;
  if(!n||n>4)return;
  const positions=[];
  const end=(n-1)*.743;
  for(const [i,person] of members.entries()){
    const x=i*1.486-end,z=-x*x*.068;
    const color=rank?(ranks[rank]||jade):person.online===false?slate:person.ready?0x20a374:0x378ba1;
    const y=person.leader?.159:.035;
    m.group(x,y,z,0,()=>{
      rigid(m,'party/plinth/'+color+'/'+Number(!!person.leader),a=>step(a,person.leader,color));
      if(!rank||person.leader)mark(m,person.leader,person.ready,person.online!==false);
      else for(let k=0;k<Math.min(3,person.wins||0);k++)badge(m,(k-1)*.181,-.131,.752,.073,gold,5);
    });
    positions.push({x,y,z});
  }
  if(rank){
    for(const d of sides){
      m.group(d*(end+.95),.014,-.416-end*.14,-d*.23,()=>flag(m,rank,t,d),.92);
    }
  }
  s.floor=m.count;
  for(const [i,person] of members.entries()){
    const {x,y,z}=positions[i],kit=locker(game,person);
    const online=person.online!==false;
    const emote=solo?s.emote||'wave':person.ready?'cheer':person.leader?'wave':null;
    const reaction=(t-i*.18)*.515;
    const greeting=online&&emote&&reaction>=0&&reaction<=1;
    const p={classId:person.cls,kit,onFoot:true,time:online?t+i*.231:0,emote:greeting?emote:null,reaction};
    m.group(x,y+.011,z,-x*.137,()=>hero(m,p),.923);
    if(online&&person.ready)hoop(m,x,y+.012,z,.648,.022,0xc5fbaa,24);
  }
  s.actorsEnd=m.count;
  const c=Math.cos(tilt),v=Math.sin(tilt),a=Math.cos(yaw),b=Math.sin(yaw);
  const right=[a,0,b],up=[v*b,c,-v*a],forward=[b*c,-v,-a*c];
  const mid=.808*c,eye=up.map((d,i)=>d*mid-10*forward[i]);
  const span=end*2+(rank?2.794:2.174);
  const focal=Math.min(width/span,height/(2.696+Math.abs(b*v)*end*2));
  return {parallelView:true,width,height,right,up,forward,eye,focal};
}
