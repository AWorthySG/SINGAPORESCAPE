import {sheet,piping,tint} from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {bead,brass,gleam,gold,ink,pearl,sides,silver} from './figure.js';
import {blossom} from './garland.js';
import {follow} from './regalia.js';

// The hems are turned under. Each decoration uses the outer pocket as
// its pattern, including the fold pulled forward by a tool inside.
export function pocket(m,id,pattern,dye,dark,thread){
  const tea=id==='bubble_tea_barista',coffee=id==='kopitiam_barista';
  const pink=id==='florist',stripes=id==='barber';
  const tailor=id==='tailor',chef=id==='hawker';
  const c=pink?0xd53963:tea?0xf5a573:coffee?0x9c532d:chef?0xfff1d2:tint(dye,.841);
  const outer=(u,v,w=0)=>{
    const x=u*2-1;
    const [a,b,z]=pattern(.5+.321*x*(1-.071*(1-v)**2),
      .187+.367*v+.036*x*x*(1-v));
    const round=.038*Math.max(0,Math.sin(Math.PI*u));
    const t=.013+.017*v+.006*Math.sin(u*14)*v;
    return [a,b,z+t+round+.018*Math.sin(Math.PI*v)+w];
  };
  sheet(m,outer,18,7,(u,v)=>tint(c,1-.206*v**5+.112*Math.sin(10*u+2*v)*u*u));
  sheet(m,(u,v)=>outer(u,1,-.044*v),18,2,tint(dark,.543));
  for(const v of [0,1])piping(m,t=>outer(t,v),19,v?.012:.009,v?dark:tint(dark,1.141));
  for(const u of [0,1]){
    sheet(m,(t,v)=>outer(u,t,-v*.023),6,2,dark,u===1);
    piping(m,t=>outer(u,t),7,.009,dark);
    bead(m,...outer(u,.911,.009),.015,chef?brass:gold);
  }
  if(!m.coarse){
    for(let i=0;i<10;i++)piping(m,t=>outer(.036+.093*(i+t*.591),.083,.006),2,.0036,thread,4);
    for(const u of [.037,.963])for(let j=0;j<5;j++)piping(m,t=>outer(u,.144+.144*(j+.57*t),.005),2,.0035,thread,4);
  }
  const emblem=(draw,y=.543)=>m.group(...outer(.5,y,.008),0,draw,1,.211);
  if(tailor){
    // A spool pokes out of a split pocket beside the measuring tape.
    piping(m,t=>outer(.38,t),7,.007,thread);
    m.group(...outer(.267,.979,-.016),-.106,()=>{
      m.frustum(0,.036,0,.038,.037,.119,0xe65e86,12);
      for(const d of sides)m.frustum(0,.036+.048*d,0,.044,.045,.016,0xffefcf,13);
      for(let j=0;j<4;j++)m.frustum(0,.029+.014*j,0,.039,.039,.006,0xff99b9,10);
    },1,.156,.182);
    emblem(()=>{
      m.group(.043,0,.004,0,()=>{
        m.ellipsoid(0,0,0,.046,.044,.015,0xf18bbb,14,6);
        for(const d of sides)for(const f of sides)bead(m,d*.014,f*.013,.012,.007,dark);
        for(const d of sides)m.rod(d*.014,.013,.017,-.014*d,-.013,.017,.004,pearl,4);
      });
    });
  }else if(id==='durian_seller'){
    emblem(()=>{
      m.ellipsoid(0,0,0,.071,.064,.015,0x8fa329,12,5);
      m.rod(.013,.05,.006,.041,.089,.009,.013,0x49271c,6);
      for(let j=-2;j<3;j++)for(let k=-1;k<2;k++){
        const x=j*.025,y=k*.029-.006*Math.abs(j);
        m.tri([x-.016,y-.01,.013],[x+.016,y-.01,.013],[x,y+.028,.033],j%2?thread:0xffd458);
      }
    });
  }else if(stripes){
    for(let j=0;j<9;j++){
      const paint=j%3===0?0x4081af:j%3===1?pearl:0xd1394b;
      sheet(m,(u,v)=>outer(.043+.089*(j+u)+.104*v,.154+.692*v,.008),3,5,paint);
    }
    for(const v of [.153,.846])piping(m,u=>outer(.043+.801*u+.104*((v-.154)/.692),v,.009),14,.007,pearl,5);
  }else if(pink){
    emblem(()=>{
      for(const d of sides)m.group(.072*d,-.016,.004,0,()=>{
        m.ellipsoid(0,0,0,.031,.043,.012,0x82bc37,10,5);
      },1,0,-.967*d);
      m.group(0,0,0,0,()=>blossom(m,pearl,0xffb21c),.072);
    });
  }else if(coffee){
    emblem(()=>{
      for(const d of sides)m.group(.022*d,0,0,0,()=>{
        m.ellipsoid(0,0,0,.037,.061,.018,0x572920,13,7);
        m.ellipsoid(.008*d,.009,.012,.011,.036,.007,0x8b4631,11,5);
      },1,0,.409);
      m.curve([[-.028,.052,.018,.002,0xffd291],[.007,.014,.019,.006],
        [-.003,-.011,.019,.006],[.031,-.047,.016,.002]],6);
    });
  }else if(tea){
    for(let j=0;j<7;j++){
      const t=.213+j*.098;
      const [x,y,z]=outer(t,j%2?.616:.343,.006);
      m.ellipsoid(x,y,z,.018,.019,.008,0x442436,10,5);
      bead(m,x-.005,y+.008,z+.007,.0046,pearl);
    }
  }else if(chef){
    for(const v of [.232,.729])piping(m,t=>outer(t,v,.004),16,.007,0xec4959,5);
    m.group(...outer(.72,.953,-.023),.2,()=>{
      surface(m,finish.metal,()=>{
        m.rod(0,-.022,0,.023,.089,-.031,.008,silver,7);
        m.ellipsoid(.028,.107,-.039,.024,.037,.011,silver,10,6);
      });
    },1,.21);
  }
}

export function apronBands(m,pattern,dark,thread){
  for(const d of sides){
    const clasp=pattern(d===1?.939:.061,.928);
    const strap=(t,v)=>{
      const u=t*(1.098-.098*t);
      const p=follow(d*(.451+.39*u+.15*(v-.5)),.692+.112*u,.054-.023*t);
      return [p[0]+.018*t*d,p[1],p[2]-.016*t];
    };
    sheet(m,strap,6,4,(u,v)=>tint(dark,1.03+.26*v),d>0);
    piping(m,t=>strap(t,.166),6,.004,thread,5);
    m.group(...clasp,d*.438,()=>{
      surface(m,finish.metal,()=>{
        m.ellipsoid(0,0,.013,.031,.031,.014,brass,10,6);
        m.ellipsoid(0,0,.019,.026,.026,.014,gold,10,6);
        bead(m,-.007,.009,.031,.007,gleam);
      });
    });
    const rear=(t,v)=>follow(Math.PI+d*(.842-1.277*t+.173*(v-.5)),
      .769-.305*t,.023+(1+d)*.008);
    sheet(m,rear,12,3,(u,v)=>tint(dark,.916+.332*v),d<0);
    if(!m.coarse)for(const v of [.091,.909])piping(m,u=>rear(u,v),12,.004,thread,5);
  }
}
