import {contour,rosette} from './contour.js';
import {vaneTip} from './vanes.js';
import {carapace,chela} from './carapace.js';
import {conch,mosaic,valve,sideRidge} from './tideline.js';
import {mantle,walkingLeg} from './shellwork.js';
import {limb} from './detail.js';
import { bead } from '../../preview-3d/models/figure.js';
// Intertidal species. A scuttling gait, separately hinged pincers and
// chelipeds reaching toward the actual hit give the tiny silhouettes weight.
import { eye, cheek, pearl, gold, dark, sides, shade, swoop } from './shapes.js';

function legs(m,p,y,width,c) {
  for (const d of sides) for (let j=-1;j<=1;j++) {
    const z=j*.175, stride=p.step*d*(j===0?-1:1);
    const knee=[d*(width-.04),y+stride*.044,z-.048];
    limb(m,.209*d,y,z*.83,knee,(width+.039+stride*.058)*d,
      .047+Math.max(stride*.088,0),z*1.36-.047,.049,c);
  }
}
export function horseshoe(m,p) {
  const {key,step,hit}=p, reef=key==='copperback_horseshoe';
  const y=.23+Math.abs(step)*.053;
  const c=p.art==='reef_plateback'?0x399f9d:reef?0x447979:0xb46636,b=reef?0xf68436:0xfdb150;
  const {stock=key,reach=1,fan=1,rays=3}=p.form||{};
  const flat=stock==='reef_plateback';
  legs(m,p,y,.385,b);
  m.ellipsoid(0,y,.109,.383,.213,.375,0xea9551,10,6);
  m.group(0,y-.013,.02+hit*.131,0,()=>{
    const shield=contour(m,[[-.503,0,.04,.04],[-.448,.169,-.041,.126],[-.318,.318,-.051,.149,-.26],
      [-.226,.267,-.061,.169],[-.146,.424,-.093,.192,-.219],[-.066,.474,-.099,.274,-.249],
      [.091,.451,-.089,.299,-.3],[.25,.383,-.051,.249,-.208],[.374,.262,-.038,.152,-.319],
      [.438,.149,-.029,.092],[.477,0,.028,.028]],c,{n:18,back:shade(c,1.126),belly:b});
    const lip=reef?0x91d8c3:0xffc878;
    for(const d of sides){
      const edge=[];
      for(let j=0;j<=14;j++)edge.push([...shield(-.191+.644*j/14,d*1.87).slice(0,3),.019,b]);
      m.sweep(edge,6);
      for(let i=0;i<(flat?5:3);i++){
        const v=d*(.302+i*(flat?.311:.508));
        const row=[];
        for(let j=0;j<8;j++)row.push([...shield(-.18+j*.086,v,.006).slice(0,3),.009,reef?b:shade(c,.657)]);
        m.sweep(row,5);
        if(reef)rosette(m,shield,.253,v,.026,.119,lip);
      }
      m.group(d*.161,.104,.387,d*.363,()=>{
        m.ellipsoid(0,-.006,-.018,.066,.061,.059,shade(c,.624),8,5);
        eye(m,0,0,.023,.04,reef,0xc88623,d);
      });
      m.sweep([[d*.342,.059,-.073,.078,c],[d*.416,.036,-.219,.046,b],
        [d*(flat?.473:.393),.019,-.367*fan,.001,lip]],7,true);
      for(let j=0;j<Math.min(7,rays+1);j++){
        const v=-.225-.218*j/Math.min(7,rays+1),a=shield(v,d*1.19).slice(0,3);
        m.sweep([[...a,.033,b],[a[0]+.094*d,a[1]+.047*fan,v-.079*reach,.001,lip]],5,true);
      }
    }
    m.curve([[0,.04,-.413,.066,shade(c,.713)],[0,.092,-.562,.052,c],
      [0,.143+.184*hit,-.674,.029,b],[0,.145+.37*hit,-.451-.471*reach+.21*hit,.001,lip]],8);
  },1,hit*.266);
}
function bucket(m,p,c) {
  const bend=.135*Math.sin(p.t*4);
  const brass=p.key==='brassclaw';
  const a=[.216,.564,.02],b=[.409,.981-.317*p.hit,.088],d=[.663,.673+bend-.239*p.hit,.225+.47*p.hit];
  for (const [u,v] of [[a,b],[b,d]]) {
    m.rod(...u,...v,.07,0x3d4151,6);
    m.rod(u[0],u[1],u[2]+.04,v[0],v[1],v[2]+.04,.055,c,6);
    m.ellipsoid(...v,.074,.074,.086,0x4c4b53,7,4);
  }
  m.group(...d,0,()=>{
    if(brass){
      // Counter-rotating brass jaws are the actual contact point.
      m.frustum(0,-.012,0,.105,.06,.097,0x433538,10);
      for(const side of sides){
        m.group(.042*side,-.024,0,0,()=>{
          m.curve([[0,0,0,.039,gold],[side*.063,-.081,.026,.044,c],
            [side*.062,-.159,.046,.029,gold],[-.017*side,-.229,.054,.001,pearl]],8);
        },1,0,side*(.297-.437*p.hit));
      }
      return;
    }
    m.block(0,-.105,0,.21,.197,.182,0x4a4e61,.046);
    m.box(0,-.046,0,.227,.041,.199,gold);
    for (let i=-1;i<=1;i++) m.box(i*.071,-.189,.087,.043,.125,.044,0x8f95a0);
  },1,p.hit*-.494);
}
export function shellback(m,p) {
  const {t,hit,key}=p;
  const tile=key==='tilechip_crab', sun=key==='sunbutton_crab', wave=key==='seafoam_box_crab';
  const tank=key==='excavator_crab'||key==='brassclaw', iron=key==='rivet_claw', shell=key==='hermit_crab';
  const coconut=key==='coconut_crab', ghost=key==='ghost_crab', fiddler=key==='sampan_fiddler'||key==='id_pier_fiddler';
  const c=key==='brassclaw'?0xbb6533:tank?0xffbd12:iron?0x414b64:wave?0x389686:coconut?0xa54e9c:sun?0xfba634:shell?0xeb6832:tile?0xd9742e:p.c;
  const rim=tile||sun||iron?gold:ghost||wave||coconut?pearl:shade(c,1.473);
  const {fan=1,mane=1,rays=3}=p.form||{};
  const y=.327+.029*Math.sin(t*5)+Math.abs(p.step)*.038;
  for(const d of sides)for(let j=0;j<4;j++){
    const stride=d*(j%2?-1:1)*p.step;
    const dx=.042*Math.sin(j*1.113),z=(j-1.5)*.138-.048;
    const foot=[(.533+dx+stride*.053)*d,.023+Math.max(stride*.093,0),z*1.371-.056];
    const knee=[(.453+dx)*d,y+.01+stride*.052,z-.041];
    if(m.coarse)limb(m,.252*d,y-.069,z*.64,knee,...foot,.052,c);
    else walkingLeg(m,p,d,[.239*d,y-.056,z*.643],knee,
      [foot[0]+.029*d,y*.514+foot[1],foot[2]+.048],foot,c,true);
  }
  m.group(0,y,.063+.145*hit,0,()=>{
    m.group(0,0,0,0,()=>{
      carapace(m,c,c,shade(c,1.561),{spots:coconut||fiddler||ghost});
      if(!m.coarse&&!shell)mantle(m,c,false,ghost||iron||coconut);
    },.876);
    if(key==='brassclaw')for(const d of sides){
      m.curve([[d*.125,.192,-.029,.056,0x563334],[d*.195,.365,-.021,.054,c],
        [d*.211,.483,-.056,.056,gold]],7);
      m.sweep([[d*.211,.488,-.056,.044,dark],[d*.211,.503,-.056,.042,dark]],8);
    }
    for(const d of sides){
      if(coconut||ghost||shell||fiddler)sideRidge(m,p,d,c,rim,ghost?6:3,coconut?.067:ghost?.018:.037,-.047);
    }
    if(p.form?.sections)for(const d of sides){
      const n=Math.min(6,rays);
      for(let i=0;i<n;i++){
        const u=i/n,a=.024-.283*u;
        const x=d*(.307-.068*u*u);
        m.sweep([[x,.086,a,.043,c],[x+.046*d,.15,a-.006,.034,c],
          [x+.105*fan*d,.194*mane,a-.065,.001,rim]],6,true);
      }
    }
    const stalk=ghost||fiddler||coconut||shell;
    for (const d of sides) {
      if (stalk) {
        m.sweep([[d*.109,.113,.071,.054,c],[d*.124,.19,.128,.035,rim],
          [d*.156,.276,.177,.027,rim],[d*.156,.317,.179,.04,c]],8,true);
        m.ellipsoid(d*.156,.319,.179,.063,.071,.064,c,8,5);
        eye(m,d*.153,.323,.224,.045,ghost);
      } else eye(m,d*.126,.029,.302,.044,iron||tank);
      m.rod(0,-.057,.338,.057*d,-.029,.334,.008,dark,5);
      if(key==='id_pier_fiddler') for (let j=0;j<3;j++) bead(m,d*(.22-j*.034),.211,.078-j*.099,.032,j%2?pearl:gold);
      if (tank&&d>0) continue;
      const large=(ghost||iron||fiddler)&&d>0;
      const reach=large?hit*.361:hit*.192;
      const x=(.421-.093*hit+(large?.046:0))*d;
      const y=.009+.039*Math.sin(t*4)*d+(large?(fiddler?.212:.144):-.043);
      const z=(wave||coconut?.318:.232)+reach;
      m.curve([[d*.257,-.034,.039,.057,c],[d*.367,-.097,.145,.066,shade(c,.749)],
        [x,y-.051,z-.069,.049,rim],[x,y,z,.057,c]],8);
      m.group(x,y,z,-.423*d,()=>chela(m,d,c,iron?0x959aaa:rim,hit),(large?key==='id_pier_fiddler'?1.799:fiddler?1.561:1.42:wave?1.135:.992)*(.726+.274*mane),.914*hit+.154,-.423*d);
    }
    if (shell) {
      conch(m,p);
    } else if (!stalk) {
      const w=tank?.376:wave?.385:.401;
      m.lathe([[.041,0,0,c],[.081,w+.032,w+.023,rim],[.11,w+.029,w+.017,shade(c,.73)],
        [.135,w+.017,w+.013,c],[.234,w-.065,w-.061,c],[.279,.285,.261,c],[.306,.177,.186,shade(c,1.171)],
        [.331,0,0,shade(c,1.32)]],17,true);
      if (tank) {
        m.frustum(0,.335,0,.105,.091,.063,dark,9);
        m.ellipsoid(0,.377,0,.084,.102,.084,0xff5d25,8,5);
      } else mosaic(m,c,tile,sun,wave,iron);
    }
    if(wave)for(const d of sides)for(let i=0;i<3;i++) {
      const x=(.016+.116*i)*d;
      m.curve([[x,.132,.295,.023,pearl],[x+.055*d,.21,.233,.027],
        [x,.245,.191,.024],[x-.038*d,.206,.229,.008]],6);
    }
    if (coconut) {
      m.ellipsoid(0,-.05,.392,.142,.117,.118,0x823b21,8,5);
      m.frustum(0,.024,.392,.102,.139,.052,pearl,9);
    }
  },1,.231*hit);
  if (tank) bucket(m,p,c);
}

export function shrimp(m,p) {
  const {t,step,key,hit}=p;
  const {stock=key,reach=1,fan=1,mane=1,rays=3}=p.form||{};
  const mud=stock==='mud_lobster',pistol=stock==='bronze_pistol_shrimp';
  const blue=p.art==='wildform_mangrove_fiddler_shrimp',knob=stock==='knobclaw_pistol_shrimp';
  const violet=stock==='violet_snapper_shrimp';
  const c=blue?0x50a7be:knob?0xf28528:violet?0xac319e:mud?0xb44731:p.c;
  const k=blue?0xa9dfea:knob?0xffca60:shade(c,1.297);
  const wave=Math.sin(t*4);
  const y=mud?.253:.482+.091*wave;
  if (mud) legs(m,p,y,.312,c);
  m.group(0,y,hit*.15,0,()=>{
    // Interlocking abdominal segments follow the same flexion as the
    // tail fan. The mud lobster carries its tail up over the shield.
    const path=[];
    for(let i=0;i<8;i++){
      const z=mud?-.469*Math.sin(i*.397):-(pistol?.094:violet?.086:.108)*i;
      const v=mud?.288*(1-Math.cos(i*.397)):i*(.059-.013*i)+.009*i*wave;
      path.push([.061*wave*i/7,v,z,.163-.014*i,i%2?k:c]);
    }
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],r=a[3],mid=(i,v)=>a[i]+v*(b[i]-a[i]);
      m.sweep([[a[0],a[1],a[2],r*.916,shade(c,.761)],
        [mid(0,.365),mid(1,.365),mid(2,.365),r,a[4]],
        [mid(0,.804),mid(1,.804),mid(2,.804),r*.942,c],
        [b[0],b[1],b[2],r*.869,shade(k,1.068)],
        [mid(0,1.082),mid(1,1.082),mid(2,1.082),r*.647,c]],m.coarse?7:12,true);
    }
    if(mud&&p.form?.sections){
      for(let j=1;j<=Math.min(6,rays-1);j++){
        const [u,v,w,r]=path[j];
        for(const d of sides){
          m.curve([[u+.035*d,v,w,.027,k],[u+d*r*.853,v+.037,w-.049,.033,c],
            [u+d*(r+.045)*fan,v+.076,w-.081,.017,k],[u+d*(r+.063)*fan,v+.131,w-.097,.003,0xffc56c]],6);
        }
      }
    }
    if(violet||pistol||knob){
      for(let i=1;i<6;i++){
        const [x,y,z,r]=path[i];
        for(const d of sides){
          const w=violet?.119:.071;
          vaneTip(m,[x+d*r*.42,y+r*.5,z],[x+d*r*.9,y+r*.87,z-.027],
            [x+d*(r+w*.57),y+r+w*.573*fan,z-w*reach],[d*.033,.009,.033],k,c);
        }
      }
    }
    m.group(...path[7].slice(0,3),0,()=>{
      for(let i=-2;i<=2;i++)m.group(0,0,0,i*(violet?.54:pistol?.347:.419)*fan,()=>{
        contour(m,[[-.203,0,0,0],[-.172,.056,-.014,.029],[-.111,.057,-.023,.033],
          [-.026,.033,-.029,.034],[.033,0,0,0]],c,{n:8,back:k});
      });
    },1,mud?2.784:-.382);
    const shield=contour(m,[[-.206,0,.041,.041],[-.087,.154,-.108,.161],
      [.01,.182,-.128,.203],[.118,.197,-.139,.222],[.24,.181,-.092,.199],
      [.312,.139,-.06,.164],[.358,.096,-.052,.131],[.414,0,.049,.049]],
      c,{belly:shade(k,1.264),back:k,n:16});
    if(!m.coarse)for(const d of sides)for(let j=0;j<4;j++){
      rosette(m,shield,-.079+.076*j,d*1.158,.019,.113,k);
    }
    m.sweep([[0,.146,.186,.039,c],[0,.173,.324,.026,k],[0,pistol?.304:.212,.321+.157*reach,.001,k]],7,true);
    for (const d of sides) {
      m.group(.104*d,.116,.333,d*.657,()=>{
        m.ellipsoid(0,0,-.009,.058,.057,.038,shade(c,.711),10,5);
        eye(m,0,0,.018,.039,mud,null,d);
      });
      const tip=[d*((violet?.492:pistol?.388:.308)+.051*step),.142+wave*.124,.331+.299*reach+.052*hit];
      swoop(m,[[.08*d,.149,.252],[.117*d,.341,.333],[d*.219,.347,.42],tip],.018,pistol?pearl:c,5);
      if (!mud) for (let i=0;i<3;i++) m.rod(d*.082,-.059,-i*.122,d*.211,-.208+wave*.063,.024-i*.163,.017,k,5);
      const large=!mud&&d===1, x=d*(large?.32:.237);
      if(knob&&large)for(let i=0;i<rays+2;i++){
        const a=i*6.283/(rays+2);
        m.ellipsoid(x+.133*Math.cos(a),-.039+.13*Math.sin(a),.297+hit*.29,.041,.046,.059,0xef7030,7,5);
      }
      if(pistol&&large)m.sweep([[x-.064,.083,.291+hit*.29,.047,shade(c,.738)],
        [x+.034,.121,.371+hit*.29,.073,c],[x+.029,.116,.459+hit*.29,.041,k],
        [x-.012,.061,.522+hit*.29,.001,pearl]],8,true);
      if(mud)for(let j=0;j<3;j++)m.rod(.074*d,-.052,.043-.126*j,d*.228,-.213,-.157*j,.029,k,6);
      m.rod(.108*d,-.028,.211,x,-.072,.296+hit*.29,.043,c,6);
      m.group(x,-.072,.301+hit*.29,-.16*d,()=>chela(m,d,blue?gold:!pistol&&large?0xee4870:c,pistol?gold:k,hit),(large?(pistol?1.42:violet?1.129:1.328):.807)*(.71+.29*mane),.693+.438*hit);
    }
  },1,mud?0:wave*.094);
}

export function clam(m,p) {
  const {hit,t}=p;
  const y=.183+Math.sin(t*3)*.026;
  m.lathe([[-.091,.051,.014,0x60509c,-.267],[-.046,.163,.091,0x594982,-.167],
    [.022,.169,.084,0x6967a6,-.188],[.078,.117,.069,0x5958a2,-.219],
    [.099,.031,.037,0x3a6081,-.245]].map(([h,...row])=>[h+y,...row]),10,true);
  for (const d of sides) m.group(0,y,-.248,0,()=>{
    valve(m,d,p);
    if(d>0)for(const side of sides) {
      const x=side*.179;
      m.ellipsoid(x,-.091,.391,.079,.042,.087,0x23264a,11,7);
      m.ellipsoid(x,-.131,.391,.052,.034,.056,0x10243b,10,6);
      bead(m,x-.016,-.166,.413,.019,pearl);
      m.curve([[x-.087*side,-.154,.41,.011,dark],[x,-.162,.448,.023,dark],
        [x+.089*side,-.131,.491,.014,dark],[x+.116*side,-.12,.491,.002,dark]],6);
      m.ellipsoid(x*1.301,-.092,.322,.051,.031,.026,0xff8092,9,5);
    }
  },1,d<0?.041:-1.326+hit*.708+.054*Math.sin(t*4));
  const pearlY=y+.193-.131*hit;
  m.group(0,pearlY,.193+hit*.05,0,()=>{
    m.ellipsoid(0,0,0,.146,.139,.141,0xffe3ec,16,9);
    m.ellipsoid(-.039,.06,.121,.039,.032,.014,0xfffdf5,10,6);
  },1-.167*hit);
  for(let i=-2;i<=2;i++) bead(m,.149*i,y+.028,.418-.039*i*i,.052,0xeca1bc);
}
