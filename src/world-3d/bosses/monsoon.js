import {bead,loop,gem,shade,spike,sides,red,ice,brass,gold,slate,cream,pearl,pink,amethyst} from './forms.js';
import {gaze,blush,ink,tau,tuft,sculpture} from './finish.js';
import {grin} from './phantoms.js';
import {horseshoe} from './lodestone.js';

const tan=0xeeb562,steel=0x8da1b8;
function basket(m,x,y,z,r,h,k,n){
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,r*.939,r,h,0x78341e,n);
    for(let j=0;j<n;j++)m.group(0,0,0,j*tau/n,()=>{
      if(!m.coarse){
        const w=r*3.14/n;
        for(let i=-1;i<=1;i++){
          const tone=(i+j)%2?brass:tan;
          m.rod(-w,h*i*.263,r*.993,w,h*.268*i,r*.993,h*.106,tone,6);
        }
      }
      m.rod(0,-h*.5,r*.979,0,h*.5,r*1.019,h*.067,j%2?k:brass,6);
    });
    for(const d of sides)m.frustum(0,h*.461*d,0,r*1.069,r*1.061,h*.119,tan,n);
  });
}
export function mantle(m,p,drum,chip){
  const {c,k}=p;
  m.ellipsoid(0,0,-.067,.327,.32,.304,c,15,9);
  m.ellipsoid(0,.026,.044,.231,.256,.214,drum?0x634358:0xc2803d,12,7);
  if(drum){
    if(chip)return;
    for(let j=0;j<2;j++)m.curve([[.239,.211,.022,.039,gold],[.181,.129,.217,.049,j?red:brass],
      [.021,.053,.237+j*.036,.056,j?red:gold],[-.191,-.126,.213+j*.022,.043,j?red:gold]],8);
    for(const d of sides){
      m.group(d*.229,.096,-.092,0,()=>{
        m.curve([[0,.086,0,.099,red],[.093*d,-.064,-.069,.116,red],[.14*d,-.164,-.096,.079,red],
          [.19*d,-.291,-.054,.017,brass]],8);
        m.curve([[.066*d,.077,.036,.017,gold],[.177*d,-.087,.017,.018,gold],[.179*d,-.244,-.041,.009,brass]],7);
      });
    }
  }else{
    if(!chip) {
      basket(m,0,-.103,-.067,.314,.163,k,21);
      for(const d of sides) {
        m.group(d*.32,.154,.017,0,()=>{
          basket(m,0,0,0,.162,.144,k,13);
          m.ellipsoid(0,.039,0,.138,.103,.141,k,12,7);
        },1,.281,-.426*d);
        m.curve([[.267*d,.174,.096,.016,tan],[.201*d,.079,.219,.021,tan],[.078*d,.053,.261,.018,tan],
          [.006*d,.029,.266,.022,tan]],7);
        bead(m,.218*d,.073,.237,.029,red);
      }
    }
  }
}
export function snarl(m,p,drum){
  const {c,k}=p;
  for(const d of sides){
    m.ellipsoid(.231*d,drum?.046:.186,0,.096,.091,.061,c,12,7);
    m.ellipsoid(.236*d,drum?.043:.179,.043,.057,.06,.034,drum?slate:k,10,6);
    if(drum) {
      m.ellipsoid(.103*d,-.016,.16,.129,.152,.099,slate,12,7);
      loop(m,d*.291,.003,.026,.034,.061,.013,gold,11);
      bead(m,d*.291,-.064,.021,.021,red);
    }
    gaze(m,d*.103,.028,drum?.253:.238,.043,1.133,ink,.343);
    m.rod(d*.056,.069,.256,d*.154,.108,.178,.015,drum?steel:k,7);
    for(let i=0;i<3;i++){
      const u=.223-.018*i;
      tuft(m,d*u,-.131+i*.074,.076,.434,d,c,shade(c,1.315),-d*1.134);
    }
  }
  if(drum){
    m.frustum(0,.127,0,.273,.246,.056,red,15);
    m.frustum(0,.104,0,.28,.274,.013,gold,15);
    m.rod(.203,.119,-.083,.362,.161,-.139,.024,red,6);
    m.rod(.206,.126,-.084,.279,.253,-.182,.021,gold,6);
    for(let j=-1;j<=1;j++)tuft(m,j*.063,.179,-.027,.427,1,c,shade(c,1.27),-.3*j);
  }
}
export function punch(m,p,d,b,drum){
  const {c,k}=p;
  m.ellipsoid(0,0,0,b?.094:.139,.128,.12,c,12,7);
  if(b)return;
  m.ellipsoid(0,-.038,.098,.079,.061,.027,drum?slate:0xa45e36,10,7);
  for(let j=-1;j<=1;j++){
    const x=j*.066,h=.061-.024*j*j;
    m.ellipsoid(x,h,.066,.05,.063,.063,drum?c:0x8d4528,10,6);
    if(!drum)m.curve([[x,h,.086,.029,brass],[x,h+.043,.128,.024,pearl],[x,h+.016,.193,.001,cream]],6);
    else m.ellipsoid(x,h-.021,.119,.031,.043,.021,slate,8,6);
  }
  m.ellipsoid(-.097*d,-.036,.079,.041,.077,.06,c,10,6);
  if(drum){
    m.group(0,0,-.083,0,()=>{
      m.frustum(0,0,0,.138,.139,.071,brass,11);
      for(const s of sides)m.frustum(0,.031*s,0,.138,.139,.016,gold,11);
    },1,1.57);
  }
}
export function visors(m,p,shark){
  const {c,k}=p;
  for(const d of sides){
    if(shark){
      m.group(d*.157,.091,.129,.553*d,()=>{
        m.ellipsoid(0,-.004,-.011,.073,.066,.031,ink,10,6);
        m.ellipsoid(0,0,.004,.06,.055,.034,0xec5612,10,6);
        m.ellipsoid(0,-.011,.023,.047,.036,.027,gold,10,6);
        gaze(m,0,.002,.031,.034,.88,ink,.01);
      });
    }else gaze(m,d*.16,.089,.107,.046,1.04,ink,.571);
    if(shark){
      m.group(d*.143,.159,.091,d*.29,()=>{
        m.block(0,0,0,.188,.064,.107,steel,.016);
        m.block(0,.027,0,.159,.074,.117,c,.016);
      },1,0,d*.368);
    }else {
      m.curve([[d*.081,.149,.002,.028,0x3f772e],[.201*d,.133,-.043,.051,0x9bb537],
        [.307*d,.067,-.139,.03,0x5a8325],[.334*d,.027,-.232,.002,0x669727]],7);
      m.ellipsoid(.126*d,-.011,.142,.11,.093,.124,c,12,7);
      m.curve([[.05*d,.177,.019,.013,mossy],[.093*d,.227,-.016,.036,0x94ad26],
        [.161*d,.273,-.08,.002,0x6e9d29]],7);
    }
  }
}
const mossy=0x37652c;
export function bolt(m,x,y,z,d,b){
  m.group(x,y,z,d*1.396,()=>{
    m.group(0,0,.021,0,()=>{
      m.frustum(0,0,0,.122,.114,.071,steel,10);
      m.frustum(0,.051,0,.106,.111,.041,slate,10);
      m.frustum(0,.077,0,.077,.068,.024,brass,8);
      m.frustum(0,.093,0,.061,.041,.02,gold,6);
    },1,1.571);
    for(let j=0;j<7;j++)m.group(0,0,.089,0,()=>bead(m,0,.088,0,.011,steel),1,0,j*tau/7);
    if(b)bead(m,0,0,.13,.031,ink);
  });
}
export function magnet(m,p){
  m.group(0,0,0,0,()=>horseshoe(m,p.prep>.42),1.115,0,Math.PI/2);
  for(const d of sides){
    m.ellipsoid(.077*d,.123,.029,.017,.038,.038,brass,9,6);
    bead(m,.09*d,.123,.029,.023,gold);
  }
}
export function wings(m,p,d){
  for(const j of sides){
    const low=j<0;
    m.group(d*(low?.26:.306),j*.127,-.052,0,()=>{
      m.ellipsoid(0,0,0,.327,.183,.051,gold,16,9);
      m.ellipsoid(0,0,.004,.309,.17,.058,p.c,15,9);
      m.ellipsoid(-.035*d,0,.013,.256,.147,.056,low?amethyst:0x753088,14,8);
      for(let i=-1;i<=1;i++){
        m.curve([[-.29*d,0,.008,.003,pearl],[-.157*d,i*.079,.052,.012,0xde7deb],
          [.018*d,i*.127,.055,.009,pink],[.267*d,i*.069,.033,.003,gold]],6);
      }
      m.ellipsoid(.127*d,.035,.052,.076,.079,.022,gold,10,7);
      m.ellipsoid(.107*d,.058,.066,.067,.064,.017,p.c,12,7);
      for(let i=-1;i<=1;i++) {
        bead(m,(.249-.03*i*i)*d,.071*i,.044,.016,cream);
        bead(m,-.033*d,.061*i,.063,.014,i?pink:gold);
      }
      if(low){
        m.group(.219*d,-.091,0,0,()=>{
          m.frustum(0,-.099,0,.042,.018,.132,p.c,10);
          m.frustum(0,-.039,0,.029,.031,.023,gold,10);
          bead(m,0,-.014,0,.026,gold);
        },1,0,d*.483);
      }
    },low?.791:1.026,0,j*.536*d);
  }
}
export function plumes(m,d){
  m.curve([[.104*d,.136,.106,.031,brass],[.181*d,.311,.07,.029,gold],
    [.26*d,.402,.03,.019,tan],[.36*d,.458,.01,.002,gold]],7);
  for(let i=0;i<8;i++){
    const u=i/8,x=.128+.189*u,y=.221+.211*u,z=.1-.079*u;
    for(const j of sides)m.rod(x*d,y,z,(x+.034*j)*d,y+.043-j*.016,z-.029,.009,0xffbd67,6);
  }
}
export function crest(m,p,chip){
  const {c,k}=p;
  for(let j=-4;j<=4;j++){
    if(chip&&j>=1&&j<=3)continue;
    const height=.621-.015*j*j;
    m.group(0,0,0,0,()=>{
      m.ellipsoid(0,height*.5,0,.14,height*.544,.106,amethyst,13,8);
      m.ellipsoid(0,height*.512,.054,.112,height*.474,.094,j%2?0xb66ad3:0xcd89e1,13,8);
      m.curve([[0,.184,.137,.017,gold],[0,height*.693,.159,.014,gold],
        [0,height*.929,.096,.011,cream],[0,height*1.026,.041,.013,gold]],6);
      const w=height*.758;
      m.curve([[-.091,w-.046,.133,.014,gold],[0,w,.145,.023,gold],[.091,w-.046,.133,.014,gold]],7);
      bead(m,0,w-.026,.152,.029,pearl);
    },1,0,j*.321);
  }
  if(!chip){
    for(const d of sides)m.curve([[.246*d,.372,.061,.041,brass],
      [.33*d,.407,.117,.028,gold],[.373*d,.529,.106,.003,cream]],7);
    for(let j=-2;j<=2;j++)m.group(0,.453,.161,0,()=>{
      m.ellipsoid(0,.121,0,.065,.129,.041,pearl,10,7);
      m.ellipsoid(0,.117,.018,.053,.119,.033,k,10,7);
    },1,0,j*.476);
  }
}
export function fringe(m,c,j,b){
  m.ellipsoid(0,.003,.251,.132,.066,.196,c,12,7);
  m.ellipsoid(0,.027,.256,.111,.062,.183,j%2?amethyst:0xd288df,11,6);
  m.curve([[-.091,.044,.429,.019,cream],[0,.089,.439,.017,cream],[.091,.044,.429,.019,cream]],7);
  m.curve([[-.091,-.03,.426,.012,gold],[0,.011,.451,.014,gold],[.091,-.03,.426,.012,gold]],7);
  if(!b) {
    m.rod(0,.012,.447,0,-.072,.46,.011,gold,6);
    bead(m,0,-.086,.461,.039,pearl);
    bead(m,-.013,-.073,.495,.011,cream);
  }
}
export function petal(m,c){
  m.curve([[0,-.076,0,.112,c],[0,.016,.102,.188,red],[0,.005,.244,.168,c],[0,-.066,.33,.124,c],
    [0,-.164,.373,.02,0xe58361]],11);
  m.curve([[0,-.146,.187,.074,0x8b2733],[0,-.159,.236,.079,0x7c1921],[0,-.167,.326,.022,brass]],9);
  for(let j=-1;j<=1;j++)for(let n=0;n<4;n++){
    const x=j*.094+(n%2)*.016;
    const z=.047+n*.086;
    const h=.211-.036*j*j-.011*n*n;
    m.ellipsoid(x,h,z,.018+(n%3)*.007,.022,.024,0xffddaf,8,5);
  }
  for(const d of sides)for(let i=0;i<3;i++)bead(m,.156*d,.105-.026*i,.083+.062*i,.016,pearl);
}
