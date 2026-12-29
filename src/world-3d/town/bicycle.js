// Uncle Ah Seng walks alongside his bicycle. The axles stay level while
// he steps. Solve his hand position in the moving shoulder frame.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {brass,gold,ink,leather,pearl,rigid,sides,silver,steel,tau} from '../../preview-3d/models/figure.js';
import {piping} from '../../preview-3d/modelling.js';

const navy=0x254c76,cream=0xf0c166;
const spacing=.381,axle=.253,grip=[.207,.734,.195];
function wheel(m){
  const n=m.coarse?14:28;
  const rim=(t,r)=>[0,Math.cos(t*tau)*r,Math.sin(t*tau)*r];
  surface(m,finish.matte,()=>{
    piping(m,t=>rim(t,.228),n,.025,0x261d29,8);
    if(!m.coarse)for(const d of sides){
      piping(m,t=>[d*.021,...rim(t,.218).slice(1)],n,.004,0xb0744b,5);
    }
  });
  surface(m,finish.metal,()=>{
    piping(m,t=>rim(t,.204),n,.009,silver,5);
    m.rod(-.043,0,0,.043,0,0,.024,steel,8);
    const spokes=m.coarse?8:16;
    for(let i=0;i<spokes;i++){
      m.rod(i%2?.024:-.024,0,.011,...rim(i/spokes,.206),m.coarse?.006:.0047,silver,4);
    }
  });
}
function frame(m){
  const red=0xec4735;
  const saddle=[0,.58,-.134],pedal=[0,.208,-.032],fork=[0,.589,.27];
  const brace=(a,b,c=navy,r=.018)=>m.rod(...a,...b,r,c,7);
  surface(m,finish.metal,()=>{
    brace(pedal,saddle);
    brace(saddle,fork,cream,.022);
    brace(pedal,[0,.468,.304],cream,.025);
    brace([0,.424,.319],[0,.64,.258],navy,.026);
    brace(fork,[0,.731,.226],steel,.018);
    const gripBar=[0,.734,.195];
    for(const d of sides){
      const rear=[.047*d,axle,-spacing];
      brace(saddle,rear);
      brace(rear,pedal);
      m.curve([[.022*d,.479,.308,.016,navy],[.053*d,.334,.341,.022],
        [.053*d,axle,spacing,.015]],6);
      m.curve([[...gripBar,.016,silver],[.129*d,.746,.232,.018],[grip[0]*d,grip[1],grip[2],.019]],6);
      brace([.144*d,.744,.209],[.265*d,.729,.175],ink,.029);
      if(!m.coarse){
        m.curve([[.143*d,.737,.233,.008,ink],[.081*d,.691,.407,.007],
          [.055*d,.53,.396,.006],[.021*d,.488,.323,.005]],5);
        const crank=[.071*d,pedal[1]+.062*d,pedal[2]+.05*d];
        brace([.071*d,pedal[1],pedal[2]],crank,silver,.011);
        m.block(.097*d,crank[1],crank[2],.089,.026,.063,ink,.008);
      }
    }
    brace([0,.524,-.116],[0,.641,-.158],steel,.019);
    brace([-.077,.208,-.032],[.077,.208,-.032],steel,.028);
    if(!m.coarse){
      for(const [y,z,r] of [[axle,-spacing,.036],[.208,-.032,.073]]){
        piping(m,t=>[.052,y+r*Math.cos(t*tau),z+r*Math.sin(t*tau)],16,.009,ink,5);
      }
      for(const d of sides)brace([.052,axle+d*.036,-spacing],[.052,.208+d*.073,-.032],ink,.006);
      for(const d of sides){
        piping(m,t=>[0,axle+.282*Math.sin(t*2.871+.247),d*spacing+.282*Math.cos(t*2.871+.247)],16,.019,navy,6);
      }
      m.block(0,.551,-.396,.179,.027,.303,steel,.011);
      m.block(0,.532,-.55,.085,.041,.026,red,.01);
    }
    m.rod(0,.604,.282,0,.604,.39,.047,steel,10);
    m.ellipsoid(0,.606,.391,.042,.041,.018,pearl,9,5);
    m.ellipsoid(-.138,.764,.234,.032,.029,.032,gold,10,5);
    m.rod(-.137,.744,.259,-.112,.762,.261,.008,brass,5);
  });
  surface(m,finish.leather,()=>{
    m.ellipsoid(0,.656,-.191,.101,.043,.106,leather,11,6);
    m.ellipsoid(0,.662,-.11,.055,.029,.105,leather,11,6);
  });
}

export function bicycle(m,p){
  let handle;
  const spin=p.walk?p.t*9.334:0;
  m.group(-.67,0,.034,-.317,()=>{
    rigid(m,'town/bicycle/frame',frame,m.coarse);
    for(const d of sides)m.group(0,axle,d*spacing,0,
      ()=>rigid(m,'town/bicycle/wheel',wheel,m.coarse),1,spin);
    const a=m.mat;
    handle=[0,1,2].map(i=>a[9+i]+a[i]*grip[0]+a[i+3]*grip[1]+a[i+6]*grip[2]);
  });
  return ()=>{
    const a=m.mat,x=handle[0]-a[9],y=handle[1]-a[10],z=handle[2]-a[11];
    const inv=1/(a[0]**2+a[1]**2+a[2]**2);
    return [0,3,6].map(i=>(a[i]*x+a[i+1]*y+a[i+2]*z)*inv);
  };
}
