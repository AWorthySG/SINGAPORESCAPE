import { surface, finish } from '../../preview-3d/surfaces.js';
import { bead, brass, gold, ink, sides } from '../../preview-3d/models/figure.js';
import { shade } from '../creatures/shapes.js';

import {morion} from './watch.js';
import {badgePin,bandana,strawHat} from './headpieces.js';
import {foldedCloth,goggles,workCap} from './portHats.js';
import {faceDetails} from './costume.js';
import {features} from './features.js';
import {hair,lock} from './hair.js';
import {headscarf} from './headscarves.js';
// The same crown line serves every port. Keep the fringe above the mark
// and leave room for the cheek paint when the owner turns to greet us.
export function portHead(m,spec) {
  const f=features(spec.id);
  // The thicker fringe and folded scarves need a little more clearance
  // than a metal helmet. Keep hair and cloth on one mount when lifting.
  const raised=['band','braid','fold','post','goggles','kopiah'].includes(spec.cap);
  const fringe=spec.cap==='curl'||spec.cap==='grey';
  m.group(0,raised?.208:fringe?.189:spec.cap==='plume'?.18:.163,-.01,0,()=>headdress(m,spec),.895);
  faceDetails(m,spec);
  if(f.detail==='pearl'||f.detail==='flower'){
    for(const d of sides){
      m.rod(.366*d,1.026,-.013,.389*d,.966,.034,.008,gold,6);
      bead(m,.389*d,.948,.034,.024,0xfff5d1);
    }
  }
  if(spec.extra==='beard'){
    for(const d of sides)for(let i=0;i<4;i++){
      const x=d*(.025+i*.055),h=.064*i/3,z=.34-x*x;
      lock(m,[[x,.83+h,z-.011,.037],[x,.794+h,z+.024,.048],
        [.94*x,.73+h,z+.036,.038],[x*.79,.664+h,z+.041,.001]],f.locks);
    }
  }
}

function headdress(m,spec) {
  const {cap,trim,cloth,extra}=spec;
  if (cap==='scarf'||extra==='scarf') {
    headscarf(m,spec);
    if (cap==='scarf') return;
  }else {
    hair(m,spec);
    if(cap==='curl'||cap==='grey'||cap==='bun')return;
  }
  if (cap==='straw'||cap==='sunhat'||cap==='conical') {
    strawHat(m,spec);
  } else if (cap==='braid'||cap==='band') {
    bandana(m,spec);
  } else if(cap==='fold'||cap==='post') {
    foldedCloth(m,spec);
  } else if(cap==='cap') {
    surface(m,finish.cloth,()=>workCap(m,spec));
  } else if (cap==='plume') {
    morion(m,spec);
  } else if (cap==='hardhat') {
    const base=gold;
    surface(m,finish.matte,()=>m.lathe([
      [1.281,.438,.371,ink],[1.297,.457,.389,shade(base,.74)],
      [1.315,.461,.394,shade(base,.87)],[1.338,.459,.393,base],
      [1.385,.446,.379,base],[1.454,.416,.358,base],[1.514,.362,.316,base],
      [1.568,.28,.246,shade(base,1.045)],[1.602,.183,.157,shade(base,1.09)],
      [1.62,.083,.074,shade(base,1.1)],[1.623,0,0]],27,true,true));
    surface(m,finish.matte,()=>{
      m.lathe([[1.289,.39,.26,shade(base,.71),.221],[1.303,.427,.309,shade(base,.84),.228],
        [1.317,.429,.307,base,.228],[1.333,.393,.273,base,.219],
        [1.347,.284,.201,base,.181],[1.349,0,0]],25,true);
      if(!m.coarse){
        m.block(0,1.433,.369,.191,.099,.019,0xe8a42a,.015);
        m.block(0,1.435,.381,.171,.079,.009,0xffecb8,.011);
        for(const d of sides){
          m.rod(-.043*d,1.414,.387,0,1.456,.387,.009,0x944135,6);
          m.rod(.044*d,1.435,.387,.067*d,1.435,.387,.006,0x944135,5);
        }
      }
      // Raised impact ribs sweep over the crown and down the nape.
      for (const k of [-1,0,1]) {
        const x=k*.138,s=k?.934:1,t=k?.019:.031;
        m.curve([[x,1.351,.375*s,.012,shade(base,1.08)],
          [x,1.445,.357*s,t],[x,1.561,.25*s,t],[x,1.62-(1-s)*.326,0,t],
          [x,1.565,-.245*s,t],[x,1.456,-.351*s,t],[x,1.365,-.378*s,.014]],8);
      }
      for(const d of sides)for(let j=0;j<3;j++){
        const a=.217*j-.441;
        m.group(.427*d*Math.cos(a),1.428,.366*Math.sin(a),d*(Math.PI/2-a),()=>{
          m.ellipsoid(0,0,0,.025,.01,.008,0x8e451b,8,4);
        });
      }
    });
  } else if(cap==='goggles') {
    bandana(m,{...spec,trim:cloth});
    goggles(m);
  } else {
    const tall=cap==='kopiah';
    const fabric=tall?ink:trim;
    m.lathe([[1.245,.436,.371,ink],[1.284,.444,.383,gold],[1.301,.448,.384,fabric],
      [tall?1.562:1.391,.444,.379,shade(fabric,1.18)],[tall?1.596:1.424,.406,.341,fabric],
      [tall?1.605:1.511,0,0]],24,true);
    if(!tall) {
      m.group(-.252,1.341,.324,-.483,()=>badgePin(m,spec,.093));
      for(let j=-1;j<=3;j++){
        const a=j*.277;
        bead(m,.451*Math.sin(a),1.37,.389*Math.cos(a),.019,gold);
      }
    }
  }
  if(extra==='pencil')surface(m,finish.wood,()=>{
    m.curve([[-.389,1.118,.132,.021,0xc44b2f],[-.401,1.141,.13,.024,brass],
      [-.412,1.165,.127,.024,0xfbb148],[-.517,1.392,.103,.024,0xffc256],
      [-.52,1.399,.102,.024,0xffe292],[-.54,1.443,.097,.008,ink],
      [-.546,1.456,.096,.001]],6);
  });
}
