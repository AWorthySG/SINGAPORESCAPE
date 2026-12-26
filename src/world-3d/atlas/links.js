// Follow station order (including branch junctions and the Circle Line
// closure). A line is a route diagram. Only the cyan overlay is a walk.
export function links(m,s,f,world) {
  const {scale,focal}=f,layer=s.layers.sheet;
  const at=(x,z)=>layer.heightAt(x,z);
  const along=(from,to,col,wide,dash=false)=>{
    const x=from.x+.5,z=from.y+.5,dx=to.x-from.x,dz=to.y-from.y;
    const span=Math.hypot(dx,dz)*scale;
    if(!span||f.outside((x+dx*.5)*scale,(z+dz*.5)*scale,span*.5+.109))return;
    const r=wide/focal;
    const n=dash?Math.max(2,Math.ceil(span*focal/11)):Math.min(42,Math.max(2,Math.ceil(span/layer.unit)));
    const point=u=>{
      const x1=x+dx*u,z1=z+dz*u;
      return [x1*scale,at(x1,z1)+r+.012*layer.gain,z1*scale];
    };
    let p=point(0);
    for(let i=1;i<=n;i++){
      const q=point(i/n);
      if(!dash||i%2)m.rod(...p,...q,r,col,5);
      p=q;
    }
  };
  if(s.ferries)for(const {from,to} of world.ferryLinks||[])along(from,to,0xfff5c6,1.25,true);
  if(world.tidalRoute){
    const {start,end,open}=world.tidalRoute;
    along(start,end,open?0xfac55a:0x3a536a,1.74,!open);
  }
  if(s.track?.length){
    const r=s.track.length>80?1.38:2.35;
    for(const item of s.track)along(item.from,item.to,item.colour,r);
    for(const p of s.routeStops){
      const x=p.x+.5,z=p.y+.5;
      if(f.outside(x*scale,z*scale,.081))continue;
      const a=(p.station.codes.length>1?5:3.4)/focal;
      const y=at(x,z)+2*r/focal+.017*layer.gain;
      m.frustum(x*scale,y,z*scale,a,a,a*.67,0x1c3745,8);
      m.frustum(x*scale,y+a*.412,z*scale,a*.718,a*.718,a*.177,0xfff8da,8);
    }
  }
}
