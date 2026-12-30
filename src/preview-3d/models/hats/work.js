// Caps follow the same crown as the mascot, so their lower edges stay
// above the forehead print even as the wearer looks towards a tool.
import { piping, sheet, tint } from '../../modelling.js';
import { finish, surface } from '../../surfaces.js';
import { bead, gold, gleam, ink, pearl, sides, tau } from '../figure.js';

function band(m,base,h,r,c,top,bottom,fitted=false) {
  const wrap=(u,v)=>{
    const a=u*tau,y=base+.033*Math.cos(a)+h*v;
    const size=fitted?r*Math.sqrt(1-((y-.949)/.523)**2)+.03:r;
    const w=size+.013*Math.sin(Math.PI*v)+.005*Math.cos(a*2);
    return [Math.sin(a)*w,y,.924*w*Math.cos(a)];
  };
  sheet(m,wrap,32,5,(u,v)=>tint(c,.84+.159*v+.05*Math.cos(5*v)));
  if(fitted)sheet(m,(u,v)=>{
    const [x,y,z]=wrap(u,1);
    return [x*(1-.23*v),y-.009*v,z*(1-.23*v)];
  },32,2,top);
  for (const k of [0,1]) piping(m,t=>wrap(t,k),32,.011,k?top:bottom,5);
  return wrap;
}

function knit(m,dark,cloth,accent){
  // A loose ribbed beanie folds away from the head at the gathered seam.
  const knit=(u,v)=>{
    const a=u*tau,t=v*Math.PI*.5;
    const r=.374*Math.cos(t)+.038*Math.sin(3*v*Math.PI)*(1-v);
    return [Math.sin(a)*r-.131*v*v,1.347+.339*Math.sin(t)+.024*Math.cos(a)*(1-v),
      .926*r*Math.cos(a)-.092*v*v];
  };
  const soft=0x267e87;
  sheet(m,knit,m.coarse?26:48,10,(u,v)=>tint(soft,.92+.138*v+.086*Math.cos(u*tau*12)));
  const cuff=band(m,1.255,.138,.379,dark,cloth,0x15263c);
  for(let i=0;i<32;i++){
    const u=i/32;
    if(!m.coarse||i%2===0)piping(m,t=>cuff(u,.082+.855*t),5,.006,0x487481,4);
    if(i%4===0)piping(m,t=>knit(u,.14+.853*t),9,.006,tint(soft,.67),4);
  }
  m.group(...cuff(.077,.544),.487,()=>{
    m.block(0,0,0,.113,.096,.025,accent,.014);
    m.block(0,.001,.015,.078,.058,.012,0xffcf52,.007);
    for(const k of [-1,0,1])m.rod(-.025+.017*k,-.009,.025,.004+.017*k,.013,.025,.005,dark,5);
  });
}

function scrubCap(m,dark,main){
  // Ties, a folded hem and a pulse line in white thread.
  const cap=(u,v)=>{
    const a=tau*u,ruffle=Math.cos(11*a+.87*v)*(1-v);
    const w=(.382+.013*ruffle+.031*Math.sin(v*3.42))*Math.cos(Math.PI*.5*v*v);
    return [w*Math.sin(a),1.293+.267*v+.082*Math.cos(a)*(1-v),.923*w*Math.cos(a)-.083*v];
  };
  sheet(m,cap,m.coarse?24:44,11,(u,v)=>tint(main,.947+.128*v+.049*Math.cos(11*tau*u+v*.87)));
  band(m,1.265,.089,.368,0x3c9984,pearl,dark);
  m.group(0,1.456,.385,0,()=>{
    const pts=[[-.11,0],[-.069,0],[-.043,.047],[-.011,-.044],[.031,.067],[.058,0],[.109,0]];
    for(let i=1;i<pts.length;i++)m.rod(...pts[i-1],0,...pts[i],0,.011,pearl,6);
  },1,-.42);
  m.group(0,1.281,-.345,Math.PI,()=>{
    for(const d of sides){
      m.curve([[0,0,0,.031,main],[d*.091,.056,.031,.041],
        [d*.144,.026,.036,.028],[d*.096,-.014,.033,.021],[0,0,0,.014]],7);
      m.curve([[0,0,0,.028,main],[d*.058,-.058,.039,.024,main],
        [d*.098,-.161,.047,.021,dark],[d*.119,-.184,.066,.016]],7);
    }
    bead(m,0,0,.036,.061,main);
  });
}

function bucket(m,dark,accent){
  // The uneven canvas brim is stitched on both sides. Leave a worn
  // cloth patch on the front and a pair of eyelets at each temple.
  const cloth=0x2a8387,shade=0x195057;
  const edge=(u,v,h=0)=>{
    const a=u*tau,r=.345+.179*v+.018*v*Math.sin(3*a);
    return [r*Math.sin(a),1.389-.119*v+.041*Math.cos(a)+v*v*(.032*Math.cos(4*a)+.012*Math.sin(7*a))+h,
      r*.937*Math.cos(a)-.011];
  };
  const n=m.coarse?22:40;
  sheet(m,edge,n,6,(u,v)=>tint(cloth,1.09-.123*v),true);
  sheet(m,(u,v)=>edge(u,v,-.022),n,3,dark);
  piping(m,t=>edge(t,1,-.01),n,.014,shade,6);
  for(const v of (m.coarse?[.75]:[.355,.55,.745,.916]))
    piping(m,t=>edge(t,v,.004),n,.0039,0x69b9ad,4);
  m.lathe([[1.305,.333,.318,dark],[1.367,.369,.367,shade],
    [1.426,.367,.361,cloth],[1.554,.309,.297,cloth],[1.586,.294,.265,0x4d9896],
    [1.602,.16,.157,0x379493],[1.595,0,0]],n,true);
  piping(m,t=>[.313*Math.sin(t*tau),1.548,.304*Math.cos(t*tau)],n,.008,shade);
  for(const d of sides)for(const k of [-1,1]){
    const a=d*1.567+k*.144;
    bead(m,.339*Math.sin(a),1.481,.329*Math.cos(a),.021,gold);
    bead(m,.349*Math.sin(a),1.481,.342*Math.cos(a),.013,ink);
  }
  m.group(-.079,1.495,.328,-.23,()=>{
    m.block(0,0,0,.176,.098,.018,0x8a442a,.009);
    m.block(0,0,.009,.149,.081,.016,accent,.008);
    for(let j=-2;j<=2;j++)for(const d of sides)m.box(.026*j,.034*d,.02,.017,.006,.006,gleam);
  },1,-.36,.114);
}

function snapback(m,dark,lime){
  // Worn back to front. The adjuster faces the camera while the shade
  // stretches behind the head. The grey wool matches the founder's hoodie.
  const cap=(u,v)=>{
    const a=u*tau,r=.398*Math.cos(Math.PI*.5*v);
    const arch=Math.max(0,Math.cos(a))**17;
    return [r*Math.sin(a),1.283+.329*Math.sin(v*1.571)+(.041*Math.cos(a)+.075*arch)*(1-v)**2,.932*r*Math.cos(a)];
  };
  sheet(m,cap,40,10,(u,v)=>tint(0x353244,.86+.33*v+.087*Math.cos(6*tau*u)));
  for(let j=0;j<6;j++)piping(m,t=>cap((j+.5)/6,t),11,.007,0x62556c,5);
  bead(m,0,1.613,0,.031,lime);
  const brim=(u,v,h=0)=>{
    const a=(u-.5)*2.568,c=Math.cos(a);
    return [Math.sin(a)*(.393+.042*v),1.297-.058*c+.048*c*v+h,-.359*c-.239*v*c];
  };
  sheet(m,brim,22,5,0x463c50);
  sheet(m,(u,v)=>brim(u,v,-.022),22,4,dark,true);
  piping(m,t=>brim(t,1,-.012),22,.014,lime);
  piping(m,t=>cap(t,0),38,.012,dark);
  m.block(0,1.365,.358,.219,.112,.03,dark,.014);
  m.block(0,1.326,.377,.266,.056,.022,lime,.01);
  for(let j=-3;j<=3;j++)bead(m,.032*j,1.326,.389,.008,dark);
}

function coffeeCap(m,dark,cloth){
  // Folded paper service cap with two raised ends and a double turn-up.
  const top=(u,v)=>{
    const a=tau*u,front=Math.cos(a);
    const r=.361*(1-.087*v);
    return [r*Math.sin(a)*(1-.67*v*v),1.302+.24*v+.031*front+.064*front*front*v,
      .944*r*front-.025*v];
  };
  sheet(m,top,32,6,(u,v)=>tint(pearl,.862+.17*v));
  sheet(m,(u,v)=>{
    const p=top(u,1);
    return [p[0]*(1-v),p[1]-.05*v,p[2]];
  },32,4,0xdec8ac);
  piping(m,t=>top(t,1),32,.008,0xe7ac74);
  const rim=band(m,1.282,.095,.36,0xf7dbad,cloth,dark);
  piping(m,t=>rim(t,.629),32,.008,0xad5836);
  m.group(0,1.488,.339,0,()=>{
    m.block(0,0,0,.118,.066,.016,dark,.008);
    m.block(0,-.047,0,.155,.014,.013,cloth,.006);
    m.ellipsoid(.068,.007,0,.033,.031,.009,dark,10,6);
    m.ellipsoid(.071,.009,.008,.015,.014,.006,pearl,8,5);
    for(const d of sides)m.curve([[.024*d,.047,0,.007,cloth],[.024*d+.012,.067,0,.008],
      [.024*d,.093,0,.004]],5);
  });
}

function newsboy(m,dark,cloth){
  // Eight fabric panels meet in an off-centre button. The glasses sit
  // on the turn-up so the viewfinder can still reach the player's eye.
  const cap=(u,v)=>{
    const a=tau*u;
    const r=(.38+.036*Math.sin(4.1*v)+.012*Math.cos(8*a))*Math.cos(1.571*v*v);
    return [r*Math.sin(a)-.039*v,1.36+.245*v+.037*Math.cos(a)*(1-v),
      .919*r*Math.cos(a)-.072*v];
  };
  sheet(m,cap,m.coarse?24:48,8,(u,v)=>tint(cloth,.96+.153*v+.058*Math.cos(8*tau*u)));
  for(let j=0;j<8;j++)piping(m,t=>cap((j+.5)/8,t),11,.007,dark,5);
  bead(m,...cap(0,1),.032,0x7b6c91);
  band(m,1.253,.112,.377,dark,0x5a5d7d,dark);
  const peak=(t,v,h=0)=>{
    const a=(t-.5)*2.474,c=Math.cos(a);
    return [.381*Math.sin(a),1.296+.038*c-.052*v+h,(.343+.134*v)*c];
  };
  sheet(m,peak,22,4,cloth,true);
  sheet(m,(u,v)=>peak(u,v,-.015),22,4,dark);
  piping(m,t=>peak(t,1,-.007),22,.011,dark,5);
}

export function softHat(m,hat,dark,cloth,edge) {
  surface(m,finish.cloth,()=>{
    if(hat==='beanie')knit(m,dark,cloth,edge);
    if(hat==='scrubs')scrubCap(m,dark,cloth);
    if(hat==='bucket')bucket(m,dark,edge);
    if(hat==='snapback')snapback(m,dark,edge);
    if(hat==='newsboy')newsboy(m,dark,cloth);
    if(hat==='service')coffeeCap(m,dark,cloth);
    if(hat==='sweatband'){
      const cuff=band(m,1.24,.141,.371,0xe74b20,edge,dark,true);
      for(const v of [.193,.764])piping(m,t=>cuff(t,v),32,.014,0xffda58);
      m.group(-.122,1.343,.247,-.39,()=>{
        for(const d of [-1,0,1])m.block(.031*d,0,.008,.019,.085,.012,edge,.004);
      },1,-.608,-.347);
      for(const d of sides)m.curve([[0,1.26,-.287,.052,dark],[d*.067,1.213,-.366,.041,cloth],
        [.11*d,1.139+.055*d,-.379,.036,cloth],[.134*d,1.075+.05*d,-.371,.014,edge]],7);
    }
  });
}
