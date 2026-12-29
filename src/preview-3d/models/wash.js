// Soft occlusion is painted into cached parts once, in their own axes.
// A turned heel and an upside-down helmet keep the folds they had when
// they were upright. The key light and rim still move with the camera.
const n=44;
const field=new Float32Array(n*n*5);
const area=n*n;
function stamp(a,i,j,k,extent,ox,oy,oz){
  const x=(a[i]-ox)*extent+1.5,y=(a[j]-oy)*extent+1.5,z=(a[k]-oz)*extent+1.5;
  record(x,y,z);
}
function record(x,y,z){
  const u=x|0,v=y|0,w=z|0;
  const col=w*n+u,side=area+v*n+w,front=2*area+v*n+u;
  if(y>field[col])field[col]=y;
  if(x>field[side])field[side]=x;
  if(z>field[front])field[front]=z;
  if(n-x>field[side+2*area])field[side+2*area]=n-x;
  if(n-z>field[front+2*area])field[front+2*area]=n-z;
}
function behind(index,depth){
  const gap=field[index]-depth;
  return gap<.83?0:gap<2.54?(gap-.83)*.584:Math.max(.47,1.09-.044*gap);
}
function brush(i,x){
  return .46*behind(i,x)+.135*(behind(i+1,x)+behind(i-1,x)+behind(i-n,x)+behind(i+n,x));
}
// A narrow rail, links in mail and the folded edges of a gauntlet can
// cross several cells in a single chamfer. Interpolate at cell centres
// on these parts instead of snapping the highlight to integer positions.
function smooth(index,u,v,depth){
  const a=u-.5,b=v-.5,i=a|0,j=b|0,x=a-i,y=b-j;
  const k=index+j*n+i;
  return (1-y)*((1-x)*behind(k,depth)+x*behind(k+1,depth))+
    y*((1-x)*behind(k+n,depth)+x*behind(k+n+1,depth));
}
const equipment=/^(?:keyboard|phone|microphone|sentry|plume|bearing|buckler|shoulder|gauntlet|shin|mitt|marksman|carbine|revolver|bow-grip|sling|camera|deck|siew|tarik|guide|steering-wheel|tackle|wok)(?:\/|:)/;
const cacheable=/^(?:display|town|prop|load|helper|hat|cap|suit|hem|shoe|soles|wrist|shield|cloak|pendant|mantle|quiver|car|company|focus|vendor|coat|hatTrim|shirt|body|portrait|blade|grip|civic|bow|pistol|rifle|housing)(?:\/|:)/;
export function wash(part,key){
  if(part.count<384)return;
  const fine=part.tailored&&!part.coarse&&equipment.test(key);
  // Flowers and hair share the animated cap. The larger limit here
  // only affects creation of a close-up model. Crowd parts stay small.
  const locks=part.tailored&&key.startsWith('cap/dancer/');
  if(part.count>(locks?160000:92000)||!fine&&!cacheable.test(key))return;
  const a=part.buffer;
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=0;i<a.length;i+=9){
    const x=a[i],y=a[i+1],z=a[i+2];
    if(x<x0)x0=x;if(y<y0)y0=y;if(z<z0)z0=z;
    if(x>x1)x1=x;if(y>y1)y1=y;if(z>z1)z1=z;
  }
  const size=Math.max(x1-x0,y1-y0,z1-z0);
  if(size<.071)return;
  const wardrobe=key.startsWith('suit/')||key.startsWith('cap/')||key.startsWith('shoe/');
  const portrait=key.startsWith('town/head/');
  const e=(n-3)/size;
  field.fill(0);
  for(let i=0;i<a.length;i+=27){
    stamp(a,i,i+1,i+2,e,x0,y0,z0);
    stamp(a,i+9,i+10,i+11,e,x0,y0,z0);
    stamp(a,i+18,i+19,i+20,e,x0,y0,z0);
    // Interior samples let broad faces, cuffs and overhanging eaves
    // affect the seam beneath, without storing a volume per model.
    const dx=a[i]+a[i+9]+a[i+18],dy=a[i+1]+a[i+10]+a[i+19],dz=a[i+2]+a[i+11]+a[i+20];
    record((dx/3-x0)*e+1.5,(dy/3-y0)*e+1.5,(dz/3-z0)*e+1.5);
    for(let j=0;j<27;j+=9){
      const k=i+j;
      record(((dx-a[k])*.5-x0)*e+1.5,((dy-a[k+1])*.5-y0)*e+1.5,((dz-a[k+2])*.5-z0)*e+1.5);
    }
  }
  for(let i=0;i<a.length;i+=9){
    const x=(a[i]-x0)*e+1.5,y=(a[i+1]-y0)*e+1.5,z=(a[i+2]-z0)*e+1.5;
    const u=x|0,v=y|0,w=z|0;
    const up=fine?smooth(0,x,z,y):brush(w*n+u,y);
    const side=area+v*n+w,face=2*area+v*n+u;
    // Use the more open direction on each side so thin double-faced
    // ribbons and the back of an exposed collar are not painted black.
    const a1=fine?Math.min(smooth(area,z,y,x),smooth(3*area,z,y,n-x)):
      Math.min(brush(side,x),brush(side+2*area,n-x));
    const a2=fine?Math.min(smooth(2*area,x,y,z),smooth(4*area,x,y,n-z)):
      Math.min(brush(face,z),brush(face+2*area,n-z));
    // Preserve cast shadows from hair and hats. The nose, eyes and
    // cheeks already have small-scale occlusion in their own surface.
    const skin=portrait&&(part.surfaces?.[i/9]&255)===64;
    const weight=skin?.358+.642*Math.min(1,Math.max(0,(a[i+1]-1.114)*6.1)):1;
    const deep=(up*.123+(a1+a2)*.065)*weight*(fine?.861:locks?.756:1);
    const tint=1-deep;
    a[i+6]*=tint;
    a[i+7]*=tint-deep*.048;
    a[i+8]*=1-deep*.681;
    if(wardrobe) {
      // Follow the upper-left highlight on the painted cloth, keeping the
      // dyed shadows saturated. Applied only on creation of a cached part.
      const t=(a[i+1]-y0)/(y1-y0||1);
      const spread=(a[i]-x0)/size;
      const shine=Math.max(0,t*.91-spread*.38-.35)*(1-up);
      const fall=(1-t)*.104;
      a[i+6]=Math.min(1,a[i+6]*(1-.64*fall)+shine*.32);
      a[i+7]=Math.min(1,a[i+7]*(1-fall)+shine*.227);
      a[i+8]=Math.min(1,a[i+8]*(1-.58*fall)+shine*.163);
    }
  }
}
