import {drummer} from '../forms/drummer.js';
import {penguin,puff} from '../forms/post.js';
import {cocoa,pandan,peppermint} from '../forms/bakery.js';
import {crumb,dancer,hollyFox,redDeer} from '../forms/confection.js';
import {choir,tinsel} from '../forms/carol.js';
import {bauble,lanternJelly} from '../forms/goldwork.js';
import {snowglobe,wreath} from '../forms/garland.js';
import {bow,berries} from '../forms/trimmings.js';
// Christmas parade. Keep the original confection, instrument or ornament
// as the dominant shape so silhouettes survive at the game's normal zoom.
import {contour} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import { gold, pearl, dark, eye, cheek, shade, wing, sides } from './shapes.js';
import { bead, badge, loop } from '../../preview-3d/models/figure.js';
import { confectionFlier } from './frostlings.js';
import { truffle } from './truffle.js';
const red=0xcb283d, cranberry=0x92203a, pine=0x23704a, leafC=0x54a234, toffee=0xd8863b,
  blue=0x18427b, pink=0xfc88ad, cream=0xfff7df, icing=0xfffafa;
function face(m,z,r=.054) {
  for(const d of sides) {
    eye(m,.119*d,.028,z,r);
    cheek(m,.167*d,-.039,z-.027,r*.743);
  }
  m.ellipsoid(0,-.052,z+.021,.053,.048,.016,dark,7,4);
  bead(m,0,-.074,z+.026,.025,red);
}
function festiveFauna(m,p) {
  const {key}=p;
  switch(key) {
    case 'parade_crumb':return crumb(m,p);
    case 'parade_truffle':
      truffle(m,p);
      break;
    case 'parade_holly':return hollyFox(m,p);
    case 'parade_waffle':
      confectionFlier(m,p,true);
      break;
    case 'parade_wreath':return wreath(m,p);
    case 'parade_jelly':return redDeer(m,p);
    case 'parade_tinsel':return tinsel(m,p);
    case 'parade_bauble':return bauble(m,p);
    case 'parade_globe':return snowglobe(m,p);
    case 'parade_lantern':return lanternJelly(m,p);
    case 'parade_choir':return choir(m,p);
    case 'parade_comet':
      confectionFlier(m,p,false);
      break;
    case 'parade_dancer':
      dancer(m,p);
      break;
  }
}

function gemOnSaddle(m,d){
  m.group(0,.501,-.024,0,()=>{
    const rows=[0,.043,.123,.157,.172,.191].map((x,i)=>sides.map(s=>[
      d*x,-.007*i*i,s*(.129-.006*i)]));
    vane(m,rows,blue,gold,{axis:[d,1,0],camber:.03});
    m.group(.181*d,-.09,.018,d*Math.PI/2,()=>badge(m,0,0,0,.041,gold,6));
  });
}

function toys(m,p) {
  const {t,step,hit,key}=p;
  if(key==='parade_kite') {
    const h=.651+.089*Math.sin(t*5)-hit*.061;
    const w=.076*Math.sin(t*5.711);
    const ribbon=[[0,h,0],[-.084,.532,-.051],[-.167,.413,-.131],[-.136+w,.249,-.24],
      [-.239+w,.161,-.337],[-.283,.059,-.398],[-.444+w,.088,-.561]];
    vane(m,ribbon.map(([x,y,z])=>sides.map(d=>[x+d*.042,y,z-d*.023])),red,cranberry);
    bow(m,-.203,.227,-.255,pine);
    m.group(0,h,.061+hit*.221,0,()=>{
      for(let i=0;i<5;i++){
        const a=1.25664*i;
        m.group(0,0,0,0,()=>{
          const base=[0,0,.093],tip=[0,.537,-.018];
          for(const d of sides){
            const edge=[d*.147,.192,.018];
            m.tri(base,edge,tip,d>0?gold:0xffea7a);
            m.tri([0,0,-.049],edge,tip,d>0?red:cranberry);
            m.rod(...tip,...edge,.013,red,6);
            for(let j=0;j<3;j++)bead(m,.067*d*(1-.31*j),.239+.083*j,.059-.019*j,.017,cream);
          }
          m.tri(base,[.147,.192,.018],[.246,.08,.018],0xffb23a);
          m.tri([0,0,-.049],[.147,.192,.018],[.246,.08,.018],cranberry);
        },1,0,a);
      }
      m.ellipsoid(0,0,.072,.211,.189,.102,0xffda54,12,7);
      face(m,.146,.043);
    },1,-.341,.24*Math.cos(t*4));
    return;
  }
  if(key==='parade_parcel') {
    for (const d of sides) {
      m.ellipsoid(.192*d,.099+d*.074*step,.071+.134*d*step,.117,.097,.149,red,7,4);
      m.frustum(.192*d,.164+d*.074*step,.054+.134*d*step,.095,.099,.071,cream,8);
    }
    m.group(0,.419+Math.abs(step)*.054,hit*.183,0,()=>{
      m.block(0,0,0,.628,.474,.519,red,.061);
      m.block(0,.204,0,.697,.137,.564,cranberry,.026);
      m.box(0,.012,0,.093,.538,.569,gold);
      m.box(0,.014,0,.699,.54,.085,gold);
      for(const d of sides){
        const folds=[[[0,.309,.014],[.104*d,.377,.042],[.228*d,.482,.003],
          [.299*d,.452,-.017],[.264*d,.384,-.043],[.157*d,.352,-.053],[0,.306,-.061]],
          [[0,.314,.038],[.069*d,.291,.142],[.139*d,.289,.239],[.186*d,.248,.304],[.19*d,.122,.306]]];
        for(const fold of folds){
          const band=fold.map(([x,y,z],i)=>sides.map(v=>[x+(fold.length<6?.051:.008)*v,y-.013*v,z+(fold.length<6?.011:.074)*v]));
          vane(m,band,gold,0xffec7a,{axis:[0,1,0],camber:.024});
        }
        for(let j=-1;j<=1;j++)badge(m,d*.233,-.022+.106*j,.264,.029,j?0xffae4c:cream,4);
      }
      m.block(0,.332,0,.104,.092,.177,toffee,.017);
      face(m,.274);
    },1,.334*hit,.126*step);
    return;
  }
  if (key==='parade_rocker') {
    m.group(0,.169,0,0,()=>{
      for(const d of sides) m.curve([[-.632,.137,.173*d,.031,gold],[-.519,-.002,.173*d,.048,red],
        [0,-.096,.173*d,.059,red],[.519,-.002,.173*d,.051,gold],[.63,.126,.173*d,.044,red]],7);
      m.group(0,0,0,1.571,()=>{
        contour(m,[[-.372,0,.391,.391],[-.298,.114,.28,.496],
          [-.221,.157,.237,.554],[-.071,.148,.246,.499],[.07,.146,.231,.497],
          [.228,.159,.237,.562],[.291,.121,.296,.534],[.327,0,.419,.419]],
          cream,{n:14,belly:pearl});
        for(const d of sides)for(const j of sides){
          const f=.346*j;
          m.curve([[.104*d,.373,.216*j,.069,cream],[.147*d,.259,.289*j,.058,cream],
            [.167*d,.17,.302*j-.017,.035,pearl],[.174*d,.057,f,.038,toffee],
            [.175*d,.005,f,.042,cranberry]],8);
          m.block(.174*d,.019,f,.104,.083,.123,toffee,.017);
        }
        m.lathe([[.336,0,0,cream,.184],[.417,.133,.153,cream,.17],
          [.572,.112,.121,pearl,.195],[.677,.091,.102,cream,.271],
          [.773,.069,.081,cream,.31],[.789,0,0,cream,.346]],13,true,true);
        contour(m,[[.14,0,.722,.722],[.229,.121,.629,.832],
          [.313,.12,.604,.85],[.407,.087,.61,.78],[.492,.095,.576,.698],
          [.536,.077,.593,.672],[.553,0,.632,.632]],cream,{n:14,belly:pearl});
        for(const d of sides){
          eye(m,.113*d,.721,.367,.029);
          m.ellipsoid(d*.067,.651,.519,.019,.012,.013,toffee,7,4);
          vaneTip(m,[.072*d,.792,.246],[.107*d,.862,.211],[d*.102,.954,.182],
            [.033*d,.008,.013],cream,toffee);
          m.curve([[.075*d,.782,.328,.012,red],[.126*d,.723,.321,.018,red],
            [.124*d,.637,.359,.014,red],[.093*d,.584,.499,.013,red]],6);
          m.curve([[.101*d,.629,.451,.01,toffee],[.174*d,.507,.275,.012,red],
            [.124*d,.512,.059,.009,toffee]],5);
          gemOnSaddle(m,d);
        }
        for(let j=0;j<6;j++){
          const h=.811-.049*j;
          m.curve([[0,h,.261-j*.033,.037,0xe29d49],[.021,h+.041,.153-j*.032,.054,toffee],
            [.063,h,.093-j*.019,.041,0xffcc7e],[.101,h-.059,.053-j*.023,.002,toffee]],8);
        }
        for(let j=-1;j<=1;j++)
          m.curve([[0,.427,-.243,.048,toffee],[j*.059,.447,-.412,.051,0xefad59],
            [j*.08,.321+.025*j,-.539,.035,toffee],[j*.052,.317,-.653,.004,0xf4c47c]],7);
      });
    },1,0,.203*Math.sin(t*4)-hit*.14);
    return;
  }
  const train=key==='parade_train', y=train?.306:.316+.087*Math.sin(t*5);
  m.group(0,y,hit*.291,0,()=>{
    m.block(0,.064,0,.462,.292,.883,red,.073);
    if(train) {
      for(const d of sides) {
        m.group(.239*d,-.129,.017,d*1.571,()=>{
          const phase=t*5*d;
          for(let i=-1;i<=1;i++)m.group(i*.282,0,0,0,()=>{
            m.group(0,0,0,0,()=>{
              m.lathe([[-.044,0,0,dark],[-.042,.13,.13,dark],[-.031,.145,.145,red],
                [.029,.145,.145,cranberry],[.047,.126,.126,gold],[.049,.105,.105,0x612435],
                [.048,0,0,0x612435]],16,true);
            },1,1.57);
            for(let j=0;j<4;j++)m.group(0,0,.054,0,()=>m.rod(-.111,0,0,.11,0,0,.009,red,5),1,0,j*.7854);
            bead(m,0,0,.064,.041,gold);
            bead(m,.058,0,.088,.027,toffee);
          },1,0,phase);
          const a=.058*Math.cos(phase),b=.058*Math.sin(phase);
          m.rod(-.282+a,b,.089,.282+a,b,.089,.021,gold,7);
        });
      }
      m.block(0,.341,-.251,.42,.426,.273,pine);
      m.group(0,.192,.12,0,()=>{
        m.frustum(0,0,0,.185,.19,.568,cranberry,12);
        for(const u of sides)m.frustum(0,.161*u,0,.201,.201,.039,gold,12);
      },1,1.571);
      for(const d of sides)m.block(.127*d,.376,-.113,.125,.166,.046,0x96c8de);
      m.group(0,.524,-.247,0,()=>{
        const rows=[];
        for(let i=-4;i<=4;i++)rows.push(sides.map(d=>[i*.064,.092-.006*i*i,d*.188]));
        vane(m,rows,pine,gold,{camber:.026,axis:[0,1,0]});
      });
      for(const d of sides){
        m.block(.21*d,.376,-.251,.029,.217,.201,gold,.012);
        m.block(.226*d,.379,-.251,.027,.183,.166,0x41708c,.011);
        m.group(.212*d,.195,-.245,1.571*d,()=>badge(m,0,0,.019,.058,gold,6));
      }
      for(let j=-3;j<=3;j++)m.rod(j*.047,-.051,.446,j*.076,-.222,.564,.017,gold,6);
      m.rod(-.249,-.226,.564,.249,-.226,.564,.024,cranberry,8);
      m.frustum(0,.384,.241,.069,.107,.317,red,8);
      m.frustum(0,.547,.241,.137,.146,.051,gold,8);
      for(let i=0;i<3;i++) bead(m,0,.602+.074*i,.226-.066*i,.041+.019*i,pearl);
    } else {
      for(const d of sides)m.group(.171*d,.184,.06,0,()=>{
        for(let i=0;i<7;i++){
          const u=i/6;
          vaneTip(m,[0,0,.017-u*.173],[d*(.152+.057*u),.147-.094*u,-.176*u],
            [d*(.296+.146*u),.391-.417*u,-.477*u],[.024*d,.043,.068],cream,0xb2cdf9,[0,.7,.7]);
        }
      },1,0,d*(.414+.391*Math.sin(t*8)));
      for(const d of sides){
        m.group(.206*d,.146,0,1.571*d,()=>{
          vane(m,[[[-.423,-.084,0],[-.466,.166,0]],[[-.33,-.147,.012],[-.36,.204,.016]],
            [[-.083,-.161,.017],[-.096,.076,.017]],[[.241,-.131,.006],[.302,.196,.016]],
            [[.417,-.021,0],[.421,.289,0]]],red,gold);
        });
      }
      m.block(0,.313,-.164,.314,.273,.281,pine,.016);
      m.box(0,.327,-.164,.054,.312,.293,gold);
      bow(m,0,.446,-.022);
      for(const d of sides) m.sweep([[.188*d,-.164,-.395,.035,gold],[.188*d,-.167,.371,.038,gold],
        [.188*d,-.111,.496,.036,gold],[.188*d,-.034,.428,.021,gold]],6);
    }
    m.group(0,.093,.403,0,()=>{
      m.ellipsoid(0,0,0,.226,.224,.109,gold,10,6);
      face(m,.096,.043);
    });
    if(train) berries(m,0,-.053,.516);
  });
}
export function parade(m,p) {
  if(p.key==='parade_cocoa')return cocoa(m,p);
  if(p.key==='parade_pandan')return pandan(m,p);
  if(p.key==='parade_mint')return peppermint(m,p);
  if(p.key==='parade_post')return penguin(m,p);
  if(p.key==='parade_puff')return puff(m,p);
  if(p.key==='parade_drum')return drummer(m,p);
  if(/_rocker|_kite|_sleigh|_train|_parcel/.test(p.key)) return toys(m,p);
  festiveFauna(m,p);
}
