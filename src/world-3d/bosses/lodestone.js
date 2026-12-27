// Wide red enamel and a silver contact at each pole. The robot carries
// the horseshoe on an articulated wrist. The shark bites down on the bend.
import {bead,sides,brass,shade,red,ice,gold,cream,slate} from './forms.js';
import {ink} from './finish.js';
const chrome=0xbfc5d3,blue=0x415180;

export function horseshoe(m,charged=false) {
  const rows=[];
  for(let j=0;j<=12;j++){
    const a=j*Math.PI/12;
    rows.push([.118*Math.cos(a),0,-.122*Math.sin(a),.077,0xe52f38]);
  }
  m.sweep(rows,8);
  for(const d of sides) {
    m.block(.118*d,0,.054,.147,.144,.128,0xdc2e36,.019);
    m.block(.118*d,0,.158,.149,.149,.092,charged?ice:chrome,.017);
    m.block(.118*d,0,.204,.111,.112,.009,charged?cream:0xe1d5c4,.006);
    if(!m.coarse){
      m.curve([[.009*d,.071,-.127,.003,0xf35955],[.077*d,.074,-.092,.006,0xff9282],
        [.117*d,.076,-.021,.003,0xff7667],[.118*d,.073,.084,.001,red]],5);
      m.block(.118*d,.074,.122,.107,.004,.013,cream,.002);
    }
    if(charged)bead(m,.118*d,0,.218,.038,ice);
  }
}

export function gaussPlate(m,d,c){
  m.ellipsoid(.03*d,.003,.063,.214,.179,.198,shade(c,1.172),14,9);
  m.group(0,0,0,0,()=>{
    m.frustum(.081*d,.153,-.05,.097,.094,.05,gold,11);
    m.frustum(.081*d,.211,-.05,.057,.059,.129,ink,10);
    m.frustum(.081*d,.238,-.05,.061,.061,.019,slate,10);
    m.frustum(.081*d,.287,-.05,.091,.091,.072,chrome,6);
    m.frustum(.081*d,.329,-.05,.09,.071,.022,0xe7daca,6);
    m.frustum(.081*d,.343,-.05,.069,.067,.008,0x8992af,6);
  },1,-.216,-d*.118);
  for(let j=0;j<3;j++) {
    const a=(j-1)*.918*d;
    m.group(.037*d,.031,.06,a,()=>{
      m.group(0,0,.183,0,()=>{
        m.frustum(0,0,0,.061,.057,.03,blue,10);
        m.frustum(0,.027,0,.047,.046,.034,chrome,6);
        m.frustum(0,.051,0,.046,.028,.018,cream,6);
      },1,1.571);
    });
  }
  if(!m.coarse)m.curve([[d*.015,.161,.161,.003,chrome],[d*.117,.126,.177,.009,chrome],
    [d*.204,.045,.166,.007,chrome],[d*.236,-.031,.097,.002,blue]],7);
}

export function maskPlate(m,c) {
  m.block(0,.111,.083,.197,.119,.173,shade(c,1.196),.034);
  for(const d of sides) {
    m.group(.211*d,.019,.009,d*1.571,()=>{
      m.ellipsoid(0,0,0,.095,.091,.05,brass,11,7);
      m.ellipsoid(0,0,.033,.077,.072,.039,gold,11,7);
      m.ellipsoid(0,0,.06,.044,.043,.016,slate,9,6);
    });
    m.ellipsoid(d*.079,0,.222,.018,.025,.011,ink,9,6);
    m.ellipsoid(d*.069,.008,.231,.007,.008,.003,cream,7,5);
    m.curve([[0,.035,.22,.027,chrome],[d*.105,.076,.21,.028,chrome],
      [d*.172,.109,.182,.028,chrome],[d*.19,.047,.184,.019,chrome],[d*.172,-.03,.176,.008,chrome]],6);
  }
}
