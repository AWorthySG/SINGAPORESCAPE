import {carriageFor,mantle,jaw} from '../forms/sounder.js';
import {vane,vaneTip} from './vanes.js';
import {guardHair} from '../forms/coat.js';
import { boar } from '../../preview-3d/actors.js';
import { sides, shade, gold,lock } from './shapes.js';
import {rosette as patch,marking} from './contour.js';
import { chitin } from './insects.js';
import { leaf, rosette } from '../field/details.js';

export function stagBeetle(m,p) {
  chitin(m,{...p,key:'kopi_grinder',c:0x73302a});
}

export function wildBoar(m,p){
  const c=p.hurt>.31?0xef9c69:0xa65c3c;
  boar(m,{...p,build:carriageFor(p),held:()=>jaw(m,p,c),backDetail:skin=>{
    mantle(m,p,skin,c);
    guardHair(m,p,skin,c,0xd6a376,{width:1.284,bristle:true});
    if(p.form?.stage==='young')for(const d of sides)for(let i=0;i<3;i++){
      const a=d*(.652+.289*i);
      marking(m,skin,[[-.529,a,.008],[-.447,a,.026],[-.201,a+.046,.019],[.026,a,.027],
        [.186,a-.217,.003]],0xe9b578);
    }
  }});
}

// Overlapping rock slabs are attached directly to the moving skin.
// The raised ridge and chipped flank present different facets in the sun.
function granite(m,skin,c){
  for(let j=-2;j<=2;j++)for(let i=0;i<5;i++){
    const u=.62*j,z=.244-.159*i-.059*(j%2);
    const [x,y,b,dx,dy]=skin(z,u);
    const light=(i+j)%2===0?0xb0badb:0x818cb6;
    const trim=(i+j)%2===0?0x59637f:0x505881;
    const h=.159-.028*Math.abs(j)+.033*Math.cos(i*3.83);
    const peak=[x+h*dx,y+h*dy,b-.137];
    const line=[[z+.109,u],[z+.068,u+.372],[z-.067,u+.387],[z-.19,u+.169],
      [z-.194,u-.162],[z-.079,u-.402],[z+.057,u-.382]].map(([v,a])=>skin(v,a,.006).slice(0,3));
    for(let k=0;k<line.length;k++){
      m.tri(peak,line[k],line[(k+1)%line.length],k<=1?light:k<5?trim:c);
    }
    if(!m.coarse&&j%2===0)m.sweep([[...line[0],.002,0xffcc7b],[...peak,.007,0xffebaa]],3);
  }
}
const stature={
  granite_rusher: {height:.446,stance:.186,headSize:1.153,tilt:.061,armour:true},
  mudbath_boar:   {height:.419,stance:.192,headSize:1.086,tilt:-.204},
  gilded_trotter: {height:.54,stance:.157,headSize:.951,tilt:-.097},
  sweetroot_hog:  {height:.423,stance:.149,headSize:.909,tilt:.043,armour:true,bracePitch:.112},
  coconut_rooter: {height:.471,stance:.16,headSize:1.079,tilt:-.027,bracePitch:.073},
};
export function hog(m,p) {
  const {key}=p;
  const goldie=key==='gilded_trotter',clay=key==='mudbath_boar',coco=key==='coconut_rooter',gem=key==='granite_rusher';
  const c=gem?0x777e96:clay?0x653a31:coco?0x885638:p.c;
  const held=()=>{
    if(gem||goldie||clay)for(const d of sides){
      const col=gem?0x96b8d9:goldie?gold:0x73452d;
      m.sweep([[d*.132,-.111,.164,.073,c],[d*.245,-.046,.187,.051,col],
        [d*(goldie?.367:.296),.099,.149,.036,col],[d*.332,goldie?.314:.182,.043,.001,shade(col,1.379)]],gem?5:8,!gem);
    }
    if(!coco&&key!=='sweetroot_hog')return;
    m.group(.02,-.247,.441,coco?.178:-.079,()=>{
      if(coco){
        m.lathe([[-.137,0,0,0x526c2b],[-.111,.104,.102,0x6e931f],
          [-.017,.142,.139,0xacc52d],[.087,.123,.121,0x97c031],[.124,.073,.078,0x5c7d23],
          [.131,0,0]],12,true,true);
        for(let i=0;i<7;i++){
          const a=i*.8976;
          m.group(0,0,0,a,()=>{
            m.sweep([[0,-.122,.074,.004,0x49771c],[.011,-.032,.144,.006,0x7e9e27],
              [0,.081,.123,.004,0xdbea57],[0,.124,.072,.003,0x92ab3b]],4,true);
          });
        }
      }else{
        m.curve([[-.276,.038,-.036,.001,0x6b3456],[-.176,-.002,-.009,.043,0x7d335e],
          [-.046,-.018,.019,.092,0xac4382],[.062,-.004,.009,.113,0xc84a94],
          [.181,.018,-.006,.056,0x983364],[.239,.082,0,.007,0x843269]],10);
        for(let j=0;j<3;j++)leaf(m,.196,.036,0,.814+j*.868,.12,0x81b231,.987-j*.214);
      }
      leaf(m,-.064,.049,.039,-1.42,.14,0x82b22f,.825);
    });
  };
  const backDetail=skin=>{
    if(gem)return granite(m,skin,c);
    guardHair(m,p,skin,c,0xe9bf9c,{bristle:clay});
    if(clay){
      for(const d of sides)for(let j=0;j<6;j++){
        const a=1.697+.283*Math.cos(j*2.381),z=.157-.12*j;
        const top=skin(z,d*a,.016).slice(0,3),bottom=skin(z-.057,d*(a+.582),.027).slice(0,3);
        const col=j%2?0x985e42:0xab7153;
        m.sweep([[...top,.049,col],[...skin(z-.013,d*(a+.203),.027).slice(0,3),.061,col],
          [...bottom,.022,0x382222],[bottom[0],bottom[1]-.047,bottom[2],.001,col]],6,true);
      }
    }
    if(coco)for(const d of sides)for(let i=0;i<4;i++){
      const [x,y,z]=skin(.176-i*.153,.513*d);
      const rows=[];
      for(let j=0;j<=10;j++){
        const u=j/10,b=.017+.064*Math.sin(Math.PI*u),w=d*(.222+.048*i)*u;
        const h=y-.021+.118*Math.sin(u*3.237)-.082*u;
        rows.push([[x+w-d*b,h,z-.313*u-b*.49],[x+w+d*b,h-.57*b,z-.313*u+.39*b]]);
      }
      vane(m,rows,i%2?0x4c7316:0x89a626,0x3a5212,{camber:.021,axis:[0,1,0],vein:0xa4c447});
    }
    if(coco)for(let i=-2;i<=2;i++){
      const x=.061*i,tone=i%2?0xea8e4b:0xffbe64;
      vaneTip(m,[x,.198,.344],[x*1.141,.37-.015*i*i,.195],[x*1.752,.46-.031*i*i,.016-.035*i],
        [.058,-.021*i,.01],tone,c,[0,.5,.8]);
    }
    if(goldie)for(let j=0;j<3;j++){
      const [x,y,z]=skin(-.016-.183*j,0);
      m.group(x,y+.071,z,0,()=>m.frustum(0,0,0,.108,.107,.038,0xffc223,12),1,.649,.206*j);
    }
    if(key==='verge_boar'){
      const rose=p.form?.habitat;
      rosette(m,0,.308,-.168,rose?.238:.319,0x71a53a,6,.368);
      if(rose)for(const d of sides)for(let i=0;i<3;i++){
        const x=(.07+.063*i)*d;
        vaneTip(m,[x*.319,.211,-.168],[x,.465,-.161],
          [x*1.736,.653-.069*i,-.084],[d*.087,.017,.027],i%2?0xfaa439:0xffe472,0xb95426);
      }
    }
    if(key==='sweetroot_hog')for(let j=0;j<6;j++){
      const z=.167-.097*j,w=1-.101*j,a=.38+.173*Math.sin(j*1.31);
      const [x,y,b]=skin(z,.059);
      lock(m,x,y-.049,b,.047*Math.sin(j),.204*w,-.232*w,.071*w,0x734330,0xf0a65c);
      for(const d of sides){
        const [u,v,k]=skin(z,d*a);
        lock(m,u,v-.017,k,.071*d,.16*w,-.211*w,.053*w,0x9a5831,0xe4ae6d);
      }
    }
    if(coco||goldie||key==='verge_boar')for(let j=-2;j<=2;j++){
      const x=.069*j,h=.293-.017*j*j;
      m.curve([[x*.722,h-.145,.296,.041,c],[x,h,.241,.057,coco?0xaa6335:gold],
        [x*1.31,h+.093,.115,.037,coco?0xeb9d53:0xffdd8b],[x*1.659,h+.066,.006,.001]],8);
    }
    for(const d of sides){
      if(key==='sweetroot_hog')for(let j=-1;j<=1;j++){
        const z=-.117+j*.149;
        marking(m,skin,[[z,.019*d,.015],[z+.041,.644*d,.028],
          [z+.031,1.128*d,.037],[z-.011,1.747*d,.003]],0xe9ab6a);
      }
      if(clay)for(let i=0;i<5;i++)
        patch(m,skin,.068-i*.111,d*(1.219+.228*Math.sin(i*2.871)),.068,.317,0x4c2c23);
      if(goldie)for(let j=0;j<4;j++){
        const col=gold;
        const [x,y,z]=skin(.123-j*.131,.673*d);
        m.group(x,y,z,0,()=>m.frustum(0,.052,0,.081,.002,.286,col,6),1,-.863,-d*.316);
      }
    }
  };
  const form={...p.form,mane:goldie?1.026:coco?.723:clay?.541:.83,
    reach:goldie?1.438:gem?1.279:coco?.684:clay?.823:key==='sweetroot_hog'?.244:.978};
  boar(m,{...p,form,build:stature[key],furColour:c,maneColour:goldie?gold:shade(c,.64),backDetail,held});
}
