import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,pearl,red,wood,cream,gold,brass,gem,shade,gleam} from './forms.js';

const midnight=0x151f42,lapel=0x354f89,sea=0x57c9d7;

// A tied neckerchief over the front of a square caped collar. All
// stitching is in the local jacket frame, including the double bar
// on the back. The ribbons trailing from the cap move independently.
export function collar(m,chip){
  surface(m,finish.cloth,()=>{
    for(const d of sides){
      const lap=(u,v)=>{
        const x=d*(.234*u+.034*v);
        const y=.063+.076*u-.071*v+.047*u*v;
        return [x,y,.323-.116*u*u+.008*v+.014*Math.sin(3.14*v)];
      };
      sheet(m,lap,8,3,midnight);
      piping(m,u=>lap(u,.94),7,.009,pearl,5);
      m.sweep([[0,.058,.346,.013,0xb5283a],[.041*d,.007,.345,.023,red],
        [.057*d,-.047,.323,.006,0x982d34]],7,true);
    }
    m.ellipsoid(0,.047,.346,.044,.033,.028,red,9,5);
    const back=(u,v)=>[(u-.5)*(.362+.034*v),.115-.179*v,
      -.324+.084*(2*u-1)**2+.017*v+.01*Math.sin(5*u)];
    sheet(m,back,8,4,lapel);
    for(const t of [.726,.936])piping(m,u=>back(u,t),8,.007,pearl,5);
    for(const u of [0,1])piping(m,t=>back(u,t),4,.007,pearl,5);
    for(const d of sides)if(!chip){
      m.ellipsoid(d*.229,.124,-.054,.104,.033,.069,midnight,10,6);
      for(let i=-1;i<=1;i++)m.rod(d*.282,.138,-.039+i*.023,
        d*.319,.127,-.016+i*.022,.011,gold,5);
    }
  });
}

export function sailorTrim(m){
  surface(m,finish.cloth,()=>{
    // Cap band, tiny brass buttons and a curved peak.
    m.lathe([[-.053,.215,.209,midnight],[-.044,.222,.219,gold],
      [-.034,.226,.222,midnight],[.009,.244,.243,lapel],[.017,.247,.244,pearl]],20,true);
    const peak=(u,v)=>{
      const a=(u-.5)*2.17,r=.21+(.028+.086*Math.sin(Math.PI*u))*v;
      return [r*Math.sin(a),-.03-.037*v+.013*Math.cos(a*2),r*Math.cos(a)];
    };
    sheet(m,peak,15,4,midnight);
    piping(m,u=>peak(u,1),15,.009,gold,6);
    if(!m.coarse){
      piping(m,u=>peak(u,.836),14,.004,brass,4);
      for(const d of sides)m.ellipsoid(.229*d,-.018,.011,.011,.024,.024,gold,7,5);
    }
  });
}

export function navalTails(m,p){
  for(const d of sides){
    const wind=.054*Math.sin(3.329*p.t+d*.74);
    vaneTip(m,[d*.076,.428,-.164],[d*.161,.319,-.274],
      [d*(.261+wind),.192-.056*d,-.358-.171*p.drive],[.031,.009,.009],
      midnight,lapel,[0,0,-1]);
  }
}

// The ceremonial sash carries two ends of a gilded paper seal. Foreshorten
// the ink strokes on the same curved sheet rather than floating a flat icon.
export function seals(m){
  const rim=0xa72e27,paper=0xffd768;
  surface(m,finish.paper,()=>{
    for(const d of sides){
      const form=(u,v,t=0)=>{
        const k=u-.5;
        return [d*(.197+.073*v+.078*k),-.015-.202*v-.016*k,
          .213+.036*v+.029*Math.sin(Math.PI*v)-.044*k+t];
      };
      sheet(m,form,3,8,paper);
      for(const k of [.079,.921])piping(m,t=>form(k,t,.001),6,.003,0xe47b27,4);
      for(let i=0;i<3;i++){
        const y=i*.142+.326;
        piping(m,u=>form(.206+u*.61,y+.061*Math.sin(u*3.14),.003),4,.005,rim,4);
      }
      piping(m,v=>form(.5,.222+v*.551,.003),4,.006,rim,4);
      m.rod(...form(.241,.84,.003),...form(.769,.84,.003),.006,red,5);
      m.curve([[d*.162,.067,.19,.015,wood],[d*.183,.021,.225,.019,brass],
        [d*.195,-.027,.246,.016,gold]],5);
    }
  });
  for(const d of sides)m.group(.195*d,-.018,.238,.376*d,()=>gem(m,0,0,0,.042,red),.861);
}

export function spiritCurls(m,p,s){
  for(const d of sides){
    const flip=.046*Math.sin(3.4*p.t+d*.947);
    const y=s.hungry?-.183:-.237;
    const k=s.hungry?0x61a97c:0x477fc3,c=s.hungry?0xe0f99c:0x9af4fb;
    const path=[[.128*d,y,.109,.066,p.c],[.234*d,y-.068,.134,.081,p.c],
      [.319*d,y-.089+flip,.147,.067,k],[.391*d,y+.003+flip,.142,.048,c],
      [.369*d,y+.061+flip,.117,.028,c],[.318*d,y+.084+flip,.12,.013,c],
      [.302*d,y+.036+flip,.137,.003,cream]];
    m.curve(path,9);
    if(!m.coarse)m.curve(path.map(([x,v,z,r],i)=>[x,v,z+r*.97,
      .151*r,i<2?shade(p.c,.832):cream]),5);
  }
}

export function gauntlet(m,d,shade){
  surface(m,finish.metal,()=>{
    const enamel=shade?0x762d80:0x74223a;
    m.lathe([[.048,.1,.088,brass,-.013],[.055,.109,.093,gold,-.013],
      [.069,.109,.097,enamel,-.017],[.102,.102,.092,enamel,-.022],
      [.116,.103,.093,gleam,-.028],[.129,.099,.091,gold,-.03],
      [.132,.071,.065,brass,-.031]],12,true,true);
    m.group(.071*d,.093,.046,d*.673,()=>gem(m,0,0,0,.046,shade?sea:red),.757);
  });
}
