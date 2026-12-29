import {surface,finish,costumeFinish} from '../../preview-3d/surfaces.js';
import {pearl} from '../../preview-3d/models/figure.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';
import {tint} from './sculpt.js';

const arch=s=>Math.pow(Math.max(0,1-s*s),.731);
const pi=Math.PI;

// The socket and both lids use a single curved base. Fit a dark limbal
// ring to the globe, then trim the iris and the two reflections at the
// edge of the opening during a blink. The mascots never use this rig.
export function gaze(m,p,d,lid,guard) {
  const {at,locks,spacing,eye,width,skin}=p;
  const happy=p.gaze==='arc',bright=p.gaze==='bright',round=p.gaze==='round';
  const firm=p.gaze==='bold'||p.gaze==='keen';
  const x=d*spacing*width,y=p.eyeY;
  const w=eye*(round?1.079:bright?1.108:firm?1.189:1.261),h=eye;
  const k=happy?1:lid/3;
  const tilt=guard?.012:bright?.008:p.grey?-.002:.004;
  const shelf=s=>happy?.49*(1-s*s)-.165:-.233*(1-s*s);
  const top=s=>(1-k)*arch(s)*(round?.946:firm?.714:bright?.893:.849)+k*shelf(s);
  const bottom=s=>(1-k)*arch(s)*(round?-.784:firm?-.542:-.596)+k*shelf(s);
  const point=(s,v,bias=0)=>{
    const u=x+s*w*d,a=y+v*h+s*tilt;
    const dome=.019*Math.max(0,1-s*s-.813*v*v);
    return [u,a,at(u,a)+.007+dome+bias];
  };
  const lash=shade(locks,p.grey?.484:.872);
  const low=m.coarse;
  const light=tint(skin,0xffedc4,.529),shadeSkin=tint(skin,0x66202a,.391);
  const samples=low?9:18;
  if(k<1){
    const sclera=(u,v)=>{
      const s=2*u-1;
      return point(s,bottom(s)+(top(s)-bottom(s))*v);
    };
    sheet(m,sclera,samples,low?3:6,(u,v)=>tint(0xfff4e6,shadeSkin,
      .087+.224*(2*u-1)**4+.402*v**6),d<0);
    const radius=round?.682:bright?.695:.644;
    const pupilX=-.069,pupilY=round?.067:.086;
    const irisAt=(angle,r,bias=0)=>{
      const s=pupilX+r*radius*Math.cos(angle);
      const q=pupilY+r*radius*w/h*Math.sin(angle);
      return point(s,Math.min(top(s),Math.max(bottom(s),q)),.0038+bias);
    };
    surface(m,costumeFinish.eyes,()=>{
      const amber=p.grey?0xb77843:bright?0xb36639:firm?0x87472f:0xac5d29;
      const ink=0x26111d,inner=0x211423;
      const rings=low?4:8;
      sheet(m,(u,r)=>irisAt(u*2*pi,r,.0038*(1-r*r)),low?14:27,rings,(u,r)=>{
        if(r===1)return ink;
        if(r<.604)return inner;
        const glint=Math.sin(u*41.34)*Math.cos(u*37.19);
        const t=Math.max(0,.399-.541*Math.sin(u*2*pi)+.064*glint);
        return tint(ink,amber,t);
      },d>0);
      // Both specular spots face the key. Move neither with the pupil.
      for(let i=0;i<(low?1:2);i++){
        const u=i?.229*d:-.209*d,v=i?-.238:.379;
        if(v>=top(u)-.04||v<=bottom(u)+.025)continue;
        const r=i?.076:.166;
        sheet(m,(a,t)=>{
          const s=u+t*r*Math.cos(2*pi*a);
          const q=v+t*r*w/h*Math.sin(2*pi*a);
          return point(s,Math.min(top(s),Math.max(q,bottom(s))),.011);
        },low?7:11,1,i?0xffddac:pearl,d>0);
      }
    });
    if(!low){
      const lower=(t,f)=>{
        const s=t*1.932-.966,q=bottom(s);
        return point(s,q-.184*f*arch(s),.002-.005*f);
      };
      sheet(m,lower,16,3,(u,v)=>v===0?shadeSkin:v>.9?skin:light,d>0);
      piping(m,t=>lower(.54+.46*t,0),7,t=>.001+.0031*Math.sin(t*pi),shadeSkin,4);
    }
  }
  if(!low){
    const lid=(u,v)=>{
      const s=2*u-1;
      const q=top(s)+v*(.284+.063*k)*arch(s);
      return point(s,q,.004+.001*Math.sin(v*pi)-.014*v*v);
    };
    sheet(m,lid,18,3,(u,v)=>v===1?skin:v>.4?tint(skin,shadeSkin,.337):shadeSkin,d<0);
    const fold=t=>lid(.081+.849*t,.862);
    piping(m,t=>fold(t),13,t=>.0031*Math.sin(t*pi)+.0002,shadeSkin,4);
  }
  // Tapered waterline and lash. A short lift at the outside corner
  // gives the bright-eyed residents the shapes in their portraits.
  surface(m,finish.hair,()=>{
    piping(m,t=>{
      const s=2.049*t-1;
      return point(s,top(Math.min(s,1)),.01);
    },samples,t=>.0024+(happy?.0121:firm?.0079:.0088)*Math.sin(pi*t)**.67,lash,low?4:6);
    if(k<1&&bright){
      const a=point(.739,top(.739),.011);
      m.curve([[...a,.009,lash],[a[0]+.017*d,a[1]-.003,a[2]-.005,.009],
        [a[0]+.031*d,a[1]+.013,a[2]-.012,.001]],5);
    }
    const lift=guard&&p.smile==='stern'?.009:0;
    const brow=(t,v)=>{
      const u=x+(.152*t-.076)*d;
      const h=p.brow*(.865-.213*t)*Math.sin(.144+2.993*t)**.58;
      const y0=y+.069+eye*.28+lift*(2*t-1)+p.slope*(t-.539)+.027*Math.sin(t*pi)-.009*k;
      const b=y0+h*(2*v-1);
      return [u,b,at(u,b)+.008+h*.43*Math.sin(v*pi)];
    };
    const dark=shade(locks,p.grey?.594:.943);
    sheet(m,brow,low?7:13,low?2:5,(t,v)=>tint(dark,skin,(1-v)**3*.35+t**6*.19),d<0);
    if(!low)for(let j=0;j<5;j++){
      const a=.071+j*.146;
      piping(m,t=>brow(a+.174*t,.231+.745*t),3,t=>.0007+.0017*Math.sin(t*pi),locks,4);
    }
  });
}
