// Fine modelling shared by the roaming animals and their larger relatives.
// Local +z is the outward normal. Overlap roots so individual locks don't
// turn into a row of floating triangles when the animal turns away.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {shade} from './shapes.js';

export function ruff(m,x,y,z,yaw,fall,w,h,c,light,number=5){
  if(m.coarse)return;
  const root=shade(c,.72),low=shade(c,.88),high=light??shade(c,1.16);
  m.group(x,y,z,yaw,()=>{
    for(let i=0;i<number;i++){
      const u=(i+.5)/number*2-1,j=u*w;
      const t=.873+.147*Math.sin(2.73*i+fall)+.118*Math.cos(4.79*i+yaw);
      const L=h*t*(1-.37*u*u),r=w/number*(1.66-.39*u*u);
      const lead=j*.293+L*(.274*Math.sign(yaw)+.154*Math.sin(i*1.42));
      m.curve([[j*.73,.45*L,-1.29*r,.54*r,root],[j,.079*L,-.561*r,r,c],
        [j+lead*.59,-.494*L,-.02*r,.71*r,i%2?c:low],
        [j+lead,-.908*L,.37*r,.21*r,high],[j+lead*1.21,-L,.52*r,.001,high]],6);
      if(i%2)m.sweep([[j-.27*r,.04*L,.314*r,.001,c],[j+lead*.55,-.435*L,.688*r,.08*r,high],
        [j+lead,-.87*L,.514*r,.001,high]],4,true);
    }
  },1,-.096,fall);
}

export function claw(m,x,y,z,r,length,hue=0xffedd1,turn=0){
  surface(m,finish.horn,()=>m.curve([[x,y,z,r*.73,shade(hue,.65)],
    [x+turn*.22,y+r*.179,z+length*.32,r,hue],
    [x+turn*.73,y-r*.121,z+length*.788,r*.521,shade(hue,1.15)],
    [x+turn,y-r*.735,z+length,0,0xfff5e2]],m.coarse?5:8));
}

// Convex, pointed scale with a centre ridge. Cut from one continuous sheet
// with a dark, curled-under rim, thicker at its base. Also used as feathers.
export function vane(m,x,y,z,w,h,c,tip,slant=0,rise=0){
  const mid=m.paint?.(c)?.mid??c;
  const high=tip!=null?m.paint?.(tip)?.mid??tip:shade(mid,1.16);
  const low=shade(mid,.697);
  const section=(u,v,bent,col)=>{
    const a=v*(1-v);
    m.vertex(x+w*u+h*slant*v,y-v*h,z+w*(1.6*a-.29*Math.abs(u)+bent)+rise*v,
      .59*u,(1.6-3.2*v)*w/h+rise/h,1,col);
  };
  for(const d of [-1,1]){
    const head=()=>section(0,-.09,-.18,low);
    const lip=()=>section(d,.32,0,mid);
    const hem=()=>section(d*.74,.68,-.04,low);
    const rib=()=>section(0,.454,.061,mid);
    const end=()=>section(0,1,.018,high);
    if(d===1){head();rib();lip();lip();rib();hem();rib();end();hem();}
    else {head();lip();rib();lip();hem();rib();rib();hem();end();}
  }
}


// Hooves and paws use the same shoulder -> knee/hock -> fetlock chain.
// Keep the toe at the rig's contact point even on a deep wind-up.
export function haunch(m,x,h,z,u,y,v,r,c,front,side,stocky=false,fold=0){
  const run=v-z,rise=h-y;
  const base=shade(c,.78),light=shade(c,1.073);
  const row=(f,width,depth,reach,offset,colour,bulge=0)=>[
    y+f*rise,r*width,r*depth,colour,z+run*reach+offset*r,0,
    x+(u-x)*reach+side*r*bulge];
  // Hock projects behind the rear paw. The stifle folds in front of it.
  // On the other leg the elbow folds back and the carpus tips forward.
  // Follow one profile up through the shoulder, without a ball at the joint.
  const w=stocky?1.138:1;
  const rows=[
    row(-.045,0,0,1,.12,base),row(.04,.706,.72,1,.071,base),
    row(.166,.632,.644,.942,front?.041:-.587,base),
    row(.321,.692,.829,.828,front?-.061:-.88,c),
    row(.434,.807,1.05,.69,front?-.274:-.748,c),
    row(.506,w*.91,w*1.24,.584,front?-.393:-.402,c,.039),
    row(.614,w*1.04,w*(front?1.203:1.49),.443,front?-.414:.051,c,.087),
    row(.733,w*1.174,w*(front?1.366:1.83),.249,front?-.263:.234,c,.151),
    row(.907,w*1.258,w*(front?1.41:1.934),.09,-.063,light,.084),
    row(1.058,w*1.098,w*(front?1.336:1.641),0,front?.052:-.127,c,-.085),
    row(1.18,w*.811,w*1.052,0,front?-.076:-.125,c,-.265),
    row(1.258,0,0,0,-.168,c,-.591)
  ];
  if(fold>0){
    // Rest the hock on the heel, fold the stifle up alongside the ribcage.
    // Keep the same rings as the extended leg through the rise to a run.
    const folded=[
      [-.406,0,0,.96,0],[-.386,.752,.933,.94,0],[-.349,.865,2.371,.59,-.191],
      [-.124,.938,2.474,.559,-.189],[.242,1.124,2.244,.499,-.142],
      [.518,1.167,2.004,.482,.057],[.84,1.238,2.154,.466,.097],
      [1.209,1.334,2.266,.398,.147],[1.734,1.281,2.192,.309,.164],
      [2.227,1.121,1.874,.279,.091],[2.615,.834,1.335,.23,.043],
      [2.83,0,0,.202,0]
    ];
    for(let i=0;i<rows.length;i++){
      const [dy,width,depth,q,out]=folded[i],a=rows[i];
      a[0]+=(y+r*dy-a[0])*fold;
      a[1]+=(r*width-a[1])*fold;
      a[2]+=(r*depth-a[2])*fold;
      a[4]+=(z+run*q+r*out-a[4])*fold;
      a[6]+=side*r*.291*fold;
    }
  }
  m.lathe(m.coarse===2?rows.filter((_,i)=>i!==1&&i!==4&&i!==6&&i!==10):rows,
    m.coarse===2?6:m.coarse?8:12,true,true);
}
export function hoof(m,x,y,z,r,c){
  surface(m,finish.horn,()=>{
    if(m.coarse)return m.ellipsoid(x,y+.41*r,z+.159*r,r,.482*r,r,c,8,5);
    const base=shade(c,.57),top=shade(c,1.184);
    for(const d of [-1,1])m.group(x+d*r*.433,y,z,.119*d,()=>{
      m.lathe([[0,0,0,base],[.022,.452,.804,base,.329],[.136,.505,.893,c,.347],
        [.309,.481,.818,c,.301],[.58,.439,.696,top,.161],[.812,.334,.534,c,.022],
        [.86,0,0,c]],11,true,true);
      m.ellipsoid(.181*d,.325,.999,.105,.146,.114,top,7,4);
    },r);
    m.ellipsoid(x,y+.73*r,z-.562*r,.408*r,.276*r,.295*r,base,8,5);
  });
}

// The tip stays planted while the shell bobs. Each leg carries a socket,
// broad femur, knee cap and a much narrower last segment with a hooked tip.
export function limb(m,x,y,z,knee,u,v,w,r,c){
  if(m.coarse===2){
    m.rod(x,y,z,...knee,r,c,5);
    return m.rod(...knee,u,v,w,r*.68,c,5);
  }
  const [a,b,h]=knee,tip=shade(c,.55),edge=shade(c,1.19),low=shade(c,.762);
  const bend=(a-x)*.082,t=(w-h)*.46;
  m.sweep([[x,y,z,r*.841,low],[(x+a)*.5,(y+b)*.5+r*.32,(z+h)*.5,r*1.082,c],
    [a,b,h,.709*r,edge]],m.coarse?5:8,true);
  m.ellipsoid(a,b,h,r*.979,r*.983,r*.987,edge,8,5);
  m.curve([[a,b,h,r*.637,low],[a*.736+u*.264+bend,b*.71+.29*v,h+.58*t,.908*r,c],
    [u-.71*bend,v+.76*r,w-.166*t,r*.392,c],[u,v,w,.271*r,tip],
    [u+.524*bend,Math.max(.002,v-.66*r),w+.451*r,.001,tip]],m.coarse?5:7);
}
