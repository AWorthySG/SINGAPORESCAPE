import {contour} from '../creatures/contour.js';
import {shade} from './forms.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

// From the heel to the middle phalanges. The two outer toes sit higher
// and further back. The claws roll forward as the wrist opens on a rake.
export function lionPaw(m,x,y,z,d,r,c,tip,reach=0,sock=c,retract=false){
  m.group(x,y,z,d*(.075+.093*reach),()=>{
    const sole=shade(c,.53),highlight=shade(c,1.09);
    contour(m,[[-1,0,.11,.11],[-.82,.56,-.41,.63],[-.44,.784,-.652,.91,.103],
      [-.036,.871,-.68,.868,.04],[.337,.955,-.693,.692,-.112],
      [.724,.873,-.613,.474],[1.029,.717,-.493,.371],[1.354,0,-.24,-.24]],
      c,{n:12,belly:sole,back:highlight});
    if(m.coarse===2)return;
    for(const j of [-1.5,-.5,.5,1.5]){
      const edge=Math.abs(j)>1?1:0,forward=1.022-edge*.204+.04*d*j;
      m.group(j*(.446+reach*.066),-.16+edge*.027,forward,.115*j,()=>{
        contour(m,[[-.707,0,.006,.006],[-.44,.21,-.404,.472],
          [-.141,.28,-.563,.609],[.265,.299,-.579,.441,-.079],
          [.552,.229,-.459,.196],[.69,0,-.263,-.263]],
          sock,{n:8,belly:shade(sock,.57),back:shade(sock,1.06)});
        if(tip)surface(m,finish.horn,()=>{
          const length=.703+reach*.404-edge*.038;
          // A relaxed cat keeps its claws inside the toe. Preserve the
          // number of vertices while the tips extend during a swipe.
          const tuck=retract?.553*(1-Math.min(1,reach*1.45)):0;
          m.curve([[0,.029,.341-tuck,.139,shade(tip,.651)],
            [0,.066,.516-tuck,.144,tip],[j*.017,.056+.059*reach,length-tuck,.084,tip],
            [j*.023,-.082-.096*reach,length+.126-tuck,.006,tip]],6);
        });
      },1-edge*.06);
    }
  },r,-.233*reach);
}
