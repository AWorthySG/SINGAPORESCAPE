// The waterfront guardian is carved from white curls above a blue-scaled
// fish. Keep the three targets on the actual moving mane, jaw and jet.
import {undyed} from '../paint/palette.js';
import {marble} from './tresses.js';
import {breakers} from './crest.js';
import {whiskers} from './maneForms.js';
import {lionPaw} from './lionpaw.js';
import {contour} from '../creatures/contour.js';
import {flukes} from './flukes.js';
import {scroll} from './brush.js';
import {coronet,sculpture} from './finish.js';
import {surface,finish,animalCoat} from '../../preview-3d/surfaces.js';
import { rig,joint,bead,sides,dark,gleam,cream,eye,pink } from './forms.js';

const chalk=0xfff6e6,silk=0xfffdf9,wave=0xdae6fe,blue=0x428acf,sea=0x2567b3,foam=0x9de8f8;
const crest=0x809fce,lip=0x6a5062;
function lock(m,x,y,z,a,r,flip,chip=false){
  m.group(x,y,z,a,()=>{
    const path=[
      [0,.164,-.041,.042,crest],[.017,.109,-.006,.107,silk],
      [-.011,.012,.034,.111,chalk],[-.041,-.087,.006,.095,wave],
      [.009,-.167,-.032,.057,crest],[.097,-.184,-.036,.024,wave],
      [.118,-.153,-.011,.002,gleam],
    ];
    const rows=path.slice(0,chip?4:7).map(([x,y,z,d,c])=>[x*flip,y,z,d,c]);
    if(chip)rows[3][3]=.024;
    m.curve(rows,9);
    if(!m.coarse&&!chip)m.curve([
      [.018*flip,.17,-.012,.004,wave],[.021*flip,.089,.105,.013,silk],
      [-.01*flip,.013,.144,.014,silk],[-.039*flip,-.092,.096,.009,gleam],
      [-.017*flip,-.145,.053,.001,gleam],
    ],5);
  },r,0,-.171*flip);
}
function mane(m,chip){
  // The little blue jewel is set in the carved forelock. When the
  // player chips the mane the crown and its setting go with it.
  if(!chip)m.group(.031,.368,-.033,.097,()=>coronet(m,.132,0x138fe3,0xffbd25,0x9d5716,5),1,.11,-.123);
  marble(m,chip);
  // A pair of rolled bangs followed by overlapping layers of stone curls.
  m.ellipsoid(0,-.02,-.081,.308,.336,.301,crest,16,9);
  for(const d of sides){
    for(let j=0;j<4;j++){
      const a=.886+j*.704;
      const x=d*.294*Math.sin(a),z=.305*Math.cos(a)-.038;
      if(j%2===1)lock(m,x*.872,-.136+.033*Math.sin(a),z*.93,d*a,1.007,d,chip&&j===1);
      lock(m,x*.851,.044+.027*Math.cos(a),z*.969,d*a,.831+.067*(j%2),d,chip&&j===1);
    }
    m.ellipsoid(d*.227,.203,.012,.103,.111,.073,silk,12,7);
    m.ellipsoid(d*.235,.197,.056,.063,.068,.044,0xf898a2,10,6);
    m.curve([[0,.213,.166,.074,wave],[.086*d,.243,.154,.08,silk],
      [.175*d,.198,.128,.067,chalk],[.207*d,.132,.161,.035,wave],[.182*d,.093,.209,.004,crest]],9);
    if(!chip)m.curve([[.062*d,-.14,.079,.069,wave],[.149*d,-.224,.125,.089,chalk],
      [.21*d,-.313,.078,.062,wave],[.222*d,-.34,.032,.032,crest],[.27*d,-.361,.009,.001,wave]],9);
  }
  for(const d of sides)for(let j=0;j<2;j++){
    const x=(.058+.123*j)*d;
    m.curve([[x,.249,-.147,.035,wave],[x,.191,-.324,.082,silk],
      [x*.81,.083,-.344,.093,wave],[x*1.074,-.042,-.392,.061,chalk],
      [x*1.19,-.126,-.428,.036,crest],[x*1.421,-.097,-.49,.003,silk]],8);
  }
  for(let i=-1;i<=1;i++)lock(m,.128*i,-.303-.042*(i===0),.118-.062*Math.abs(i),i*.52,.843,i<0?-1:1,chip&&i!==0);
  // The painted guardian has a swept marble forelock, with scalloped
  // ridges that continue down the sides and the back of the mane.
  for(const d of sides){
    for(let j=0;j<3;j++){
      if(chip&&j===1)continue;
      const x=d*(.036+.073*j),y=.271-.021*j*j;
      m.curve([[x,.21,.137,.058,crest],[x,y,.096,.072,silk],
        [x*1.13,y+.041,-.038,.086,chalk],[x*1.133,y+.068,-.172,.059,wave],
        [x*1.218,y+.109,-.239,.036,crest],[x*1.181,y+.141,-.25,.003,silk]],9);
      if(!m.coarse)m.curve([[x,y+.019,.167,.005,crest],[x,y+.068,.112,.009,silk],
        [x*1.12,y+.126,-.045,.011,silk],[x*1.117,y+.125,-.153,.004,wave]],6);
    }
    if(!chip)for(let j=0;j<3;j++){
      const y=.162-.118*j;
      m.curve([[d*.198,y+.042,.186,.014,crest],[d*.287,y+.023,.13,.053,silk],
        [d*.382,y-.018,.014,.067,wave],[d*.408,y+.018,-.097,.042,silk],
        [d*.403,y+.068,-.102,.014,crest],[d*.379,y+.072,-.074,.001,silk]],8);
    }
  }
}
function foot(m,d,y,z,p){
  const x=d*.139;
  m.curve([[d*.14,.51,.049,.106,wave],[d*.138,.334,.073,.119,chalk],
    [x,.178+.071*p.drive,z-.091,.083,silk],[x,y,z,.093,wave]],11);
  lionPaw(m,x,y,z,d,.111,chalk,silk,d>0?p.drive:.13,wave);
}
function fountain(m,p){
  const energy=p.drive,heat=p.rage?.012:0;
  const length=.794+.321*energy+.04*p.prep;
  const arc=t=>-.098+(.446+.199*energy)*t-(.911+.129*energy)*t*t;
  const x=t=>.074*(1-energy)*t*t;
  const z=t=>.336+t*length;
  const rad=t=>(.055+heat+.028*energy)*(1-.193*t+.14*Math.cos(t*14-p.t*9))
    *(1-.92*Math.max(0,(t-.71)/.29)**1.4);
  // Keep the part marker on the same moving crest that produces the spray.
  joint(m,p,2,p.spent?0:x(.35),p.spent?-.182:arc(.35),p.spent?.362:z(.35),.115,broken=>surface(m,finish.wet,()=>{
    if(broken){
      bead(m,0,-.182,.362,.024,foam);
      return;
    }
    const range=[0,.127,.254,.378,.5,.631,.743,.818,.884,.955,1];
    m.curve(range.map(t=>[x(t),arc(t),z(t),rad(t),t<.26?sea:t<.618?0x0ba4fb:0x46dafa]),12);
    if(!m.coarse){
      // Short patches of foam travel downstream and peel away as spray.
      for(let i=0;i<3;i++){
        const u=(p.t*1.37+i/3)%1;
        const t=.08+.764*u;
        const h=Math.sin(i*2.4+p.t*3);
        m.sweep([-.05,0,.049,.092].map((dt,j)=>{
          const q=t+dt;
          return [x(q)+rad(q)*h*.53,arc(q)+rad(q)*.87,z(q),[.001,.008,.007,.001][j],foam];
        }),4);
      }
    }
    for(const d of sides){
      const start=.189+.065*d+.036*Math.sin(p.t*8);
      // A bright broken line follows the upper skin of the stream.
      m.curve([start,.349,.49,.672,.859].map((t,j)=>[x(t)+rad(t)*.776*d,
        arc(t)+rad(t)*.578,z(t),[.002,.009,.013,.009,.001][j],j<3?0xe1fcff:foam]),5);
      if(m.coarse!==2)m.curve([.681,.763,.821,.879+.024*d,.908+.031*d].map((t,i)=>{
        const split=(t-.68)*d*(1+.14*Math.sin(p.t*7));
        return [x(t)+split*.199,arc(t)+split*.087,z(t)-split*.107,
          [.013,.024,.019,.012,.001][i],i<2?0x079eee:foam];
      }),6);
      const n=m.coarse===2?2:p.drive>.1?7:5;
      for(let i=0;i<n;i++){
        const u=(p.t*(1.567+.129*d)+i/n+.16*d+1)%1;
        const t=.716+.417*u,span=.013+.018*(i%3);
        const dx=span*d*(1+1.22*u);
        const y=arc(t)+span*.442-u*u*.017+.142*u*(1-u);
        const r=.005+.017*Math.sin(u*Math.PI);
        m.ellipsoid(x(t)+dx,y,z(t),r*.73,r*1.297,r*.844,i%2?foam:0x55caf9,8,5);
        if(!m.coarse)bead(m,x(t)+dx+d*r*.51,y+.39*r,z(t)+.38*r,.006,0xe5fbff);
      }
    }
  }));
}
function jaw(m,p,chip){
  const open=.025+p.drive*.06+(chip?.041:p.prep*.037);
  m.ellipsoid(0,-.102,.254,.152,.072+open,.096,0x57233b,12,8);
  m.ellipsoid(0,-.143-open,.247,.137,.052,.117,wave,12,7);
  m.ellipsoid(0,-.124-open,.305,.101,.032,.077,0xff7585,9,6);
  for(const d of sides){
    m.ellipsoid(d*.073,-.027,.252,.102,.065,.092,silk,11,7);
    if(d===-1||!chip)m.frustum(d*.106,-.091,.303,.004,.026,.09,cream,8);
    for(let j=0;j<3;j++)bead(m,d*(.086+.024*(j%2)),-.025-.012*j,.342-(j%2)*.006,.006,lip);
  }
  m.ellipsoid(0,.005,.302,.068,.043,.052,dark,10,6);
  m.ellipsoid(.014,.019,.338,.026,.013,.013,0xcddaff,7,4);
}
function guardian(m,p){
  const {step,drive,prep,beat,c}=p;
  surface(m,animalCoat(finish.scale),()=>flukes(m,p));
  m.lathe([[.104,0,0,crest,-.066],[.167,.162,.16,crest,-.051],
    [.298,.241,.226,wave,-.023],[.437,.244,.225,wave,.024],
    [.508,.23,.212,chalk,.041],[.611,.178,.169,chalk,.064],[.702,0,0,wave,.094]],17,true,true);
  for(const d of sides){
    foot(m,d,.081+.069*Math.max(0,-d*step)+(d>0?.03*drive:0),.187+.061*d*step+.051*drive,p);
  }
  const y=.793+.014*beat-.069*prep+.042*drive;
  m.group(0,y,.154+.117*drive,step*.083+.596*(1-drive),()=>{
    whiskers(m,p);
    joint(m,p,0,.292,.082,-.016,.174,chip=>{
      if(p.form?.lair)return sculpture(m,'merlion/wave/'+chip,q=>breakers(q,chip));
      sculpture(m,'merlion/marble/'+chip,q=>{
        surface(q,finish.stone,()=>mane(q,chip));
        if(!chip)for(const d of sides)for(let i=0;i<3;i++)
          scroll(q,.21*d,.131-.117*i,.125,d,.785,wave,silk,d*(.165-i*.251),d*.621);
      });
    },.23);
    contour(m,[[-.184,0,0,0],[-.137,.163,-.099,.149],[-.031,.243,-.194,.227],
      [.086,.276,-.212,.245],[.172,.262,-.186,.224],[.241,.223,-.14,.167],
      [.292,.157,-.119,.102],[.321,.074,-.107,.082],[.353,0,-.061,-.061]],
      c,{n:22,back:silk,belly:wave});
    for(const d of sides){
      m.ellipsoid(d*.121,.037,.29,.059,.071,.039,0x206bbf,12,7);
      eye(m,d*.118,.04,.312,.05);
      m.curve([[d*.019,.089,.306,.021,wave],[d*.091,.108,.297,.035,cream],
        [d*.151,.14,.256,.035,silk],[d*.19,.131,.216,.008,wave]],8);
      m.curve([[d*.047,.063,.326,.004,dark],[d*.077,.084,.329,.01,dark],
        [d*.131,.101,.305,.014,0x324570],[d*.179,.109,.261,.002,crest]],6);
      m.ellipsoid(.184*d,-.021,.258,.043,.026,.019,pink,9,5);
      if(!m.coarse)for(let j=0;j<3;j++){
        const x=(.103+.02*j)*d,y=-.048-.018*j;
        m.curve([[x,y,.317,.003,crest],[x+.052*d,y+.02,.339,.004,sea],
          [x+.128*d,y+.028-.025*j,.349,.001,crest]],4);
      }
    }
    m.group(0,0,.046,0,()=>{
      joint(m,p,1,-.068,-.088,.304,.119,chip=>jaw(m,p,chip));
      if(p.form?.lair)undyed(m,()=>fountain(m,p));else fountain(m,p);
    });
  },.947,.052*prep-.129*drive+.021*beat-.071,step*.052);
}
export const waterfront=rig(guardian,1.429,1.188,chalk,wave,foam);
