import {vaneTip} from './vanes.js';
import { bead, badge, loop } from '../../preview-3d/models/figure.js';
import { shade, dark, pearl, gold, sides } from './shapes.js';

function cone(m,x,y,z) {
  m.block(x,y,z,.19,.039,.187,0x524651,.018);
  m.frustum(x,y+.046,z,.088,.063,.069,0xff5b19,9);
  m.frustum(x,y+.098,z,.063,.044,.041,pearl,9);
  m.frustum(x,y+.153,z,.044,.016,.077,0xff6d1a,9);
}
export function stoneDetail(m,p,c) {
  const {key}=p;
  if(key==='concrete_golem') {
    cone(m,-.056,.457,.036);
    for(const d of sides){
      cone(m,.342*d,.232,0);
      m.group(.101*d,-.016,.212,0,()=>m.box(0,0,0,.093,.399,.033,0xff7522),1,0,.642);
      m.block(.173*d,-.127,.217,.142,.107,.068,0x623e2a,.021);
      bead(m,.17*d,-.117,.251,.015,gold);
    }
  }else if(key==='gravel_greeter'||key==='mud_golem'){
    for(let i=0;i<9;i++){
      const a=i*.698,r=.231-.017*(i%2);
      const tone=key==='mud_golem'?0xc58147:i%3===2?0x87b732:0x928594;
      m.ellipsoid(.246*Math.sin(a),-.073+.128*(i%2),r*Math.cos(a),.108,.084,.092,tone,9,5);
      if(key==='gravel_greeter')bead(m,.265*Math.sin(a),.351,.149*Math.cos(a),.048,tone);
    }
  }else if(key==='sandcastle_golem') {
    for(const d of sides) {
      m.block(.262*d,.113,.148,.127,.103,.113,0xffbd62);
      for(let i=-1;i<=1;i++)bead(m,.117*d,.021+.039*i,.217,.021,0xfff4be);
    }
  }else if(/rebar|rust|kiln|saltbolt|brickclay/.test(key)){
    const brick=key==='brickclay_golem',rust=key==='rust_golem';
    for(const d of sides) {
      if(brick) {
        for(let i=0;i<3;i++)m.block(.332*d,.074-i*.059,.124,.168,.024,.042,shade(c,.61),.011);
        m.curve([[d*.144,.45,.163,.009,0x763121],[d*.173,.392,.247,.011],
          [d*.115,.367,.271,.006]],5);
      } else {
        const k=rust?0xe6852f:0xa0b3cb;
        loop(m,d*.319,.124,.142,.079,.084,.018,k,9);
        bead(m,d*.319,.124,.145,.044,0x53445f);
        for(let j=0;j<3;j++){
          if(!rust)bead(m,d*.203,.13+j*.12,.271,.017,k);
          m.rod(d*.414,.163,.087-j*.066,d*.42,.193,-.11-j*.066,.012,k,6);
        }
        if(rust) m.group(.317*d,.204,.038,0,()=>{
          m.block(0,0,0,.192,.189,.19,0xad4f21);
          m.frustum(0,0,0,.148,.148,.048,0xda7927,9);
        },1,.306,d*.817);
      }
    }
  }
}
export function guardDetail(m,p,c) {
  const {key,t}=p;
  if(key==='cursed_pirate'||key==='bronze_warrior'){
    for(let j=-1;j<=1;j++)m.curve([[0,.558,0,.054,gold],[-.076,.797-.05*j,.047*j,.061,0xee4126],
      [-.271,.833,.054*j,.051,0x9c1f35],[-.412,.711+.052*j+.036*Math.sin(t*4),-.096,.003]],8);
  }
  if(key==='drowned_sailor'||key==='cursed_pirate'){
    for(const d of sides) {
      m.curve([[d*.161,.39,.133,.041,0x693621],[d*.217,.276,.18,.066],
        [d*.27,.183,.21,.036,key==='drowned_sailor'?0x6c8d32:0x854823],[d*.193,.084,.156,.004]],7);
      for(let i=0;i<3;i++)m.rod(d*.179,-.048+.067*i,.135,d*.037,.007+.045*i,.173,.014,0xd8a152,6);
    }
    if(key==='drowned_sailor')badge(m,.23,.421,.269,.084,0xef7344,5);
  }
  if(/mortar|bronze|majapahit|temasek/.test(key))for(const d of sides){
    for(let j=0;j<4;j++) {
      const k=j%2?gold:shade(c,.731);
      m.group(d*.231,.121-j*.036,.022,0,()=>{
        m.lathe([[-.054,0,0,c],[-.047,.111,.144,k],[-.032,.102,.149,k],
          [.016,.088,.112,c],[.069,0,0,c]],10,true,true);
      },1,-.121,.37*d);
      vaneTip(m,[.16*d,.531-j*.041,.071],[.22*d,.512-j*.038,.073],
        [.297*d,.511-j*.084,-.036],[.014*d,.046,.06],k,c,[d,0,0]);
    }
    m.curve([[.141*d,.492,.209,.022,0xac652d],[.194*d,.61,.163,.047,gold],
      [.311*d,.681,.107,.006]],7);
    bead(m,.112*d,.128,.217,.029,0xd94527);
  }
  if(key==='scarecrow'){
    for(let j=0;j<16;j++)m.group(0,.518,.024,j*.393,()=>{
      m.rod(0,0,.203,0,-.066,.441,.018,j%2?0xe39932:0xffdb7c,5);
    });

  }
}
