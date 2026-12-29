import {vane,vaneTip} from '../creatures/vanes.js';
import {pearl,gold} from '../creatures/shapes.js';
import {undyed} from '../paint/palette.js';

// The gill cover and tail hinge move with the fish. The outer edges of
// these fins lag behind the body wave as it passes along the spine.
export function dragonFins(m,p,d,skin,spec,mode,s){
  const sun=(p.form?.stock||p.key)==='solstice_koi';
  const [,,,,,,,back,,fin,trim]=spec;
  const section=skin(.189,.449*d);
  const rise=[.204,.249,.178,.137,.284,.164][mode];
  const sweep=[.237,.134,.351,.339,.161,.421][mode];
  m.group(...section.slice(0,3),0,()=>{
    if(sun){
      // Diverging blades grow from a common ridge on the operculum.
      for(let j=0;j<6;j++){
        const t=j/5,a=t*2.057,span=.34-.133*t;
        const root=[.026*d*t,-.123*t,-.117*t];
        const x=d*(.066+Math.sin(a)*span);
        const y=Math.cos(a)*span-.086*t;
        const z=-.074-t*.153;
        vaneTip(m,root,[x*.581,y*.695-.047*t,z*.441],[x,y,z],
          [.026*Math.cos(a)*d,-.043*Math.sin(a),-.037],fin,back,[d*.172,.023,1]);
        m.sweep([[...root,.015,trim],[x*.7,y*.716-.042*t,z*.655,.009,gold],
          [x*1.049,y*1.077,z,.002,pearl]],5,true);
      }
    }else{
      // Branches are part of the same antler. At higher ranks they bend
      // away from the cheek and develop additional prongs.
      const pt=t=>[d*(.091*t+.036*Math.sin(t*2.2)),rise*(t+.19*Math.sin(t*3.141)),-sweep*t*t];
      m.curve([...[0,.25,.54,.78,1].map(t=>[...pt(t),.036-.022*t,gold]),
        [.147*d,rise+.037,-sweep-.021,.003,trim]],8);
      const prongs=[2,3,3,2,3,4][mode];
      for(let j=0;j<prongs;j++){
        const t=.171+.654*j/prongs,[x,y,z]=pt(t),a=j%2?-.018:.064;
        m.curve([[x,y,z,.022,gold],[x+d*a,y+.091,z+.027,.016,gold],
          [x+d*a*1.141,y+.136,z-.024,.003,trim]],6);
      }
    }
  });
  if(sun)return;
  const [x,y,z]=skin(.221,d*1.664,.003);
  const len=[.31,.241,.45,.364,.323,.529][mode];
  m.group(x,y,z,0,()=>undyed(m,()=>{
    for(let i=0;i<2;i++){
      const rows=[],r=.051-.009*i;
      const path=t=>{
        const w=Math.max(0,(t-.48)/.52),a=-1.46+w*5.889;
        const bend=1.594-w*1.306;
        return [d*(.041+.108*t+.043*i+.036*s*t),
          (.008+.13*i)*Math.min(1,t*2)+r*(1.607+bend*Math.sin(a)),
          -len*Math.min(1,t/.48)*(.82+.18*i)-r*Math.cos(a)*bend];
      };
      const steps=m.coarse?10:20;
      for(let j=0;j<=steps;j++){
        const u=j/steps,[x,y,z]=path(u);
        const [,y0,z0]=path(Math.max(0,u-.01)),[,y1,z1]=path(Math.min(1,u+.01));
        const w=(.007+.06*Math.sin(Math.PI*(.133+.867*u))**.82)/(Math.hypot(y1-y0,z1-z0)||1);
        const v=(z1-z0)*w,k=(y0-y1)*w;
        rows.push([[x,y-v,z-k],[x,y+v,z+k]]);
      }
      const at=vane(m,rows,0xf6f5ff,0x629dcf,{camber:.021,axis:[d,0,0],vein:0xc4edff});
      m.sweep(rows.map((_,j)=>[...at(j/steps,.471,.001),.014*(1-j/steps)+.003,pearl]),5,true);
    }
  }));
}

export function streamer(m,p,d,base,mode){
  const sun=(p.form?.stock||p.key)==='solstice_koi';
  const len=[.423,.389,.516,.417,.421,.603][mode];
  const [c,k]=sun?[0xffdf6c,0xb96227]:[0xc9edf9,0x518fc1];
  const n=sun?4:2;
  for(let j=0;j<n;j++){
    const rows=[];
    const angle=sun?.837-j*.291:.652-j*.517;
    const span=len*(sun?.824:.943+.089*j);
    const steps=m.coarse?6:11;
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      const arc=angle*t+(sun?0:Math.sin(t*Math.PI*1.651)*.367);
      const u=.073*Math.sin(p.t*5.336-t*4.68);
      const x=base[0]+t*(d*.117+j*.039+u);
      // The lower fork folds into the wake. Save the long flowing
      // pennant for the upper lobe, even as the body banks and dives.
      const y=base[1]+d*span*arc*(d<0?.591:1);
      const z=base[2]-span*t;
      const w=(sun?.048:.096)*(.329*(1-t)+.924*Math.sin(Math.PI*t)**.673);
      rows.push([[x-w*.433,y-w,z-angle*d*w],[x+w*.433,y+w,z+angle*d*w]]);
    }
    const at=vane(m,rows,c,k,{axis:[1,0,0],camber:.036,vein:pearl});
    m.sweep(rows.map((_,i)=>[...at(i/steps,.48,.004),.009-.007*i/steps,i%2?pearl:c]),5,true);
  }
}
