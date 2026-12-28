import {sides} from './figure.js';
import {piping,sheet} from '../modelling.js';

// Fit the front and back to the actual oval of the character. Turn the lower
// edge out over the belt. A raised spine runs towards the collar and branches
// into the shoulder flutes, so it catches the light from either side.
function plate(m,p,front) {
  const around=24,levels=6;
  const form=(u,t,lip=0)=>{
    const a=u*(1.294-.131*t),k=Math.cos(a),s=Math.sin(a);
    const taper=Math.abs(u);
    const base=.412+.099*taper;
    const h=base+(.696+.032*taper-base)*t;
    const rib=.019*Math.exp(-u*u*61)+.013*Math.cos(14*u)*Math.sin(Math.PI*t);
    const outer=.467+.024*t+.026*Math.sin(t*2.93)+rib+lip;
    const keel=.025*(1-taper)*(front?1:0);
    return [outer*s,h,(outer*.911+keel)*k];
  };
  const grid=[];
  for(let i=0;i<=around;i++){
    const u=i*2/around-1,points=[];
    for(let j=0;j<=levels;j++){
      const t=j/levels,at=form(u,t),ds=form(u+.001,t),dt=form(u,t+.001);
      const a=ds[0]-at[0],b=ds[1]-at[1],c=ds[2]-at[2];
      const x=dt[0]-at[0],y=dt[1]-at[1],z=dt[2]-at[2];
      const nx=b*z-c*y,ny=c*x-a*z,nz=a*y-b*x;
      const q=1/(Math.hypot(nx,ny,nz)||1);
      points.push([...at,nx*q,ny*q,nz*q,j===0?p.shadow:j===levels?p.shine:p.c]);
    }
    grid.push(points);
  }
  for(let i=0;i<around;i++)for(let j=0;j<levels;j++){
    const a=grid[i],b=grid[i+1];
    m.vertex(...a[j]);m.vertex(...b[j]);m.vertex(...b[j+1]);
    m.vertex(...a[j]);m.vertex(...b[j+1]);m.vertex(...a[j+1]);
  }
  const line=(r,c,where,n=14)=>{
    const rows=[];
    for(let i=0;i<=n;i++){
      const [u,t]=where(i/n);
      rows.push([...form(u,t,.006),r,c]);
    }
    m.sweep(rows,6);
  };
  line(.013,p.edge,u=>[2*u-1,.013],24);
  line(.008,p.shadow,u=>[2*u-1,.137],24);
  for(const d of sides) {
    line(.009,p.edge,t=>[d*(.072+.59*t),.488+.47*t]);
    if(!m.coarse){
      const lobe=(u,v)=>form(d*(.165+.469*u+.036*Math.sin(Math.PI*v)),
        .267+.394*u+.144*v,.013+.017*Math.sin(Math.PI*v));
      sheet(m,lobe,9,4,(_,v)=>v===0?p.shadow:v===1?p.edge:p.c);
      piping(m,t=>lobe(t,.466),10,t=>.002+.003*Math.sin(t*Math.PI),p.shine,6);
      for(let i=0;i<3;i++){
        const k=.182+.171*i;
        line(.004,p.shadow,t=>[d*(k+.089*Math.sin(t*Math.PI)),.156+.183*t],5);
      }
    }
    if(p.rank>=2)line(.006,p.shine,t=>[d*(.135+.571*t),.419+.433*t]);
    for(let j=0;j<3;j++){
      const [x,y,z]=form(d*(.359+j*.252),.179,.008);
      m.ellipsoid(x,y,z,.014,.014,.014,p.edge,7,4);
    }
  }
}
export function fluted(m,p) {
  plate(m,p,true);
  m.group(0,0,0,Math.PI,()=>plate(m,p,false));
}

// Overlapping lames turn down the outside of the arm. The topmost panel
// rolls around a curved lip, leaving space for the bracer beneath it.
export function pauldron(m,p,d) {
  m.group(.451*d,.691,.027,0,()=>{
    for(let j=0;j<3;j++){
      const r=.163+.007*j,h=-.133+.061*j;
      m.lathe([[h,r-.022,r-.006,p.shadow],[h+.009,r,r+.019,p.edge],
        [h+.028,r-.004,r+.014,p.c],[h+.071,r-.016,r,p.shadow],
        [h+.087,r-.028,r-.02]],18,true);
    }
    m.lathe([[.036,.16,.176,p.shadow],[.054,.193,.211,p.edge],
      [.071,.191,.206,p.c],[.118,.159,.18,p.c],[.145,.104,.134,p.shine],
      [.157,.047,.069,p.c],[.16,0,0]],22,true,true);
    for(let j=-2;j<=2;j++){
      const a=j*.485;
      m.ellipsoid(.171*Math.sin(a),.008,.189*Math.cos(a),.013,.014,.013,p.edge,7,4);
    }
    if(!m.coarse)for(let i=-2;i<=2;i++){
      const a=.711*i;
      m.group(0,0,0,a,()=>{
        m.curve([[0,.159,.012,.005,p.shadow],[0,.149,.122,.007,p.edge],
          [0,.103,.193,.008,p.shine],[0,.064,.211,.003,p.edge]],6);
      });
    }
  },1,0,-d*.248);
}
