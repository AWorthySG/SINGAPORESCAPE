import {finish,surface} from '../../surfaces.js';
import {sheet,tint} from '../../modelling.js';

// The part, length at the nape, direction of the comb and tone are tied
// to the trade. A light layer of overlapping tapered pieces breaks up the
// circular cut behind the head without reaching the cross or the cheeks.
const cuts={
  clerk: [0x2b354e,.156, 1,.056],
  manager:[0x393449,.093,-1,.107],
  agent:[0x853921,.174,-1,.134],
  bow:[0xa3412f,-.12,1,.221],
  pins:[0x663027,.184,1,.281],
  comb:[0x74331d,.113,-1,.179],
  headphones:[0x853921,-.036,1,.201],
  emcee:[0x2e243d,.155,-1,.193],
  quiff:[0x211d34,.088,1,.241],
};

function strand(m,a,b,c,w,col,coarse) {
  // A twist at the ends separates the two planes of the highlight.
  const path=(u,t)=>{
    const k=2*u-1,s=1-t;
    const width=w*(.27*s+4*t*s+.032);
    const arc=.019*(1-k*k)*4*t*s;
    return [s*s*a[0]+2*t*s*b[0]+t*t*c[0],
      s*s*a[1]+2*t*s*b[1]+t*t*c[1]+width*k+arc*.58,
      s*s*a[2]+2*t*s*b[2]+t*t*c[2]-.44*k*width+arc];
  };
  sheet(m,path,coarse?3:6,coarse?5:10,(u,t)=>tint(col,
    .629+.388*u+(u===.5?.426:.107)*Math.sin(t*3.15)),c[0]>a[0]);
}

export function hairline(m,style) {
  const cut=cuts[style];
  if(!cut)return;
  const [colour,drop,d,turn]=cut;
  const close=!m.coarse;
  surface(m,finish.hair,()=>{
    const n=close?13:9;
    const base=(u,t,bias)=>{
      const angle=(u-.5)*3.519;
      const f=drop+.39*angle*angle*.336+.047*Math.sin(6*angle)+t*(1.321-.234*angle*angle-drop);
      const part=style==='pins'?-.62*angle:style==='bow'?-.43*angle:style==='clerk'?-.21*angle:0;
      const a=angle+(.363*t+.257*t*t)*d*(turn*3.26+.446)+part*t*t;
      const r=(.391+bias)*Math.cos(f);
      return [r*Math.sin(a),.954+(.571+bias)*Math.sin(f),-r*Math.cos(a)*.947-.009];
    };
    // Backing beneath the part keeps the underside dark at low pitch.
    sheet(m,(u,t)=>base(u,t,-.006),2*n,6,tint(colour,.623),true);
    for(let i=0;i<n;i++){
      const start=(i+.53+.137*Math.sin(i*2.187))/n;
      const length=.69+.176*Math.cos(2.594*i);
      const fillet=(v,t)=>{
        const taper=Math.sin(Math.PI*t);
        const side=(2*v-1)*(.13+.637*Math.sqrt(taper));
        const x=start+(side-.264*d*(1-t)**4)/n;
        const z=t*length-.067*Math.cos(i*4.134)*(1-t);
        return base(x,z,(.008+.045*taper)*(1-1.078*side*side)-.049*(1-t)**8);
      };
      sheet(m,fillet,close?6:4,close?9:6,(v,t)=>{
        const grey=style==='manager'&&(i<2||i>n-3);
        const c=grey?0x827f8f:colour;
        const stripe=v===.5?.137:v<.32?-.121:.062;
        return tint(c,.659+.074*Math.sin(i*1.78)+.274*Math.sin(t*3.3)+.16*v+stripe);
      },true);
    }
    if(style==='pins'||style==='bow')return;
    // Follow the existing sweep across the temple at the front.
    const crest=style==='manager'||style==='clerk'?.012:style==='emcee'?.091:.044;
    for(let j=0;j<(close?3:2);j++){
      const y=1.446+j*.024+crest;
      strand(m,[d*.129,y-.035,.247-j*.042],[-d*(.159+.047*j),y+.038,.348-j*.029],
        [-d*.288,y-.163+.013*j,.217-j*.033],.035+.005*j,
        tint(colour,j===1?1.25:1.038),!close);
    }
  });
}
