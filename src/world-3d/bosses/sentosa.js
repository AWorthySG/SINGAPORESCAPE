// The waterfront guardian is carved from white curls above a blue-scaled
// fish. Keep the three targets on the actual moving mane, jaw and jet.
import {scroll} from './brush.js';
import { rig,joint,bead,sides,gold,brass,dark,gleam,cream,crown,eye,pink } from './forms.js';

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
function mane(m,p,chip){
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
  if(!chip)crown(m,0,.309,-.002,.146,gold,sea,5);
  else m.frustum(0,.281,0,.146,.157,.031,brass,12);
}
function foot(m,d,y,z,p){
  const x=d*.139;
  m.curve([[d*.14,.51,.049,.106,wave],[d*.138,.334,.073,.119,chalk],
    [x,.178+.071*p.drive,z-.091,.083,silk],[x,y,z,.093,wave]],11);
  m.ellipsoid(x,y,z,.116,.078,.124,chalk,11,7);
  for(let i=-1;i<=1;i++){
    m.ellipsoid(x+.059*i,y-.017,z+.081-.011*i*i,.046,.062,.089,i?wave:silk,10,6);
    if(!m.coarse)m.ellipsoid(x+.059*i,y-.031,z+.146-.011*i*i,.028,.021,.034,silk,7,4);
  }
}
function fish(m,p){
  const flip=Math.sin(p.t*3.17)*.042;
  const swing=flip+.075*p.prep-.054*p.drive;
  const t=.526+swing;
  const fin=.046+.034*p.step;
  // Continuous curled spine. The flukes turn away from one another at
  // their tips and the tail-fin spines follow the same animation.
  m.curve([[0,.382,.034,.177,crest],[0,.293,-.161,.252,blue],
    [.017,.222,-.36,.217,0x4ea6e4],[.046,.191,-.51,.162,0x3a82ce],
    [.083,.274,-.64,.112,sea],[.148,.446,-.66,.072,blue],[.164,t,-.619,.036,foam]],14);
  m.group(.156,t,-.632,-.299+flip,()=>{
    for(const d of sides){
      const inner=d<0?1:.742;
      const z=d*.211;
      m.lathe([[-.081,0,0,sea,0],[-.027,.042,.062,sea,z*.174],
        [.057*inner,.052,.086,blue,z*.412],[.105*inner,.053,.099,0x60baff,z*.568],
        [.159*inner,.044,.081,foam,z*.693],[.199*inner,.022,.043,wave,z*.81],
        [.227*inner,0,0,silk,z]],11,true);
      for(const i of sides)m.curve([[i*.043,-.027,0,.007,wave],[i*.051,.055*inner,z*.311,.009,wave],
        [i*.048,.141*inner,z*.569,.011,wave],[i*.016,.215*inner,z*.892,.002,wave]],6);
    }
  },1,.08+fin);
  for(const d of sides){
    // Overlapping scales hug the outside of the curl.
    for(let j=0;j<(m.coarse?3:5);j++){
      const u=j*.225;
      const x=.006+.043*u,r=.25-.087*Math.pow(u,1.7),a=.282-u*.106;
      const z=-.183-u*.354;
      for(let i=-1;i<=1;i++){
        const b=.546*i+.137*(j%2);
        m.ellipsoid(x+d*r*.989*Math.cos(b),a+r*.912*Math.sin(b),z,.028,
          .059,.071,[0x8addf6,0x579fef,0x73c1ee][(i+1+j)%3],8,5);
      }
    }
    m.curve([[d*.208,.32,-.124,.064,crest],[d*.249,.325,-.228,.053,silk],
      [d*.247,.286,-.313,.035,wave],[d*.226,.302,-.363,.007,cream]],8);
  }
}
function fountain(m,p,broken){
  const energy=p.drive,heat=p.rage?.015:0;
  const length=broken?.116:.341+.312*energy+.04*p.prep;
  const arc=t=>-.098+(.175+.112*energy)*t-(.418+.128*energy)*t*t;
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
  fish(m,p);
  m.ellipsoid(0,.388,.026,.245,.294,.234,wave,15,9);
  for(const d of sides){
    foot(m,d,.081+.069*Math.max(0,-d*step)+(d>0?.03*drive:0),.187+.061*d*step+.051*drive,p);
  }
  const y=.731+.014*beat-.069*prep+.042*drive;
  m.group(0,y,.135+.117*drive,step*.095,()=>{
    joint(m,p,0,.292,.082,-.016,.174,chip=>{
      mane(m,p,chip);
      if(!chip)for(const d of sides)for(let i=0;i<4;i++)
        scroll(m,.19*d,.221-.107*i,.032,d,.806,crest,silk,d*(.453-i*.269),d*.53);
    },.23);
    m.ellipsoid(0,0,.082,.293,.259,.234,c,16,10);
    for(const d of sides){
      eye(m,d*.118,.038,.29,.046);
      m.curve([[d*.019,.089,.306,.021,wave],[d*.091,.108,.297,.035,cream],
        [d*.151,.14,.256,.035,silk],[d*.19,.131,.216,.008,wave]],8);
      m.rod(d*.068,.066,.315,d*.162,.109,.269,.013,0x3a365e,6);
      m.ellipsoid(.184*d,-.021,.258,.043,.026,.019,pink,9,5);
    }
    m.group(0,0,.046,0,()=>{
      joint(m,p,1,-.068,-.088,.304,.119,chip=>jaw(m,p,chip));
      joint(m,p,2,0,-.118,.518,.101,chip=>fountain(m,p,chip));
    });
  },1,.052*prep-.129*drive+.021*beat,step*.052);
}
export const waterfront=rig(guardian,1.429,1.188,chalk,wave,foam);
