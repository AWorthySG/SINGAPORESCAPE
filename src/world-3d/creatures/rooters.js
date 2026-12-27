import { boar } from '../../preview-3d/actors.js';
import { sides, shade, gold } from './shapes.js';
import { bead } from '../../preview-3d/models/figure.js';
import { chitin } from './insects.js';
import { leaf, rosette } from '../field/details.js';

export function stagBeetle(m,p) {
  chitin(m,{...p,key:'kopi_grinder',c:0x73302a});
  const q=.246+.193*p.hit;
  for(const d of sides) m.sweep([[d*.091,.359,q+.042,.061,0x793229],[d*.187,.474,q+.167,.057,0x8a3820],
    [d*.184,.633,q+.153,.047,0x63281f],[d*(.067-p.hit*.061),.732,q+.193,.003,0x48242b]],7);
}

export function hog(m,p) {
  const {key,t,step,hit}=p;
  const goldie=key==='gilded_trotter',clay=key==='mudbath_boar',coco=key==='coconut_rooter',gem=key==='granite_rusher';
  const c=gem?0x777e96:clay?0x653a31:coco?0x885638:p.c;
  boar(m,{...p,furColour:c,maneColour:goldie?gold:shade(c,.64)});
  const y=.536+.017*Math.sin(t*4);
  if(coco||key==='sweetroot_hog') m.group(0,y-.263,.762+.181*hit,0,()=>{
    if(coco) m.ellipsoid(0,0,0,.176,.153,.146,0x82a93a,8,6);
    else m.ellipsoid(0,0,0,.231,.103,.115,0x994982,8,5);
    leaf(m,-.079,.061,.041,-1.42,.168,0x82b22f,.825);
  });
  if (key==='verge_boar') rosette(m,0,.833,-.168,.261,0x71a53a,6,.368);
  if(coco||goldie||key==='verge_boar')for(let j=-2;j<=2;j++) {
    const x=.074*j,h=.821-.026*j*j;
    m.curve([[x*.722,h-.17,.306,.058,c],[x,h,.243,.073,coco?0xaa6335:gold],
      [x*1.341,h+.079,.09,.056,coco?0xeb9d53:0xffdd8b],[x*1.632,h+.044,-.02,.001]],8);
  }
  if(key==='sweetroot_hog')for(const d of sides)for(let j=-1;j<=1;j++) {
    const z=-.101+j*.171;
    m.curve([[0,.803,z,.027,0xe9ab6a],[.216*d,.766,z,.043],[.32*d,.567,z-.026,.016]],7);
  }
  if (clay)for(const d of sides) {
    for(let i=0;i<5;i++) bead(m,.323*d,y+.044*(i%2),.037-i*.092,.083,0x4c2c23);
    bead(m,d*.406,y+.341+step*.072*d,-.169,.033,0x653f2c);
  }
  if (gem||goldie)for (const d of sides)for(let j=0;j<4;j++) {
    const col=gem?j%2?0x565f82:0x9aa5c5:gold;
    m.group(d*.171,.746+.037*Math.sin(j),.123-j*.131,0,()=>m.frustum(0,.05,0,.129,.011,.321,col,5),1,-.933,-d*.316);
  }
}
