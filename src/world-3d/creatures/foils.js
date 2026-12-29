import {sheet,piping} from '../../preview-3d/modelling.js';
import {animalCoat,finish,surface} from '../../preview-3d/surfaces.js';
import {marking} from './contour.js';
import {sides,shade} from './shapes.js';

// A thick leading edge rolls into a sharp trailing edge. Both sides
// follow the same spine, even on the rotating tail stock of the dolphin.
function foil(m,form,n,thickness,base,edge,blacktip) {
  // Fins are continuous with the animal's skin. Sample the same outer
  // curve on small models, with fewer rings across the cross-section.
  surface(m,animalCoat(finish.wet),()=>{
    for(const sign of sides) {
      const skin=(u,v)=>{
        const span=v*(1.56-.56*v);
        const pos=form(u,span);
        const t=sign*thickness*(1-.979*span)**.782*Math.sqrt(1-u)*Math.sin(Math.PI*u)**.554;
        pos[n]+=t;
        return pos;
      };
      sheet(m,skin,m.coarse?3:7,m.coarse?5:10,(u,v)=>{
        if(blacktip&&v>.81-.092*u)return v===1?0x233762:0x132741;
        if(blacktip&&v>.73-.098*u)return 0xaac4e0;
        if(v>.81)return edge;
        return shade(base,1.096-.191*u-.091*v);
      },sign<0);
      if(!m.coarse)for(const u of [.37,.533,.711])piping(m,t=>skin(u+.13*t,.25+t*.539),5,
        t=>.0017*(1-.978*t),shade(base,.818),4);
    }
    if(!m.coarse)piping(m,t=>form(0,t),12,t=>.005*(1-.911*t),shade(base,1.29),5);
  });
}

export function dorsal(m,c,edge,shark,profile) {
  foil(m,(u,v)=>{
    const curl=Math.sin(v*Math.PI);
    const lead=shark?.144-.158*v-.163*v*v:.104-.146*v-.204*v*v;
    const chord=(shark?.353:.411)*(1-v)**(shark?.862:.692)*(.938-(shark?.401:.54)*curl);
    const height=shark?.138+.271*v+.033*curl:.147+.198*v+.079*curl;
    if(!profile)return [0,height-.025*u*(1-v),lead-u*chord];
    const {rise,rake,notch}=profile;
    const cut=notch?.066*u*Math.max(0,1-12*Math.abs(v-.66)):0;
    return [0,.151+(height-.151)*rise-.025*u*(1-v),lead-u*chord+(1-rake)*v*.331+cut];
  },0,shark?.064:.071,c,edge,shark);
}
export function flipper(m,d,c,edge,shark,profile) {
  foil(m,(u,v)=>{
    const bend=Math.sin(v*Math.PI),rounded=Math.sqrt(1-v);
    const length=(shark?.326:.281)*(profile?.wing??1);
    const chord=shark?.242*(1-v)**.847*(1-.251*bend):.198*rounded*(1-.223*bend);
    return [d*(length*v-.044*u*(1-v)+.025*bend),-(shark?.136:.17)*v-.042*bend+.032*u*(1-v),
      .097-(shark?.149:.11)*v-.146*v*v*(profile?.rake??1)-u*chord];
  },1,.067,c,edge,shark);
}
// Sea cows steer with broad paddles. Give the leading edge a soft
// knuckle and narrow the blade behind it, with a rounded trailing tip.
export function paddle(m,d,c,edge){
  m.lathe([[-.341,0,0,edge,-.139,0,d*.044],
    [-.322,.021,.062,edge,-.121,0,d*.051],[-.285,.035,.092,c,-.098,0,d*.057],
    [-.224,.047,.117,c,-.067,0,d*.059],[-.157,.065,.125,shade(c,1.093),-.035,0,d*.041],
    [-.071,.078,.121,c,-.012,0,d*.014],[.011,.062,.093,c],[.069,.014,.029,c],[.076,0,0,c]],14,true,true);
  if(!m.coarse)m.curve([[d*.048,-.051,.086,.002,c],[d*.081,-.134,.064,.009,shade(c,1.259)],
    [d*.091,-.215,.027,.006,shade(c,1.216)],[d*.072,-.286,-.029,.001,c]],6);
}
export function tailFin(m,d,h,c,edge,shark,profile) {
  foil(m,(u,v)=>{
    const lead=shark?.073-(d>0?.318:.203)*v+.026*Math.sin(Math.PI*v):
      .072-.079*v-.171*v*v;
    const fork=Math.sin(Math.PI*v);
    const chord=shark?.219*(1-v)**.784*(.92-.309*fork):.201*Math.sqrt(1-v)*(.803+.227*fork);
    const top=shark&&d>0,ratio=profile?.fork??1;
    const extension=top?(ratio-1)*v:0;
    return [shark?0:.041*fork,d*h*v*(top?ratio:Math.sqrt(ratio)),
      lead-u*chord-.369*extension];
  },0,.056,c,edge,shark&&d<0);
}
// Follow the real flank so the arches stay embedded through every tail stroke.
export function gills(m,body,d,edge,scale=1){
  const count=m.coarse?3:5;
  for(let j=0;j<count;j++){
    const z=(.194-.15*j/(count-1))*scale,w=(m.coarse?.009:.006)*scale;
    const slit=[[z,1.029*d,.001],[z-.023,1.287*d,w],[z-.027,1.551*d,w],
      [z-.014,1.807*d,w*.816],[z,1.938*d,.001]];
    marking(m,body,slit,shade(edge,.589));
    if(!m.coarse)marking(m,body,slit.map(([q,a,r])=>[q+r*1.52,a,r*.509]),shade(edge,1.43));
  }
}
