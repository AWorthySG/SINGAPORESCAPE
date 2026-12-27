import {pair,polar,tau,lance,floret} from './foliage.js';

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
      const toe=r*((t.id==='tree'?.278:deep?.531:.4)+.081*q);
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
  const {h,w,r,spin}=t;
  m.sweep([[0,h*.377,0,.089,w[1]],[0,h*.496,0,.161,w[2]],[0,h*.647,0,.078,w[1]],[0,h*.806,0,.073]],9);
  const n=lod?6:t.id==='port_mangrove'?8:10;
  for(let i=0;i<n;i++){
    const a=i*tau/n+spin,bend=Math.sin(a*4.214);
    m.group(0,h*.5,0,a,()=>{
      const arm=r*((t.id==='port_mangrove'?.812:.662)+.149*bend);
      const strip=[[0,.097,0,.079,w[1]],[.01,-.073,arm*.23,.072,w[2]],
        [.086*bend,-.214,arm*.524,.058,w[2]],[.043*bend,-h*.217,arm*.776,.045,w[2]],
        [.066,-h*.425,arm,.036,w[1]],[.042,-h*.504,arm,.023]];
      if(lod)m.sweep(strip,5);
      else m.curve(strip,7);
      if(!lod){
        m.curve([[.086*bend,-.214,arm*.524,.034,w[1]],[-.134,-.391,arm*.612,.035,w[2]],
          [-.206,-h*.332,arm*.801,.027],[-.167,-h*.51,arm*.841,.021]],6);
        if(t.id==='port_mangrove'){
          m.ellipsoid(.035,-h*.478,arm,.115,.076,.11,i%2?0x615245:0x877265,7,4);
          for(const side of pair)m.group(-.067,-h*.475,arm*.879,side*1.08,()=>lance(m,.037,.088,.128,.067,t.p[2],t.p[3]));
        }
        m.sweep(strip.map(([x,y,z,s])=>[x-.015,y,z+s*.969,.008,w[3]]),4);
      }
    });
  }
}
function floor(m,{r,p,spin,shape,id},lod){
  if(lod)return;
  for(let i=0;i<6;i++){
    const a=i*tau/6+spin;
    m.group(...polar(a,r*((shape==='column'?.362:.384)+.037*Math.sin(a*3)),.021),a,()=>{
      for(let j=-1;j<=1;j++)m.group(0,0,0,j*.771,()=>{
        lance(m,.052,.112,.152,j===0?.142:.088,p[j+1],p[3]);
      });
      m.ellipsoid(.04,.008,-.065,.071,.041,.071,i%2?0x8f8247:0x77644b,6,3);
      if(id==='trumpet_tree'&&i%2===0)m.group(.041,.092,.072,0,()=>floret(m,.125,0xff8bb7,0xfec2ce,0xf69c33,true),1,.771);
    });
  }
}
export function trunk(m,t,lod) {
  if(t.shape==='stilts')return stilts(m,t,lod);
  const base=mast(m,t,lod);
  buttresses(m,t,base,lod);
  if(t.id!=='tree')floor(m,t,lod);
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
  const start=[sway*Math.sin((branchBase-.386)*10),h*branchBase,0];
  const bend=.271+.29*Math.sin(spin+i*7.713);
  const q=polar(a+bend,r*.713,y*.51+start[1]*.49);
  const end=polar(a,r,y);
  const size=t.id==='tree'||t.shape==='paper'?.58:t.shape==='column'?.818:1;
  const limb=[[...start,h*.055*size,w[1]],
    [start[0]+q[0]*.391,start[1]+(y-start[1])*(t.shape==='column'?.12:.254),q[2]*.403,h*.047*size,w[2]],
    [q[0],q[1]+v,q[2],h*.042*size,w[2]],
    [end[0]*.857,end[1]-.129,end[2]*.84,h*.029*size,w[1]],[...end,.029,w[1]]];
  if(lod)m.sweep(limb,5);
  else m.curve(limb,7);
  if(!lod) {
    m.sweep(limb.map(([x,y,z,v],i)=>[x+Math.sin(a)*v*.899,y+.008,z+Math.cos(a)*v*.899,i===4?.003:.01,w[3]]),4);
    for(const d of pair) {
      const c=a+d*.322;
      m.sweep([[q[0],q[1]+v,q[2],.032*size,w[2]],[...polar(c,r*.768,y-.121),.025,w[1]],[...polar(c,r,y+.064),.016]],5);
    }
  }
}
