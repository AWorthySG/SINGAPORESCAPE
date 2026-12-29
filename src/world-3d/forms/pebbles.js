import {crag} from '../creatures/masonry.js';
import {sides,shade,pearl,dark} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {blossom} from '../field/details.js';

// River-worn surfaces have broad curved faces with narrow patches of
// fracture. Each corner retains a flatter bearing surface where it sits
// against the next stone. Offset the beds without separating them.
export function cobble(m,x,y,z,w,h,l,c,i){
  const grit=shade(c,.813),glint=shade(c,1.221);
  const rows=[];
  const u=Math.sin(i*7.61);
  for(const [v,b,q,a] of [[-.967,.205,.33,grit],[-.829,.743,.768,grit],
    [-.516,.932,.911,c],[-.064,1,1,c],[.41,.947,.916,c],[.784,.717,.741,glint],
    [.912,.41,.423,glint],[.963,0,0,glint]]){
    rows.push([y+v*h,w*b,l*q,a,z+.104*v*l*u,.019*u*h,x+u*v*w*.173]);
  }
  m.lathe(rows,m.coarse?8:13,true,true);
  if(!m.coarse){
    const a=.657+.363*u;
    for(const d of sides){
      const spline=[];
      for(let j=0;j<6;j++){
        const f=j/5,t=a+(.072*Math.cos(j*4.31)-.473*f)*d;
        const yy=.594-.838*f,r=Math.sqrt(1-.72*yy*yy);
        spline.push([x+w*(d*r*Math.sin(t)+u*yy*.163),y+yy*h,z+l*(r*Math.cos(t)+.101*yy*u),
          j===0||j===5?.001:.007,c===0x99846d?0x665760:grit]);
      }
      m.sweep(spline,4);
    }
  }
}
export function cairn(m,p,h,c,k,mask){
  const {step,t,hit}=p;
  for(const d of sides)cobble(m,d*.157,.083+.059*Math.max(0,d*step),d*.107*step,.139,.086,.149,c,d);
  const stack=[
    [0,0,.427,.202,.349,.028],
    [-.049,.249,.302,.138,.247,-.074],
    [.037,.413,.209,.104,.153,.094],
    [-.024,.535,.119,.071,.108,-.035],
  ];
  for(let i=0;i<stack.length;i++){
    const [x,y,w,r,v,lean]=stack[i];
    const sway=.022*i*Math.sin(t*3.68-i*.476);
    m.group(x+sway,h*.64+y-i*.013*hit,hit*(.195+i*.032),.019,()=>{
      cobble(m,0,0,0,w,r,v,i%2?k:c,i+2);
      if(i===0){
        mask(m,.137,.032,.318,.063,false);
        m.ellipsoid(.004,-.067,.352,.049,.018,.009,0xe68089,9,4);
      }
      if(i<3){
        const seam=[];
        for(let j=0;j<10;j++){
          const theta=-1.36+.111*j;
          const height=.178+.037*j+.11*Math.sin(5.4*theta+i);
          const r=1-.213*height*height;
          seam.push([w*(r*Math.sin(theta)+.168*height*Math.sin((i+2)*7.61)),
            h*height,v*(r*Math.cos(theta)+.102*height*Math.sin((i+2)*7.61)),
            j===0||j===9?.001:.005,j%2?0xfadc94:0xffedca]);
        }
        m.sweep(seam,5);
      }
      if(!m.coarse&&i!==3){
        const a=-.584+.137*i;
        m.curve([[w*Math.sin(a),r*.767,v*.554,.002,pearl],
          [w*Math.sin(a+.213),r*.813,v*.641,.007,0xd8c2ff],
          [w*Math.sin(a+.463),r*.841,v*.594,.002,pearl]],6);
      }
    },1,.039*i*hit,lean+.076*sway);
  }
}

const moss=0x87a538,growth=0x54702f;
export function mossCover(m,x,y,z,scale){
  m.group(x,y,z,0,()=>{
    for(let i=0;i<7;i++){
      const a=i*.972,dx=.114*Math.sin(a),dz=.119*Math.cos(a);
      const r=.073+.024*Math.sin(i*3.636);
      const h=-.017+.011*Math.cos(i*3.41);
      m.ellipsoid(dx,h,dz,r,.056,r*.852,i%2?moss:growth,8,4);
      if(m.coarse)continue;
      for(const d of sides){
        const l=.081+.062*Math.cos(i*2.374+d);
        vaneTip(m,[dx,h,dz],[dx+.049*d,h+l*.618,dz-.03],
          [dx+.11*d,h+l,dz+.019],[.024,.017,.041],moss,growth);
      }
    }
    blossom(m,.057,.053,.061,.081,0xffca36);
  },scale);
}

export function boulderFist(m,d,hand,c,k,punch){
  m.group(...hand,-d*(.271-.473*punch),()=>{
    crag(m,0,0,0,.171,.154,.158,c,.263*d);
    for(let i=-1;i<=1;i++){
      const x=.089*i;
      cobble(m,x,-.028+.014*Math.cos(i*2),.103-.023*i*i,.059,.091,.076,k,i);
      m.ellipsoid(x,-.044,.157-.019*i*i,.038,.035,.019,shade(c,.811),7,4);
    }
    cobble(m,-d*.124,.026,.032,.077,.097,.081,c,d);
    if(!m.coarse)m.curve([[-.093,.097,.071,.003,dark],[-.026,.077,.151,.01,shade(k,.625)],
      [.056,.071,.133,.004,c]],5);
  },1,.427-.787*punch,-.154*d);
}
