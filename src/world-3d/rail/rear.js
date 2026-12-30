// The rear elevation is the approach to the station when the camera
// looks south. Use the same colours and materials as the opposite face.
// Most openings are recesses drawn directly on an existing wall.
import {facing,windowLight,mix} from '../../preview-3d/carpentry.js';
import {surface,finish as F,illuminated} from '../../preview-3d/surfaces.js';
import {sides,white,navy,cream,glass,steel,slate,shade,brick} from '../ports/masonry.js';

export function backOfHall(m,p,span,h){
  const metal=mix(p.top,steel,.47),pale=mix(p.wall,white,.43);
  const screen=p.has('screen')||p.has('fins')||p.has('louvers');
  const wall=p.has('brick')?brick:p.wall;
  const masonry=p.has('stone')||p.has('brick')||p.has('ceramic')||p.has('arches');
  const top=h-.282,half=span*.5;
  const cap=(x,y,z,w,r,c)=>p.lod?facing(m,x,y,z,w,r,c):m.box(x,y,z,w,r,.049,c);
  m.group(0,0,0,Math.PI,()=>{
    for(const d of sides){
      const x=d*(half-.173);
      if(screen){
        // Projecting fins on the service wings. The gaps are real,
        // so sunlight catches one edge as the camera moves along them.
        const n=p.lod?3:6;
        for(let i=0;i<n;i++){
          const u=i/(n-1),xx=x+d*(.308*u-.162);
          const y=.348+(top-.36)*.5;
          if(p.lod)facing(m,xx,y,.56,.052,top-.346,wall);
          else m.group(xx,y,.578,d*.45,()=>m.box(0,0,0,.037,top-.346,.109,
            i%2?wall:shade(wall,.86)));
        }
      }else if(masonry){
        cap(x,(top+.35)/2,.563,.419,top-.349,slate);
        for(let j=0;j<5;j++){
          const y=.34+(j+.5)*(top-.339)/5;
          facing(m,x,y,.592,.404,(top-.357)/5-.009,j%2?wall:shade(wall,.931));
        }
      }else{
        cap(d*(half-.053),.312+top*.398,.558,.062,top-.219,metal);
        if(!p.lod)for(let j=0;j<3;j++)
          m.box(x-.057*d,top-.042*j,.573,.36,.017,.064,pale);
      }
    }
    // Reveal the sill, line-coloured transom and low ventilation strip
    // even on the distant model. Leave room for the raised annex.
    cap(0,.353,.575,span+.021,.055,pale);
    cap(0,top-.104,.563,span-.674,.056,p.line);
    cap(0,top-.157,.566,span-.674,.023,navy);
    const bay=Math.min(.82,span*.37);
    if(p.has('honeycomb')){
      for(const d of sides)for(let i=0;i<(p.lod?2:4);i++)for(let j=0;j<2;j++){
        const x=(half-.432+j*.153+(i%2)*.077)*d;
        const y=.474+i*.139;
        m.group(x,y,.572,0,()=>{
          m.frustum(0,0,0,.086,.082,.047,(i+j)%3?p.wall:metal,6);
          if(!p.lod)m.frustum(0,.027,0,.049,.042,.023,(i+j)%4?navy:0xeebb59,6);
        },1,Math.PI/2);
      }
    }else if(!p.has('glass')&&!p.has('garden')){
      for(const d of sides){
        const x=d*bay*.25;
        facing(m,x,.704,.559,bay*.465,.582,navy);
        windowLight(m,x,.732,.569,bay*.393,.429,0x367385,false,false);
        facing(m,x,.681,.574,bay*.41,.023,cream);
      }
      cap(0,.386,.584,bay+.079,.057,metal);
    }
    if(p.lod)return;
    surface(m,F.zinc,()=>{
      const r=half-.35;
      for(const d of sides){
        m.box(r*d,(top+.349)*.5,.575,.037,top-.351,.078,pale);
        m.rod(r*d,top-.311,.584,(r-.111)*d,top+.013,.711,.019,metal,5);
      }
      m.box(0,top+.041,.619,span-.554,.039,.277,metal);
      m.box(0,top+.073,.757,span-.521,.061,.035,pale);
      surface(m,illuminated.strip,()=>facing(m,0,top+.042,.779,(span-.526)*.936,.017,0xffe1a1));
    });
  });
}

// Back of an elevated station. Recessed glazing under the track bed is
// visible between the gantries. Keep the entire train envelope clear.
export function undercroft(m,p){
  const w=2.047;
  m.group(0,0,-.647,Math.PI,()=>{
    const k=p.has('brick')?brick:mix(p.wall,p.top,.41);
    const n=p.lod?4:7;
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5);
      windowLight(m,x,.547,.006,w/n-.031,.496,j===0?p.top:glass,!p.lod&&j%2===1);
    }
    facing(m,0,.734,.019,w,.045,p.line);
    facing(m,0,.222,.015,w,.096,k);
    if(!p.lod){
      m.box(0,.854,.051,w+.052,.076,.184,k);
      for(const d of sides)m.rod(.961*d,.246,.054,.963*d,.87,.094,.039,steel,6);
    }
  });
}

export function annexFronts(m,p,w,h,count,tower,hdb){
  const tint=hdb?0xde9347:p.wall,frame=hdb?cream:mix(white,p.wall,.513);
  const grid=hdb?5:tower?7:4,n=hdb?4:count;
  const pitch=(h-.263)/grid;
  const pane=w/n;
  m.box(0,.081,-.041,w+.104,.156,.781,slate);
  m.group(0,0,0,Math.PI,()=>{
    for(let j=0;j<grid;j++){
      const y=h-.164-(j+.5)*pitch;
      for(let i=0;i<n;i++){
        const x=pane*(i+.5)-w*.5;
        const open=(j*7+i*5+p.seed)%9<4;
        const c=(i+j)%4?glass:0x5898a8;
        windowLight(m,x,y,.303,pane*.819,pitch*.561,c,!p.lod&&j%2===0,open);
        if(!p.lod){
          facing(m,x,y,.317,.018,pitch*.542,frame);
          facing(m,x,y+.069*pitch,.318,pane*.855,.019,navy);
        }
      }
      if(!p.lod)m.box(0,y-.332*pitch,.317,w+.051,.045,.088,frame);
      else facing(m,0,y-.342*pitch,.319,w,.044,frame);
    }
    for(const d of sides){
      const x=d*(w*.5-.043);
      if(!p.lod)m.box(x,h*.5,.351,.079,h-.092,.092,tint);
      else facing(m,x,h*.5,.32,.079,h-.092,tint);
      m.group(d*(w*.5+.009),0,0,d*Math.PI/2,()=>{
        facing(m,0,h*.489,0,.34,h-.211,shade(tint,.759));
        for(let j=0;j<grid;j++)windowLight(m,0,h-.164-(j+.5)*pitch,.011,.237,pitch*.54,glass,false);
      });
    }
    if(!p.lod){
      m.box(0,.211,.352,w+.116,.138,.144,navy);
      m.box(0,.289,.414,w+.143,.052,.11,tint);
    }
  });
}
