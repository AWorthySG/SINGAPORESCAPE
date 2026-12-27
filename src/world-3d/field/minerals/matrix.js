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

