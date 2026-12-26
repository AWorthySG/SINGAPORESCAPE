import { sides,tau,gold,gleam,pearl,ink,brass,scarlet,ice,leaf,teal,violet,copper,bead,stroke,badge,loop,
  wave,orbit,arc,feather,bloom,bell,leafBlade,spark,flare,crest,parcel } from './shapes.js';
import { disc,star,stitch,heart,signal } from '../skill-art.js';

// A pair of articulated wings. Spread from the leading pinion with the
// shorter coverts following it. Used for the two bird-hunting traditions.
function wing(m,c,t,len=1) {
  for(const d of sides) {
    for(let j=0;j<4;j++) {
      const a=d*(.47+j*.276+Math.cos(t*8+j*.19)*.314);
      m.group(-d*.255,.107-j*.054,0,-d*.31,()=>{
        feather(m,j===1?gold:c,len*(1-j*.14));
      },1,-.368,a);
    }
  }
}
function fan(m,c,y,r,span){
  for(const d of sides)m.group(d*r,y,0,d*.141,()=>{
    for(let i=0;i<5;i++)m.group(0,0,0,0,()=>{
      leafBlade(m,i%2?c:gleam,.702);
    },1,-.267,d*(i-2)*span);
  });
}
function sail(m,c){
  m.frustum(0,0,0,.237,.38,.201,brass,6);
  m.rod(0,.101,0,0,.842,0,.025,gold,5);
  m.tri([.022,.824,0],[.037,.171,0],[.409,.264,0],pearl);
  m.tri([-.044,.668,0],[-.36,.173,.02],[-.038,.174,0],c);
  m.tri([0,.724,.014],[.245,.685,.015],[0,.856,.021],scarlet);
}
function sea(m,c,t,r,n=5) {
  orbit(m,n,r,.019,t*2.18,(i)=>{
    const h=.43+.39*wave(i*4+7*t);
    m.sweep([[-.555,.031,0,.065,c],[-.233,h*.47,-.063,.159,c],[.171,h,.112,.137,c],
      [.374,h*1.11,.08,.1,ice],[.505,.797*h,.026,.032,pearl]],6);
    bead(m,.452,1.19*h,.086,.056,pearl);
  });
}
function rim(m,c,t,size) {
  orbit(m,6,size,.9,t*1.12,i=>{
    const a=i%2===0;
    m.frustum(0,0,0,.043,.076,.42,a?c:gold,7);
    m.frustum(0,.212,0,.075,.016,.126,gleam,7);
  });
}
function shot(m,c,t){
  // Star-shaped marksmen's sight with four travelling vanes.
  loop(m,0,0,0,.592,.592,.035,c,23);
  for(let j=0;j<4;j++)m.group(0,0,0,0,()=>{
    m.box(0,.609,0,.046,.498,.064,pearl);
    m.frustum(0,.419,0,0,.092,.211,gold,4);
  },1,0,t*tau+j*tau/4);
  badge(m,0,0,.037,.131,c,4);
}
function bowl(m,c){
  m.frustum(0,.135,0,.193,.52,.322,c,10);
  m.frustum(0,.28,0,.556,.56,.062,pearl,10);
  m.frustum(0,.317,0,.491,.519,.018,0xdd6e22,10);
}
export const sky={
  merchant:[
    ({m,c,t,k})=>orbit(m,12,.356+1.09*k,0,t*1.344,i=>{
      const u=Math.min(1,t*1.307+i%3*.113);
      const y=.158+(1.202+.478*Math.sin(i))*Math.sin(u*Math.PI);
      m.group(0,y,0,.417*i,()=>disc(m,c),1.29,2.11*u+i,.646);
      m.rod(0,y-.075,-.034,0,y*.561,-.249,.024,gleam,5);
    }),
    ({m,c,t,k})=>{
      sea(m,c,t,1.137);
      m.group(.206*Math.sin(t*7),.33+.481*Math.sin(t*Math.PI),2.07*k-.974,t*1.188,
        ()=>sail(m,c),1.27,.071,.292*Math.cos(t*8));
    },
    ({m,c,k,t})=>{
      orbit(m,5,.913,.043,t*.567,i=>{
        for(let j=0;j<3+i%2;j++)m.group(0,.217*j*k+.096,0,0,()=>disc(m,j%2?c:gold),1.859);
      });
      m.group(0,1.278,0,t*3,()=>{
        m.block(0,0,0,.591,.433,.248,c,.06);
        loop(m,0,.234,0,.169,.209,.058,gold,14);
        bead(m,0,.03,.121,.081,ink);
        m.frustum(0,-.067,.122,.072,.036,.163,ink,7);
      },.28+.79*k);
    },
  ],
  archer:[
    ({m,c,t,f})=>{
      m.group(0,.49+.547*f,0,.56*Math.sin(4*t),()=>wing(m,c,t,1.308));
      orbit(m,6,.838,.047,t*.86,i=>flare(m,i%2?gold:c,f*(i%2?.51:.892)));
      m.group(0,1.212+.496*f,0,-.42+t,()=>spark(m,gold,.483));
    },
    ({m,c,t,k})=>{
      for(let i=0;i<4;i++) {
        const z=k*2.753-1.732-(i%2)*.628;
        m.group((i-1.5)*.537,.416+.393*(i%2),z,(i-1.5)*.183,()=>{
          m.rod(0,0,-.871,0,0,.436,.035,c,6);
          m.group(0,0,.54,0,()=>m.frustum(0,0,0,.137,0,.297,pearl,4),1,Math.PI/2);
          for(const d of sides)m.tri([0,0,-.417],[.166*d,.013,-.844],[0,0,-.777],gleam);
        });
      }
      for(const d of sides)arc(m,.146,1.066,t*6+1.568*d,2.916,c,.046,.709);
    },
    ({m,c,t,k})=>{
      orbit(m,7,.578,1.539*k,t*.39,i=>m.group(0,0,0,0,()=>{
        leafBlade(m,i%2?pearl:c,.786);
        bead(m,0,-.253-.646*((t*2+i*.217)%1),-.103,.067,ice);
      },1,1.25+.631*k));
      arc(m,1.525*k,.423,0,tau,gold);
    },
  ],
  ranger:[
    ({m,c,t,f})=>m.group(0,.711+.738*f,.199*Math.sin(t*7),t*2.2,()=>{
      wing(m,ink,t);
      m.ellipsoid(0,.145,0,.311,.327,.323,ink,9,6);
      m.ellipsoid(0,.155,.413,.238,.141,.519,gleam,9,6);
      m.ellipsoid(0,.331,.421,.195,.146,.357,c,8,5);
      for(const d of sides)bead(m,d*.216,.256,.209,.062,pearl);
    },1,(t-.5)*.835),
    ({m,c,t,k})=>{
      m.group(0,1.982-1.661*k,k-.849,-.224,()=>{
        wing(m,c,t,.865);
        m.ellipsoid(0,0,0,.19,.154,.413,c,8,5);
        m.rod(0,0,.333,0,0,.71,.033,gold,5);
      },1.06,.588);
      orbit(m,8,.316+k*.663,.061,t*.855,(i,a)=>{
        m.rod(0,0,0,.131,(.697+.39*Math.cos(a*3))*k,.392,.048,ice,6);
        bead(m,.166,k+.187*Math.cos(a*4),.413,.061,c);
      });
    },
    ({m,c,t,k})=>orbit(m,6,.913,0,t*.247,i=>{
      const h=k*(.925+.411*wave(i));
      m.frustum(0,h*.46,0,.198,.115,h,brass,7);
      m.ellipsoid(0,h,0,.463,.336*k,.379,i%2?leaf:c,8,5);
      m.frustum(0,h*.33,0,.184,.192,.062,gleam,7);
      m.rod(.071,h*.58,0,.277,h*.837,.072,.058,brass,5);
    }),
  ],
  pistoler:[
    ({m,c,t,k})=>{
      rim(m,c,t,.953);
      m.group(0,1.831*k,0,t*.91,()=>{
        bead(m,0,0,0,.29,gold);
        badge(m,0,0,0,.579,c,10);
      });
      for(const d of sides)arc(m,.39,1.112,t*8+d*1.575,2.714,c,.032,.423);
    },
    ({m,c,t,k})=>{
      for(const d of sides)m.group(0,.837,d*(1.807-1.21*k),d*.023,()=>shot(m,c,t*d),1.13);
      m.rod(0,.837,-1.8,0,.837,1.8,.031,gleam,6);
    },
    ({m,c,t,k})=>orbit(m,3,.789+.313*k,.277,t*5.77,(i,a)=>{
      m.sweep([[.432,0,-.112,.007,ice],[.117,.352,.063,.194,c],[0,.633,0,.241,c],[0,.837,0,.126,pearl]],7);
      for(const d of sides)bead(m,.088*d,.689,.206,.047,ink);
      m.group(.164,1+.16*Math.cos(a*2),0,-.526,()=>star(m,gleam),.942,t*3);
    }),
  ],
  sniper:[
    ({m,c,t,f})=>{
      orbit(m,4,1.153,.057,.032+t*.49,i=>{
        const x=(i%2?.28:-.257)*wave(t*30+i);
        stroke(m,[[0,0,0],[x,.788,.014],[-.198,1.012,-.109],[.087,1.669*f,-.593],[.033,2.318,-.751]],.06,c,5);
        stroke(m,[[0,.065,0],[x,.796,.078],[-.198,1.056,-.062],[.087,1.652*f,-.522]],.025,pearl,4);
      });
    },
    ({m,c,t,k})=>{
      const chain=[];
      for(let i=0;i<7;i++) {
        const a=i*2.061+t*.883,r=1.249-.062*i;
        const p=[Math.cos(a)*r,k*(.153+.287*i),Math.sin(a)*r];
        m.group(...p,a,()=>spark(m,c,i%3?.153:.314));
        chain.push(p);
      }
      stroke(m,chain,.019,ice,5);
    },
    ({m,c,t,k})=>orbit(m,9,.959,.069,t*.374,(i,a)=>{
      const h=k*(.638+.829*wave(3*a));
      m.group(0,0,0,0,()=>{
        m.frustum(0,h*.342,0,.281,.147,h*.716,i%2?c:ice,5);
        m.frustum(0,h*.839,0,.147,0,h*.328,pearl,5);
        if(i%3===0)badge(m,0,h*.457,.219,.119,gleam,6);
      },1,.627-.937*k);
    }),
  ],
  ninja:[
    ({m,c,t,k})=>orbit(m,4,1.026,.874*k,t*3.931,i=>{
      m.ellipsoid(0,0,0,.33,.384,.177,i%2?scarlet:c,7,5);
      for(const d of sides) {
        m.frustum(.194*d,.367,.018,.099,0,.39,gleam,6);
        m.rod(.242*d,.146,.134,.041*d,.052,.185,.044,ink,6);
        m.frustum(.103*d,-.217,.127,0,.056,.199,pearl,5);
      }
      bead(m,0,-.046,.181,.078,gold);
    }),
    ({m,c,t,f})=>{
      m.group(0,.328+f*1.429,t*2-1,.3+t*2,()=>{
        bead(m,0,0,0,.249,pearl);
        for(const d of sides) {
          m.ellipsoid(.115*d,.321,0,.093,.267,.079,pearl,7,5);
          m.ellipsoid(.115*d,.325,.039,.052,.198,.061,c,7,5);
          bead(m,.103*d,.043,.214,.033,violet);
        }
      },1,.463*(t*2-1));
      m.group(0,.418,0,.32,()=>arc(m,0,1.176,.392,3.949,c,.131),1,0,-1.36);
    },
    ({m,c,t,f})=>orbit(m,3,1.335*f,.098,t*1.274,(i)=>{
      for(let j=0;j<4;j++)m.ellipsoid((j-1.5)*.223,.213*wave(i+j+t*9),-.072*j,.245,.209,.26,j%2?c:ice,7,4);
      bead(m,0,.786,0,.294,ink);
      m.block(0,.828,.212,.436,.13,.147,pearl,.059);
      stroke(m,[[-.011,.878,-.191],[-.438,.964,-.189],[-.702,1.251,-.427]],.059,copper,6);
      m.frustum(0,.321,0,.341,.149,.559,ink,7);
    }),
  ],
  wizard:[
    ({m,c,t,f})=>{
      orbit(m,8,1.049,.005,t*.208,(i,a)=>{
        const h=.272+f*.247;
        m.frustum(0,.338*h,0,.361,.313,h,0x614054,6);
        m.frustum(0,.77*h,0,.314,.266,.083,c,6);
        if(i%2)flare(m,c,f*1.731);
        m.ellipsoid(0,f*(1.11+.65*wave(a*3)),.376,.139,.196,.136,i%3?c:ink,6,4);
      });
    },
    ({m,c,t,k})=>{
      sea(m,c,t,1.158,7);
      for(const d of sides)arc(m,.109,.931,t*8+d*1.57,tau*.734,ice,.073,.937*k);
    },
    ({m,c,k,t})=>{
      for(let j=0;j<2;j++)orbit(m,6-j,1.087-j*.237,.32+j*.667*k,t*.43+.04+j*.62,i=>{
        m.group(0,0,0,0,()=>{
          m.block(0,0,0,.82,.588*k,.254,i%2?c:0x687685,.1);
          m.block(0,.259*k,.01,.842,.071,.298,gleam,.034);
          badge(m,0,0,.146,.153,teal);
        },1,-j*.693);
      });
    },
  ],
  sorcerer:[
    ({m,c,t,k})=>{
      orbit(m,6,.927,.041,t*1.142,(i,a)=>{
        const h=k*(1.13+.41*Math.sin(a*3));
        m.sweep([[.46,0,.114,.073,teal],[.19,h*.289,-.073,.068,teal],[-.252,h*.698,.108,.056,leaf],[0,h,0,.038,leaf]],6);
        m.frustum(-.236,h*.72,.174,.077,0,.279,violet,5);
        m.group(0,h,.023,0,()=>bloom(m,c,5),.91,-.473,k*1.84);
      });
    },
    ({m,c,t,k})=>orbit(m,5,.544+k*.557,.78,t*1.914,(i,a)=>{
      m.group(0,.22*Math.sin(a*2),0,tau*k,()=>{
        m.block(0,0,0,.568,1.166,.171,c,.079);
        m.block(0,0,.074,.47,1.021,.065,ice,.031);
        m.rod(-.162,.016,.117,.172,.39,.117,.029,pearl,5);
        m.rod(-.134,-.16,.117,.131,.13,.117,.016,pearl,5);
        badge(m,0,.556,0,.131,gold,4);
      },1,.227);
    }),
    ({m,c,t,f})=>{
      for(let j=0;j<2;j++) {
        const a=t*3.11+j*Math.PI;
        arc(m,.316,.995,a,2.83,c,.149,1.235*f);
        arc(m,.143,1.043,a,2.83,violet,.052,1.213*f);
        m.group(1.05*Math.sin(a),.405,1.05*Math.cos(a),a,()=>spark(m,gleam));
      }
      m.group(0,1.678,.146,t*1.07,()=>arc(m,0,.411,-.646,4.141,gleam,.127),1,-1.272);
    },
  ],
  priest:[
    ({m,c,t,k})=>{
      arc(m,1.733*k,1.047,0,tau,gold,.059);
      orbit(m,12,1.046,1.732*k,t*1.168,i=>m.group(0,0,0,0,()=>{
        m.frustum(0,.236,0,.104,0,i%2?.312:.58,i%2?gleam:c,5);
      },1,.975));
      for(const d of sides)m.group(d*.581,.284,0,0,()=>feather(m,pearl,1.33),1,-.214,-d*k*.616);
    },
    ({m,c,t,k})=>{
      orbit(m,5,1.131,.831,t*1.705,(i,a)=>{
        const y=.428*k*Math.sin(2*a);
        m.rod(0,y+.251,0,0,.871,0,.015,gleam,5);
        m.group(0,y,0,0,()=>bell(m,i%2?c:ice),.972,0,.576*Math.sin(t*14+i));
      });
      arc(m,1.71,1.136,0,tau,pearl,.034);
    },
    ({m,c,t,f})=>{
      orbit(m,6,.615+.433*f,.234,t*2.341,(i,a)=>{
        m.group(0,.48+.479*Math.sin(a*2),0,0,()=>heart(m,c),1.272);
      });
      m.group(0,.984+f*.84,0,t-.55,()=>{
        m.block(0,0,0,.146,.752,.12,gleam);
        m.block(0,.081,0,.593,.153,.124,gleam);
        loop(m,0,0,-.086,.409,.417,.034,c,19);
      });
    },
  ],
  zealot:[
    ({m,c,t,k})=>{
      const h=.391+1.172*k;
      arc(m,h,.72,0,tau,gold,.096);
      orbit(m,7,.712,h,t*1.273,(i)=>{
        flare(m,i%2?gold:c,i%2?.665:.423);
        bead(m,0,.063,.126,.091,c);
        m.tri([-.31,0,0],[.303,0,0],[0,.372,.034],gleam);
      });
    },
    ({m,c,t,f})=>{
      for(let i=0;i<3;i++)arc(m,.149,1.095,t*9+i*2.094,3.91,i===2?gold:c,.103,f*.879);
      orbit(m,9,1.19,.137,t*4.98,(i,a)=>{
        m.group(0,f*wave(a*2),0,0,()=>flare(m,c,.714),.671,.294,1.043);
      });
    },
    ({m,c,t,k})=>orbit(m,4,.931,.87*k,t*.656,(i,a)=>{
      const y=.235*Math.sin(2*a);
      m.group(0,y,0,0,()=>{
        m.frustum(0,0,0,.183,.252,.213,brass,8);
        m.frustum(0,.092,0,.257,.252,.045,gold,8);
        loop(m,0,.232,0,.241,.331,.029,gleam);
        flare(m,c,.591+.11*wave(t*19+i));
        m.rod(0,-.115,0,0,-.436,0,.031,c,5);
      });
    }),
  ],
  hawker:[
    ({m,c,t,f})=>{
      m.group(.078,.462,0,t*.515,()=>{
        m.frustum(0,0,0,.368,.741,.322,ink,12);
        m.frustum(0,.168,0,.742,.571,.04,brass,12);
        m.rod(-.622,.113,0,-1.41,.452,0,.071,copper,7);
        for(let j=0;j<5;j++)m.ellipsoid((j-2)*.237,.33+f*(1.354-.418*wave(t*6+j)),.21*Math.sin(j*3),.159,.074,.119,j%2?leaf:scarlet,7,4);
      },1,.08,.546*Math.cos(t*8));
      orbit(m,5,.766,.046,t*1.487,i=>flare(m,i%2?c:gold,.35+.759*f));
    },
    ({m,c,t,k})=>orbit(m,5,1.018,.806,t*4.66,i=>{
      m.group(0,.171*Math.cos(i+6*t),0,tau*t,()=>{
        m.rod(0,-.686,0,0,.658,0,.029,gleam,6);
        for(let j=0;j<4;j++)m.block(0,-.184+.206*j,.013,.25,.183,.268,j===2?leaf:j%2?brass:c,.056);
      },1,.446,k*1.734);
    }),
    ({m,c,t,f})=>{
      m.group(0,.031,0,t*.72,()=>{
        bowl(m,c);
        for(let i=0;i<3;i++)arc(m,.344,.212+i*.059,.423*i,4.56,gleam,.024,.043);
        bead(m,.19,.381,.141,.125,pearl);
        m.frustum(.185,.477,.137,.088,.086,.028,gold,8);
      },1.719);
      orbit(m,4,.794,.691,t*1.211,i=>{
        m.sweep([[0,0,0,.015,ice],[-.224,.421,.077,.063,pearl],[.083,.742,-.069,.041,pearl],[-.093,1+.44*f,.145,.008,ice]],6);
        if(i%2)m.group(0,.916,0,0,()=>heart(m,scarlet));
      });
    },
  ],
  fisher:[
    ({m,c,t,f})=>{
      m.group(0,.192+1.256*f,2.268*t-1.13,.671,()=>{
        m.ellipsoid(0,0,0,.241,.288,.744,c,10,6);
        m.ellipsoid(0,-.105,0,.223,.21,.682,ice,10,5);
        m.tri([0,.142,-.443],[0,.048,.44],[0,.621,-.226],teal);
        for(const d of sides) {
          m.tri([0,0,-.658],[0,d*.273,-1.11],[0,0,-.952],c);
          bead(m,.149*d,.069,.453,.061,ink);
        }
        m.rod(0,.062,.648,0,.062,1.259,.031,pearl,5);
      },1,2.237*(t-.492));
      sea(m,ice,t,1.235,4);
    },
    ({m,c,t,k})=>orbit(m,4,1.132,.104,t*4.824,(i,a)=>{
      m.group(0,1.079*wave(a*2),0,.19,()=>{
        m.sweep([[-.227,.031,0,.139,c],[-.121,.166,.031,.153,c],[.118,.129,.059,.125,c],[.236,-.097,.097,.077,c],[.097,-.213,.116,.142,c]],7);
        bead(m,-.211,.086,.123,.042,ink);
        for(const d of sides)stroke(m,[[-.344,.124,.074*d],[-.522,.242,.186*d],[-.491,.396,.313*d]],.017,pearl,4);
      },1,0,k*2.13);
    }),
    ({m,c,t,k})=>{
      orbit(m,7,1.131,0,t*.467,i=>{
        const b=i%2?c:0xff806a;
        m.frustum(0,.169,0,.277,.176,.33,gleam,7);
        for(const d of sides)stroke(m,[[0,.213,0],[0,.571*k,0],[.223*d,.75*k,.067],[.244*d,.962*k,-.05]],.078,b,6);
        bead(m,0,k*(.93+.289*wave(i+t*9)),0,.079,ice);
      });
    },
  ],
  tailor:[
    ({m,c,t,f})=>{
      for(const d of sides)m.group(d*.709,0,0,0,()=>{
        m.sweep([[.298*d,0,1.078,.023,gold],[0,.252,.518,.249,c],[-.059*d,.671,-.433,.177,c],[.168*d,1.303*f,-.764,.078,gold],[0,1.735*f,-.493,.013,pearl]],6);
        m.group(0,.818*f,.169,t*5,()=>stitch(m,c),2.126,1.187,d*.253);
      });
    },
    ({m,c,t,k})=>{
      for(let j=0;j<3;j++){
        const a=j*2.09+4.137*t;
        arc(m,1.984*k,1.144,a,3.534,c,.119,-k*1.739);
        arc(m,1.97*k,1.242,a,3.534,gleam,.036,-k*1.739);
      }
      fan(m,c,1.399,.635,k*.433);
    },
    ({m,c,t,k})=>{
      orbit(m,6,.972,.618,t*.831,i=>{
        m.block(0,0,0,.708,.75*k,.086,c,.032);
        m.box(0,.337*k,0,.809,.06,.127,gold);
        m.group(0,0,.064,0,()=>bloom(m,i%2?teal:gold,4),.733,0,t*2.693);
      });
    },
  ],
  delivery_rider:[
    ({m,c,t,k})=>orbit(m,4,.933,.144,t*.496,(i,a)=>{
      const y=1.918*(1-k)+.451*wave(3*a);
      m.group(0,y,0,0,()=>parcel(m,c),1.112,t*3.83,-.354);
      m.group(0,y+.219,0,0,()=>flare(m,i%2?gold:c,.959),1,.187);
    }),
    ({m,c,t,k})=>{
      for(const d of sides)m.group(d*.719,0,0,0,()=>{
        for(let j=0;j<4;j++) {
          const z=(t*4.588+j*.674)%2.748-1.374;
          stroke(m,[[-.206,.067,z-.23],[0,.071,z],[.206,.068,z-.23]],.053,j===0?pearl:c,5);
        }
        m.group(0,1.383*k,-.581,0,()=>signal(m,c),1.471);
        m.rod(0,0,-.586,0,1.27*k,-.586,.047,ink,7);
      });
    },
    ({m,c,t,k})=>{
      m.group(0,1.472*k,0,t*2.018,()=>parcel(m,c),1.401);
      orbit(m,4,1,.637,t*1.732,i=>m.group(0,.05*Math.sin(i+8*t),0,0,()=>crest(m,i%2?gold:c),1.352,-.219));
    },
  ],
};
