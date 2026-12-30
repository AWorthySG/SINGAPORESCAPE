import {alignEdge} from './clearance.js';
import {ease} from './joints.js';

const beat=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const clamp=x=>Math.max(0,Math.min(1,x));
const blend=(x,y,f)=>x+(y-x)*f;

// Last part of the weapon's motion is in target space. A lunge levels
// the point as the chest folds forward. A mallet must meet the paving
// with its striking face, not follow the entire arc of the shoulder.
// Called by the live grip AND by the blade ribbon at its sample time.
export function balance(p,pose){
  const f=p.flow;
  if(!f||p.support||p.axe||!p.t||p.t>=1)return pose;
  const {t,id}=p,{hand,action}=pose;
  const reach=pose.drive||id==='swordsman'&&p.skill==='riposte';
  const pole=id==='lancer'||id==='halberdier';
  const hammer=id==='juggernaut';
  const axe=id==='berserker';
  const top=action==='crush'||action==='skyfall'||action==='chop'||action==='smite'||p.skill==='heroic_strike';
  const cut=pose.swing||id==='swordsman';
  const set=beat(t,.018,.287,.448);
  const yieldToLoad=beat(t,.394,.478,.567);
  const stop=beat(t,.527,.608,.728);
  const lift=beat(t,.697,.816,.97);
  const reverse=p.hit%2?-1:1;
  const force=p.slot==='B'?1.087:1;
  if(reach){
    const guard=ease(t,.144,.392)-ease(t,.716,.916);
    const line=ease(t,.271,.502)-ease(t,.634,.862);
    const extend=beat(t,.393,.561,.767);
    const chained=p.total>1;
    // The first action extends the point, not the torso. Keep the
    // non-striking side outside the shaft while driving off the toe.
    const slope=action==='pierce'?-.122:chained&&pole?[-.047,.028,.072,-.109][p.hit%4]:0;
    pose.pitch=blend(pose.pitch,1.512-f.lean+slope,line);
    pose.yaw=blend(pose.yaw,pole?.036+(chained?.107*reverse:0):.092,line);
    pose.roll*=1-.727*line;
    hand[0]+=(pole?.068:-.082)*set;
    hand[1]-=.074*set;
    hand[1]+=.103*line+.043*guard-.036*lift;
    hand[2]+=.073*extend-.067*set-.041*lift;
    if(pole){
      // The rear hand propels a sliding shaft through the forward
      // guide. Both hands stay on the wood and never pass each other.
      pose.grip=.253+.155*guard-.109*extend;
      pose.shift=.213+.086*extend-.088*set;
      if(action==='pierce'){
        pose.shift+=.11*extend;
        pose.grip+=.119*set-.064*extend;
        pose.axial=.729*beat(t,.504,.698,.851);
      }
    }
  }else if(id==='lancer'&&action==='set'){
    // Set Spear is a check from a low, braced position. Hold the
    // position for the stun instead of recoiling like a normal jab.
    const lock=ease(t,.281,.52)-ease(t,.696,.882);
    const seat=beat(t,.166,.33,.571);
    pose.grip=.274+.182*lock+.089*seat;
    pose.shift=.213-.146*seat-.073*lock;
    hand[0]=blend(hand[0],.156,lock);
    hand[1]=blend(hand[1],.494,lock);
    hand[2]=blend(hand[2],.461,lock);
    pose.pitch=blend(pose.pitch,1.283-f.lean,lock);
    pose.yaw=blend(pose.yaw,.056,lock);
    pose.roll=blend(pose.roll,.012,lock);
  }else if(top){
    const wind=beat(t,.112,.309,.441);
    const arrest=ease(t,.409,.546)-ease(t,.701,.848);
    const mass=.57+.74*f.weight;
    hand[0]-=.096*wind;
    hand[1]+=.094*wind+.052*yieldToLoad-.026*stop+.078*lift;
    hand[2]+=.047*wind+.029*arrest;
    pose.pitch+=(-.26*wind-.131*yieldToLoad+.084*stop-.139*lift)*mass;
    if(hammer&&(action==='crush'||action==='skyfall')){
      const contact=ease(t,.457,.53)-ease(t,.707,.858);
      const rebound=beat(t,.53,.573,.638);
      const hold=.354+.083*rebound+.027*lift;
      // Parent rotation is X then Z in local mascot space. Solve for
      // grip height after its translation and counter the body pitch,
      // so deeper skills and a planted vs moving stance share the plane.
      const h=((hold-f.y+hand[2]*Math.sin(f.lean))/Math.cos(f.lean)-hand[0]*Math.sin(f.bank))/Math.cos(f.bank);
      hand[1]=blend(hand[1],h,contact);
      pose.pitch=blend(pose.pitch,Math.PI/2-f.lean-.047*rebound,contact);
      pose.yaw=blend(pose.yaw,0,contact);
      pose.roll=blend(pose.roll,-f.bank,contact);
      pose.grip=.242+.072*wind+.054*lift;
    }else{
      // The axe cheek and mace flanges extend below the haft.
      const floor=hammer?1.568:axe?1.604:id==='paladin'?1.711:1.776;
      pose.pitch-=Math.max(0,pose.pitch+f.lean-floor)*clamp(arrest+stop+.73*lift);
      hand[1]+=(hammer||axe?.091:.066)*arrest;
    }
  }else if(cut){
    const draw=action==='draw',wide=action==='wide'||action==='alternate'||action==='cascade';
    const dir=reverse*(draw?-1:1);
    // The wrist leads, the blade trails the change of direction. Its
    // edge turns over at the end, checked by the opposing forearm.
    const pass=beat(t,.251,.452,.561);
    const cross=beat(t,.538,.671,.865);
    const brake=beat(t,.647,.748,.951);
    const arm=pose.two?.087:.064;
    const width=(wide?1.2:1)*force;
    hand[0]+=dir*arm*(cross-set)*width;
    hand[1]+=draw?-.078*set+.064*cross:.051*set-.081*cross+.032*brake;
    hand[2]+=.061*pass+.069*cross-.03*brake;
    pose.yaw+=dir*width*(-.191*pass+.28*cross-.097*brake);
    pose.pitch-=.784*f.lean*(pass+.585*cross)+.079*cross;
    pose.roll+=dir*(.117*set-.146*cross+.11*brake);
    if(pole)pose.grip=.242+.119*pass+.07*cross;
  }
  alignEdge(p,pose,top);
  return pose;
}

// The empty side leads a bind and folds back as the sword clears it.
// Fighting behind the shield has a different path to a free cut.
export function shieldArm(p,pose,rest){
  const {t}=p;
  if(!p.flow||!t||t>=1)return rest;
  const block=pose.action==='wall'||pose.guard||p.support;
  const test=beat(t,.027,.291,.51);
  const close=beat(t,.289,.561,.782);
  const recover=beat(t,.574,.779,.969);
  const thrust=pose.drive||p.skill==='riposte';
  const hit=beat(t,.528,.592,.737);
  const [x,y,z,yaw,pitch]=rest;
  if(block)return [x+.047*test-.019*close,y+.039*test-.077*hit,
    z+.053*test-.095*hit+.053*recover,yaw+.221*test-.128*close,pitch-.138*test+.186*hit];
  const reach=thrust?.23:.137;
  return [x-.158*test+.088*close-.114*recover,
    y+.158*test+.037*close+.107*recover,
    z+reach*test-(thrust?.14:.083)*close+.213*recover,
    yaw-.341*test+.498*close-.243*recover,
    pitch-.167*test+.223*close-.17*recover];
}
