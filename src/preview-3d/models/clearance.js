import {ease} from './joints.js';

// Length to the point, length to the cheek and half extents in the
// head's local X and Z. A point and a broad cheek have different sweeps.
// Dimensions follow blades.js, including the jaw and trident variants.
const sections={
  swordsman:[1.067,.93,.07,.023],
  knight:[1.307,1.14,.084,.031],
  paladin:[1.077,.957,.235,.242],
  gladiator:[1.531,1.32,.128,.036],
  samurai:[1.291,1.28,.148,.024],
  berserker:[1.161,1.127,.072,.374],
  halberdier:[1.749,1.435,.061,.327],
  juggernaut:[1.087,1.014,.19,.339],
};
const trident=[1.709,1.677,.231,.057];

// Rotate around the haft, without moving either hand. Keep the axial
// turn through linked strokes. On a return sweep the other edge leads.
export function alignEdge(p,pose,overhead){
  const {id,t,flow:f}=p;
  const section=sections[id];
  if(!section||pose.drive||p.skill==='riposte')return;
  const strike=(p.hit?1:ease(t,.051,.408))-(p.hit+1<p.total?0:ease(t,.701,.949));
  if(id==='halberdier'||id==='berserker'||id==='juggernaut'){
    if(pose.action==='swing'||pose.action==='wide'||pose.action==='alternate'||pose.action==='hook'){
      const side=pose.action==='hook'?.986:1.374;
      pose.axial=side*strike;
    }
  }else if(id!=='paladin'){
    const cut=(p.hit%2?.309:-.309)*(ease(t,0,.347)-ease(t,.761,1));
    pose.axial=(overhead?-1.358:pose.action==='draw'?.413:cut)*strike;
  }
  if(pose.pitch<.994||t<.282)return;
  if(id==='juggernaut'&&(pose.action==='crush'||pose.action==='skyfall'))return;
  const {hand,yaw,pitch,roll,axial=0,shift=0}=pose;
  const [length,face,x,z]=p.kit?.pattern?.base==='leviathan_trident'?trident:section;
  // Express world up in the pommel frame. Include the body bank and
  // bend so the trailing edge clears the floor on the cross-body stop.
  const up=Math.cos(f.lean);
  const ux=up*Math.sin(f.bank),uy=up*Math.cos(f.bank),uz=-Math.sin(f.lean);
  const a=ux*Math.cos(yaw)-uz*Math.sin(yaw),b=ux*Math.sin(yaw)+uz*Math.cos(yaw);
  const c=uy*Math.cos(pitch)+b*Math.sin(pitch),d=b*Math.cos(pitch)-uy*Math.sin(pitch);
  const along=c*Math.cos(roll)-a*Math.sin(roll);
  const side=a*Math.cos(roll)+c*Math.sin(roll);
  const dx=side*Math.cos(axial)-d*Math.sin(axial),dz=side*Math.sin(axial)+d*Math.cos(axial);
  const height=f.y+ux*hand[0]+uy*hand[1]+uz*hand[2]+along*shift;
  const tip=along*length,corner=along*face-x*Math.abs(dx)-z*Math.abs(dz);
  const gap=.071-height-Math.min(tip,corner);
  if(gap<=-.048)return;
  // Ease into the limit over the last few centimetres. Counter-rotate
  // at the wrists first. The elbows carry the balance as the shaft rises.
  const lift=gap<.048?(gap+.048)**2/.192:gap;
  const lever=Math.max(.001,-d*Math.cos(roll)*(shift+(tip<corner?length:face)));
  const tilt=Math.min(.307,.673*lift/Math.max(lever,.51));
  pose.pitch-=tilt;
  hand[1]+=(lift-.93*lever*tilt)/uy;
}
