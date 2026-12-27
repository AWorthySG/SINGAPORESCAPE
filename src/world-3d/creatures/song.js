import {sides,bead,rigid,gold,gleam} from '../../preview-3d/models/figure.js';
import {eye,cheek,dark} from './shapes.js';

const blue=0x212f89,silk=0x405dde,indigo=0x23234e,sun=0xffbd11,shadow=0xc76114;
const lilac=0x967ab2,plum=0x584776,velvet=0x372e53;
function batik(m,d,fire){
  const base=fire?0xad1839:blue,bright=fire?0xfb5c1b:silk;
  // The painting has gold leaf veins on the primaries. The red hibiscus
  // follows the entire shoulder through both the downstroke and recovery.
  m.ellipsoid(.19*d,0,0,.235,.066,.155,base,12,6);
  for(let j=0;j<8;j++){
    const z=.162-j*.066,x=.569-j**1.52*.014;
    const h=.043+.018*Math.sin(j*.79);
    m.curve([[.038*d,0,.039,.039,shadow],[.16*d,.015,.096-j*.035,.067,base],
      [x*.766*d,h*.68,z+.017,.064,j%2?(fire?0xe3222f:0x2945b2):base],
      [d*x,h,z,.042,bright],[d*(x+.063),h+.027,z-.029,.002,base]],8);
    if(!m.coarse){
      m.curve([[.152*d,-.045,.083-j*.026,.005,shadow],[x*.746*d,h*.675-.062,z+.019,.011,gold],
        [x*.899*d,h-.053,z+.004,.009,gleam],[d*(x+.041),h-.009,z-.019,.001,sun]],5);
      if(j<6)m.ellipsoid(d*x*.853,h*.863-.055,z-.01,.029,.008,.016,sun,7,4);
      m.curve([[.166*d,.061,.079-j*.028,.005,gold],[x*.742*d,h*.69+.061,z+.018,.009,gold],
        [d*(x-.007),h+.044,z-.002,.006,gleam],[d*(x+.046),h+.033,z-.024,.001,shadow]],5);
      if(j<6)m.curve([[d*x*.771,.091,z+.01,.006,gold],[d*x*.833,.094,z-.011,.013,sun],
        [d*x*.863,.088,z-.032,.002,gold]],5);
    }
  }
  m.curve([[.017*d,.018,.116,.051,shadow],[.101*d,.039,.137,.053,fire?0xef2c23:sun],
    [.208*d,.033,.166,.034,gold],[d*.384,.037,.178,.001,gleam]],7);
  for(const f of sides)m.group(.308*d,f>0?.105:-.051,-.032,0,()=>{
    for(let i=0;i<6;i++)m.group(0,0,0,0,()=>{
      m.ellipsoid(0,.067,0,.049,.068,.017,sun,8,5);
      m.ellipsoid(0,.067,.01,.04,.061,.02,fire?0xffad0c:0xe62629,8,5);
      if(!m.coarse)m.rod(0,.018,.028,0,.083,.03,.004,0xfc8758,5);
    },1,0,i*1.0472);
    bead(m,0,0,.023,.026,fire?0xa42021:gold);
  },1,-f*1.57);
}
function fan(m,fire){
  for(let i=-2;i<=2;i++) {
    const x=i*.069,z=-.738+Math.abs(i)*.067;
    if(fire){
      m.curve([[0,0,-.142,.047,sun],[x*.501,-.029,-.298,.064,0xf32d19],
        [x,-.138,-.434,.073,i%2?0xf64c1b:0x97203a],[x+.069,-.214,z+.168,.049,0xf63625],
        [x*.94+.057,-.252,z+.028,.038,i%2?0xfc7d11:0xed3e38],[x*.78,-.193,z-.036,.002,0xe2112d]],8);
      continue;
    }
    m.curve([[0,0,-.129,.051,shadow],[x*.51,-.059,-.346,.058,blue],
      [x,-.128,z+.077,.056,i%2?blue:silk],[x,-.15,z+.026,.036,indigo],
      [x*.919,-.134,z-.016,.005,blue]],8);
    m.curve([[0,-.009,-.253,.004,gold],[x*.671,-.026,-.401,.009,gold],
      [x,-.073,z+.077,.012,sun],[x,-.107,z+.022,.002,gold]],6);
  }
}
function sunbird(m,fire){
  const chin=fire?sun:blue,bib=fire?0xffe77b:silk;
  m.ellipsoid(0,0,0,.171,.179,.177,fire?0x172a50:sun,13,8);
  m.ellipsoid(0,-.087,.067,.149,.121,.128,chin,12,7);
  for(const d of sides){
    m.ellipsoid(d*.108,.014,.131,.053,.048,.027,shadow,10,6);
    m.ellipsoid(d*.108,.016,.139,.046,.045,.026,0xff9723,10,6);
    eye(m,d*.108,.018,.15,.037);
    m.curve([[0,.008,.177,.012,dark],[.11*d,-.012,.155,.017,indigo],
      [.166*d,.037,.063,.009,indigo],[.177*d,.092,.011,.002,blue]],6);
    for(let j=0;j<3;j++){
      const x=d*(.022+j*.042);
      m.curve([[x*.85,-.067,.183-.012*j,.018,bib],[x,-.141,.176-.018*j,.028,chin],
        [x,-.226+.017*j,.136-.017*j,.003,bib]],7);
    }
  }
  if(fire)for(let j=-2;j<=2;j++){
    const x=j*.058,h=.307-.033*Math.abs(j);
    m.curve([[0,.074,.143,.021,0xb22334],[x,.149,.088,.049,0xde1721],[x,.183,-.081,.058,0xfa3522],
      [x*1.22,h-.073,-.191,.039,0xe60d2a],[x*1.11,h,-.174,.002,0xf14c22]],9);
    if(!m.coarse)m.curve([[x,.156,.126,.004,sun],[x,.209,-.061,.009,0xff8148],[x,h-.072,-.14,.001,gold]],5);
  }
  m.curve([[0,.001,.141,.039,dark],[0,.019,.261,.031,0x532031],
    [0,.012,.354,.023,0x422236],[0,-.032,.481,.013,dark],[0,-.112,.56,.001,0x311d32]],9);
  if(!m.coarse)m.curve([[0,.053,.249,.002,gleam],[0,.039,.329,.005,0xff995f],
    [0,.012,.418,.002,shadow]],5);
}
export function batikSunbird(m,p){
  const fire=p.art==='wildform_batik_sunbird';
  const {t,hit}=p,hover=.513+.049*Math.sin(t*6)-hit*.057;
  m.group(0,hover,.163*hit,0,()=>{
    m.group(0,0,0,.111*Math.sin(t*4),()=>{
      if(m.coarse)fan(m,fire);else rigid(m,'batik/fan/'+fire,q=>fan(q,fire));
    },1,-.164-.216*hit);
    m.ellipsoid(0,0,-.052,.19,.187,.32,fire?0xe83b1c:sun,14,8);
    m.ellipsoid(0,-.056,.047,.159,.136,.205,0xffdc42,11,6);
    for(const d of sides){
      const angle=.581+.598*Math.sin(t*11+1.34*hit)-.209*hit;
      m.group(.126*d,.036,.004,.277*d,()=>{
        if(m.coarse)batik(m,d,fire);else rigid(m,'batik/wing/'+d+'/'+fire,q=>batik(q,d,fire));
      },1,-.196,angle*d);
      m.rod(.081*d,-.127,-.096,d*.1,-.224,.021,.016,dark,6);
      for(const j of sides)m.curve([[d*.101,-.219,.016,.013,dark],[d*(.105+j*.031),-.239,.076,.012,dark],
        [d*(.105+j*.046),-.293,.076,.008,indigo],[d*(.099+j*.046),-.282,.041,.002,dark]],6);
    }
    m.group(0,.121,.202,.126*Math.sin(t*2.41),()=>{
      if(m.coarse)sunbird(m,fire);else rigid(m,'batik/head/'+fire,q=>sunbird(q,fire));
    },1,.353*hit-.112);
  },1,-.083-.101*Number(p.windup)+.14*hit);
}

function crest(m){
  m.ellipsoid(0,.021,-.023,.203,.201,.176,velvet,13,8);
  for(const d of sides){
    for(let j=0;j<4;j++){
      const x=(.028+.036*j)*d,y=.199-.052*j;
      m.curve([[.052*d,.069,.113,.041,velvet],[x,y,.03,.066,plum],
        [x*1.386,y+.009,-.108,.068,j%2?plum:lilac],[x*1.378,y-.022,-.208,.04,plum],
        [x*1.24,y-.083,-.273,.002,velvet]],9);
    }
    m.group(.119*d,.012,.124,d*.56,()=>{
      m.ellipsoid(0,0,0,.058,.057,.035,0xb51628,11,6);
      m.ellipsoid(0,.006,.012,.047,.044,.031,0xf23e23,10,6);
      eye(m,-d*.013,.016,.037,.024);
      m.curve([[-d*.081,.017,.028,.011,dark],[-d*.017,.041,.059,.021,dark],
        [d*.041,.076,.014,.026,lilac],[.091*d,.092,-.082,.012,plum],[.096*d,.053,-.156,.001,velvet]],8);
      cheek(m,d*.021,-.062,-.006,.044);
    });
  }
  m.ellipsoid(0,-.066,.149,.089,.087,.045,0x701839,10,6);
}
function coverts(m,d){
  for(let row=0;row<3;row++){
    for(let i=0;i<3-row;i++) {
      const z=.096-i*.089-row*.013,h=.027-i*.013+row*.033,x=d*(.042+.044*row);
      m.curve([[0,.036,.09,.047,plum],[x,h,z,.069,plum],[x+.031*d,h-.029,z-.124,.072,lilac],
        [x+.036*d,h-.093,z-.219+.044*row,.059,plum],[x+.009*d,h-.123,z-.29+.059*row,.004,velvet]],9);
    }
  }
}
export function koel(m,p){
  const {t,step,hit}=p,h=.349+.014*Math.sin(t*4)+.023*Math.abs(step);
  for(const d of sides){
    const lift=Math.max(0,d*step)*.076,z=step*d*.081;
    m.rod(.106*d,h-.079,0,.113*d,.046+lift,z,.028,lilac,7);
    for(let j=-1;j<=1;j++)m.curve([[d*.113,.044+lift,z-.021,.023,lilac],
      [d*.116+.039*j,.047+lift,z+.068,.025,0xad9fd1],
      [d*.124+.059*j,.013+lift,z+.128,.009,plum]],6);
  }
  m.group(0,h,0,0,()=>{
    for(let j=-1;j<=1;j++){
      m.curve([[0,-.011,-.164,.041,plum],[.06*j,-.039,-.292,.065,velvet],
        [j*.086,-.123,-.482,.077,lilac],[j*.086,-.167,-.577,.046,plum],
        [j*.091,-.178,-.617,.002,velvet]],8);
    }
    m.ellipsoid(0,0,0,.239,.232,.324,velvet,13,8);
    for(const d of sides){
      for(let j=0;j<3;j++){
        const y=.078-j*.079,z=.294-.007*j;
        m.curve([[0,y,z,.016,velvet],[d*.067,y-.037,z,.024,plum],
          [d*.141,y,.228,.017,lilac],[d*.167,y+.037,.131,.003,velvet]],7);
      }
      m.group(d*.143,.023,.049,-.053*d,()=>{
        if(m.coarse)coverts(m,d);else rigid(m,'koel/coverts/'+d,q=>coverts(q,d));
      },1,.081+.512*hit,d*(.06+.938*hit+.271*Number(p.windup)));
    }
    m.group(0,.239-hit*.086,.127+hit*.142,.089*Math.sin(t*3),()=>{
      if(m.coarse)crest(m);else rigid(m,'koel/crest',crest);
      const angle=.342+.11*Math.sin(t*9)+.317*hit;
      for(const d of sides)m.group(0,-.05+.027*d,.151,0,()=>{
        m.curve([[0,0,-.013,.067,0x71b236],[0,.008,.092,.047,0xbcde2d],
          [0,-.006,.163,.026,0xffee58],[0,-.032*d,.204,.002,gold]],9);
        if(d<0)m.ellipsoid(0,.048,.072,.042,.019,.092,0xe7495e,9,6);
      },1,-d*angle);
    },1,-.066+.19*hit);
  },1,.093*hit);
}
