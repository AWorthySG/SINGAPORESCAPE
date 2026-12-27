import {lance} from '../../preview-3d/models/groves/foliage.js';
import {leaf,shade,tau,sides,jade,lime,pearl,pink,wood,red,gold,jute,cedar,blossom} from './details.js';

import { blade } from '../../preview-3d/botany.js';
import { mix } from '../../preview-3d/carpentry.js';
import { rind } from './rinds.js';
import { panicle,pandanus } from './nursery.js';

export function blades(m,x,y,z,r,slope,c,count,lod,breadth=.261,phase=0){
  const n=lod?Math.min(count,5):count;
  const dark=shade(c,.57),light=shade(c,1.157);
  for(let i=0;i<n;i++){
    const a=phase+i*tau/n+.113*Math.sin(i*3.27+phase),q=.923+.122*Math.cos(i*6.728+phase);
    const h=r*((slope>1?.277:.309)+.064*(i%3)),end=slope*r*q;
    m.group(x,y,z,a,()=>{
      const col=i%3===0?light:i%3===1?c:dark;
      if(lod)lance(m,r*breadth,h,r*q,end,col,i%2?c:light);
      else {
        const top=mix(light,0xffef87,.205+(i%2)*.081);
        blade(m,r*breadth,h,r*q,end,shade(col,.756),top,.153*r*Math.cos(a*2.261),
          r<.186?4:6,r>.184&&(i%2===0||breadth>.284));
      }
    });
  }
}
function grass(m,p,lod,ripe){
  const {c,detail:k,form}=p;
  const fruit=form==='pineapple',grain=form==='grain';
  const chest=k==='chestnut',mint=k==='mint',reed=k==='white';
  const green=k==='shell'?0x698b1f:k==='rice'&&c>0xdfffff?0x4597a1:0x5b9726;
  blades(m,0,.018,0,.493,grain?.591:.242,green,12,lod,fruit?.125:.148);
  if(!fruit&&!grain){
    blades(m,0,.012,0,.372,k==='pandan'?1.241:1.634,mint?0x92ba32:0x89ba22,10,lod,.168,.411);
    if(ripe&&mint)blades(m,0,.171,0,.376,.033,0x8ac232,8,lod,.368,.916);
    for(let i=-1;i<=1;i++){
      if(ripe&&chest)m.ellipsoid(i*.201,.089,i%2?.18:.298,.101,.108,.096,c,8,5);
      if(ripe&&k==='shell')m.ellipsoid(i*.113,.054,.369,.096,.053,.067,i%2?0x7e858f:0x4965a1,7,4);
      if(reed)m.rod(.093*i,0,.067,.132*i,.261,.111,.039,jute,6);
    }
    return;
  }
  const n=grain?5:k==='pair'?2:3;
  for(let j=0;j<n;j++){
    const a=j*2.4,r=grain?.221:.21,x=r*Math.sin(a+.964),z=r*Math.cos(a+.964);
    m.group(x,.023,z,a,()=>{
      const h=grain?.482+.107*(j%2):.301-(j%2)*.052;
      blades(m,0,0,0,.309,1.234,green,7,lod,.176);
      if(!ripe)return;
      if(fruit){
        m.group(0,h,0,a,()=>rind(m,.112,.193,.114,c,'pineapple',lod));
        blades(m,0,h+.118,0,.127,1.14,lime,7,lod,.19);
      }else{
        if(k==='corn'||k==='sesame')m.rod(0,0,0,0,h,0,.011,green,5);
        if(k==='corn'){
          m.ellipsoid(0,h-.111,0,.077,.189,.072,c,9,5);
          if(!lod)for(let i=0;i<5;i++)m.frustum(0,h-.203+.044*i,0,.079,.076,.01,shade(c,1.19),9);
        }else if(k==='sesame'){
          for(let i=0;i<4;i++)leaf(m,0,.156+.072*i,0,2.4*i,.132,green,.793);
          blossom(m,0,h,0,.064,j%2?pearl:pink);
        }else{
          panicle(m,h,.23+.054*(j%2),c,green,lod);
        }
      }
    });
  }
}
function vine(m,p,lod,ripe){
  const pea=p.detail==='pea';
  for(const d of sides){
    m.rod(.321*d,0,-.044,.321*d,.716,-.044,.027,wood,6);
    m.rod(-.363,.388+.226*d,-.044,.363,.388+.226*d,-.044,.026,0xdf9f49,6);
    m.sweep([[d*.226,.009,.021,.036,jade],[d*.362,.297,.043,.023],[d*.262,.481,.071,.018],[0,.681,0,.012]],5);
  }
  for(let i=0;i<(lod?6:12);i++){
    const x=.294*Math.cos(i*2.416),y=.153+i*.047*(lod?2:1);
    m.group(x,y,.032,i%2?.62:-.611,()=>{
      blade(m,.113,.075,.224,-.101,0x3b7d25,lime,.036,6,!lod);
      if(ripe&&i%3===0&&p.detail!=='sireh')blossom(m,0,.052,.146,.109,p.c,pea?0xe6da52:gold);
    });
  }
}
function roots(m,p,lod,ripe){
  const {c,detail:k}=p,ginger=k==='ginger'||k==='fork',small=k==='peanut',fire=k==='fire';
  const green=k==='yam'?0x749527:k==='taro'?0x348741:fire?0x7b2543:0x77a727;
  if(ripe)for(let i=0;i<(small?8:5);i++){
    const a=i*2.4;
    m.group(0,0,0,a,()=>{
      if(ginger){
        m.sweep([[0,.206,.016,.079,c],[.026,.099,.128,.068],[.069,.087,.215,.038],[-.011,.042,.367,.026],[.067,.013,.421,.006]],7);
        if(!lod)m.rod(.031,.079,.257,-.12,.046,.339,.016,jute,5);
      }else{
        const r=small?.068:.129;
        m.ellipsoid(0,.069,.241,r,r,.19,c,8,5);
        if(small)m.ellipsoid(0,.071,.351,r,r,.076,jute,7,4);
        else if(k==='taro'&&!lod)for(let j=0;j<3;j++)m.rod(-.021,.193,.184+j*.041,.072,.176,.216+j*.041,.01,pearl,5);
      }
    });
  }
  m.frustum(0,.144,0,.045,.031,.272,green,6);
  blades(m,0,.262,0,.419,-.18,green,k==='fork'?14:8,lod,k==='fork'?.129:.361);
  blades(m,0,.311,0,.269,.459,shade(green,1.16),7,lod,.327,.54);
  if(ripe&&small)for(let i=0;i<3;i++)blossom(m,i*.162-.161,.385,.206,.069,gold);
  if(ripe&&k==='ginger')for(const d of sides)m.ellipsoid(.064*d,.518,.044,.046,.054,.046,red,7,4);
  if(ripe&&k==='yam'){
    m.ellipsoid(.169,.124,.292,.145,.154,.087,shade(c,.784),9,6);
    m.ellipsoid(.165,.133,.319,.134,.141,.08,shade(c,1.27),9,6);
  }
}
function blooms(m,p,lod,ripe){
  const {form,detail:k,c}=p,lotus=form==='lotus',torch=form==='torch';
  const green=k==='night'?0x286067:k==='broad'?0x454d30:k==='jasmine'?0x198054:0x48852e;
  const low=k==='creeper'||k==='small';
  blades(m,0,.024,0,.489,.037,green,11,lod,.312);
  blades(m,0,.094,0,.361,.284,shade(green,1.163),9,lod,.357,.45);
  if(lotus){
    for(let i=0;i<6;i++){
      const a=i*2.4;
      m.ellipsoid(.278*Math.sin(a),.061+i*.018,.266*Math.cos(a),.21,.038,.193,i%2?green:shade(green,1.21),9,4);
    }
  }
  const n=torch&&k==='heart'?1:lotus||torch||k==='lily'||k==='bell'?3:low?7:5;
  for(let i=0;i<n;i++){
    const a=i*2.417,d=i===0?0:n===3?.277:.271+i%2*.05;
    const x=d*Math.sin(a),z=d*Math.cos(a),h=(low?.214:lotus?.233:torch?.286:.349)-.044*(i%3)+(i?0:.119);
    m.rod(.39*x,.014,.39*z,x,h,z,.022,green,6);
    if(!lotus)blades(m,x,.413*h,z,.232,.619,green,5,lod,.289,a);
    else if(!lod)m.ellipsoid(x,h-.096,z,.204,.046,.176,green,9,4);
    if(!ripe)continue;
    m.group(x,h,z,.247*Math.sin(a),()=>{
      if(torch||lotus||k==='lily'){
        const r=n===1?.301:i===0?.261:.207;
        if(torch){
          for(let j=0;j<4;j++){
            blades(m,0,j*r*.207,0,r*(1-.221*j),.771+.402*j,c,6,lod,.317,j*.442);
          }
        }else {
          blades(m,0,0,0,r,.382,c,8,lod,.338);
          blades(m,0,.041,0,r*.719,.718,shade(c,1.371),7,lod,.358,.48);
          m.ellipsoid(0,.116,0,r*.337,.058,r*.364,gold,8,4);
        }
      }else{
        const r=k==='small'?.084:low?.095:k==='jasmine'?.125:.164;
        blossom(m,0,0,0,r,c,k==='star'?0x6f3157:k==='orchid'?0xdb3164:gold,k==='blue'||k==='rose'?8:5);
        if(k==='rose')blossom(m,0,0,r*.33,r*.596,shade(c,.84),pink,6);
        if(!lod&&k==='whisker')for(let j=0;j<4;j++)m.rod(0,0,0,.112*Math.sin(j),.19,.036*j,.006,pearl,4);
      }
    },1,lotus?.284:torch?.086:-.308);
  }
  if(k==='vanilla')for(const d of sides)m.rod(.153*d,.278,-.281,.044*d,.566,-.281,.039,wood,6);
}
function clump(m,p,lod,ripe){
  const {form,c,detail:k}=p;
  if(form==='cane'){
    const n=k==='pair'?2:5;
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*.126,h=.143+.043*(i%2);
      for(let j=0;j<4;j++){
        m.frustum(x,(j+.5)*h,0,.056,.055,h,c,7);
        m.frustum(x,(j+1)*h,0,.066,.063,.026,jute,7);
      }
      if(ripe)blades(m,x,h*3,0,.234,.29,jade,6,lod,.17);
    }
    blades(m,0,.037,0,.477,.56,lime,10,lod,.18);
  }else if(form==='fern'){
    blades(m,0,0,0,.436,.272,0x579611,10,lod);
    if(!ripe)return;
    for(let i=0;i<(lod?4:7);i++){
      m.group(0,0,0,2.4*i,()=>{
        const col=k==='resin'?jade:c,row=[];
        for(let j=0;j<7;j++) {
          const u=j/6,a=u*2.79;
          const y=.566*Math.sin(a*.81),z=.192-.206*Math.cos(a);
          row.push([0,y,z,.012,col]);
          if(j%2&&!lod)for(const d of sides)leaf(m,0,y,z,d*1.251,.161,shade(col,1.147),.548);
        }
        m.sweep(row,5);
        if(k==='resin')m.ellipsoid(0,.24,.346,.058,.121,.077,c,8,4);
      },1-.11*(i%3));
    }
  }else if(form==='spice'){
    blades(m,0,.112,0,.451,.542,0x508620,11,lod);
    for(let i=0;i<4;i++) {
      const x=.233*Math.sin(i*2.41),z=.24*Math.cos(i*2.41),y=.358+.131*(i%2);
      m.rod(0,0,0,x,y,z,.034,wood);
      if(!ripe)continue;
      m.group(x,y,z,0,()=>{
        for(let j=0;j<8;j++)m.group(0,0,0,0,()=>{
          m.sweep([[0,0,0,.023,0x8e461e],[0,.085,.022,.033,c],[0,.154,.05,.003,0xd9863c]],5);
        },1,0,.7854*j);
      },1,-.434);
      if(!i&&k==='star')blossom(m,-.178,.434,.154,.11,0xa16ddb);
    }
    if(k==='cinnamon')for(let i=0;i<3;i++)m.rod(.137,.223,-.128+.074*i,.329,.593,-.151+.076*i,.039,cedar,7);
  }else {
    const g=k==='silver'?0x9fab70:shade(c,.817);
    blades(m,0,.227,0,.326,.111,g,9,lod,.318);
    for(let i=0;i<6;i++){
      const a=i*2.41,x=i?.24*Math.sin(a):0,z=i?.238*Math.cos(a):0;
      blades(m,x,.067+(i%3)*.062,z,.272,.316,g,7,lod,.351,a);
      if(k==='lavender'&&ripe&&i%2)for(let j=0;j<5;j++)m.ellipsoid(x,.319+j*.055,z,.053-j*.003,.041,.049-j*.003,j%2?0x9860cb:0xc199ed,6,4);
    }
  }
}
export function sprays(m,p,lod,ripe){
  const draw={pandanus,grass,grain:grass,pineapple:grass,vine,root:roots,torch:blooms,lotus:blooms,blossom:blooms}[p.form]||clump;
  draw(m,p,lod,ripe);
}
