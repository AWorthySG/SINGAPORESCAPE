import {rigid} from '../../preview-3d/models/figure.js';
import {sides,shade} from '../creatures/shapes.js';
import {vane} from '../creatures/vanes.js';

// Pheasant display feathers belong on the raised SECONDARIES. The
// central pair of tail feathers pass behind the two bowed wing fans.
// The peafowl's train instead opens at a single hinge above the rump.
const bronze=[
  // half-fan, opening, outer primary, central pair, tilt, plane of fan
  [6,1.76,.834,1.193,-.382,.094],
  [7,1.32,.912,1.362,-.572,.219],
  [6,1.997,.912,.91,-.117,.211],
  [5,1.144,.839,1.246,-1.017,.482],
  [6,1.48,1.073,1.014,-.183,.316],
  [7,1.865,.773,1.057,-.799,.083]
];
const blue=[
  [7,1.317,1.025,0,-.298,.001],
  [6,.803,1.107,3,-.864,.163],
  [8,1.642,1.092,4,-.119,.061],
  [6,1.26,.949,2,-1.204,.096],
  [7,1.516,.879,4,-.627,.201],
  [6,.969,1.211,3,-.305,.043],
];
function outerPair(m,span){
  for(const d of sides){
    const rows=[];
    for(let i=0;i<=10;i++){
      const t=i/10,y=(.199*t+.156*Math.sin(Math.PI*t))*span;
      const w=.079*Math.sin(.391+t*2.742),x=(.024+.132*t)*d;
      rows.push([[x-w,y,-.881*t*span],[x+w,y,-.881*t*span]]);
    }
    const at=vane(m,rows,0x985137,0x461c28,{axis:[0,.975,.218],camber:.012});
    for(let i=2;i<9;i++){
      const u=.101*i;
      m.sweep([[...at(u-.016,.11,.004),.003,0x54272a],
        [...at(u,.5,.01),.007,0xffcb70],[...at(u-.016,.89,.004),.004,0x753a21]],4);
    }
  }
}
export function display(m,p,h,form,plume){
  const {stage,habitat,id}=p.form||{},argus=p.key==='great_argus';
  const mode=(stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
  const [n,spread,reach,inner,pitch,bow]=(argus?bronze:blue)[mode];
  const rest=.063*Math.sin(p.t*3),flutter=.032*Math.cos(p.t*6.6);
  const cache='display/'+(id||p.key);
  if(argus){
    m.group(0,h-.037,-.254,0,()=>rigid(m,cache+'/tail',q=>outerPair(q,inner),m.coarse),1,
      .089+pitch*.277+rest-p.hit*.214);
    for(const d of sides){
      m.group(.098*d,h-.068,-.114,d*(bow+flutter),()=>{
        rigid(m,cache+'/secondary/'+d,q=>{
          for(let i=0;i<n;i++){
            const u=i/(n-1),a=.046+spread*u;
            const length=reach*(1-.317*u*u)*(.908+form.tail*.103);
            plume(q,0,0,-.091+u*.185,-d*a,.211*u,length,.143,
              i%2?0xa34f22:0xe38134,0x5e2b20,'argus');
          }
        },m.coarse);
      },1,pitch+rest-p.hit*.517,d*(flutter+.28*p.hit));
    }
    return;
  }
  m.group(0,h-.061,-.239,0,()=>{
    rigid(m,cache+'/coverts',q=>{
      for(let i=-n;i<=n;i++){
        const f=i/n;
        const length=reach*(1-.116*f*f+.028*Math.cos(i*2.44));
        const spreadAngle=spread*f;
        plume(q,0,0,-.061+bow*f*f,spreadAngle,.078*f*f,length,Math.min(.158,spread*length/n*.774),
          i%2?0x16976e:0x0b6d80,0x083756,'peacock');
      }
      if(inner)for(let i=-inner;i<=inner;i++){
        const f=i/inner;
        plume(q,0,0,.027+bow*f*f,f*spread*.772,.101,reach*(.717-.064*f*f),
          .112,i%2?0x40b18e:0x0e8575,0x0c4969,'peacock');
      }
    },m.coarse);
  },1,pitch+rest-p.hit*.36,flutter);
}
