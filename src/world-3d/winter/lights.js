import {Mesh} from '../../preview-3d/mesh.js';
import {PARADE_ROUTE} from '../../data/parade.js';
import {NPCS} from '../../data/npcs.js';
import {speciesFor,creature} from '../wildlife.js';
import {bead,badge,stroke,hoop,loop,shade,pigment,brass,tau,pearl,gold,teak} from '../items/materials.js';
import {bow,cream,spruce} from './figures.js';

const pieces=new Map(PARADE_ROUTE.map((h,i)=>[h.light,{h,i}]));
// Each keeper sits between the brass cap and the lower lens. Fit the
// complete sculpture including tails, rails or wing tips, once per drop.
function scene(m,h){
  const actor={npcId:h.id,def:NPCS[h.id]||h,hp:100,maxHp:100};
  const model=speciesFor(actor);
  if(!model)return;
  const mesh=new Mesh();
  creature(mesh,model,actor,.407,0,0,0);
  const data=mesh.modelView;
  if(!data.length)return;
  let x0=Infinity,y0=x0,z0=x0,x1=-x0,y1=x1,z1=x1;
  for(let j=0;j<data.length;j+=9){
    x0=Math.min(x0,data[j]);x1=Math.max(x1,data[j]);
    y0=Math.min(y0,data[j+1]);y1=Math.max(y1,data[j+1]);
    z0=Math.min(z0,data[j+2]);z1=Math.max(z1,data[j+2]);
  }
  const scl=Math.min(.529/(x1-x0),.52/(y1-y0),.537/(z1-z0));
  m.group(-(x0+x1)*scl/2,.131-y0*scl,-(z0+z1)*scl/2,0,()=>m.append(data),scl);
}
export function light(m,id){
  const {h,i}=pieces.get(id);
  const c=pigment(h.color,0xd04c44),a=h.boss?gold:cream,n=6+i%4;
  const led=shade(c,1.255);
  const cap=h.boss?.783:.743;
  m.frustum(0,.048,0,.19,.304,.092,shade(c,.79),n);
  m.frustum(0,.102,0,.314,.332,.038,brass,n);
  m.frustum(0,.122,0,.308,.311,.016,cream,n);
  hoop(m,0,.059,0,.233,.017,gold,n);
  for(let j=0;j<n;j++){
    const t=tau*j/n;
    bead(m,Math.sin(t)*.299,.076,Math.cos(t)*.299,.024,led);
    if(h.boss)m.group(0,.737,0,t,()=>{
      m.frustum(0,.029,.219,.061,0,.137,gold,5);
      bead(m,0,.104,.219,.033,c);
    });
  }
  scene(m,h);
  for(const d of [-1,1]){
    // An open front and a pair of curved wire guards leave a clear
    // silhouette even over grass and sand or at the smallest zoom.
    const wide=.342+.014*(i%3);
    m.curve([[.266*d,.114,0,.014,brass],[wide*d,.32,-.036,.013,gold],
      [wide*d,.496,-.027,.012],[.181*d,.701,.007,.014]],6);
    m.curve([[.282*d,.198,.087,.008,0xa1e7ef],[.314*d,.327,.123,.013,pearl],
      [.32*d,.402,.118,.009,0xade7f4]],6);
    bead(m,.31*d,.45,.122,.012,pearl);
  }
  m.frustum(0,.665,0,.252,.252,.033,a,n);
  m.frustum(0,(cap+.674)*.5,0,.279,.107,cap-.674,c,n);
  m.frustum(0,cap,0,.088,.063,.08,brass,10);
  loop(m,0,cap+.097,0,.078,.081,.014,gold,13);
  if(i%3===2)bow(m,0,cap+.017,.036,.364,h.boss?c:spruce);
  if(h.boss)badge(m,0,.704,.238,.058,pearl,6);
}
