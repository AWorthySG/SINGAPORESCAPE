// Species details follow local pose axes, including the animal's head or
// shoulder when it dips to attack. Distant herds retain the main silhouettes.
import {pinna} from '../../preview-3d/models/pelage.js';
import {pearl,rose,gold,lock,sides} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {blossom,leaf} from '../field/details.js';

export function antlerOrnament(m,key,d,t){
  if(key==='ginger_grove_stag'){
    leaf(m,.169*d,.27,-.03,d*1.371,.182,0x699e24,.741);
    blossom(m,.166*d,.266,-.009,.098,0xf34945);
  }else if(key==='celestial_qilin'){
    m.curve([[d*.143,.037,.162,.027,pearl],[d*.193,-.062,.275,.019],
      [d*.288,-.073,.35,.014],[d*.355,.042,.341,.009],[d*.305,.061,.29,.004]],7);
  }else if(key==='aurora_hart'){
    for(let j=0;j<2;j++){
      const x=(.337+.056*j)*d,y=.244-.048*j;
      m.curve([[.196*d,.328,.036,.039,j?0xcf75e4:0x6bdda7],[x,y,.009,.047],
        [x+.095*d,y-.072,.014,.021,j?0x5aa6eb:pearl],[x+.053*d,.066+.055*Math.sin(t*4),-.079,.004]],8);
    }
  }
  if(key==='rainforest_brocket')m.curve([[d*.112,.133,0,.048,0x7e472f],[d*.116,.23,-.046,.032],
    [d*.098,.335,-.162,.004]],7);
  if(key==='peppercorn_fawn'&&d>0) {
    leaf(m,.096,.113,-.024,1.699,.119,0x699e2e,.036);
    leaf(m,.124,.117,.035,2.306,.095,0x5c9a2d,.42);
    blossom(m,.132,.133,.027,.072,0xffc33e);
  }
}
export function flank(m,p,d,h,skin){
  const {key}=p;
  if(key==='thunder_tapir'){
    const points=[[-.04,.54],[.111,1.132],[.012,1.079],[.056,1.832],[-.017,1.749],[.006,2.417]];
    const path=[];
    for(let j=1;j<points.length;j++){
      const [z,a]=points[j-1],[u,b]=points[j];
      for(let i=0;i<4;i++){
        const f=i/4;
        path.push([...skin(z+f*(u-z),d*(a+f*(b-a)),.008).slice(0,3),j===5&&i===3?.002:.012,0x61dafa]);
      }
    }
    m.sweep(path,6,true);
  }
  if(key==='pine_shadow_hind'||key==='ginger_mouse_deer'){
    const stripe=key==='pine_shadow_hind'?0x422437:pearl;
    for(let i=0;i<2;i++)m.sweep(Array.from({length:11},(_,j)=>{
      const z=-.317+.042*j,a=1.466-.371*i+.092*Math.cos(j*.853);
      return [...skin(z,a*d,.003).slice(0,3),.001+.012*Math.sin(j*.314),stripe];
    }),6,true);
  }
  if(key==='celestial_qilin'||key==='ginger_grove_stag'||key==='aurora_hart'){
    for(let i=0;i<4;i++){
      const warm=key==='celestial_qilin';
      lock(m,d*.062,h+.096*i,.272+.038*i,.073*d,-.142,.099,.055,pearl,warm?gold:0xffebcf);
    }
  }
}
export function groveHead(m,p,c){
  const {key}=p;
  if(key==='plantain_squirrel'){
    for(const d of sides)m.ellipsoid(.015*d,-.104,.241,.014,.027,.011,pearl,7,5);
  }else if(key==='cloud_dome_bunny'){
    blossom(m,.148,.156,.08,.124,0x524cde);
    for(const d of sides)leaf(m,.133,.137,.076,d,.115,0x419955,.74);
  }else if(key==='coastal_cottontail')blossom(m,-.136,.131,.113,.113,0xf87396);
  else if(key==='fernfoot_hare'){
    for(const d of sides)leaf(m,d*.13,.117,0,d*1.951,.479,0x59982a,.267,.197);
  }else if(key==='sun_bear'){
    for(const d of sides)m.ellipsoid(.105*d,.095,.126,.039,.014,.017,0xfd9d34,8,5);
  }else if(key==='lychee_glider'){
    for(const d of sides){
      m.group(.149*d,.15,-.046,d*.416,()=>pinna(m,d,.09,.139,c,rose,.77),1,-.219,-d*.422);
    }
  }
}
export function snack(m,p,h) {
  const {key,hit}=p;
  if(!/treeshrew|squirrel|lychee|mochi|jade_hare/.test(key))return;
  const mochi=key==='dawn_mochi_hare';
  m.group(0,mochi?h+.147:h-.058+.036*hit,mochi?.476+.119*hit:.304+.176*hit,0,()=>{
    if(key==='jade_hare') {
      if(p.form?.habitat)for(let i=-1;i<=1;i++)leaf(m,i*.053,.046,0,1.414*i,.201,0x7fa425,.751+.139*i);
      m.lathe([[-.126,.121,.091,0x167359],[-.082,.14,.102,0x42b377],[.045,.166,.123,0x15785e],
        [.069,.164,.122],[.071,.123,.088,0x77c550],[.013,.071,.046],[.013,0,0]],12);
      m.rod(0,.027,0,.114,.167,0,.027,0x479343,7);
    }else if(key==='dawn_mochi_hare')bead(m,0,0,0,.106,0xff92be);
    else if(key==='lychee_glider'){
      bead(m,0,.027,0,.106,0xe83548);
      leaf(m,0,.113,0,-1.173,.146,0x72ad2b,.251);
      if(!m.coarse)for(let i=0;i<9;i++)bead(m,.088*Math.sin(i*2.4),-.014+.036*(i%3),.058,.018,0xff5a48);
    }else{
      const nut=key==='nutmeg_treeshrew',rambutan=p.art==='wildform_nutmeg_treeshrew';
      if(rambutan) {
        bead(m,0,0,0,.12,0xef4931);
        for(let i=0;i<13;i++) {
          const a=i*2.4;
          m.rod(.091*Math.sin(a),.091*Math.cos(a),.046,.147*Math.sin(a),.147*Math.cos(a),.074,.012,0xffbe48,5);
        }
        return;
      }
      m.ellipsoid(0,0,0,.106,.091,.092,nut?0xbe3432:0x97552e,10,6);
      m.frustum(0,.052,0,.107,.078,.042,nut?0xffac3b:0x723723,8);
      m.rod(0,.076,0,-.021,.138,0,.014,0x643727,6);
      if(nut)for(const d of sides)m.ellipsoid(.063*d,-.017,.037,.062,.093,.069,0xd68845,9,6);
    }
  },1,.13);
}
