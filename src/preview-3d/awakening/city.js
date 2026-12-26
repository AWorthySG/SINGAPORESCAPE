import { sides,tau,gold,gleam,pearl,ink,brass,scarlet,ice,leaf,teal,copper,bead,stroke,badge,loop,
  wave,orbit,arc,feather,bloom,bell,leafBlade,spark,flare,crest,parcel,ladder,tower,paw,shelter } from './shapes.js';
import { disc,paper,firstAid,signal,heart,cameraFlash } from '../skill-art.js';

function cap(m,c){
  m.frustum(0,.012,0,.183,.243,.193,ink,9);
  m.group(0,.116,0,.77,()=>m.box(0,0,0,.496,.049,.496,c));
  m.rod(0,.174,0,.268,.161,.033,.021,gold,5);
  m.frustum(.269,.049,.036,.059,.019,.251,gold,6);
}
function check(m,c,s){
  stroke(m,[[-.211,0,.021],[-.078,-.127,.027],[.219*s,.246*s,.031]],.046,c,6);
}
function wall(m,c,h) {
  m.box(0,h*.511,0,.816,h,.259,c);
  m.block(0,h,0,.915,.083,.314,gleam);
  for(const d of sides)for(const f of [.319,.71])m.box(d*.178,h*f,.139,.228,.148,.043,ice);
}
function blinker(m,c,t,y=.815) {
  m.rod(0,0,0,0,y,0,.031,ink,6);
  m.block(0,y,0,.254,.554,.181,ink,.053);
  for(let j=0;j<3;j++){
    const lit=t>.244*(2-j);
    bead(m,0,y+.155*(j-1),.08,.072,lit?[c,gold,scarlet][j]:0x485065);
  }
}
function crossing(m,c,n,t,k){
  for(const d of sides)for(let j=0;j<n;j++){
    m.block(d*.776,.047,(j+t*4)%n*2.62/n-1.319,.124,.062,1.54/n,j%2?pearl:c,.022);
  }
  for(const d of sides)m.group(d*.901,0,-.796,0,()=>blinker(m,c,t,k));
}
function cab(m,c,bus=false){
  m.block(0,.222,0,.663,.348,1.137,c,.105);
  if(bus){
    m.block(0,.54,0,.645,.677,1.094,c,.063);
    for(const h of [.493,.727]){
      m.box(0,h,.549,.569,.158,.05,ice);
      for(let j=0;j<3;j++)m.box(0,h,(j-1)*.313,.662,.158,.267,ink);
    }
    m.box(0,.899,0,.566,.06,.996,pearl);
  }else{
    m.block(0,.416,-.053,.587,.343,.681,ice,.103);
    m.box(0,.591,-.051,.433,.038,.514,c);
  }
  for(const d of sides){
    for(const j of sides)m.rod(.237*d,.145,.337*j,.366*d,.145,.337*j,.148,ink,9);
    m.box(.189*d,.243,.564,.157,.087,.052,gleam);
  }
}
function garrison(m,c){
  m.block(0,.2,0,.63,.383,.512,c,.034);
  for(const d of sides)m.box(d*.194,.19,0,.065,.414,.534,brass);
  m.box(0,.226,.277,.124,.113,.048,gleam);
}
function umbrella(m,c,t) {
  m.frustum(0,0,0,.575,.179,.31,c,10);
  m.frustum(0,.177,0,.186,.022,.098,pearl,10);
  m.rod(0,.26,0,0,-.687,0,.033,gold,6);
  m.rod(0,-.66,0,.121,-.761,0,.035,gold,6);
  m.rod(.121,-.764,0,.234,-.63,0,.036,gold,6);
  orbit(m,5,.539,-.158,0,()=>bead(m,0,0,0,.054,gleam));
  orbit(m,6,.613,.264,t*2.796,i=>{
    const h=.347-1.433*((t*2+i*.133)%1);
    m.frustum(0,h,0,.044,0,.173,ice,5);
  });
}
function bed(m,c) {
  m.block(0,.232,0,.867,.337,1.82,pearl,.086);
  m.block(0,.428,.251,.883,.212,1.165,c,.064);
  m.block(0,.491,-.628,.767,.184,.386,gleam,.074);
  for(const d of sides)m.block(0,.374,d*.906,.936,.579,.094,brass,.043);
}
function scissors(m,c,t){
  for(const d of sides)m.group(0,0,0,0,()=>{
    loop(m,0,-.448,0,.121,.174,.052,c,12);
    m.rod(0,-.314,0,0,.072,0,.032,brass,6);
    m.frustum(0,.352,0,.081,0,.872,ice,5);
  },1,0,(.217+.59*wave(12*t))*d);
  bead(m,0,0,.07,.073,gold);
}
function phone(m,c){
  m.block(0,0,0,.429,.729,.107,ink,.049);
  m.block(0,.02,.051,.352,.604,.028,c,.014);
  bead(m,0,-.319,.062,.02,pearl);
}
export const city={
  tuition_teacher:[
    ({m,c,t,k})=>{
      m.group(0,.088,0,.419,()=>{
        m.group(0,0,0,0,()=>paper(m,c),4.61);
        m.group(0,.258,0,0,()=>check(m,c,k),2.571,-Math.PI/2);
      });
      m.group(.854*k-.377,1.217-.425*k,.297-.689*k,0,()=>{
        m.frustum(0,.246,0,.094,.082,.791,c,7);
        m.frustum(0,-.209,0,.012,.086,.166,gold,7);
        m.frustum(0,.629,0,.091,.092,.072,pearl,7);
      },1.47,.274,-.745);
      orbit(m,8,.784,.079,t*.429,(i,a)=>bead(m,0,k*(.314+.338*Math.sin(a)**2),0,.083,scarlet));
    },
    ({m,c,t,k})=>orbit(m,9,.579+.467*k,.125,t*4.521,(i,a)=>{
      const h=1.747*((t+i/9)%1);
      m.group(0,h,0,a*.37,()=>paper(m,c),1.6,1.041*Math.cos(a),.841);
      m.rod(-.664,h-.214,-.042,-.203,h-.067,.036,.021,c,5);
    }),
    ({m,c,t,k})=>{
      arc(m,.093,1.184,0,tau*k,gold,.054);
      orbit(m,5,1.041,.821*k,t*.995,(i,a)=>m.group(0,.132*Math.cos(2*a),0,.031,()=>cap(m,i%2?c:gold),1.046,-.207));
      m.group(0,1.675*k,0,.889*t,()=>spark(m,c,.492));
    },
  ],
  civil_servant:[
    ({m,c,t,k})=>{
      m.group(0,1.057*(1-k)+.273,0,t*2.166,()=>{
        m.block(0,0,0,1.091,.223,.889,c,.043);
        m.block(0,.161,0,.884,.146,.786,brass);
        m.frustum(0,.417,0,.179,.136,.463,brass,9);
        bead(m,0,.711,0,.247,gold);
      });
      arc(m,.094,1.293*k,t,6.17,c,.086);
      orbit(m,6,1.248*k,.092,t,i=>m.group(0,.354*Math.sin(t*Math.PI),0,0,()=>check(m,c,1)));
    },
    ({m,c,t,k})=>{
      for(let i=0;i<4;i++)m.group((i-1.5)*.482,.516+.347*(i%2),2.416*k-1.724-.402*(i%2),0,()=>{
        m.group(0,0,0,0,()=>paper(m,c,true),1.672,.566);
        for(const d of sides)m.group(.221*d,0,0,0,()=>feather(m,c,.426),1,-1.481,d*.962);
        m.rod(0,0,-.224,0,.142,-.873,.026,ice,5);
      });
    },
    ({m,c,t,k})=>orbit(m,4,1.018,.327*k,t*.913,i=>{
      m.block(0,0,0,.684,.485,.254,c,.039);
      m.box(0,.071,.141,.71,.051,.031,brass);
      loop(m,0,.263,0,.107,.091,.024,gold,9);
      m.box(0,.051,.168,.149,.117,.071,gleam);
      m.group(0,.533*k,.009,0,()=>crest(m,i%2?c:gold),.764);
    }),
  ],
  policeman:[
    ({m,c,t,k})=>{
      m.group(0,1.299*k,0,.347,()=>{
        badge(m,0,0,-.14,.776,c,12);
        m.ellipsoid(0,0,.013,.393,.359,.237,gold,9,6);
        for(const d of sides){
          bead(m,.314*d,.302,.02,.141,gleam);
          m.rod(.075*d,.04,.22,.243*d,.149,.163,.037,ink,6);
          bead(m,.098*d,-.124,.177,.136,pearl);
        }
        bead(m,0,-.076,.289,.087,brass);
        m.ellipsoid(0,-.242,.122,.137,.119,.081,scarlet,7,4);
      });
      for(let j=0;j<3;j++)arc(m,.054+.154*j,.237+1.327*((t+.286*j)%1),t,tau,c,.041);
    },
    ({m,c,t,k})=>{
      crossing(m,c,5,t,k);
      for(let j=0;j<3;j++)m.group(0,.114,(2.483*t+.843*j)%2.581-1.292,0,()=>{
        stroke(m,[[-.473,0,-.271],[0,0,0],[.473,0,-.271]],.07,j===2?gleam:c,5);
      });
    },
    ({m,c,t,k})=>orbit(m,5,1.09,0,.767*t,i=>{
      m.group(0,.651*k,.021,0,()=>crest(m,i%2?c:ink),1.228);
      m.rod(-.459,0,0,-.447,.997*k,0,.063,ink,6);
      m.block(-.449,k,.013,.169,.152,.175,i%2?scarlet:ice,.042);
    }),
  ],
  ns_regular:[
    ({m,c,t,k})=>{
      orbit(m,6,1.143,.065,t*.426,(i,a)=>{
        const h=.908+.524*Math.sin(3*a);
        m.rod(0,0,0,0,h*k,0,.035,gold,6);
        m.tri([0,h*k,0],[0,(h-.45)*k,0],[.584,(h-.237)*k,.169*Math.sin(t*13+i)],i%2?c:pearl);
        badge(m,.172,(h-.216)*k,.061,.093,gold,5);
      });
      m.group(0,1.387*k,0,t*4.162,()=>spark(m,gold,.489));
    },
    ({m,c,t,k})=>{
      for(let i=0;i<6;i++)m.group(i%2?.274:-.274,.039,i*.422-1.143,i%2?.134:-.134,()=>{
        const s=Math.max(.082,Math.min(1,t*8-i));
        m.block(0,0,0,.202,.122,.235*s,c,.054);
        m.ellipsoid(0,0,.151,.152,.064,.147*s,gleam,7,4);
      });
      m.group(0,1.014*k,.678,0,()=>{
        m.ellipsoid(0,.011,0,.484,.463,.23,gold,11,7);
        m.box(0,-.201,0,1.563,.372,.574,c);
      });
    },
    ({m,c,t,k})=>orbit(m,4,.892,.896*(1-k),t*.851,i=>{
      garrison(m,c);
      m.group(0,1.239,0,0,()=>{
        m.frustum(0,0,0,.461,.261,.239,i%2?leaf:c,7);
        for(const d of sides)m.rod(.452*d,-.098,0,.225*d,-.977,0,.014,gleam,4);
      },1,.147*(1-k));
    }),
  ],
  unemployed:[
    ({m,c,t,k})=>{
      m.group(0,1.621*k,0,t*2,()=>umbrella(m,c,t),1.636);
      for(const d of sides)stroke(m,[[d*.49,1.57,0],[d*.904,.966,.028],[d*.576,.871,.035],[d*1.279,.048,.098]],.052,gold,6);
    },
    ({m,c,t,k})=>{
      orbit(m,6,1.078,.276,t*3.24,(i,a)=>{
        const y=.591+Math.sin(2*a)*.473;
        m.group(0,y,0,t*3,()=>i%2?paper(m,c,true):disc(m,gold),1.447,t*5);
      });
      m.group(0,1.971*k,0,t*1.051,()=>parcel(m,c),1.169,t*.629);
    },
    ({m,c,t,k})=>{
      for(const d of sides)for(const j of sides){
        m.rod(.738*d,0,.629*j,.738*d,1.537*k,.629*j,.094,pearl,8);
        m.box(.729*d,.307*k,.629*j,.21,.452*k,.221,c);
      }
      m.block(0,1.5*k,0,1.882,.151,1.697,c,.062);
      m.block(0,.194,-.558,1.603,.238,.479,gleam,.046);
      m.group(0,1.799*k,.1,t,()=>heart(m,scarlet),1.376);
    },
  ],
  firefighter:[
    ({m,c,t,k})=>orbit(m,4,1.196,0,t*1.4,i=>{
      m.group(0,.176,0,0,()=>{
        m.frustum(0,.123,0,.173,.143,.51,c,8);
        m.frustum(0,.37,0,.158,.147,.121,gold,8);
        m.frustum(0,.463,0,.124,.058,.073,ink,7);
      });
      m.sweep([[0,.54,0,.076,ice],[.109,.914,-.088,.129,0x46aeee],[.231,1.413*k,-.375,.115,ice],[.209,1.303*k,-.946,.047,pearl]],6);
      bead(m,.273,1.069+.42*wave(i+t*9),-.77,.087,ice);
    }),
    ({m,c,t,k})=>{
      for(const d of sides)m.group(.864*d,0,-.396,d*.584,()=>{
        ladder(m,c,1.746*k);
        for(let j=0;j<2;j++){
          const y=(t*3.34+j*.344)%1.767;
          stroke(m,[[-.19,y,.042],[0,y+.214,.044],[.19,y,.043]],.049,gleam,6);
        }
      },1,-.246,d*.249);
    },
    ({m,c,t,k})=>{
      orbit(m,7,1.321,0,t*.274,()=>flare(m,c,.867*(1-t)));
      orbit(m,7,.947,0,-.117*t,i=>{
        m.block(0,.399*k,0,.724,.834*k,.177,i%2?ice:pearl,.074);
        m.box(0,.531*k,.089,.711,.083,.042,c);
      });
      arc(m,.813*k,.933,0,tau,teal,.087);
    },
  ],
  staff_nurse:[
    ({m,c,t,f})=>{
      for(const d of sides)m.group(0,.58+.349*f,.829*d,0,()=>{
        const x=.628*Math.sin(t*6.31);
        stroke(m,[[-1.096,0,0],[x-.357,0,0],[x-.249,-.315,0],[x,.629*f,0],[x+.172,-.346,0],[x+.298,0,0],[1.1,0,0]],.051,c,6);
        bead(m,1.09,0,0,.073,pearl);
      });
      m.group(0,1.414+.326*f,0,.419,()=>heart(m,c),1.85+.427*wave(t*12));
    },
    ({m,c,t,k})=>{
      orbit(m,4,.873,.281+k*.341,3.141*t,i=>{
        m.group(0,.289*Math.cos(t*7+i),0,0,()=>firstAid(m,c),1.891,0,.254);
      });
      m.group(0,1.554*k,0,t*6,()=>{
        m.frustum(0,0,0,.371,.366,.094,ink,11);
        m.frustum(0,.189,0,.32,.229,.312,c,11);
        m.box(0,.193,0,1.217,.084,.119,ice);
      });
    },
    ({m,c,t,k})=>{
      m.group(0,.012,0,t*.61,()=>bed(m,c),1-.342*(1-k));
      for(const d of sides)m.group(d*.843,.09,0,-.114*d,()=>{
        m.rod(0,0,0,0,1.439*k,0,.042,ice,6);
        m.rod(0,1.361*k,0,.265*d,1.361*k,0,.032,pearl,5);
        m.block(.21*d,1.117*k,0,.214,.364,.127,gleam);
        m.group(.21*d,1.112*k,.094,0,()=>heart(m,scarlet),.471);
      });
    },
  ],
  estate_technician:[
    ({m,c,t,k})=>{
      const tips=[];
      orbit(m,5,1.096,0,t*.59,(i,a)=>{
        const h=.951*k+.288*wave(7*t+i);
        tower(m,ink,h,0);
        bead(m,0,h,0,.159,c);
        tips.push([Math.sin(a)*1.096,h,Math.cos(a)*1.096],[Math.sin(a+.629)*.768,h+.279*Math.cos(t*23+i),.768*Math.cos(a+.629)]);
      });
      stroke(m,[...tips,tips[0]],.036,gleam,5);
    },
    ({m,c,t,k})=>{
      for(const d of sides){
        m.rod(.813*d,0,0,.813*d,1.919,0,.051,c,6);
        m.group(.286*d,1.597*k+.119,.358,0,()=>{
          m.block(0,0,0,.512,.482,.093,c,.03);
          stroke(m,[[-.162,-.086,.062],[0,.101,.061],[.162,-.086,.062]],.044,pearl,6);
        });
      }
      m.block(0,1.191*k,0,1.748,.112,1.133,ice);
      m.block(0,1.928,0,1.749,.101,.364,c);
    },
    ({m,c,t,k})=>orbit(m,6,.937,0,t*.104,(i)=>{
      const h=(.869+.558*(i%2))*k;
      wall(m,i%2?c:teal,h);
      stroke(m,[[-.343,0,.156],[.338,h,.161]],.034,gleam,6);
    }),
  ],
  bus_captain:[
    ({m,c,t,k})=>{
      m.group(0,.069,-1.395+2.822*t,.398*Math.sin(t*4),()=>cab(m,c,true),1.79);
      for(const d of sides) {
        m.rod(.726*d,.075,-1.793,.719*d,.084,1.441,.042,gold,5);
        badge(m,.743*d,.711,k*1.673,.323,c,7);
      }
    },
    ({m,c,t,k})=>{
      for(const d of sides)m.group(.629*d*Math.cos(t*Math.PI),.026,d*(1.331-2.656*t),d*-.431+(d>0?3.141:0),()=>{
        cab(m,d<0?c:gold,true);
        for(const j of sides)m.rod(j*.267,.306,-.577,j*.274,.326,-1.231,.027,c,5);
      },1.108);
      arc(m,.071,1.408,t*6,4.72,c,.057);
    },
    ({m,c,t,k})=>{
      m.group(0,0,-.825,0,()=>shelter(m,c,1.034,k*1.173));
      for(const d of sides)m.group(1.214*d,0,.211,-d*.836,()=>{
        m.rod(0,0,0,0,1.33*k,0,.042,ink,6);
        m.rod(0,1.336*k,0,0,1.432*k,.344,.054,ink,6);
        bead(m,0,1.346*k,.298,.129,gleam);
        m.group(0,1.714*k,.268,0,()=>spark(m,gold,.182));
      });
      m.group(0,.031,1.108-.97*t,3.141,()=>cab(m,c,true),.826);
    },
  ],
  grab_driver:[
    ({m,c,t,k})=>{
      m.group(0,1.012*k+.338,2.47*t-1.376,.382,()=>{
        m.ellipsoid(0,0,0,.168,.152,.908,pearl,9,6);
        for(const d of sides){
          m.tri([0,0,.509],[.967*d,0,-.275],[0,0,-.14],c);
          m.rod(.367*d,-.069,.221,.367*d,-.069,-.151,.099,c,8);
        }
        m.tri([0,0,-.497],[0,.469,-.904],[0,0,-.854],gold);
      },1,-.147);
      m.group(-.346,.043,-1.095+k*1.647,-.191,()=>cab(m,c),1.237);
    },
    ({m,c,t,k})=>{
      orbit(m,5,1.245,.071,-t*.125,i=>shelter(m,i%2?c:teal,.594,k*(.608+.514*(i%2))));
      orbit(m,1,.786,.041,t*tau,()=>m.group(0,0,0,Math.PI/2,()=>cab(m,c),.931));
      arc(m,.07,.864,0,tau,gleam,.057);
    },
    ({m,c,t,k})=>{
      const u=t*4.493;
      m.group(1.171*Math.cos(u),.074,.937*Math.sin(u),-u,()=>cab(m,c),1.145);
      arc(m,.046,1.037,1.571-u,3.75,c,.097);
      orbit(m,4,1.14,.804,t*.563,(i,a)=>m.group(0,.521*wave(2*a),0,0,()=>spark(m,i%2?gold:ice,.185)));
      m.group(0,1.714*k,0,t*.7,()=>arc(m,0,.44,.082,4.941,gleam,.14),1,-1.452);
    },
  ],
  barber:[
    ({m,c,t,k})=>{
      for(const d of sides){
        m.rod(1.265*d,.896,0,.148*d*k,.886-.376*k,.029,.097,c,7);
        m.rod(d*1.306,0,0,d*1.306,1.203,0,.064,gold,6);
        bead(m,1.306*d,1.215,0,.114,gleam);
      }
      m.group(0,.531+.47*k,.201,.293,()=>scissors(m,c,t),1.446,0,.106);
    },
    ({m,c,t,k})=>{
      orbit(m,2,.988,.077,t*4.681,()=>{
        m.group(0,0,0,0,()=>{
          m.block(0,0,0,.768,.084,.077,c);
          for(let i=0;i<8;i++)m.box(-.297+i*.085,.141,0,.043,.25+i*.022,.066,pearl);
        },1.309,.361,.696*k);
      });
      stroke(m,[[-.479,1.789,-.021],[.141,1.114,0],[-.241,.863,.014],[.543,.15,.054]],.084,ice,6);
    },
    ({m,c,t,k})=>{
      orbit(m,3,1.067,.654,t*1.676,(i,a)=>{
        m.group(0,.203*Math.cos(a*2),0,0,()=>{
          m.rod(-.428,0,0,.428,0,0,.224,pearl,9);
          for(const d of sides)m.rod(.259*d,0,0,.324*d,0,0,.234,c,9);
          stroke(m,[[0,.236,0],[-.083,.443,.016],[.104,.714,.042],[-.049,1.017*k,-.103]],.034,ice,6);
        },1,0,.224);
      });
    },
  ],
  florist:[
    ({m,c,t,k})=>orbit(m,6,.931,0,t*1.293,(i,a)=>{
      const y=(1-k)*1.784+.198+.516*wave(a*3);
      m.group(0,y,0,.233,()=>{
        m.frustum(0,.313,0,.023,.067,.816,teal,6);
        m.tri([0,.343,0],[.239,.498,0],[0,.487,0],leaf);
        m.group(0,.736,0,0,()=>bloom(m,i%2?c:scarlet,7),.821,-.327,2*t);
      },1,.478);
    }),
    ({m,c,t,k})=>{
      for(let j=0;j<11;j++){
        const a=t*5.979+j*.565,h=.17+(j*.163+1.419*t)%1.789;
        m.group(1.123*Math.sin(a),h,1.123*Math.cos(a),a,()=>{
          if(j%3===0)bloom(m,c,5);
          else m.ellipsoid(0,0,0,.098,.19,.057,j%2?c:0xf598de,7,4);
        },.87+.182*k,-.423,j+a);
      }
      arc(m,.102,1,t*6,tau,gleam,.039,1.541);
    },
    ({m,c,t,k})=>{
      arc(m,.059,1.267*k,0,tau,c,.133);
      orbit(m,4,.932,.12,t*.961,i=>{
        m.ellipsoid(0,0,0,.416,.043,.381,teal,9,4);
        m.group(0,.153*k,0,0,()=>bloom(m,i%2?0xfa95b9:pearl,7),.83,-1.305);
        bead(m,0,.231+.828*((t*1.29+i*.26)%1),0,.063,ice);
      });
    },
  ],
  wildlife_rescuer:[
    ({m,c,t,k})=>{
      orbit(m,5,1.119,1.719*(1-k),t*1.246,i=>{
        m.ellipsoid(0,.394,0,.497,.207,.407,i%2?leaf:teal,7,5);
        m.group(.063,.791,0,0,()=>{
          m.ellipsoid(0,0,0,.214,.207,.251,ink,7,4);
          m.ellipsoid(.026,.023,.309,.153,.093,.218,c,7,4);
          for(const d of sides)bead(m,.147*d,.094,.138,.04,pearl);
        },1,.554);
      });
    },
    ({m,c,t,k})=>orbit(m,5,1.143,.913,t*5.131,(i,a)=>{
      m.group(0,.428*Math.sin(2*a),0,1.365,()=>{
        m.ellipsoid(0,0,0,.11,.108,.241,c,7,4);
        for(const d of sides)m.tri([0,0,.172],[.406*d,.184*Math.cos(t*16+i),-.256],[0,0,-.157],pearl);
        m.rod(0,0,-.19,.017,.053,-.886,.026,ice,5);
      });
    }),
    ({m,c,t,k})=>{
      orbit(m,6,1.184,0,t*.319,i=>{
        const h=k*(1.226+.462*(i%2));
        m.frustum(0,h/2,0,.096,.088,h,c,7);
        for(let j=1;j<4;j++)m.frustum(0,j*h/4,0,.112,.106,.051,gleam,7);
        m.group(0,h*.81,0,0,()=>leafBlade(m,leaf,.514),1,.182,-1.123);
      });
      m.group(0,1.573*k,.132,.309,()=>paw(m,ink),1.353);
    },
  ],
  social_influencer:[
    ({m,c,t,k})=>{
      m.group(0,.925,0,.471,()=>phone(m,c),1.89,0,-.254);
      orbit(m,7,.358+1.038*k,.121,t*2.197,(i,a)=>{
        m.group(0,.29+wave(2*a)*1.107,0,0,()=>heart(m,i%2?scarlet:c),1.137);
      });
    },
    ({m,c,t,k})=>orbit(m,3,1.069,.287,t*3.288,(i,a)=>{
      m.group(0,.641*wave(a*2),0,t*.339,()=>{
        m.block(0,0,0,.876,.613,.106,c);
        for(const d of sides)for(let j=0;j<5;j++)m.box((j-2)*.161,.237*d,.052,.078,.077,.035,pearl);
        m.tri([-.098,-.151,.091],[.181,0,.092],[-.098,.149,.091],gleam);
        if(i===0)m.group(.489,.362,.123,0,()=>cameraFlash(m,gold),k);
      },1,0,.379*Math.cos(a));
    }),
    ({m,c,t,k})=>{
      orbit(m,5,1.082,.437*k,t*1.73,i=>{
        bead(m,0,.462,0,.192,gleam);
        m.frustum(0,.077,0,.297,.146,.453,i%2?c:teal,8);
        for(const d of sides)m.rod(.106*d,.196,0,.653*d,.243,-.341,.047,pearl,6);
      });
      m.group(0,1.721*k,0,t*2,()=>heart(m,c),1.771);
    },
  ],
  financial_advisor:[
    ({m,c,t,k})=>{
      const tips=[];
      for(let i=0;i<6;i++) {
        const h=k*(.381+.237*i+.367*(i%2)),x=(i-2.5)*.401;
        m.block(x,h*.5,0,.313,h,.442,i%2?c:gold,.039);
        tips.push([x,h+.116,.143]);
      }
      stroke(m,tips,.053,teal,6);
      m.group(1.091,2.16*k,0,.479,()=>disc(m,gold),1.593,1.18);
    },
    ({m,c,t,k})=>{
      m.group(0,1.381*k,0,.376,()=>bell(m,c),1.881,0,.629*Math.cos(14*t));
      for(let i=0;i<3;i++){
        const u=(1.826*t+i/3)%1;
        arc(m,1.128-u,1.483*u,0,tau,i%2?c:gold,.059);
      }
    },
    ({m,c,t,k})=>{
      m.group(0,1.579*k,0,.417*t,()=>umbrella(m,c,t),1.558,.114);
      orbit(m,4,.834,.014,t*.524,i=>{
        for(let j=0;j<3+i%2;j++)m.group(0,j*.108*k+.044,0,0,()=>disc(m,gold),1.628);
      });
    },
  ],
};
