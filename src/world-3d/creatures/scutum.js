import {surface,finish} from '../../preview-3d/surfaces.js';
import {shade,sides} from './shapes.js';

// The hard back of a swimming crab is widest at the last lateral spine.
// Map each of its raised lobes back onto the *actual* shell. A chord
// spanning two curved cross sections would sink below the surface.
const gastric=[[-.139,0],[-.089,-.224],[.048,-.319],[.146,-.237],
  [.194,0],[.146,.237],[.048,.319],[-.089,.224]];
const cardiac=[[-.315,0],[-.267,-.316],[-.174,-.288],[-.118,0],[-.174,.288],[-.267,.316]];
const gill=[[-.282,.357],[-.147,.301],[-.069,.338],[-.006,.526],
  [.066,.814],[.013,1.058],[-.164,1.042],[-.241,.744]];
const brow=[[.059,.402],[.171,.293],[.242,.458],[.207,.761],[.139,.852],[.084,.661]];

function lobe(m,skin,shape,d,col,light,broken) {
  const n=shape.length;
  let z=0,a=0;
  for(const p of shape){z+=p[0];a+=p[1];}
  z/=n;a/=n;
  const dark=shade(col,.562),c=broken?shade(col,.731):col;
  const face=(P,Q,R)=>{m.vertex(...P);m.vertex(...Q);m.vertex(...R);};
  const v=(u,t,h,tone)=>{
    const [x,y,b,nx,ny,nz]=skin(z+(u[0]-z)*t,(a+(u[1]-a)*t)*d,h);
    return [x,y,b,nx+(.86*t*d)*(u[1]-a),ny,nz+2.04*t*(u[0]-z),tone];
  };
  const centre=v(shape[0],0,broken?.011:.024,light);
  const ring=shape.map(p=>v(p,.895,.013,c));
  const outer=shape.map(p=>v(p,1,.003,dark));
  for(let j=0;j<n;j++){
    const next=(j+1)%n;
    if(m.coarse===2){
      face(centre,outer[j],outer[next]);
    }else{
      face(centre,ring[j],ring[next]);
      face(ring[j],outer[j],outer[next]);face(ring[j],outer[next],ring[next]);
    }
  }
}

export function shieldLobes(m,skin,c,broken) {
  const light=shade(c,1.163),glint=shade(c,1.439);
  surface(m,finish.scale,()=>{
    lobe(m,skin,gastric,1,c,light,broken);
    lobe(m,skin,cardiac,1,shade(c,.817),light,broken);
    for(const d of sides){
      if(broken&&d<0)continue;
      lobe(m,skin,gill,d,shade(c,.898),light,broken);
      if(m.coarse!==2)lobe(m,skin,brow,d,c,light,broken);
      const n=m.coarse===2?3:5;
      // Saw-toothed margin flares out over the roots of the legs.
      for(let i=0;i<n;i++){
        const z=.222-.456*i/n;
        const root=skin(z,1.07*d,.004).slice(0,3);
        const heel=skin(z-.479/n,1.12*d,.002).slice(0,3);
        const [x,y,v]=skin(z-.29/n,1.38*d,.004);
        const peak=[x+d*(i===n-2?.079:.039),y+.048,v-.019];
        const ridge=[.58*peak[0]+.42*root[0],y+.057,v+.012];
        m.tri(root,ridge,peak,glint);
        m.tri(peak,ridge,heel,c);
        m.tri(ridge,root,heel,light);
        m.tri(root,peak,heel,shade(c,.543));
      }
    }
  });
}
