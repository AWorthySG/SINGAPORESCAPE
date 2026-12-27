// Small scale architecture around the MRTs. These are nonblocking scenery
// from render/rail. The entrances, shops and gates have separate play models.
import { sides,white,cream,glass,teak,wood,steel,navy,slate,plaster,gold,brick,red,
  base,stairs,panes,roof,bead,pillar,archWindow,lantern } from '../ports/masonry.js';
import { bank } from '../city/vistas.js';
import { letters } from '../city/letters.js';

export const sky=0x73ccd6,lime=0x73ad26,blue=0x2369a4,pink=0xf58992,teal=0x215c61,
  violet=0x6d6c98,orange=0xf28721,peach=0xffa67f,fern=0x3e7c3b,creamGlass=0xe9e7d6;
export function sign(m,x,y,z,w,h,text,panel=navy,rim=gold,letter=cream){
  m.box(x,y,z,w,h,.102,rim);
  m.box(x,y,z+.051,w-.061,h-.055,.058,panel);
  letters(m,x,y,z+.085,w-.161,h-.143,text,letter);
}
export function court(m,lod,w=3.792,d=2.199,c=steel){
  base(m,w,d,c);
  for(const s of sides)bank(m,w*.394*s,d*.389,.389,lod);
}

// Rectangular bay, arcade slab, or flat office curtain wall. The rear
// elevations get windows and reveals as well as the station-facing side.
export function floors(m,lod,x,y,z,w,d,rows,cols,wall=plaster,tint=glass,s=.526,style='bay'){
  m.group(x,y,z,0,()=>{
    const a=w/cols,flush=style==='curtain',h=rows*s;
    m.box(0,h*.5,0,w,h,d,wall);
    for(let i=0;i<rows;i++){
      const v=s*(i+.468);
      for(const k of sides){
        if(lod||flush) {
          m.box(0,v,d*.504*k,w-.113,s*(flush?.907:.57),.036,tint);
          if(!lod)for(let j=1;j<cols;j++)m.box(j*a-w*.5,v,(d*.5+.041)*k,.037,s*.923,.041,wall);
        }else{
          for(let j=0;j<cols;j++){
            const u=a*(j-.5*(cols-1));
            m.box(u,v,k*(d*.5+.017),a*.756,s*.628,.037,(j+i*3)%11===7?gold:tint);
            m.box(u-.041,v+s*.178,k*(d*.5+.039),a*.544,.033,.017,creamGlass);
          }
        }
        m.box(k*(w*.5+.014),v,0,.036,s*.61,d*.696,tint);
      }
      if(style!=='flush')m.box(0,(i+1)*s,0,w+.049,flush?.038:.069,d+(style==='balcony'?.286:.087),white);
    }
    m.box(0,h+.064,0,w+.133,.114,d+.141,wall);
  });
}
export function gateway(m,lod,x,z,w=1.09,h=.919,trim=cream,y=.08){
  m.box(x,y+h*.503,z,w,h,.154,navy);
  panes(m,x,y+h*.48,z+.101,w*.745,h*.78,glass,trim,lod);
  m.box(x,y+h,z+.061,w+.233,.123,.417,trim);
  stairs(m,x,z+.165,w,.223,slate,2,.093);
  for(const s of sides)m.box(x+.472*w*s,y+h*.5,z+.121,.093,h,.097,trim);
}
export function gable(m,lod,x,y,z,w,d,h,tile=brick,wall=cream,edge=teak) {
  const a=w*.5,b=d*.5;
  m.group(x,y,z,0,()=>{
    for(const s of sides){
      m.tri([-a,0,s*b],[a,0,s*b],[0,h,s*b],wall);
      m.quad([a*s,0,b],[a*s,0,-b],[0,h,-b],[0,h,b],tile);
      for(const k of sides)m.rod(a*s,0,b*k,0,h,b*k,.054,edge,6);
      if(!lod)for(let i=-2;i<=2;i++)m.rod(a*s,0,b*i*.361,0,h,b*i*.361,.021,edge,5);
    }
    m.box(0,0,0,w,.057,d,edge);
  });
}
export function pastelRow(m,lod,colours,arches,tile=brick,fancy=false){
  court(m,lod);
  for(let i=-1;i<=1;i++)m.group(i*1.093,.156,-.254,0,()=>{
    const c=colours[i+1],h=2.041+(!i?.231:0);
    m.box(0,h*.5,0,1.089,h,1.435,c);
    roof(m,h,1.169,1.613,.413,tile,teak,.243,lod);
    m.box(0,1.016,.793,1.136,.176,.357,cream);
    for(const d of sides){
      m.box(d*.459,.57,.914,.108,1.105,.126,white);
      if(arches)archWindow(m,d*.22,1.253,.749,.311,.647,teal,white,false,lod);
      else panes(m,d*.223,1.563,.751,.339,.668,teal,cream,lod);
      if(fancy)m.box(d*.506,1.598,.754,.093,.918,.114,white);
      if(!lod)m.box(d*.217,1.485,-.734,.307,.486,.039,teal);
    }
    if(fancy){
      m.box(0,2.053,.77,1.109,.182,.173,c);
      gable(m,lod,0,2.152,.777,1.096,.206,i?.173:.358,white,c,teak);
    }
    m.box(0,.469,.771,.813,.938,.105,wood);
    panes(m,0,.487,.834,.646,.794,i?slate:gold,cream,lod);
    if(!lod)lantern(m,.341,.862,1.049,.083,red);
  });
}
