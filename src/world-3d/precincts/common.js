// Small scale architecture around the MRTs. These are nonblocking scenery
// from render/rail. The entrances, shops and gates have separate play models.
import { sides,white,cream,glass,teak,wood,steel,navy,slate,plaster,gold,brick,red,
  base,stairs,panes,roof,bead,pillar,archWindow,lantern } from '../ports/masonry.js';
import { courses, facing, mix, windowLight } from '../../preview-3d/carpentry.js';
import { pitched } from '../../preview-3d/roofing.js';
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
    const a=w/cols,flush=style==='curtain',balcony=style==='balcony',h=rows*s;
    const radius=Math.min(.16,w*.06,d*.12);
    courses(m,0,0,[[0,w,d,radius,wall],[h,w,d,radius]],2);
    for(let i=0;i<rows;i++){
      const v=s*(i+.468);
      for(const k of sides){
        m.group(0,v,k*d*.5,k<0?Math.PI:0,()=>{
          if(lod){
            windowLight(m,0,0,.016,w-.113,s*(flush?.907:.57),tint,false);
            return;
          }
          for(let j=0;j<cols;j++){
            const u=a*(j-.5*(cols-1));
            const c=!flush&&(j+i*3)%11===7?gold:mix(tint,k>0?sky:teal,((i+3*j)%5)*.077);
            if(flush){
              windowLight(m,u,0,.017,a-.018,s*.923,c,(j+i*3)%5===1);
              if(j)facing(m,u-a*.5,0,.021,.023,s*.913,creamGlass);
            }else{
              facing(m,u,0,.013,a*.821,s*.687,navy);
              windowLight(m,u,.009,.016,a*.756,s*.596,c);
              facing(m,u+a*.082,0,.022,.021,s*.612,wall);
              m.box(u,-s*.314,.043,a*.847,.032,.107,creamGlass);
            }
          }
          if(balcony){
            m.box(0,-s*.072,.126,w-.044,.027,.037,teal);
            for(let j=0;j<cols*2;j++)facing(m,(-w+a*.5)*.5+j*a*.5,-s*.261,.128,.019,s*.414,slate);
          }
        });
        m.group(k*w*.5,v,0,k*Math.PI*.5,()=>{
          windowLight(m,0,0,.009,d*(flush?.852:.696),s*(flush?.89:.613),tint,false);
          if(!lod)for(const u of sides)facing(m,u*d*.155,0,.013,.023,s*.87,wall);
        });
      }
      if(style!=='flush'){
        const z=d+(balcony?.286:.087),y=(i+1)*s;
        if(lod)m.box(0,y,0,w+.049,.053,z,white);
        else courses(m,0,0,[[y-(flush?.023:.049),w+.046,z,radius,mix(wall,slate,.45)],
          [y-.007,w+.096,z+.034,radius,white],[y+.023,w+.077,z+.026,radius]],2);
      }
    }
    courses(m,0,0,[[h+.021,w+.133,d+.141,radius,wall],[h+.104,w+.133,d+.141,radius,white],
      [h+.128,w+.072,d+.084,radius,mix(wall,slate,.37)]],2);
  });
}
export function gateway(m,lod,x,z,w=1.09,h=.919,trim=cream,y=.08){
  m.box(x,y+h*.503,z,w,h,.154,navy);
  panes(m,x,y+h*.48,z+.101,w*.745,h*.78,glass,trim,lod);
  courses(m,x,z+.076,[[y+h-.093,w+.183,.375,.13,slate],[y+h-.007,w+.282,.461,.14,trim],
    [y+h+.059,w+.282,.461,.14,creamGlass]],2);
  if(!lod)for(const k of sides)m.rod(x+.061*k,y+.335*h,z+.152,x+.061*k,y+.567*h,z+.152,.019,gold,6);
  stairs(m,x,z+.165,w,.223,slate,2,.093);
  for(const s of sides)m.box(x+.472*w*s,y+h*.5,z+.121,.093,h,.097,trim);
}
export function gable(m,lod,x,y,z,w,d,h,tile=brick,wall=cream,edge=teak) {
  m.group(x,y,z,Math.PI*.5,()=>pitched(m,0,d,w,h,tile,edge,0,lod));
  for(const s of sides)m.group(x,y,z+s*(d*.5+.004),s<0?Math.PI:0,()=>{
    m.tri([-w*.404,0,0],[w*.404,0,0],[0,h*.861,0],wall);
    if(!lod&&h>.253)for(let j=0;j<3;j++)facing(m,0,h*(.209+j*.109),.01,w*(.184-j*.023),.026,edge);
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
