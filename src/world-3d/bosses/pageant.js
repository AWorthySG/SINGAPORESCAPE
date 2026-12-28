import {contour} from '../creatures/contour.js';
import {scroll} from './brush.js';
import {joint,gem,bead,shade,sides,gold,brass,cream,pink,red,ice,teal,gleam,loop,badge} from './forms.js';
import {tuft,gaze,blush,sculpture,snow,ink,tau} from './finish.js';
import {plume} from './flight.js';
const violet=0x563590,plum=0x942533,rouge=0xf13c26;
function mask(m,p,clock) {
  const crimson=clock?red:0xe8321d,metal=clock?teal:gold;
  m.ellipsoid(0,.029,-.009,.318,.279,.246,crimson,15,10);
  for(const d of sides){
    m.group(d*.263,.202,.056,d*.186,()=>{
      m.ellipsoid(0,0,0,.138,.111,.052,brass,12,8);
      m.ellipsoid(0,0,.022,.133,.106,.066,cream,13,9);
      m.ellipsoid(0,0,.061,.085,.069,.044,crimson,10,6);
      if(clock)gem(m,0,.003,.112,.042,gold);
    });
    const x=.144*d;
    m.group(x,.071,.201,d*.263,()=>{
      m.ellipsoid(0,0,0,.156,.154,.076,cream,14,8);
      m.ellipsoid(0,0,.032,.132,.132,.081,crimson,11,8);
      m.ellipsoid(0,0,.056,.117,.117,.079,metal,13,9);
      loop(m,0,0,.093,.104,.104,.011,gold,16);
      gaze(m,.001*d,.01,.112,.084,clock?0:.8,ink,.061);
      m.curve([[-.121*d,.046,.122,.019,cream],[-.039*d,.111,.124,.043,cream],
        [.061*d,.136,.084,.046,cream],[.148*d,.151,.017,.021,cream]],9);
    });
    m.curve([[.031*d,-.046,.266,.031,cream],[.101*d,-.064,.303,.064,cream],
      [.213*d,-.027,.246,.046,cream],[.272*d,-.047,.167,.033,cream],[.279*d,-.096,.134,.008,gleam]],9);
    m.ellipsoid(d*.262,-.068,.168,.096,.066,.057,brass,11,6);
    gem(m,.274*d,-.068,.217,.063,metal);
    for(let i=0;i<3;i++) {
      bead(m,d*(.191+.046*i),-.132-i*.015,.136-.046*i,.056,i%2?cream:gold);
      if(!clock)tuft(m,d*(.249+.023*i),-.033+.058*i,-.054,.739,d,crimson,gold,-d*1.177);
    }
  }
  m.ellipsoid(0,.001,.333,.109,.074,.071,clock?red:rouge,13,8);
  for(const d of sides)bead(m,d*.053,.018,.393,.014,plum);
  if(clock){
    m.curve([[-.156,.202,.113,.036,gold],[0,.353,.074,.087,teal],[.156,.202,.113,.036,gold]],9);
    badge(m,0,.336,.166,.044,gold,5);
    gem(m,0,.24,.247,.077,teal);
  }else{
    m.curve([[0,.211,.114,.077,brass],[0,.338,.019,.067,gold],[-.029,.397,-.086,.036,gleam],[.039,.438,-.163,.001,cream]],10);
    gem(m,0,.201,.237,.076,red);
  }
}
function locks(m,p,s,chip){
  const n=s.clock?13:16;
  for(let j=0;j<n;j++){
    const a=(j+.5)*tau/n,u=Math.sin(a),v=Math.cos(a),d=u<0?-1:1;
    const hurt=chip&&j%3===0;
    const base=s.moon?(d>0?violet:0xf9971b):s.jasper?0xb42323:s.clock?teal:plum;
    const trim=s.moon?(d>0?0xc49cee:0xffec9c):s.clock?0x70dfbf:s.jasper?0xffa118:red;
    m.group(u*.218,v*.206,-.064,0,()=>{
      if(s.clock){
        m.ellipsoid(0,.078,-.036,.096,.111,.108,j%2?red:teal,9,6);
        m.ellipsoid(0,.077,.026,.064,.071,.062,j%2?pink:gold,9,5);
      }else{
        m.curve([[0,-.11,.014,.078,base],[0,0,.013,.116,base],[.023*d,.098,-.019,.099,base],
          [.071*d,.177,-.071,.065,trim],[.094*d,.181,-.193,.042,trim],[.061*d,.226,-.262,.002,trim]],9);
        if(!m.coarse)m.curve([[.008*d,.032,.127,.004,trim],[.047*d,.112,.074,.018,trim],
          [.084*d,.163,-.003,.011,trim],[.098*d,.216,-.171,.001,gleam]],6);
      }
    },hurt?.531:1,-.122,-a);
  }
  if((s.moon||s.jasper||s.nian)&&!chip)for(const d of sides){
    const hue=s.moon?d>0?violet:0xef8f27:s.nian?0xc62914:0xe43f16;
    const tip=s.moon&&d>0?0xe1bcff:gold;
    for(let j=0;j<5;j++)
      scroll(m,d*(.169+.109*Math.sin(j*.746)),.259-.111*j,.018,d,.901-.081*Math.abs(j-2),hue,tip,
        d*(.819-.409*j),.146*d);
  }
  if(s.moon){
    for(let i=-2;i<=2;i++)tuft(m,i*.087,-.123,.089,.778,i>0?1:-1,cream,snow,Math.PI+.247*i);
  }else if(s.jasper&&!chip){
    for(const d of sides)m.curve([[d*.146,.129,.024,.041,brass],[d*.233,.278,-.024,.058,gold],
      [d*.29,.316,-.096,.024,gold],[d*.287,.429,-.176,.002,cream]],8);
    gem(m,0,.191,.188,.083,gold);
  }
}
function lion(m,p,s){
  const h=s.moon?cream:0xed5e30;
  const w=s.jasper?.286:.276;
  contour(m,[[-.218,0,0,0],[-.163,.174,-.146,.148],[-.081,w*.904,-.182,.207],
    [.001,w,-.176,.236],[.088,w*.911,-.169,.249],[.156,w*.844,-.137,.205],
    [.21,.179,-.107,.137],[.25,.132,-.088,.096],[.279,.073,-.055,.041],
    [.292,0,-.026,-.026]],h,{belly:s.moon?snow:0xf9ad6d,back:shade(h,1.098),n:18});
  for(const d of sides){
    for(let j=0;j<3;j++){
      const x=(.146+.031*j)*d,y=.116+.014*j;
      m.curve([[.048*d,.096,.223,.013,h],[x,y,.216-j*.022,.035,s.moon?cream:gold],
        [x+.064*d,y+.056,.152-.039*j,.026,s.moon?snow:0xff9c21],
        [x+.101*d,y+.084,.084-j*.042,.001,s.moon?gold:brass]],6);
    }
  }
  for(const d of sides){
    m.ellipsoid(.207*d,.151,.081,.082,.081,.05,h,10,6);
    m.ellipsoid(.207*d,.158,.115,.054,.056,.034,0xf69978,9,6);
    gaze(m,.117*d,.052,.273,.043,1.17,s.jasper?0xffae23:ink,.476);
    blush(m,.187*d,-.014,.238,.054,.732);
    m.ellipsoid(.069*d,-.016,.277,.101,.071,.084,s.moon?snow:0xffc38c,11,7);
    for(let j=-1;j<=1;j++)bead(m,d*(.094+.017*(j+1)),j*.022-.008,.347-.016*j,.007,brass);
    if(s.jasper){
      m.curve([[.022*d,.089,.279,.017,brass],[.129*d,.137,.242,.044,gold],
        [.224*d,.186,.129,.038,0xff9420],[.249*d,.256,.043,.004,gold]],9);
      tuft(m,d*.216,-.011,.146,.672,d,0xf78024,gold,-d*1.327);
    }
  }
  m.ellipsoid(0,.017,.339,.062,.038,.039,s.moon?ink:plum,10,7);
}
export function pageant(m,p,s) {
  const {key,drive,beat,prep}=p;
  joint(m,p,0,.232,.193,.125,.137,chip=>sculpture(m,key+'/mane/'+chip,q=>locks(q,p,s,chip)));
  const puppet=s.clock||s.nian;
  const open=((s.moon?.583:.1)+drive*.782+.266*prep)+(s.clock?.253+.239*beat:.046*beat);
  const jaw=chip=>{
    const c=puppet?cream:s.moon?cream:0xf67426;
    m.ellipsoid(0,-.083-.027*open,.223,puppet?.236:.167,.064+open*.064,.113,0x402133,14,8);
    m.group(0,-.126,.116,0,()=>{
      m.ellipsoid(0,-.003,.099,puppet?.232:.157,.049,.146,c,12,7);
      m.ellipsoid(0,.029,.147,.112,.031,.071,0xe45167,10,6);
      if(puppet)m.curve([[-.227,.012,.006,.024,red],[-.128,-.027,.211,.032,red],[0,-.023,.252,.037,red],
        [.128,-.027,.211,.032,red],[.227,.012,.006,.024,red]],9);
    },1,chip?.078:open*.716);
    if(puppet&&!chip)for(let i=-3;i<=3;i++){
      m.group(i*.046,-.089+.004*i*i,.333-.0045*i*i,i*.104,()=>{
        m.block(0,0,0,.042,.071,.04,snow,.008);
      });
    }
    if(!chip&&!s.clock)for(const d of sides)
      m.curve([[.114*d,-.036,.318,.026,cream],[.111*d,-.089,.343,.021,snow],[.104*d,-.139,.351,.001,cream]],8);
  };
  if(s.clock)jaw(false);else joint(m,p,s.jasper?2:1,0,-.092,.318,.122,jaw);
  m.group(0,0,0,0,()=>sculpture(m,key+'/mask',q=>puppet?mask(q,p,s.clock):lion(q,p,s)),1,puppet?-.126*open:0);
}
