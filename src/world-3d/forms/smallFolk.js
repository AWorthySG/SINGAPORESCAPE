import {sides,shade,iris,cheek,pearl,rose,dark,gold} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {undyed} from '../paint/palette.js';

// Expressive features for the small folk. The eye socket is already
// angled to the head when the brow, iris and cheek are placed.
export function gaze(m,d,r,c,brow,angry=false,luminous=false){
  const ink=shade(c,.431);
  m.ellipsoid(0,.003,-.014,r*1.164,r*1.253,r*.714,ink,11,7);
  if(luminous)undyed(m,()=>{
    m.ellipsoid(0,0,.006,r,r*1.083,r*.643,0xc9adff,10,7);
    m.ellipsoid(0,0,.016,r*.771,r*.842,r*.653,0xfffaff,10,6);
  });
  else iris(m,0,0,.014,r,brow,pearl,.963);
  const pitch=angry?.384:-.033;
  m.curve([[-d*1.126*r,(1.34-pitch)*r,.021,.008,ink],
    [d*.12*r,1.332*r,.016,.018,shade(c,.592)],
    [d*1.272*r,r*(1.066+pitch),.004,.011,ink],
    [d*1.563*r,1.273*r,-.012,.002,c]],6);
  cheek(m,.044*d,-r-.043,-.006,.046);
}
export function laugh(m,p,w,teeth=false){
  const a=.037+.034*p.hit;
  m.ellipsoid(0,0,.002,w,a,.026,dark,12,7);
  m.ellipsoid(0,-.53*a,.014,w*.612,a*.473,.021,rose,9,5);
  for(const d of sides){
    m.curve([[0,a*.711,.017,.011,dark],[w*.787*d,a*.749,.013,.01,dark],
      [w*1.21*d,a*1.269,-.004,.002,dark]],6);
    if(teeth)m.sweep([[w*d*.688,a*.67,.021,.014,pearl],[w*.582*d,-a*.156,.026,.002,pearl]],6,true);
  }
}
export function digits(m,d,c,size=1,claws=false,spread=.035){
  m.group(0,0,0,0,()=>{
    m.ellipsoid(0,0,0,.064,.058,.071,c,9,6);
    for(let j=-1;j<=1;j++){
      m.curve([[.032*j,0,.029,.026,c],[j*spread,.021,.084,.023,c],
        [j*spread*1.294,-.012,.108,.021,shade(c,1.134)],
        [j*spread*1.246,-.044,.11,.011,c]],7);
      if(claws)m.sweep([[j*spread*1.246,-.021,.113,.013,pearl],[j*spread*1.112,-.074,.131,.002,gold]],5,true);
    }
    m.curve([[-.042*d,0,-.02,.029,c],[-.064*d,.048,.037,.024,c],
      [-.042*d,.066,.073,.014,shade(c,1.134)]],6);
  },size);
}
export function foot(m,c,toes=true){
  m.lathe([[-.064,0,0,shade(c,.684),.035],[-.052,.073,.092,shade(c,.769),.043],
    [-.031,.082,.117,c,.059],[.018,.081,.118,c,.036],[.071,.048,.064,c],[.1,0,0,c]],12,true,true);
  if(toes)for(let j=-1;j<=1;j++)m.ellipsoid(j*.047,-.023,.146-.017*j*j,.03,.032,.054,shade(c,1.093),8,5);
}
export function steps(m,p,height,c,width,length,bend,toes=true){
  for(const d of sides){
    const stride=p.step*d,z=stride*length+.064+d*.027;
    const h=.076+.107*Math.max(0,stride);
    const leg=width*.771;
    m.curve([[leg*d,height,0,.079,c],[d*width,.533*height+.027+stride*.047,
      .713*z+bend,.077,c],[d*width,h+.092,z-.012,.053,c],[d*width,h,z,.051,c]],9);
    m.group(d*width,h,z,.207*d,()=>foot(m,c,toes),1,-.226*Math.max(0,stride));
  }
}
export function phase(p){
  const {stage,habitat}=p.form||{};
  return (stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
}
