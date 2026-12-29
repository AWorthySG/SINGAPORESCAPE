import {rainLeaf,lotusReeds} from '../forms/bog.js';
import {bogGrowth} from '../forms/haunts.js';
import {bead,rigid,sides,tau} from '../../preview-3d/models/figure.js';
import {streamer} from './vapours.js';
import {blossom} from '../field/details.js';

const jade=0x8bd5ac,mint=0xc2ebbc,spot=0x599778,hair=0x142239,shine=0x3a5063,ink=0x1d112a;
const cloth=0xbe3933,petal=0xffde83;
function snarl(m){
  m.lathe([[-.183,.002,.002,spot],[-.159,.116,.128,spot,.04],[-.067,.191,.168,jade,.013],
    [.061,.221,.197,jade],[.111,.193,.169,jade],[.229,.051,.062,spot]],15,true);
  m.ellipsoid(0,-.083,.064,.172,.112,.14,mint,12,7);
  for(const d of sides){
    m.group(.094*d,.011,.166,d*.297,()=>{
      m.ellipsoid(0,0,0,.07,.081,.047,hair,11,7);
      m.ellipsoid(0,.002,.021,.055,.063,.04,0x9bfbff,10,6);
      m.ellipsoid(-.004,.008,.044,.04,.047,.022,0xfafff6,8,5);
      m.curve([[-.071*d,.034,.04,.012,hair],[-.047*d,.042,.054,.017,hair],
        [.033*d,.079,.041,.023,hair],[.08*d,.121,-.013,.003,hair]],7);
    });
    m.ellipsoid(.019*d,-.07,.201,.009,.013,.007,hair,6,4);
    if(!m.coarse){
      m.ellipsoid(.048*d,.114,.161,.014,.031,.011,spot,7,4);
      m.ellipsoid(.161*d,-.051,.12,.011,.023,.015,spot,7,4);
    }
  }
  m.ellipsoid(0,-.129,.183,.095,.056,.026,ink,12,7);
  m.ellipsoid(0,-.145,.201,.062,.03,.013,0x911f46,9,5);
  for(const d of sides){
    m.frustum(d*.054,-.105,.211,.003,.015,.042,0xffefcb,7);
    m.frustum(.036*d,-.157,.212,.016,.004,.035,0xffefcb,6);
  }
  m.ellipsoid(0,.12,-.07,.252,.168,.202,hair,14,8);
  for(const d of sides)m.curve([[.037*d,.14,.13,.031,hair],[.099*d,.203,.102,.069,shine],
    [.178*d,.147,.102,.064,hair],[.214*d,.046,.102,.041,hair],
    [.191*d,-.082,.143,.029,shine],[.218*d,-.166,.112,.014,hair],[.246*d,-.147,.094,.001,hair]],8);
  m.curve([[.088,.23,-.098,.021,spot],[.029,.287,.033,.014,0x9db21e],[-.126,.232,.103,.015,0x90b02e],
    [-.203,.164,.156,.017,0xa3c42a],[-.234,.029,.157,.009,0x528533]],6);
  for(let j=0;j<5;j++){
    const x=-.196+.061*j,h=.173+.039*j-.016*(j-2)**2;
    m.curve([[x,h,.098,.012,spot],[x-.04,h+.043,.142,.033,0x8fbe23],
      [x-.117,h+.03,.128,.019,0xbadc31],[x-.155,h-.016,.121,.001,0x91bc1e]],7);
    if(j<3)m.curve([[x,h,.133,.009,spot],[x-.016,h-.039,.183,.029,0xacd526],
      [x-.057,h-.105,.165,.001,0x659117]],7);
  }
}
function sarong(m){
  m.ellipsoid(0,0,0,.171,.132,.163,cloth,12,7);
  for(let i=0;i<9;i++){
    m.group(0,0,0,tau*i/9,()=>{
      const hem=-.138-.024*(i%3);
      m.curve([[0,.086,.091,.047,cloth],[0,-.004,.127,.079,i%2?0xe45e3d:cloth],
        [.014,hem*.55,.136,.058,cloth],[.044,hem,.189,.002,0x8b2431]],8);
      if(i%2===0)blossom(m,.007,-.064,.208,.051,petal,0xff6f23);
    });
  }
  m.frustum(0,.049,0,.186,.173,.058,0xea734a,11);
  bead(m,-.15,.028,.132,.049,0xf6703f);
  for(const d of sides)m.curve([[-.14,.026,.136,.023,cloth],[-.211,.037*d,.168,.054,0xd34629],
    [-.321,.129*d,.141,.004,0xffb975]],7);
}
function fringe(m,d,t){
  for(let i=0;i<(m.coarse?2:4);i++){
    const a=.044*Math.sin(3.3*t+i+d),x=d*(.203-.047*i),z=.036-.084*i;
    m.curve([[.051*d,.211,-.07,.041,hair],[x,.142,z,.066,hair],
      [x+.071*d,.026,z-.087,.053,shine],[x-.022*d,-.099,z-.181,.061,hair],
      [x+d*(.082+a),-.214,z-.229,.044,hair],[x+d*(.093+a),-.282,z-.331,.026,shine],
      [x+.022*d,-.358+a,z-.462,.002,hair]],8);
  }
}
export function blackwater(m,p){
  const {hit,step,t}=p;
  const bloom=p.form?.id==='wildform_elder_blackwater_ghoul';
  const rain=p.form?.id==='wildform_ancient_blackwater_ghoul';
  const bend=p.windup?.059:0,anchor=.377+.024*Math.abs(step)+.017*Math.sin(3*t)-bend;
  const h=anchor+.204-bend*.221+hit*.072;
  const reach=.063+hit*.204;
  for(const d of sides){
    const z=d*step*.126,y=.058+Math.max(0,d*step)*.071;
    m.curve([[.119*d,anchor,-.109,.072,jade],[.166*d,.221,.056+z,.076,jade],
      [d*.207,y+.041,-.112+z,.047,spot],[d*.211,y,-.101+z,.058,jade]],8);
    m.ellipsoid(.208*d,y,-.061+z,.084,.054,.127,jade,9,5);
    if(!m.coarse)for(let i=-1;i<=1;i++)bead(m,.204*d+i*.043,y-.009,.037+z,.034,mint);
  }
  m.curve([[0,anchor-.038,-.11,.137,jade],[0,anchor+.142,-.17,.14,spot],
    [0,h+.066,reach-.103,.149,jade],[0,h+.09,reach+.096,.063,jade]],11);
  m.group(0,anchor,-.109,0,()=>m.coarse?sarong(m):rigid(m,'blackwater/wrap',sarong),1,.081,.049*step);
  m.group(0,h+.128,reach+.061,-.096,()=>{
    if(bloom)lotusReeds(m,p,hair);
    else bogGrowth(m,p,hair);
    for(const d of sides){
      fringe(m,d,t);
      streamer(m,p,[[d*.086,.19,.018,.057],[d*.194,.125,.017,.066],
        [d*.24,-.026,-.073,.048],[d*.266,-.092,-.293,.052],
        [d*.33,-.208,-.421,.021],[d*.397,-.169,-.567,.001]],hair,shine,d);
    }
    if(m.coarse)snarl(m);else rigid(m,'blackwater/snarl',snarl);
  },1,.117-.209*hit,.053*step);
  for(const d of sides){
    const hold=rain&&d<0;
    const u=Math.sin(t*3+d)*.037;
    const handY=h-.252+hit*.163+u+(hold?.251-.084*hit:bloom&&d>0?.139:0);
    const z=reach+.297+hit*.159+d*.031;
    if(hold)rainLeaf(m,p,d*.273,handY,z+.054);
    m.curve([[d*.121,h+.006,reach-.118,.051,jade],[d*.214,h+.013,reach-.058,.074,mint],
      [d*.267,h-.192+hit*.09+(hold?.119:0),reach+.042,.054,jade],[d*.265,handY+.066,z-.157,.057,jade],
      [d*.273,handY,z,.038,mint]],8);
    if(!m.coarse)for(let j=0;j<3;j++)bead(m,(.274+j*.011)*d,h-.014-j*.044+hit*.036,reach-.041+.026*j,.014,spot);
    if(hold){
      // Wrap three fingers and an opposing thumb around the stalk.
      const x=.273*d;
      m.ellipsoid(x,handY,z,.069,.078,.064,jade,10,6);
      for(let j=-1;j<=1;j++){
        const y=handY+.042*j;
        m.curve([[x-.043,y,z,.024,jade],[x-.052,y,z+.047,.024,mint],
          [x-.024,y-.005,z+.088,.022,jade],[x+.021,y-.009,z+.091,.02,spot],
          [x+.039,y-.011,z+.066,.009,hair]],7);
      }
      m.curve([[x+.053,handY+.022,z,.029,spot],[x+.069,handY+.044,z+.052,.026,jade],
        [x+.011,handY+.064,z+.083,.014,mint]],7);
      continue;
    }
    m.ellipsoid(.278*d,handY,z,.077,.044,.069,jade,9,5);
    for(let j=-1;j<=1;j++){
      const x=.277*d+.045*j;
      m.curve([[x,handY,z+.013,.023,jade],[x+.032*j,handY-.017,z+.089,.019,mint],
        [x+.041*j,handY-.094,z+.117,.014,spot],[x+.023*j,handY-.143,z+.084,.001,hair]],7);
    }
  }
}
