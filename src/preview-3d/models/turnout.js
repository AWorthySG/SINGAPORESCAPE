import {sheet,piping,tint} from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {bead,brass,gleam,gold,ink,pearl,sides,silver,steel,tau} from './figure.js';
import {follow} from './regalia.js';

function tape(m,y,w,dye,trim){
  const at=(u,v,r=0)=>{
    const a=u*tau;
    const fold=.008*Math.cos(a*4-1.079)+.006*Math.cos(a*3+v*.66);
    return follow(a,y+w*(v-.5)+fold,.022+r+.003*Math.cos(a*11));
  };
  sheet(m,at,36,4,(u,v)=>tint(dye,.878+.2*Math.sin(v*3.142)));
  for(const v of [0,1])piping(m,t=>at(t,v),34,.006,trim,5);
  surface(m,finish.matte,()=>{
    sheet(m,(u,v)=>at(u,.286+.413*v,.008),36,3,(u,v)=>v>.3?0xd9e6d9:0x839592);
  });
}
function equipment(m,x,y,radio){
  m.group(...follow(x,y,.058),x,()=>{
    surface(m,finish.leather,()=>{
      m.block(0,0,0,.152,.118,.063,0x341f2b,.024);
      m.block(0,0,.021,.141,.102,.059,radio?0x182031:0x90502f,.016);
      if(radio){
        m.block(0,.074,.007,.149,.131,.059,0x263040,.013);
        m.rod(-.043,.127,.01,-.051,.216,-.006,.011,ink,7);
        m.block(0,.1,.042,.083,.028,.012,0x7ecacb,.005);
        for(let i=0;i<3;i++)m.block(0,.061-i*.019,.042,.081,.009,.008,ink,.004);
        bead(m,.044,.109,.041,.009,0x93ed47);
      }else{
        for(const d of sides){
          const x=d*.031;
          m.rod(x,.033,.012,x+d*.014,.179,.003,.014,silver,7);
          m.rod(x+d*.005,.081,.007,x+d*.009,.138,.005,.021,d===1?0xc63323:0xffb820,7);
        }
      }
      m.block(0,-.011,.049,.148,.052,.015,radio?steel:0x623121,.009);
      bead(m,0,-.01,.061,.014,radio?silver:brass);
    });
  },1,.231);
}

export function turnout(m,id,dark,c,trim) {
  const driver=id==='carpark_attendant',fire=id==='firefighter',safety=id==='estate_technician';
  const line=fire?0x232035:safety?0x1b4947:0x823d2d;
  const belt=driver?.424:.397;
  const height=driver?.562:.589;
  for(const y of [belt,height])tape(m,y,fire?.081:.069,trim,safety?0xb8c314:line);
  for(const d of sides){
    const neck=(u,v)=>{
      const drop=driver?.147:fire?.097:.122;
      const a=.026+u*(driver?1.236:1.688);
      const lift=Math.sin(a);
      return follow(a*d,.695-drop+.043*v+drop*lift+.045*v*lift,(driver?.051-.032*u:.047)+.03*Math.sin(Math.PI*v));
    };
    sheet(m,neck,16,5,(u,v)=>tint(driver?ink:fire?dark:0xe5ef4b,.741+.363*v),d<0);
    piping(m,t=>neck(t,.87),16,.008,driver?gold:safety?pearl:steel,5);
    if(driver)continue;
    // A load-bearing strap curls round the shoulder into its buckle.
    // A shorter back yoke clears the oxygen cylinders or work pouch.
    const web=(u,v,r=0)=>{
      const a=(.449+.222*Math.sin(Math.PI*.5*v)+.136*(u-.5))*d;
      return follow(a,.353+.426*v,.05+.008*v+.007*Math.cos(13*v)+r);
    };
    const canvas=fire?0x181a27:0xcfdb34;
    sheet(m,web,5,13,(u,v)=>tint(canvas,.866+.213*Math.sin(u*Math.PI)),d<0);
    for(const u of [0,1])piping(m,t=>web(u,t),11,.006,line,5);
    if(safety)sheet(m,(u,v)=>web(.282+.431*u,v,.007),3,9,silver,d<0);
    m.group(...web(.5,.364,.017),d*.539,()=>{
      m.block(0,0,0,.104,.092,.018,ink,.011);
      m.block(0,0,.012,.098,.081,.014,silver,.01);
      m.block(0,0,.022,.074,.057,.009,canvas,.005);
      m.block(0,0,.027,.09,.014,.011,steel,.005);
    },1,.072,-d*.12);
    const flap=(u,v)=>follow(d*(.238+.527*u),.286+.076*v+.029*(u-.39)**2,.036+.026*v);
    sheet(m,flap,11,4,(u,v)=>tint(c,.856+.249*v),d<0);
    piping(m,t=>flap(t,0),10,.008,line);
    bead(m,...flap(.51,.365),.015,silver);
  }
  const closure=(u,v,r=0)=>follow((u-.5)*.248,.286+(driver?.314:.361)*v,.048+.014*Math.sin(15*v)+r);
  sheet(m,closure,5,11,(u,v)=>tint(dark,.857+.319*u));
  for(const u of [0,1])piping(m,t=>closure(u,t),12,.007,line,5);
  for(let j=0;j<3;j++)m.group(...closure(.5,.218+.328*j,.009),0,()=>{
    if(fire){
      m.block(0,0,0,.133,.035,.021,ink,.006);
      m.block(.013,0,.012,.073,.019,.016,brass,.006);
      bead(m,-.028,0,.021,.013,gleam);
    }else{
      m.ellipsoid(0,0,0,.028,.029,.014,line,11,6);
      m.ellipsoid(0,0,.009,.024,.024,.014,driver?gold:silver,11,6);
      bead(m,-.007,.007,.022,.007,pearl);
    }
  },1,.147);
  if(driver){
    m.group(...follow(.551,.531,.05),.551,()=>{
      for(const d of [0,1,2])m.block(.006*d,.019*d,-.011*d,.136,.119,.014,pearl,.008);
      m.block(0,-.044,.013,.15,.076,.023,c,.01);
      m.block(0,.024,.014,.079,.016,.008,0xa34121,.003);
      m.block(.026,.061,.006,.017,.065,.017,silver,.004);
    },1,.195,-.056);
  }else equipment(m,-.666,.51,fire);
}

export function breathingSet(m){
  m.group(0,.571,-.468,Math.PI,()=>{
    m.block(0,0,-.083,.459,.429,.073,ink,.043);
    for(const d of sides)m.group(.124*d,0,0,0,()=>{
      surface(m,finish.metal,()=>{
        m.lathe([[-.235,0,0,ink],[-.231,.078,.073,ink],[-.209,.105,.104,0x353947],
          [-.185,.112,.112,ink],[-.157,.114,.114,0xb87819],[-.124,.114,.114,0xffce32],
          [.173,.114,.114,0xffdb3f],[.212,.107,.107,0xf5b029],[.247,.086,.086,0xe39a17],
          [.259,.053,.053,0xc27315],[.267,.043,.043,brass],[.288,.043,.043,silver],
          [.293,.032,.032,ink],[.314,.029,.029,gold],[.316,0,0]],16,true,true);
        m.rod(-.044,.304,0,.044,.304,0,.021,0xe3312b,8);
      });
      for(const v of [-.104,.119]){
        m.frustum(0,v,0,.119,.119,.046,ink,16);
        if(!m.coarse)m.frustum(0,v-.011,0,.12,.12,.007,steel,16);
      }
      m.block(0,.022,.117,.094,.12,.007,pearl,.009);
      if(!m.coarse){
        for(let i=-2;i<3;i++)m.box(0,.017*i+.021,.122,i===2?.072:.056,.008,.006,i===2?0xc93d20:ink);
      }
      m.curve([[.019*d,.304,-.024,.017,ink],[.106*d,.279,-.022,.019],
        [.14*d,.164,-.007,.018],[.157*d,.033,.026,.018],[.127*d,-.102,.039,.012]],8);
    });
    for(const v of [-.106,.116]){
      m.block(0,v,.119,.344,.042,.017,ink,.006);
      m.block(0,v,.129,.092,.059,.016,silver,.005);
      m.block(0,v,.14,.063,.034,.01,ink,.004);
    }
  });
}
