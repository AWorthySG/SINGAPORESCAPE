import {lance,pair,polar,tau} from '../../../preview-3d/models/groves/foliage.js';

export const light=0xfff8cc;
export const dark=0x1c172f;
export function glint(m,x,y,z,r,c=light){
  for(const d of pair) {
    m.tri([x,y-r,z],[x+.122*d*r,y,z],[x,y+r,z],c);
    m.tri([x-.691*r,y,z],[x,y+.139*d*r,z],[x+.691*r,y,z],c);
  }
}
export function crack(m,vein,colour,r=.008){
  for(let i=1;i<vein.length;i++)m.rod(...vein[i-1],...vein[i],r,colour,4);
}
export function flecks(m,p,n,r,h,seed){
  for(let j=0;j<n;j++){
    const a=j*2.415+seed,b=Math.sin(4.84*j+seed);
    const [x,y,z]=polar(a,r*(.87-.153*b),h+b*.052);
    const rad=(1+.35*b)*.024;
    m.group(x,y,z,a,()=>{
      m.tri([-rad,0,0],[0,rad*.893,.011],[rad,rad*.162,0],p[4]);
      m.tri([rad,rad*.162,0],[0,-rad*.47,.011],[-rad,0,0],p[3]);
    });
  }
}

export function stone(m,w,h,d,p,seed,layer=0,chipped=false){
  // Offset successive rings and split each facet on a different diagonal.
  const n=chipped?8:6;
  const pt=(i,level)=>{
    const a=(i%n)*tau/n;
    const rock=Math.sin(13.832*seed+a*5),f=Math.cos(a*2+seed*35);
    const r=[.79,.99,.815,.476][level]*(1+.113*rock+.062*f);
    const yaw=a+.4*seed+.063*level;
    const pitch=layer*Math.sin(yaw);
    return [w*(Math.sin(yaw)*r+level*.046),h*([0,.292,.746,.969][level]+
      (level===0?0:(.085*f-.051*rock+pitch)*(level===3?.64:1))),d*(Math.cos(yaw)*r-level*.027)];
  };
  const tip=[w*.217,h*1.018,d*-.221];
  for(let i=0;i<n;i++){
    for(let j=0;j<3;j++){
      const k=(i+Math.round(seed*11))%4;
      const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),e=pt(i,j+1);
      const u=p[j+(k===1||k===2?1:0)],v=p[j+(k===3||k===1?1:0)];
      if((k+j)%2){m.tri(a,b,e,u);m.tri(e,b,c,v);}
      else {m.tri(a,b,c,v);m.tri(a,c,e,u);}
    }
    m.tri(pt(i,3),pt(i+1,3),tip,p[i%3===0?4:3]);
  }
}

export function toe(m,t,lod,empty){
  const {base:b,pigment:p,turn,form}=t;
  const grass=/slice|prism|tablet/.test(form)||t.id==='perak_china_clay';
  stone(m,.568,empty?.19:.164,.451,b,turn,.09,true);
  const n=lod?5:11;
  for(let i=0;i<n;i++){
    const a=i*2.4+turn*.91,f=Math.sin(i*14.147+turn*7.11);
    const r=.116+f*.043;
    const point=polar(a,.465+f*.034,.006);
    point[2]*=.832;
    m.group(...point,a,()=>{
      stone(m,r*1.216,r*(empty?.648:.992),r,i%4===2&&!empty?p:b,turn+i*.692,.087);
      if(!lod) {
        stoneAt(m,[r*.39,.003,r*1.12],.027,.048,.042,b,a);
        if(grass&&i%4===0)for(let j=-2;j<=2;j++)m.group(r,.017,0,j*.403,()=>{
          const col=j%2===0?0x488749:0xa3c035;
          lance(m,.024,.102,.101,.169-.045*Math.abs(j),col,j%2===0?0xbac336:0xe3d85c);
        },1,0,j*.164);
      }
    });
  }
}
export function stoneAt(m,point,r,h,d,p,s){
  m.group(...point,s,()=>stone(m,r,h,d,p,s,.139));
}

export function trough(m,t,lod){
  const {h,base,turn,pigment:p,finish}=t;
  const layers=finish==='steps'?4:finish==='plates'?5:3;
  const dy=h/layers;
  const split=finish==='plates'||finish==='fissile';
  stone(m,.396,h*.646,.302,base,turn+.718,.028,true);
  for(let j=0;j<layers;j++){
    const s=1-.142*j;
    const colours=j===0?base:j%2===0?base.map((c,k)=>k<2?c:p[k]):p;
    const tilt=split?.182:finish==='ironstone'?-.101:-.047;
    m.group(Math.sin(j*2.315+turn)*.059,dy*(j+.217),.048-j*.035,turn+.167*j,()=>{
      stone(m,.59*s,dy*1.218,.439*s,colours,turn+.33*j,.084,true);
    },1,-.142,tilt);
    if(!lod&&finish==='freckle')flecks(m,p,12,.454*s,dy*(j+.812),turn+j);
  }
  if(t.id==='ochre_clay_bank'||t.id==='bintan_laterite'){
    const plinth=t.id==='bintan_laterite';
    for(let i=0;i<6;i++){
      const a=i*tau/6+turn;
      m.group(...polar(a,.338,.084),a,()=>{
        for(let j=0;j<(plinth?3:1);j++){
          const w=.279-j*.03;
          m.block(0,j*.132,0,w,.16,w,base[2],.029);
          m.block(0,j*.132+.021,0,w+.013,.046,w+.016,p[3],.009);
        }
      },1,.227,-.211);
    }
  }
  if(finish==='salt'){
    m.ellipsoid(0,.021,.217,.48,.01,.289,0x4692a3,16,4);
    for(let j=-5;j<=5;j++) {
      const x=j*.089;
      const point=[x,.213+.026*Math.cos(j),.424-.276*x*x];
      m.ellipsoid(...point,.056,.046,.061,j%2===1?p[3]:p[4],7,4);
      if(j%3===0)m.ellipsoid(x,.279,point[2],.033,.042,.043,light,6,4);
    }
  }
  if(finish==='nuggets'||finish==='flour'||finish==='fissile'){
    for(let i=0;i<5;i++) {
      const a=turn+i*2.413;
      stoneAt(m,polar(a,.362,.167),.176,.158,.104,p,a);
    }
  }
}

export function oreBand(m,t,lod) {
  const {pigment:p,base:b,h,turn:s,finish:f}=t;
  const pocket=f==='pocket',beads=f==='pips',blade=f==='blade',wet=f==='shimmer';
  const strip=beads?.098:pocket?.198:blade?.169:.135;
  const lean=beads?.181:pocket?.327:f==='terraces'?.168:f==='fork'?.447:.248;
  const onyx=t.id==='obsidian_vein';
  m.group(0,0,0,s*.585-.343,()=>{
    // Both ends of the diagonally exposed bed descend into the talus.
    // The three broken ridges interlock around the host rock.
    stone(m,.572,h*.992,.467,b,s,.196,true);
    stoneAt(m,[-.188,.04,.129],.352,h*.662,.364,b,s+.415);
    stoneAt(m,[.214,.035,-.016],.382,h*.753,.371,b,s*3.179);
    const runs=lod?2:3;
    for(let j=0;j<runs;j++){
      const u=j*.891;
      const z=[.362,-.097,-.357][j];
      const y=h*[.421,.842,.405][j];
      const n=beads?7:j===0?6:4;
      const colour=wet&&j%2===0?[p[0],p[1],0x92d5ed,p[3],0xffefc9]:p;
      m.group(0,y,z,u*.066,()=>{
        if(!beads){
          m.group(0,0,0,0,()=>stone(m,j===1?.427:.51,strip*.794,.181,colour,s+.076*j,.07,true),1,0,lean*.86);
        }
        for(let i=0;i<n;i++){
          const x=(i-(n-1)/2)*(j===1?.742:.862)/n;
          const dx=(i%2===0?.033:-.018);
          const l=i*1.16+s;
          const ry=lean*x-.176*x*x+.013*Math.sin(l*12.11);
          const dz=dx+.064-.396*x*x;
          if(f==='patina'&&i%2===0)m.ellipsoid(x,ry-.017,dz+.051,.107,.062,.064,0x2da09a,7,4);
          if(beads||pocket){
            m.group(x,ry+.029,dz+.039,l,()=>stone(m,.098,pocket?.214:.116,.105,p,l,.182),1,x*1.2,-x);
          }else if(blade||f==='terraces'||f==='scroll'){
            const w=onyx?.091:blade?.16:.136;
            m.group(x,ry,dz,l*.046,()=>stone(m,w,strip*(onyx?1.492:.831+.202*Math.sin(l)),.099,p,l,.255),1,.298,onyx?-.508:-.188+x*.58);
          }else{
            const r=f==='nuggets'?.133:.112;
            stoneAt(m,[x,ry,dz+.011],r,strip*.926,.117,p,l);
            if(!lod&&f==='holes')for(let k=0;k<3;k++) {
              const size=.014+.004*k;
              m.ellipsoid(x-.041+k*.036,ry+.093,dz+.084,.018,size,.015,b[1],6,3);
            }
          }
          if(!lod&&i%3===1&&f!=='holes')glint(m,x,ry+.101,dz+.151,.046);
        }
      });
    }
    if(f==='fork'){
      crack(m,[[-.311,.185,.393],[-.185,.244,.446],[-.042,.369,.441],[.071,.444,.408]],p[4],.027);
    }
    if(f==='scroll')for(const d of pair){
      const spiral=[];
      for(let j=0;j<18;j++){
        const v=j*.491,r=.081-j*.004;
        spiral.push([r*Math.cos(v),r*Math.sin(v),.004]);
      }
      m.group(d*.274,.332-.124*d,.361,d*.488,()=>{
        m.rod(0,0,-.084,0,0,.006,.104,b[2],12);
        crack(m,spiral,b[4],.009);
      });
    }
  });
}
