// Visual clearance only. Movement, damage, tile occupancy and pointer
// picking continue to use the encounter's original gameplay dimensions.
const resting=new WeakMap();

// Distant crowds have a shared resting mesh. Keep one height per model,
// taken while the local vertices are still on the CPU.
export function rememberCrest(model,m){
  if(!model?.form||resting.has(model))return;
  const data=m.data;
  let high=model.h;
  for(let i=1;i<m.count*9;i+=9)high=Math.max(high,data[i]);
  resting.set(model,high);
}

function posedTop(view,mesh,first,top){
  const [a,b,c]=view.up,[d,e,f]=view.forward,[u,v,w]=view.eye;
  const data=mesh.data,end=mesh.count*9;
  // Sample at most about a thousand vertices, and only for an actor
  // with a visible plate. A raised tail behind the head can project
  // higher than a horn at the front when the camera is tilted down.
  const stride=9*Math.max(1,Math.ceil((mesh.count-first)/1024));
  let rise=(view.height*.5-top.y)/view.focal;
  for(let i=9*first;i<end;i+=stride){
    const x=data[i]-u,y=data[i+1]-v,z=data[i+2]-w;
    const depth=x*d+y*e+z*f,altitude=x*a+y*b+z*c;
    if(depth>.1&&altitude>rise*depth)rise=altitude/depth;
  }
  return view.height*.5-rise*view.focal;
}

export function creatureLabel(scene,row,model,first,top,scale){
  if(!model?.form||!row.n.alive)return top;
  const {view,figures,now}=scene;
  let y=top.y;
  if(first>=0)y=posedTop(view,figures,first,top);
  else {
    const h=resting.get(model);
    if(h>model.h)y=view.onScreen(row.x,row.y+h*scale,row.z)?.y??y;
  }
  // Lift immediately. Ease back down after a wingbeat, without carrying
  // stale screen pixels across a zoom, offscreen interval or respawn.
  const gap=now-row.crestTime;
  const last=gap>=0&&gap<350?row.crestGap*Math.exp(-gap/233):0;
  const px=Math.max(1,top.scale*scale);
  const lift=Math.min(1.78,Math.max(0,(top.y-y)/px,last));
  row.crestGap=lift;row.crestTime=now;
  return lift>.005?{...top,y:top.y-lift*px}:top;
}
