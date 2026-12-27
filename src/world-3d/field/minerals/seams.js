import {stone,glint,crack} from './matrix.js';
import {tone} from './palette.js';

// The harbours have blocky flecked outcrops. Their pieces are bedded in
// the rock rather than the long exposed lodes in the Singapore foothills.
export function portRock(m,t,lod){
  const {id,turn,h,pigment:p}=t;
  const clay=id==='laterite_rock'||id==='clay_rock',pale=id==='limestone_rock';
  const ore=/gold|iron|copper|silver|tin/.test(id),metal=/silver|tin/.test(id);
  const host=clay?tone('tan'):pale?tone('chalk'):id==='coal_rock'?tone('coal'):tone('basalt');
  const grain=id==='granite_rock'?tone('rose'):host;
  const beds=[[-.226,.015,.07,.368,.719],[.252,.022,.09,.387,.659],[.021,h*.273,-.109,.443,.731]];
  for(let i=0;i<beds.length;i++){
    const [x,y,z,r,v]=beds[i],u=h*v;
    m.group(x,y,z,.087*turn,()=>{
      stone(m,r,u,r*.918,i===1?host:grain,turn+i*.273,i===2?.189:-.177);
      if(ore) {
        const radius=metal?.14:.112;
        const col=p[2],tip=p[4];
        m.group(.058,u*.552,r*.718,i*.387,()=>{
          m.frustum(0,0,0,radius*.74,radius,metal?.238:.122,col,6);
          m.frustum(0,metal?.185:.098,0,radius,0,metal?.149:.088,p[3],6);
          if(!lod)m.rod(0,.035,radius,0,metal?.18:.103,.055,.01,tip,4);
        },1,.481,-.113+i*.19);
        if(!lod){
          stoneAt(m,-.118,u*.438,r*.757,.071,p,i);
          if(i!==1)glint(m,.017,.621*u,r*.982,.049);
        }
      }else if(clay||id==='granite_rock') {
        for(let j=0;j<(lod?2:5);j++) {
          const a=j*1.861;
          stoneAt(m,.169*Math.sin(a),u*(.566+.244*Math.cos(a)),.712*r,.048,j%2?host:grain,turn+j);
        }
      }else {
        crack(m,[[-.111,.829*u,.156],[-.016,.927*u,.113],[.111,.964*u,.082]],pale?0x956e62:0x7e7188,.012);
      }
    });
  }
}
function stoneAt(m,x,y,z,r,p,seed){
  m.group(x,y,z,seed,()=>stone(m,r,r*1.17,r,p,seed));
}
