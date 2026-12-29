import {enamel, finish, surface} from '../surfaces.js';
import { tint } from '../modelling.js';

// The A-Worthling's hands have one joined cushion of fingers. The outer
// edge of that cushion takes the weight. Taper the inside under the thumb
// so the grip still reads when looking straight along the forearm.
export function mitten(m,d,c,light=c,glove=false,open=false){
  surface(m,glove?finish.leather:enamel.ivory,()=>{
    const palm=glove?c:0xffe3b4,top=glove?light:0xfff3d9;
    const warm=glove?tint(c,.69):0xf4b278;
    const edge=glove?tint(c,.53):0xe3996b;
    const ext=open?1.236:1;
    m.lathe([[-.109*ext,0,0,palm,.012,0,.013*d],
      [-.105*ext,.042,.036,palm,.013,0,.013*d],
      [-.091*ext,.073,.062,top,.014,0,.01*d],
      [-.067*ext,.096,.079,top,.011,0,.007*d],
      [-.036,.105,.094,top,0,0,.003*d],
      [.006,.102,.092,palm,-.004],
      [.036,.094,.086,palm,-.008],[.057,.078,.074,warm,-.011],
      [.079,.067,.066,edge,-.009],[.103,.061,.056,palm,-.007],
      [.112,0,0,palm,-.003]],m.coarse?10:16,true,true);
    if(m.coarse===2)return;
    const spread=open?.054:0;
    // The thumb leaves the wrist and returns over the curled fingers.
    const finger=(x,y,z,r,colour)=>[-d*x,y,z,r,colour];
    m.sweep([finger(.033,.06,.016,.027,warm),finger(.069,.04,.026,.048,palm),
      finger(.094+.39*spread,.019,.042,.046,top),finger(.102+.632*spread,-.005,.061,.041,top),
      finger(.093+spread,-.033,.073,.036,palm),finger(.078+1.35*spread,-.047,.077,.027,palm),
      finger(.068+1.51*spread,-.052,.074,.015,warm),finger(.064+1.566*spread,-.054,.073,0,edge)],10,true);
    if(m.coarse)return;
    for(const k of [-1,1]){
      const x=k*.03*d;
      // Two soft creases turn around the knuckle. Short, tapered ends
      // keep the fingers joined when the open palm is foreshortened.
      m.sweep([[x-.006*d,-.028,.086,.001,palm],[x,-.052*ext,.088,.003,glove?edge:warm],
        [x+.005*d,-.078*ext,.081,.0036,glove?edge:warm],
        [x+.009*d,-.096*ext,.062,.0032,glove?edge:warm],
        [x+.011*d,-.106*ext,.034,.001,palm]],5,true);
      if(glove)m.sweep([[x,.047,-.074,.001,warm],[x,.021,-.09,.004,light],
        [x,-.014,-.092,.0048,top],[x+.006*d,-.064,-.067,.002,warm]],6,true);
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
