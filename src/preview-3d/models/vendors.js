// Small street-trade props, anchored at the point the character holds.
import {surface,finish} from '../surfaces.js';
import {piping,sheet,tint} from '../modelling.js';
import {bead,badge,brass,gleam,ink,leather,loop,pearl,rigid,sides,silver,steel,stroke,tau} from './figure.js';
import {binding,inlay,crest,petal} from './etching.js';
import {flower,leaves} from './headwear.js';
const red=0xed412e,green=0x41c470,celery=0x82ac2b,teal=0x1c7d76,pink=0xf36e94,buff=0xf8b96f;
export function durian(m,r=.121,husk=0x9dba2e){
  m.group(0,0,0,0,()=>{
    m.ellipsoid(0,0,0,.116,.132,.116,husk,10,6);
    for(let i=0;i<9;i++)for(const j of [-1,0,1])m.group(0,0,0,i*.698+.283*j,()=>{
      m.frustum(0,.122,0,.044,0,.082,i%2?husk:0xcbd637,5);
    },1,1.571+j*.713);
    m.rod(0,.11,0,.04,.201,0,.023,leather);
  },r/.121);
}
export function basket(m,p,stems=true){
  m.lathe([[-.086,.147,.129,brass],[-.038,.174,.157,0xe8a441],[.116,.204,.184,leather],[.152,.206,.187]],12);
  for(let i=0;i<4;i++)m.frustum(0,-.037+.044*i,0,.179+i*.009,.18+i*.009,.013,i%2?brass:buff,14);
  for(let i=0;i<12;i++)m.group(0,0,0,tau*i/12,()=>m.rod(0,-.067,.164,0,.13,.202,.012,buff,5));
  if(stems)bouquet(m,p);
  if(p){
    for(const d of sides)m.group(0,.091,.187*d,d===1?0:Math.PI,()=>{
      petal(m,0,0,.03,.046,.097,p.c,d*.87);
      petal(m,0,0,.03,.066,.128,p.c,-d*1.12);
      inlay(m,0,0,.067,.033,p);
    });
  }
}
function bouquet(m,p){
  for(let i=-2;i<=2;i++){
    const y=.175+.026*Math.abs(i);
    leaves(m,.064*i,y,.024,.886);
    flower(m,.072*i,y+(i%2?.061:0),.121,.071,i%2?(p?.gem||0xffb640):pink);
    flower(m,.06*i,y+.091,-.041,.056,i%2?0xfff5d4:red);
    m.rod(.06*i,.084,.009,.06*i,y+.086,-.037,.008,teal,5);
  }
}
function wok(m,p,empty){
  rigid(m,'wok:'+p.id,m=>{
    m.rod(0,0,-.136,0,0,.165,.037,leather,8);
    for(const z of [-.119,.098])m.rod(0,0,z,0,0,z+.022,.047,p.edge,8);
    m.block(0,.004,.173,.104,.049,.112,p.c,.014);
    m.group(0,.012,.438,0,()=>{
      m.lathe([[-.121,0,0,p.shadow],[-.102,.131,.131,p.c],[-.043,.23,.23,p.c],[.019,.297,.297,p.edge],
        [.056,.301,.301,p.shine],[.055,.277,.277,ink],[-.06,.15,.15,ink],[-.09,0,0]],18,true);
      m.group(0,.026,.333,0,()=>loop(m,0,0,0,.095,.052,.013,p.c,11),1,Math.PI/2);
      for(const d of sides)for(const f of sides)bead(m,d*.032,.011,.266*f,.012,p.shine);
      m.group(0,-.122,0,0,()=>crest(m,0,0,0,.086,p),1,Math.PI/2);
      // A coil of noodles remains in the bowl beneath the toss.
      surface(m,finish.matte,()=>{
        m.ellipsoid(0,.012,0,.234,.044,.216,0xae4d19,14,6);
        for(let i=0;i<5;i++)piping(m,t=>{
          const a=tau*t+i,r=.071+.029*i+.021*Math.sin(3*a+i);
          return [r*Math.cos(a),.048+.011*Math.sin(3*a+i)-.004*i,.913*r*Math.sin(a)];
        },19,.013,i%2?0xffc55c:0xffde86,5);
        for(let j=0;j<7;j++){
          const a=j*2.393;
          m.group(.143*Math.cos(a),.061,.119*Math.sin(a),a,()=>{
            m.ellipsoid(0,0,0,.016,.014,.043,j%2?red:green,7,4);
          });
        }
      });
    });
  });
  if(!empty)for(let i=-2;i<=2;i++){
    m.group(...tossStart(i),0,()=>garnish(m,i,0));
  }
}
export function tossStart(i){
  return [.071*i,.067+Math.abs(i)*.012,.438+.059*Math.sin(i*3.52)];
}
export function garnish(m,i,flight){
  m.group(0,0,0,1.756*i+.534*flight,()=>{
    if(i%2){
      m.block(0,0,0,.081,.052,.067,buff,.009);
      m.box(0,.027,0,.079,.006,.064,gleam);
    }else{
      m.ellipsoid(0,0,0,.081,.034,.049,i===0?red:green,8,4);
      m.rod(0,0,0,0,.042,.039,.009,celery,5);
    }
  },1,i+flight*tau);
}
function distaff(m,p,k){
  const yarn=p.id==='tailor'?pink:p.c;
  m.frustum(0,.173,0,.107,.111,.197,yarn,13);
  for(let j=0;j<10;j++)m.frustum(0,.089+j*.018,0,.114,.114,.008,j%3?p.shine:p.shadow,13);
  for(const y of [.069,.282])m.frustum(0,y,0,.135,.132,.028,p.edge,13);
  m.frustum(0,.299,0,.046,.043,.012,ink,9);
  m.rod(-.096,.003,.051,.108,.52,0,.012,silver,6);
  loop(m,.116,.525,0,.016,.038,.007,p.shine,7);
  m.curve([[0,.126,.107,.008,yarn],[-.121,.191,.173,.008],[-.1,.412,.096+.089*k,.008],[.116,.525,0,.007],
    [.26,.439,.082,.007]],6);
  inlay(m,0,.175,.116,.042,p);
}
function clippers(m,p,k,r){
  for(const d of sides)m.group(0,.088,0,0,()=>{
    loop(m,0,-.097,.025*d,.054,.067,.014,p.shadow,11);
    m.rod(0,-.043,.024*d,0,.056,.021*d,.024,p.c,7);
    // Two offset blades pass each other at the brass pivot. The tint
    // belongs to the grips, with a bevel on both faces of each blade.
    surface(m,finish.metal,()=>{
      const z=.012*d;
      m.lathe([[.003,.019,.011,steel,z],[.029,.029,.013,silver,z,0,.002*d],
        [.093,.031,.012,silver,z,0,.006*d],[.246,.024,.009,silver,z,0,.013*d],
        [.342,.014,.006,steel,z,0,.018*d],[.405,0,0,pearl,z,0,.024*d]],6,true,true);
      for(const side of sides){
        const heel=[-.023*d,.051,z],tip=[.024*d,.405,z];
        const a=[-.002*d,.053,z+.013*side],b=[.012*d,.246,z+.01*side];
        const edge=[-.011*d,.246,z];
        m.quad(heel,a,b,edge,pearl);
        m.tri(edge,b,tip,p.shine);
      }
    });
    if(d===-1)m.curve([[0,-.151,-.026,.012,p.edge],[-.03,-.185,-.026,.01],[-.076,-.186,-.028,.007]],5);
  },1,0,d*(.421+.116*r-.413*k));
  bead(m,0,.088,.021,.036,p.edge);
  inlay(m,0,.088,.056,.027,p);
}
function fishing(m,p,tackle){
  const {flex=0,crank=[.159,.147,.125]}=tackle||{};
  // A line runs off the drum through each guide, including a bending tip.
  m.sweep([[0,-.239,0,.036,p.shadow],[0,.244,0,.032,p.c],[0,.574,0,.024],
    [0,.997,.054+.355*flex,.018],[0,1.276,.123+flex,.009]],8);
  binding(m,0,0,0,.043,.182,p);
  m.frustum(0,-.214,0,.045,.047,.039,p.edge,9);
  const line=[[0,.176,.094],[0,.576,.042],[0,.997,.086+.355*flex],[0,1.276,.145+flex]];
  for(let i=1;i<line.length;i++)m.group(...line[i],0,()=>loop(m,0,0,0,.033-i*.005,.039-i*.005,.007,p.edge,7),1,Math.PI/2);
  stroke(m,line,.004,pearl,4);
  m.rod(-.071,.147,.048,.079,.147,.048,.062,steel,12);
  for(const d of sides){
    m.rod(.043*d,.147,.048,.088*d,.147,.048,.083,p.shadow,12);
    m.rod(.083*d,.147,.048,.092*d,.147,.048,.067,p.c,12);
    m.group(.094*d,.147,.048,d*Math.PI/2,()=>crest(m,0,0,0,.048,p));
  }
  const [,y,z]=crank;
  m.rod(.094,.147,.048,.109,y,z,.012,p.edge,6);
  m.rod(.109,y,z,.181,y,z,.024,p.shadow,8);
  // A counterweight travels opposite the reel handle.
  m.rod(.105,.147,.048,.107,.294-y,.096-z,.01,p.c,6);
  bead(m,.107,.294-y,.096-z,.022,p.edge);
}
function cane(m,p){
  m.frustum(0,.181,0,.029,.043,.644,p.shadow,10);
  binding(m,0,.01,0,.047,.184,p);
  m.frustum(0,-.143,0,.034,.043,.047,p.c,8);
  m.frustum(0,.441,0,.045,.093,.128,p.c,10);
  for(const y of [.335,.357,.489])m.frustum(0,y,0,y>.45?.09:.05,y>.45?.093:.051,.014,p.edge,10);
  surface(m,finish.crystal,()=>{
    const stone=p.rank>1?p.gem:0x139278;
    m.lathe([[.468,0,0,p.shadow],[.514,.081,.079,stone],
      [.582,.086,.086,tint(stone,1.228)],[.656,0,0,p.shine]],7,false);
  });
  surface(m,finish.metal,()=>{
    for(const d of sides)m.curve([[d*.041,.408,0,.023,p.edge],[d*.121,.511,0,.021],
      [d*.109,.603,0,.018],[d*.056,.654,0,.009]],7);
    for(const i of [0,1])m.group(0,.562,0,Math.PI*i,()=>{
      loop(m,0,0,.065,.075,.075,.009,p.edge,15);
      badge(m,0,0,.088,.054,gleam);
    });
    bead(m,0,.659,0,.024,gleam);
  });
}
function bell(m,p){
  m.curve([[-.129,-.163,0,.039,p.c],[-.155,-.064,0,.039],[-.102,0,0,.037],
    [.102,0,0,.037],[.155,-.064,0,.039],[.129,-.163,0,.039]],9);
  m.lathe([[-.441,0,0,p.shadow],[-.431,.109,.095,p.shadow],[-.346,.181,.15,p.c],[-.236,.201,.178,p.c],
    [-.166,.143,.125,p.edge],[-.119,.081,.067,p.c],[-.116,0,0]],13,true);
  for(const d of sides)m.group(0,-.262,.168*d,d===1?0:Math.PI,()=>{
    m.ellipsoid(0,0,0,.089,.084,.016,p.shadow,11,4);
    crest(m,0,0,.018,.065,p);
  });
}
function kopi(m,p){
  m.rod(-.122,-.021,0,.231,.065,0,.021,silver,10);
  m.rod(-.117,-.017,0,.127,.039,0,.035,leather,11);
  for(let i=0;i<4;i++)m.rod(.053+.016*i,.021+.003*i,0,.059+.016*i,.023+.003*i,0,.037,brass,9);
  m.group(.341,0,0,0,()=>{
    // Draw the seams into the wet bottom of the filter and turn its hem
    // over the metal hoop. Keep the spout above the liquid origin.
    const cotton=(t,v)=>{
      const a=t*tau,r=.019+.121*v**.582+.008*Math.sin(8*a+v)*Math.sin(v*Math.PI);
      return [Math.sin(a)*r,-.225+.307*v,Math.cos(a)*r];
    };
    surface(m,finish.cloth,()=>{
      sheet(m,cotton,25,9,(u,v)=>tint(v>.69?0xf0d1a3:v>.39?0xbd8145:0x7a351a,.922+.063*Math.sin(u*tau*8+v)));
      for(let j=0;j<4;j++)piping(m,t=>cotton(j/4,t),8,.004,0xab6d3b,4);
    });
    surface(m,finish.metal,()=>{
      for(const d of sides)m.curve([[-.142,.061,0,.02,p.c],[-.129,.069,d*.076,.013,p.c],
        [-.082,.082,d*.112,.009,p.edge]],6);
      piping(m,t=>cotton(t,1),24,.012,p.c,7);
      piping(m,t=>cotton(t,.954),24,.007,p.shine);
    });
    m.frustum(0,.072,0,.135,.135,.017,0x54271c,25);
    piping(m,t=>[.116*Math.cos(tau*t),.081,.116*Math.sin(tau*t)],22,.006,0xb26a31,5);
    for(let j=0;j<7;j++){
      const a=j*.391-.397;
      bead(m,.098*Math.cos(a),.082,.098*Math.sin(a),.008+(j%2)*.005,0xe6a24f);
    }
  });
}
function boba(m,p,time,k){
  surface(m,finish.glaze,()=>{
    m.lathe([[-.039,0,0,0x622525],[-.037,.085,.085,0x72442e],
      [.025,.096,.096,0xc77b4c],[.077,.102,.102,0xe8a967],[.134,.109,.109,0xeda66e],
      [.211,.119,.119,0xf5c784],[.223,.12,.12,0xffeed0],[.234,.121,.121,0xfff8e4],
      [.245,.126,.126,0xff9aad],[.252,.129,.129,0xc43256],[.262,.128,.128,0xfd7998],
      [.267,.113,.113,0xff9eb6],[.27,0,0]],21,true,true);
    for(let i=0;i<7;i++){
      const u=i*tau/7;
      m.ellipsoid(.084*Math.cos(u),.269,.084*Math.sin(u),.011,.006,.01,pearl,7,4);
    }
    for(let i=0;i<17;i++){
      const y=(i%2)*.032+.022+.077*k*(.5+.5*Math.sin(time*8+i));
      const a=i*tau/17+.26*k;
      const r=.088+.122*y;
      const x=r*Math.cos(a),z=r*Math.sin(a);
      m.ellipsoid(x,y,z,.023,.022,.022,i%3?0x31162c:0x54223f,9,6);
      if(!m.coarse)bead(m,x*1.164,y+.013,z*1.164,.0047,0xfbe1d3);
    }
    m.rod(0,.254,0,.045,.458,0,.024,0xd82553,11);
    m.rod(.044,.451,0,.046,.461,0,.025,0xff99aa,11);
    m.rod(.046,.461,0,.047,.462,0,.019,ink,9);
  });
  m.frustum(0,.144,0,.115,.121,.076,p.c,16);
  m.frustum(0,.177,0,.122,.123,.012,0xffbcd2,16);
  m.ellipsoid(0,.149,.116,.047,.049,.013,pearl,13,7);
  inlay(m,0,.148,.132,.037,p);
}
function crate(m,p){
  m.block(0,-.099,0,.532,.077,.338,leather,.017);
  for(const d of sides){
    for(const f of sides)m.block(.234*f,-.021,.134*d,.048,.226,.051,p.c,.009);
    for(const y of [-.081,.026]){
      m.block(0,y,d*.174,.562,.076,.033,y<0?brass:buff,.009);
      m.block(d*.278,y,0,.026,.071,.332,brass,.008);
      for(const f of sides)bead(m,f*.233,y,d*.19,.011,p.edge);
    }
    m.group(.116*d,.09,0,d*.731,()=>durian(m,.112,d===1?0x9fb36b:celery),1,0,-d*.237);
    m.group(0,-.022,.193*d,d===1?0:Math.PI,()=>{
      m.block(0,0,0,.149,.103,.022,p.c,.009);
      crest(m,0,0,.014,.041,p);
    });
  }
}
function sack(m,p){
  m.lathe([[-.492,0,0,brass],[-.473,.131,.136,brass],[-.388,.216,.181,0xc88447],
    [-.222,.194,.171,buff],[-.064,.159,.148,0xd38b45],[.007,.081,.089,brass],[.116,.147,.137,buff],
    [.124,.116,.111,leather],[.011,.064,.062,leather],[-.018,0,0]],12,true);
  for(let i=0;i<7;i++)m.group(0,0,0,tau*i/7,()=>m.curve([[0,-.464,.129,.006,brass],
    [0,-.326,.207,.006],[0,-.168,.171,.007],[0,-.032,.114,.007]],5));
  m.frustum(0,.009,0,.096,.091,.043,p.c,10);
  m.rod(.026,0,0,.122,.231,0,.051,p.c,9);
  m.rod(.121,.223,0,.128,.242,0,.056,p.edge,9);
  m.rod(.128,.242,0,.129,.244,0,.036,ink,8);
  m.group(-.061,.134,0,0,()=>{
    m.frustum(0,0,0,.046,.044,.117,teal,9);
    m.frustum(0,.069,0,.044,.021,.021,teal,9);
    m.frustum(0,.108,0,.018,.019,.071,teal,9);
    m.frustum(0,.147,0,.025,.024,.021,p.gem,9);
  },1,0,.411);
  m.block(.061,-.256,.186,.121,.103,.011,p.c,.004);
  if(!m.coarse)for(const d of sides)for(let j=-2;j<3;j++){
    const x=.061+j*.02,y=-.256+.048*d;
    m.rod(x-.006,y-.009,.192,x+.006,y+.009,.195,.004,pearl,4);
  }
  for(const i of [-1,0,1])m.group(.038*i,-.008,-.089,0,()=>{
    m.block(0,.137,0,.071,.201,.032,i===0?0xe0ceb1:pearl,.008);
    for(let j=0;j<3;j++)m.box(0,.214-.015*j,.017,.051,.005,.005,0x64605c);
  },1,-.25,-.271*i);
  crest(m,.061,-.256,.193,.044,p);
}
const fixed={merchant:cane,personal_trainer:bell,karung_guni:sack,durian_seller:crate};
export function vendor(m,id,p,{time,t,slot,ready:r,release:k,tackle,toss,flowers}){
  if(fixed[id])return rigid(m,'vendor:'+id+':'+p.id,m=>fixed[id](m,p));
  switch(id){
    case 'florist':
      rigid(m,'basket:'+p.id,m=>basket(m,p,false));
      return m.group(0,.084,0,0,()=>m.group(0,-.084,0,0,()=>
        rigid(m,'petals:'+p.id,m=>bouquet(m,p))),1,flowers?.[0]||0,flowers?.[1]||0);
    case 'fisher':return fishing(m,p,tackle);
    case 'hawker':return wok(m,p,toss);
    case 'tailor':return distaff(m,p,k);
    case 'barber':return clippers(m,p,k,r);
    case 'kopitiam_barista':return kopi(m,p);
    case 'bubble_tea_barista':return boba(m,p,time,k);
  }
}
