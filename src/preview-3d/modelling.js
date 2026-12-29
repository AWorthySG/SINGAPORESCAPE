// A small curved sheet. Derive tangents from the actual model in both
// directions. Adjacent patches share normals up to an intentional fold.
// Samples just outside [0,1] are never required of the surface function.
export function sheet(m,form,across,up,pigment,flip=false) {
  const row=across+1,grid=[];
  const paint=typeof pigment==='function'?pigment:()=>pigment;
  for(let j=0;j<=up;j++)for(let i=0;i<=across;i++){
    const u=i/across,v=j/up;
    const p=form(u,v),ink=paint(u,v);
    grid.push([p[0],p[1],p[2],0,0,0,m.paint?.(ink)?.mid??ink]);
  }
  for(let j=0,k=0;j<=up;j++)for(let i=0;i<=across;i++,k++){
    const left=grid[i?k-1:k],right=grid[i<across?k+1:k];
    const bottom=grid[j?k-row:k],top=grid[j<up?k+row:k];
    const a=right[0]-left[0],b=right[1]-left[1],c=right[2]-left[2];
    const x=top[0]-bottom[0],y=top[1]-bottom[1],z=top[2]-bottom[2];
    const nx=b*z-c*y,ny=c*x-a*z,nz=a*y-b*x;
    const scale=(flip?-1:1)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    const p=grid[k];
    p[3]=nx*scale;p[4]=ny*scale;p[5]=nz*scale;
  }
  const emit=i=>m.vertex(...grid[i]);
  for(let j=0;j<up;j++)for(let i=0;i<across;i++){
    const a=i+j*row,b=a+(flip?row:1),c=a+row+1,d=a+(flip?1:row);
    emit(a);emit(b);emit(c);emit(a);emit(c);emit(d);
  }
}

// A rounded rolled edge, or a tapered seam that follows its parent form.
export function piping(m,path,steps,radius,colour,sides=6) {
  // At street distance the cross-section of a seam is smaller than
  // one pixel. Sample the same path with fewer rings, preserving its
  // endpoints and topology throughout the walk cycle.
  if(m.coarse&&m.tailored){
    const far=m.coarse===2;
    if(steps>10)steps=Math.max(10,Math.min(far?16:24,Math.round(steps*(far?.531:.741))));
    sides=Math.min(sides,far?4:5);
  }
  const line=[];
  for(let j=0;j<=steps;j++){
    const t=j/steps;
    line.push([...path(t),typeof radius==='function'?radius(t):radius,colour]);
  }
  m.sweep(line,sides);
}
export function tint(rgb,k){
  const level=n=>Math.min(255,Math.max(0,Math.round((n&255)*k)));
  return level(rgb>>16)<<16|level(rgb>>8)<<8|level(rgb);
}
