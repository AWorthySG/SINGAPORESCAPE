// Mesh coordinates stay in the actual pose. Capture the transform while the
// hand/head/wing is being drawn so a turn or recoil also moves the reticle.
export function anchor(m,p,index,x,y,z,r,ry=r) {
  const mark=p.parts?.marks[index];
  if (!mark||(!mark.visible&&!p.parts?.inspect)) return;
  const a=m.mat,s=Math.hypot(a[0],a[1],a[2]);
  mark.point={
    x:x*a[0]+y*a[3]+z*a[6]+a[9],
    y:x*a[1]+y*a[4]+z*a[7]+a[10],
    z:x*a[2]+y*a[5]+z*a[8]+a[11],
    rx:r*s,ry:ry*s,
  };
}
export const broken=(p,i)=>!!p.parts?.marks[i]?.broken;
export function joint(m,p,i,x,y,z,r,draw,ry=r) {
  anchor(m,p,i,x,y,z,r,ry);
  const mark=p.parts?.marks[i];
  const start=m.count;
  draw(!!mark?.broken);
  if (!mark?.visible) return;
  // Never tint a cached mesh. The stream holds a fresh copy for this NPC.
  const tint=mark.broken?[.119,.093,.116]:[1,.93,.37];
  const f=mark.broken?.43:.28;
  const data=m.data;
  for (let j=start*9+6;j<m.count*9;j+=9) {
    data[j]+=f*(tint[0]-data[j]);
    data[j+1]+=f*(tint[1]-data[j+1]);
    data[j+2]+=f*(tint[2]-data[j+2]);
  }
}

// Champions borrow ordinary creatures. Use their actual model dimensions
// and facing when there is no individually rigged joint.
export function anatomyAnchors(m,p,w,h) {
  if(!p.parts) return;
  for(const mark of p.parts.marks) {
    if ((!mark.visible&&!p.parts.inspect)||mark.point) continue;
    const name=mark.part.name;
    const [x,y,z]=/tail|fin/i.test(name)?[-.14,.33,-.42]:
      /wing/i.test(name)?[.353,.61,-.126]:
      /eye|cheek|fang|jaw|maw|snout|beak|bill|mouth|mandible|whisker|teeth/i.test(name)?[.053,.553,.471]:
      /horn|skull|crest|feeler|crown|helm|bloom|plume/i.test(name)?[.082,.871,.126]:
      /legs?|flipper|root|claw|talon|feet|paw/i.test(name)?[.237,.204,.212]:
      /grasp|fist|weapon|arm|hand|blade|pincer/i.test(name)?[-.331,.403,.224]:
      mark.index===2?[.064,.563,.216]:[0,.539,-.057];
    anchor(m,p,mark.index,x*w,y*h,z*Math.min(w,1.23),Math.min(w,h)*.146);
  }
}
