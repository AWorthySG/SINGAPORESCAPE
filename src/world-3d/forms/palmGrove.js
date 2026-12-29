import {rigid} from '../../preview-3d/models/figure.js';
import {boar} from '../../preview-3d/actors.js';
import {vaneTip} from '../creatures/vanes.js';
import {shade,sides} from '../creatures/shapes.js';
import {marking} from '../creatures/contour.js';

const palm=0x3d8121,shoot=0x84b335,stem=0x99632e;

// Each folded leaflet starts on the rachis, with pairs growing shorter
// towards its tip. Use one narrow triangle per fold on distant models.
function crown(m,ferns,n){
  const len=ferns?.371:.321;
  const col=ferns?0x31722e:palm;
  for(let j=0;j<n;j++)m.group(0,0,0,j*6.283/n,()=>{
    const h=.143+.034*Math.sin(2.03*j),b=.174+.084*Math.cos(j*2.89);
    const at=f=>[0,h*Math.sin(f*2.796)-b*f*f,len*f];
    m.curve([0,.31,.59,.87,1].map(u=>[...at(u),.014-.011*u,shoot]),5);
    const hue=j%2?col:shoot,edge=shade(hue,1.19);
    const steps=m.coarse?3:6;
    const tone=m.paint?.(hue)?.mid??hue,low=shade(tone,.76),lit=m.paint?.(edge)?.mid??edge;
    for(let i=0;i<steps;i++){
      const f=(i+.873)/(steps+1),s=.119-.081*f*f;
      const [,y,z]=at(f);
      for(const d of sides){
        const leaf=(x,y,z,k,n)=>m.vertex(d*x,y,z,n*d,.836,.129,k);
        const root=()=>leaf(0,y,z,low,.09);
        const left=()=>leaf(.56*s,y-.023,z-.009,low,.419);
        const right=()=>leaf(.49*s,y-.031,z+.068,tone,.53);
        const end=()=>leaf(s,y-.072-.019*f,z+.041,lit,.78);
        const ridge=()=>leaf(.55*s,y-.008,z+.027,tone,.203);
        root();left();ridge();left();end();ridge();
        root();ridge();right();right();ridge();end();
      }
    }
    if(!ferns){
      m.ellipsoid(-.056,-.087,.024,.042,.047,.041,j%2?0xba7020:0xe3a844,7,4);
    }
  });
}

function palmTree(m){
  for(let j=0;j<7;j++){
    const y=.051*j,r=.037+.023*Math.exp(-j*.39);
    m.frustum(0,y,0,r,r+.009,.061,j%2?stem:0x76402b,8);
  }
  m.group(0,.363,0,0,()=>crown(m,false,6));
}

export function peatBed(m){
  m.group(0,.304,-.126,.42,()=>rigid(m,'peat/ferns',q=>crown(q,true,5),m.coarse),1.272);
  for(const d of sides)for(let j=0;j<2;j++){
    const x=.105*d,z=.014-.277*j;
    m.group(x,.299,z,1.264*d,()=>rigid(m,'peat/ferns',q=>crown(q,true,5),m.coarse),
      j?.89:1.037,-.29+.11*j,d*.244);
    m.curve([[x*.76,.165,z,.035,0x464e2c],[x,.268,z,.031,palm],
      [x+d*.024,.396,z-.061,.023,0x83b334],[x+d*.042,.474,z-.025,.019,shoot],
      [x+d*.034,.494,z+.036,.015,0x87b742],[x+d*.027,.449,z+.067,.012,shoot],
      [x+d*.026,.435,z+.021,.006,0x9ccb53]],6);
    for(let i=0;i<4;i++){
      const u=d*(.247+.028*i),a=z+.069-.056*i,h=.151+.019*Math.sin(i*4);
      m.curve([[x,.222,z,.026,palm],[.228*d,.227,a,.019,shoot],
        [u,h,a,.032,0x6b9526],[u,h-.072,a-.014,.004,palm]],7);
    }
  }
}

export function sagoBoar(m,p){
  const build={height:.441,stance:.194,headSize:1.159,tilt:.029,armour:true};
  const form={...p.form,mane:.783,reach:1.273};
  boar(m,{...p,form,build,furColour:p.c,maneColour:0x311f33,
    backDetail:skin=>{
      for(const d of sides){
        for(let j=0;j<5;j++){
          const z=.165-j*.126;
          marking(m,skin,[[z,d*.62,.004],[z-.012,d*1.127,.021],
            [z-.079,d*1.462,.019],[z-.069,d*1.632,.002]],j%2?0xc67527:0xe19842);
          for(let a=0;a<2;a++){
            const [x,y,b]=skin(z,d*(.328+.419*a));
            vaneTip(m,[x,y-.047,b],[x+.068*d,y+.051,b-.09],
              [x+.137*d,y+.06-.057*a,b-.229],[.032*d,.038,.024],
              a?0x3c3042:0x704e51,0x241a32,[d,1,0]);
          }
        }
      }
      for(let i=-1;i<=1;i++){
        const x=i*.137,s=i?.681:.934;
        m.group(x,.213,-.117-.131*i*i,.621*i,()=>{
          rigid(m,'sago/palm',palmTree,m.coarse);
        },s,-.117-.213*i*i+.107*p.drive+.049*Math.sin(3*p.t+i),-.312*i);
      }
    },
    held:()=>{
      for(const d of sides)for(let j=0;j<4;j++){
        const h=.112-.062*j;
        vaneTip(m,[.178*d,h,.116],[.246*d,h+.041,.081],
          [.347*d,h+.075-j*.03,-.028],[.017*d,.054,.008],
          j%2?0x462c3d:0x5a414a,0x311f33);
      }
    }
  });
}
