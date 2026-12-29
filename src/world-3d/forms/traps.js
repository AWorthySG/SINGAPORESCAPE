import {blade,whorl} from '../creatures/foliage.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,gold,pearl,shade} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';

const sap=0x83b934,bark=0x325923;
// Height, overhang, angle of gape, jaw size, side lean, teeth and fringe.
// The second phenotype has longer trigger hairs and a thinner leaf blade.
const pods=[
  [.686,.036,.474,1,0,7,.044],[.568,.051,.436,.797,.181,6,.038],
  [.814,-.071,.525,.976,-.149,8,.114],[.704,.093,.326,.979,.301,10,.167],
  [.758,-.072,.378,1.133,-.169,6,.141],[.916,.123,.568,1.038,.092,11,.169],
  [.652,.099,.434,.953,-.244,8,.109],[.547,.113,.377,.791,-.112,5,.093],
  [.758,-.143,.306,1,.204,7,.177],[.837,.024,.587,.924,-.227,9,.196],
  [.949,.063,.327,1.038,.182,7,.124],[.891,-.039,.642,.943,-.145,10,.224]
];
export function trapPlan(p){
  const {rank=0,habitat}=p.form||{};
  const mode=rank+(habitat?6:0);
  const [height,overhang,angle,size,lean,teeth,fringe]=pods[mode]||pods[0];
  const wave=Math.sin(p.t*3.817+mode*1.86);
  const y=height+.043*wave-.137*p.hit,z=-.079+overhang+.294*p.hit;
  const curve=(1-p.hit)*lean;
  return {mode,teeth,fringe,y,z,size,lean:curve,gape:.062+(angle+.058*wave-.062)*(1-p.hit)};
}
export function guardLeaves(m,p,q){
  const {mode,lean,y,z}=q;
  const count=[6,5,7,8,5,9][mode%6];
  const wide=mode>=6;
  const tip=.041*Math.sin(4*p.t+mode);
  for(let i=0;i<count;i++){
    const t=i/count,a=t*6.283,x=Math.sin(a),w=Math.cos(a);
    const l=(wide?.558:.443)*(.91+.173*Math.sin(i*2.376+mode));
    const r=wide?.131:.117;
    const lift=.12+(mode===1?.17:.31)*Math.cos(a-1.416*mode);
    m.group(0,.156,0,a,()=>{
      blade(m,l,r,.293,i%2?0x487923:sap,tip,true);
      if(!m.coarse&&i%2)for(const d of sides)vaneTip(m,[r*d*.727,.044,l*.411],
        [r*d*1.108,.106,l*.469],[r*d*1.284,.127,l*.663],
        [.021*d,.012,.034],sap,bark,[0,1,0]);
    },1,-.281-.151*lift);
    m.curve([[0,.194,0,.094,bark],[x*.162,.175,w*.149,.077],
      [x*l*.613,.066,w*l*.609,.058,sap],[x*l,.061+.031*p.step,w*l,.028],
      [x*l*1.055,.157+.047*p.step,w*l*.976,.003]],7);
  }
  m.curve([[0,.081,0,.11,bark],[-.092,y*.466,-.102,.096],
    [lean*.49,y*.753,z-.119,.083,sap],[lean*.524,y,z,.081]],10);
  if(mode===4||mode===10||mode===5||mode===8||mode===11){
    for(const d of sides){
      m.group(lean*.465,y*.684,z-.064,1.41*d,()=>{
        blade(m,.513,.113,.448,bark,-.068*d);
        for(let j=0;j<4;j++)m.group(0,.024,.071+j*.083,1.152,()=>blade(m,.212-.022*j,.054,.331,sap),1,-.215);
      },1,-.268);
    }
  }
}

// The marginal hairs turn with the pod. Stagger the upper and lower
// rows so they mesh instead of colliding as the mouth closes.
export function cilia(m,upper,plan){
  const {fringe,teeth,mode}=plan;
  const n=teeth*2-(upper?1:2),thorn=mode%6===3||mode%6===5;
  const grow=mode>=6?1.41:1;
  for(let i=0;i<n;i++){
    const a=3.893*(i/(n-1)-.5),x=Math.sin(a),z=Math.cos(a);
    const l=fringe*(.842+.13*(i%2)+.213*x*x);
    const tip=[x*(.261+l),.072+(thorn?.883:-.621)*l*grow,z*(.281+l)];
    const start=[x*.279,.059,z*.301],mid=[x*(.287+l*.358),.073+l*.07,z*(.298+l*.411)];
    if(thorn||mode%6===4)
      vaneTip(m,start,mid,tip,[z*.027,.015,-x*.027],i%2?sap:0x9dca45,0xc73d46,[0,1,0]);
    else if(mode!==0){
      m.curve([[...start,.011,sap],[...mid,.009,0xff954a],[...tip,.003,pearl]],5);
      if(i%2===0&&!m.coarse)bead(m,...tip,.013,0xffd56f);
    }
  }
}

export function urn(p){
  const {stage,habitat}=p.form||{};
  const mode=p.key==='perfume_pitcher'?6:(stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
  const [width,shoulder,cap,roll,angle]=[
    [1,.187,1,.046,.716],[1.162,.236,1.14,-.208,.837],
    [.978,.203,1.074,.227,1.037],[.961,.174,1.107,-.131,.947],
    [1.15,.191,.946,.152,.648],[.977,.239,1.023,-.176,.867],[1.087,.126,1.218,.126,1.394]
  ][mode];
  return {width,shoulder,cap,roll,angle,mode};
}
export function fluting(m,p,plan,lip,c){
  const {mode,width}=plan,fragrant=mode===6;
  for(const d of sides){
    const rows=[];
    for(let i=0;i<=11;i++){
      const t=i/11,h=-.107+t*.449;
      const x=d*width*(.141+.049*Math.sin(t*6.283));
      const z=.131+.039*Math.sin(t*4.7);
      const curl=.032*Math.sin(p.t*4.332+3.742*t);
      rows.push([[x,h,z],[x+d*(.043+.071*Math.sin(3.141*t)+curl),h+.021,z+.091+.028*(i%2)]]);
    }
    const at=vane(m,rows,shade(c,1.12),lip,{axis:[d,.083,.538],camber:.023});
    if(!m.coarse)for(let j=0;j<=5;j++)bead(m,...at(.047+.177*j,.914),j%2?.011:.016,gold);
    if(fragrant||mode>2){
      m.group(.173*d,.311,-.067,d*1.816,()=>{
        const l=fragrant?.559:.371;
        const a=.041*Math.sin(p.t*4.196);
        blade(m,l,.134,.376,fragrant?c:0x76a63d,d*.097,true,lip);
        m.curve([[0,0,0,.028,sap],[0,.113,l*.241,.018,lip],
          [d*.034,.121,l*.764,.022,lip],[d*.064,a,l,.01,sap],
          [d*.106,-.148+a,l+.061,.006,gold]],7);
        if(fragrant)m.group(.106*d,-.148+a,l+.061,0,()=>{
          whorl(m,6,.11,.042,0xffcab7,.71,.061);
          bead(m,0,.038,0,.041,gold);
        },1,.636);
      },1,fragrant?-.517:-.237);
    }
  }
}
