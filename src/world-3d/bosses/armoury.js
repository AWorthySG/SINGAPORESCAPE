import {vane,vaneTip} from '../creatures/vanes.js';
import {cream,gold,brass,red,slate,wood,gem,ice,loop,sides,gleam} from './forms.js';

// The old territorial versions carry their original weapons' break
// targets. Handles stay in the grip as the arm turns through a swing.
export function heirloom(m,p,s,d,chip){
  const blade=s.goblin?0xcab78c:s.bear?0xbac2ce:s.navy?0x578f93:0x69647e;
  m.frustum(0,.006,0,.032,.026,.296,wood,9);
  m.frustum(0,-.127,0,.037,.044,.049,brass,8);
  m.frustum(0,.093,0,.051,.044,.057,gold,9);
  if(chip)return;
  if(s.goblin){
    // Flaked stone set in a forked wooden club.
    m.curve([[0,.086,0,.048,brass],[.012,.274,-.01,.062,wood],
      [.059,.427,0,.048,0x583122],[.091,.567,.012,.027,wood],
      [.124,.59,0,.002,brass]],8);
    for(let i=0;i<5;i++){
      const y=.186+.071*i,w=.156+.034*Math.sin(i);
      vaneTip(m,[.014,y-.006,0],[-.726*w,y-.017,.009],[-w,y+.079,.011],
        [-.013,.057,.003],blade,0x46383a);
      m.frustum(.017*i,y,0,.063,.064,.017,i%2?red:gold,8);
    }
    gem(m,.064,.421,.053,.052,0x80ba46);
  }else if(s.bear){
    // A matched pair of open-backed antler knives.
    for(const side of sides){
      const u=side*d,y=side<0?.413:.586;
      m.curve([[0,.086,0,.036,wood],[u*.062,.14,0,.057,brass],
        [u*.147,.261,0,.052,blade],[u*.151,.341,0,.04,blade],
        [u*.075,y,.009,.001,cream]],7);
      vaneTip(m,[u*.104,.168,.011],[u*.079,.268,.014],
        [u*.14,.416,.016],[.065,.017,0],blade,cream);
    }
    gem(m,0,.114,.048,.051,red);
  }else if(s.band){
    // Long, wavy blade with an asymmetrical collar.
    for(const e of sides)m.curve([[0,.104,0,.039,brass],[e*.074,.128,0,.029,gold],
      [e*.122,.144,0,.011,gold],[e*.163,.096,0,.002,cream]],6);
    const rows=[];
    for(let j=0;j<=12;j++)rows.push(sides.map(e=>[.028*Math.sin(j*1.568)+e*.061*(1-j/12),.119+j*.041,.001]));
    vane(m,rows,slate,cream,{camber:.024,vein:gold});
  }else if(s.war){
    m.frustum(0,.096,0,.027,.033,.826,wood,8);
    for(const e of sides){
      const x=.082*e;
      m.rod(0,.374,0,x*2,.362,0,.036,gold,8);
      m.curve([[x,.356,0,.073,blade],[x*1.48,.44,0,.052,brass],[x*2.06,.533,0,.002,cream]],7);
      vane(m,[[[.064*e,.442,0],[.124*e,.513,0]],[[.056*e,.39,0],[.23*e,.426,0]],
        [[.069*e,.309,0],[.283*e,.298,0]],[[.171*e,.221,0],[.227*e,.197,0]],
        [[.084*e,.089,0],[.086*e,.091,0]]],blade,gold,{vein:0xbac7c0,camber:.047});
    }
    gem(m,0,.361,.074,.079,red);
  }else{
    // The Dry Dock admiral carries a boarding hook and two flukes.
    m.frustum(0,.232,0,.024,.021,.413,0x428386,9);
    loop(m,0,.451,.009,.059,.059,.017,brass,11);
    for(const e of sides){
      m.curve([[0,.224,0,.039,slate],[e*.121,.216,0,.026,blade],
        [e*.182,.266,0,.024,blade],[e*.162,.367,.004,.004,ice]],8);
      vaneTip(m,[e*.139,.231,.004],[e*.17,.299,.021],[e*.131,.392,.009],
        [.062,.009,0],ice,blade);
      m.rod(0,.121,0,.122*e,.126,0,.015,brass,6);
    }
    gem(m,0,.216,.047,.047,gleam);
  }
}
