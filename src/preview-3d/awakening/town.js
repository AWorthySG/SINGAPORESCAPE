import { sides,tau,gold,gleam,pearl,ink,brass,scarlet,ice,leaf,teal,violet,copper,bead,stroke,badge,loop,
  wave,orbit,arc,bloom,leafBlade,spark,flare,shelter } from './shapes.js';
import { disc,paper,signal,heart,cameraFlash,rocket,staves,bubble,stitch } from '../skill-art.js';
import { durian,drink } from '../models/tools.js';

function block(m,c,h){
  m.block(0,h/2,0,.529,h,.474,c,.043);
  for(let j=1;j<4;j++)m.box(0,j*h/4,0,.537,h*.137,.483,ice);
  m.block(0,h,0,.604,.113,.517,pearl);
}
function key(m,c){
  loop(m,0,.224,0,.155,.151,.043,c,12);
  m.rod(0,.067,0,0,-.347,0,.053,c,6);
  for(const h of [-.201,-.334])m.box(.091,h,0,.191,.069,.093,gleam);
}
function calendar(m,c){
  m.block(0,0,0,.624,.514,.114,pearl,.054);
  m.block(0,.216,.023,.636,.123,.161,c);
  for(let i=0;i<4;i++)for(const j of sides)m.box((i-1.5)*.123,.067*j-.031,.054,.078,.074,.028,i===1&&j===1?scarlet:ink);
  for(const d of sides)m.box(.166*d,.269,0,.047,.129,.172,gold);
}
function arrow(m,c,n,w=.33){
  for(let i=0;i<n;i++)stroke(m,[[-w,.02,-.296*i],[0,.02,.234-.296*i],[w,.02,-.296*i]],.054,i%2?pearl:c,6);
}
function weight(m,c,w=1){
  m.rod(-w,0,0,w,0,0,.044,ink,8);
  for(const d of sides)for(let j=0;j<2;j++)m.rod((w-.491+.169*j)*d,0,0,(w-.334+.169*j)*d,0,0,.368-j*.096,j?gold:c,10);
}
function drinkBottle(m,c){
  m.frustum(0,0,0,.108,.126,.483,c,9);
  m.frustum(0,.266,0,.127,.066,.078,pearl,9);
  m.frustum(0,.336,0,.066,.066,.072,ink,8);
  m.frustum(0,-.026,0,.12,.123,.159,ice,9);
}
function toast(m,c){
  m.block(0,0,0,.653,.151,.622,copper,.068);
  m.block(0,.081,.003,.541,.04,.518,gleam,.017);
  m.block(.046,.117,-.041,.357,.049,.292,leaf,.023);
  m.box(.067,.172,-.087,.211,.069,.157,c);
}
function train(m,c){
  m.block(0,.381,0,.748,.656,1.373,pearl,.116);
  m.block(0,.468,.648,.69,.339,.117,ink,.055);
  m.box(0,.224,0,.751,.125,1.407,c);
  for(let i=0;i<4;i++)m.block(0,.481,(i-1.5)*.281,.767,.242,.24,ice);
  for(const d of sides)bead(m,.198*d,.208,.687,.063,gleam);
}
function horn(m,c){
  m.group(0,0,0,0,()=>{
    m.frustum(0,.165,0,.078,.291,.438,c,9);
    m.frustum(0,.396,0,.328,.327,.059,gleam,10);
    m.frustum(0,.424,0,.25,.264,.016,ink,9);
    m.frustum(0,-.099,0,.085,.082,.254,brass,8);
  },1,1.571);
}
function armchair(m,c){
  m.block(0,.201,0,.633,.324,.539,brass,.062);
  m.block(0,.364,.018,.661,.14,.604,c,.046);
  m.block(0,.594,-.228,.646,.641,.168,c,.072);
  m.box(0,.903,-.224,.657,.05,.17,gleam);
  for(const d of sides)m.block(d*.298,.503,0,.103,.216,.619,gold,.049);
}
function pod(m,c){
  m.ellipsoid(0,0,0,.184,.193,.292,c,8,6);
  m.ellipsoid(-.064,.147,.059,.049,.058,.124,gleam,7,4);
}
function wheel(m,c){
  m.group(0,0,0,0,()=>{
    m.frustum(0,0,0,.352,.352,.249,ink,10);
    m.frustum(0,0,0,.259,.251,.277,c,10);
    m.frustum(0,0,0,.081,.081,.322,pearl,8);
  },1,1.571);
  for(let i=0;i<5;i++)m.group(0,0,0,0,()=>m.box(0,.129,.144,.034,.18,.023,pearl),1,0,tau*i/5);
}
function frame(m,c){
  m.block(0,0,0,.692,.744,.102,pearl,.049);
  m.box(0,.043,.063,.583,.526,.048,c);
  m.tri([-.283,-.204,.092],[-.032,.132,.092],[.279,-.206,.092],teal);
  m.ellipsoid(.139,.172,.098,.077,.076,.022,gleam,7,4);
}
function mic(m,c) {
  m.frustum(0,0,0,.061,.095,.531,ink,8);
  m.frustum(0,.172,0,.104,.103,.052,c,9);
  bead(m,0,.342,0,.174,pearl);
  m.frustum(0,.339,0,.183,.187,.043,c,9);
}
export const town={
  property_agent:[
    ({m,c,t,k})=>{
      orbit(m,6,1.076,.04,t*.38,i=>block(m,i%2?c:brass,k*(.469+.214*i)));
      m.group(0,1.718*k,0,t*4.76,()=>key(m,gold),1.651,0,-.611);
    },
    ({m,c,t,k})=>orbit(m,5,.788+.421*k,.375,t*5.984,(i,a)=>{
      m.group(0,.724*wave(2*a),0,.092,()=>key(m,i%2?c:gold),1.12,.234,t*5.677);
      m.rod(-.692,.245,-.244,-.396,.361,-.073,.021,ice,5);
    }),
    ({m,c,t,k})=>{
      for(const d of sides)for(const j of sides)m.group(d*.816,.025,j*.613,d*.171,()=>{
        shelter(m,c,.844,1.112*k);
        m.group(0,.939*k,0,t*2,()=>leafBlade(m,leaf,.662),1,.072,-.721*j);
      });
      arc(m,.19,1.414,0,tau*k,gleam,.057);
    },
  ],
  middle_manager:[
    ({m,c,t,k})=>{
      m.group(0,.517+.714*(1-k),0,t*2.426,()=>{
        m.rod(-.336,0,0,.346,0,0,.226,brass,9);
        for(const d of sides)m.rod(.304*d,0,0,.421*d,0,0,.294,c,9);
        m.rod(0,.092,0,0,1.162,0,.069,gold,8);
        bead(m,0,1.119,0,.111,brass);
      },1,.259,-.762);
      orbit(m,6,1.228*k,.156,t*.774,i=>m.group(0,.602*Math.sin(t*Math.PI),0,.17*i,()=>paper(m,c),1.487,t*4));
    },
    ({m,c,t,k})=>orbit(m,5,1.143,.592,t*3.621,(i,a)=>{
      m.group(0,.689*wave(a*2),0,t*6.382,()=>calendar(m,i%2?c:scarlet),1.071,.277,.347*Math.cos(a));
    }),
    ({m,c,t,k})=>{
      m.group(0,1.358*k,0,.511,()=>{
        calendar(m,c);
        m.group(0,.031,.148,0,()=>heart(m,scarlet));
      },1.713);
      orbit(m,4,.876,.173,t*1.209,i=>m.group(0,.286*wave(i*3+8*t),0,0,()=>paper(m,c,true),1.718,.899));
    },
  ],
  startup_founder:[
    ({m,c,t,k})=>{
      m.group(0,.572+1.147*t,0,3.845*t,()=>rocket(m,c),2.516,.243);
      orbit(m,6,.407+.751*k,.107,t*.845,i=>{
        m.ellipsoid(0,0,0,.334,.277*k,.281,i%2?pearl:gleam,7,5);
        m.group(0,.135,0,0,()=>flare(m,c,.746*(1-k)+.31),.76,.72);
      });
    },
    ({m,c,t,k})=>{
      const a=4.641*k-.813;
      arc(m,.476,1.044,-.813,a+.813,c,.071,.433);
      m.group(Math.sin(a)*1.044,.921,Math.cos(a)*1.044,a+1.571,()=>rocket(m,c),1.824,1.329);
      for(const d of sides)m.group(d*.564,.089,0,d*1.571,()=>arrow(m,c,2));
    },
    ({m,c,t,k})=>{
      m.block(0,.044,0,1.331,.068,2.813*k,ink,.031);
      for(let j=0;j<5;j++) {
        m.box(0,.094,(j-2)*.549*k,.068,.038,.224,pearl);
        for(const d of sides)bead(m,.596*d,.126,(j-2)*.568*k,.069,(t*6+j)%3<1?gold:c);
      }
      m.group(0,.334+k*.379,.041,0,()=>heart(m,c),2.016);
      arc(m,.221,1.247,t*4.412,4.694,gleam,.049);
    },
  ],
  personal_trainer:[
    ({m,c,t,k})=>{
      m.group(0,.577+1.094*k,0,.454*Math.sin(t*5),()=>weight(m,c,1.282),1,0,.076*Math.cos(t*9));
      for(const d of sides)m.group(.772*d,.146,0,0,()=>arrow(m,c,2,.226),1,-1.571);
      m.group(0,1.997*k,0,t,()=>spark(m,gold,.343));
    },
    ({m,c,t,k})=>{
      for(const d of sides)m.group(.536*d,.116,1.872*t-.546,0,()=>{
        arrow(m,c,4);
        m.group(0,.613+.217*d*Math.sin(t*12),-.475*d,0,()=>{
          m.block(0,0,0,.372,.207,.625,c,.086);
          m.block(0,-.118,.024,.396,.076,.694,pearl);
          m.rod(-.117,.107,.008,.107,.112,.024,.032,gold,6);
        },1,d*.786*Math.cos(t*12));
      });
    },
    ({m,c,t,k})=>{
      orbit(m,2,.981,.693,t*3.461,(i,a)=>{
        m.group(0,.343*Math.sin(a),0,0,()=>drinkBottle(m,i?c:teal),1.693,.918*Math.sin(a),-.441);
        for(let j=0;j<3;j++)bead(m,0,.71-.34*((t*3+j*.33)%1),.254*j,.056,ice);
      });
      m.group(0,1.64*k,0,.295,()=>heart(m,c),1.517);
    },
  ],
  kopitiam_barista:[
    ({m,c,t,k})=>{
      orbit(m,2,.789,.226,3.228*t,()=>m.group(0,0,0,0,()=>drink(m),2.695,.573*(1-k)));
      orbit(m,7,1.19,.251,-1.543*t,(i,a)=>{
        m.group(0,k*(.74+.451*Math.sin(3*a)),0,t*6,()=>{
          m.ellipsoid(0,0,0,.116,.105,.201,brass,7,5);
          m.rod(0,.09,-.137,0,.096,.132,.016,gleam,5);
        },1,a*2);
        if(i%2)flare(m,c,.683*k);
      });
    },
    ({m,c,t,k})=>{
      const h=1.557+.284*Math.sin(t*5);
      m.group(-.796,h,0,.297,()=>drink(m),2.065,0,-1.317);
      m.group(.678,.027,0,.096,()=>drink(m),2.462);
      m.sweep([[-.289,h+.068,0,.061,brass],[.091,h+.052,0,.082,copper],[.437,1.111,0,.072,brass],[.668,.662,0,.056,gleam]],8);
      arc(m,.114,1.246,t*5.974,4.018,c,.042,.527*k);
    },
    ({m,c,t,k})=>{
      orbit(m,3,.847,.206,t*.971,(i,a)=>m.group(0,.207*wave(a*2),0,.231,()=>toast(m,c),1.198,.256,-.337));
      for(const d of sides)m.group(d*.474,1.169*k,0,-.268*d,()=>{
        m.ellipsoid(0,0,0,.346,.077,.388,pearl,9,6);
        m.ellipsoid(0,.058,0,.194,.154,.183,gold,8,5);
      });
    },
  ],
  mrt_controller:[
    ({m,c,t,k})=>{
      for(const d of sides)m.box(d*.302,.068,0,.042,.078,3.479,ink);
      for(let i=0;i<7;i++)m.box(0,.037,i*.512-1.527,.903,.067,.086,brass);
      for(let j=0;j<2;j++)m.group(0,.129,3.218*t-.879-j*1.464,.172*(t-.43),()=>train(m,c));
      for(const d of sides)m.rod(.579*d,.839,-1.313,.609*d,.836,.896*k,.035,c,5);
    },
    ({m,c,t,k})=>orbit(m,6,1.173,.09,t*1.438,(i,a)=>{
      const h=.351+.872*wave(3*a+4*t);
      m.rod(0,0,0,0,h,0,.034,ink,6);
      m.group(0,h,0,0,()=>signal(m,h<.71?gold:c),1.22);
      m.rod(-.461,h,.034,-.383,h,-.093,.027,pearl,5);
    }),
    ({m,c,t,k})=>{
      for(const d of sides)for(const j of sides)m.group((1.079-.661*k)*d,.745,.813*j,0,()=>{
        m.block(0,0,0,.809,1.411,.109,c);
        m.block(0,.133,0,.709,.768,.126,ice);
        m.box(0,-.361,0,.798,.119,.137,gleam);
        m.box(-d*.376,0,0,.063,1.414,.156,ink);
        badge(m,.024,.643,.061*j,.085,(t*7)%2<1?scarlet:gold);
      });
    },
  ],
  queue_marshal:[
    ({m,c,t,k})=>{
      m.group(0,.974,0,.579,()=>horn(m,c),2.263,-.33);
      for(let j=0;j<3;j++)m.group(0,1.267,.734+.943*((1.787*t+j/3)%1),.579,()=>{
        loop(m,0,0,0,.492+.174*j,.492+.174*j,.042,j%2?gold:c,16);
      });
    },
    ({m,c,t,k})=>{
      const pts=[];
      for(let j=0;j<5;j++){
        const x=j%2?.84:-.84,z=(j-2)*.643;
        m.frustum(x,.426*k,z,.057,.052,.862*k,brass,7);
        m.frustum(x,.053,z,.157,.13,.113,ink,7);
        bead(m,x,.891*k,z,.114,gold);
        if(j)pts.push([0,.386*k,z-.34]);
        pts.push([x,.791*k,z]);
      }
      stroke(m,pts,.056,c,6);
      const i=Math.min(7,Math.floor(t*8)),a=pts[i],b=pts[i+1],u=t*8-i;
      bead(m,a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u+.128,a[2]*(1-u)+b[2]*u,.13,ice);
    },
    ({m,c,t,k})=>orbit(m,4,1.019,.045,.863*t,i=>{
      m.group(0,0,0,0,()=>armchair(m,c),.634+.468*k);
      m.group(0,1.217*k,0,0,()=>spark(m,i%2?gold:pearl,.197));
    }),
  ],
  durian_seller:[
    ({m,c,t,k})=>orbit(m,5,.857+.342*k,0,t*1.069,(i,a)=>{
      const h=.331+1.818*Math.max(0,1-t*(2.2+.282*i))**2+.351*Math.max(0,Math.sin(t*11+i));
      m.group(0,h,0,a,()=>durian(m,i%2?.253:.32),1,4*t);
      m.frustum(0,.064,0,.276,.317,.051,c,7);
    }),
    ({m,c,t,k})=>{
      for(const d of sides)m.group(.67*d*k,.76,0,.164*d,()=>{
        m.ellipsoid(0,0,0,.306,.721,.492,c,9,6);
        m.ellipsoid(-.155*d,0,0,.243,.598,.452,gleam,9,6);
        for(let i=0;i<3;i++)m.group(-.304*d,(i-1)*.336,.107,0,()=>pod(m,gold),.852);
        for(let i=0;i<4;i++)m.group(.216*d,(i-1.5)*.226,0,0,()=>m.frustum(0,.107,0,.127,0,.247,leaf,5),1,0,-1.535*d);
      },1,0,-d*k*.529);
      m.rod(0,1.749,0,0,.077,0,.029,pearl,6);
    },
    ({m,c,t,k})=>{
      m.frustum(0,.211,0,.462,.886,.426,teal,10);
      m.frustum(0,.423,0,.899,.894,.082,brass,10);
      orbit(m,5,.606,.582,t*.868,(i,a)=>{
        m.group(0,.234*wave(a*3),0,0,()=>pod(m,c),1.437,-.256);
        m.group(0,.544*k,.082,0,()=>spark(m,gleam,.16));
      });
      m.group(0,1.496*k,0,t*2.793,()=>durian(m,.311),1,.329);
    },
  ],
  wedding_emcee:[
    ({m,c,t,k})=>{
      for(let j=0;j<3;j++){
        const y=.189+j*.386*k,r=.856-.211*j;
        m.frustum(0,y,0,r,r,.392,pearl,14);
        m.frustum(0,y-.107,0,r+.014,r+.015,.098,c,14);
        orbit(m,8-j,r,y+.094,t*.773,i=>bead(m,0,0,0,.067,i%2?gold:c));
      }
      m.group(0,1.487*k,0,t,()=>heart(m,c),1.539);
    },
    ({m,c,t,k})=>{
      for(const d of sides)m.group(d*.899,.422,0,0,()=>{
        m.frustum(0,0,0,.137,.241,.527,c,7);
        m.frustum(0,.199,0,.238,.241,.061,gold,7);
        for(let j=0;j<9;j++){
          const u=(t*1.155+j/9)%1,a=j*2.437;
          m.group(Math.cos(a)*1.171*u,.261+(5.376+.472*Math.sin(j))*u*(1-u),Math.sin(a)*1.481*u,a+u*4.7,()=>{
            if(j%3)m.box(0,0,0,.185,.029,.117,j%2?gleam:violet);
            else bloom(m,c,5);
          },j%3?1:.493,u*7.11);
        }
      },1,0,.371*d);
    },
    ({m,c,t,k})=>{
      for(const d of sides)m.group((.963-.613*k)*d,.879,.055*d,d*.317,()=>{
        loop(m,0,0,0,.724,.724,.092,c,25);
        m.group(0,.711,0,0,()=>spark(m,ice,.274));
      },1,-.189,d*.662);
      m.group(0,1.836*k,0,.443,()=>heart(m,scarlet),1.234);
    },
  ],
  carpark_attendant:[
    ({m,c,t,k})=>{
      m.group(0,.841,0,.49,()=>{
        m.group(0,0,0,0,()=>wheel(m,brass),2.072,0,3.392*k);
        for(let i=0;i<3;i++)m.group(0,0,.363,0,()=>{
          m.block(0,1.154-.668*k,0,.227,.893,.184,c);
          m.box(0,1.53-.661*k,-.217,.273,.201,.535,c);
        },1,0,tau*i/3);
        m.block(0,0,.371,.444,.413,.197,gold,.076);
      });
    },
    ({m,c,t,k})=>{
      m.group(0,.968,0,.418,()=>{
        loop(m,0,0,0,.766,.766,.063,c,20);
        for(let i=0;i<12;i++)m.group(0,0,0,0,()=>m.box(0,.631,0,.068,.123,.061,pearl),1,0,tau*i/12);
        m.group(0,0,0,0,()=>m.rod(0,0,0,0,.586,0,.05,scarlet,6),1,0,-t*tau);
        m.rod(0,0,0,.314,.141,0,.051,gleam,6);
      });
      orbit(m,5,1.164,.091,t*3.36,(i,a)=>m.group(0,.711*wave(3*a),0,a,()=>paper(m,c),1.298,.774));
    },
    ({m,c,t,k})=>{
      for(const d of sides)m.group(d*1.081,0,.632*d,1.573*d,()=>{
        m.block(0,.456,0,.316,.906,.286,c);
        m.group(0,.707,0,0,()=>{
          m.box(0,0,-1.034,.166,.149,2.059,pearl);
          for(let j=0;j<5;j++)m.box(0,0,-.314-j*.394,.186,.162,.182,scarlet);
        },1,1.377*(1-k));
        bead(m,0,.943,0,.147,wave(t*18)>.5?gleam:scarlet);
      });
    },
  ],
  karung_guni:[
    ({m,c,t,k})=>{
      m.group(0,1.743*k,0,.426,()=>{
        stroke(m,[[-.412,-.357,0],[-.412,.123,0],[-.193,.342,0],[.196,.342,0],[.412,.123,0],[.412,-.357,0]],.144,c,8,true);
        for(const d of sides)m.frustum(.41*d,-.351,0,.146,.146,.244,ice,8);
      });
      orbit(m,8,1.524-1.064*k,.246,t*2.188,i=>{
        m.group(0,.762*k,0,t*5,()=>{
          if(i%2)m.frustum(0,0,0,.093,.092,.312,ink,6);
          else loop(m,0,0,0,.106,.106,.052,brass,7);
        },1,t*7.743);
      });
    },
    ({m,c,t,k})=>orbit(m,3,.704,.561,t*1.679,(i,a)=>{
      m.group(0,.326*Math.sin(2*a),0,0,()=>horn(m,c),1.272);
      for(let j=0;j<2;j++){
        const u=(2.586*t+j*.5)%1;
        loop(m,0,.186,.586+.632*u,.181+.212*u,.183+.221*u,.032,gleam,12);
      }
    }),
    ({m,c,t,k})=>{
      orbit(m,7,.942,.818,t*.32,(i,a)=>{
        m.block(0,.146*Math.cos(2*a),0,.724,.73,.074,i%2?c:brass);
        for(let j=0;j<4;j++)m.rod(.254,j*.141-.241,.066,.422,j*.141-.146,.037,.021,gleam,5);
      });
      m.group(1.04*Math.sin(tau*t),1.326*k,1.04*Math.cos(tau*t),tau*t+1.571,()=>stitch(m,c),2.316,-.239);
    },
  ],
  event_photographer:[
    ({m,c,t,k})=>{
      m.group(0,.884,0,.576,()=>{
        m.block(0,0,0,1.341,.798,.487,ink,.092);
        m.block(.336,.524,0,.497,.404,.389,c);
        m.group(0,0,.27,0,()=>signal(m,c),1.664);
        m.group(.324,.561,.36,0,()=>cameraFlash(m,gleam),1.13+1.041*wave(11*t));
      });
      orbit(m,7,1.324*k,.288,t*1.239,(i,a)=>m.group(0,.84*wave(2*a),0,0,()=>spark(m,i%2?c:pearl,.197)));
    },
    ({m,c,t,k})=>{
      for(let i=0;i<6;i++)m.group(0,.914,0,.341,()=>{
        m.group(0,0,.024*i,0,()=>{
          const r=1.232-.573*k;
          m.quad([-.716,r,0],[.612,r,0],[.132,r-.563,0],[-.213,r-.573,0],i%2?c:ice);
          m.rod(-.739,r,0,.664,r,.001,.037,ink,6);
        },1,0,tau*i/6+1.713*k);
      });
      m.group(0,.977,-.344,.476,()=>frame(m,c),1.379);
    },
    ({m,c,t,k})=>orbit(m,4,1.081,.639,t*1.631,(i,a)=>{
      m.group(0,.527*wave(a*2),0,.053,()=>{
        frame(m,i%2?c:ice);
        m.group(.212,.341,.147,0,()=>heart(m,scarlet),.679);
      },1,-.351,.257*Math.sin(a));
    }),
  ],
  bubble_tea_barista:[
    ({m,c,t,k})=>{
      m.group(0,.257,0,t,()=>drink(m,true),2.866,.334);
      orbit(m,5,.936,.046,t*1.275,(i,a)=>{
        const h=k*(.882+.462*Math.sin(3*a));
        m.sweep([[.284,0,.17,.043,c],[-.176,h*.262,.041,.141,brass],[.217,h*.764,.013,.096,c],[.189,h,-.296,.041,gleam]],7);
        bead(m,.116,h+.131,-.396,.107,ink);
      });
    },
    ({m,c,t,k})=>orbit(m,3,.968,.381,t*4.387,(i,a)=>{
      m.group(0,k*wave(2*a),0,a,()=>{
        drink(m,true);
        m.group(0,.413,0,0,()=>bubble(m,c,t),.732);
      },1.682,.34,.604*Math.sin(a*3));
    }),
    ({m,c,t,k})=>{
      orbit(m,8,.973,.416,t*.976,(i,a)=>{
        const h=k*(.693+.257*Math.sin(3*a));
        m.frustum(0,.123,0,.272,.334,h,i%2?c:ice,7);
        bead(m,0,h*.521+.178,0,.338,pearl);
        bead(m,-.103,h*.521+.416,.13,.162,pearl);
        bead(m,.081,0,.29,.079,ink);
      });
    },
  ],
  karaoke_host:[
    ({m,c,t,k})=>{
      m.group(0,1.143*k,0,.344,()=>mic(m,c),2.009,.223,-.335);
      orbit(m,9,1.134,0,t*.427,(i,a)=>{
        const h=.276+wave(13*t+i)*1.212;
        for(let j=0;j<5;j++)m.box(0,h*(.1+j*.2),0,.136,h*.154,.152,j<3?c:j===3?gold:pearl);
      });
    },
    ({m,c,t,k})=>{
      for(const d of sides)orbit(m,3,.981,.739+d*.311,t*3.231*d,(i,a)=>{
        m.group(0,.281*Math.sin(2*a),0,0,()=>staves(m,d>0?c:gold),1.433,.123,.361*d);
      });
      for(let j=0;j<3;j++)arc(m,.318+j*.234,.971,t*4.971,5.326,pearl,.018,.415);
    },
    ({m,c,t,k})=>{
      orbit(m,4,1.213,.173,t*.639,(i,a)=>{
        m.rod(0,.055,0,0,1.117*k,0,.038,ink,7);
        m.group(0,k*1.057,0,0,()=>mic(m,i%2?gold:c),1,-.591,.28*Math.cos(8*t+i));
        m.group(.242,.411,0,0,()=>staves(m,c),1.124);
        arc(m,1.737*k,.429,0,tau,c,.05);
      });
      m.group(0,1.793*k,0,.38,()=>heart(m,c),1.868);
    },
  ],
};
