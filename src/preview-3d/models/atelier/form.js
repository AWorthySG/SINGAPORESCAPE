// Local shaping happens once while a rigid piece is cut. Leave the grip,
// feet, cloth hinges and vehicle pivots in their original coordinate frames.
const unit=x=>Math.min(1,Math.max(0,x));
const ease=x=>x*x*(3-2*x);

// Uniform caps stay on even over a stat helmet. The cut of the brow
// and of the cap must use the same measurements when gear is changed.
export function portraitFit(m) {
  const p=m.sleeve;
  return !!p&&!p.look&&(p.headwear==='work'||!m.attire?.helmPattern);
}

// The ivory body is a single continuous form. Widen at cheek level, taking
// up all the extra width again inside the collar. Follow the matching brim
// on the way up. The nose-free face and hatching follow the same surface.
export function portrait(part) {
  const v=part.data;
  for(let i=0;i<part.count*9;i+=9){
    const y=v[i+1],u=unit((y-.634)/.31),b=unit((y-.969)/.301);
    const t=ease(u),h=ease(b),dt=6*u*(1-u)/.31,dh=6*b*(1-b)/.301;
    const sx=1+.155*t-.053*h,sz=1+.084*t-.037*h;
    v[i+3]/=sx;v[i+5]/=sz;
    v[i+4]-=v[i]*v[i+3]*(.155*dt-.053*dh)+v[i+2]*v[i+5]*(.084*dt-.037*dh);
    v[i]*=sx;v[i+2]*=sz;
    // Preserve the navy ink, red hatching, lip and tongue. On the
    // ivory shell, soften the transition from the brim to the cheeks.
    if(v[i+6]>.52&&v[i+7]>.43&&v[i+8]<v[i+7]){
      const amount=t*(.104+.184*unit(.67-1.5*v[i+2]));
      v[i+6]+=amount*(1-v[i+6]);
      v[i+7]+=amount*(.972-v[i+7]);
      v[i+8]+=amount*(.915-v[i+8]);
    }
  }
}

export function fitHeadpiece(part) {
  const v=part.data;
  for(let i=0;i<part.count*9;i+=9){
    const t=unit((1.26-v[i+1])/.258),f=ease(t);
    const sx=1.102+.051*f,sz=1.047+.036*f;
    v[i+3]/=sx;v[i+5]/=sz;
    v[i+4]+=(v[i]*v[i+3]*.051+v[i+2]*v[i+5]*.036)*6*t*(1-t)/.258;
    v[i]*=sx;v[i+2]*=sz;
  }
}
