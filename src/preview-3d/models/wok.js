import {arm,ease} from './joints.js';
import {track} from './leverage.js';
import {toolSpace} from './toolSpace.js';
import {implementInHand,otherTool} from './tools.js';
import {garnish,tossStart} from './vendors.js';
import {gold} from './figure.js';

const idle=[-.428,.549,.211,.365,0,0];
const ready=[-.27,.539,.357,.294,.108,-.059];
const scoop=[-.296,.412,.429,.337,.167,-.08];
const catchPan=[-.202,.623,.431,.181,-.028,.064];
const flick=[-.232,.727,.322,.179,-.41,-.104];
function routine(p,motion){
  if(p.recovery)return [[0,idle],[.309,ready],[.58,[-.347,.557,.401,.33,.047,.092]],[1,idle]];
  if(motion==='lid')return [[0,idle],[.258,scoop],[.52,[-.556,.494,.237,-.173,-.103,.091]],[.852,ready],[1,idle]];
  const tap=motion==='tap',flame=motion==='flame',toss=motion==='toss';
  const chain=motion==='stir',side=p.hit%2?-1:1;
  const lift=tap?[-.312,.682,.388,.372,-.067,.051]:flame?[-.315,.818,.321,.259,-.409,.112]:
    toss?[-.423,.679,.343,.045,-.305,-.257]:chain?[-.221,.715,.31,.213+.296*side,-.267,.167*side]:flick;
  const reach=toss?[-.198,.645,.467,.73,-.124,.096]:chain?
    [-.193-.109*side,.613,.437,.212-.294*side,-.108,-.099*side]:[-.205,.594,.403,.248,-.096,.027];
  return [[0,p.hit?ready:idle],[.133,ready],[.259,scoop],
    [.36,[-.194,.529,.524,.226,-.108,.121]],[.438,lift],[.561,reach],
    [.725,catchPan],[.801,[-.217,.504,.433,.227,.117,.024]],[.864,ready],
    [1,p.hit+1<p.total?ready:idle]];
}
function space(pose){return toolSpace(pose,pose[3],pose[4],pose[5])}

// Transport each portion in actor space after it clears the rim. In
// particular, turning the pan in midair cannot also steer the food.
function toss(m,t,frames,amount) {
  const from=space(track(.387,frames)),to=space(track(.741,frames));
  const u=(t-.387)/.354;
  const arc=4*u*(1-u);
  for(let i=-2;i<=2;i++){
    const point=tossStart(i),start=from(...point),end=to(...point);
    const x=start[0]+u*(end[0]-start[0])+.043*i*arc*amount;
    const y=start[1]+u*(end[1]-start[1])+(.583+.094*Math.cos(i*3))*arc*amount;
    const z=start[2]+u*(end[2]-start[2])+.087*arc;
    m.group(x,y,z,0,()=>garnish(m,i,u));
  }
}
export function wok(m,p,motion){
  const {t,trim,recovery}=p;
  const frames=routine(p,motion),pan=track(t,frames);
  const walk=p.stride*(1-(p.flow?.open??p.active));
  pan[1]+=.029*walk;
  const stir=motion==='stir',tap=motion==='tap',lid=motion==='lid';
  const cover=lid?ease(t,.049,.346)-ease(t,.751,.969):0;
  const airborne=!recovery&&!lid&&t>.387&&t<.741;
  const pour=motion==='flame'?1.179:tap?.323:stir?.91:.973;
  const stirAngle=Math.PI*(3*t+p.hit);
  const meet=lid?0:recovery?ease(t,.096,.371)-ease(t,.617,.941):
    (p.hit?1:ease(t,.011,.184))-ease(t,.295,.419)+
    ease(t,.647,.765)-(p.hit+1<p.total?0:ease(t,.815,.987));
  const plane=stir?.13*Math.sin(stirAngle):tap?-.067:0;
  const through=stir?.082*Math.cos(stirAngle):0;
  const at=space(pan)(plane,.101,.432+through);
  const tilt=tap?2.155:2.026;
  const angle=stir?-1.114-.223*Math.sin(stirAngle):-.993;
  // Plunge the steel edge into the near part of the pan. For a stir
  // the hand circles the bowl, then lifts clear before the pan snaps up.
  const tip=toolSpace([0,0,0],angle,tilt,0)(0,.492,-.009);
  const sweep=ease(t,.301,.483)-ease(t,.549,.791);
  const pass=ease(t,.467,.598)-ease(t,.617,.816);
  const turner=[.454+(tap?-.409:.178)*sweep+.273*cover,
    .587+(tap?.282:.194)*sweep+.084*pass+.135*cover,
    .264+(tap?.44:.121)*sweep+.304*cover-.052*walk];
  for(let i=0;i<3;i++)turner[i]+=(at[i]-tip[i]-turner[i])*meet;
  arm(m,-1,pan.slice(0,3),trim);
  arm(m,1,turner,gold);
  if(cover>.021)m.group(...turner,.131,()=>{
    m.group(0,0,.04,0,()=>{
      m.lathe([[.009,.283,.283,0x5f4947],[.031,.297,.297,0xc98a4c],[.048,.29,.29,0xffdb9a],
        [.078,.26,.26,0xc68743],[.096,.181,.181,0xf5ae6d],[.115,.086,.086,0xd28348],[.124,0,0]],16,true,true);
      m.frustum(0,.137,0,.052,.071,.054,0x77392a,12);
      m.frustum(0,.17,0,.069,.06,.028,gold,12);
    },1,Math.PI/2);
  },cover);
  m.group(pan[0],pan[1],pan[2],pan[3],()=>implementInHand(m,p.id,airborne?{...p,toss:true}:p),1,pan[4],pan[5]);
  if(airborne)toss(m,t,frames,pour);
  if(cover<.986){
    const lift=.668+(tap?.893:-.41)*sweep+.29*pass;
    const yaw=-.576+(tap?.576:.208)*sweep;
    m.group(...turner,yaw+(angle-yaw)*meet,()=>otherTool(m,p.id),1-cover,
      lift+(tilt-lift)*meet,.117*sweep*(1-meet));
  }
}
