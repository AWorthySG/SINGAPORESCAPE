import {finish, surface} from '../surfaces.js';

// The centre of the palm is the contact used by weapons, baskets, steering
// wheels and tools. Fingers curl in front, with the little finger tucked back.
// Keep the tips joined at game scale, separate from the palm in a close-up.
export function closedHand(m,d,c,light=c,glove=false,open=false) {
  surface(m,glove?finish.leather:finish.skin,()=>{
    m.lathe([[-.079,0,0,c],[-.066,.066,.052,c,-.009],[-.035,.091,.077,c,-.009],
      [.018,.096,.089,c,-.008],[.058,.082,.078,c,-.01],[.099,.061,.061,c,-.008],
      [.11,0,0]],12,true);
    if(m.coarse===2)return;
    for(let i=0;i<4;i++){
      const s=(i-1.5)*.044,x=s*d,r=i===3?.023:.027;
      const y=-.077+(.008*(i-1)**2),z=.065-.009*(i-1)**2;
      if(open){
        const far=y-.089+.01*Math.abs(i-1);
        m.sweep([[x,.009,.029,.027,c],[x*1.15,y+.018,.036,r],
          [x*1.24,far+.018,.052,.021,light],[x*1.27,far,.061,.006]],7,true);
      }else{
        m.sweep([[x*.84,-.006,z-.01,r,c],[x,-.043,z+.011,r+.003,c],
          [x,y,z-.002,r,light],[x*.92,y-.013,z-.037,r*.86,c],
          [x*.82,y+.002,z-.069,.011]],8,true);
      }
    }
    m.sweep([[-.052*d,.059,.006,.039,c],[-.09*d,.035,.043,.04,c],
      [-.096*d,.012,.073,.033,light],[-.073*d,-.007,.087,.029,light],
      [-.051*d,-.019,.091,.006]],9,true);
    if(glove){
      for(const s of [-1,1])m.sweep([[s*.027,.053,-.071,.004,light],
        [s*.031,.009,-.097,.005],[s*.032,-.036,-.083,.003]],5);
    }
  });
}

// The cuff, knuckles and carried object share the same wrist pivot.
export function workingHand(m,d,hand,elbow,skin,open=false){
  const [x,y,z]=hand;
  const u=elbow[0]-x,v=elbow[1]-y,w=elbow[2]-z;
  const yaw=Math.atan2(u,w),pitch=Math.atan2(Math.hypot(u,w),v);
  const turn=-Math.atan2(Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw));
  m.group(x,y,z,yaw,()=>m.group(0,0,0,turn,()=>closedHand(m,d,skin,skin,false,open)),1,pitch);
}
