import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { courses,mix } from '../../preview-3d/carpentry.js';
import { sheet,piping } from '../../preview-3d/modelling.js';
import { jade,slate,ink,teak,wood,jute,cedar,gold,pink,pearl,silver,sides,tau,loop } from './details.js';

export function vessel(m,x,y,z,c,s=.175,pattern=0){
  const deep=mix(c,0x471a1e,.451),light=mix(c,0xffd295,.346);
  m.group(x,y,z,0,()=>{
    surface(m,F.glaze,()=>m.lathe([[0,.499,.499,deep],[.043,.552,.552,c],[.122,.52,.52,deep],
      [.322,.794,.794,c],[.598,.961,.961,c],[.803,1,1,light],[.971,.912,.912,c],
      [1.187,.693,.693,c],[1.279,.528,.528,deep],[1.427,.488,.488,c],
      [1.49,.573,.573,light],[1.56,.598,.598,light],[1.62,.499,.499,c],
      [1.613,.431,.431,deep],[1.432,.419,.419,teak],[1.343,0,0,ink]],17,true,true));
    surface(m,F.glaze,()=>m.frustum(0,.889,0,.993,.983,.033,light,18));
    if(pattern&&!m.coarse)surface(m,F.glaze,()=>{
      // The slip decoration wraps around the shoulder and returns at the
      // seam. Each jar has a different number of strokes per turn.
      const count=48;
      const rim=(t,d)=>{
        const a=tau*t;
        const b=.151*Math.sin(a*pattern)+.018*d;
        const r=b>=0?1.022-b*.488:1.022+b*.187;
        return [r*Math.sin(a),.811+b,r*Math.cos(a)];
      };
      for(const d of sides)piping(m,t=>rim(t,d),count,.018,c===pearl?0x224a88:0xffce72,4);
      for(let i=0;i<pattern;i++){
        const a=tau*i/ pattern;
        m.ellipsoid(.958*Math.sin(a),.646,.958*Math.cos(a),.047,.067,.047,c===pearl?0x32579c:pearl,5,3);
      }
    });
  },s);
}
export function flask(m,x,y,z,c){
  m.group(x,y,z,0,()=>{
    surface(m,F.glazing,()=>{
      m.lathe([[.002,.059,.059,0x477887],[.031,.091,.092,c],[.097,.102,.102,c],
        [.127,.093,.095,mix(c,pearl,.368)],[.136,.09,.09,pearl],[.17,.067,.067,0x83cdd5],
        [.203,.039,.039,0x9adfe1],[.241,.041,.041,0x76b5bf],[.246,.057,.057,0x9dded9],
        [.269,.054,.054,pearl],[.272,.036,.036,0xc7fff3]],13,true,true);
      m.ellipsoid(-.034,.128,.08,.012,.046,.007,pearl,7,4);
    });
    m.frustum(0,.283,0,.034,.042,.046,cedar,10);
  });
}
export function cup(m,x,y,z,liquid,c){
  m.group(x,y,z,0,()=>{
    surface(m,F.glaze,()=>m.lathe([[0,.064,.064,0xbab3a9],[.021,.071,.071,pearl],
      [.067,.092,.092,pearl],[.079,.096,.096,c],[.086,.099,.099,pearl],
      [.114,.106,.106,pearl],[.124,.099,.099,0xe4d6c5],[.115,.092,.092,pearl],
      [.101,.089,.089,liquid],[.101,0,0,liquid]],13,true));
    m.ellipsoid(-.043,.109,.049,.029,.005,.011,mix(liquid,pearl,.566),6,4);
  });
}
export function steamer(m,x,y,z,lid,lod){
  m.group(x,y,z,0,()=>{
    surface(m,F.cane,()=>{
      m.lathe([[0,.204,.204,teak],[.028,.231,.231,0xc47f36],[.046,.226,.226,jute],
        [.121,.229,.229,wood],[.129,.238,.238,cedar],[.147,.238,.238,0xffd982],
        [.159,.223,.223,wood],[.157,.209,.209,wood],[.119,.201,.201,0x956034],
        [.118,0,0,0xc07734]],18,true);
      if(!lod)for(let i=0;i<16;i++){
        const a=tau*i/16;
        m.group(0,0,0,a,()=>{
          m.rod(-.011,.046,.229,.011,.122,.233,.005,i%3?0xe3a349:wood,4);
          if(lid)m.rod(.027,.151,.227,.029,.213,.048,.009,jute,4);
        });
      }
      if(lid){
        m.lathe([[.143,.222,.222,wood],[.166,.232,.232,cedar],[.202,.107,.107,jute],
          [.212,0,0,jute]],17,true);
        loop(m,0,.216,0,.051,.037,.011,wood,12);
      }
    });
  });
}
export function teaTin(m,x,y,z,c,lod){
  m.group(x,y,z,0,()=>{
    surface(m,F.glaze,()=>m.lathe([[0,.084,.084,teak],[.017,.107,.107,gold],
      [.027,.106,.106,c],[.229,.103,.103,c],[.245,.089,.089,teak],
      [.254,.107,.107,gold],[.283,.102,.102,0xffd657],[.291,.067,.067,gold],
      [.296,0,0,gold]],14,true));
    if(!lod){
      m.frustum(0,.311,0,.026,.026,.037,gold,8);
      m.ellipsoid(0,.117,.101,.062,.062,.009,pearl,9,5);
      for(const d of sides)m.group(.015*d,.118,.112,0,()=>{
        m.ellipsoid(0,.011,0,.013,.028,.007,jade,6,4);
      },1,0,-.596*d);
    }
  });
}

function motif(m,x,y,z,r,c){
  // Wax-resist petals lie on the cloth. Keep the printed face separate
  // from the threads so the edges of the pattern remain crisp.
  m.group(x,y,z,0,()=>{
    for(let i=0;i<7;i++)m.group(0,0,0,0,()=>{
      m.tri([0,.071,0],[-.175,.667,0],[.175,.667,0],c);
      m.quad([-.175,.667,0],[-.09,.899,0],[.042,.963,0],[.175,.667,0],c);
      m.tri([0,.337,.01],[.056,.793,.01],[-.013,.68,.01],0xeb6346);
    },1,0,i*tau/7);
  },r);
}
export function textile(m,lod) {
  surface(m,F.cloth,()=>{
    m.group(0,.649,.189,0,()=>{
      // The tensioned centre carries the wax print. Outside the print
      // the free selvages soften and ripple slightly between the rollers.
      const cloth=(s,t)=>{
        const x=.343*s,y=1.035*(t-.5),f=Math.sin(Math.PI*t);
        return [x,y,.012+f*(.013*Math.sin(34*x+.59*t)-.008)*s**4];
      };
      if(lod)m.box(0,0,0,.674,1.048,.025,0xb51b4a);
      else sheet(m,(u,v)=>cloth(2*u-1,v),26,18,(u,v)=>mix(0x9e123b,0xdc2356,.39+.19*Math.cos(22*u+v)),false);
      for(const d of sides){
        if(lod){
          m.box(.282*d,0,.013,.027,1.041,.012,jute);
          continue;
        }
        for(const s of [.777,.846,.984])piping(m,t=>cloth(d*s,t),14,s>.96?.006:.004,s>.96?pink:jute,4);
        for(let j=0;j<18;j++){
          const t=(j+.5)/18;
          const at=(s,t)=>{const p=cloth(s*d,t);p[2]+=.003;return p;};
          m.quad(at(.794,t),at(.898,t-.024),at(.959,t),at(.898,t+.024),jute);
          m.tri(at(.851,t),at(.898,t+.014),at(.923,t),pink);
        }
      }
      for(let i=-1;i<2;i++){
        motif(m,.025*i,i*.297,.019,i?.104:.177,i?jute:gold);
        for(const d of sides){
          if(!lod)m.curve([[0,.221*i,.023,.009,jute],[.137*d,.272*i-.061,.023,.009,jute],
            [.199*d,.274*i+.043,.023,.007,gold],[.131*d,.267*i+.086,.023,.003,pink]],4);
        }
      }
      if(!lod)for(const d of sides)for(let j=-10;j<=10;j++)m.rod(.24*d,j*.047,.007,.24*d,j*.047,.021,.009,gold,5);
    },1,-.321);
    m.rod(-.511,.121,.428,-.139,.121,.428,.106,0xb31f49,14);
    for(let i=0;i<4;i++)m.rod(-.473+i*.096,.121,.427,-.446+i*.096,.121,.427,.108,jute,13);
    for(const d of sides)for(let i=0;i<4;i++)m.rod(-.324+d*.188,.121,.426,-.324+d*(.192+i*.002),.121,.426,.104-.022*i,i%2?teak:jute,13);
  });
  vessel(m,.337,.03,.329,0xda4c59,.134);
  m.rod(.341,.213,.314,.501,.431,.261,.016,wood,6);
}

export function latheBench(m,lod){
  for(const d of sides){
    for(let i=0;i<3;i++)m.block(.394*d,.558+i*.079,-.164,.376,.071,.333,i%2?cedar:jute,.012);
  }
  surface(m,F.bark,()=>{
    m.rod(-.431,.652,.153,-.073,.652,.153,.151,wood,13);
    for(let j=0;j<5;j++)m.rod(-.081,.652,.153,-.069+.004*j,.652,.153,.152-.027*j,j%2?cedar:jute,14);
    m.rod(-.374,.648,.152,-.253,.648,.152,.157,0xf2ac56,15);
  });
  for(const d of sides){
    m.rod(.546*d,.536,.252,.546*d,.536,.357,.042,slate,9);
    m.box(0,.396,.358*d,1.086,.059,.031,teak);
    m.box(0,.448,.371*d,1.188,.033,.027,jute);
    m.box(.421*d,.276,0,.057,.043,.532,wood);
    if(!lod)for(let j=0;j<6;j++){
      const x=(.044+.056*j)*d,z=.18+.23*Math.cos(3.521*j+d);
      m.group(x,.013+.008*(j%2),z,.723*j,()=>{
        m.box(0,0,0,.033+.012*(j%3),.024,.119,j%2?cedar:jute);
      },1,-.027,.126*d);
    }
  }
  // A cantilever holds the fixed guard just outside the rotating teeth.
  // Leave the cutting edge and the log visible from both sides.
  surface(m,F.zinc,()=>{
    m.box(0,.663,-.329,.081,.346,.073,slate);
    m.box(0,.814,-.249,.086,.058,.187,ink);
    const casing=(t,d,r)=>{
      const a=-1.018+t*1.718;
      return [d*.078,.616+r*Math.cos(a),.009+r*Math.sin(a)];
    };
    for(const d of sides){
      sheet(m,(t,v)=>casing(t,d,.213+.111*v),11,3,0xcb501d,d>0);
      piping(m,t=>casing(t,d,.315),11,.014,gold,5);
      for(const t of [.16,.81])m.ellipsoid(...casing(t,d,.254),.021,.019,.019,silver,6,4);
    }
    sheet(m,(t,v)=>casing(t,v*2-1,.321),11,3,0xff9428);
    m.box(.316,.419,.381,.238,.093,.069,slate);
    m.rod(.314,.421,.404,.314,.421,.445,.038,0xd52a21,9);
    m.rod(.24,.421,.402,.24,.421,.431,.026,jade,9);
  });
}

export function flywheel(m,t) {
  surface(m,F.zinc,()=>{
    m.rod(-.017,.616,.009,.017,.616,.009,.248,silver,21);
    for(let j=0;j<23;j++)m.group(0,.616,.009,0,()=>{
      for(const d of sides)m.tri([.016*d,.241,-.041],[.016*d,.279,.016],[.016*d,.241,.022],slate);
      m.quad([.016,.241,-.041],[.016,.279,.016],[-.016,.279,.016],[-.016,.241,-.041],silver);
    },1,j*tau/23+t*3.6);
    m.rod(-.051,.616,.009,.051,.616,.009,.064,slate,12);
    m.rod(.037,.616,.009,.069,.616,.009,.024,ink,8);
    m.group(.633,.494,0,Math.PI/2,()=>{
      loop(m,0,0,0,.155,.155,.027,slate,18);
      for(let j=0;j<3;j++)m.group(0,0,0,0,()=>{
        m.rod(0,0,0,0,.147,0,.018,silver,7);
        if(!j)m.rod(0,.154,0,0,.154,.127,.026,wood,8);
      },1,0,t*3.6+j*tau/3);
    });
  });
}
export function wheel(m,lod){
  surface(m,F.timber,()=>courses(m,0,.038,[[.028,.471,.427,.087,teak],[.134,.456,.402,.073,wood],
    [.138,.429,.383,.081,cedar]],2));
  if(!lod)for(let j=0;j<3;j++){
    const r=.253-.058*j;
    m.frustum(0,.705,.061,r,r,.008,j?0xa78055:0xffcb74,17);
  }
  if(!lod)surface(m,F.metal,()=>{
    for(const r of [.081,.137,.201,.253])piping(m,t=>[r*Math.sin(t*tau),.713,.061+r*Math.cos(t*tau)],27,.004,slate,4);
    for(const d of sides){
      m.frustum(d*.19,.71,.061,.011,.009,.019,silver,7);
      // Bolts and bearings hold the two wooden flywheel braces.
      m.rod(d*.197,.394,.069,d*.418,.189,.251,.018,slate,7);
      m.ellipsoid(.407*d,.204,.248,.025,.023,.026,silver,6,3);
    }
  });
}
