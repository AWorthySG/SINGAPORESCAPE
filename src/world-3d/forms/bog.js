import {sides,shade} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {undyed} from '../paint/palette.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';
import {leaf} from '../field/details.js';

const stalk=0x4b7041,silk=0x8dbe69;

function canopy(m){
  // A single split leaf. The two sides turn down at the rain gutter
  // and share a midrib that runs out to the drip tip.
  const cuts=[[-.326,.141,.062],[-.287,.238,.083],[-.191,.329,.109],
    [-.072,.372,.101],[.079,.301,.072],[.184,.214,.043],
    [.269,.144,.018],[.354,.056,-.021],[.421,.002,-.087]];
  for(const d of sides){
    const mid=[],edge=[];
    for(const [i,[z,w,y]] of cuts.entries()){
      const cleft=i===0?.111:i===1?.044:0;
      mid.push([d*cleft,y,z]);
      edge.push([w*d,y-.481*w,z-.053*Math.sin(i*1.38)]);
    }
    const at=vane(m,mid.map((a,i)=>[a,edge[i]]),0x52924d,0x256345,
      {axis:[0,1,0],camber:.026,vein:0x9ccf64});
    m.sweep(mid.map(([x,y,z],i)=>[x,y,z,.004+.014*Math.sin((i+.15)*.385),silk]),6,true);
    if(!m.coarse)for(let i=0;i<5;i++){
      const t=.14+i*.131;
      m.curve([[...at(t,.014,.006),.01,silk],[...at(t+.039,.428,.005),.007,0x98c76c],
        [...at(t+.122,.991,.002),.002,0xa9d659]],5);
    }
  }
  for(const [x,y,z] of [[-.301,-.073,.116],[0,-.092,.421],[.204,-.056,.222]]){
    m.curve([[x,y+.021,z,.004,0x7ae9b5],[x,y-.014,z,.013,0x89e7da],
      [x,y-.032,z,.017,0x58aaca],[x,y-.046,z,.003,0x389aad]],6);
  }
}
export function rainLeaf(m,p,x,y,z){
  // Root the stem in the gripping palm. During a reach the leaf
  // trails back, uncovering the face as the hand moves forward.
  const cx=x+.067,cy=y+.717+.029*Math.sin(3.1*p.t),cz=z-.195-.123*p.hit;
  m.curve([[x+.014,y-.213,z-.032,.008,stalk],[x,y,z,.022,stalk],
    [x-.069,y+.217,z+.016,.023,silk],[x-.086,y+.457,z-.049,.019,stalk],
    [cx-.141,cy-.071,cz,.017,silk],[cx-.071,cy+.036,cz,.013,stalk],
    [cx+.024,cy+.099,cz,.007,silk]],8);
  m.group(cx,cy,cz,.38+.096*Math.sin(p.t*3),()=>rigid(m,'bog/rain-leaf',canopy,m.coarse),1,-.069-.322*p.hit,.199);
}

export function lotusReeds(m,p,hair){
  // Reeds take root in the crown, with the longest stalk curling into
  // a heavy seed pod on the side opposite the blossom.
  const t=p.t;
  for(const d of sides){
    const x=d*(d<0?.341:.231),y=d<0?.428:.246,z=-.085-.114*p.hit;
    const drift=.032*Math.sin(t*3.656+d);
    m.curve([[.111*d,.054,.017,.052,hair],[.169*d,.242,-.067,.033,stalk],
      [.268*d,.328+drift,z-.073,.021,stalk],[x,y+drift,z,.013,silk]],8);
    m.group(x,y+drift,z,.49,()=>{
      if(d<0){
        undyed(m,()=>{
          for(let j=0;j<10;j++){
            const a=j*2.399;
            const c=j%2?0xff799c:0xffe0de;
            m.group(0,0,0,a,()=>vaneTip(m,[0,-.024,0],[0,.016,.124],
              [0,.087+.059*(j%2),.167-.063*(j%2)],[.084,0,.01],c,0xc94b71,[0,1,0]));
          }
          m.lathe([[-.014,.039,.039,0xd04d67],[.041,.072,.071,0xffb62c],
            [.053,.066,.066,0xffdd7b],[.051,0,0,0xf7b439]],10,true);
        });
      }else{
        m.lathe([[-.019,.019,.019,stalk],[.072,.091,.091,0x859139],
          [.089,.091,.091,silk],[.088,0,0,stalk]],10,true);
        for(let i=0;i<5;i++)bead(m,.059*Math.sin(1.257*i),.087,.059*Math.cos(1.257*i),.015,0x855229);
      }
    },1,d<0?.516:1.097,-.35*d);
    for(let j=0;j<3;j++)leaf(m,.199*d,.231,-.037,d*(.936+.517*j),.236,shade(stalk,1.14+j*.148),.65-.337*j,.332);
  }
}
