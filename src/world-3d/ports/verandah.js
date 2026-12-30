import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {facing,mix} from '../../preview-3d/carpentry.js';
import {border} from '../city/borders.js';
import {teak,cream,navy,jade,glass,white,wood,bead,brass,plank,panes,sides} from './masonry.js';

// Build the shutters around their pintles. Reverse the local coordinates
// of one leaf so the braces remain on the inside as both turn out.
function shutter(m,x,y,z,d,c,trim,lod){
  m.group(x,y,z,2.763*d,()=>{
    const w=.227;
    m.box(-w*.5*d,0,0,w,.631,.056,c);
    if(lod)return;
    for(let j=-3;j<=3;j++)m.box(-w*.5*d,j*.076,-.031,.19,.054,.021,
      mix(c,j%2?cream:teak,.237));
    for(const s of sides){
      m.box(-w*.5*d,.278*s,-.042,w,.024,.021,trim);
      m.rod(0,.173*s,0,0,.251*s,0,.021,brass,5);
      bead(m,-.021*d,.223*s,-.05,.014,brass);
    }
  });
}

function frieze(m,y,z,w,h,trim,c,n,lod){
  m.box(0,y,z,w,.084,.084,c);
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),r=w/n*.441;
    const drop=h*(i%2?.76:1);
    m.tri([x-r,y,z+.048],[x,y-drop,z+.048],[x+r,y,z+.048],trim);
    if(lod)continue;
    m.tri([x-r*.49,y,z+.052],[x,y-drop*.537,z+.057],[x+r*.49,y,z+.052],c);
    m.quad([x-r,y,z+.048],[x-r,y,z-.013],[x,y-drop,z-.013],[x,y-drop,z+.048],wood);
  }
}
function jettyTies(m,h,lod){
  for(const d of sides){
    m.frustum(.917*d,.441,1.273,.073,.064,.841,teak,8);
    m.frustum(.917*d,.813,1.273,.08,.081,.098,wood,8);
    if(!lod)for(let i=0;i<3;i++)m.frustum(.917*d,.603+.041*i,1.273,.077,.077,.023,cream,7);
  }
  if(lod)return;
  surface(m,F.pool,()=>{
    for(let j=0;j<42;j++){
      const a=Math.sin(j*6.957)*1.447,b=Math.cos(j*14.75)*1.373;
      const w=.073+.136*Math.cos(2.113*j);
      m.quad([a-w,.077,b],[a,.081,b+.039],[a+w,.078,b+.077],[a,.08,b+.013],j%3?0x5bbed2:0x23859b);
    }
  });
  m.sweep([[.912,.614,1.321,.013,wood],[.784,.437,1.348,.016,cream],
    [.604,.396,1.361,.017,wood],[.486,.344,1.357,.014,cream]],5);
}
export function verandah(m,p,h,body,trim,jetty) {
  const {index:i,lod}=p;
  const shutterTone=jetty?i===4?0x3e997d:0x98441f:i===5?0x742727:mix(body,teak,.423);
  const eave=jetty?0xa56835:mix(body,teak,.32);
  surface(m,F.timber,()=>{
    // Posts are braced below the floor on all four sides. The rear wall
    // lines up with the rear sill, leaving the deck at the front clear.
    for(const d of sides){
      m.box(1.537*d,h+.769,-1.126,.09,1.377,.096,teak);
      plank(m,1.402*d,.139,-.991,.862*d,h-.007,-.991,.059,.063,eave);
      plank(m,1.413*d,.161,-.993,1.411*d,h-.051,-.479,.056,.05,wood);
      m.box(1.429*d,h-.071,.001,.183,.134,2.226,wood);
      m.box(0,h+.09,d*1.178,3.266,.044,.047,trim);
      m.box(0,h-.049,d*1.186,3.357,.046,.061,teak);
      if(!lod)for(const a of sides){
        m.box(1.423*d,.139,.991*a,.223,.212,.197,eave);
        m.box(1.423*d,.253,.991*a,.221,.036,.211,trim);
      }
    }
    m.group(0,h,-1.134,Math.PI,()=>{
      if(!lod)for(let j=-9;j<=9;j++)facing(m,j*.154,.765,.003,.144,1.307,mix(body,j%3?wood:cream,.08));
      for(const d of sides){
        panes(m,.868*d,.817,.031,.577,.62,i===4?glass:navy,trim,lod);
        for(const s of sides)shutter(m,.868*d+.302*s,.817,.087,s,shutterTone,trim,lod);
        m.box(.874*d,.462,.072,.774,.067,.171,trim);
      }
      panes(m,0,1.013,.029,.339,.299,teak,trim,lod);
      if(!lod){
        m.box(0,.591,.086,.673,.193,.144,wood);
        border(m,0,.691,.133,.523,.189,false,jetty?0xff694a:0xf8c942);
      }
      frieze(m,1.382,.072,3.21,.164,trim,eave,19,lod);
    });
    for(let j=-8;j<=8&&!lod;j++){
      const x=.177*j;
      facing(m,x,h+.216,.679,.167,.176,j%2?body:eave);
      m.box(x,h+.082,.899,.166,.017,.489,mix(body,wood,.31+.136*(j%2)));
    }
    for(const d of sides){
      const x=1.454*d;
      m.box(x,h+.156,1.011,.149,.17,.144,trim);
      plank(m,x,h+.951,.993,x-.303*d,h+1.373,1.018,.069,.074,trim);
      if(!lod){
        m.box(.164*d,h+.676,.759,.261,.791,.037,wood);
        panes(m,.163*d,h+.794,.786,.217,.39,i===5?jade:teak,trim,false);
        bead(m,.069*d,h+.527,.812,.034,brass);
      }
    }
    frieze(m,h+1.427,1.092,3.215,.178,trim,eave,jetty?15:21,lod);
    if(!lod){
      m.box(1.079,h+.241,.984,.533,.226,.266,teak);
      m.box(1.079,h+.331,.984,.555,.078,.297,trim);
      border(m,1.079,h+.349,.979,.554,.189,false,i%2?white:0xfa4f4f);
    }
  });
  if(jetty)jettyTies(m,h,lod);
}
