import {vaneTip} from '../creatures/vanes.js';
import {scroll} from './brush.js';
import {sides,gold,brass,cream,red,ice,gleam,gem,bead,loop} from './forms.js';
import {fin} from './fins.js';
import {tau} from './finish.js';

const claret=0x88222e,tangerine=0xfb5b1d,zinc=0x4479c4;
function wave(m,d,chip){
  // Three curling breakers grow from either cheek. Their tips turn
  // towards the muzzle while the roots fan back to cover the shoulders.
  for(let i=0;i<3;i++){
    const x=d*(.289-.031*i),y=.15-.145*i,r=chip&&i!==1?.644:1;
    m.group(x,y,-.115,d*.521,()=>{
      m.curve([[0,-.064,.022,.076,zinc],[.087*d,-.006,.012,.111,0x438bd6],
        [d*.109,.142,-.042,.084,0x7bdaf6],[.095*d,.213,.019,.051,ice],
        [.071*d,.197,.087,.027,cream],[.059*d,.156,.083,.001,cream]],10);
      scroll(m,d*.104,.071,.086,d,.647,zinc,cream,-.74*d,d*.366);
    },r,.055,-d*i*.592);
  }
  if(chip)return;
  const rows=[];
  for(let j=0;j<=8;j++){
    const a=j*.204-.71;
    rows.push([[.239*d,.154*Math.sin(a),-.003],
      [d*(.328+.25*Math.cos(a)+.086*(j%2)),.091+.489*Math.sin(a),-.258-.129*(j%2)]]);
  }
  fin(m,rows,0x4989dc,zinc,.017,ice);
  m.curve([[0,.183,.054,.063,zinc],[.076*d,.339,.072,.059,ice],[.223*d,.433,.018,.046,0x75b9f4],
    [.234*d,.533,-.069,.027,cream],[.163*d,.556,-.148,.002,ice]],8);
  for(let i=0;i<3;i++)bead(m,(.116+.033*i)*d,.302+.033*i,.077,.033-.004*i,cream);
}
export function breakers(m,chip){
  m.ellipsoid(0,-.021,-.088,.301,.311,.262,0x81b3e2,16,9);
  for(const d of sides){
    wave(m,d,chip);
    m.curve([[.057*d,.183,.11,.069,ice],[.156*d,.257,.089,.081,cream],
      [.191*d,.247,-.147,.099,ice],[.132*d,.153,-.342,.058,zinc],
      [.008*d,.052,-.373,.001,zinc]],9);
    m.curve([[.026*d,.174,.204,.018,gold],[.151*d,.211,.174,.026,gleam],
      [.244*d,.156,.127,.009,brass]],7);
  }
  gem(m,0,.193,.219,.059,0x6ae6f0);
}
// The camera can orbit above and behind the head. Continue the pattern
// down the nape in staggered layers around the occipital curve.
function nape(m,royal){
  for(let i=0;i<2;i++)for(let j=0;j<(i?6:10);j++){
    const a=(j+.5*i)*tau/(i?6:10),s=Math.sin(a),c=Math.cos(a),r=i?.094:.212;
    const hue=royal?(j%2?red:claret):(j%2?gold:brass);
    const tip=royal?tangerine:gleam;
    m.group(s*r,c*r,-(i?.327:.241),Math.PI,()=>{
      m.curve([[0,.017,-.065,.077,hue],[0,.056,.011,.098,hue],
        [.027,.131,.018,.076,hue],[.012,.226,-.029,.031,tip],
        [-.029,.261,-.104,.001,tip]],7);
    },i?.78:1,0,a+.39);
  }
}
function singa(m,d,chip){
  // Layered, outward-rolling locks and a scale skirt under the ear.
  for(let j=0;j<6;j++){
    const a=.418*j+.436;
    const x=.283*d*Math.sin(a),y=.271*Math.cos(a);
    m.group(x,y,.026,d*(.414+j*.033),()=>{
      const h=(chip&&j%2===0)?.537:1.041;
      m.curve([[0,0,0,.098,claret],[.053*d,.127*h,.03,.116,red],
        [.071*d,.21*h,-.081,.074,tangerine],[.025*d,.23*h,-.186,.023,brass],
        [-.009*d,.248*h,-.232,.002,claret]],9);
      if(!chip)scroll(m,.054*d,.139,.112,d,.63,red,0xffb321,-.821*d,.481*d);
    },1,0,-d*a);
  }
  if(chip)return;
  m.curve([[0,.169,.223,.024,brass],[d*.129,.173,.209,.035,gold],
    [.219*d,.219,.132,.04,gold],[.342*d,.331,.117,.029,gleam],
    [.387*d,.453,.034,.003,gold]],9);
  for(let j=0;j<3;j++){
    vaneTip(m,[.144*d,.207,.097],[d*(.22-.039*j),.303,.067],
      [d*(.271-.079*j),.482-.071*j,-.092],[.057,.039,.022],j%2?red:gold,brass);
  }
}
export function royalMane(m,chip){
  nape(m,true);
  m.ellipsoid(0,.03,-.12,.356,.361,.236,claret,18,10);
  for(const d of sides)singa(m,d,chip);
  for(let j=-2;j<=2;j++){
    const x=.084*j;
    m.curve([[x,-.179,.063,.069,claret],[x*1.35,-.251,.114,.091,red],
      [x*1.51,-.361,.107,.052,tangerine],[x*1.278,-.521+.031*j*j,.066,.006,brass]],9);
  }
  if(chip)return;
  m.curve([[0,.183,.154,.079,brass],[0,.317,.149,.094,gold],
    [0,.421,.036,.067,gold],[0,.566,-.09,.032,gleam],[0,.626,-.039,.001,cream]],9);
  gem(m,0,.3,.222,.073,0x379980);
}
export function dawnMane(m,chip){
  nape(m,false);
  const amber=0xffb932;
  m.ellipsoid(0,0,-.121,.303,.312,.206,brass,18,9);
  for(let i=0;i<16;i++){
    const a=i*tau/16,x=Math.sin(a),y=Math.cos(a);
    const r=chip&&i%3===0?.213:(i%2?.427:.591)-.132*Math.max(0,-y);
    const h=[.181*x,.181*y,-.044],tip=[x*r,y*r,-.122+i%2*.127];
    const v=[y*.103,-x*.103,0],b=[.312*x,.304*y,-.016];
    vaneTip(m,h,b,tip,v,i%2?amber:gleam,brass);
    m.curve([[h[0],h[1],-.086,.045,brass],[b[0],b[1],-.115,.093,amber],
      [x*r*.879,y*r*.901,-.194,.034,gold],[...tip,.002,gleam]],7);
  }
  if(!chip)for(const d of sides){
    m.curve([[.145*d,-.069,.201,.032,brass],[.317*d,-.136,.136,.047,gold],
      [.418*d,-.144,.11,.029,amber],[.535*d,-.054,.067,.002,gleam]],8);
    loop(m,.313*d,.067,.064,.061,.064,.014,cream,10);
    gem(m,.313*d,.067,.073,.054,0x56ded8);
  }
}
