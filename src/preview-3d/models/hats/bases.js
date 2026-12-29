// The seat meets the A-Worthling's forehead at the same height in every
// outfit. Negative Y is reserved for the nape, headband and ear pieces.
import {tint} from '../../modelling.js';
import {bead,pearl,sides,tau,stroke} from '../figure.js';
import {inlay} from '../etching.js';
import {finish,surface} from '../../surfaces.js';
export function band(m,p,c=p.c){
  m.lathe([[-.021,.371,.342,p.shadow],[.002,.377,.347,c],[.067,.362,.337,p.edge],
    [.078,.355,.329,p.shadow],[.083,.303,.281,p.shadow],[.033,.301,.281,p.shadow]],20,true);
}
export function dome(m,p,c=p.c,tall=1){
  m.lathe([[-.009,.364,.322,p.shadow],[.019,.372,.347,c],[.113*tall,.336,.302,c],
    [.204*tall,.225,.184,c],[.246*tall,.117,.103,c],[.251*tall,0,0]],18,true);
}
export function fluff(m,y=.036,c=pearl){
  for(let i=0;i<18;i++)bead(m,.346*Math.sin(i*tau/18),y,.316*Math.cos(i*tau/18),.073,c);
}
export function peaked(m,p){
  m.lathe([[0,.363,.326,p.shadow],[.089,.361,.327,p.c],[.14,.374,.316,p.c,.026],
    [.224,.347,.294,p.c,.033],[.243,.263,.244,p.c,.03],[.245,0,0]],16,true);
  m.ellipsoid(0,.022,.293,.296,.03,.171,p.shadow,16,5);
  m.ellipsoid(0,.016,.312,.292,.019,.169,p.edge,16,5);
  band(m,p,p.shadow);
}
export function antlers(m,p,gem=false){
  for(const d of sides){
    m.curve([[.318*d,.034,0,.037,p.c],[.32*d,.297,0,.041],[.404*d,.46,-.047,.024],
      [.518*d,.526,-.027,.014]],9);
    for(let i=0;i<3;i++){
      const x=.278+i*.059, y=.248+i*.092;
      const tipx=x+(i%2?.11:-.046);
      m.curve([[x*d,y,-.018,.03,p.c],[tipx*d,y+.095,.013,.022],
        [(tipx+.016)*d,y+.196,.029,.006]],7);
      if(gem)bead(m,(tipx+.016)*d,y+.196,.029,.023,p.gem);
    }
    m.group(.322*d,.132,0,0,()=>{
      m.ellipsoid(0,0,0,.067,.148,.062,p.c,9,5);
      m.ellipsoid(0,0,.037,.048,.099,.034,p.gem,9,5);
    },1,0,-1.148*d);
  }
}
export function hood(m,p,c=p.c){
  dome(m,p,c);
  // Only the back of the hood drops below the crown. The smile stays open.
  for(let j=0;j<16;j++){
    const point=(i,h,r)=>[Math.sin((i-8)*.232)*r,h,-Math.cos((i-8)*.232)*r*.929];
    const rows=[[.058,.361],[-.097,.433],[-.292,.473],[-.418,.49],[-.447,.489]];
    for(let i=0;i<4;i++){
      const a=rows[i],b=rows[i+1];
      m.quad(point(j,...a),point(j+1,...a),point(j+1,...b),point(j,...b),i===3?p.shadow:c);
    }
  }
  for(const d of sides)m.curve([[d*.315,.034,.127,.041,p.kind==='lantern'?p.gem:p.edge],[d*.427,-.169,.139,.037],
    [d*.466,-.405,.154,.047]],7);
}
export function plume(m,p,baseY=.152,colour=p.gem){
  surface(m,finish.metal,()=>m.curve([[0,baseY-.012,.217,.051,p.edge],
    [0,baseY+.044,.196,.043,p.shadow],[0,baseY+.089,.169,.053,p.edge],
    [0,baseY+.113,.149,.047,p.edge]],13));
  surface(m,finish.feather,()=>{
    m.curve([[0,baseY+.096,.155,.037,colour],[0,baseY+.181,.123,.065,colour],
      [0,baseY+.253,-.036,.069],[0,baseY+.221,-.201,.045],[0,baseY+.115,-.413,.004]],13);
    for(const d of sides)for(let i=0;i<6;i++){
      const x=d*(.014+i*.011),y=baseY+.097,z=.151-i*.012;
      const a=baseY+.303-.0057*i*i;
      const vane=tint(colour,(i%2?1.247:.972)*(1.03-i*.049));
      const tip=tint(colour,1.192-i*.059);
      m.curve([[d*.009,y,z,.026,tint(vane,.644)],[x*.87,a-.077,.123-.031*i,.032,vane],
        [x,a,-.073-.031*i,.03,colour],
        [x*.941,a-.044,-.267-.019*i,.021,colour],[x*.713,a-.152,-.41-.019*i,.001,tip]],8);
      if(!m.coarse) {
        // Trailing feather tips split away from the heavier central vane.
        const k=Math.sin(3*i+d);
        m.sweep([[x*.793,a-.065,.087-.028*i,.009,tip],[x+d*.016,a+.029,-.082-.031*i,.012],
          [x+d*.033,a-.003,-.235-.025*i,.011],[x*1.3+d*.038,a-.056+k*.021,-.343-.022*i,.007],
          [x*1.02+d*.026,a-.167+k*.037,-.432-.021*i,.0004]],6);
      }
    }
  });
}
export function halo(m,p,height=.289,scale=1){
  const hoop=(r,y,w,c)=>{
    const pts=Array.from({length:21},(_,i)=>[r*Math.sin(i*tau/20),y,r*Math.cos(i*tau/20)]);
    stroke(m,pts,w,c,6);
  };
  m.group(0,height,0,0,()=>{
    hoop(.353,0,.024,p.edge);
    hoop(.314,-.019,.009,p.gem);
    for(let j=0;j<12;j++)m.group(0,0,0,tau*j/12,()=>bead(m,0,0,.353,.031,j%2?p.gem:pearl));
  },scale,-.153);
}
export function royal(m,p,points=8,soft=false){
  band(m,p,soft?p.c:p.edge);
  for(let j=0;j<points;j++)m.group(0,0,0,j*tau/points,()=>{
    const h=(j%2?.209:.258)+(j===0?.069:0);
    const a=Math.PI/points,x=Math.sin(a)*.36,z=Math.cos(a)*.339;
    const mid=[0,.104,.359];
    m.tri([-x,.047,z],mid,[0,h,.362],p.c);
    m.tri([x,.047,z],[0,h,.362],mid,soft?p.c:p.shadow);
    m.tri([-x,.047,z],[x,.047,z],mid,p.c);
    if(!soft)stroke(m,[[-x,.047,z],[0,h,.362],[x,.047,z]],.009,p.edge,5);
    bead(m,0,h,.362,.019,soft?p.gem:p.edge);
    if(!soft)inlay(m,0,.132,.362,.042,p);
  });
}
