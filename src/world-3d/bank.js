// A narrow lip between the walkable square and open water. Positions use
// island coordinates, so two patches built in either order have the same
// profile at their join. Keep texture samples inside the dry tile.
export function bank(mesh,a,b,u,v,n,sand,lean) {
  const dx=b[0]-a[0],dz=b[2]-a[2];
  const steps=lean?3:7;
  let previous;
  for(let i=0;i<=steps;i++){
    const t=i/steps,x=a[0]+t*dx,z=a[2]+t*dz;
    const bow=Math.sin(x*2.854+z*3.094)+.49*Math.sin(x*8.71-z*9.642)+.19*Math.sin(x*21.1+z*25.442);
    const width=(sand?.178:.119)+.055*bow;
    const along=.5+.816*(t-.5);
    const row=(f,h,tone)=>{
      const q=.382-.257*f;
      return [x+f*width*dz,h,z-f*width*dx,
        u+(.5+dx*(along-.5)+dz*q)/n,v+(.5+dz*(along-.5)-dx*q)/n,-6-f,tone];
    };
    const here=[row(0,0,0xffffff),row(.43,-.008+.003*bow,0xeed8c1),row(1,-.054,0x998681)];
    if(previous)for(let j=0;j<2;j++){
      mesh.vertex(...previous[j]);mesh.vertex(...here[j]);mesh.vertex(...here[j+1]);
      mesh.vertex(...previous[j]);mesh.vertex(...here[j+1]);mesh.vertex(...previous[j+1]);
    }
    previous=here;
  }
}
