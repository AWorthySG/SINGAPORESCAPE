import {crag} from '../creatures/masonry.js';
import {sides,shade,pearl,dark} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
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

const moss=0x5c882f,growth=0x365b37;
export function mossCover(m,x,y,z,scale,crown=false){
  m.group(x,y,z,0,()=>surface(m,finish.foliage,()=>{
    const n=m.coarse===2?9:m.coarse?12:19;
    const row=i=>{
      const q=i*2*Math.PI/n,dx=Math.sin(q),dz=Math.cos(q);
      const r=.184+.026*Math.cos(3*q+.291)+.018*Math.cos(7*q);
      const over=.065+.073*Math.cos(q*5.1)**4;
      return [[dx*r*.57,.046+.022*Math.sin(3*q),dz*r*.49],
        [dx*r*.921,-.005+.039*Math.sin(q*4),dz*r*.84],
        [dx*r,-over,dz*r*.973]];
    };
    let last=row(0);
    for(let i=1;i<=n;i++){
      const p=row(i%n),leaf=i%2?moss:0x517827;
      m.tri([0,.074,0],p[0],last[0],i%3?0x82a835:leaf);
      m.quad(p[0],last[0],last[1],p[1],leaf);
      m.quad(p[1],last[1],last[2],p[2],i%2?0x406335:growth);
      if(!(i%2)){
        const [dx,h,dz]=p[1],tip=[dx*1.292,h+.007+.061*Math.cos(i)**2,dz*1.312];
        const crease=[dx*1.038,h+.034,dz*1.067];
        const left=[dx-dz*.223,h+.018,dz+dx*.223];
        m.tri(p[0],p[1],crease,0x337345);
        m.tri(crease,p[1],tip,0x56942a);
        m.tri(p[0],crease,left,0x6aa735);
        m.tri(left,crease,tip,0x8ab932);
      }
      last=p;
    }
    if(!m.coarse)for(let i=0;i<5;i++){
      const a=.76+1.41*i,dx=.111*Math.sin(a),dz=.097*Math.cos(a);
      const u=Math.sin(a+.672),v=Math.cos(a+.672);
      // Leaves hang down past the edge of the shoulder like a fern.
      const start=[dx,.019,dz],end=[dx+.121*u,-.178-.094*u*u,dz+.123*v];
      m.sweep([[...start,.008,growth],[dx+.094*u,.047,dz+.072*v,.01,moss],
        [dx+.114*u,-.082,dz+.116*v,.008,growth],[...end,.003,growth]],4,true);
      for(let k=0;k<4;k++){
        const e=k%2?1:-1;
        const A=[dx+.111*u,-.013-k*.041,dz+.114*v];
        const B=[A[0]+u*.036,A[1]-.027,A[2]+v*.036];
        const C=[A[0]+v*.061*e+u*.025,A[1]-.051,A[2]-u*.061*e+v*.034];
        m.tri(A,B,C,k<2?moss:growth);
        m.tri(A,C,[A[0]-.011*u,A[1]-.044,A[2]-.011*v],0x387329);
      }
    }
    if(crown||m.coarse!==2){
      if(crown||!m.coarse)blossom(m,-.061,.074,.053,crown?.081:.059,0xffb41e,0xc36016,6);
      else m.tri([-.121,.039,0],[-.069,.121,.041],[-.011,.061,.083],0xffbb16);
    }
  }),scale);
}

// Width of reach, guard height, advance, knuckle size and step.
// A planted fist carries weight. A raised one opens a gap to the torso.
const stances={
  young:      [.293,.158,.221,.764,.048],
  wild:       [.467,.296,.309,.951,.081],
  feral:      [.596,.212,.151,1.267,.144],
  elder:      [.394,.166,.304,1.118,.038],
  dire:       [.451,.352,.28,1.34,.098],
  mythic:     [.552,.264,.164,1.153,.026],
  primordial: [.463,.206,.284,1.286,.114],
  eternal:    [.417,.453,.304,.917,.047],
  celestial:  [.58,.376,.196,1.27,.099],
  divine:     [.454,.484,.24,1.418,.148],
};
const pebble=[.412,.239,.18,1,0];
export function fists(p,d){
  const {stage,habitat,rank}=p.form||{};
  const [width,lift,dz,size,step]=stances[stage]||pebble;
  const strike=d<0?p.hit:0;
  const clasp=stage==='young'||stage==='elder'||stage==='primordial';
  const raised=habitat&&(rank===1||rank===6||rank===7?d<0:d>0);
  const w=habitat?clasp?.183:.093:0;
  const y=habitat?raised?(clasp?.299:.202):-.057:0;
  const k=size*(habitat?(raised?.862:1.174):1);
  const hand=[d*((width+w)*(1-strike)+.312*strike),
    Math.max(.184*k,(lift+y)*(1-strike)+.464*strike+.072*d*p.step),
    (dz+(habitat?raised?.091:-.084:0))*(1-strike)+.636*strike];
  const foot=d*step*(habitat?-1:1)*(1-(p.walk||0))*(1-.642*p.hit);
  return {hand,foot,scale:k};
}
export function boulderFist(m,d,hand,c,k,punch,scale=1){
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
  },scale,.427-.787*punch,-.154*d);
}
