import {rosette} from '../creatures/contour.js';
import {bead} from '../../preview-3d/models/figure.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {dark,pearl,shade} from '../creatures/shapes.js';

// Width, mantle, fin, ripple, reach, turn, attitude, skirt spread.
const mantles={
  longfin_reef_squid:[.171,.529,.233,.067,.474,1.13,-.213,.128],
  dusky_reef_squid:[.203,.407,.142,.236,.406,1.41,-.511,.197],
  wildform_longfin_reef_squid:[.147,.591,.185,.143,.461,.84,-.736,.354],
  wildform_dusky_reef_squid:[.211,.382,.223,.318,.391,.767,-.027,.341],
  tideweaver:[.187,.408,.218,.349,.558,1.187,-.097,.257],
};
export function squidPose(p){
  const id=p.form?.id||p.key;
  const [radius,height,fin,swell,armLength,arc,angle,spread]=mantles[id]||mantles.longfin_reef_squid;
  return {w:radius,bell:height,fin,swell,armLength,arc,angle,spread,
    weaver:id==='tideweaver',opal:id==='wildform_longfin_reef_squid',spiny:id.includes('dusky')};
}

export function frill(m,p,d,f,c,k,edge){
  const rows=[],n=m.coarse?10:22;
  for(let i=0;i<=n;i++){
    const u=i/n,y=.039+(f.bell-.043)*u;
    const l=Math.sin(Math.PI*u)**.763;
    const wave=5.994*p.t-7.761*u;
    const spread=f.weaver?.921+.173*Math.cos(u*18.85):f.spiny?.843+.211*Math.sin(u*5*Math.PI):.783+.364*u;
    const x=f.w*(1-u**2)*.903;
    const out=f.fin*l*spread*(1+.16*Math.cos(wave));
    const z=-.114*u+.008;
    rows.push([[d*x*.787,y,z],[d*(x+out),y+.043*l+f.swell*.233*Math.sin(wave)*l,z+f.swell*.547*l*Math.cos(wave)]]);
  }
  const at=vane(m,rows,k,edge,{camber:.023,band:.079});
  for(let j=0;j<(m.coarse?4:9);j++){
    const a=.104+j*.091;
    m.sweep([[...at(a,.064,.006),.008,c],[...at(a+.017,.524,.006),.006,k],
      [...at(a+.042,.729,.007),.003,k],[...at(a+.059,.963,.004),.001,pearl]],4,true);
    if(j%2===1&&(f.opal||f.weaver))bead(m,...at(a,.732,.007),.016,f.weaver?0xffce58:pearl);
  }
  if(f.spiny){
    for(let j=0;j<3;j++){
      const u=.283+j*.201,start=at(u,.399),mid=at(u+.086,.864);
      vaneTip(m,start,mid,[mid[0]+.052*d,mid[1]+.093,mid[2]-.072],[.032,.017,.026],c,edge);
    }
  }
  if(f.weaver){
    const [x,y,z]=at(.467,.415);
    for(let i=0;i<3;i++){
      const w=5.24*p.t+i*.527;
      const strand=[];
      for(let j=0;j<=16;j++){
        const t=j/16,u=t*4.773;
        strand.push([x+d*(.184-.026*i)*Math.sin(u)*Math.sin(t*2.298),
          y+(.221+.041*i)*(1-Math.cos(u*.924))*.861,
          z+.096*Math.sin(5*t+w)+.089*t,.002+.014*(1-t),j<5?edge:j<12?c:k]);
      }
      strand[0]=[x,y,z,.018,edge];
      m.sweep(strand,6);
    }
  }
}

// Four arm pairs curl toward their tips. The feeding tentacles uncoil
// from the same root and extend their clubs when the strike connects.
export function arms(m,p,d,f,c,k,edge){
  const t=p.t;
  for(let i=0;i<5;i++){
    const a=(i+.5)*Math.PI/5,dx=Math.sin(a)*d,dz=Math.cos(a);
    const long=i===1;
    const size=long?1:.644+.062*Math.cos(i*3.69);
    const length=f.armLength*size;
    const hit=p.hit*(long?1:.584);
    const phase=4.607*t-i*.971+.714*d;
    const arc=f.arc*(long?1.51:1.3)+.201*Math.sin(phase);
    const reach=(f.spread+.043*i)*(long?1.17:.821);
    const count=m.coarse?10:18,path=[];
    for(let j=0;j<=count;j++){
      const u=j/count,q=u*u,t=arc*u;
      const tip=Math.max(0,(u-.703)/.297);
      const lateral=.064+reach*(1-Math.cos(t))+.047*Math.sin(phase-5*u)*u-.109*tip*tip;
      const radial=lateral*(1-.563*hit);
      const x=dx*radial+.041*Math.cos(phase-4.931*u)*u;
      const y=-.081-length*(Math.sin(t)*.812+.168*u)+.103*tip+.134*hit*q;
      const z=.066+dz*radial+hit*u*(long?.719:.506)+.051*u*d;
      const r=(long?.026:.041)*(1-u**2)+.003+(long?.029:0)*Math.exp(-170*(u-.836)**2);
      path.push([x,y,z,r,u>.746?k:u<.287?c:shade(c,.87)]);
    }
    m.sweep(path,m.coarse?5:8,true);
    if(!m.coarse&&(long||i===0||i===2)){
      for(let j=5;j<count;j+=2){
        const [x,y,z,r]=path[j];
        const h=long?.012:.009;
        m.ellipsoid(x-dx*r*.781,y-.011,z-dz*r*.832,h,h*.813,h,pearl,6,4);
      }
    }
    if(long&&f.weaver){
      const mid=path[Math.round(count*.831)];
      vaneTip(m,path[Math.round(count*.657)].slice(0,3),mid.slice(0,3),
        path.at(-1).slice(0,3),[.051,.027,.042*d],pearl,edge);
    }
  }
}

// Use the same mantle stations to lay rings and freckles on both
// faces. The flanks taper too quickly for fixed-radius dots to sit flush.
export function chromatophores(m,f,rows,c){
  const at=(h,a,g)=>{
    let i=5;
    while(i<rows.length-2&&rows[i+1][0]<h)i++;
    const lo=rows[i],hi=rows[i+1],t=(h-lo[0])/(hi[0]-lo[0]);
    const get=j=>lo[j]+(hi[j]-lo[j])*t;
    const x=Math.sin(a),z=Math.cos(a);
    return [(get(1)+g)*x,h,get(4)+(get(2)+g)*z,x,.29,z];
  };
  for(let i=0;i<5;i++){
    const h=.089+i*(f.bell-.127)*.204;
    const n=i===4?6:10;
    for(let j=0;j<n;j++){
      const a=j*6.283/n+.204*(i%2);
      if(m.coarse&&j%2)continue;
      const w=(i%2?.021:.013)*(j%3?.986:1.189);
      const rim=f.weaver?0x8de7fe:f.opal?0x922147:f.spiny?0xffa63d:0xc34d19;
      rosette(m,at,h,a,w,.119+i*.018,rim,(j+i)%2?pearl:shade(c,1.374));
    }
  }
}
export function squidFace(m,p,f){
  const grin=f.weaver?.082:.046;
  m.curve([[-grin,-.071,.19,.002,dark],[0,-.092,.212,.01,dark],[grin,-.073,.19,.002,dark]],5);
  if(p.hit>.09)m.ellipsoid(0,-.087,.203,grin*.641,.024*p.hit,.009,dark,9,5);
}
