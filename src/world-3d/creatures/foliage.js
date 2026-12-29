// Petal and leaf surfaces are thin along their edges. A raised midrib
// and branching veins catch light as the creature turns or folds them.
import {vane} from './vanes.js';
import {shade,sides} from './shapes.js';

export function blade(m,length,width,fall,c,curl=0,heart=false,vein=shade(c,1.39)){
  const shape=heart?[.112,.771,.943,1,.971,.859,.605,.038]:[.04,.431,.828,1,.911,.668,.332,.012];
  const rows=shape.map((r,i)=>{
    const u=i/(shape.length-1);
    const y=length*((heart?.198:.256)*Math.sin(u*3.172)-u*u*fall);
    return sides.map(d=>[d*r*width+curl*u*u,y+curl*d*r*.37,
      length*(u-(heart?.094:.044)*r)+.13*curl*d]);
  });
  const at=vane(m,rows,c,shade(c,.687),{axis:[0,1,0],camber:width*.43,vein});
  if(!m.coarse&&width>.078){
    const row=[];
    for(let j=0;j<=7;j++) row.push([...at(j/7,.498,.004),(.063-.006*j)*width,vein]);
    m.sweep(row,4);
    for(const d of sides)for(let j=1;j<=3;j++){
      const v=.191*j;
      m.sweep([[...at(v,.5,.005),width*.036,vein],[...at(v+.08,.5+d*.24,.005),width*.019,vein],
        [...at(v+.193,.5+d*.424,.004),.001,shade(c,1.221)]],4);
    }
  }
}

export function whorl(m,n,radius,spread,c,tilt,fall,wave=0,heart=false){
  for(let j=0;j<n;j++){
    const h=.068*Math.sin(3.623*j);
    m.group(0,0,0,j*6.283/n,()=>{
      blade(m,radius*(1+h),spread,fall+.028*(j%3),j%2?c:shade(c,1.135),h*.731,heart);
    },1,-tilt+h+wave*(.6+.4*(j%2)),.138*Math.cos(j*3.64));
  }
}

// The peristome folds back into the throat. The lid rotates about
// the hinge at the rear, keeping its ribs attached as the jaws close.
export function trap(m,rim,skin,deep,angle,toothed=false,cap=1){
  const h=toothed?.373:.391,z=toothed?.245:.251;
  const count=m.coarse?20:40;
  const round=(a,rise=0,r=.267)=>[Math.sin(a)*r,h+.017*Math.sin(a*5)+rise,Math.cos(a)*r*.944];
  const lip=[];
  for(let i=0;i<=count;i++){
    const a=i*2*Math.PI/count;
    lip.push([...round(a),.034+.004*Math.cos(a*7),i%2?rim:shade(rim,1.15)]);
    if(i<count&&!m.coarse&&i%2===0)
      m.curve([[...round(a,-.012,.301),.003,skin],[...round(a,.024,.296),.006,rim],
        [...round(a,.039,.267),.007,shade(rim,1.266)],[...round(a,.029,.241),.004,rim],
        [...round(a,.0,.228),.002,deep]],5);
    if(toothed&&i<count&&i%(m.coarse?2:4)===0)
      m.curve([[...round(a,-.017,.229),.031,0xf0b06a],[...round(a,.039,.221),.018,0xffffdc],
        [...round(a,.092,.19),.001,0xfff8c8]],6);
  }
  m.sweep(lip,m.coarse?6:9,true);
  m.curve([[0,h-.209,-.151,.029,0x3a7134],[0,h-.103,-.256,.025,0x528e2c],
    [0,h+.02,-z,.031,0x6a9632],[0,h+.04,-.216,.011,skin]],8);
  m.group(0,h+.038,-z,0,()=>{
    const rows=[];
    const widths=[.047,.147,.211,.265,.276,.274,.242,.179,.1,.006];
    for(let i=0;i<widths.length;i++){
      const u=i/9;
      rows.push(sides.map(d=>[d*widths[i]*(1+(cap-1)*Math.sin(Math.PI*u)),.029*Math.sin(u*4.146)+.03*u*u,
        .538*u*(1+(cap-1)*.766)+(toothed?.017:.003)*Math.sin(6.23*u+d)]));
    }
    const point=vane(m,rows,skin,rim,{axis:[0,1,0],camber:toothed?.131:.115,vein:shade(skin,1.21)});
    for(let j=-2;j<=2;j++){
      const f=.499+.211*j;
      const rail=[];
      for(let i=0;i<=9;i++)rail.push([...point(i/9,f,.002),.004+.005*Math.sin(i*.325),j%2?rim:shade(skin,1.4)]);
      m.sweep(rail,5);
      if(toothed){
        const v=.921-.091*Math.abs(j),a=point(v,f);
        m.curve([[...a,.027,0xe1c985],[a[0]*.991,a[1]-.037,a[2],.02,0xffffe5],
          [a[0]*.866,a[1]-.107,a[2]-.044,.002,0xfff2ce]],6);
      }
    }
  },1,angle);
}
