import {guardHair} from '../forms/coat.js';
import { boar } from '../../preview-3d/actors.js';
import { sides, shade, gold } from './shapes.js';
import {rosette as patch,marking} from './contour.js';
import { chitin } from './insects.js';
import { leaf, rosette } from '../field/details.js';

export function stagBeetle(m,p) {
  chitin(m,{...p,key:'kopi_grinder',c:0x73302a});
  const q=.246+.193*p.hit;
  for(const d of sides) m.sweep([[d*.091,.359,q+.042,.061,0x793229],[d*.187,.474,q+.167,.057,0x8a3820],
    [d*.184,.633,q+.153,.047,0x63281f],[d*(.067-p.hit*.061),.732,q+.193,.003,0x48242b]],7);
}

export function wildBoar(m,p){
  const c=p.hurt>.31?0xef9c69:0xa65c3c;
  boar(m,{...p,backDetail:skin=>{
    guardHair(m,p,skin,c,0xd6a376,{width:1.284,bristle:true});
    if(p.form?.stage==='young')for(const d of sides)for(let i=0;i<3;i++){
      const a=d*(.652+.289*i);
      marking(m,skin,[[-.529,a,.008],[-.447,a,.026],[-.201,a+.046,.019],[.026,a,.027],
        [.186,a-.217,.003]],0xe9b578);
    }
  }});
}

export function hog(m,p) {
  const {key}=p;
  const goldie=key==='gilded_trotter',clay=key==='mudbath_boar',coco=key==='coconut_rooter',gem=key==='granite_rusher';
  const c=gem?0x777e96:clay?0x653a31:coco?0x885638:p.c;
  const held=()=>{
    if(!coco&&key!=='sweetroot_hog')return;
    m.group(0,-.219,.342,0,()=>{
      if(coco)m.ellipsoid(0,0,0,.142,.121,.12,0x82a93a,9,6);
      else m.ellipsoid(0,0,0,.196,.078,.098,0x994982,9,6);
      leaf(m,-.064,.049,.039,-1.42,.14,0x82b22f,.825);
    });
  };
  const backDetail=skin=>{
    guardHair(m,p,skin,c,0xe9bf9c,{bristle:gem||clay});
    if(key==='verge_boar')rosette(m,0,.349,-.168,.223,0x71a53a,6,.368);
    if(coco||goldie||key==='verge_boar')for(let j=-2;j<=2;j++){
      const x=.069*j,h=.293-.017*j*j;
      m.curve([[x*.722,h-.145,.296,.041,c],[x,h,.241,.057,coco?0xaa6335:gold],
        [x*1.341,h+.079,.09,.041,coco?0xeb9d53:0xffdd8b],[x*1.632,h+.044,-.02,.001]],8);
    }
    for(const d of sides){
      if(key==='sweetroot_hog')for(let j=-1;j<=1;j++){
        const z=-.117+j*.149;
        marking(m,skin,[[z,.019*d,.015],[z+.041,.644*d,.028],
          [z+.031,1.128*d,.037],[z-.011,1.747*d,.003]],0xe9ab6a);
      }
      if(clay)for(let i=0;i<5;i++)
        patch(m,skin,.068-i*.111,d*(1.219+.228*Math.sin(i*2.871)),.068,.317,0x4c2c23);
      if(gem||goldie)for(let j=0;j<4;j++){
        const col=gem?j%2?0x565f82:0x9aa5c5:gold;
        const [x,y,z]=skin(.123-j*.131,.673*d);
        m.group(x,y,z,0,()=>m.frustum(0,.052,0,.081,.002,.286,col,6),1,-.863,-d*.316);
      }
    }
  };
  boar(m,{...p,furColour:c,maneColour:goldie?gold:shade(c,.64),backDetail,held});
}
