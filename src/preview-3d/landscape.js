import { finish as F, grain } from './surfaces.js';

// One small skylight map per bake, shared by every instance of the model.
// Measure the neighbouring skyline as seen from the eaves, window jambs
// and roots. Unlike a shadow painted on one face it works all the way
// around the orbit. Moving parts and the cheaper distance meshes skip it.
const side=32, heights=new Float32Array(side*side);
function skylight(d,first,end,left,back,scale) {
  heights.fill(-1e4);
  for(let i=first;i<end;i+=27){
    const ax=(d[i]-left)*scale,az=(d[i+2]-back)*scale;
    const bx=(d[i+9]-left)*scale,bz=(d[i+11]-back)*scale;
    const cx=(d[i+18]-left)*scale,cz=(d[i+20]-back)*scale;
    const u=bx-ax,v=bz-az,p=cx-ax,q=cz-az,area=u*q-v*p;
    if(Math.abs(area)<.34)continue;
    const x0=Math.ceil(Math.min(ax,bx,cx)),x1=Math.max(ax,bx,cx);
    const z0=Math.ceil(Math.min(az,bz,cz)),z1=Math.max(az,bz,cz);
    const y=d[i+1],dy=d[i+10]-y,ey=d[i+19]-y;
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const t=((x-ax)*q-(z-az)*p)/area,s=((z-az)*u-(x-ax)*v)/area;
      if(t<0||s<0||s+t>1)continue;
      const j=z*side+x;
      heights[j]=Math.max(heights[j],y+dy*t+ey*s);
    }
  }
}
const below=(i,y,k)=>Math.min(1,Math.max(0,(heights[i]-y)*k));
function shade(index,y,k){
  const level=y+.76/k;
  return .25*(below(index+1,level,k)+below(index-1,level,k)
    +below(index+side,level,k)+below(index-side,level,k));
}

// The older neighbourhood builders use a small family of named pigments.
// Resolve those first, then fall back to a finish for unlabelled details.
// A modeller can always override a particular face with surface().
const architectural=new Map([
  [0x669bbc,F.glazing],[0x4d9da5,F.glazing],[0x73ccd6,F.glazing],
  [0x68738c,F.zinc],[0x404561,F.zinc],[0x948681,F.render],
  [0xc29276,F.masonry],[0x9d3631,F.masonry],[0xffbf3b,F.bronze],[0xb06222,F.bronze],
  [0x57302b,F.timber],[0x954527,F.timber],[0xba7134,F.timber],
  [0xbb7545,F.timber],[0xffedcc,F.render],[0xfff8e7,F.render],
]);
function surfaceOf(site,r,g,b) {
  const green=g>r*.94&&g>b*1.22&&g>r-.06;
  if(site==='rock')return b>r+.09||green?F.crystal:F.mineral;
  if(site==='tree')return green||g>.48||b>r+.04?F.foliage:F.bark;
  if(site==='dive'||site==='fishing') {
    if(g>r+.09&&b>r+.1)return F.pool;
    if(r>.48&&b<.31&&g<.37)return F.timber;
    return green?F.foliage:F.mineral;
  }
  const build=site==='town'||site==='rail';
  if(build) {
    const given=architectural.get((Math.round(r*255)<<16)|(Math.round(g*255)<<8)|Math.round(b*255));
    if(given)return given;
    if(b>r+.116&&g>r+.04&&g>.22&&b>.38)return F.glazing;
  }
  if(green)return F.foliage;
  if(r>.71&&g>r*.55&&b<g*.59)return F.bronze;
  if(r>g+.054&&b<g*.94&&r<.84&&g<.62){
    if(site==='dig')return F.earth;
    if(site==='kiln'||site==='garden'&&r>.64)return F.glaze;
    return F.timber;
  }
  if(Math.max(r,g,b)<.29)return F.matte;
  if(!build&&b>r+.098)return F.glaze;
  return F.render;
}

// Paint is already matched to the original illustrations at this point.
// Use the position after local groups so twisted trunks and adjacent panes
// have a continuous pattern. No new texture, vertex stream or draw call.
function finishSite(m,from,type) {
  const first=from*9,end=m.count*9,d=m.data;
  if(first===end)return;
  if(!m.surfaces||m.surfaces.length<m.count)m.growSurface();
  const tags=m.surfaces;
  const near=m.coarse!==2, sample=near&&end-first>9*120;
  let x0=Infinity,z0=Infinity,y0=Infinity,x1=-Infinity,z1=-Infinity,y1=-Infinity;
  for(let i=first;i<end;i+=9){
    const x=d[i],y=d[i+1],z=d[i+2];
    x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
    y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  const k=(side-5)/Math.max(.64,x1-x0,z1-z0),rise=1/Math.max(.32,y1-y0);
  const left=x0-2/k,back=z0-2/k;
  if(sample)skylight(d,first,end,left,back,k);
  const vegetation=type==='tree';
  let kind;
  for(let v=from,i=first;i<end;i+=9,v++){
    const x=d[i],y=d[i+1],z=d[i+2];
    if(v%3===0)kind=(tags[v]&255)||surfaceOf(type,d[i+6],d[i+7],d[i+8]);
    tags[v]=grain(kind,x-m.mat[9],y-m.mat[10],z-m.mat[11]);
    const height=(y-y0)*rise,foot=Math.max(0,1-height*5.2);
    let occ=0;
    if(sample){
      const nx=d[i+3],ny=d[i+4],nz=d[i+5],s=.79/Math.sqrt(nx*nx+ny*ny+nz*nz+1.e-14);
      const j=Math.round((x-left)*k+nx*s)+side*Math.round((z-back)*k+nz*s);
      occ=shade(j,y+Math.max(0,ny*s)/k,k);
    }
    const cool=occ*(vegetation?.118:.124)+foot*.109+(1-height)*(vegetation?.082:.036);
    // Tint shadow pockets cool. Leave room for the moving sun and lamps.
    d[i+6]*=1-cool;
    d[i+7]*=1-.89*cool;
    d[i+8]=Math.min(1,d[i+8]*(1-.74*cool)+.035*cool);
  }
  m.marked=true;
}
export function landscape(m,type,draw) {
  // A port can contain a fully painted Singapore workbench. Finish the
  // combined building once, after any siege damage has changed its shape.
  // Palette-only visitors need the callback without a vertex pass.
  if(m.site||!m.data||!m.growSurface)return draw();
  const start=m.count;
  m.site=type;
  try{
    const value=draw();
    finishSite(m,start,type);
    return value;
  } finally {
    m.site=null;
  }
}
