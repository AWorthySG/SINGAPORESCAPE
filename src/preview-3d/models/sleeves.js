import {colourStudy,paintVersion} from './atelier/pigment.js';
import {sheet,piping,tint} from '../modelling.js';
import { shoulderPiece } from './pauldrons.js';
import { pelt } from './sashes.js';
import { onShoulder } from './fitMascot.js';
import { mitten } from './hands.js';
import { finish, surface, tailoring } from '../surfaces.js';
import { badge, brass, gold, gleam, leather, pearl, rigid, skin, sides } from './figure.js';
import {classHeadwear} from '../../data/classRoster.js';
import { outfits, wardrobes } from './wardrobe.js';

const palettes=new Map();
export function sleeveStyle(id,look=0,covered=false){
  if(!id||!Object.hasOwn(wardrobes,id))return null;
  const key=outfits[look]?'costume-'+look:id;
  const paint=!look&&!covered?paintVersion(id):'';
  // Retain a single dyed variant per class, even while picking swatches.
  const cache=paint?key+'/paint':key;
  let style=palettes.get(cache);
  if(style&&style.paint===paint)return style;
  const [shadow,cloth,trim,hat,cut,detail]=outfits[look]||wardrobes[id];
  const armour=cut==='cuirass'||cut==='plates';
  const wrap=cut==='sash'||cut==='wrap'||cut==='vest';
  const ceremonial=cut==='mantle'||cut==='robe';
  const practical=cut==='field'||cut==='reflector'||cut==='apron';
  const rolled=id==='pistoler'||cut==='apron'||id==='merchant'||cut==='vest';
  const headwear=!look&&classHeadwear(id);
  const brim=headwear==='plate'?'helm':hat;
  style={id:key,shadow,cloth,trim,hat:brim,headwear,cut,detail,armour,wrap,ceremonial,practical,rolled,look};
  style.paint=paint;
  if(paint) {
    const dyes=colourStudy(id).inks;
    style.dyes=dyes;
    [style.shadow,style.cloth,style.trim]=dyes;
  }
  palettes.set(cache,style);
  return style;
}

// Two lengths with an outward and downward bend. Do not change the grip
// or the release point. When a tool reaches its full extension, take the
// slack out of the elbow progressively instead of snapping into a lock.
export function bend(shoulder,hand,d,stance){
  if(stance?.form)return flex(shoulder,hand,d,stance);
  const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1],dz=hand[2]-shoulder[2];
  const reach=Math.hypot(dx,dy,dz)||.001;
  const s=dx/reach,t=dy/reach,w=dz/reach;
  const resting=Math.max(0,Math.min(1,(-dy-.062)*5.1))*Math.max(0,Math.min(1,(.38-dz)*4.12));
  const outward=d*(.54+.38*Math.max(0,-d*dx));
  const dot=outward*s-.975*t+.044*w;
  const a=outward-s*dot,b=-.975-t*dot,c=.044-w*dot;
  const fall=1/(1+Math.pow(reach/.604,4.4));
  const r=(.044+.213*fall)*(1-.735*resting)/Math.sqrt(a*a+b*b+c*c+.065);
  const f=.476-.056*fall;
  return [shoulder[0]+dx*f+a*r,shoulder[1]+dy*f+b*r,shoulder[2]+dz*f+c*r];
}

// Intersect the two reach spheres in a plane normal to the upper-to-lower
// grip line. The elbow pole turns out of the ribs as a hand comes across
// the body. Near full extension soften the last few degrees, so the arm
// does not pop straight or flip at the end of a thrust.
function flex(base,hand,d,stance){
  const dx=hand[0]-base[0],dy=hand[1]-base[1],dz=hand[2]-base[2];
  const span=Math.sqrt(dx*dx+dy*dy+dz*dz+.000001);
  const x=dx/span,y=dy/span,z=dz/span;
  const push=d*stance.drive<0?stance.shoulder:0;
  const cross=Math.max(0,-dx*d);
  const high=Math.min(1,Math.max(0,dy*2.4));
  const relaxed=Math.max(0,Math.min(1,(-dy-.063)*6))*Math.max(0,Math.min(1,(.391-dz)*4));
  const out=d*(.59+.823*cross+.481*high+.91*push);
  const down=-.853+.28*high+.49*push;
  const back=-.317+.702*cross+.167*relaxed;
  const dot=x*out+y*down+z*back;
  const a=out-x*dot,b=down-y*dot,c=back-z*dot;
  const radius=.312+.057*high+.037*cross-.112*relaxed;
  const slack=radius*radius-.25*span*span;
  const depth=Math.sqrt(.0015+.5*(slack+Math.sqrt(slack*slack+.000336)));
  const magnitude=depth/Math.sqrt(a*a+b*b+c*c+.054);
  const distance=.466-.032*relaxed;
  const ex=base[0]+distance*dx+a*magnitude;
  const ey=base[1]+distance*dy+b*magnitude;
  const ez=base[2]+distance*dz+c*magnitude;
  // Keep the point of a tucked elbow outside the fitted tunic.
  const radial=Math.sqrt(ex*ex+ez*ez+.001);
  const padding=Math.max(0,.432-radial)*.823;
  return [ex+padding*d*.83,ey,ez+padding*.54];
}

function cap(m,p,d) {
  const {trim,shadow,cloth,cut,armour,practical}=p;
  if(shoulderPiece(m,p,d))return;
  const x=.432*d;
  if(armour){
    m.group(x,.658,.032,0,()=>{
      m.lathe([[-.061,.137,.159,shadow],[-.054,.149,.179,shadow],
        [-.038,.156,.184,trim],[-.027,.158,.185,shadow],[-.019,.158,.184,cloth],
        [.017,.154,.178,cloth],[.026,.148,.17,shadow],[.03,.159,.182,trim],
        [.043,.159,.183,cloth],[.082,.148,.172,cloth],[.113,.132,.15,cloth],
        [.138,.108,.126,trim],[.154,.072,.082,trim],[.164,0,0]],18,true);
      for(const a of [-.567,0,.567]){
        const z=.176*Math.cos(a);
        m.ellipsoid(.136*Math.sin(a),.002,z,.015,.015,.013,gold,7,4);
      }
      m.group(.143*d,.056,0,d*1.571,()=>badge(m,0,0,.012,.056,trim));
    },1,0,d*-.22);
    return;
  }
  const coat=cut==='coat'||cut==='suit';
  const c=cut==='reflector'&&p.id!=='carpark_attendant'?trim:cloth;
  m.ellipsoid(x,.682,.029,.126,.13,.152,c,15,9);
  if(!p.wrap&&cut!=='fur'){
    m.curve([[.388*d,.785,-.031,.006,shadow],[.461*d,.785,.103,.008,shadow],
      [.504*d,.715,.15,.008,shadow],[.495*d,.625,.145,.003,shadow]],5);
  }
  if(cut==='fur'){
    pelt(m,x,d);
  }else if(p.ceremonial){
    m.group(x,.718,.045,0,()=>m.lathe([[-.061,.111,.123,shadow],[-.046,.138,.154,trim],
      [-.022,.145,.16,shadow],[.011,.136,.153,cloth],[.057,.101,.116,trim],[.077,.069,.076]],16,true),1,0,-d*.23);
    m.ellipsoid(x,.719,.156,.049,.052,.026,trim,8,5);
  }else if(coat||practical){
    m.group(x,.769,.026,0,()=>{
      m.block(0,0,0,.147,.042,.224,shadow,.016);
      m.ellipsoid(.011*d,.019,.067,.026,.011,.026,trim,7,4);
      if(coat)for(const a of sides)m.box(a*.062,.016,0,.013,.01,.17,trim);
    },1,0,-d*.329);
    if(cut==='reflector')m.ellipsoid(x,.681,.166,.051,.023,.019,pearl,7,4);
  }else if(!p.wrap&&cut!=='jersey'){
    m.ellipsoid(x,.71,.168,.047,.048,.014,shadow,10,6);
    badge(m,x,.71,.18,.041,trim);
  }
}

const point=(a,b,t,r,c)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,c];

export function sleeve(m,d,base,elbow,hand,edge){
  const kit=m.attire;
  const p=m.sleeve;
  const accent=kit?.mail?.edge??(p?.look||p?.paint?p.trim:edge);
  const dark=kit?.mail?.shadow??p?.shadow??leather;
  const colour=kit?.mail?.c??p?.cloth??edge;
  const armoured=p?.armour||kit?.mail?.family==='plate';
  const cuff=p?.rolled||p?.wrap;
  const low=m.coarse===2;
  // The thicker elbow is shared by both segments. The cap sits on the
  // shoulder socket, including in the two-handed swing and the bow draw.
  if(!kit?.mail) {
    if(p&&!low)onShoulder(m,d,()=>rigid(m,'shoulder/'+p.id+'/'+d+p.paint,b=>surface(b,armoured?finish.metal:finish.cloth,()=>cap(b,p,d),tailoring)));
    else m.ellipsoid(...base,.131,.125,.146,colour,8,4);
  }
  if(low){
    m.rod(...base,...elbow,.091,colour,6);
    m.rod(...elbow,...hand,.082,dark,6);
    m.ellipsoid(...elbow,.093,.093,.093,colour,6,4);
    return;
  }
  const raised=p?.ceremonial;
  const middle=armoured?.112:raised?.126:.101;
  const rim=armoured?.108:raised?.133:.098;
  const fold=cuff?pearl:accent;
  m.sweep([
    [...base,.09,colour],
    point(base,elbow,.223,.114,colour),
    point(base,elbow,.368,.11,colour),
    point(base,elbow,.493,middle-.007,colour),
    point(base,elbow,.582,middle+.004,colour),
    point(base,elbow,.711,rim-.007,dark),
    point(base,elbow,.739,rim+.008,fold),
    point(base,elbow,cuff?.91:.814,rim+.005,dark),
    [...elbow,.081,dark],
  ],m.coarse?8:13);
  const inner=armoured?dark:cuff?leather:colour;
  m.ellipsoid(...elbow,.09,.095,.093,inner,9,5);
  const end=kit?.bracers?dark:armoured?colour:cuff?leather:dark;
  const outer=raised?.105:armoured?.097:.085;
  m.sweep([
    [...elbow,.081,inner],
    point(elbow,hand,.263,.091,inner),
    point(elbow,hand,.428,outer,kit?.bracers?inner:end),
    point(elbow,hand,.644,outer-.009,end),
    point(elbow,hand,.834,.073,end),
    [...hand,.068],
  ],m.coarse?8:12);
  if(armoured){
    const joint=elbow[0]+.081*d;
    m.ellipsoid(joint,elbow[1],elbow[2],.034,.066,.066,accent,8,5);
    m.ellipsoid(joint+.034*d,elbow[1],elbow[2],.016,.027,.027,gold,7,4);
  }
}

// Overlapping lames cover the back of a gauntlet. Their centres follow
// the existing mitten so the palm and thumb still meet the weapon grip.
function knuckles(m,d,trim,plate){
  const base=plate?0x7391b8:0x884327,light=plate?0xd8edff:0xc78142;
  surface(m,plate?finish.metal:finish.leather,()=>{
    const n=plate?3:1;
    for(let i=0;i<n;i++){
      const at=(u,v,lift=0)=>{
        const a=(u-.5)*2.604+.29*d;
        const t=(i+v)/n;
        const y=.062-.148*t-.009*Math.cos(a*1.74);
        const radius=.084+.025*Math.sin(t*2.93)-.009*t+.006*v+lift;
        return [Math.sin(a)*radius+.006*d*t,y,
          -.93*Math.cos(a)*radius-.009+.018*t];
      };
      sheet(m,at,10,4,(u,v)=>v<.2?tint(base,.644):v>.93?light:tint(base,.83+.426*v));
      piping(m,u=>at(u,.961,.001),10,.0037,i?light:trim,4);
      if(!i)for(const u of [.134,.872]){
        const [x,y,z]=at(u,.32,.004);
        m.ellipsoid(x,y,z,.008,.008,.008,plate?gold:brass,6,4);
      }
    }
  });
}

function grip(m,p,d,r,trim){
  // Keep the palm centred around the same weapon socket at every angle.
  const soft=p.wrap,plate=p.armour;
  const bright=p.rolled?pearl:trim;
  const band=soft?0xffda92:p.ceremonial?gold:p.shadow;
  const tab=p.id==='archer'&&d<0;
  const glove=tab||p.id==='ranger'||p.id==='sniper'||p.id==='pistoler';
  const colour=tab?0x78442c:glove?0x9c5133:plate?0x58382e:skin;
  const edge=glove?0xd8955b:plate?0x99613e:pearl;
  m.lathe([[.061,.069,.069,band],[.077,.092,.091,bright],[.104,.106,.102,band],
    [.13,.097,.097,band],[.144,.097,.097,bright],[.159,.09,.092,p.shadow],[.184,.077,.078]],14,true);
  if(soft)for(const i of [0,1])m.group(0,.112+.031*i,0,0,()=>m.frustum(0,0,0,.101,.101,.015,pearl,9),1,0,d*(.207-i*.324));
  if(!r&&!soft){
    m.ellipsoid(.091*d,.111,.017,.019,.022,.021,plate?gleam:brass,7,4);
    m.ellipsoid(.099*d,.115,.021,.013,.012,.012,gleam,6,3);
  }
  mitten(m,d,colour,edge,glove||plate);
  if(glove||plate){
    knuckles(m,d,bright,plate);
    if(tab||p.id==='ranger'){
      surface(m,finish.leather,()=>{
        m.frustum(0,.107,0,.108,.106,.042,leather,14);
        for(const t of [.091,.123])m.frustum(0,t,0,.109,.109,.006,0xda9146,14);
      });
      surface(m,finish.metal,()=>m.ellipsoid(.108*d,.108,-.014,.012,.018,.018,gold,7,5));
    }
    m.ellipsoid(d*.096,-.014,0,.017,.051,.047,plate?trim:leather,8,5);
    m.ellipsoid(d*.106,.004,.005,.012,.019,.019,plate?gleam:bright,7,4);
  }
}
export function fingerless(m,d,trim,ring){
  const p=m.sleeve;
  if(p?.look||p?.paint)trim=p.trim;
  if(!p||m.coarse===2){
    m.frustum(0,.116,0,.089,.091,.048,trim,7);
    mitten(m,d,skin);
    return;
  }
  rigid(m,'mitt/'+p.id+'/'+trim+'/'+d+'/'+!!ring+p.paint,g=>grip(g,p,d,ring,trim));
}
