// The waterfront guardian is carved from white curls above a blue-scaled
// fish. Keep the three targets on the actual moving mane, jaw and jet.
import {whiskers} from './maneForms.js';
import {lionPaw} from './lionpaw.js';
import {contour} from '../creatures/contour.js';
import {flukes} from './flukes.js';
import {scroll} from './brush.js';
import {sculpture} from './finish.js';
import { rig,joint,bead,sides,dark,gleam,cream,eye,pink } from './forms.js';

const chalk=0xfff6e6,silk=0xfffdf9,wave=0xdae6fe,blue=0x428acf,sea=0x2567b3,foam=0x9de8f8;
const crest=0x94b0d9,lip=0x6a5062;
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
  // A pair of rolled bangs followed by overlapping layers of stone curls.
  m.ellipsoid(0,-.02,-.081,.318,.346,.311,wave,16,9);
  for(const d of sides){
    for(let j=0;j<4;j++){
      const a=.886+j*.704;
      const x=d*.294*Math.sin(a),z=.305*Math.cos(a)-.038;
      lock(m,x,-.146+.033*Math.sin(a),z,d*a,1.091+.052*(j%2),d,chip&&j%2===0);
      lock(m,x*.932,.048+.027*Math.cos(a),z,d*a,.949+.091*(j%2),d,chip&&j===1);
    }
    m.ellipsoid(d*.227,.203,.012,.103,.111,.073,silk,12,7);
    m.ellipsoid(d*.235,.197,.056,.063,.068,.044,0xf898a2,10,6);
    m.curve([[0,.213,.166,.074,wave],[.086*d,.243,.154,.08,silk],
      [.175*d,.198,.128,.067,chalk],[.207*d,.132,.161,.035,wave],[.182*d,.093,.209,.004,crest]],9);
    if(!chip)m.curve([[.062*d,-.14,.079,.069,wave],[.149*d,-.224,.125,.089,chalk],
      [.21*d,-.313,.078,.062,wave],[.222*d,-.34,.032,.032,crest],[.27*d,-.361,.009,.001,wave]],9);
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
function fountain(m,p,broken){
  const energy=p.drive,heat=p.rage?.015:0;
  const length=broken?.116:.583+.312*energy+.04*p.prep;
  const arc=t=>-.098+(.247+.154*energy)*t-(.593+.144*energy)*t*t;
  const z=t=>.318+t*length;
  const rad=t=>broken?.012:.044+.009*Math.cos(t*5.4+p.t*8.3)+heat+energy*.016;
  const range=[0,.165,.363,.527,.691,.852,1];
  if(broken){
    bead(m,0,-.187,.342,.029,foam);
    return;
  }
  m.curve(range.map(t=>[0,arc(t),z(t),rad(t),t<.363?0x2493eb:t<.812?0x16b6fc:0x58d7fa]),11);
  bead(m,0,arc(1),z(1),rad(1),0x58d7fa);
  for(const d of sides){
    const s=.173+.065*d+.024*Math.sin(p.t*11);
    m.curve([s,.342,.517,.661,.812].map((t,j)=>[rad(t)*.814*d,
      arc(t)+rad(t)*.42,z(t),[.003,.011,.016,.009,.001][j],j<3?gleam:foam]),6);
    for(let i=0;i<(p.drive>.1?6:3);i++){
      const u=(p.t*(1.53+.123*d)+i*.327+.16*d+1)%1;
      const t=.544+.648*u,span=.048+.02*(i%3);
      const x=span*d*(1+.543*u);
      const y=arc(t)+span*.474-u*u*.071+.121*u*(1-u);
      const r=.016+.017*Math.sin(u*Math.PI);
      m.ellipsoid(x,y,z(t),r*.72,r,r*.824,i%2?foam:0x55caf9,8,5);
      if(!m.coarse)bead(m,x+d*r*.51,y+.331*r,z(t)+.33*r,.009,gleam);
    }
  }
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
  flukes(m,p);
  m.lathe([[.104,0,0,crest,-.066],[.167,.162,.16,crest,-.051],
    [.298,.241,.226,wave,-.023],[.437,.244,.225,wave,.024],
    [.508,.23,.212,chalk,.041],[.611,.178,.169,chalk,.064],[.702,0,0,wave,.094]],17,true,true);
  for(const d of sides){
    foot(m,d,.081+.069*Math.max(0,-d*step)+(d>0?.03*drive:0),.187+.061*d*step+.051*drive,p);
  }
  const y=.793+.014*beat-.069*prep+.042*drive;
  m.group(0,y,.154+.117*drive,step*.095+.154*(1-drive),()=>{
    whiskers(m,p);
    joint(m,p,0,.292,.082,-.016,.174,chip=>{
      sculpture(m,'merlion/marble/'+chip,q=>{
        mane(q,chip);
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
      m.rod(d*.064,.079,.323,d*.167,.109,.279,.01,0x3a365e,6);
      m.ellipsoid(.184*d,-.021,.258,.043,.026,.019,pink,9,5);
    }
    m.group(0,0,.046,0,()=>{
      joint(m,p,1,-.068,-.088,.304,.119,chip=>jaw(m,p,chip));
      joint(m,p,2,0,-.118,.518,.101,chip=>fountain(m,p,chip));
    });
  },.947,.052*prep-.129*drive+.021*beat-.071,step*.052);
}
export const waterfront=rig(guardian,1.429,1.188,chalk,wave,foam);
