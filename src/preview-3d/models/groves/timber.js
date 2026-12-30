import { finish as F,surface } from '../../surfaces.js';
import {pair,polar,tau,lance,floret} from './foliage.js';
import {knot} from './newGrowth.js';

// Redistribute the bark highlights around a crooked stem. The grain
// spirals up from the spreading roots into the principal fork.
function mast(m,t,lod) {
  const {shape,h,sway,spin,w}=t;
  const twist=shape==='spiral'||shape==='sacred';
  const deep=shape==='buttress'||shape==='old'||shape==='banyan';
  const thin=shape==='column'||shape==='tiers'||shape==='sprays'||shape==='spire';
  const girth=h*(t.id==='tree'?.045:shape==='column'?.077:thin?.059:deep?.087:twist?.088:shape==='fork'?.067:.07);
  const bands=[
    [0,1.72,0],[.077,1.229,-.38],[.172,.926,-.8],[.259,.799,-1],
    [.329,.76,-.674],[.419,.862,.27],[.49,.845,.848],[.55,.727,1],[.638,.601,.622],[.787,.231,0],
  ];
  const nodes=bands.map(([y,r,k])=>[sway*k,y*h,Math.sin(y*7)*sway*.287,r*girth]);
  const n=lod?8:21;
  const edge=(i,j)=>{
    const [x,y,z,r]=nodes[j];
    const a=i*tau/n+(twist?j*.298:j*.089);
    const dx=Math.sin(a),dz=Math.cos(a);
    const d=r*(1+(.046+.041*(1-y/h))*Math.sin(a*5+y*2+spin)+.03*Math.cos(a*7-y*3));
    const idx=i%7===0?1:i%7===2?3:2;
    return [x+d*dx,y,z+d*dz,dx,.156,dz,w[j<1?0:j>7?1:idx]];
  };
  surface(m,F.bark,()=>{
  for(let i=0;i<n;i++)for(let j=1;j<nodes.length;j++){
    const a=edge(i,j-1),b=edge((i+1)%n,j-1),c=edge((i+1)%n,j),d=edge(i,j);
    m.vertex(...a);m.vertex(...b);m.vertex(...c);
    m.vertex(...a);m.vertex(...c);m.vertex(...d);
  }
  if(!lod){
    for(let j=0;j<7;j++){
      const a=spin+j*tau/7;
      const ridge=nodes.slice(0,8).map(([x,y,z,r],i)=>{
        const b=a+i*(twist?.26:.112);
        const radius=girth*(j%2?.074:.112)*(i===0||i===7?.1:1);
        return [x+r*Math.sin(b),y,z+r*Math.cos(b),radius,j%2?w[1]:w[3]];
      });
      m.sweep(ridge,4);
    }
    for(let j=0;j<13;j++){
      const a=j*2.399+spin;
      const start=1+j%4,steps=j%2?3:4;
      const line=[];
      for(let i=0;i<=steps;i++){
        const index=start+i,[x,y,z,r]=nodes[index];
        const b=a+index*(twist?.286:.095)+.046*Math.sin(j+i*4.36);
        const c=1+(.046+.041*(1-y/h))*Math.sin(b*5+y*2+spin)+.03*Math.cos(b*7-y*3);
        line.push([x+r*c*Math.sin(b),y,z+r*c*Math.cos(b),r*(i===0||i===steps?.003:.034),j%3?w[0]:w[3]]);
      }
      m.sweep(line,4);
    }
    if(!thin)for(let j=0;j<3;j++){
      const [x,y,z,r]=nodes[2+j*2];
      m.group(x,y,z,.47+spin+j*2.399,()=>knot(m,r,w),1,.033,.087*Math.sin(spin+j));
    }
  }
  });
  return girth;
}

function buttresses(m,t,base,lod){
  const {shape,w,r,h,sway,spin}=t;
  const strut=shape==='buttress'||shape==='banyan',deep=shape==='old'||strut;
  const count=lod?5:strut?9:7;
  for(let i=0;i<count;i++){
    const a=i*tau/count+spin,q=Math.sin(i*7+spin);
    m.group(0,0,0,a,()=>{
      const toe=r*((t.id==='tree'?.323:deep?.581:.417)+.107*q);
      const start=base*(strut?.72:.636);
      const x=-sway*.742*Math.cos(a);
      const z=-sway*.742*Math.sin(a);
      const y=h*(strut?.307:deep?.244:.173);
      const bend=q*base*.717;
      const points=[[x,y,z,start*.88,w[1]],[x*.86,y*.732,z*.84+start*.55,base*.637,w[2]],
        [bend*.48,y*.319,toe*.47,base*.51,w[2]],[bend,.063,toe*.749,base*.349,w[2]],
        [bend+.042,.039,toe,base*.179,w[1]],[bend+.053,.011,toe*1.068,0,w[0]]];
      if(lod)m.sweep(points,4);
      else m.curve(points,7);
      // Round the root flutes where they run back into the bole.
      if(strut){
        const u=x+Math.sin(a)*.051;
        m.sweep([[u*.4,h*.458,z*.45,base*.354,w[1]],[x,y,z+base*.312,base*.52,w[2]],
          [bend*.312,y*.374,toe*.312,base*.412,w[2]],[bend,.056,toe*.753,.018,w[1]]],lod?4:7,true);
      }
      if(!lod) {
        const line=points.map(([a,b,c,s],k)=>[a,b+s*.5,c+s*.736,k===0||k===5?.001:.009,w[3]]);
        m.sweep(line,4);
      }
    });
  }
}

function stilts(m,t,lod) {
  const {h,w,r,spin}=t,port=t.id==='port_mangrove';
  // Red mangroves keep a short, curved bole above interlaced prop roots.
  // Bend the outer roots back towards the trunk as they enter the mud.
  m.sweep([[-.086,.019,.036,.093,w[0]],[-.054,h*.146,.037,.104,w[1]],
    [.052,h*.243,.021,.142,w[2]],[.022,h*.41,.018,.13,w[2]],
    [-.039,h*.54,.002,.111,w[2]],[.015,h*.741,0,.052,w[1]]],lod?6:11,true);
  const n=lod?5:port?8:7;
  for(let i=0;i<n;i++){
    const a=i*tau/n+spin,bend=Math.sin(a*4.214);
    m.group(0,0,0,a,()=>{
      const arm=r*((port?.774:.674)+.134*bend);
      const y=h*(.436+.093*Math.cos(i*7.493+spin));
      const strip=[[0,y+.079,0,.075,w[1]],[.031*bend,y*.907,arm*.208,.096,w[2]],
        [.108*bend,y*.734,arm*.482,.076,w[2]],[.074*bend,y*.55,arm*.72,.061,w[2]],
        [-.019,y*.369,arm*.806,.048,w[2]],[-.02-.116*bend,y*.254,arm*.872,.047,w[2]],
        [-.081*bend,y*.108,arm*.971,.054,w[1]],[.025,.019,arm,.046,w[1]],[.065,.013,arm+.048,.014,w[0]]];
      m.sweep(lod?strip.filter((_,i)=>i%2===0):strip,lod?5:8,true);
      if(!lod){
        m.sweep([[.108*bend,y*.734,arm*.482,.048,w[1]],[-.054,y*.623,arm*.538,.057,w[2]],
          [-.19,y*.454,arm*.664,.043,w[2]],[-.213,y*.315,arm*.814,.036],
          [-.237,.078,arm*.953,.029,w[1]],[-.291,.012,arm*.983,.009]],6,true);
        m.sweep(strip.map(([x,y,z,s],j)=>[x-s*.34,y,z+s*.866,j===0||j>6?.002:.011,w[3]]),4);
        if(i%2===0){
          m.sweep([[0,.532*h,.051,.052,w[1]],[-.097,.437*h,.167,.062,w[2]],[-.113,.231*h,.169,.051],
            [-.037,.151*h,.22,.039],[-.016,.028,.327,.042,w[1]]],7,true);
          m.ellipsoid(.017,.012,arm-.018,.106,.034,.079,port?0x776655:0x7b6543,7,4);
          for(const side of pair)m.group(-.104,.032,arm*.874,side*.878,()=>lance(m,.038,.068,.104,.051,t.p[1],t.p[3]));
        }
      }
    });
  }
}
function floor(m,{r,p,spin,shape,id},lod){
  const count=lod?2:id==='tree'?4:5;
  for(let i=0;i<count;i++){
    const a=i*tau/count+spin+.214*Math.sin(i*3.55);
    const d=lod?.221:shape==='column'?.362:.384;
    m.group(...polar(a,r*(d+.037*Math.sin(a*3)),.016),a,()=>{
      if(lod){
        for(let j=-2;j<=2;j++){
          const y=.162-.023*j*j;
          m.tri([0,0,0],[.07*j-.021,y*.47,.076],[.088*j,y,.147],p[1]);
          m.tri([0,0,0],[.088*j,y,.147],[.063*j+.021,y*.32,.093],p[2+(j===0?1:0)]);
        }
        return;
      }
      for(let j=-1;j<=1;j++)m.group(0,0,0,j*.771,()=>{
        lance(m,.052,.112,.152,j===0?.142:.088,p[j+1],p[3]);
      });
      m.ellipsoid(.04,.008,-.065,.071,.041,.071,i%2?0x8f8247:0x77644b,6,3);
      if(id==='trumpet_tree'&&i%2===0)m.group(.041,.092,.072,0,()=>floret(m,.125,0xff8bb7,0xfec2ce,0xf69c33,true),1,.771);
    },id==='tree'?.834:.862+.165*Math.sin(4*i));
  }
}
export function trunk(m,t,lod) {
  if(t.shape==='stilts')return stilts(m,t,lod);
  const base=mast(m,t,lod);
  buttresses(m,t,base,lod);
  floor(m,t,lod);
  if(t.shape==='veil'||t.shape==='spiral'||t.id==='empyrean_fig'||t.id==='gelam_tree')braid(m,t,lod,base);
  if(t.shape==='sacred'){
    m.group(-t.sway*.56,t.h*.244,0,0,()=>{
      m.lathe([[-.075,.23,.211,0x972b19],[-.061,.233,.214,0xf37816],[.066,.231,.211,0xffce32],[.076,.225,.206]],16);
      for(const d of pair)m.sweep([[.127,0,.191,.062,0xffde42],[.263,-.099,.198,.058,0xffa618],[.29+.11*d,-.261,.249,.04,0xffce26],[.326+.109*d,-.359,.335,0]],6);
    },1,0,.197);
  }
  if(t.ornament==='resin'||t.ornament==='flecks'){
    const resin=t.ornament==='resin';
    for(let j=0;j<(lod?3:11);j++){
      const a=2.417*j+t.spin;
      const u=.159+.322*((j*7%11)/11);
      const x=-t.sway*Math.cos((u-.253)*10);
      const d=(base*.864+.011);
      m.group(x+Math.sin(a)*d,u*t.h,Math.cos(a)*d,a,()=>{
        m.ellipsoid(0,0,0,resin?.041:.009,resin?.068:.041,resin?.026:.01,t.colour,6,4);
        if(resin)m.ellipsoid(-.007,.029,.019,.011,.015,.009,0xffefc1,5,3);
      },1,0,.23);
    }
  }
}

// Pale ridges wrap the trunk and continue into each half of the fork.
function braid(m,t,lod,base) {
  const {w,h,sway,spin}=t;
  for(let i=0;i<3;i++){
    const a=spin+i*tau/3;
    const line=[[0,1.46,0],[.087,1.07,-.48],[.194,.91,-.872],[.252,.824,-1],
      [.344,.739,-.65],[.432,.92,.44],[.512,.826,.91],[.578,.82,.78]].map(([u,v,k],j)=>{
      const b=a+6.88*u;
      return [sway*k+Math.sin(b)*v*base,h*u,Math.cos(b)*v*base+Math.sin(u*7)*sway*.287,
        base*(j===0||j===7?.059:.41),w[j<2||j>=6?1:2]];
    });
    if(lod)m.sweep(line,5);
    else {
      m.curve(line,7);
      m.curve(line.map(([x,y,z,s],j)=>[x+Math.sin(a+6.88*y/h)*s*.92,y,z+Math.cos(a+6.88*y/h)*s*.92,
        j===0||j===7?.001:.013,w[3]]),4);
    }
  }
}
export function bough(m,t,i,a,r,y,lod,branchBase=.403) {
  const {h,w,spin,sway}=t;
  const v=.039*Math.cos(i*6.884+spin);
  const u=branchBase+.049*Math.sin(i*4.721+spin);
  const start=[sway*Math.sin((u-.386)*10),h*u,Math.sin(u*7)*sway*.244];
  const bend=.271+.29*Math.sin(spin+i*7.713);
  const q=polar(a+bend,r*.713,y*.51+start[1]*.49);
  const end=polar(a,r,y);
  const size=t.id==='tree'||t.shape==='paper'?.58:t.shape==='column'?.818:1;
  const limb=[[...start,h*.055*size,w[1]],
    [start[0]+q[0]*.391,start[1]+(y-start[1])*(t.shape==='column'?.12:.254),q[2]*.403,h*.047*size,w[2]],
    [q[0],q[1]+v,q[2],h*.042*size,w[2]],
    [end[0]*.857,end[1]-.129,end[2]*.84,h*.029*size,w[1]],[...end,.029,w[1]]];
  surface(m,F.bark,()=>m.sweep(limb,lod?5:8,true));
  if(!lod) {
    m.sweep(limb.map(([x,y,z,v],i)=>[x+Math.sin(a)*v*.899,y+.008,z+Math.cos(a)*v*.899,i===4?.003:.01,w[3]]),4);
    for(const d of pair) {
      const c=a+d*.322;
      m.sweep([[q[0],q[1]+v,q[2],.032*size,w[2]],[...polar(c,r*.768,y-.121),.025,w[1]],[...polar(c,r,y+.064),.016]],5);
    }
  }
}
