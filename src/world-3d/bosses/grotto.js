import {vaneTip} from '../creatures/vanes.js';
import {crag} from '../creatures/masonry.js';
import {skull,lowerJaw} from '../creatures/saurian.js';
import {undyed} from '../paint/palette.js';
import {sculpture} from './finish.js';
import {sides,brass,cream,gold,ice,bead,blossom,leaf} from './forms.js';
import {fin} from './fins.js';

// Each den changes the living outline at a different point along the
// moving skeleton. Neck fins open on the backswing, before the head lunges.
export function waterGarden(m,p,rows){
  const fan=1+.32*p.prep-.31*p.drive;
  for(const d of sides){
    const pairs=[];
    for(let i=1;i<rows.length-1;i++){
      const [x,h,z,r]=rows[i];
      const t=i/(rows.length-1);
      const rise=Math.sin(t*3.1416);
      const dr=.339*rise*fan*(i%2?1:.819);
      pairs.push([[x+.68*d*r,h,z-.44*r],[x+d*(r+dr),h+.138*rise,z-r-.13*rise]]);
    }
    fin(m,pairs,0x258478,0xedfdd3,.008,0x88dfb9);
  }
}
function pond(m){
  // Lotus floats have a split lip and rolled sides. The older pads lie
  // almost flat and the emerging leaves reach up behind the flower.
  for(let j=0;j<7;j++){
    const a=j*.897;
    m.group(0,.091,0,a,()=>{
      const at=(t,u)=>[.25*Math.sin(t)*u,.046*u*u+.012*Math.cos(5*t)*u,
        .407+.251*Math.cos(t)*u];
      const arcs=m.coarse?10:21;
      for(let i=0;i<arcs;i++){
        const a=.163+5.957*i/arcs,b=.163+5.957*(i+1)/arcs;
        const c=j%2?0x3e9264:0x6eaf60;
        m.tri(at(a,.004),at(b,.69),at(a,.69),c);
        m.quad(at(a,.69),at(b,.69),at(b,1),at(a,1),j%2?0x91cb5e:0xbade76);
        if(!m.coarse&&i%3===0)m.rod(0,.006,.407,...at(a,.96),.004,0xc9e897,4);
      }
    },j%2?.927:1,-.009*j);
  }
  for(const d of sides){
    m.curve([[.28*d,.141,-.124,.028,0x116d58],[.5*d,.211,-.14,.021,0x2d9253],
      [.566*d,.41,-.177,.009,0x96c54f]],7);
    m.group(.567*d,.398,-.179,d*.633,()=>{
      m.lathe([[-.041,0,0,0x388448],[0,.074,.055,0x62ba5e],[.06,.069,.051,0xf4718a],[.139,0,0,0xffc5bd]],9);
      for(const side of sides)vaneTip(m,[0,-.026,.014],[.063*side,.039,.052],[.014*side,.106,.03],
        [.024,.01,.01],0xda516b,0xfda192);
    },1,-.128,-d*.312);
  }
}
function quartz(m,x,y,z,d,h){
  m.group(x,y,z,.322*d,()=>{
    m.lathe([[0,.071,.062,0x253c56],[h*.38,.087,.067,0x246c83],
      [h*.728,.073,.063,0x49c5be],[h,.008,.004,0xd3ffff,.006,0,.032]],5);
    if(!m.coarse)m.sweep([[.002,h*.14,.059,.005,0x74c1d2],[.002,h*.742,.064,.007,ice],[.032,h,.009,.001,cream]],4);
  },1,-.202,-d*.476);
}
function quarry(m){
  for(const d of sides){
    const big=d<0;
    for(let i=0;i<3;i++){
      const x=d*(.297+.089*i),z=.1-.226*i,h=(big?.551:.357)-.079*i;
      crag(m,x,.135,z,.24-i*.018,.244,.217,0x5c6172,d*.232);
      quartz(m,x,.137,z,d,h);
      quartz(m,x+.127*d,.074,z+.082,d,h*.421);
    }
  }
}
export function outcrop(m){
  for(const d of sides){
    crag(m,.099*d,.097,-.061,.111,.082,.172,0x605365,d*.241);
    quartz(m,.085*d,.088,-.113,d,.152);
  }
  quartz(m,0,.102,-.129,0,.224);
}
function clutch(m,p){
  for(const d of sides){
    const x=.471*d,z=.181;
    const col=0x293252,bone=0xffedb8;
    const f=p.t*(d>0?2.68:3.16)+d;
    const h=(d>0?.473:.389)+.028*Math.sin(f)-.023*p.prep;
    const dx=x+d*(.062+.052*Math.cos(f)),dz=.228+.116*p.drive;
    m.curve([[x,.119,z,.068,col],[x+.084*d,.193,z-.04,.067,bone],
      [x+.102*d,.224,z-.094,.062,col],[x+d*.027,h-.091,z-.038,.051,bone],
      [dx,h,dz-.016,.051,col]],8);
    m.group(dx,h,dz,d*.321+.28*Math.sin(f),()=>{
      skull(m,'krait',col,gold,bone);
      lowerJaw(m,'krait',col,bone,.081+p.drive*.604,{fork:.124});
    },.613,.147*p.drive);
    m.group(x,.117,z,0,()=>{
      m.lathe([[-.099,0,0,brass],[-.07,.081,.076,bone],[.022,.104,.095,cream],[.062,.079,.073,bone]],10);
      for(let i=0;i<8;i++)m.group(0,.057,0,.7854*i,()=>{
        m.tri([-.032,0,.071],[.035,0,.07],[.014,.028+.021*(i%2),.086],bone);
      });
      m.ellipsoid(-.072*d,-.029,.136,.069,.084,.072,bone,9,6);
    });
  }
}
function moonGarden(m){
  for(const d of sides){
    // Hammered crescents. Three different radii give the inner curve
    // a steeper cut so both pointed ends clear the living orchid.
    const pts=[];
    for(let i=0;i<=18;i++){
      const a=-1.223+2.526*i/18;
      const t=Math.sin(Math.PI*i/18);
      pts.push([d*(.076+.539*Math.cos(a)),.769+Math.sin(a)*.615,-.348+.063*t,.008+.096*t*t, i<4?brass:i<11?gold:cream]);
    }
    m.curve(pts,10);
    for(let i=1;i<17;i+=3){
      const [x,y,z,r]=pts[i];
      leaf(m,x,y,z+.5*r,d*(.367-.15*i),.193,0x50a362,.391);
      if(i%2)blossom(m,x,y,z+.951*r,i===7?.121:.079,0xe398e8,cream);
    }
    for(let i=0;i<3;i++){
      const [x,y,z,r]=pts[4+i];
      const drop=.111+.065*i;
      m.rod(x,y,z,x,y-r-drop,z,.006,gold,5);
      bead(m,x,y-r-drop,z,.022,cream);
    }
  }
}
export function den(m,p,s){
  if(s.moon){
    if(!p.spent)undyed(m,()=>sculpture(m,'orchid/moonrise',moonGarden));
  }else if(s.lotus){
    undyed(m,()=>sculpture(m,'lotus/garden',pond));
  }else if(s.rock){
    if(!p.spent)sculpture(m,'quarry/outcrop',quarry);
  }else if(s.krait)clutch(m,p);
}
