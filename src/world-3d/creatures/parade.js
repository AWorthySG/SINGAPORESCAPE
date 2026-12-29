import {parcel,starKite} from '../forms/toyshop.js';
import {sleigh} from '../forms/sleigh.js';
import {drummer} from '../forms/drummer.js';
import {penguin,puff} from '../forms/post.js';
import {cocoa,pandan,peppermint} from '../forms/bakery.js';
import {crumb,dancer,hollyFox,redDeer} from '../forms/confection.js';
import {choir,tinsel} from '../forms/carol.js';
import {bauble,lanternJelly} from '../forms/goldwork.js';
import {snowglobe,wreath} from '../forms/garland.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {berries} from '../forms/trimmings.js';
// Christmas parade. Keep the original confection, instrument or ornament
// as the dominant shape so silhouettes survive at the game's normal zoom.
import {contour} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import { gold, pearl, dark, eye, cheek, sides } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';
import { confectionFlier } from './frostlings.js';
import { truffle } from './truffle.js';
const red=0xcb283d, cranberry=0x92203a, pine=0x23704a, toffee=0xd8863b,
  blue=0x18427b, cream=0xfff7df;
function face(m,z,r=.054) {
  for(const d of sides) {
    eye(m,.119*d,.028,z,r);
    cheek(m,.167*d,-.039,z-.027,r*.743);
  }
  m.ellipsoid(0,-.052,z+.021,.053,.048,.016,dark,7,4);
  bead(m,0,-.074,z+.026,.025,red);
}
function gemOnSaddle(m,d){
  m.group(0,.501,-.024,0,()=>{
    const rows=[0,.043,.123,.157,.172,.191].map((x,i)=>sides.map(s=>[
      d*x,-.007*i*i,s*(.129-.006*i)]));
    vane(m,rows,blue,gold,{axis:[d,1,0],camber:.03});
    m.group(.181*d,-.09,.018,d*Math.PI/2,()=>badge(m,0,0,0,.041,gold,6));
  });
}

function horse(m,p){
  const {t,hit}=p;
  surface(m,finish.wood,()=>{
    m.group(0,.156+.033*hit,0,-1.571,()=>{
      for(const d of sides) m.curve([[-.632,.137,.173*d,.039,gold],[-.519,-.002,.173*d,.056,red],
        [0,-.096,.173*d,.059,red],[.519,-.002,.173*d,.051,gold],[.63,.126,.173*d,.044,red]],7);
      for(const d of sides){
        m.rod(.346*d,-.039,-.172,.346*d,-.039,.172,.029,cranberry,8);
        for(let j=-2;j<=2;j++)m.group(.189*j,-.098+.012*j*j,.229*d,d<0?Math.PI:0,()=>{
          badge(m,0,0,0,.029,gold,5);
        });
        m.group(0,-.093,.221*d,d<0?Math.PI:0,()=>berries(m,0,.006,0,.69));
      }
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
        m.ellipsoid(0,.491,-.019,.132,.042,.131,blue,13,5);
        m.curve([[-.084,.617,.493,.019,red],[0,.593,.538,.018,red],[.084,.617,.493,.019,red]],8);
        m.curve([[-.053,.61,.522,.006,dark],[0,.597,.536,.008,dark],[.053,.61,.522,.006,dark]],6);
        for(let j=0;j<6;j++){
          const h=.811-.049*j;
          m.curve([[0,h,.261-j*.033,.037,0xe29d49],[.021,h+.041,.153-j*.032,.054,toffee],
            [.063,h,.093-j*.019,.041,0xffcc7e],[.101,h-.059,.053-j*.023,.002,toffee]],8);
        }
        for(let j=-1;j<=1;j++)
          m.curve([[0,.427,-.243,.048,toffee],[j*.059,.447,-.412,.051,0xefad59],
            [j*.08,.321+.025*j,-.539,.035,toffee],[j*.052,.317,-.653,.004,0xf4c47c]],7);
      });
    },1,0,.181*Math.sin(t*4)-hit*.117);
  });
}

function train(m,p){
  const {t,hit}=p;
  const y=.274;
  m.group(0,y,hit*.291,0,()=>{
    m.block(0,.064,0,.462,.292,.883,red,.073);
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
    for(const d of sides){
      m.block(.096*d,.389,-.387,.127,.166,.027,gold,.011);
      m.block(.096*d,.389,-.403,.107,.143,.016,0x427e8e,.007);
      m.block(.124*d,.093,-.456,.062,.046,.067,cranberry,.011);
      m.rod(.124*d,.093,-.446,.124*d,.093,-.512,.038,gold,8);
    }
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
    m.frustum(0,.443,.241,.089,.109,.229,red,13);
    m.frustum(0,.572,.241,.126,.137,.043,gold,13);
    m.frustum(0,.597,.241,.094,.092,.011,dark,13);
    for(let j=0;j<2;j++){
      const path=Array.from({length:19},(_,i)=>{
        const a=i*.349+j*Math.PI;
        return [.102*Math.sin(a),.417+.116*i/18,.241+.102*Math.cos(a),.016,cream];
      });
      m.sweep(path,6);
    }
    for(let i=0;i<4;i++){
      const cycle=t*.757+.25*i;
      const f=cycle-Math.floor(cycle);
      const r=.067*Math.sin(Math.PI*f)**.43;
      m.ellipsoid(.043*f*Math.sin(3.531*t+i),.598+.291*f,.234-f*f*.249,r,.86*r,r,pearl,10,5);
    }
    m.group(0,.137,.414,0,()=>{
      m.rod(0,0,-.047,0,0,.038,.214,cranberry,22);
      m.rod(0,0,.038,0,0,.056,.217,gold,22);
      m.ellipsoid(0,0,.051,.191,.192,.073,0xffd878,18,9);
      m.group(0,.026,0,0,()=>face(m,.11,.046));
    });
    berries(m,0,-.056,.513,.764);
  });
}

const march={
  parade_cocoa:cocoa,parade_pandan:pandan,parade_mint:peppermint,
  parade_post:penguin,parade_puff:puff,parade_drum:drummer,
  parade_kite:starKite,parade_parcel:parcel,parade_sleigh:sleigh,
  parade_rocker:horse,parade_train:train,parade_crumb:crumb,
  parade_truffle:truffle,parade_holly:hollyFox,parade_wreath:wreath,
  parade_jelly:redDeer,parade_tinsel:tinsel,parade_bauble:bauble,
  parade_globe:snowglobe,parade_lantern:lanternJelly,parade_choir:choir,
  parade_dancer:dancer,parade_comet:(m,p)=>confectionFlier(m,p,false),
  parade_waffle:(m,p)=>confectionFlier(m,p,true),
};
export function parade(m,p){
  return march[p.key](m,p);
}
