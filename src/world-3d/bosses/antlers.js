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
// Meranti inflorescences hang from a broad fork. The parade stag has
// upright velvet tines, while the sunwheel has a single heavy circular beam.
function fork(m,d,s,chip){
  const high=s.festival;
  const stem=high?0x80bdf7:hazel;
  const path=[[.104*d,.117,-.063,.048,stem],[.174*d,.224,-.014,.051,stem],
    [.281*d,.254,-.076,.046,stem],[.422*d,.333,-.114,.032,high?ice:hazel],
    [.536*d,.422,-.067,.021,high?cream:butter],[.569*d,.473,.034,.007,cream]];
  if(high)path.splice(2,4,[.211*d,.375,-.124,.042,ice],[.177*d,.51,-.183,.031,ice],
    [.221*d,.668,-.127,.017,cream],[.306*d,.71,-.021,.004,cream]);
  m.curve(path.slice(0,chip?3:6),9);
  if(chip)return;
  for(let i=0;i<3;i++){
    const [x,h,z]=path[i+1],a=high?.137-.028*i:.064,top=h+.177+.044*i;
    m.curve([[x,h,z,.027,stem],[x+d*a,h+.062,.053,.019,stem],
      [x+d*a*1.32,top-.056,.09,.013,high?ice:butter],[x+d*a*1.11,top,.074,.004,cream]],8);
    if(high){
      badge(m,x+d*a*1.13,top,.071,.041,i===0?gold:cream,5);
      if(i===1)m.curve([[x,h,z,.023,stem],[x+.141*d,h+.095,-.076,.027,ice],
        [x+.276*d,h+.161,-.053,.019,teal],[x+.313*d,h+.271,-.094,.004,cream]],8);
    }else{
      m.group(x+d*a*1.14,top-.022,.043,d*.413,()=>{
        for(let j=-2;j<=2;j++)leaf(m,0,0,0,j*.743,.163-.014*j*j,
          j%2?fern:0x72af3f,.327);
        if(i!==1)blossom(m,0,0,.049,.078,0xffbc3e,0xd56922);
      });
      if(i===2)m.curve([[x,h,z,.011,fern],[x+.077*d,h-.061,z,.012,leafTip],
        [x+.052*d,h-.131,z,.018,butter],[x+.042*d,h-.176,z,.003,fern]],6);
    }
  }
}
function sprig(m,d,s,chip){
  if(s.tree||s.festival)return fork(m,d,s,chip);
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
    else if(s.sun)gem(m,x,.44,.061,.049,0x237bc6);
  }
}
export function antlers(m,p,s,chip){
  sculpture(m,p.key+'/crest/'+chip,q=>{
    for(const d of sides)sprig(q,d,s,chip&&d>0);
    if(s.sun&&!chip){
      loop(q,0,.221,-.096,.381,.371,.032,brass,32);
      loop(q,0,.22,-.084,.359,.353,.023,gold,32);
      for(let i=-4;i<=4;i++){
        const a=i*.524;
        q.group(Math.sin(a)*.384,.219+Math.cos(a)*.373,-.089,0,()=>{
          q.frustum(0,.031,0,.054,.003,i%2?.124:.185,gleam,6);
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
    if(grass)path.splice(2,4,[d*.463,.218,.038,.083,0xe6a64d],
      [d*.47,tall+.067,-.013,.056,0xfbe3a1],[d*.406,tall+.166,-.042,.034,cream],
      [d*.291,tall+.123,-.069,.001,gleam]);
    else path.splice(2,4,
      [d*.472,.116,-.133,.078,0x745945],[d*.609,.111,-.22,.051,0xb39977],
      [d*.704,tall-.021,-.253,.029,dark],[d*.717,tall+.11,-.224,.001,0x201720]);
    surface(m,finish.horn,()=>m.curve(path.slice(0,worn?3:6),15));
    if(worn)continue;
    for(let i=0;i<4;i++) {
      const x=d*(.297+.047*i),y=.149+.016*i;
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
