import {enamel, finish, surface} from '../surfaces.js';

// A soft rounded fist with one thumb. Keep the palm centred at the tool
// socket and curl the thumb around the handle, even when the wrist turns.
// Human residents and creatures use the fingered hand below.
export function mitten(m,d,c,light=c,glove=false,open=false){
  surface(m,glove?finish.leather:enamel.ivory,()=>{
    const fill=glove?c:0xffdfae,top=glove?light:0xfff4da;
    const stretch=open?1.21:1;
    m.lathe([[-.108*stretch,0,0,fill,.009],
      [-.101*stretch,.044,.041,fill,.011],[-.078*stretch,.077,.074,c,.009],
      [-.046,.1,.092,top,.007],[-.008,.106,.101,top,.004],
      [.036,.098,.094,top,0],[.065,.084,.079,c,-.006],
      [.087,.065,.06,fill,-.009],[.098,0,0,fill,-.011]],16,true,true);
    if(m.coarse===2)return;
    const curl=open?.051:.003;
    m.sweep([[-.046*d,.031,.018,.039,fill],[-.069*d,.027,.037,.048,c],
      [-(.082+curl*.46)*d,.012,.055,.043,top],[-(.079+curl)*d,-.008,.067,.036,top],
      [-(.069+curl)*d,-.024,.073,.025,c],[-(.061+curl)*d,-.033,.077,.001,fill]],10,true);
    if(glove){
      for(const s of [-1,1])m.sweep([[s*.022,.06,-.079,.003,light],
        [s*.025,.024,-.095,.004],[s*.025,-.012,-.097,.004],[s*.023,-.056,-.084,.001]],5);
    }
  });
}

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
export function workingHand(m,d,hand,elbow,skin,open=false,draw=closedHand){
  const [x,y,z]=hand;
  const u=elbow[0]-x,v=elbow[1]-y,w=elbow[2]-z;
  const yaw=Math.atan2(u,w),pitch=Math.atan2(Math.hypot(u,w),v);
  const turn=-Math.atan2(Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw));
  m.group(x,y,z,yaw,()=>m.group(0,0,0,turn,()=>draw(m,d,skin,skin,false,open)),1,pitch);
}
