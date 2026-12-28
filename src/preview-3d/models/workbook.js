import { gold,pearl } from './figure.js';
import { arm,ease } from './joints.js';
import { implementInHand } from './tools.js';

// Grip the edge of the left leaf. Locate the red nib on the right
// leaf after both covers have moved, then bring the second hand to it.
export function markBook(m,p) {
  const {slot,active:a,release:k,ready:r,t,stride,trim}=p;
  const quiz=slot==='X',grade=slot==='B',pause=slot==='C',correction=slot==='T';
  const read=!!p.recovery;
  const tilt=-.458-.134*r+(read?-1.208:grade?.381:quiz?.296:pause?-.324:.066)*k;
  const yaw=-.094+.154*r+(quiz?.438:grade?.076:-.123)*k;
  const x=-.057-.077*r+(grade?-.111:quiz?-.091:.045)*k;
  const y=.488+.019*stride*(1-a)+.036*r+(read?.101:grade?.146:pause?-.082:.049)*k;
  const z=.532+.128*r+(read?.212:pause?.018:.202)*k;
  const angle=.401+.311*r-.201*k;
  const map=(u,v,w)=>{
    const d=u>0?1:-1,h=.138+v;
    const q=u*Math.cos(angle)-w*d*Math.sin(angle);
    const b=.009+u*d*Math.sin(angle)+w*Math.cos(angle);
    const depth=h*Math.sin(tilt)+b*Math.cos(tilt);
    return [x+q*Math.cos(yaw)+depth*Math.sin(yaw),y+h*Math.cos(tilt)-b*Math.sin(tilt),
      z-q*Math.sin(yaw)+depth*Math.cos(yaw)];
  };
  arm(m,-1,map(-.184,-.068,.013),trim);
  m.group(x,y,z,yaw,()=>implementInHand(m,p.id,p),1,tilt);
  const mark=ease(t,.169,read?.768:.574)-ease(t,.789,.994),line=mark*3;
  const slide=(grade?.044:correction?.078:.082)*Math.sin(mark*Math.PI*(correction?3:2.5));
  const u=.141+slide;
  const v=grade?.028+.144*Math.abs(mark-.342):.092-.048*line;
  const extend=(grade||quiz)?k:0;
  const tip=map(u,v,.047+.029*(1-a));
  tip[0]+=.173*extend;tip[1]+=.176*extend;
  tip[2]+=.144*extend;
  const hand=[tip[0]+.123,tip[1]-.049+.067*r,tip[2]+.154];
  const end=hand.map((a,i)=>a+(a-tip[i])*.573);
  arm(m,1,hand,trim);
  m.rod(...tip,...hand,.018,0xc52530,7);
  m.rod(...hand,...end,.024,gold,7);
  m.ellipsoid(...end,.029,.03,.028,pearl,7,4);
}
