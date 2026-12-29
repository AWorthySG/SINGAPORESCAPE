import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,gold,brass,gleam,ice,cream,gem} from './forms.js';

// Knots outside the hips. Keep the first pair at the root for all four
// walking gaits. The fan, leaves or spikes grow from the moving tip.
const bends={
  jade_dragon:[[.143,.188,-.607,.092],[.319,.174,-.622,.078],[.478,.299,-.571,.068],
    [.604,.54,-.452,.049],[.567,.732,-.333,.036],[.511,.783,-.289,.007]],
  timah_drake:[[.105,.146,-.658,.124],[.244,.123,-.769,.113],[.489,.104,-.742,.083],
    [.659,.142,-.562,.064],[.711,.267,-.409,.053],[.648,.315,-.326,.014]],
  rift_tyrant:[[.226,.173,-.546,.131],[.373,.171,-.451,.103],[.507,.258,-.362,.088],
    [.53,.413,-.245,.068],[.464,.514,-.141,.043],[.383,.556,-.061,.009]],
  glasshouse_basilisk:[[.213,.158,-.657,.101],[.426,.181,-.746,.088],[.565,.307,-.643,.072],
    [.627,.524,-.516,.068],[.617,.715,-.422,.051],[.574,.756,-.38,.021]]
};
export function turnTail(p,path,tail,wag,swipe){
  const knots=bends[p.key];
  if(!knots||p.form?.lair)return;
  knots.forEach(([x,y,z,r],i)=>{
    const s=i/5;
    path[i+2]=[x+s*wag,y+(.058*p.beat+.083*p.prep)*s,z-s*swipe,r,i===5?p.k:p.c];
  });
  for(let i=0;i<3;i++)tail[i]=path[6][i];
}
export function spines(m,p,s){
  if(s.round){
    // Fins grow in two staggered files either side of the spine.
    for(const d of sides)for(let i=0;i<5;i++){
      const z=.075-.108*i,h=.148-.019*i,bend=.176-i*.017;
      const tone=i%2?0xbb3d9b:0x9f2b95;
      vaneTip(m,[d*.069,h-.088,z],[d*bend,h+.121,z-.077],
        [d*(.388-i*.034),h+.298-.047*i,z-.228],[d*.078,.036,.034],tone,p.k,[.13,.124,1]);
      if(!m.coarse)m.curve([[.142*d,h-.035,z+.013,.026,0x742579],
        [d*bend,h+.136,z-.064,.024,ice],[d*(.388-i*.034),h+.298-.047*i,z-.228,.001,ice]],7);
    }
  }else if(s.stone){
    for(let i=0;i<5;i++){
      const z=.012-.092*i,h=.176-.013*i;
      m.sweep([[0,h-.054,z,.084,0x706029],[.01,h+.083,z-.017,.091,i%2?0x7d8f26:0xc39754],
        [-.02,h+.228-.033*i,z-.158,.008,0xc6c456]],6,false);
    }
  }else if(s.glass){
    // A continuous, folded crest bridges the glass-like spurs.
    const edge=[];
    for(let i=0;i<9;i++){
      const z=.104-i*.067,h=.096+.178*Math.sin(i*.39);
      edge.push([[0,.062,z],[i%2?.023:-.023,h+(i%2?.061:0),z-.084]]);
    }
    vane(m,edge,0x81255f,0xdf7fb0,{vein:ice,camber:.031});
    for(let i=1;i<9;i+=2)m.sweep([[0,.082,edge[i][0][2],.027,0x682259],
      [...edge[i][1],.018,p.k],[.026,edge[i][1][1]+.062,edge[i][1][2]-.041,.001,ice]],6,false);
  }
}

// Colour-woven songket ribbons, draped from the tail. Work the gold
// pattern on the same surface so it follows the free end through a turn.
export function brocade(m,p,tail){
  const [x,y,z]=tail,flow=.049*Math.sin(p.t*3.517);
  const knots=[[x-.067,y-.037,z,.012],[x+.046,y+.044,z-.025,.078],[x+.141,y+.241,z-.082,.102],
    [x+.078+flow,y+.414,z-.168,.127],[x-.087+flow,y+.488,z-.206,.123],
    [x-.172+flow,y+.633,z-.273,.087],[x-.166+flow,y+.731,z-.327,.004]];
  const rows=knots.map(([a,b,c,r])=>[[a-r,b,c+.013],[a+r,b+.014,c-.014]]);
  const silk=vane(m,rows,0x066257,0x27b375,{vein:gold,camber:.023});
  for(const d of sides)m.curve(rows.map((q,i)=>[...q[d===1?1:0],i===0?.023:.012,i%2?gleam:gold]),6);
  for(let i=1;i<6;i++){
    const t=i/6,at=(u,v)=>silk(u,v,.015);
    const a=at(t-.064,.5),b=at(t,.848),c=at(t+.064,.5),d=at(t,.152);
    m.tri(a,b,c,gold);m.tri(c,d,a,gleam);
    if(!m.coarse)gem(m,...at(t,.5),.019,i%2?brass:cream);
  }
}
