// Capture in pose space so the same nozzle, reel or lens works in a
// rotated display case, the live world and a scaled arena replay. No
// render state is stored on the simulation's actor or projectile objects.
const emitters=new WeakMap();
export function mount(m,p) {
  const old=m.mount;
  emitters.delete(p);
  m.mount={pose:p,root:m.mat};
  return old;
}
export function socket(m,id,x,y,z,hand=-1){
  if(!m.mount)return;
  const {pose,root:a}=m.mount, b=m.mat;
  const s=a[0]*a[0]+a[1]*a[1]+a[2]*a[2];
  if(s<1e-9)return;
  const dx=x*b[0]+y*b[3]+z*b[6]+b[9]-a[9];
  const dy=x*b[1]+y*b[4]+z*b[7]+b[10]-a[10];
  const dz=x*b[2]+y*b[5]+z*b[8]+b[11]-a[11];
  const at=k=>(dx*a[k]+dy*a[k+1]+dz*a[k+2])/s;
  const row=emitters.get(pose)||{id};
  row[hand]=[at(0),at(3),at(6)];
  if(id==='sniper'||id==='pistoler'||id==='ns_regular'){
    // Keep the barrel axis in the same local space as the muzzle. A
    // rolling fighter and a recoiling weapon both rotate this direction.
    const forward=k=>(b[6]*a[k]+b[7]*a[k+1]+b[8]*a[k+2])/s;
    const fx=forward(0),fy=forward(3),fz=forward(6);
    row[hand===1?'off':'main']={yaw:Math.atan2(fx,fz),pitch:Math.atan2(-fy,Math.hypot(fx,fz))};
  }
  emitters.set(pose,row);
}

export function muzzleAxis(actor,id,hit) {
  const state=actor&&emitters.get(actor);
  if(state?.id===id&&state)return state[id==='pistoler'&&hit%2?'off':'main'];
}

export function release(actor,id,hit=0) {
  const state=actor&&emitters.get(actor);
  if(state?.id!==id||!state)return;
  return state[(id==='pistoler'||id==='ninja')&&hit%2?1:-1];
}
