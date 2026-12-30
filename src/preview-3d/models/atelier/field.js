import {sheet,piping,tint} from '../../modelling.js';
import {finish,surface} from '../../surfaces.js';
import {brass,leather,ink,silver,gold,gleam,sides,tau} from '../figure.js';
import {buckle,jewel,leaf,mount,panel} from './trim.js';

// A soft hood cut out around both cheeks. The bias edge joins the
// turban above and the rolled wrap below. It cannot cover the smile.
function cowl(m,c,edge) {
  const at=(u,v,pad=0)=>{
    const cut=1.085+.164*Math.sin(v*Math.PI)-.055*v;
    const a=cut+(tau-2*cut)*u;
    const dr=.022*Math.cos(6*a+v*3)+.012*Math.sin(12*a-3*v);
    const r=.403+dr*(1-v*.64)+.049*(1-v)**4+pad;
    return [Math.sin(a)*r,.699+.632*v+.027*Math.cos(a*3)*(1-v),.942*r*Math.cos(a)-.02];
  };
  const n=m.coarse?18:32;
  sheet(m,at,n,m.coarse?5:10,(u,v)=>tint(c,.645+.281*v+.145*Math.sin(17*u+3*v)));
  for(const u of [0,1]) {
    sheet(m,(t,v)=>at(u,v,-.077*t),2,7,0x251734,u===1);
    piping(m,t=>at(u,t,.004),10,.014,edge,6);
  }
  for(let j=0;j<2;j++){
    const fold=(u,v)=>at(u,.034+.132*j+.175*v+.163*(u-.5)*(1-2*j),.014+.014*Math.sin(v*Math.PI));
    sheet(m,fold,n,3,(u,v)=>tint(c,.62+.295*v+.171*j));
    piping(m,t=>fold(t,.976),n,.006,j===0?0x372053:0x864d96,4);
  }
}

export function fieldCap(m,id,[dark,c,edge]){
  if(id==='archer'||id==='ranger'){
    const forest=id==='ranger';
    const root=forest?[.341,1.408,.26]:[-.309,1.411,.258];
    const d=forest?1:-1;
    for(let j=0;j<3;j++){
      leaf(m,root,[d*(.478-.083*j),1.481+.097*j,.16-.044*j],.052,
        (forest?[0x406345,0x439065,0x7eaf50]:[0x719b25,0xb7cb45,0xe1db47])[j],
        {lift:.037,shaft:forest?0xe4d769:0xf3f29c,bend:d*.021});
    }
    jewel(m,...root,.042,forest?0x0c9687:0x88c424,forest?gold:0xd9b442);
    // Split hood falls, leaf for the shortbow and an extended ridge
    // for the longbow, stand clear of the arrow pickup on the left.
    const fall=(u,v)=>{
      const x=u*2-1,w=(forest?.203:.173)*(1-.97*v);
      const point=forest?.179:.253;
      return [w*x-.018*v,1.52-(point+.257)*v-.09*x*x*(1-v),
        -.239-(forest?.412:.334)*v-.104*Math.sin(v*Math.PI)+.075*x*x*(1-v)];
    };
    sheet(m,fall,10,8,(u,v)=>tint(c,.675+.44*u+.14*Math.cos(12*u)),false);
    for(const u of [0,.5,1])piping(m,t=>fall(u,t),10,t=>.009-.005*t,u===.5?edge:dark,4);
  }else if(id==='ninja'){
    cowl(m,c,0x9765b3);
    for(const d of sides)leaf(m,[0,1.286,.388],[d*.148,1.339,.368],.027,0xab5ecb,{lift:.018});
    jewel(m,0,1.303,.404,.065,0xb664d8,silver,4);
  }else if(id==='pistoler'){
    // Copper braid and star on the rolled brim.
    for(const d of sides){
      const band=t=>[.367*Math.sin(d*t*1.301),1.406+.014*Math.cos(t*tau),.368*Math.cos(t*1.301)];
      piping(m,band,15,.014,0x844326,6);
      if(!m.coarse)for(let j=0;j<6;j++){
        m.ellipsoid(...band((j+.615)/6),.014,.018,.014,j%2?edge:gold,7,4);
      }
    }
    m.rod(0,1.448,.33,0,1.448,.391,.073,0x80331c,10);
    for(let j=0;j<5;j++){
      const a=j*tau/5;
      leaf(m,[0,1.448,.39],[.102*Math.sin(a),1.448+.094*Math.cos(a),.393],.036,gold,{lift:.017});
    }
    jewel(m,0,1.448,.414,.035,0x0da49f,gleam);
  }else if(id==='sniper'){
    const band=t=>[.381*Math.sin(t*tau),1.406+.01*Math.sin(9*t),.36*Math.cos(t*tau)];
    for(let j=0;j<11;j++){
      const t=(j+.381)/11;
      m.group(...band(t),t*tau,()=>{
        m.block(0,.004,0,.079,.1,.025,j%3===1?0x47563b:dark,.008);
        if(!m.coarse)m.rod(-.032,.035,.016,.032,.035,.016,.004,0xc6b576,4);
        if(j%3===0||j===7)leaf(m,[0,.013,.016],[j%2?.105:-.098,.124+.029*(j%3),-.023],
          .044,j%2?0x93a14c:0x526d3a,{bend:.021,lift:.031,shaft:0xc3c263});
      });
    }
  }
}

// A folded empty holster on each hip. Recessing the top keeps it
// legible when the two revolvers are pointing away from the player.
function holster(m,d,c) {
  mount(m,d*1.21,.385,.044,()=>{
    surface(m,finish.leather,()=>{
      m.lathe([[-.214,.026,.026,0x44282c],[-.192,.08,.049,0x844427],
        [-.089,.098,.076,leather],[.04,.117,.082,0x994821],
        [.082,.124,.09,0xb0572b],[.105,.126,.091,0xd38844],
        [.106,.098,.067,0x371c29],[.056,.086,.056,ink],[.047,0,0,ink]],14,true,true);
      if(!m.coarse)for(const f of sides)piping(m,t=>[f*(.094-.033*t),.073-.232*t,.038],
        8,.006,0xf0ac60,4);
      m.block(0,.071,.073,.084,.106,.027,c,.012);
      buckle(m,0,.044,.094,.079,.059,brass);
    });
  },1,-d*.216,.082);
}
export function fieldJacket(m,id,[dark,c,edge]){
  switch(id){
    case 'archer':
    case 'ranger':{
      const forest=id==='ranger';
      for(const d of sides)for(let j=0;j<3;j++){
        const a=(.36+j*.39)*d;
        mount(m,a,.469,.043,()=>{
          leaf(m,[0,.026,.007],[d*(.061+j*.023),-.237+.029*j,-.025],.093,
            j%2?dark:c,{lift:.036,bend:d*.043,shaft:forest?0xbd963f:0xbfc958});
        });
      }
      if(!forest){
        const path=(u,v)=>{
          const a=2*u-1,y=.485-.164*a+.047*(2*v-1);
          return [Math.sin(a)*(.514-.057*(1+a)**2*.5),y,Math.cos(a)*(.554-.061*(1+a)**2*.5)];
        };
        sheet(m,path,18,4,(u,v)=>v===0||v===1?0x452326:0x8b482d);
        for(const v of [0,1])piping(m,t=>path(t,v),16,.006,0xc5793c,5);
        m.group(...path(.466,.5),-.076,()=>buckle(m,0,0,.005,.126,.106),1,0,-.299);
      }else{
        m.rod(0,.668,.411,0,.668,.52,.091,brass,14);
        jewel(m,0,.668,.524,.082,gold,gleam,12);
      }
      return;
    }
    case 'sniper':
      for(const d of sides){
        mount(m,.664*d,.529,.059,()=>{
          m.block(0,0,.019,.202,.179,.059,dark,.024);
          m.block(0,-.014,.048,.186,.134,.031,c,.014);
          m.block(0,.052,.076,.194,.071,.022,0x899150,.011);
          m.block(0,.022,.09,.04,.093,.015,0x525c2b,.005);
          m.ellipsoid(0,-.013,.099,.014,.014,.007,brass,6,4);
        });
        for(let j=0;j<3;j++)mount(m,(.211+j*.398)*d,.332,.051,()=>{
          leaf(m,[0,.038,0],[.083*d,-.104,.01],.057,j%2?0x445937:0x908c51,{lift:.021});
        });
      }
      return;
    case 'pistoler':
      panel(m,0,1.54,u=>.255+.081*u*u,u=>.349+.081*u*u,0x783a29,
        {material:finish.leather,steps:22,rise:t=>.104-.031*t,edge:0xcf7731});
      mount(m,0,.304,.111,()=>buckle(m,0,0,0,.159,.106,edge));
      for(const d of sides){
        holster(m,d,dark);
        for(let j=0;j<3;j++)mount(m,d*(.379+.149*j),.328,.106,()=>{
          m.rod(0,-.053,0,0,.038,0,.018,brass,6);
          m.frustum(0,.044,0,.019,.014,.021,gold,7);
          m.block(0,-.016,.015,.047,.052,.014,leather,.003);
        });
      }
      return;
    case 'ninja':
      for(const d of sides)panel(m,d*.638,t=>.363-.046*t,u=>.153+.082*u*u,.431,
        dark,{rise:t=>.157-.092*t,edge:0x842f63,folds:3});
      mount(m,.362,.398,.11,()=>{
        for(const d of sides)m.ellipsoid(.047*d,-.055,.014,.041,.093,.038,0x9f3684,9,5);
        jewel(m,0,0,.048,.064,0x68215e,0xc673ac,4);
      });
  }
}
