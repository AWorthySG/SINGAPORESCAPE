// Return positions on a tool in the same coordinates as the hands.
// Mesh.group rotates Z, X then Y. Find the basis once for the whole grip.
export function toolSpace([x,y,z],yaw,pitch,roll=0) {
  const s=Math.sin(yaw),c=Math.cos(yaw),u=Math.sin(pitch),v=Math.cos(pitch);
  const a=Math.sin(roll),b=Math.cos(roll);
  const xx=c*b+s*u*a,xy=v*a,xz=c*u*a-s*b;
  const yx=s*u*b-c*a,yy=v*b,yz=c*u*b+s*a;
  return (i,j,k)=>[x+i*xx+j*yx+k*s*v,y+i*xy+j*yy-k*u,z+i*xz+j*yz+k*c*v];
}
