import {sheet,piping} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sides,shade,pearl} from './shapes.js';
import {contour,plate} from './contour.js';
import {claw} from './detail.js';

// The pelvis tapers into the tail, the rib cage is deepest just behind
// the foreleg. Keep the same landmarks for a flying drake and a low wyrm.
export function trunk(m,c,belly,w,h,broken=false){
  const skin=contour(m,[[-.524,0,-h*.31,-h*.31],[-.443,w*.487,-h*.794,h*.281],
    [-.317,w*.834,-h*.769,h*.671,.107],[-.207,w*.882,-h*.749,h*.762,.131],
    [-.094,w*.938,-h*.797,h*.834,.168],[.046,w,-h*.978,h*.943,.111],
    [.163,w*.895,-h,h,.097],[.263,w*.677,-h*.751,h*.859,.143],
    [.326,w*.402,-h*.374,h*.581],[.369,0,h*.173,h*.173]],
    c,{n:18,back:shade(c,.937),belly,bib:-.46});
  if(m.coarse===2)return skin;
  for(let i=0;i<8;i++)for(const d of sides){
    const z=-.374+i*.083;
    for(let j=0;j<(m.coarse?1:4);j++){
      if(broken&&(i+2*j)%3)continue;
      const a=(.234+.419*j)*d;
      const colour=broken?shade(c,.774):(i+2*j)%3===1?shade(c,1.097):c;
      plate(m,skin,z+.037*(j%2),a,.063,.248,colour,j<2?.019:.014);
    }
  }
  return skin;
}

// An elbow held out and back, then the flexed pastern and spreading toes.
// x,y,z is the planted contact. Lifting it also lifts the nails and spurs.
export function talonLeg(m,d,front,x,y,z,hip,c,clawC,broken=false){
  const root=front?.163:-.306,heel=front?-.029:-.101;
  const lower=(hip+y)*.47,elbow=(front?.063:-.201)+.19*(z-root);
  // Keep a visible knee break in tucked flight, even with the toes drawn back.
  const tuck=Math.max(0,Math.min(1,(.203-hip+y)/.138));
  const upper=shade(c,1.116),low=shade(c,.781);
  m.curve([[.102*d,hip+.034,root,.077,c],[.165*d,hip+.011,root,.092,c],
    [.217*d,hip*.846+y*.154,elbow+.043*tuck,front?.075:.089,upper],
    [.236*d,lower+.012,z+heel-.01*tuck,.053,c],[x,y+.051,z-.024,.044,low],
    [x,y,z+.024,.039,low]],10);
  m.group(x,y,z,d*.217,()=>{
    contour(m,[[-.068,0,0,0],[-.032,.048,-.033,.041],
      [.037,.076,-.042,.056],[.087,.072,-.037,.026],[.133,0,-.007,-.007]],c,
      {n:10,belly:low});
    for(let j=-1;j<=1;j++){
      const u=j*.059,q=.118-j*j*.022;
      m.sweep([[.61*u,.023,.041,.025,c],[.91*u,.004,q-.023,.029,upper],
        [u,-.018,q,.021,c],[u,-.028,q+.022,.003,low]],7,true);
      if(!broken)claw(m,u,-.017,q-.011,.017,.062,clawC??pearl,.016*j);
    }
    if(!broken&&!m.coarse)m.sweep([[.02*d,.083,-.013,.023,c],[.029*d,.086,-.061,.014,clawC],
      [.045*d,.12,-.092,.001,clawC]],6,true);
  });
}

// Subdivide each span between the knuckles. The web bellies away from
// the ribs and scallops at the free edge. Its root follows the wing bone.
export function web(m,d,joint,a,b,c,k,lift,trim,index) {
  const skin=(u,v)=>{
    const f=Math.sin(Math.PI*u),q=v*(1-.218*f*v);
    const pos=joint.map((x,i)=>x+((a[i]*(1-u)+b[i]*u)-x)*q);
    pos[1]+=f*q*(.039+.069*(1-v)*lift);
    pos[2]-=f*.077*Math.sin(v*Math.PI)*(.412+.339*lift);
    return pos;
  };
  surface(m,finish.skin,()=>{
    // A stretched membrane, darker beside the finger bones. Use
    // the same scallops and luminous marginal bars on reduced meshes.
    const arc=(u,v)=>{
      const fold=Math.sin(Math.PI*u);
      if(v>.99)return k;
      if(v>.642&&fold>.62)return index%2?trim:shade(trim,.846);
      return shade(c,.624+.622*fold+.074*v);
    };
    sheet(m,skin,m.coarse?2:6,m.coarse?3:7,arc,d<0);
    if(m.coarse)return;
    piping(m,t=>skin(t,1),8,.005,k,5);
    for(const u of [.168,.284,.73,.818]){
      piping(m,t=>skin(u+.023*Math.sin(t*3.5),.134+.732*t),6,t=>.004*(1-.932*t),shade(c,.741),4);
    }
  });
  surface(m,finish.horn,()=>{
    if(m.coarse){m.rod(...joint,...a,.014,k,5);return;}
    m.sweep([[...joint,.021,k],[...joint.map((v,i)=>v*.449+a[i]*.551),.012,k],
      [...a,.012,k],[a[0]+d*.019,a[1]-.016,a[2]-.021,.011,trim],
      [a[0]+d*.016,a[1]-.032,a[2]-.042,.001,shade(trim,1.31)]],7);
  });
}
