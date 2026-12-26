// The seven rows preserve the order of the collection log. Only the
// visible side is touchable. The keeper picker can reach the reverse side
// without orbiting or relying on precise taps.
import {PARADE_ROUTE} from '../../data/parade.js';
import {rigid} from '../../preview-3d/models/figure.js';
import {bead,hoop,sides,tau,brass,teak,gold,pearl,pigment,shade,stroke,badge} from '../items/materials.js';
import {box} from './parcels.js';
import {cranberry,spruce,cream,honey} from './figures.js';

export const positions=[];
for(let n=1,end=PARADE_ROUTE.length;end>0;n++){
  const start=Math.max(0,end-n),w=.231+n*.387;
  for(let j=0;j<n;j++){
    const a=n===1?0:(j-(n-1)*.5)*(1.97/(n-1)),r=w+.107;
    positions[start+j]={x:r*Math.sin(a),z:r*Math.cos(a),y:6.374-(n-1)*.858+.096*Math.cos(4.9*a),a};
  }
  end=start;
}
function fir(m) {
  m.frustum(0,.174,0,1.14,1.168,.341,teak,15);
  m.frustum(0,.336,0,1.209,1.239,.136,cranberry,15);
  m.frustum(0,.419,0,.25,.361,.821,teak,9);
  for(let n=1;n<=7;n++){
    const w=.231+n*.387,y=6.374-(n-1)*.858;
    const c=n%2?spruce:0x168068;
    m.frustum(0,y+.266,0,w,.176,1.337,c,15);
    const goldCord=[];
    for(let j=0;j<=32;j++){
      const a=j*tau/32;
      const h=.154*Math.cos(5*a);
      const r=w*(.993+.041*Math.sin(3*a));
      goldCord.push([Math.sin(a)*r,y-.307+h,Math.cos(a)*r]);
      if(j===32)continue;
      if(j%2===1)m.group(0,y,0,a,()=>{
        const point=[0,-.434,w+.208];
        const left=[-.287*w,-.323,w*.892],right=[.287*w,-.323,w*.892];
        const top=[0,.513,w*.28],tint=j%3===1?0x22765d:0x108571;
        m.tri(left,top,point,tint);
        m.tri(point,top,right,shade(tint,.762));
        m.tri(left,point,right,0x0c503f);
      });
      if(j%2===0)bead(m,...goldCord.at(-1),.043,j%3===2?pearl:gold);
      if(j%6===3&&Math.cos(a)<.393){
        m.rod(Math.sin(a)*r*.718,y+.033,Math.cos(a)*r*.718,Math.sin(a)*r,y-.368,Math.cos(a)*r,.014,brass);
        bead(m,Math.sin(a)*r,y-.367,Math.cos(a)*r,.124,n%2?cranberry:gold);
      }
    }
    stroke(m,goldCord,.024,n%2?gold:cream,5);
  }
  for(const d of sides)m.group(0,7.176,0,d===1?0:Math.PI,()=>badge(m,0,0,0,.541,gold,5));
  for(let j=0;j<9;j++){
    const a=tau*j/9;
    box(m,1.543*Math.sin(a),0,1.543*Math.cos(a),1.028+(j%3)*.219,[cranberry,0x1a9f88,0x3c5a9a][j%3],j%2?cream:honey);
  }
}
export function paradeTree(m,s,t){
  rigid(m,'orchard:collection',fir);
  for(const [i,h] of PARADE_ROUTE.entries()){
    const {x,y,z,a}=positions[i],active=i===s.index,found=s.lit[i];
    const colour=found?pigment(h.color,0xff6e42):0x364759;
    m.group(x,y,z,a,()=>{
      const r=active?.356:.312;
      m.rod(0,.266,0,0,.354,-.312,.018,gold,5);
      m.frustum(0,.272,0,.089,.061,.083,gold,7);
      m.ellipsoid(0,0,0,r*.929,r,r*.903,colour,11,7);
      m.ellipsoid(-.084,.111,r*.807,.037,.066,.023,found?cream:0x9ebcba,7,4);
      if(found){
        badge(m,0,0,r*.898,.128,h.boss?gold:pearl,h.boss?6:4);
        hoop(m,0,-.132,0,r*.842,.014,gold,11);
      }else m.frustum(0,0,0,r*.927,r*.927,.026,0x95b7ba,11);
      if(active){
        const pts=[];
        for(let j=0;j<=18;j++)pts.push([.397*Math.sin(j*tau/18),.397*Math.cos(j*tau/18),.03]);
        stroke(m,pts,.037,gold);
        const y=.512+.027*Math.cos(4*t);
        m.tri([-.127,y+.156,.088],[.127,y+.156,.088],[0,y,.088],gold);
      }
    });
  }
}
export function treeHit(s,view,mid,width,height,focal){
  if(s.mode!=='fir'){s.hit=null;return;}
  const {up,right,forward}=view;
  const marks=[];
  for(const [i,{x,y,z,a}] of positions.entries()){
    if(-forward[0]*Math.sin(a)-forward[2]*Math.cos(a)<.161)continue;
    const dot=n=>n[0]*x+n[1]*y+n[2]*z;
    marks.push([i,width*.5+dot(right)*focal,height*.5-(dot(up)-mid)*focal]);
  }
  s.hit=(u,v)=>{
    let nearest=Math.max(.42*focal,width*.052),idx;
    for(const [i,x,y] of marks){
      const d=Math.hypot(u*width-x,v*height-y);
      if(d<nearest){nearest=d;idx=i;}
    }
    return idx;
  };
}
