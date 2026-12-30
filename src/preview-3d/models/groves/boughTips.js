import { mix } from '../../carpentry.js';
import { finish, surface } from '../../surfaces.js';

// A terminal shoot ends in overlapping, folded leaf blades. Lay out the
// shoot in elevation as well as in plan so the broken edge survives the
// overhead camera. The two halves meet at a raised midrib. At a distance
// a single folded kite replaces the four triangles of a curved blade.
function shoot(m,p,x,y,z,a,length,span,fall,seed,n,far,flower){
  const yaw=Math.sin(a),forward=Math.cos(a);
  const drift=Math.sin(seed*1.279);
  const fold=flower?.36:.22;
  const root=[x*.807,y*.72,z*.807,.39*yaw,.83,.39*forward,p[0]];
  const emit=(u,v,w)=>{m.vertex(...u);m.vertex(...v);m.vertex(...w);};
  for(let i=0;i<n;i++){
    const k=2*i/(n-1)-1;
    const tilt=Math.sin(seed+i*4.874);
    const b=a+k*span+.151*tilt;
    const dx=Math.sin(b),dz=Math.cos(b);
    const len=length*(1-.18*k*k+.134*Math.sin(4.1*seed+i*2.653));
    const bend=len*(.112*tilt+.057*drift);
    const drop=len*(fall+.29*tilt-.14*k*k);
    const width=len*(flower?.341:far?.308:.246)*(.93+.13*tilt);
    const raised=len*(.173+.048*tilt);
    const rx=x+len*.487*dx,rz=z+len*.487*dz,ry=y+.37*drop+raised;
    const bit=tilt>.26?1:0;
    const tip=[x+dx*len+dz*bend,y+drop,z+dz*len-dx*bend,
      dx*(.684-fall),.72+fall*.46,dz*(.684-fall),p[2+bit]];
    const ridge=[rx,ry,rz,.32*dx,1,.32*dz,p[3+bit]];
    const side=s=>{
      const w=width*s;
      return [rx+dz*w,ry-width*(fold+s*tilt*.19),rz-dx*w,
        .426*dx+.53*s*dz,.812+fall*.304,.426*dz-.53*s*dx,p[s===1?2+bit:1+bit]];
    };
    const l=side(-1),r=side(1);
    if(far){
      emit(root,l,tip);
      emit(root,tip,r);
    }else{
      emit(root,l,ridge);emit(ridge,l,tip);
      emit(root,ridge,r);emit(ridge,tip,r);
    }
  }
}

const tau=Math.PI*2;
export function boughTips(m,t,r,h,seed,top,far,broad=false){
  const blossom=t.ornament==='trumpet';
  const flat=t.shape==='umbrella'||t.shape==='fork';
  const col=t.p.map(c=>m.paint?.(c)?.mid??c);
  const dark=mix(col[0],0x18233c,.19),light=mix(col[4],0xfff4bc,.27);
  const shade=[dark,col[0],col[1],mix(col[2],col[1],.47),col[2]];
  const half=[col[0],col[1],col[2],mix(col[2],col[3],.49),col[3]];
  const high=[col[1],col[2],col[3],col[4],light];
  const n=far?top?13:10:top?19:broad?11:15;
  const arc=top?tau:4.59;
  surface(m,finish.foliage,()=>{
    for(let j=0;j<n;j++){
      // Place the young, brighter growth above the shade leaves. The
      // outermost small sprays lean downwards under their own weight.
      const turn=seed+2.4*j;
      const q=Math.sin(1.832*seed+j*4.39),w=Math.cos(turn*1.36);
      const highUp=top?j%4!==1:j%3===1;
      const level=highUp?.52+.22*q:j%4===0?-.34+.105*w:.057+.229*w;
      const a=(j*.618034%1-.5)*arc+.187*q;
      const reach=r*(highUp?.351:.557)*(1+.123*w);
      const lift=level*h;
      const l=r*(far?.581:flat?.547:broad?.49:.495)*(1+.111*q);
      const down=highUp?.04-.202*w:flat?-.271:-.52-.229*w;
      const palette=highUp?w>.13?high:col:level<-.105?shade:half;
      shoot(m,palette,Math.sin(a)*reach,lift,Math.cos(a)*reach,a,l,
        blossom?1.175:broad?.723:1.015,down,turn,far?3:blossom?6:broad?4:5,far,blossom);
    }
  });
}
