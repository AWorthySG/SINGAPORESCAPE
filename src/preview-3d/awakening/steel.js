import { sides,tau,gold,gleam,pearl,brass,scarlet,ice,leaf,copper,bead,stroke,badge,loop,
  wave,orbit,arc,feather,paw,cut,bell,leafBlade,spark,tower,flare,crest } from './shapes.js';

// Path order is the game's save order. The brief envelope at the entrance
// and exit belongs to the caller. Each motion owns its action in between.
export const steel={
  rogue:[
    // Jade Viper, Moonwing and Veil Keeper
    ({m,c,t,k})=>orbit(m,2,.842,0,t*2.82,()=>{
      m.sweep([[.245,0,0,.093,c],[-.06,.47*k,.092,.109,c],[-.175,1.136*k,.043,.067,c],
        [.09,1.221*k,-.15,.143,c],[.244,.935*k,-.233,.008,gleam]],7);
      for(const d of sides)m.frustum(.14,1.014*k,-.149+d*.063,.003,.041,.289,pearl,5);
    }),
    ({m,c,t,k})=>orbit(m,4,.776+.536*k,.52+k*.729,t*2.56,(i)=>{
      m.group(0,.18*Math.sin(t*8+i),0,-.694,()=>feather(m,c,.753),1,.43,-1.177);
    }),
    ({m,c,k,t})=>{for(let i=0;i<3;i++)arc(m,.141+i*.119,.883+i*.093,t*5.7+i*1.38,tau*.69,c,.081,k*(1.341-i*.25));},
  ],
  swordsman:[
    ({m,c,k,t})=>{
      orbit(m,9,.891+k*.491,.297,t*.48,i=>m.group(0,0,0,0,()=>feather(m,i%2?c:gold,.468+.593*wave(i)),1,.696));
      for(const d of sides)m.group(d*.623,1.036,0,d*.326,()=>paw(m,c,true),1.063,0,d*(k-.636));
    },
    ({m,c,t,k})=>{for(const d of sides){
      arc(m,.086,1.143,t*8+d*1.52,4.32,c,.078,.919);
      m.group(d*.66*(1-k),.957,0,t*3,()=>cut(m,pearl,.873),.853,0,d*(1.719-2.129*k));
    }},
    ({m,c,k})=>orbit(m,5,1.114,0,.166,i=>{
      tower(m,c,k*(i%2?.951:1.275));m.block(.302,.331*k,-.239,.605,.602*k,.119,brass);
    }),
  ],
  corsair:[
    ({m,c,t,f})=>orbit(m,8,.957,0,t*1.44,(i)=>{
      const w=Math.sin(i+t*6)*.26;
      m.sweep([[0,0,0,.128,c],[.147,.399*f,.174,.109,c],[w,.856*f,.238,.082,c],
        [w*1.6,1.229*f,-.081,.067,c],[.256,.763*f,-.386,.017,pearl]],7);
      bead(m,w,.857*f,.318,.056,gleam);
    }),
    ({m,c,t,k})=>orbit(m,3,.829+k*.61,1.474-.733*k,t*3.62,(i,a)=>{
      for(const d of sides)stroke(m,[[0,0,0],[d*.226,.132,.04],[d*.432,.1+.127*Math.sin(11*t+a),.034]],.041,i===0?pearl:c,6);
      arc(m,-.41,.351,1.821,3.46,ice);
    }),
    ({m,c,k,t})=>{
      const fall=1.63*(1-k*k);
      m.group(0,.731+fall,.527,0,()=>{
        loop(m,0,.58,0,.176,.166,.052,gold,13);
        m.rod(0,.425,0,0,-.515,0,.087,c,7);m.box(0,.253,0,.696,.12,.107,gold);
        for(const d of sides)stroke(m,[[0,-.543,0],[d*.353,-.405,0],[d*.505,-.119,0]],.081,c,6);
      });
      arc(m,.079,k*1.339,t,tau,ice,.041);
    },
  ],
  paladin:[
    ({m,c,k,t})=>{
      arc(m,1.471,.717+.282*k,0,tau,gold,.074);
      orbit(m,12,.821,1.416,t*.81,i=>m.frustum(0,.157,0,.121,.009,i%2?.366:.55,i%2?c:gleam,5));
    },
    ({m,c,t,k})=>orbit(m,3,.883,.673,t*1.7,()=>{
      m.group(0,0,0,0,()=>{
        m.frustum(0,0,0,.058,.131,.613,gold,7);
        m.frustum(0,.403,0,.124,.309,.246,c,10);m.frustum(0,.554,0,.31,.235,.055,gleam,10);
        arc(m,.703,.251*k,.47,tau,pearl,.021);
      },1,1.403-k*.907);
    }),
    ({m,c,t,f})=>orbit(m,4,.793,.711+.569*f,.128,i=>m.group(0,0,0,0,()=>bell(m,c),1.281,0,Math.sin(t*12+i)*.422)),
  ],
  knight:[
    ({m,c,t,k})=>orbit(m,5,.898,0,-t*3.35,i=>flare(m,c,.857+.76*wave(i+9*t)*k)),
    ({m,c,t,k})=>orbit(m,3,.949,1.877-1.41*k,2.41*t,()=>{
      for(let i=-1;i<=1;i++)m.sweep([[i*.162,.271,0,.084,c],[i*.114,.102,-.09,.066,gold],[i*.092,-.391,-.287,.004,pearl]],5);
    }),
    ({m,c,t,k})=>{
      arc(m,1.432,.622,0,tau,c,.083);
      orbit(m,7,.652,1.436,t*.832,i=>{
        m.tri([-.327,0,-.083],[.327,0,-.083],[0,.336*k,.031],gold);
        bead(m,0,.36*k,.029,.082,i%2?c:gleam);
      });
    },
  ],
  berserker:[
    ({m,c,k})=>{
      for(const d of sides)m.sweep([[d*.876,.157,-.597,.213,c],[d*.649,.238,.203,.144,c],[d*.531,.466,.672,.124,gleam],
        [d*.582,.858+.479*k,.761,.001,pearl]],8);
    },
    ({m,c,t})=>orbit(m,7,.993,.641,t*4.61,(i,a)=>{
      m.group(0,.276*Math.sin(a*2),0,0,()=>m.frustum(0,0,0,.121,.004,.711,i%2?ice:c,4),1,-.31,1.674);
    }),
    ({m,c,k,f})=>{for(const d of sides)m.group(d*(1.479-.776*k),.726,0,-d*.658,()=>paw(m,c),1.16+.381*f,0,d*.739);},
  ],
  juggernaut:[
    ({m,c,k,t})=>{
      orbit(m,6,.714,0,t*.556,i=>m.frustum(0,.297,0,.295,.186,.59*(1+wave(i)),copper,6));
      orbit(m,4,.314,.086,t*2.1,i=>flare(m,c,.629+.96*k*wave(9*t+i)));
    },
    ({m,c,t})=>{for(const d of sides)m.group(.812*d,.774,0,d*1.57,()=>{
      loop(m,0,0,0,.641,.641,.071,c,16);
      for(let j=0;j<5;j++)m.group(0,0,0,0,()=>stroke(m,[[0,0,0],[.096,.336,.041],[0,.612,0]],.039,gleam,5),1,0,t*6+j*tau/5);
    });},
    ({m,c,k})=>orbit(m,6,1.142,0,.522,i=>m.block(0,.498*k,0,.834,(.973+i%2*.252)*k,.382,c,.085)),
  ],
  gladiator:[
    ({m,c,k})=>{for(const d of sides)m.group(.466*d,1.12,0,0,()=>cut(m,c,.98),1,0,d*(.622-1.416*k));},
    ({m,c,t,f})=>orbit(m,2,.986,.123+.66*f,t*5.31,()=>{
      for(let j=0;j<3;j++)m.group(.129*j,.126*j,0,0,()=>feather(m,j===1?c:pearl,.581),1,0,1.427-.273*j);
    }),
    ({m,c,t})=>orbit(m,10,.837,.263,.353*t,i=>m.group(0,0,0,0,()=>leafBlade(m,i%2?leaf:c,.778),1,.421,.651)),
  ],
  lancer:[
    ({m,c,k,t})=>orbit(m,4,.692,1.854-1.5*k,t,i=>m.group(0,0,0,0,()=>cut(m,i%2?c:gold,.727),1,3.453)),
    ({m,c,t})=>{for(let i=0;i<4;i++)arc(m,.12+i*.121,1.12-i*.073,t*7+i*.492,2.536,i%2?ice:c,.083,.231);},
    ({m,c,k})=>orbit(m,6,.968,0,.318,()=>{
      m.frustum(0,.478*k,0,.098,.066,.958*k,c,6);
      for(const d of sides)stroke(m,[[0,.341*k,0],[.217*d,.476*k,0],[d*.194,.737*k,0]],.059,d>0?c:pearl,5);
    }),
  ],
  brawler:[
    ({m,c,f,k})=>{for(const d of sides)m.group(d*.812,.786,1.53*k-.865,0,()=>{
      m.block(0,0,0,.489,.528,.612,c,.111);m.box(0,-.03,-.246,.481,.482,.144,pearl);
      spark(m,gleam,.431*f);
    });},
    ({m,c,t,f})=>orbit(m,3,.832,1.234*f,t*2.473,()=>paw(m,c,true)),
    ({m,c,t,k})=>{
      for(let i=0;i<3;i++)arc(m,.092+i*.063,1.318-.912*k+i*.182,t+i*2.1,2.79,c,.096);
      orbit(m,8,1.327*k,.197,t,i=>m.block(0,.597*wave(i+8*t),0,.208,.168,.201,copper));
    },
  ],
  samurai:[
    ({m,c,k})=>{for(const d of sides){
      m.group(.256*d,.876,.72,0,()=>m.block(0,0,0,.479,.166,.082,c),1,0,d*.361);
      m.frustum(d*.441,1.223,.713,.106,.003,.615*k,gold,6);
      m.frustum(d*.322,.639,.744,.006,.051,.244,pearl,5);
    }},
    ({m,c,t,f})=>orbit(m,3,1.263-f*.493,.667+f*.643,t*3.726,()=>{
      for(const d of sides)m.tri([0,0,.261],[d*.615,.131,-.117],[0,-.159,-.237],d>0?c:pearl);
    }),
    ({m,c,k})=>{
      for(const d of sides)m.frustum(d*.847,.858*k,0,.12,.083,1.707*k,c,8);
      for(const i of [1,1.349])m.box(0,k*(.707+.758*i),0,1.741*i,.147,.256,i===1?c:gold);
      m.block(0,k*1.599,.14,.294,.477,.079,scarlet);
    },
  ],
  halberdier:[
    ({m,c,t,k})=>{for(let j=0;j<4;j++){
      const z=k*2.31-1.35-j*.471;
      m.group(j%2?.48:-.48,.162+.245*wave(j+14*t),z,0,()=>{
        m.frustum(0,0,0,.228,.273,.231,c,7);arc(m,-.11,.241,.234,4.89,gleam,.042);
      });
    }},
    ({m,c,t,f})=>orbit(m,8,1.128,.167,t*2.42,i=>m.group(0,0,0,0,()=>feather(m,i%2?gold:c,.493+.46*f),1,.623,.624)),
    ({m,c,t})=>orbit(m,4,.867,.348,t*.751,i=>{
      const h=.277*wave(i*3.14+t*12);
      m.frustum(0,h,0,.246,.198,.712,c,9);
      for(let j=-1;j<2;j++)bead(m,.119*j,h-.287,.178,.064,gleam);
    }),
  ],
  monk:[
    ({m,c,k})=>orbit(m,4,1.283*k,.746,.616,()=>{
      m.ellipsoid(0,0,0,.231,.228,.102,c,8,5);
      for(let j=-2;j<3;j++)m.rod(j*.083,.094,0,j*.119,.479-.045*j*j,.039,.05,gold,5);
    }),
    ({m,c,t,k})=>{for(const d of sides)arc(m,.129,.746,t*4+d*1.565,tau,c,.069,1.323*k);},
    ({m,c,t})=>{for(let i=0;i<4;i++)arc(m,.053,.193+1.364*((t+i*.25)%1),0,tau,i%2?c:ice,.033);},
  ],
  dancer:[
    ({m,c,t,f})=>{for(const d of sides)for(let j=0;j<4;j++)m.group(.515*d,.744+.176*f,0,d*.21,()=>feather(m,j%2?c:scarlet,.784+.412*f),1,.28,-d*(.377+.297*j+.361*f));},
    ({m,c,t,k})=>orbit(m,2,.838,.846,t*4.34,()=>{
      for(let i=-3;i<=3;i++)m.group(0,0,0,0,()=>feather(m,i%2?pearl:c,.763),1,0,i*.323*k);
    }),
    ({m,c,t,k})=>orbit(m,7,.893,.077,t*.481,()=>{
      feather(m,c,1.27*k);
      m.ellipsoid(0,1.046*k,.147,.089,.159,.027,gold,8,4);
    }),
  ],
};
