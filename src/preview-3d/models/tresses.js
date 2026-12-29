import {sheet,tint} from '../modelling.js';

const tau=Math.PI*2;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=a=>{
  const scale=1/Math.max(1e-7,Math.hypot(...a));
  return [a[0]*scale,a[1]*scale,a[2]*scale];
};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

// Smooth, tapered locks shared by the player and resident hairdressers.
// Parallel transport carries a part around a tight curl without the flat
// side turning inside out when a tangent crosses the scalp normal.
export function lock(m,path,colour,normal=[0,0,1],height=.67) {
  if(m.coarse){
    m.sweep(path.map(([x,y,z,w])=>[x,y,z,w*.82,colour]),6,true);
    return;
  }
  const rows=[],last=path.length-1;
  for(let i=0;i<last;i++){
    const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(last,i+2)];
    for(let j=0;j<3;j++) {
      const t=j/3;
      rows.push(b.map((v,k)=>{
        const left=(c[k]-a[k])*.438,right=(d[k]-v)*.438;
        return v+t*(left+t*(3*(c[k]-v)-2*left-right+t*(left+right+2*(v-c[k]))));
      }));
    }
  }
  rows.push(path[last]);
  const n=rows.length-1;
  let lastAxis;
  const frame=rows.map((row,j)=>{
    const a=rows[Math.max(0,j-1)],b=rows[Math.min(n,j+1)];
    const tangent=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
    let roll=cross(normal,tangent);
    if(lastAxis){
      const k=dot(lastAxis,tangent);
      const weight=dot(roll,lastAxis)<0?-.13:.13;
      roll=lastAxis.map((x,i)=>x-tangent[i]*k+weight*roll[i]);
    }else if(dot(roll,roll)<.0001)roll=cross(Math.abs(tangent[1])<.9?[0,1,0]:[1,0,0],tangent);
    const left=unit(roll);
    lastAxis=left;
    return [row,left,cross(tangent,left)];
  });
  const phase=path[0][0]*5.71+path[0][1]*11.85+path[0][2]*19.23;
  const point=(a,v,lift=0)=>{
    const [p,width,out]=frame[Math.round(v*n)];
    const wave=Math.sin(v*Math.PI);
    const r=Math.max(.0004,p[3]);
    const x=Math.cos(a)*(r+lift),h=Math.sin(a)*(r*height+lift);
    const groove=r*.041*Math.cos(a*5+phase+v)*wave;
    return [0,1,2].map(k=>p[k]+width[k]*x+out[k]*(h+groove));
  };
  sheet(m,(u,v)=>point(u*tau,v),12,n,(u,v)=>{
    const turn=Math.sin(u*tau);
    return tint(colour,.803+.093*Math.sin(v*Math.PI)+.197*turn+.086*Math.cos(u*tau*5+phase+v));
  });
  // A thin, curved colour break sits on the lock itself, tapering into
  // the parting. Two triangles across each ribbon keep the mesh compact.
  for(let j=0;j<3;j++){
    const start=.714+j*.801+.119*Math.sin(phase+j);
    const hair=(v,w)=>{
      const taper=Math.sin(v*Math.PI);
      const angle=start+.273*Math.sin(5*v+phase)+.166*(w-.5)*taper;
      return point(angle,v,.0028*taper);
    };
    sheet(m,hair,n,1,(v,w)=>{
      const shine=Math.sin(v*Math.PI)**2;
      return tint(colour,j===2?.673:1.032+shine*(.627-.195*j+.166*w));
    },true);
  }
}
