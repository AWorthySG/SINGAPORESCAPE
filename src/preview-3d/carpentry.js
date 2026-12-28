import { surface, finish as F, illuminated } from './surfaces.js';

// Flat artwork fixed to a wall. At map scale a joint or a louvre should
// have a single face, not six solids all hiding behind the same surface.
export function facing(m,x,y,z,w,h,colour) {
  const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5;
  m.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],colour);
}
export function mix(a,b,t){
  const c=(x,y)=>Math.round(x+(y-x)*t);
  return (c(a>>16,b>>16)<<16)|(c((a>>8)&255,(b>>8)&255)<<8)|c(a&255,b&255);
}

// A rounded plan with a real rim, inset base and optional taper. Rings
// are [height, width, depth, corner radius, colour above the ring].
// Used for canopies, rainwater tanks and work surfaces.
export function courses(m,x,z,rows,steps=3) {
  if(m.coarse===2)steps=1;
  const points=row=>{
    const [y,w,d,r]=row,rx=Math.min(r,w*.49,d*.49),a=w*.5-rx,b=d*.5-rx,pts=[];
    for(let q=0;q<4;q++){
      const cx=x+(q<2?a:-a),cz=z+(q===0||q===3?b:-b);
      for(let i=0;i<=steps;i++){
        const theta=(q+i/steps)*Math.PI*.5;
        pts.push([cx+rx*Math.sin(theta),y,cz+rx*Math.cos(theta)]);
      }
    }
    return pts;
  };
  let lo=points(rows[0]),tone=rows[0][4];
  for(let j=1;j<rows.length;j++){
    const hi=points(rows[j]),last=j===rows.length-1;
    tone=rows[j-1][4]??tone;
    for(let i=0;i<lo.length;i++){
      const next=(i+1)%lo.length;
      m.quad(lo[i],lo[next],hi[next],hi[i],tone);
      if(j===1)m.tri([x,lo[i][1],z],lo[next],lo[i],tone);
      if(last)m.tri([x,hi[i][1],z],hi[i],hi[next],rows[j][4]??tone);
    }
    lo=hi;
  }
}

// Flush panels behind projecting frames. Paint the dark interior, the
// reflected sky above eye level and one oblique reflection in the glass.
// Gradients are real vertices so the inexpensive album renderer sees them.
export function windowLight(m,x,y,z,w,h,tint,flash=true,open=null){
  const left=x-w/2,right=x+w/2,bottom=y-h/2,top=y+h/2;
  const base=m.paint?.(tint)?.mid??tint;
  const dark=mix(base,0x102036,.53),sky=mix(base,0xc0f5ef,.29);
  const point=(u,v,c)=>m.vertex(u,v,z,0,0,1,c);
  const occupied=open??(Math.cos(x*9.871+y*23.415+z*4.757+w*14.369)>.08);
  surface(m,occupied?illuminated.window:F.glazing,()=>{
    point(left,bottom,dark);point(right,bottom,dark);point(right,top,sky);
    point(left,bottom,dark);point(right,top,sky);point(left,top,sky);
    if(m.coarse!==2&&w>.182&&h>.184){
      // Set the pane into a shadowed reveal. A pale lower return and a
      // narrow inner seal give the sill thickness without a solid cuboid.
      const depth=Math.min(.019,w*.041,h*.039);
      surface(m,F.zinc,()=>{
        const shade=mix(base,0x122836,.68),trim=mix(base,0xc0c5be,.57);
        const band=(a,b,c,d)=>m.quad(a,b,c,d,shade);
        band([left,top,z+depth],[right,top,z+depth],[right,top-depth,z],[left,top-depth,z]);
        for(const x of [left,right]){
          const dx=x===left?depth*.684:-depth*.684;
          band([x,bottom,z+depth],[x,top,z+depth],[x+dx,top-depth,z],[x+dx,bottom,z]);
        }
        m.quad([left,bottom,z],[right,bottom,z],[right,bottom-depth*.44,z+depth*1.63],
          [left,bottom-depth*.44,z+depth*1.63],trim);
      });
    }
    if(!flash||m.coarse===2)return;
    const r=Math.min(.119,w*.2,h*.19),b=mix(tint,0xdbeceb,.59);
    m.quad([left+.04*w,top,z+.003],[left+r+.04*w,top,z+.003],
      [left+.04*w+2.2*r,top-r*1.72,z+.003],[left+.04*w+1.56*r,top-r*1.72,z+.003],b);
  });
}

// Canvas pulled over bent ribs. The lower hem is scalloped, with a rounded
// stitch edge that follows each stripe instead of a line of separate blocks.
export function canvasShade(m,x,y,z,w,d,drop,stripes,col,linen,lod=false){
  const run=lod?2:5,dx=w/stripes,hem=Math.min(.129,dx*.46);
  const edge=z+d,front=y-drop;
  surface(m,F.cloth,()=>{
    for(let i=0;i<stripes;i++){
      const l=x-w/2+dx*i,c=i%2?linen:col;
      const pt=(u,t)=>[l+dx*u,y-drop*(.57*t+.43*t*t)+hem*.18*Math.sin(u*Math.PI)*Math.sin(t*Math.PI),z+t*d];
      const toe=(u,a)=>[l+dx*u,front-hem*(.56+.622*Math.sin(Math.PI*u))+a,edge+.015+.012*Math.sin(u*Math.PI)];
      for(let j=0;j<run;j++){
        const t=j/run,q=(j+1)/run;
        for(const u of [0,.5])m.quad(pt(u,t),pt(u+.5,t),pt(u+.5,q),pt(u,q),u?c:mix(c,0xffe4b2,.093));
      }
      for(let j=0;j<4;j++){
        const u=j*.25,v=u+.25;
        m.quad(pt(u,1),pt(v,1),toe(v,0),toe(u,0),c);
        if(!lod)m.quad(toe(u,0),toe(v,0),toe(v,.017),toe(u,.017),mix(c,0xffdf86,.53));
      }
    }
  });
  m.rod(x-w*.51,front-.026,edge-.014,x+w*.51,front-.026,edge-.014,.028,0x724732,6);
  if(!lod)for(const s of [-1,1]){
    const a=x+w*s*.481;
    m.curve([[a,y-.03,z,.019,0xd19552],[a,y-drop*.429-.026,z+d*.518,.024],
      [a,front-.027,edge,.023]],5);
  }
}
