// Small kit shared by the roaming parties. All coordinates are in the
// same body, hat or weapon frame as the underlying animation.
import {bead,sides,brass,gold,pearl,ink,leather,silver} from '../../preview-3d/models/figure.js';
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const umber=0x763621,saddle=0xb86c35,steel=0x3e4760;

export function sling(m,outlaw,guard){
  // The sash follows the tunic from the far shoulder to the near hip.
  const at=(u,t,f=0)=>{
    const a=-.929+t*1.854+(u-.5)*.347;
    const y=.154-.217*t+.065*(u-.5);
    const r=(guard?.217:.237)+.018*Math.sin(t*3.26);
    const curve=.189+.027*Math.sin(Math.PI*t)+f;
    return [r*Math.sin(a),y,curve*Math.cos(a)+.015*t];
  };
  const cloth=outlaw?0x813d29:guard?0x73321a:0xa55724;
  surface(m,finish.leather,()=>{
    const n=m.coarse?6:12;
    sheet(m,at,4,n,(u,t)=>u===0||u===1?umber:tint(cloth,1+.36*Math.sin(t*3.14)),true);
    for(const s of [0,1])piping(m,t=>at(s,t,.001),n,.007,s?umber:0xe89e57,4);
  });
  if(m.coarse===2)return;
  surface(m,finish.metal,()=>{
    for(const h of [.267,.436])m.rod(...at(-.116,h,.006),...at(1.116,h,.006),.009,gold,5);
    for(const i of [0,1])m.rod(...at(i,.263,.007),...at(i,.442,.007),.009,brass,6);
    if(outlaw)for(let j=0;j<4;j++){
      const t=.591+.075*j;
      m.rod(...at(-.131,t,.01),...at(1,t,.01),.013,0xf8b341,6);
      m.rod(...at(.468,t,.011),...at(.814,t,.011),.015,umber,6);
    }
  });
  if(!guard){
    m.group(-.152,-.086,.138,-.938,()=>{
      m.block(0,-.018,0,.122,.132,.064,umber,.02);
      m.block(0,.015,.023,.131,.071,.041,saddle,.016);
      bead(m,0,-.006,.048,.016,gold);
    },1,-.037,.134);
  }
}

export function cowl(m){
  // A peaked binding around the face. The edge below the chin rolls
  // back into the scarf and the crown seam runs up to the hood point.
  for(const d of sides){
    const shell=(u,t)=>{
      const a=Math.PI*t;
      const y=.224*Math.cos(a)-.017+.061*(1-t)**9+.036*(1-u);
      const x=(.229+.048*(1-u))*d*Math.sin(a)**.877;
      const z=.087+.142*u+.034*Math.sin(3.14*u)+.078*(1-t)**2+.017*Math.sin(a*2.26);
      return [x,y,z];
    };
    const n=m.coarse?8:18;
    surface(m,finish.cloth,()=>{
      sheet(m,shell,5,n,(u,t)=>u<.2?0x79331a:
        tint(0xc26c2e,.92+.152*Math.sin(6*t)+.126*Math.sin(3.14*u)),d<0);
      piping(m,t=>shell(1,t),n,.019,0x843716,5);
      if(m.coarse)return;
      piping(m,t=>shell(.864,t),n,.006,0xffbb62,4);
      for(let i=0;i<13;i++){
        const t=.04+i*.071;
        m.rod(...shell(.739,t),...shell(.789,t+.036),.004,0xffd78d,4);
      }
    });
  }
  m.sweep([[-.26,-.133,.081,.023,umber],[-.204,-.182,.207,.044,saddle],
    [-.037,-.227,.225,.038,umber],[.169,-.198,.186,.051,saddle],[.291,-.076,.091,.019,umber]],9,true);
}

export function flintlock(m){
  surface(m,finish.wood,()=>{
    m.curve([[0,-.118,-.077,.036,umber],[0,-.081,-.052,.043,saddle],
      [0,.038,.014,.04,umber],[0,.052,.129,.029,saddle],[0,.057,.303,.019,umber]],7);
  });
  surface(m,finish.metal,()=>{
    m.rod(0,-.127,-.079,0,-.102,-.067,.046,gold,7);
    m.rod(0,.079,-.106,0,.079,.341,.046,steel,9);
    m.rod(0,.079,-.085,0,.079,.12,.049,brass,9);
    for(const z of [-.078,.115,.251,.31])m.rod(0,.079,z,0,.079,z+.022,.053,gold,9);
    m.rod(0,.079,.326,0,.079,.351,.059,brass,10);
    m.rod(0,.079,.349,0,.079,.355,.034,ink,9);
    if(m.coarse===2)return;
    m.rod(0,.113,.071,0,.113,.311,.012,silver,5);
    m.curve([[-.044,.053,.03,.017,brass],[-.049,.121,-.046,.014,gold],
      [-.048,.16,-.039,.012,brass],[-.044,.143,.012,.018,ink]],6);
    m.curve([[0,.051,.039,.009,gold],[0,.002,.067,.011,brass],
      [0,.012,.124,.009,gold],[0,.051,.145,.008,gold]],6);
    for(const d of sides)bead(m,d*.044,.074,-.021,.019,gold);
  });
}

export function blade(m,h,length,bandit,spear){
  // Sharpen both bevels and drop the point of the bandit's little
  // curved knife away from the face. The tang meets the crossguard.
  surface(m,finish.metal,()=>{
    m.group(0,h+.029,0,0,()=>{
      const at=(u,t)=>{
        const side=u*2-1;
        const turn=bandit?-.134*t**2:0;
        const span=spear?.04+.068*Math.min(t*6,1):.051+.017*Math.sin(t*3);
        const w=span*(1-t**(spear?1.467:2));
        return [turn+side*w,length*t,.033*(1-Math.abs(side)**.66)*(1-t*t)];
      };
      const n=m.coarse?5:10;
      for(const d of sides){
        const face=(u,t)=>{
          const [x,y,z]=at(u,t);
          return [x,y,d*z];
        };
        sheet(m,face,6,n,(u,t)=>u<.19||u>.81?pearl:tint(u>.49?0x607296:silver,.844+.246*t),d<0);
        if(!m.coarse)piping(m,t=>face(.5,t*.86),6,t=>.006*(1-t),0xf0f7ff,4);
      }
    },spear?.831:1);
    for(const d of sides)if(!spear){
      m.curve([[.057*d,h,0,.022,brass],[.112*d,h+.008,0,.02,gold],
        [.127*d,h+.041,0,.008,gold]],6);
    }
  });
  if(m.coarse===2)return;
  const y=spear?.226:.079;
  for(let i=0;i<(spear?6:2);i++){
    const h=y-.023*i;
    m.rod(0,h,0,0,h+.013,0,.036,i%2?leather:0xcb873b,7);
  }
}
