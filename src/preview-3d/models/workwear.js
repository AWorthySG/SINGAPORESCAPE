// Fittings at the scale of a little Worthling. The cap, shell and strap
// are separate surfaces so a turn reveals the visor lining and side joints.
import {lock} from './tresses.js';
import {piping,sheet,tint} from '../modelling.js';
import {costumeFinish,finish,surface,tailoring} from '../surfaces.js';
import {badge,bead,brass,gleam,gold,ink,leather,pearl,sides,silver,steel,tau} from './figure.js';

export function safetyShell(m,fire){
  const amber=fire?0xc97910:0xdc8e15,high=fire?0xffcb20:0xffae18;
  const trim=fire?0xfff683:0xddfc8d;
  const dome=(a,v,gap=0)=>{
    const t=v*Math.PI*.5,s=Math.sin(a),c=Math.cos(a);
    const seam=Math.cos(a*6)**6*.014;
    const r=(.398+gap+seam)*Math.cos(t);
    return [r*s,1.313+.339*Math.sin(t)+.041*c*(1-v),r*c*.934];
  };
  const lip=(u,v)=>{
    const a=u*tau,c=Math.cos(a),back=Math.max(0,-c);
    const reach=(fire?.112:.044)+(fire?.106*back:.164*Math.max(c,0)**3);
    const x=.381+v*reach;
    const y=1.325+(fire?.021:.036)*c-(fire?.101:.028)*back*v*v;
    return [Math.sin(a)*x,y-.026*v+.009*Math.sin(v*3.14),c*(x-.03)];
  };
  surface(m,costumeFinish.shell,()=>{
    sheet(m,(u,v)=>dome(tau*u,v),40,10,(u,v)=>tint(high,.91+.062*Math.sin(u*tau*5)+.118*v));
    sheet(m,lip,42,5,high);
    sheet(m,(u,v)=>lip(u,v).map((q,j)=>j===1?q-.023:q),42,3,fire?ink:amber,true);
    piping(m,t=>lip(t,1),42,.019,fire?ink:amber);
    for(const v of [.102,.176])piping(m,t=>dome(tau*t,v,.005),36,.014,v<.11?amber:trim);
    for(const i of [-1,0,1]){
      const seam=t=>{
        const a=(t<.5?.003:Math.PI)+i*(t<.5?.526:-.526);
        const v=.199+.801*(1-2*Math.abs(.5-t));
        const [x,y,z]=dome(a,v,.017);
        return [x+.086*i*v,y+.021*v,z];
      };
      piping(m,seam,20,.035,amber,8);
      piping(m,t=>seam(t).map((x,j)=>j===1?x+.012:x),20,.031,high,8);
    }
  },tailoring);
  if(fire) {
    // Leather front shield with a raised flame and a cloth neck shroud.
    const shroud=(u,v)=>{
      const a=1.344+3.595*u;
      const r=.396+.063*v+(.011+.013*v)*Math.cos(a*13);
      return [r*Math.sin(a),1.318-v*(.444+.048*Math.cos(a))+.013*v*Math.sin(a*5),
        r*Math.cos(a)];
    };
    sheet(m,shroud,42,8,(u,v)=>v>.89?trim:tint(0x283548,.831+.143*Math.sin(31*u)+.183*v));
    piping(m,t=>shroud(t,1),42,.013,ink,6);
    for(const u of [0,1])piping(m,t=>shroud(u,t),9,.017,ink);
    if(!m.coarse)for(let j=0;j<18;j++)piping(m,t=>shroud((j+.615*t)/18,.942),3,.006,gleam,4);
    m.group(0,1.457,.401,0,()=>{
      const shield=[[0,-.113],[.104,-.067],[.126,.059],[.067,.088],[0,.131],[-.067,.088],[-.126,.059],[-.104,-.067]];
      for(let i=0;i<8;i++){
        const a=shield[i],b=shield[(i+1)%8];
        m.tri([...a,.002],[...b,.002],[0,0,.032],0x9d1930);
        m.rod(...a,.011,...b,.011,.012,gleam,5);
      }
      m.curve([[-.019,-.074,.036,.008,0xf56718],[0,-.032,.04,.049,gold],
        [.011,.016,.039,.046,high],[-.02,.077,.035,0,gleam]],8);
      m.curve([[.015,-.064,.062,.008,gold],[.011,-.024,.078,.026,gleam],[.03,.032,.065,0,pearl]],7);
    },1,-.235);
  }else{
    m.group(0,1.423,.389,0,()=>{
      m.rod(0,0,-.044,0,0,.039,.079,ink,14);
      m.rod(0,0,.024,0,0,.047,.069,steel,14);
      m.rod(0,0,.043,0,0,.052,.054,silver,14);
      m.ellipsoid(0,.004,.054,.041,.041,.019,pearl,12,5);
    },1,-.161);
  }
  if(!fire){
    // A marked pencil clips under the hard hat's right-hand rim.
    m.group(.375,1.383,.061,1.465,()=>{
      m.frustum(0,.039,0,.019,.019,.289,0xf68720,6);
      m.frustum(0,.162,0,.022,.022,.042,steel,9);
      m.frustum(0,.191,0,.018,.018,.021,0xff454f,9);
      m.frustum(0,-.119,0,.004,.019,.051,pearl,7);
      m.block(0,.021,.012,.055,.062,.041,ink,.007);
    },1,-1.317);
  }
  for(const d of sides) {
    if(fire){
      m.curve([[.381*d,1.366,.133,.018,ink],[.412*d,1.143,.117,.023,leather],
        [.441*d,.958,.12,.022,ink],[.419*d,.885,.084,.021,ink],
        [.363*d,.796,.032,.018,ink]],8);
      m.group(.44*d,.977,.123,d*1.235,()=>{
        m.block(0,0,0,.071,.08,.019,brass,.008);
        m.block(0,0,.011,.05,.048,.012,ink,.004);
      });
    }
    m.rod(.365*d,1.36,.011,.419*d,1.36,.011,.035,steel,9);
    bead(m,.417*d,1.36,.011,.022,pearl);
  }
}

// The strap is cut on the mascot's crown, just above the brows at the
// back. A small offset keeps both bound edges in contact at the temples.
function crownAt(a,y,r=0){
  const k=Math.sqrt(Math.max(0,1-((y-.949)/.523)**2));
  return [Math.sin(a)*(.371*k+r),y,Math.cos(a)*(.343*k+r)];
}

export function fieldGlasses(m,cap=false){
  surface(m,finish.leather,()=>{
    const band=(t,v,r=0)=>{
      const a=.943+t*(tau-1.886);
      if(cap)return [.386*Math.sin(a),1.35+.054*v+.069*Math.cos(a),.362*Math.cos(a)];
      return crownAt(a,1.225+.055*v+.092*Math.cos(a),.018+r);
    };
    sheet(m,band,32,3,ink);
    for(const v of [0,1])piping(m,t=>band(t,v),32,.008,0x4a4564,5);
    for(const d of sides)m.group(0,0,0,0,()=>{
      const pt=band(d===1?0:1,.5);
      m.curve([[...pt,.029,ink],[.267*d,cap?1.401:1.342,cap?.31:.163,.028],
        [.249*d,cap?1.42:1.354,cap?.336:.193,.023,0x4b4371]],8);
    });
    const bridge=cap?.439:.301,y=cap?1.429:1.326;
    m.rod(-.059,y,bridge,.059,y,bridge,.025,ink,9);
  });
  for(const d of sides)m.group(d*.137,cap?1.437:1.345,cap?.398:.236,d*.527,()=>{
    const point=(t,v,k=0)=>{
      const a=t*tau,x=Math.sin(a),y=Math.cos(a);
      const r=v**.64;
      const shape=q=>Math.sign(q)*Math.abs(q)**.643;
      return [.125*shape(x)*r,.091*shape(y)*r,.049-.032*r*r+k];
    };
    surface(m,finish.metal,()=>{
      m.block(0,0,-.011,.251,.164,.077,ink,.04);
      piping(m,t=>point(t,1),28,.02,ink,8);
      piping(m,t=>point(t,.974,.016),28,.006,steel,5);
      bead(m,d*.124,.011,.017,.015,silver);
    });
    surface(m,finish.crystal,()=>{
      sheet(m,point,32,10,(u,v)=>{
        const t=Math.cos(u*tau)*v;
        return t>.12?tint(0x1a4c83,1+.533*t):tint(0x2f9bd2,.719-.417*t);
      });
      for(const j of [-1,1]){
        const w=j>0?.016:.006;
        const at=(u,v)=>{
          const x=-.073+.098*u+.032*j+w*v,y=-.051+.123*u-.012*v;
          const r=Math.min(1,(x/.125)**2+(y/.091)**2);
          return [x,y,.055-.034*r];
        };
        sheet(m,at,9,2,j>0?0xcff7ff:0x77c3e8,true);
      }
    });
  },1,cap?-.131:-.646,d*.074);
}

export function teaVisor(m){
  // Tie the hair back clear of the drinks. Keep the bun above the open
  // visor and let the temple locks fall just under the strap.
  surface(m,finish.hair,()=>{
    const hair=(u,v)=>{
      const a=tau*u,f=.46+.384*Math.cos(a)+.071*Math.sin(a*2);
      const phi=f+(Math.PI*.5-f)*v,r=.392*Math.cos(phi);
      return [Math.sin(a)*r,.948+.543*Math.sin(phi),.932*r*Math.cos(a)-.022];
    };
    sheet(m,hair,32,8,(u,v)=>tint(0x853d29,.94+.182*v+.115*Math.sin(14*tau*u)));
    for(let j=0;j<9;j++)piping(m,t=>hair(j/9+.09*t,.062+t*.872),11,.006,0x5d2927,5);
    m.group(0,1.473,-.144,0,()=>{
      m.ellipsoid(0,.034,0,.145,.123,.139,0x703023,15,7);
      for(let j=0;j<7;j++){
        const a=j*tau/7;
        lock(m,[[.09*Math.sin(a),-.046,.097*Math.cos(a),.01],
          [.135*Math.sin(a),.037,.131*Math.cos(a),.042],
          [.093*Math.sin(a+.319),.13,.075*Math.cos(a+.319),.052],
          [0,.143,0,.021]],j%2?0xb45331:0x8b3d2b,[Math.sin(a),.513,Math.cos(a)]);
      }
      m.frustum(0,-.023,0,.143,.156,.052,0xfb82a1,18);
    });
  });
  for(const d of sides)surface(m,finish.hair,()=>{
    for(let i=0;i<3;i++){
      const z=i*.053-.057;
      lock(m,[[d*.202,1.229,z-.073,.018],[d*.281,1.248,z-.036,.031],
        [d*.313,1.203,z-.015,.049],[d*.349,1.158,z+.023,.061],
        [d*.369,1.113,z+.056,.044],[d*.374,1.089,z+.084,.019],
        [d*.394,1.112,z+.088,.001]],tint(0x8f3c22,1+.121*i),[d,.09,.332],.91);
    }
  });
  const rim=(t,v,r=0)=>{
    const a=t*tau;
    return crownAt(a,1.216+.074*Math.cos(a)+.112*v,
      .077+.021*Math.sin(a)**6+.009*Math.sin(v*3.142)+r);
  };
  sheet(m,rim,38,6,(u,v)=>tint(0xed7b98,.872+.229*v+.055*Math.cos(tau*u*7)));
  for(const v of [0,1]){
    sheet(m,(u,t)=>rim(u,v,-.044*t),37,2,0x7b2849,v===1);
    piping(m,u=>rim(u,v),36,.014,v?0xffc3ce:0x912d53);
  }
  const bill=(t,v,h=0)=>{
    const a=(t-.5)*2.963,base=rim(a/tau,.03),p=1-(t*2-1)**2;
    return [base[0]*(1+.231*v),base[1]-.062*p*v+.016*v+h+.036*Math.cos(a),
      base[2]+p*v*.244];
  };
  for(const d of sides)sheet(m,(t,v)=>bill(t,v,d*.011),26,6,d===1?0xf9849d:0x9b3157,d>0);
  piping(m,t=>bill(t,1),26,.015,0x852147);
  if(!m.coarse)for(let j=1;j<24;j++)
    piping(m,t=>bill((j+.652*t)/25,.852,.014),2,.0041,0xf9ee98,4);
  m.group(...rim(.079,.461,.021),.512,()=>{
    m.ellipsoid(0,0,0,.084,.073,.016,0x8f1c49,12,6);
    m.frustum(0,0,.024,.033,.045,.082,pearl,9);
    m.rod(-.048,.038,.028,.048,.038,.028,.008,gleam,6);
    m.rod(.018,.033,.021,.038,.074,.026,.007,0x60224f,6);
    for(const d of [-1,0,1])bead(m,.017*d,-.019+.008*Math.abs(d),.061,.008,ink);
  },1,-.495);
  m.group(...rim(.5,.427,.021),Math.PI,()=>{
    m.block(0,0,0,.161,.074,.033,0x962347,.013);
    m.block(0,0,.019,.125,.051,.023,0xffd9dc,.009);
    for(let j=-2;j<=2;j++)bead(m,j*.023,0,.023,.009,0xb44363);
  });
}

export function capInsignia(m,id){
  const police=id==='policeman',train=id==='mrt_controller';
  const thread=police?silver:train?gold:pearl;
  for(const d of sides){
    const side=t=>{
      const a=(.29+1.271*t)*d;
      return [.421*Math.sin(a),1.434+.061*Math.cos(a)-.044*Math.sin(Math.PI*t),.398*Math.cos(a)];
    };
    piping(m,side,14,.013,ink);
    piping(m,t=>side(t).map((x,k)=>k===1?x+.009:x),14,.0086,thread);
    bead(m,...side(1),.027,thread);
    if(train){
      for(const k of [0,1]){
        m.curve([[.046*d,1.499-k*.025,.414,.013,brass],[.099*d,1.49-k*.016,.411,.017,gold],
          [d*(.19-k*.029),1.548-k*.035,.367,0,gleam]],7);
      }
    }
  }
  if(!police&&!train&&id!=='bus_captain'){
    const trim=t=>[.429*Math.sin(t*tau),1.432+.076*Math.cos(t*tau),.393*Math.cos(t*tau)];
    piping(m,trim,34,.023,pearl);
    m.block(0,1.522,.412,.168,.128,.032,0x192e46,.014);
    m.block(-.035,1.519,.436,.022,.086,.014,pearl,.006);
    m.block(.004,1.538,.436,.078,.05,.015,pearl,.007);
    m.block(.006,1.538,.449,.039,.022,.008,ink,.003);
  }
}
