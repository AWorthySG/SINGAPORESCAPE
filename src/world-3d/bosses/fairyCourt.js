import {vane,vaneTip} from '../creatures/vanes.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sides,bead,cream,pearl,teal,gleam,gold,brass,blossom,ice} from './forms.js';
import {sculpture} from './finish.js';
import {streamer} from '../creatures/vapours.js';
import {undyed} from '../paint/palette.js';
import {fin} from './fins.js';

// Fold a leaf along each of the primary veins. The scallops are part
// of the membrane itself, visible from above and below during a turn.
function wings(m,d){
  const root=[.072*d,-.036,-.04];
  const outer=[[.187,.334],[.339,.539],[.531,.647],[.616,.623],[.601,.519],
    [.559,.427],[.578,.387],[.546,.271],[.481,.201],[.499,.159],[.36,.117],[.204,.069]];
  const low=[[.221,.141],[.465,.121],[.578,.044],[.542,-.074],[.464,-.119],
    [.504,-.187],[.473,-.259],[.388,-.214],[.349,-.271],[.303,-.216],[.209,-.169]];
  for(const [panel,points] of [outer,low].entries()){
    const verts=points.map(([x,y],i)=>[x*d,y,-.084-.129*x-.03*(i%3)]);
    const rim=[];
    for(let i=1;i<verts.length;i++){
      const a=verts[i-1],b=verts[i],c=i%2?0x038769:0x43a847;
      const rows=[];
      for(let j=0;j<=3;j++){
        const t=j/3;
        rows.push([root,a.map((v,k)=>v+(b[k]-v)*t+(k===2?.026*Math.sin(t*3.14):0))]);
      }
      const place=vane(m,rows,c,0xf7ec7b,{camber:.021,vein:0xb4d92b});
      if(!m.coarse&&i%3===0){
        const [x,y,z]=place(.51,.842,.017);
        m.ellipsoid(x,y,z,.028,.039,.016,0xffcd69,8,5);
      }
      if(i%2===0)m.rod(...root,...b,.006,0xccdf83,5);
      rim.push([...b,.009,gold]);
    }
    m.sweep(rim,5);
    const x=panel?.336:.412,y=panel?-.051:.329;
    m.group(x*d,y,-.117,.271*d,()=>blossom(m,0,0,0,.082,0xe98084,gleam,5));
  }
}
function bridalTrain(m,p,d){
  surface(m,finish.hair,()=>{
    for(let j=0;j<5;j++){
      const x=d*(.322+.056*j),h=.061*j;
      const s=.039*Math.sin(p.t*3.184-.192*j);
      m.curve([[.063*d,.32,-.086,.079,p.k],[.203*d,.326+s,-.159,.091,p.k],
        [x*.637,.337+h*.117+s,-.191,.081,0x351e41],
        [x*.776,.299+h*.165+s,-.2,.078,0x351e41],
        [x*.921,.241+h*.213+s,-.208,.073,0x351e41],
        [x,.081+.682*h,-.204,.067,p.k],[x+.021*d,-.051+h*.577,-.197+.029*j,.056,p.k],
        [x-.006*d,-.224+h*.512,-.171+.031*j,.046,0x43223b],
        [d*(.287+.063*j),-.28+.029*j,-.037+s,.039,p.k],
        [d*(.302+.066*j),-.329+.026*j,.061+s,.032,p.k],
        [d*(.393+.073*j),-.306+h*.397,.181-.161*p.drive,.003,0xae5368]],8);
    }
  });
  for(let j=0;j<3;j++){
    const x=.34+.076*j;
    streamer(m,p,[[.117*d,.26,-.182,.049],[d*.279,.321-.029*j,-.23,.062],
      [d*x,.246+.033*j,-.161,.054],[d*(x+.009),.029,-.027,.048],
      [d*(x+.121),-.164,.116,.03],[d*(x+.215),-.073-.086*j,.167,.002]],
      j===1?0xf3e0e6:0x78295a,j===1?0xcf91cb:0xe87983,d+.397*j);
  }
}
function wingsOfPearl(m,d){
  for(let i=0;i<4;i++){
    const base=.024-.12*i,r=.431-.059*i;
    const pairs=[];
    for(let j=0;j<6;j++){
      const u=j*.2,a=.536+1.204*u+.138*i;
      const w=r*(1-.347*u+.077*Math.sin(u*9.42));
      pairs.push([[.1*d,base-.051*u,-.066],
        [d*(.168+w*Math.sin(a)),base+.066+w*Math.cos(a),-.079-.119*u-.022*i]]);
    }
    fin(m,pairs,i%2?0x729ada:0x55d2c6,pearl,.008,i%2?0xf5acd9:0x91f3cf);
    for(let j=0;j<4;j+=2){
      const [x,y,z]=pairs[j][1];
      bead(m,x,y,z,j?.014:.026,j?ice:gold);
    }
  }
}
export function fairyCourt(m,p,s){
  if(!p.form?.lair||p.arm)return;
  for(const d of sides){
    if(s.leaf){
      m.group(.031*d,-.051,-.093,d*(.056+.199*p.beat+.497*p.drive),()=>
        undyed(m,()=>sculpture(m,'forest/leafwing/'+d,q=>wings(q,d))),1,-.131-.191*p.prep);
    }else if(s.bride)bridalTrain(m,p,d);
    else if(s.blue){
      m.group(.041*d,.005,-.053,.381*d-.159*p.beat,()=>
        sculpture(m,'court/fan/'+d,q=>wingsOfPearl(q,d)),1.111,-.071+.27*p.drive,-d*.099*p.beat);
    }
  }
}
export function librarian(m){
  // The keeper writes with a feather tied into the mortarboard.
  const a=[.17,.053,-.028],b=[.32,.247,-.073];
  for(const d of sides)for(let j=0;j<6;j++){
    const t=j/6;
    const x=.219+.17*t,y=.141+.13*t,z=-.021-.058*t;
    const w=.046*(1-t*t);
    vaneTip(m,[x,y,z],[x+.021+d*w,y+.042-d*w,z],
      [x+.076+d*w,y+.071-d*w,z-.013],[.021,.018,.015],d>0?cream:0x5ec7cc,teal);
  }
  m.curve([[...a,.012,brass],[...b,.014,gold],[.446,.338,-.082,.003,cream]],6);
}
