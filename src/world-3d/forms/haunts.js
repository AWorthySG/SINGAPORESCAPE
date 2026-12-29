import {sides,gold,pearl} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {mantle,robe} from '../creatures/drapery.js';
import {vapour} from './wraiths.js';
import {guise,fingers} from './nightSpirits.js';
import {phase} from './smallFolk.js';
import {bead} from '../../preview-3d/models/figure.js';
import {leaf} from '../field/details.js';

const sand=0xe1ac69,linen=0xffdc9d,old=0x71472e,ash=0x28182b;

function lintel(m,p,wind){
  // Each broken corner of the arch is strapped to a shoulder.
  // The pieces separate when the spirit extends its arms.
  for(const d of sides){
    m.group(.236*d,.021,-.084,0,()=>{
      m.block(0,.017,0,.147,.123,.196,old,.026);
      m.block(0,.096,0,.188,.039,.226,linen,.011);
      m.lathe([[.109,.089,.087,sand],[.163,.065,.062,old],
        [.302,.061,.061,sand],[.312,.093,.087,old],[.336,.092,.086,linen]],8,true);
      for(let i=0;i<(d===1?2:4);i++){
        const a=(i+.487)*.344;
        const x=-d*.237*(1-Math.cos(a)),y=.346+.239*Math.sin(a);
        m.group(x,y,0,0,()=>{
          m.block(0,0,0,.131,.078,.127,i%2?sand:old,.012);
          m.block(0,.008,.067,.073,.042,.021,linen,.006);
        },1,0,d*a);
      }
      for(let j=0;j<3;j++){
        const x=.108*d,z=.106-.092*j;
        m.sweep([[x*.37,.087,z,.033,old],[x*1.439,.096,z-.021,.032,sand],
          [x*2.151,.222+.046*j,z-.041,.005,linen]],6,true);
      }
    },1,-.229*p.hit,d*(.014-.268*p.hit)+.067*wind);
    m.curve([[d*.204,.028,-.031,.018,linen],[d*.351,-.112,.059,.018,sand],
      [d*.384,-.247,.016,.009,old],[d*.326,-.283,-.143,.003,gold]],7);
  }
}

export function tatters(m,p){
  const index=phase(p),wind=Math.sin(p.t*3.9);
  const len=[.474,.612,.55,.357,.548,.729][index];
  const spread=[.37,.481,.538,.319,.474,.553][index];
  const reach=.203+.329*p.hit;
  const shade=index===1||index===4?old:0xc18a4f;
  const rise=Math.max(0,len-.441)*.969;
  m.group(0,.692+rise+.045*wind-.059*p.hit,.16*p.hit,0,()=>{
    robe(m,p,shade,old,{length:len,width:spread*.55,pleats:8,ragged:true,wind:.184});
    m.lathe([[-.199,0,0,ash],[-.123,.18,.12,ash,.047],[.02,.218,.172,ash,.023],
      [.161,.129,.12,ash,.016],[.197,0,0,ash]],14,true);
    mantle(m,p,shade,linen,{ruin:true,tip:index>2?.134:-.176});
    if(index===4)lintel(m,p,wind);
    const count=m.coarse?4:7;
    for(let j=0;j<count;j++){
      const u=j/(count-1),x=.451*(u-.5),v=.107*Math.sin(14.4*j);
      const h=-.224-.199*u;
      const w=.412+.223*p.hit;
      const origin=[x*.624,.113,-.186];
      const tip=[x*.83+.083*wind,h+v,-w-len*.616];
      const row=(x,y,z,r)=>[[x-r,y-r*.481,z],[x+r,y+r*.577,z]];
      vane(m,[[origin,origin],row(x,-.036,-.218,.096),row(x*1.049,-.179,-w*.71,.072),
        row(x-.114,h+.041,-w,.053),row(x-.086,h+v-.072,-w-len*.41,.046),[tip,tip]],
        j%2?sand:shade,old,{axis:[0,1,0],camber:.031});
    }
    for(const d of sides){
      m.ellipsoid(d*.093,.013,.183,.034,.057,.027,gold,9,5);
      m.ellipsoid(d*.091,.023,.201,.016,.039,.014,pearl,8,5);
      const tip=[d*(.273-.053*p.hit),-.199+.137*p.hit+.074*d,reach];
      m.curve([[.094*d,-.097,-.022,.078,old],[.217*d,-.148,.069,.081,shade],
        [.236*d,-.206,reach*.56,.064,sand],[...tip,.104,shade]],9);
      fingers(m,p,d,[tip[0],tip[1],reach+.059],ash,true);
      for(let j=0;j<4;j++){
        const x=tip[0]+.037*(j-2);
        vaneTip(m,[x,tip[1]-.029,reach-.053],[x+.053*d,-.263,reach*.715],
          [x+.066*d,-.321-.067*(j%3),reach*.57-.126],[.049,.008,.013],j%2?sand:shade,old);
      }
      for(let j=0;j<(index===0?3:5);j++){
        const u=j/5,y=.147-.391*u;
        const x=d*(.18+.071*Math.cos(3*u));
        const z=-len*(.719+.462*u)+.053*Math.sin(1.463*j);
        const h=y-.381+u*.171+.143*Math.sin(j*2.13+p.t*2);
        const b=d*spread*(.949-.157*Math.cos(j*2.17));
        const tab=vane(m,[[[x*.68,y,.02],[x*.81,y+.113,-.014]],
          [[x*1.198,y-.059,-.183],[x*1.216,y+.089,-.19]],
          [[b,y-.061-u*.194,-.246],[b+.026*d,y+.012-u*.213,-.28]],
          [[b-.056*d,h-.022,z],[b,h+.047,z-.056]],
          [[b+.017*d,h+.034,z-.128],[b+.019*d,h+.064,z-.141]],
          [[b+.101*d,h+.039,z-.181],[b+.101*d,h+.04,z-.181]]],j%2?sand:shade,old);
        if(!m.coarse)for(let i=0;i<3;i++)
          bead(m,...tab(.194+.083*i,.266+.211*(i%2),.008),.008+.007*(i===0),old);
      }
      if(index===1||index>=4){
        m.curve([[d*.167,.132,.014,.046,old],[d*.293,.219,-.066,.042,sand],
          [d*.381,.243,-.192,.023,old],[d*.412,.309,-.272,.001,ash]],8);
      }
    }
    if(index===2||index===5)for(let i=-2;i<=2;i++){
      const x=i*.098,h=.183-.021*i*i;
      vaneTip(m,[x,h,.088],[x*1.365,h+.096,.013],[x*1.779,h+.272,-.052],
        [.058,.021,.011],old,sand);
    }
  },1,.106+.176*p.hit,.062*wind);
}

export function whisper(m,p){
  const c=0xa163d8,k=0xe7b0ff;
  const wind=.068*Math.sin(4.3*p.t);
  m.group(0,.671+wind,.207*p.hit,0,()=>{
    robe(m,p,c,k,{length:.476,width:.181,wind:.279,pleats:6});
    for(let j=0;j<6;j++){
      const d=j%2?-1:1,x=.144*d,y=.139-j*.082;
      const z=-.595-.097*Math.sin(j*1.45);
      vapour(m,p,[[x*.577,y,0,.082,c],[x*1.119,y-.084,-.166,.089,c],
        [x*1.479,y-.272,-.266,.088,k],[x*1.87,y-.277,z*.716,.079,c],
        [x*2+wind,y-.183,z,.052,0xb279de],[x*1.5+wind,y-.139,z-.114,.037,k],
        [x*1.47,y-.166,z-.166,.016,c],[x*1.709,y-.224,z-.138,0,k]],j);
    }
    mantle(m,p,c,k,{tip:-.252});
    vapour(m,p,[[-.037,.163,-.068,.092,c],[-.144,.249,-.117,.101,c],
      [-.318,.199,-.171,.073,c],[-.416,.246,-.164,.048,k],
      [-.384,.313,-.191,.021,c],[-.337,.286,-.187,0,pearl]]);
    guise(m,0xedd7ff,0x874293);
    m.curve([[-.081,-.169,0,.077,c],[-.187,-.259,.147,.079,c],
      [-.109,-.264,.228,.074,k],[-.052,-.198,.242,.061,c]],8);
    m.curve([[-.052,-.178,.24,.046,pearl],[-.014,-.122,.253,.023,pearl],
      [-.007,-.062,.235,.019,pearl]],8);
    const x=.162+.126*p.hit,z=.153+.331*p.hit;
    m.curve([[.112,-.171,.021,.061,c],[.223,-.197,.103,.094,c],
      [x,-.191,z,.063,k]],8);
    fingers(m,p,1,[x,-.173,z],pearl);
  },1,-.043+.139*p.hit,-.146);
}

// Roots grow across the ghoul's scalp and down its back, parallel to
// the moving hair. New shoots branch from older crowns.
export function bogGrowth(m,p,hair){
  const i=phase(p);
  if(!i)return;
  const n=[0,2,4,1,3,4][i],light=i===4?0xd4cc49:0x8dbb53;
  for(const d of sides){
    const h=i===2||i===5?.328:.166;
    for(let j=0;j<n;j++){
      const a=j/n,x=d*(.214+.259*a);
      const end=h-.326*a;
      m.curve([[.046*d,.183,.04,.047,hair],[.184*d,.19-.091*a,-.043,.054,0x264839],
        [x*.813,end,-.144,.032,0x576832],[x,end+.089,-.239,.019,light],
        [x+.052*d,end+.029,-.328,0,0x628a43]],7);
      leaf(m,x,end+.081,-.234,d*1.813,.169,light,.194,.473);
      if(i===1||i===5)bead(m,x-.019*d,end+.051,-.206,.032,0xf18039);
    }
    if(i===3||i===4){
      m.curve([[d*.17,.104,.017,.064,hair],[d*.28,.013,.049,.051,hair],
        [d*.365,-.203,.012,.03,0x31523c],[d*.278,-.282,.133,0,light]],8);
    }
  }
}
