// A rolled edge has a real silhouette from the side. Six flat panels, twelve
// quarter rounds and eight spherical corners meet with matching normals.
// Build the topology once, even for a whole street of small metal fittings.
function template(chamfer=false) {
  const result=[];
  const pt=(x,y,z,a,b=-1)=>{
    const p=[x,y,z,0,0,0],k=b<0?1:Math.SQRT1_2;
    p[a+3]=p[a]*k;
    if(b>=0)p[b+3]=p[b]*k;
    return p;
  };
  const face=(a,b,c)=>{
    const p=a.map((v,i)=>v+a[i+3]),u=b.map((v,i)=>v+b[i+3]-p[i]),v=c.map((v,i)=>v+c[i+3]-p[i]);
    const d=(u[1]*v[2]-u[2]*v[1])*a[3]+(u[2]*v[0]-u[0]*v[2])*a[4]+(u[0]*v[1]-u[1]*v[0])*a[5];
    if(d>0)result.push(a,b,c);else result.push(a,c,b);
  };
  const quad=(a,b,c,d)=>{face(a,b,c);face(a,c,d);};
  for(let i=0;i<3;i++){
    const j=(i+1)%3,k=(i+2)%3;
    const point=(a,b,c,...axes)=>{
      const p=[];p[i]=a;p[j]=b;p[k]=c;
      return pt(...p,...axes);
    };
    for(const a of [-1,1]){
      quad(point(a,-1,-1,i),point(a,-1,1,i),point(a,1,1,i),point(a,1,-1,i));
      for(const b of [-1,1]){
        if(chamfer){
          quad(point(a,b,-1,i),point(a,b,-1,j),point(a,b,1,j),point(a,b,1,i));
          continue;
        }
        const u=point(a,b,-1,i,j),v=point(a,b,1,i,j);
        quad(point(a,b,-1,i),u,v,point(a,b,1,i));
        quad(u,point(a,b,-1,j),point(a,b,1,j),v);
      }
    }
  }
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    if(chamfer){face(pt(x,y,z,0),pt(x,y,z,1),pt(x,y,z,2));continue;}
    const a=pt(x,y,z,0,1),b=pt(x,y,z,1,2),c=pt(x,y,z,2,0);
    face(pt(x,y,z,0),a,c);face(pt(x,y,z,1),b,a);face(pt(x,y,z,2),c,b);face(a,b,c);
  }
  return result;
}
// One cut per edge for architectural joinery. Shared tangent normals
// catch the light even on very narrow millwork. Keep fine roundovers on kit.
const full=template(),cut=template(true);
export function rounded(m,x,y,z,w,h,d,col,r){
  const vertices=m.site?cut:full;
  const a=w*.5-r,b=h*.5-r,c=d*.5-r,wash=m.paint?.(col);
  const mid=wash?.mid??col,lip=wash?.light??mid,foot=wash?.low??mid;
  for(let i=0;i<vertices.length;i++){
    const p=vertices[i],u=p[3],v=p[4],s=p[5];
    m.vertex(x+a*p[0]+r*u,y+b*p[1]+r*v,z+c*p[2]+r*s,u,v,s,v>.4?lip:v<-.4?foot:mid);
  }
}
