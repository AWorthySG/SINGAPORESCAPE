// Species details follow local pose axes, including the animal's head or
// shoulder when it dips to attack. Distant herds retain the main silhouettes.
import {vane,vaneTip} from './vanes.js';
import {undyed} from '../paint/palette.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {moonSnack} from '../forms/moonHares.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {pearl,rose,gold,lock,sides} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {blossom,leaf} from '../field/details.js';

export function antlerOrnament(m,key,d,t){
  if(key==='ginger_grove_stag'){
    undyed(m,()=>{
      m.curve([[.141*d,.221,-.034,.021,0x5e381d],[.231*d,.203,.041,.018,0x684429],
        [.32*d,.179,.051,.012,0x4a7919],[.417*d,.16,.069,.002,0x94aa2f]],6);
      for(let j=0;j<3;j++){
        const x=(.174+.059*j)*d,y=.209-.014*j,z=.019+.011*j;
        vaneTip(m,[x,y,z],[x+.139*d,y+.089-.073*j,z-.026],[x+d*(.24-.032*j),y+.206-.181*j,z-.169],
          [d*(.047-.042*j),-.055,.018],j%2?0x456923:0x77a333,0x95bc2c);
      }
      blossom(m,.205*d,.207,.086,.126,0xef4137);
      blossom(m,.334*d,.171,.089,.073,0xff9155);
    });
  }else if(key==='celestial_qilin'){
    m.curve([[d*.143,.037,.162,.027,pearl],[d*.193,-.062,.275,.019],
      [d*.288,-.073,.35,.014],[d*.355,.042,.341,.009],[d*.305,.061,.29,.004]],7);
  }else if(key==='aurora_hart'){
    surface(m,finish.cloth,()=>undyed(m,()=>{
      for(let j=0;j<2;j++){
        const folds=[];
        for(let i=0;i<=14;i++){
          const u=i/14,v=Math.sin(Math.PI*u),curl=4.924*u+j*.614;
          const drift=Math.sin(3.37*t+d*.683-4*u)*u;
          const x=d*(.235+.334*u+.146*Math.sin(curl)+.091*drift);
          const y=.348-u*(.553-.193*j)+.088*Math.sin(curl+.346)+.036*drift;
          const z=.012-.493*u+.102*Math.sin(5.437*u+j*1.9)+.131*drift;
          const half=.009+.056*Math.pow(v,.63),a=u*4.03+j*.726;
          const dx=d*half*Math.sin(a),dy=half*Math.cos(a),dz=.036*Math.sin(a+.418);
          folds.push([[x-dx,y-dy,z-dz],[x+dx,y+dy,z+dz]]);
        }
        vane(m,folds,j?0x9d55cd:0x47c9c2,j?0xffbdf6:0xc6fefa,
          {camber:.013,vein:j?0xe6a2ff:0x6bddec,band:.113});
      }
      m.curve([[.177*d,.312,.039,.021,0x47c2cc],[.251*d,.376,.059,.031,0x9894e6],
        [.328*d,.427,.084,.019,0xbe90f6],[.376*d,.451,.079,.014,0xf6a3ff]],6);
      bead(m,.286*d,.388,.087,.053,0xfbb7e3);
    }));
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
  if(key==='dawn_mochi_hare'||key==='jade_hare')return moonSnack(m,p,h);
  m.group(0,h-.058+.036*hit,.304+.176*hit,0,()=>{
    if(key==='lychee_glider'){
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
      if(nut){
        // The split pericarp frames red mace wrapped around a dark nut.
        m.ellipsoid(0,0,.043,.091,.111,.083,0x62231a,12,8);
        for(const d of sides){
          m.group(d*.087,-.006,-.014,-.27*d,()=>{
            m.lathe([[-.123,0,0,0xe88c3e],[-.084,.049,.077,0xf9b343],
              [-.017,.058,.097,0xe5782d],[.061,.046,.081,0xffbb52],
              [.11,.023,.033,0xffcf65],[.117,0,0,0xbf5c23]],11,true,true);
          },1,.083,-.362*d);
          for(let j=0;j<3;j++){
            const x=(.012+.028*j)*d,z=.128-.009*j*j;
            m.curve([[x*.84,-.088,.068,.009,0xa42114],[x,-.043,z-.012,.014,0xee3921],
              [x+.014*d,.009,z,.009,0xff6044],[x,.06,z-.012,.012,0xf12d11],
              [d*.013,.109,.046,.005,0x9b1717]],6);
          }
        }
        leaf(m,-.043,.084,-.038,-1.461,.203,0x74a427,.447,.616);
      }else{
        m.lathe([[-.117,0,0,0x642818],[-.093,.041,.033,0x8b371d],[-.047,.088,.079,0xbd5929],
          [.036,.094,.089,0xd88239],[.048,.113,.101,0x66321a],[.075,.096,.089,0x8e461f],
          [.089,.042,.037,0x643727],[.096,0,0,0x683519]],12,true,true);
        if(!m.coarse)for(let j=0;j<14;j++){
          const a=.4488*j;
          m.ellipsoid(.097*Math.sin(a),.057,.091*Math.cos(a),.014,.017,.014,0x8e5029,7,4);
        }
      }
      m.rod(0,.076,0,-.021,.138,0,.014,0x643727,6);
    }
  },1,.13);
}
