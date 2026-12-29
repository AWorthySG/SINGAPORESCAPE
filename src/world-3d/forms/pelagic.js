import {undyed} from '../paint/palette.js';
import {sheet} from '../../preview-3d/modelling.js';
import {sides,pearl,shade} from '../creatures/shapes.js';
import {contour,marking,rosette} from '../creatures/contour.js';
import {vaneTip} from '../creatures/vanes.js';

// Rank order follows the field guide. A second row describes the local
// population. Dorsal rake and trailing-edge cut, paired fin aspect and
// caudal lobes are independent of the length of the vertebral column.
// back height • rake • wing • fluke • skull • crown • depth • phase • bank
const reef=[
  [[1,.94,1.16,1,1,1,1,0,.12],[.74,1.39,.91,1.36,.91,.8,1.11,2.37,-.29]],
  [[.81,.76,.91,.72,1.05,.94,.86,1.29,.21],[1.09,.68,.78,.81,1.14,1.07,.93,3.4,-.14]],
  [[1.17,.71,1.34,.91,.88,1.16,1.12,3.07,-.18],[1.36,1.09,.97,1.05,1.22,.86,.98,.7,.49]],
  [[.94,1.42,1.04,1.32,1.09,.76,.88,2.2,.33],[.81,.92,1.43,1.12,.86,1.19,.86,5.17,-.31]],
  [[.86,.73,1.11,.88,1.32,1.14,1.21,4.25,-.08],[1.27,.72,.91,.96,1.16,.96,1.19,2.83,.28]],
  [[1.34,.81,.86,1.06,1.13,.87,.89,.56,-.22],[1.02,1.21,1.32,1.24,1.31,1.13,.79,4.22,.37]],
  null,
  [[1.46,.96,1.21,1.33,.89,1.28,.96,1.87,.58],[1.09,1.44,1.46,1.08,1.18,.83,1.14,3.65,-.39]],
  [[.86,.61,1.18,.97,1.29,.91,1.19,5.15,.18],[.94,1.24,1.02,1.27,1.37,.84,1.15,.87,-.43]],
  [[.93,1.38,1.42,1.63,.87,1.23,.84,3.65,-.48],[1.49,.87,.94,1.44,.93,1.16,1.26,1.42,.28]],
  [[1.36,1.13,1.66,.89,.87,1.09,.99,5.66,.37],[.96,1.41,1.32,1.33,.86,.71,.84,2.36,-.28]],
  [[1.17,1.26,1.18,1.41,1.11,1.21,1.11,2.68,-.27],[1.29,.75,1.38,1.41,.88,1.07,1.17,.01,.13]]
];
const river=[
  [[1,1,1.03,1,.99,1,1,.82,-.12],[.61,.77,1.13,1.31,.94,1.24,.96,3.68,.43]],
  [[.69,.71,.79,.92,1.13,1.24,1.08,3.6,.18],[.77,1.17,1.22,.81,.94,1.18,.91,1.04,-.21]],
  [[1.25,.87,1.28,1.14,.99,1.09,1.12,5.1,-.36],[.41,1.31,1.13,.94,1.11,.92,.92,2.28,.16]],
  [[1.03,1.23,.93,1.28,1.04,.89,.91,2.84,.36],[1.28,.89,1.23,1.18,.9,1.18,1.14,5.12,-.37]],
  [[.31,1.19,1.12,1.18,1.21,1.19,1.13,4.53,-.06],[.83,.75,.88,1.31,1.09,1.22,.99,1.78,-.17]],
  [[1.34,.86,1.15,.91,.92,.98,.86,1.32,-.44],[.66,1.37,1.24,1.23,1.13,1.11,1.13,3.4,.52]]
];
export function pelagic(p,shark){
  const {rank=0,habitat}=p.form||{};
  const rows=shark?reef:river,field=habitat?1:0;
  const [rise,rake,wing,fork,width,crown,hull,phase,bank]=(rows[rank]||rows[0])[field];
  const angle=Math.cos(phase*1.414+.314+field*2.12);
  const glide=1-p.hit;
  return {rank,rise,rake,wing,fork,width,crown,hull,phase,field,
    yaw:-.155+angle*.451*glide,pitch:Math.sin(phase*.947)*.156*glide,roll:bank*glide,
    notch:shark&&(rank===3||rank===4||rank===8||rank===11),
    beak:shark?.574+.227*(crown-.9):.506+.158*rake-.074*(rank===1)};
}

export function hide(m,plan,body,shark,c,fin){
  const {rank,field,phase,crown}=plan;
  for(const d of sides){
    const spotted=rank===1||rank===7||rank===10;
    const tone=shade(c,field?.759:.884);
    if(spotted||(!shark&&field)){
      const count=rank===1?7:11;
      for(let i=0;i<count;i++){
        const z=.171-.046*i;
        rosette(m,body,z,d*(.507+(i%2)*.482),.016+.006*Math.sin(phase+i),.056,field?tone:pearl);
      }
    }
    if(shark&&(rank===4||rank===8||rank===5)){
      // Lateral ridges over the shoulders of the older sharks.
      for(let i=0;i<(rank===8?3:1);i++){
        const a=d*(.306+.369*i);
        const line=[];
        for(let j=0;j<8;j++)line.push([...body(.274-.094*j,a,.002).slice(0,3),
          .003+.024*Math.sin(j*.449-.001),j%2?tone:c]);
        m.sweep(line,6,true);
      }
    }
    if(shark&&rank>=7){
      const n=rank-4+field;
      const tall=rank===10||rank===7;
      // A row of calcified keel spines extends to the base of the tail.
      for(let j=0;j<n;j++){
        const z=.223-.51*j/n;
        const a=body(z,d*(.496+.054*field),.004);
        const h=(tall?.179:.102)*(1-.563*j/n);
        const root=a.slice(0,3);
        vaneTip(m,root,[a[0]+d*h*.356,a[1]+h*.643,z-.034],
          [a[0]+d*h*(tall?1.123:.61),a[1]+h*crown,z-h*(.564+.122*field)],
          [d*.011,.014,.051],fin,pearl,[d,.342,0]);
      }
    }
    if(!shark||field||rank===9||rank===11){
      const flank=[];
      for(let j=0;j<=12;j++)flank.push([.37-.068*j,
        d*(1.228+.232*Math.sin(j*.579+phase)),.002+.027*Math.sin(Math.PI*j/12)]);
      marking(m,body,flank,rank===3||rank===5?fin:shade(c,1.46));
    }
  }
}

// The front and sides of the mouth form a continuous pouch. Evaluate
// one rim on the fixed skull and the other in mandible space.
export function snap(m,plan,hit,trim){
  const {width:w,rank,rise}=plan;
  const angle=.069+rise*.062+.487*hit;
  const n=rank===1?3:rank>=5?6:4;
  const gum=0x853641;
  const top=a=>[a*.139*w,.012-a*a*.071,.501-a*a*.153];
  const chin=a=>[a*.136*w,.002+.013*a*a,.207-.126*a*a];
  const s=Math.sin(angle),c=Math.cos(angle);
  const inner=(u,v)=>{
    const a=2*u-1;
    const [x,y,z]=top(a),[X,Y,Z]=chin(a);
    return [x+(X-x)*v,y+(-.087+c*Y-s*Z-y)*v,
      z+(.287+c*Z+s*Y-z)*v-.036*Math.sin(v*Math.PI)];
  };
  undyed(m,()=>sheet(m,inner,m.coarse?9:18,7,
    (u,v)=>v<.15||v>.83?gum:v>.665?0x572335:0x281e36));
  const lip=[];
  for(let j=-n;j<=n;j++){
    const a=.92*j/n,r=.135*w/n;
    const long=plan.notch&&Math.abs(j)===n-1;
    const [x,y,z]=top(a);
    m.sweep([[x,y+.003,z+.002,r*.576,pearl],[x*.991,y-.022,z+.006,r*.427,trim],
      [x*.963,y-(long?.089:.056)*(1-.56*a*a),z+.001,.001,pearl]],6,true);
    lip.push([x,y,z+.004,.009,trim]);
  }
  m.sweep(lip,6,true);
  m.group(0,-.087,.287,0,()=>{
    contour(m,[[-.171,0,-.021,-.021],[-.026,.157*w,-.089,.041],
      [.069,.154*w,-.076,.024],[.158,.125*w,-.057,.001],[.216,.061*w,-.034,-.004],
      [.224,0,-.011,-.011]],trim,{n:14,belly:shade(trim,.881)});
    const rim=[];
    for(let j=1-n;j<n;j++){
      const a=.838*j/(n-1);
      const [x,y,z]=chin(a);
      rim.push([x,y,z+.005,.01,trim]);
      m.sweep([[x,y-.008,z,.064*w/n,pearl],[x,y+.007,z+.002,.047*w/n,trim],
        [x*.971,y+.031*(1-.433*a*a),z+.001,.001,pearl]],6,true);
    }
    m.sweep(rim,5,true);
  },1,angle);
}
