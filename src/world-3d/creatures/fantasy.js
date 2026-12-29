import {trapPlan,guardLeaves,cilia} from '../forms/traps.js';
import {gardens} from '../forms/sprouts.js';
export {ghost} from '../forms/wraiths.js';
import {blade} from './foliage.js';
import {shade,pearl,sides} from './shapes.js';
import {blossom} from '../field/details.js';
export {brute} from './rivals.js';

// Each jaw is a half pod on a rear hinge. The teeth grow from the flat
// lip, travel with that hinge and interleave when the trap snaps shut.
function jaw(m,upper,plan){
  const c=upper?0x6b9d25:0xbacc40;
  m.group(0,0,.205,0,()=>{
    m.lathe([[0,.271,.291,0x7d2248],[.019,.294,.319,0xee6048],[.047,.286,.31,0xeecf47],
      [.063,.282,.3,c],[.116,.238,.266,c,-.018],[.166,.173,.197,c,-.049],
      [.209,.092,.128,shade(c,1.146),-.091],[.221,0,0,c,-.116]],18,true,true);
    for(let i=0;i<12;i++){
      const a=.524*i;
      m.curve([[.274*Math.sin(a),.046,.301*Math.cos(a),.006,0xf5df72],
        [.218*Math.sin(a),.134,.247*Math.cos(a)-.018,.008,shade(c,1.36)],
        [.09*Math.sin(a),.206,.132*Math.cos(a)-.091,.003,c]],5);
    }
    m.ellipsoid(0,.001,0,.246,.009,.258,0x90203e,16,5);
    cilia(m,upper,plan);
    const n=plan.teeth-(upper?0:1);
    for(let j=0;j<n;j++){
      const a=(j-(n-1)/2)*2.706/(plan.teeth-1);
      const x=Math.sin(a)*.238,z=Math.cos(a)*.236;
      m.curve([[x,.014,z,.211/plan.teeth,0xdcc88c],[x*.971,-.03,z*.971,.151/plan.teeth,pearl],
        [x*.879,-(j%2?.071:.097),z*.879,.002,pearl]],7);
      if(!m.coarse) {
        const u=a+.176;
        m.ellipsoid(Math.sin(u)*.255,.084,Math.cos(u)*.278,
          .024,.028,.026,j%2?0xf58333:0xc73929,7,4);
      }
    }
    if(!upper)m.ellipsoid(0,-.024,.041,.119,.03,.108,0xef6d6c,9,5);
  },1,0,upper?0:Math.PI);
}
export function pitcher(m,p) {
  const plan=trapPlan(p),{lean,y,z,gape,size,mode}=plan;
  const green=0x538525,light=0x85c134;
  guardLeaves(m,p,plan);
  if(!m.coarse)blossom(m,-.251,.204,.168,.126,0xffad43);
  m.group(lean*.524,y,z,lean*1.26,()=>{
    for(let i=-1;i<=1;i++)m.group(0,-.053,-.063,Math.PI+.402*i,
      ()=>blade(m,.378,.123,.467,green,i*.053),1,-.738+.191*i);
    for(const d of sides)m.group(.087*d,-.113,-.088,2.57*d,()=>{
      blade(m,.357,.1,.311,light,.012);
    },1,-1.068);
    gardens(m,p);
    for(const d of sides)m.group(0,0,0,0,()=>jaw(m,d===1,plan),1,-d*gape);
  },size,.112*Math.sin(mode*2.211)-p.hit*.143,lean*.476);
}
