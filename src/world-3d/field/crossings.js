import { boulder,pebble } from '../../preview-3d/strata.js';
import { crown,frill } from '../../preview-3d/models/groves/foliage.js';
import { finish as F,surface } from '../../preview-3d/surfaces.js';
import { mix } from '../../preview-3d/carpentry.js';
import { wood,cedar,teak,slate,silver,ink,pearl,gold,jade,jute,pink,
  tau,sides,loop,rosette,blossom } from './details.js';

const foliage=[0x143829,0x2e6323,0x59922b,0x97bf29,0xcfe139];
const rock=[0x282130,0x44313a,0x74534a,0x986f59,0xba8d67];
export function verge(m,x,z,lod){
  rosette(m,x,.017,z,.172,0x6e9924,lod?4:7,.487);
  pebble(m,x-.026,.01,z+.082,.093,.111,.073,0x978272,2*x+z);
}

export function post(m,x,z,h,lod){
  m.group(x,0,z,0,()=>{
    surface(m,F.bark,()=>m.lathe([[0,.099,.1,teak],[.099,.091,.089,wood],[h-.25,.072,.072,cedar],
      [h-.023,.078,.077,wood],[h,.074,.073,cedar],[h+.008,.062,.062,jute],
      [h+.008,.043,.042,wood],[h+.009,.035,.036,jute],[h+.01,0,0,jute]],lod?7:11,true));
    if(lod)m.frustum(0,h-.12,0,.091,.091,.061,jute,8);
    else{
      const row=Array.from({length:35},(_,i)=>{
        const a=i*tau/11;
        return [.077*Math.sin(a),h-.174+i*.003,.076*Math.cos(a),.018,i%2?jute:0xe6a767];
      });
      surface(m,F.cane,()=>m.sweep(row,5,true));
      for(let j=0;j<4;j++)m.group(0,0,0,j*1.57,()=>{
        m.sweep([[0,.044,.097,.004,teak],[.019,h*.34,.081,.008,teak],[.006,h-.144,.075,.003,wood]],4);
      });
    }
  });
  verge(m,x,z,lod);
}

export function cluster(m,x,y,z,r,lod,flowers=false){
  m.group(x,y,z,0,()=>{
    crown(m,foliage,r*.91,(flowers?.261:.431)*r,x+y,lod);
    for(let i=0;i<(lod?4:7);i++){
      const a=i*2.4,u=r*.611*Math.sin(a),v=r*.613*Math.cos(a);
      m.group(u,r*(.103+i%2*.152),v,a,()=>{
        frill(m,foliage,.554*r,lod?5:7,-.467,a);
        if(flowers&&!lod)blossom(m,0,r*.104,r*.294,r*.189,i%2?pink:0xff9954);
      });
    }
    if(!lod)m.group(0,r*.327,0,y,()=>frill(m,foliage,.669*r,8,-.314,x,true));
  });
}

// The steel crown flares from a planted shaft. Opposed spirals make the
// lattice catch light from the rear as the player follows the stair.
export function sky(m,x,h,r,lod){
  m.group(x,0,0,0,()=>{
    const n=lod?6:11;
    m.lathe([[0,.49*r,.49*r,0x492649],[.132*h,.362*r,.362*r,0x84264e],
      [.536*h,.219*r,.219*r,0x682844],[.754*h,.337*r,.337*r,0x8f3046],
      [.809*h,.341*r,.341*r,0x712d53]],n,true,true);
    surface(m,F.zinc,()=>{
      for(let i=0;i<n;i++)for(const d of lod?[1]:sides){
        const row=Array.from({length:8},(_,j)=>{
          const t=j/7,b=i*tau/n+d*.661*t,q=(.285+1.273*(t-.357)**2+.181*t**3)*r;
          return [q*Math.sin(b),t*h*.939,q*Math.cos(b),d>0?.014:.009,t<.47?0x8c2a5e:i%2?0xf46489:0xcb295c];
        });
        m.sweep(row,4,true);
      }
      for(const t of [.802,.946])m.group(0,t*h,0,0,()=>{
        const w=r*(t>.9?.951:.603);
        loop(m,0,0,0,w,w,.021,0xbb3472,n*2);
      },1,1.571);
    });
    if(!lod)for(let j=0;j<14;j++){
      const a=j*2.4;
      rosette(m,r*.312*Math.sin(a),(.129+.042*j)*h,r*.312*Math.cos(a),.059,jade,4,.515);
    }
    cluster(m,0,h-.01,0,r,lod,true);
  });
  verge(m,x,.03,lod);
}

export function crag(m,w,h,d,seed,lod,layer=0){
  boulder(m,w,h,d,rock,seed,.179,true);
  m.group(.007,h*.863,0,.069,()=>{
    const moss=layer===1;
    const p=moss?[0x593e2e,0x976038,0xa28143,0x859328,0xaecc35]:
      [0x553f36,0x956c42,0xb88c58,0xeab778,0xf8ca8c];
    boulder(m,w*.891,h*.156,d*.87,p,seed,.211);
  });
  if(!lod)for(let j=0;j<2;j++){
    const a=seed+j;
    pebble(m,w*.791*Math.sin(a),.007,d*.853*Math.cos(a),w*.262,.089,d*.251,0x8d7668,j+a);
  }
}

export function links(m,lod){
  for(const d of sides){
    m.rod(.281*d,.879,.057,.284*d,.163,.057,.016,ink,5);
    for(let i=0;i<11;i++){
      const y=.124+i*.08,x=d*(.252+.036*Math.cos(y*tau));
      m.group(x,y,.029,.176+(i%2)*1.247,()=>{
        loop(m,0,0,0,.042,.063,.016,i%2?slate:silver,lod?6:9);
      });
    }
    m.rod(.396*d,.927,0,.277*d,.94,.066,.041,slate,7);
  }
  if(lod){
    for(let i=0;i<4;i++)m.rod(-.24,.199+i*.18,.035,.24,.199+i*.18,.035,.024,silver,6);
  }else for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
    const y=.198+i*.18-.048*(1-j*j*.25);
    m.group(j*.095,y,.048,0,
      ()=>loop(m,0,0,0,.074,.038,.017,i%2?slate:0x9197ae,9),1,j%2?1.17:.177,.169*j);
  }
}

export function arc(m,x0,x1,z,y,h,r,col,lod) {
  const n=lod?5:14;
  surface(m,F.cane,()=>{
    m.sweep(Array.from({length:n+1},(_,i)=>{
      const t=i/n;
      return [x0+(x1-x0)*t,y-h*4*t*(1-t),z,r,i%2?mix(col,pearl,.187):col];
    }),lod?5:7,true);
  });
}
export function footboard(m,x,y,z,angle,len,w,c,lod){
  m.group(x,y,z,0,()=>{
    m.block(0,0,0,w,.059,len,c,.01);
    if(!lod)for(const d of sides){
      m.rod(w*.142*d,.024,len*.39*d,w*.113*d,.025,-len*.273*d,.006,wood,4);
      m.frustum(0,.033,len*.385*d,.012,.012,.007,slate,6);
      m.rod(0,-.029,len*.401*d,0,.029,len*.408*d,.019,jute,6);
    }
  },1,0,angle);
}
export function fabric(m,x,y,col,j,lod){
  const t=j*.65;
  const p=(u,v)=>[x+.132*u,y+.023*Math.sin(t+v*8)+.019*Math.sin(3.5*u),v*.361];
  const n=lod?3:8;
  surface(m,F.cloth,()=>{
    for(let i=0;i<n;i++){
      const v=i/n-.5;
      m.quad(p(-.5,v),p(.5,v),p(.5,v+1/n),p(-.5,v+1/n),i%3?col:mix(col,pearl,.192));
      if(!lod)m.rod(...p(.449,v),...p(.449,v+1/n),.006,mix(col,pearl,.6),4);
    }
    for(const d of sides)m.rod(...p(-.54,.5*d),...p(.54,.5*d),.018,gold,6);
  });
}
