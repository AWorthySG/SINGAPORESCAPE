import {dorsal as reefDorsal,tailFin} from '../creatures/foils.js';
import {vane} from '../creatures/vanes.js';
import {sides,shade,gold,cream,ice} from './forms.js';
import {snow,sculpture} from './finish.js';

// A ribbed fin spans a moving root and a scalloped outer edge. Both sides
// have a skin so a bank or the reverse side of a turntable keeps its colour.
export function fin(m,pairs,c,edge,r=.012,tip=shade(c,1.315)){
  let last;
  const outline=[];
  for(const [i,[a,b]] of pairs.entries()){
    const blend=(q,u,v)=>u.map((x,j)=>x*(1-q)+q*v[j]);
    const mid=blend(.711,a,b);
    if(last) {
      const [u,v,w]=last;
      m.quad(u,a,mid,v,c);
      m.quad(v,mid,a,u,c);
      m.quad(v,mid,b,w,tip);
      m.quad(w,b,mid,v,tip);
    }
    if(!m.coarse||i===0||i===pairs.length-1)m.rod(...a,...b,i?r*.683:r,edge,5);
    outline.push([...b,i===pairs.length-1?r*.287:r,edge]);
    last=[a,mid,b];
  }
  m.curve(outline,6);
}
export function dorsal(m,p,s){
  const {c,k,accent}=p;
  if(s.shark){
    m.group(0,.035,-.067,0,()=>reefDorsal(m,c,shade(c,.73),true),1.251);
    return;
  }
  if(s.lamp){
    m.group(0,.196,-.094,0,()=>{
      m.lathe([[0,.059,.191,c],[.121,.048,.133,c,-.038],[.218,.033,.079,shade(c,1.125),-.072],
        [.276,.021,.046,shade(c,1.376),-.136],[.314,0,0,cream,-.216]],10,true);
      m.curve([[0,.053,.164,.009,k],[0,.173,.054,.009,k],[0,.252,-.059,.007,k],[0,.313,-.215,.003,k]],5);
    });
    return;
  }
  const colour=s.lair?0xd93223:s.blue?0x4364e8:s.sword?0x2e4dd9:s.green?0x26a076:s.snake?0x5c8723:redFin;
  const rib=s.blue?ice:s.green?0xd8f193:gold;
  const fan=[];
  for(let j=0;j<=8;j++){
    const u=j/8;
    const z=.237-.596*u;
    const y=.151+.053*Math.sin(u*Math.PI);
    const h=s.lair?.389:s.sword?.278:s.snake?.186:.136;
    fan.push([[0,y,z],[0,y+.022+(j%2?.82:1.067)*h*Math.sin(u*2.453+.134),z-.221*u]]);
  }
  fin(m,fan,colour,rib,.014,s.lair?0xf4412d:s.sword?0x405bca:accent);
}
const redFin=0xcd411b;
export function tailLobes(m,p,s){
  const fork=s.shark||s.sword||s.snake;
  const {c,accent}=p;
  if(s.shark){
    m.group(0,0,0,0,()=>sculpture(m,'caudal/megalodon/'+c,q=>{
      for(const d of sides)tailFin(q,d,d>0?.311:.219,c,shade(c,.69),true);
    }),1.287);
    return;
  }
  if(s.whale||s.lamp){
    for(const d of sides) {
      const r=s.whale?.378:s.lamp?.248:d>0?.419:.274;
      const tip=s.whale?-.28:s.lamp?-.217:d>0?-.408:-.213;
      const axis=[1,0,0];
      const leading=s.shark?-.06:-.013;
      const rows=[[[0,0,.058],[0,0,-.147]],
        [[0,.236*d*r,leading],[0,.242*d*r,-.182]],
        [[0,.611*d*r,tip*.289],[0,.617*d*r,tip*.317-.141]],
        [[0,.892*d*r,tip*.723],[0,.907*d*r,tip*.813-.068]],
        [[0,r*d,tip],[0,r*d,tip-.006]]];
      for(const side of sides)vane(m,rows,c,s.lamp?accent:shade(c,.654),
        {camber:s.lamp?.019:.041,axis:axis.map(x=>x*side),vein:shade(c,1.142)});
      m.curve(rows.map(([v],i)=>[...v,[.041,.031,.022,.014,.001][i],c]),7);
    }
    return;
  }
  const edge=s.lair?0x8f2423:s.sword||s.snake?gold:s.green?0xf5f487:s.blue?ice:0xff9c31;
  const fill=s.lair?0xee4031:s.blue?0x3978e3:s.sword?0x354cbb:s.snake?0x8aa73c:s.green?0x1f9367:0xe84124;
  const rays=[];
  for(let j=-5;j<=5;j++){
    const a=j*(s.green?.239:s.snake?.219:s.blue?.166:.193);
    const length=fork?.153+.277*Math.abs(a):j%2?.299:.368;
    rays.push([[0,.011*j,0],[0,Math.sin(a)*length,-Math.cos(a)*length]]);
  }
  fin(m,rays,fill,edge,.014,s.blue?0xff842e:edge);
}
export function sideFin(m,p,s,d,wear){
  const {c,beat,drive,prep}=p;
  const long=s.sword||s.shark||s.whale;
  const l=long?.312:.226;
  const pitch=.119+beat*.348+drive*.481-.432*prep;
  m.group(d*s.r*.796,-.056,.106,-d*((s.shark?.467:.663)+.148*p.beat),()=>{
    if(s.shark){
      // Turn the fin and the life ring together about the shoulder.
      m.lathe([[-.392,0,0,shade(c,.621),-.18],[-.368,.013,.047,shade(c,.79),-.146],
        [-.306,.027,.077,c,-.105],[-.223,.042,.083,c,-.064],[-.151,.057,.109,c,-.031],
        [-.048,.064,.144,shade(c,1.143),-.01],[.048,.044,.089,c],[.094,0,0,c]],13,true,true);
      if(d>0&&wear)wear(m);
    }else if(s.whale){
      // Round the leading edge and carry the thinner trailing edge
      // away from the cheek as the flipper sweeps down and back.
      const rim=shade(c,1.236);
      m.lathe([[-.371,0,0,c,-.167,0,.028*d],[-.359,.019,.044,shade(c,.876),-.159,0,.034*d],
        [-.332,.038,.086,c,-.129,0,.042*d],[-.267,.051,.128,c,-.092,0,.048*d],
        [-.193,.073,.158,c,-.058,0,.038*d],[-.121,.092,.153,rim,-.013,0,.019*d],
        [-.054,.101,.136,rim,.017],[.018,.081,.102,c,.023],[.073,.032,.041,c],[.078,0,0,c]],16,true,true);
      if(!m.coarse)m.curve([[.082*d,-.057,.099,.002,ice],[.097*d,-.134,.073,.011,ice],
        [.091*d,-.211,.034,.007,rim],[.079*d,-.292,-.058,.002,c]],6);
    }else if(s.lamp){
      m.lathe([[-l,0,0,c,-l*.37],[-l*.897,.054,.072,shade(c,1.032),-l*.34],
        [-l*.469,.073,.143,c,-l*.19],[0,.066,.111,c],[.051,0,0,c]],10,true);
      if(!m.coarse)m.curve([[0,-.061,.101,.009,shade(c,1.285)],[0,-.147,.076,.012,shade(c,1.485)],[0,-l,-l*.361,.001,c]],5);
    }else {
      const rows=[];
      for(let j=0;j<=6;j++){
        const a=j*.191+.327;
        const r=(j%2?.911:1)*l;
        rows.push([[0,.037-.014*j,0],[0,.057-r*Math.sin(a),-r*Math.cos(a)]]);
      }
      fin(m,rows,s.lair?0xe53f26:s.sword?0x2152cd:s.green?0x23825d:c,s.blue?ice:gold,.009,s.lair?0xff7634:s.sword?0x6582f4:s.green?gold:p.accent);
    }
  },1,pitch,d*(s.shark?.761:s.whale?.578+.209*beat+.285*prep-.225*drive:long?.436:.517));
}
export function fangs(m,p,r,chip,hue=cream,fang=false,shark=false){
  const y=r*(.563+.273*p.prep+.512*p.drive),n=fang?4:3;
  // Anchor the upper teeth under the projecting rostrum as the jaw drops.
  const top=shark?r*.563:y;
  m.ellipsoid(0,-y*.303-(y-top)*.347,.025,r,y-(y-top)*.347,.064,0x30152d,14,9);
  m.ellipsoid(0,-y*.902,.061,r*.686,y*.341,.037,0xc54458,11,6);
  for(const d of sides) {
    const rim=[];
    for(let j=-n;j<=n;j++){
      const u=j/n,x=u*r*.912,v=Math.sqrt(1-.832*u*u);
      const h=(d>0?top:y)*(d*v-.309),z=.097-.021*u*u;
      rim.push([x,h,z,.016,hue]);
      if(chip&&(j%2===0||d<0))continue;
      const len=r*(fang?.546:.397)*(j%2?.69:1)*(d>0?1:.792);
      m.sweep([[x,h,z,.021,fang?0xf7bd65:hue],[x,h-d*len*.313,z+.007,.018,snow],
        [x*.953,h-d*len,z+.019,.001,cream]],7);
    }
    m.curve(rim,7);
  }
  m.ellipsoid(0,-y*1.267,-.039,r*1.053,r*.302,.149,hue,11,6);
  for(const d of sides)m.curve([[d*r*.727,-y*.126,-.134,.063,hue],[d*r*.813,-y*.732,-.039,.053,hue],
    [d*r*.684,-y*1.19,-.016,.044,hue]],8);
}
