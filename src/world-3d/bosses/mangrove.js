import { finish, surface } from '../../preview-3d/surfaces.js';
import { iris } from '../creatures/shapes.js';
import { vane } from '../creatures/detail.js';
import { bloomHead,mangroveRoots } from './mangroveBloom.js';
import { throat } from './belly.js';
import {snakeMask,ventral} from './scutes.js';
import {sculpture} from './finish.js';
import { rig,joint,bead,sides,shade,dark,gleam,cream,gold,wood } from './forms.js';

const leaf=0xd5eb4d,green=0x91bf26,light=0xf3fb83,rind=0x58812a;
const flax=0xfde887,blush=0xf67871,root=0xcc793e;
const tau=2*Math.PI;
function knot(m,a,z,d){
  surface(m,finish.wood,()=>rootKnot(m,a,z,d));
}
function rootKnot(m,a,z,d){
  const bend=.051*d;
  m.curve([[a,.341,z-.22,.027,wood],[a,.387,z-.162,.038,root],[a,.336,z-.042,.046,root],
    [a+bend,.22,z,.032,root],[a-.005,.107,z+.021,.021,wood],
    [a+.015,.039,z+.048,.012,wood]],9);
  m.curve([[a+bend,.221,z,.032,root],[a+d*.111,.158,z-.037,.025,root],
    [a+d*.143,.064,z-.051,.021,wood],[a+d*.181,.033,z-.047,.006,wood]],7);
  if(!m.coarse){
    // Slender feeder roots branch away from the same bend as the prop roots.
    m.curve([[a+.013,.137,z+.018,.013,wood],[a-.042*d,.101,z+.056,.009,root],
      [a-.07*d,.045,z+.051,.006,wood],[a-.09*d,.032,z+.073,.001]],7);
    m.curve([[a+d*.122,.123,z-.041,.011,wood],[a+d*.16,.09,z-.02,.007,root],
      [a+d*.156,.043,z-.008,.002]],6);
    m.group(a,.352,z-.039,d*.414,()=>{
      for(const k of sides)m.curve([[0,0,0,.012,rind],[.037*k,.034,.023,.022,green],
        [.071*k,.06,.009,.016,leaf],[.085*k,.056,.016,.002,light]],8);
    });
  }
  m.curve([[a,.386,z-.137,.011,gold],[a,.318,z+.001,.01,0xf7b346],
    [a+bend,.216,z+.026,.007,root],[a,.142,z+.043,.001,wood]],5);
}
function base(m,p,chipped){
  if(p.art==='lair_mangrove_hydra')return mangroveRoots(m,chipped);
  const {step}=p;
  const rows=[];
  for(let i=0;i<=56;i++){
    const t=i/56,a=(t*2.24+.425)*tau;
    const u=.435-.165*t*t,r=.121+.011*Math.sin(a);
    const x=u*Math.sin(a),z=.813*u*Math.cos(a);
    const y=.118+.212*t+.021*Math.sin(.829*a)*t+.015*Math.cos(a)*step;
    const tone=t<.46?0x63912d:green;
    rows.push([x,y,z,r*Math.min(1,t*26,(1-t)*26),tone]);
    if(i%2||i>49)continue;
    const damage=chipped&&(i%3===1);
    const outer=u+.066;
    m.group(Math.sin(a)*outer,y+.061,z+.071*Math.cos(a),a,()=>{
      m.ellipsoid(0,0,0,.097,.059,.054,damage?rind:i%4?0x9ec926:0xb4d432,11,6);
      if(!damage&&!m.coarse){
        ventral(m,i%4?green:leaf);
        m.ellipsoid(.018,.03,.034,.044,.015,.014,leaf,8,4);
        for(const k of sides)vane(m,.039*k,-.003,.052,.046,.088,
          i%4?green:0x98bc21,leaf,.12*k,-.01);
      }
    },1,.247);
  }
  m.sweep(rows,m.coarse?10:18,true);
  m.ellipsoid(0,.091,0,.489,.091,.409,flax,16,7);
  m.ellipsoid(0,.213,-.038,.374,.156,.329,green,13,7);
  for(const d of sides){
    knot(m,d*.283,.422,d);
    if(!chipped&&d===-1)knot(m,.049,.451,d);
    m.group(0,.017,0,d*2.147,()=>knot(m,d*.22,.365,d),.856);
  }
}
function vine(m,p,broken){
  m.ellipsoid(-.058,.119,-.021,.091,.046,.068,green,8,5);
  if(broken)return;
  m.curve([[-.119,.138,-.006,.029,rind],[-.086,.181,.047,.035,leaf],
    [-.029,.177,.088,.042,leaf],[.039,.151,.109,.034,green],[.079,.109,.12,.004,rind]],9);
  m.curve([[-.072,.123,-.056,.026,rind],[-.012,.181,-.047,.041,leaf],
    [.051,.171,.009,.04,green],[.094,.144,.047,.007,rind]],8);
  m.curve([[-.112,.186,.032,.004,cream],[-.078,.206,.057,.009,light],
    [-.029,.201,.109,.006,light],[.042,.166,.133,.001,cream]],5);
}
function mouth(m,p,open,chipped){
  if(open>.069){
    const low=-.049-.041*open;
    m.ellipsoid(0,low,.157,.07,.018+.054*open,.046,dark,10,6);
    m.ellipsoid(0,low-.043*open,.181,.054,.019,.034,0xde6773,9,5);
    for(const d of sides){
      if(!chipped)m.frustum(d*.049,low+.007,.191,.003,.017,.069,cream,7);
      if(open>.3)m.curve([[0,low-.044,.201,.011,blush],
        [0,low-.049,.202,.011,blush],[d*.023,low-.073,.224+open*.043,.002,0xeb4263]],5);
    }
  }else{
    m.curve([[-.044,-.05,.17,.006,dark],[-.026,-.03,.184,.01,dark],
      [.006,-.023,.186,.009,dark],[.031,-.035,.181,.009,dark],[.038,-.051,.17,.005,dark]],6);
    if(!chipped)for(const d of sides)m.curve([[d*.035,-.041,.176,.012,flax],
      [d*.039,-.059,.184,.008,cream],[d*.034,-.074,.182,0,cream]],7);
  }
}
function head(m,p,index){
  const centre=index===0;
  const noise=Math.sin(p.t*(p.rage?4.84:3.94)+index*2.2);
  const bite=Math.max(0,1-Math.abs(p.swing-.54-index*.088)*4.969)*(p.maim?.487:1);
  const orchard=p.art==='lair_mangrove_hydra';
  const lean=bite*.181+.033*noise-.041*p.prep;
  const x=index*((orchard?.383:.357)+.039*p.prep)+noise*.029;
  const y=(centre?.927:.701)+.033*noise-.098*bite+.021*p.prep;
  const z=(centre?-.062:.091)-.042*index+lean;
  const skin=shade(p.c,centre?1.044:1.016);
  const arch=index*.076+.056*noise;
  const neck=[
    [index*.115,.249,-.02,.143,rind],[index*.147,.338,.047,.119,green],
    [x*.522-arch*.599,.31+.36*(y-.31),-.031,.092,green],
    [x*.811+arch*.378,.31+.647*(y-.31),z*.23-.092,.074,green],
    [x+.59*arch,y-.078,z-.093,.094,skin],[x,y,z,.115,skin],
  ];
  surface(m,finish.scale,()=>throat(m,neck,flax));
  m.group(x,y,z,(orchard?.417:.16)*index+.057*noise,()=>{
    if(orchard)return bloomHead(m,p,bite,centre);
    m.ellipsoid(0,0,0,.192,.156,.16,skin,22,12);
    if(!m.coarse){
      sculpture(m,'hydra/head/'+skin,q=>snakeMask(q,skin));
      // A fan of actual leaf scales follows each skull through the bite.
      surface(m,finish.leaf,()=>{
        for(let j=-2;j<=2;j++){
          const f=Math.abs(j);
          m.curve([[j*.054,.016,-.103,.027,rind],[j*.062,.081,-.125,.045,green],
            [j*.079,.144-.026*f,-.163,.026,leaf],[j*.095,.166-.034*f,-.203,.002,light]],9);
        }
      });
      for(const d of sides){
        m.group(.148*d,.007,-.074,d*2.031,()=>{
          for(let j=0;j<3;j++)vane(m,(j-1)*.042,.046,.014,.038,.124-.011*j,
            j===1?green:leaf,green,.109*d,.025);
        });
      }
    }
    m.ellipsoid(0,-.051,.052,.191,.112,.128,skin,14,9);
    m.ellipsoid(0,-.098,.046,.15,.078,.106,flax,12,7);
    for(const d of sides){
      iris(m,.097*d,.012,.141,.034,m.coarse?dark:0xce7e16,cream,.435);
      if(!m.coarse)m.group(d*.156,.07,.015,d*1.176,()=>{
        for(let i=0;i<3;i++)vane(m,-.034+i*.031,.02-i*.016,-.004,.025,.058,
          i%2?green:skin,light,.128*d,.016);
      });
      m.curve([[d*.049,.031,.159,.006,dark],[d*.078,.041,.152,.011,dark],
        [d*.132,.079,.087,.012,dark],[d*.149,.089,.061,.004,dark]],6);
      m.group(d*.14,-.043,.135,.682*d,()=>{
        m.ellipsoid(0,0,0,.035,.034,.013,blush,10,6);
        for(let i=-1;i<=1;i++)m.rod(-.006+i*.014,-.013,.011,.006+i*.014,.013,.013,.004,0xffc9ab,5);
      });
      if(!m.coarse)m.ellipsoid(d*.145,.048,-.011,.031,.021,.053,light,7,4);
    }
    if(centre){
      joint(m,p,1,0,-.056,.17,.079,chip=>mouth(m,p,bite,chip));
      joint(m,p,2,-.021,.168,.033,.096,chip=>vine(m,p,chip));
    }else{
      mouth(m,p,bite,p.maim);
      vine(m,p,p.spent);
    }
  },centre?1.155:.969,(orchard?-.119:-.009)+.294*bite-.197*p.prep,index*.175+.034*noise);
}
function hydra(m,p){
  joint(m,p,0,.179,.253,.281,.149,chip=>base(m,p,chip));
  for(const i of [0,-1,1])head(m,p,i);
}
export const mangroveHydra=rig(hydra,1.222,1.188,green,leaf,light);
