import {sides,shade,gold} from './shapes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';
import {vaneTip} from './vanes.js';
import {blade} from './foliage.js';
import {streamer} from './vapours.js';
import {crag} from './masonry.js';

const leaf=0x4c8629,leather=0x663223,ivory=0xf7c27c,core=0xa969fb;
function vial(m,p,d){
  const {habitat,stage,reach=1}=p.form||{};
  if(d<0&&stage!=='ancient')return;
  const tint=d<0?0xd0474c:habitat?0x22936e:0x87ad31;
  m.group(0,.034,.074,0,()=>{
    m.lathe([[-.123,.019,.027,leather],[-.105,.071,.069,0x466126],
      [-.046,.102,.101,tint],[.047,.086,.094,shade(tint,1.193)],[.069,.061,.064,tint],
      [.096,.042,.041,ivory],[.141,.046,.043,ivory],[.151,.058,.051,gold],
      [.177,.044,.042,leather],[.2,.038,.039,0x9e5732],[.202,0,0,gold]],11,true);
    if(stage||habitat){
      m.frustum(0,.114,0,.051,.052,.034,leather,9);
      m.curve([[0,.108,.039,.011,leather],[.038,.103,.06,.011,leather],[.053,-.016,.104,.006,gold]],6);
      bead(m,.054,-.012,.107,.029,0xc7313b);
    }
  },.54+.46*reach,.23*p.hit,-d*.127);
}
function crown(m,p,c){
  const root=p.key==='jembalang',rust=p.key==='jenglot',vial=p.key==='polong';
  const {stage,rays=3,mane=1,reach=1,fan=1,habitat}=p.form||{};
  const elder=stage==='elder',ancient=stage==='ancient';
  if(root||rust){
    const n=stage?Math.min(9,rays+1):5;
    for(let i=0;i<n;i++){
      const a=(i/(n-1)-.5)*4.91,x=.243*Math.sin(a),z=-.196*Math.cos(a);
      const dark=rust?0x4d2520:0x833b1c;
      m.curve([[x*.472,.151,z-.042,.082,c],[x,.141,z-.063,.099,c],[x*1.287,-.11,z-.096,.071,dark],
        [x*1.355*fan,-.371*reach,z-.143,.033,dark],[x*1.413,-.478*reach,z-.109,.002,elder?ivory:leather]],8);
    }
  }
  if(root)for(const d of sides){
    const h=(elder?.211:.294)*mane;
    m.curve([[d*.134,.106,-.031,.053,leather],[d*.188,.183,-.044,.047,c],
      [d*.201,h,-.063,.021,leather],[d*.265,h+.067,-.096,.009,leaf]],7);
    for(let i=0;i<rays;i++){
      m.group(.238*d,h+.036,-.078,2.38*i+d,
        ()=>blade(m,.167+.023*(i%3),.069,.736,i%2?leaf:0x94b236,.013,true),1,-.63+.037*i);
    }
  }
  if(rust){
    for(let i=-3;i<=3;i++){
      const x=.072*i;
      m.curve([[x*.36,.196,-.041,.052,leather],[x,.167-.011*i*i,.133-.022*i*i,.062,0x442535],
        [x-.023,.137-.019*i*i,.203-.012*i*i,.048,c],[x-.057,.089-.034*i*i,.237-.027*i*i,.006,elder?ivory:leather]],7);
    }
    if(stage||habitat)for(const d of sides){
      m.group(.184*d,.153,.019,0,()=>{
        for(let j=0;j<(ancient?4:1);j++)vaneTip(m,[0,0,0],[.063*d,.153,-.021],
          [d*(.084+.061*j),.254-.053*j,-.11],[.044,.006,.033],c,ivory);
      });
    }
  }
  if(vial&&(stage||habitat)){
    for(const d of sides){
      m.group(.274*d,.082,.032,0,()=>{
        const rim=ancient?gold:0xdc832d;
        m.curve([[0,0,0,.016,rim],[.052*d,.021,.071,.019,rim],
          [.084*d,-.041,.092,.013,rim],[.061*d,-.117,.09,.015,rim],
          [.021*d,-.099,.071,.011,rim],[0,0,0,.01,rim]],7);
        bead(m,.062*d,-.117,.096,.031,ancient?core:0x8ac148);
      });
      if(ancient||habitat)for(let j=0;j<(ancient?3:1);j++)vaneTip(m,
        [.104*d,.112,-.031],[.184*d,.247,-.083],[d*(.249+.057*j),.344-.043*j,-.184],
        [.061,.017,.021],c,ivory);
    }
  }
  if(!rust&&!root&&!vial){
    const tint=elder?shade(c,1.473):c;
    const n=elder?3:stage||habitat?Math.min(5,rays):1;
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*.073;
      m.curve([[x,.149,.051,.064,tint],[x-.044,.217,.021,.067,tint],
        [x-.021,.248*mane,-.022,.039,c],[x+.077,(elder?.291:.365)*mane-.047*Math.abs(j-(n-1)*.5),-.108,.002,ancient?core:tint]],8);
    }
  }
}
export function familiar(m,p,c,draw){
  const flask=p.key==='polong',rust=p.key==='jenglot',root=p.key==='jembalang';
  const {stage,reach=1,rays=3,fan=1,habitat}=p.form||{};
  draw(m,{...p,key:'toyol',unarmed:true,c,k:shade(c,1.43),
    headTrim:()=>crown(m,p,c),
    handTrim:flask?d=>vial(m,p,d):undefined,
    bodyTrim:()=>{
      if(flask){
        const x=.463*fan;
        m.curve([[0,-.136,-.152,.029,c],[.197,-.203,-.323,.031,c],
          [x,-.107,-.322,.031,c],[x+.026,.089,-.211,.021,c]],7);
        m.sweep([[x+.026,.089,-.211,.011,c],[x,.156,-.231,.079,c],[x-.103,.239,-.267,.004,c]],6);
        if(stage||habitat)for(const d of sides)streamer(m,p,[[.081*d,.162,-.081,.044],
          [.174*d,.131,-.19,.041],[.239*d,.194,-.269,.044],[.318*d,.293,-.294,.002]],c,0xfb918f,d);
      }else if(rust||root){
        const n=rust?10:6;
        for(let i=0;i<n;i++)m.group(0,-.069,0,i*6.283/n,
          ()=>blade(m,.329,.109,.081,i%2?root?leaf:leather:root?0x75aa3b:c,.014),1,.644);
      }else{
        m.group(-.193,.019,-.136,0,()=>{
          m.lathe([[-.239,.041,.047,leather],[-.171,.154,.129,leather],[-.044,.202,.161,0x985830],
            [.127,.144,.124,0xae6a42],[.151,.123,.134,gold],[.192,.163,.15,leather],
            [.18,.117,.099,leather],[.154,0,0,leather]],10,true);
          for(let i=0;i<rays;i++){
            const a=i*2.399;
            crag(m,.092*Math.sin(a),.168+.019*i,.069*Math.cos(a),.051,.082*reach,.053,core,a);
          }
        });
        badge(m,0,-.018,.185,.073,gold);
      }
    }});
}
