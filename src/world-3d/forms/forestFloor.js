import {blade,whorl} from '../creatures/foliage.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,gold,pearl} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';

const bark=0x73442b,edge=0xc48345,leaf=0x578429,bright=0x9fb638;
export function season(p){
  const {stage,habitat}=p.form||{};
  return (stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
}

// The main branches bear their own leaf clusters. Aerial roots trail
// from them and bend with the head instead of the walking roots.
export function canopy(m,p,mode){
  const [spread,h,n,train]=[
    [.373,.207,3,.29],[.439,.396,5,.297],[.579,.293,6,.556],
    [.511,.169,4,.38],[.371,.449,4,.508],[.613,.387,5,.449]
  ][mode];
  for(let i=0;i<n;i++){
    const a=(i+.5)*6.283/n;
    const r=spread*(1+.143*Math.cos(a*2.146+mode));
    const y=h+.087*Math.sin(i*2.37);
    m.group(0,.087,0,a,()=>{
      m.curve([[0,0,.071,.076,bark],[.011,y*.597,r*.436,.059,edge],
        [-.031,y*.738,r*.866,.031,bark],[0,y,r,.013,leaf]],8);
      m.group(0,y,r,0,()=>{
        whorl(m,m.coarse?3:5,.197+.051*(i%2),.081,i%2?leaf:bright,.214,.411);
      },1,.033,.062*p.step);
      if(Math.cos(a)>.611)return;
      const u=mode===2||mode===5?3:2;
      for(let j=0;j<u;j++){
        const delta=.053*Math.sin(p.t*3.531+j+i);
        const x=.069*j-.046;
        const l=train*(1-.283*j);
        m.curve([[0,y-.017,r,.019,bark],[x,y-.113,r-.061,.013,edge],
          [x+delta,y-.67*l,r-.072,.012,bark],[x+.037,y-l,r-.021+delta,.002,edge]],6);
      }
      for(let j=0;j<3;j++){
        const x=.036*j-.052;
        m.lathe([[y-.116,0,0,bark,r,0,x],[y-.079,.032,.032,j%2?0xa13946:0xe45943,r,0,x],
          [y-.036,.021,.019,0xc34f60,r,0,x],[y,0,0,bark,r,0,x]],7,true);
      }
    });
  }
}

// Opposite branches with drooping, jointed needles and woody casuarina
// cones. The hair streams in the same wind as the weighing branches.
export function branchlets(m,p,mode,hair){
  const [span,reach,angle,n]=[
    [.356,.318,-.036,4],[.289,.447,.64,5],[.464,.307,.394,6],
    [.421,.289,-.177,3],[.256,.521,.119,6],[.493,.511,.206,5]
  ][mode];
  const wind=.048*Math.sin(3.74*p.t+mode);
  for(const d of sides){
    const delta=1+.185*Math.sin(mode*1.91)*d;
    const x=d*span*delta,y=.457+angle*span;
    m.curve([[.086*d,.402,-.123,.042,bark],[.187*d,.51,-.017,.022,edge],
      [x*.884,y+.041,-.038,.017,bark],[x,y,-.092,.009,bright]],7);
    for(let i=0;i<n;i++){
      const gap=(i+.5)/n;
      const l=reach*(1-.53*gap);
      const tip=[x+d*(.11+.091*Math.sin(i*3))+wind,y-l,-.102-.043*i];
      const root=[x*.927,y+.009,-.06];
      const mid=[x+.123*d,y-l*.286,-.063-.039*i];
      m.curve([[...root,.011,hair],[...mid,.013,leaf],[...tip,.004,bright]],5);
      vaneTip(m,root,mid,tip,[.023*d,.017,.051],i%2?hair:leaf,bright,[0,0,1]);
      if(!m.coarse)for(let j=1;j<=3;j++){
        const t=.224*j;
        const a=mid.map((v,k)=>v+(tip[k]-v)*t);
        m.sweep([[...a,.006,leaf],[a[0]+.061*d,a[1]-.048,a[2]-.024,.001,bright]],4,true);
      }
    }
    m.group(x,y-.119,-.042,0,()=>{
      m.lathe([[-.074,0,0,bark],[-.046,.046,.043,edge],[.019,.054,.05,bark],
        [.073,.023,.024,edge],[.173,0,0,bark]],9,true);
      for(let j=0;j<9;j++)bead(m,.041*Math.sin(j*2.4),.048-.011*j,.039*Math.cos(j*2.4),.016,j%2?bark:gold);
    },1,.224,-d*.359);
  }
}
export function streambed(m,p,mode,tree){
  const tones=tree?[0x69962f,0x9b3870]:[0x539738,0x9372bd];
  const span=[.217,.366,.423,.319,.347,.446][mode];
  for(const d of sides){
    const reach=span*(1+.139*Math.sin(d+mode*2.47));
    m.group(.128*d,-.153,-.059,1.863*d,()=>{
      if(tree){
        const h=[.237,.388,.204,.136,.321,.458][mode];
        const r=.037*Math.sin(p.t*4+d);
        m.curve([[0,0,0,.048,leaf],[0,.114,.149,.049,bright],[r,.042+h,reach,.028,leaf],
          [r+.051,.178+h,reach+.008,.018,bright],[r+.119,.127+h,reach-.041,.004,bright]],7);
        for(let i=0;i<3;i++)m.group(r,.071+h,reach,(i-1)*1.161,()=>{
          blade(m,.252,.113,.706,i%2?tones[0]:bright,i*.019,true);
        },1,-.597);
      }else{
        for(let i=0;i<(mode%2?4:3);i++){
          const t=i/3,h=reach*(.584+.37*t),z=reach*(1.094-.371*t);
          m.group(0,0,0,(i-1)*.697,()=>{
            // The inflated petiole below the leaf keeps a water
            // hyacinth afloat. Taper both ends back into the stem.
            m.curve([[0,0,0,.019,leaf],[-.012,h*.237,z*.491,.063,tones[0]],
              [.016,h*.652,z*.827,.083,bright],[0,h,z,.022,tones[0]]],8);
            m.group(0,h,z,0,()=>blade(m,.213,.121,.829,tones[0],.021,true),1,-.738);
          });
        }
      }
    });
  }
}
export function petals(m,p,ginger,lotus,ixora,c){
  for(const d of sides){
    if(ginger){
      for(let i=0;i<3;i++){
        const h=.097+.065*i;
        const w=.302+.093*i;
        m.group(d*.139,-.159,-.038,1.476*d+.641*(i-1),()=>{
          blade(m,w,.132,.176,c,.021,false,0xffb458);
          vaneTip(m,[0,0,0],[0,.141,w*.414],[.02,h+.059,w*.877],
            [.101,.024,.017],i%2?c:0xde2041,0x88172a,[0,1,0]);
        },1,-.508-.192*i,d*.451);
      }
    }else if(lotus){
      for(let i=0;i<3;i++){
        const x=(.183+.086*i)*d,l=.056*Math.cos(3*p.t+i+d);
        m.curve([[.127*d,-.073,-.136,.007,gold],[x,.243,-.153,.011,0xfd8353],
          [x+d*.097,.247+.017*i,-.078+l,.009,gold]],6);
        bead(m,x+d*.097,.247+.017*i,-.078+l,.029,gold);
      }
    }else{
      const count=ixora?2:3;
      for(let i=0;i<count;i++)m.group(d*.139,-.108,-.087,d*(1.301+.689*i),()=>{
        blade(m,.441-.023*i,.144,.287,ixora?leaf:0x65b3b8,.028*d,true,ixora?bright:pearl);
      },1,-.724-.213*i+.144*Math.sin(p.t*3.811+d+i));
    }
  }
}

// Clusters of four overlapping petals set in a dome. A few raised
// buds in the centre leave no gaps when seen from overhead.
export function ixora(m,p){
  const count=m.coarse?7:10;
  for(let i=0;i<=count;i++){
    const a=i*2.4,u=Math.sqrt(i/count);
    const x=.261*u*Math.sin(a),z=.261*u*Math.cos(a),height=.341-.137*u*u-.045*z;
    m.curve([[x*.49,.073,z*.443,.024,leaf],[x*.863,height-.059,z*.821,.016,bright],
      [x,height,z,.013,0xfb592a]],6);
    m.group(x,height,z,a,()=>{
      const c=i%2?0xe14327:0xff681a;
      m.group(0,0,0,a+.219,()=>{
        for(let j=0;j<4;j++)m.group(0,0,0,j*1.571,()=>{
          blade(m,.147,.071,.015,c,.009,true,0xffb52e);
        },1,-.279);
      });
      bead(m,0,.036,0,.028,gold);
      if(!m.coarse)for(let j=-1;j<=1;j++)bead(m,.016*j,.061+.004*j,.018*j*j,.008,pearl);
    },1,u*1.132+.046*p.hit);
  }
}
