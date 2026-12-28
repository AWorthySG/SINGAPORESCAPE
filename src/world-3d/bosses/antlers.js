import {finish,surface} from '../../preview-3d/surfaces.js';
import {sides,gold,gleam,brass,cream,teal,ice,shade,loop,leaf,bead,blossom,gem,badge,dark} from './forms.js';
import {sculpture,coronet,tuft,tau} from './finish.js';

const hazel=0x80532a,butter=0xffb420,fern=0x3a8132,leafTip=0xabd547;
function canopy(m,d,x,h,s){
  m.group(x,h,0,0,()=>{
    m.ellipsoid(0,0,-.013,.146,.059,.101,fern,11,6);
    for(let j=0;j<6;j++) {
      const a=tau*j/6;
      m.ellipsoid(.096*Math.sin(a),.029+.021*Math.cos(5.872*j),.061*Math.cos(a),.074,.059,.064,
        j%2?0x88b632:0x6a9b2d,9,5);
      if(!m.coarse)m.ellipsoid(.112*Math.sin(a),.067,.061*Math.cos(a),.037,.019,.046,leafTip,7,4);
    }
    m.ellipsoid(.02,.074,-.01,.079,.047,.082,0x9dc635,9,5);
    m.curve([[.102*d,-.02,.027,.002,ice],[.11*d,-.118,.029,.022,0x4fc1cc],
      [.113*d,-.134,.031,.023,teal],[.112*d,-.156,.031,.004,ice]],8);
    if(!m.coarse)bead(m,.104*d,-.112,.051,.006,cream);
  },s);
}
function sprig(m,d,s,chip){
  const tone=s.rain?hazel:s.festival||s.sun?gold:0xdaa857;
  const path=[[d*.129,.139,-.04,.057,shade(tone,.643)],[d*.194,.246,.002,.048,tone],
    [d*.276,.304,.014,.041,tone],[d*.352,.372,.018,.032,tone],
    [d*.357,.453,.01,.022,tone],[d*.307,.493,.02,.008,s.rain?tone:gleam]];
  if(chip)path.splice(3);
  m.curve(path,10);
  if(chip)return;
  for(const i of sides) {
    const x=d*(.296+.117*i);
    const h=.513+i*.018;
    m.curve([[d*.272,.303,.026,.037,tone],[x,.351,-.03,.029,tone],[x+d*.03*i,.411,.002,.021,tone],
      [x,.48,.056,.012,tone],[x-.024*i*d,h,.061,.003,s.rain?tone:gleam]],8);
    if(s.rain)canopy(m,d,x,h,i===1?1.104:.794);
    else if(s.festival) {
      badge(m,x,h,.053,.057,gleam,5);
      bead(m,d*(.38+.076*i),.374,.021,.026,i>0?ice:0xee7ff1);
    }else if(s.sun) {
      gem(m,x,.44,.061,.049,0x237bc6);
    }else{
      for(const side of sides)leaf(m,x,h-.086,0,side*1.677,.145,0x86b649,.21);
      if(i>0)blossom(m,x,h-.011,.047,.098,0xffd743,0xdf7724);
      else bead(m,x,h-.07,.042,.029,gold);
    }
  }
}
export function antlers(m,p,s,chip){
  sculpture(m,p.key+'/crest/'+chip,q=>{
    for(const d of sides)sprig(q,d,s,chip&&d>0);
    if(s.sun&&!chip){
      loop(q,0,.221,-.096,.31,.307,.032,brass,24);
      loop(q,0,.22,-.084 ,.301,.309,.023,gold,24);
      for(let i=-4;i<=4;i++){
        const a=i*.524;
        q.group(Math.sin(a)*.314,.219+Math.cos(a)*.316,-.089,0,()=>{
          q.frustum(0,.031,0,.054,.003,.104,gleam,6);
        },1,0,-a);
      }
    }
    if(!s.rain){
      q.group(0,.201,.07,0,()=>coronet(q,.157,s.sun?0x54bfff:teal),1,.151);
      gem(q,0,.126,.205,.048,s.festival?ice:gleam);
    }
  });
}

export function bullHorns(m,p,grass,chip){
  for(const d of sides){
    const tall=grass?.314:.229;
    const worn=chip&&d>0;
    const path=[[.17*d,.126,-.069,.102,0x784729],[d*.314,.137,-.018,.108,0x976333],
      [d*.487,.18,.021,.074,grass?0xf1cd7a:0xc98e5f],[d*.539,tall-.031,.047,.051,grass?0xf8e3a6:brass],
      [d*.514,tall+.061,.071,.031,cream],[d*.416,tall+.109,.104,.002,grass?gleam:dark]];
    if(!grass)path.splice(2,4,
      [d*.472,.116,-.133,.078,0x745945],[d*.547,.154,-.239,.051,0xb39977],
      [d*.562,tall+.073,-.274,.026,dark],[d*.523,tall+.174,-.239,.001,0x201720]);
    surface(m,finish.horn,()=>m.curve(path.slice(0,worn?3:6),15));
    if(worn)continue;
    for(let i=0;i<4;i++) {
      const x=d*(.297+.047*i),y=.149+.012*i;
      m.group(x,grass?y:.142-.008*i,grass?-.021+i*.012:-.021-i*.029,grass?0:d*.535,()=>surface(m,finish.horn,()=>{
        const r=.109-i*.006;
        m.frustum(0,0,0,r+.004,r,.011,i%2?0xbb864d:0x976134,14);
      }),1,.134,-d*1.336);
    }
    if(grass){
      for(let j=0;j<4;j++){
        const x=d*(.277+.064*j),h=.247+.023*j;
        m.curve([[x-.052*d,h+.027,0,.014,0x4d7a2c],[x,h-.089,.099,.019,0x699123],
          [x+.012*d,h-.203,.057,.013,0x91ae37],[x+.041*d,h-.237,.02,.001,leafTip]],6);
        leaf(m,x,h-.101,.079,d*1.42,.104,0x6ca82a,.364);
        if(j===2)blossom(m,x,h-.084,.124,.041,0xffcd51);
      }
    }
  }
}
