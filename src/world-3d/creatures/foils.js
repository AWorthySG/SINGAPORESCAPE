import {sheet,piping} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sides,shade} from './shapes.js';

// A thick leading edge rolls into a sharp trailing edge. Both sides
// follow the same spine, even on the rotating tail stock of the dolphin.
function foil(m,form,n,thickness,base,edge,blacktip) {
  surface(m,finish.scale,()=>{
    for(const sign of sides) {
      const skin=(u,v)=>{
        const pos=form(u,v);
        const t=sign*thickness*(1-.974*v)*Math.sqrt(1-u)*Math.sin(Math.PI*u)**.523;
        pos[n]+=t;
        return pos;
      };
      sheet(m,skin,6,8,(u,v)=>{
        if(blacktip&&v>.836-.12*u)return v===1?0x2b3757:0x1d2943;
        if(v>.71)return edge;
        return shade(base,1.069-.302*u-.119*v);
      },sign<0);
      for(const u of [.37,.533,.711])piping(m,t=>skin(u+.13*t,.25+t*.539),5,
        t=>.0017*(1-.978*t),shade(base,.818),4);
    }
    piping(m,t=>form(0,t),9,t=>.006*(1-.91*t),shade(base,1.25),5);
  });
}

export function dorsal(m,c,edge,shark) {
  foil(m,(u,v)=>{
    const lead=.144-.337*v+.069*v*v;
    const chord=.323*(1-v)*(.913-.387*Math.sin(Math.PI*v));
    return [0,.151+.312*v-.012*u*(1-v),lead-u*chord];
  },0,.057,c,edge,shark);
}
export function flipper(m,d,c,edge,shark) {
  foil(m,(u,v)=>[d*(.332*v-.036*u*(1-v)),-.086*v-.063*v*v-.018*u*(1-v),
    .093-.17*v-.164*v*v-.241*u*(1-v)*(.86-.306*Math.sin(v*Math.PI))],1,.062,c,edge,shark);
}
export function tailFin(m,d,h,c,edge,shark) {
  foil(m,(u,v)=>[0,d*h*v,.072-.253*v-.211*u*(1-v)*(.789-.324*Math.sin(v*Math.PI))],
    0,.063,c,edge,shark&&d<0);
}
export function gills(m,d,edge){
  for(let j=0;j<5;j++) {
    const slit=(u,v)=>{
      const y=.075-.148*u,z=.191-.036*j-.036*Math.sin(u*Math.PI)-.014*v;
      const r=.239-.113*Math.max(0,z-.058);
      return [d*(Math.sqrt(r*r-y*y)+.006-.004*v),y,z];
    };
    sheet(m,slit,7,2,(u,v)=>v===0?shade(edge,.561):shade(edge,1.263),d<0);
    piping(m,u=>slit(u,0),7,u=>.001+.003*Math.sin(u*Math.PI),shade(edge,.581),5);
  }
}
