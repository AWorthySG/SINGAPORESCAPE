import {sides,pearl,gold,lock,shade} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {phase} from './smallFolk.js';

const plum=0x642a70,tip=0xe388e5,ink=0x331947;
export function embers(m,p,y){
  const mode=phase(p);
  const n=[1,2,3,2,3,4][mode],lift=[.576,.641,.526,.409,.679,.519][mode];
  const fan=[.356,.436,.488,.391,.414,.531][mode];
  for(let j=0;j<n;j++){
    const d=n===1?-1:2*j/(n-1)-1;
    const f=p.t*4.144+j*1.341+mode;
    const x=fan*d+.093*Math.sin(f);
    const h=lift*(1-.116*Math.abs(d))+.069*Math.cos(f);
    const z=-.687+.137*Math.cos(j*2.474);
    const bend=d===0?.084:.147*d;
    const lines=[[0,y,-.367,.064,plum],[.117*d,y+.017,-.514,.082,ink],
      [x*.61,y+.065,z-.067,.114,plum],[x,y+h*.297,z,.116,ink],
      [x-.041*d,y+h*.536,z-.041,.087,plum],
      [x-.714*bend,y+h*.69,z,.079,tip],
      [x-.504*bend,y+h*.871,z+.032,.058,plum],
      [x+.189*bend,y+h*.941,z+.051,.039,tip],
      [x+.531*bend,y+h*1.081,z+.013,.017,plum],
      [x+.161*bend,y+h*1.183,z-.018,.002,tip]];
    m.curve(lines,11);
    for(let i=2;i<=5;i++){
      const [u,v,w,r]=lines[i];
      for(const d of sides)lock(m,u+d*r*.641,v,w+.017,d*.044,r*1.157,-.086,.031,
        i%2?tip:plum,pearl);
    }
    if(!m.coarse)m.curve(lines.slice(2).map(([x,y,z,r],i)=>[x,y,z+.95*r,.014-i*.00183,tip]),6);
  }
}
export function talisman(m,p,chest){
  const mode=phase(p);
  const n=mode===2||mode===5?5:3;
  m.group(0,chest,.226,0,()=>{
    const string=[];
    for(let i=-n;i<=n;i++){
      const a=i*1.682/n;
      const y=.031-.113*Math.cos(a);
      const q=[.177*Math.sin(a),y,.219*Math.cos(a)];
      bead(m,...q,n===5?.033:.046,i%2?0xaf243e:0xdd4261);
      string.push([...q,.011,gold]);
    }
    m.sweep(string,6);
    m.group(0,-.118,.223,0,()=>{
      m.lathe([[-.059,0,0,ink],[-.056,.064,.067,0xc27421],[-.041,.058,.059,gold],
        [.036,.038,.039,0xffd877],[.061,0,0,0xa04d21]],10,true);
      bead(m,0,-.063,0,.021,gold);
    },1,.307*p.hit,.271*Math.sin(p.t*4));
  });
}
export function sideburns(m,p){
  const mode=phase(p),n=[3,4,5,4,5,6][mode];
  for(const d of sides){
    for(let i=0;i<n;i++){
      const h=.073-.029*i;
      const l=.271+.084*Math.sin(i*1.471)+.064*mode/5;
      vaneTip(m,[.142*d,h,.009],[.234*d,h,.061],[d*l,h+.133-.046*i,-.091],
        [.019*d,.049,.041],i%2?pearl:0xdb8ac6,shade(plum,1.116));
    }
    if(mode===1||mode===2||mode===5)for(let j=0;j<3;j++)
      lock(m,.156*d,.136,-.072,d*(.051+.048*j),.263-.037*j,-.167,.043,plum,j%2?tip:pearl);
  }
}
