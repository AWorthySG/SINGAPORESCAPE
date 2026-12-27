import {pair,polar,tau,lance} from './foliage.js';

// Redistribute the bark highlights around a crooked stem. The grain
// spirals up from the spreading roots into the principal fork.
function mast(m,t,lod) {
  const {shape,h,sway,spin,w}=t;
  const twist=shape==='spiral'||shape==='sacred';
  const deep=shape==='buttress'||shape==='old'||shape==='banyan';
  const thin=shape==='column'||shape==='tiers'||shape==='sprays'||shape==='spire';
  const girth=h*(thin?.055:deep?.107:twist?.103:shape==='fork'?.079:.081);
  const bands=[
    [0,1.72,0],[.077,1.229,-.38],[.172,.926,-.8],[.259,.799,-1],
    [.329,.76,-.674],[.419,.862,.27],[.49,.845,.848],[.55,.727,1],[.638,.601,.622],[.787,.231,0],
  ];
  const nodes=bands.map(([y,r,k])=>[sway*k,y*h,Math.sin(y*7)*sway*.287,r*girth]);
  const n=lod?7:16;
  const edge=(i,j)=>{
    const [x,y,z,r]=nodes[j];
    const a=i*tau/n+(twist?j*.298:j*.089);
    const dx=Math.sin(a),dz=Math.cos(a);
    const d=r*(1+.059*Math.sin(a*5+y*2+spin));
    const idx=i%5===0?1:i%5===2?3:2;
    return [x+d*dx,y,z+d*dz,dx,.156,dz,w[j<1?0:j>7?1:idx]];
  };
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
  }
  return girth;
}

function buttresses(m,t,base,lod){
  const {shape,w,r,h,sway,spin}=t;
  const strut=shape==='buttress'||shape==='banyan',deep=shape==='old'||strut;
  const count=lod?5:strut?9:7;
  for(let i=0;i<count;i++){
    const a=i*tau/count+spin,q=Math.sin(i*7+spin);
    m.group(0,0,0,a,()=>{
      const toe=r*((deep?.652:.498)+.121*q);
      const start=base*.739;
      const x=-sway*.742*Math.cos(a);
      const z=-sway*.742*Math.sin(a);
      const y=h*(strut?.333:deep?.244:.18);
      const bend=q*base*.717;
      const points=[[x,y,z,start*.88,w[1]],[x*.86,y*.732,z*.84+start*.55,base*.637,w[2]],
        [bend*.48,y*.319,toe*.47,base*.599,w[1]],[bend,.052,toe*.749,base*.363,w[2]],
        [bend+.042,.024,toe,base*.176,w[1]],[bend+.074,.013,toe*1.09,0,w[0]]];
      m.sweep(points,lod?4:7);
      if(strut){
        const l=[x,y,z],u=[bend,.039,toe*.818],v=[0,0,.086];
        m.tri(l,u,v,w[0]);
        for(const d of pair)m.tri([x,y,z+.022],[d*.04,0,.223],u,d===1?w[1]:w[2]);
      }
      if(!lod) {
        const line=points.map(([a,b,c,s],k)=>[a,b+s*.5,c+s*.736,k===0||k===5?.001:.009,w[3]]);
        m.sweep(line,4);
      }
    });
  }
}

function stilts(m,t,lod) {
  const {h,w,r,spin}=t;
  m.sweep([[0,h*.377,0,.089,w[1]],[0,h*.496,0,.161,w[2]],[0,h*.647,0,.078,w[1]],[0,h*.806,0,.073]],9);
  const n=lod?6:10;
  for(let i=0;i<n;i++){
    const a=i*tau/n+spin,bend=Math.sin(a*4.214);
    m.group(0,h*.5,0,a,()=>{
      const arm=r*(.738+.189*bend);
      const strip=[[0,.097,0,.079,w[1]],[.01,.009,arm*.23,.072,w[2]],
        [.086*bend,-.154,arm*.579,.048,w[1]],[.043*bend,-h*.209,arm*.818,.039,w[2]],
        [.066,-h*.425,arm,.036,w[1]],[.042,-h*.504,arm,.023]];
      m.sweep(strip,lod?5:8);
      if(!lod){
        m.sweep([[.086*bend,-.154,arm*.579,.034,w[1]],[-.134,-.391,arm*.612,.035,w[2]],[-.167,-h*.51,arm*.841,.021]],6);
        m.sweep(strip.map(([x,y,z,s])=>[x-.015,y,z+s*.969,.008,w[3]]),4);
      }
    });
  }
}
function floor(m,{r,p,spin},lod){
  if(lod)return;
  for(let i=0;i<6;i++){
    const a=i*tau/6+spin;
    m.group(...polar(a,r*(.426+.129*Math.sin(a*3)),.021),a,()=>{
      for(let j=-1;j<=1;j++)m.group(0,0,0,j*.771,()=>{
        lance(m,.052,.112,.152,j===0?.142:.088,p[j+1],p[3]);
      });
      m.ellipsoid(.08,.019,-.025,.075,.042,.043,i%2?0x8f8247:0x77644b,6,3);
    });
  }
}
export function trunk(m,t,lod) {
  if(t.shape==='stilts')return stilts(m,t,lod);
  const base=mast(m,t,lod);
  buttresses(m,t,base,lod);
  floor(m,t,lod);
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

export function bough(m,t,i,a,r,y,lod,branchBase=.403) {
  const {h,w,spin,sway}=t;
  const v=.039*Math.cos(i*6.884+spin);
  const start=[sway*Math.sin((branchBase-.386)*10),h*branchBase,0];
  const bend=.271+.29*Math.sin(spin+i*7.713);
  const q=polar(a+bend,r*.713,y*.51+start[1]*.49);
  const end=polar(a,r,y);
  const limb=[[...start,h*.056,w[1]],
    [start[0]+q[0]*.391,start[1]+(y-start[1])*.25,q[2]*.403,h*.047,w[2]],
    [q[0],q[1]+v,q[2],h*.042,w[2]],
    [end[0]*.857,end[1]-.129,end[2]*.84,h*.029,w[1]],[...end,.029,w[1]]];
  m.sweep(limb,lod?5:8);
  if(!lod) {
    m.sweep(limb.map(([x,y,z,v],i)=>[x+Math.sin(a)*v*.899,y+.008,z+Math.cos(a)*v*.899,i===4?.003:.01,w[3]]),4);
    for(const d of pair) {
      const c=a+d*.322;
      m.sweep([[...q,.034,w[2]],[...polar(c,r*.768,y-.121),.025,w[1]],[...polar(c,r,y+.064),.016]],5);
    }
  }
}
