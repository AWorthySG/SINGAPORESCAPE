import {scroll} from './brush.js';
import {rig, joint, anchor, sides, shade, dark, red, brass, gold, cream, gleam, ice, gem, loop, badge} from './forms.js';
import {sculpture,tuft,blush,frown,gaze,pad,tau} from './finish.js';
import {pinna,pelage} from '../../preview-3d/models/pelage.js';
import {piping,sheet} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const body=0xffdfae,ivory=0xfff1dc,blond=0xfff0bf,dawn=0xff8618;
const plum=0x891934,poppy=0xdc3225,lapis=0x1d327a,lake=0x1964a1;
function solar(m,a,d,i,hurt) {
  m.group(.267*Math.sin(a),.267*Math.cos(a),-.05,0,()=>{
    const h=hurt?.09:.2+(i%2?.017:-.007);
    m.sweep([[0,-.087,0,.063,brass],[0,-.014,-.004,.128,dawn],[0,h*.283,-.018,.113,gold],
      [0,h*.66,-.026,.063,0xffc22c],[0,h,-.064,.008,gleam]],8);
    if(!m.coarse&&!hurt){
      m.tri([-.069,.027,.086],[.058,.031,.093],[0,h-.021,-.023],0xffea6d);
      m.curve([[.063*d,.049,.075,.002,gleam],[.032*d,.094,.062,.009,cream],[0,h-.021,-.016,.002,gleam]],5);
    }
  },1,-.033,-a);
}
function starLock(m,a,d,i,hurt){
  m.group(.238*Math.sin(a),.233*Math.cos(a),-.071,0,()=>{
    const p=i%2?lake:lapis;
    m.curve([[0,-.123,.028,.068,lapis],[0,-.034,.031,.119,p],
      [-.013*d,.113,-.039,.09,p],[.006*d,.193,-.169,.071,lake],
      [-.046*d,.199,-.307,.041,p],[-.119*d,.254,-.401,.004,ice]],10);
    if(!m.coarse)m.curve([[0,.052,.102,.004,lake],[-.027*d,.103,.062,.018,ice],
      [-.031*d,.166,-.021,.012,0x70d8fc],[.018*d,.238,-.113,.001,lake]],6);
    if(!hurt){
      const tint=i%2?ice:gold;
      // The arc of each comet lies along the outer face of a moving lock.
      m.curve([[-d*.081,.264,-.354,.002,tint],[-d*.024,.247,-.246,.009,tint],
        [d*.004,.266,-.162,.017,tint],[0,.244,-.081,.012,tint],
        [-d*.009,.187,.009,.004,cream]],6);
      if(i%2===1) {
        m.group(0,.171,.043,0,()=>badge(m,0,0,.016,.067,tint,4),1,-.571);
        m.group(0,.259,-.163,0,()=>badge(m,0,0,.014,.045,cream,4),1,-1.482);
      }
    }
  },hurt?.565:1,0,-a);
}
function redLock(m,a,d,i,hurt){
  const x=Math.sin(a),y=Math.cos(a);
  m.group( .218*x,.218*y,.056,0,()=>{
    m.curve([[.008*d,-.121,.016,.088,plum],[0,-.018,.009,.119,poppy],
      [-.012*d,.08,.013,.113,poppy],[.012*d,.154,-.002,.076,0xef4824],
      [.056*d,.156,-.072,.065,0xe63720],[.113*d,.152,-.152,.008,plum]],10);
    if(!m.coarse)m.curve([[.028*d,.014,.121,.005,poppy],[.019*d,.088,.126,.018,0xf97143],
      [.039*d,.146,.078,.013,0xff924e],[.103*d,.153,-.082,.001,poppy]],6);
    if(!m.coarse)surface(m,finish.fur,()=>{
      for(let j=-2;j<=2;j++){
        const k=Math.sin(2.371*i+j*3.18),off=.037*j;
        const tuft=(u,v)=>{
          const s=(2*u-1),q=v*Math.PI*.724;
          const r=.132-.049*v-.012*s*s;
          return [off+d*(.113*v*v*v+.017*k*v)+s*.024*(1-.971*v*v),
            .002+(.057+r+.014*k)*Math.sin(q),r*Math.cos(q)-.099*v*v-.005*j*j];
        };
        sheet(m,tuft,2,5,(u,v)=>shade(poppy,v===0?.71:u===.5?1.243+.053*k:.96));
      }
    });
  },hurt?.599:1,-.126,-a);
}
function mane(m,sun,star,chip){
  m.ellipsoid(0,0,-.046,star?.351:.333,.315,.229,sun?dawn:star?lapis:plum,15,9);
  const n=sun?12:star?15:11;
  for(let i=0;i<n;i++){
    const a=(i+.5)*tau/n;
    const d=Math.sin(a)<0?-1:1;
    (sun?solar:star?starLock:redLock)(m,a,d,i,chip&&i%3===0);
  }
  if(!star&&!sun){
    for(let j=0;j<11;j++){
      const a=(j+.5)*tau/11;
      const d=Math.sin(a)<0?-1:1;
      m.group(.183*Math.sin(a),.177*Math.cos(a),-.117,0,()=>{
        m.curve([[0,.091,.064,.087,poppy],[d*.027,.086,-.034,.09,poppy],
          [d*.037,.029,-.093,.084,0xee5425],[d*.033,-.074,-.156,.057,poppy],
          [-.035*d,-.143,-.164,.003,plum]],8);
        if(!m.coarse)m.curve([[.011*d,.156,-.051,.002,poppy],[.014*d,.096,-.153,.009,0xff8144],
          [.015*d,-.033,-.182,.004,0xf15a23],[.011*d,-.104,-.171,.001,poppy]],5);
      },chip&&j%3===0?.538:1,0,-a);
    }
    for(let i=-2;i<=2;i++)m.group(.104*i,-.183+Math.abs(i)*.052,.209-.046*Math.abs(i),.171*i,()=>{
      const d=Math.sign(i)||1;
      m.curve([[0,.071,-.072,.056,plum],[-d*.029,0,-.024,.094,poppy],
        [0,-.103,.041,.078,0xe84124],[d*.031,-.166,.047,.059,poppy],
        [d*.073,-.231,.012,.005,plum]],9);
      if(!m.coarse)m.curve([[-d*.017,-.047,.093,.004,poppy],[.007,-.117,.124,.011,0xff7745],
        [.046*d,-.174,.097,.006,0xf98e55],[.053*d,-.188,.066,.001,0xff7843]],6);
    },chip&&i!==0?.6:.902,-.114);
    if(!chip)coronetAt(m);
  }
}
function coronetAt(m){
  m.group(0,.326,.077,0,()=>{
    if(!m.coarse){
      // Chased band, ruby cabochons and seven curved open leaves around
      // a cloth cap. The whole assembly departs when the mane breaks.
      surface(m,finish.cloth,()=>m.ellipsoid(0,.056,0,.177,.111,.177,plum,17,9));
      surface(m,finish.metal,()=>{
        m.lathe([[-.042,.205,.205,brass],[-.029,.216,.216,gleam],[-.017,.21,.21,brass],
          [.011,.208,.208,gold],[.049,.208,.208,brass],[.057,.217,.217,gleam],
          [.062,.215,.215,gold],[.069,.186,.186,brass],[.019,.185,.185,brass]],32,true);
        for(let j=0;j<7;j++)m.group(0,0,0,j*tau/7,()=>{
          const leaf=(u,v)=>{
            const a=(1-u)*.441;
            const height=.054+.043*(1-Math.cos(u*3.14159))+.017*u*u;
            const r=.206-.037*u+.022*v+.013*Math.sin(u*Math.PI);
            return [r*Math.sin(a),height+.011*v,r*Math.cos(a)];
          };
          for(const sign of sides){
            const face=(u,v)=>{const p=leaf(u,v);p[0]*=sign;return p;};
            sheet(m,face,9,2,(u,v)=>v===0?brass:v===1?gleam:gold,sign>0);
            piping(m,t=>face(t,0),9,.0055,gold,6);
            piping(m,t=>[.037*sign*Math.sin(Math.PI*t),.054+.091*t,.214-.042*t*t],
              9,t=>.011-.005*t,gold,6);
            m.ellipsoid(.049*sign,.015,.206,.009,.009,.009,gleam,8,5);
          }
          m.ellipsoid(0,.018,.212,.038,.031,.016,gold,12,5);
          gem(m,0,.019,.224,.022,j%2?0xc93431:0x0ac3a8);
          m.ellipsoid(0,.156,.181,.015,.015,.015,gleam,8,5);
        });
        m.frustum(0,.154,0,.054,.036,.044,gold,13);
        gem(m,0,.186,0,.037,0xf7ca58);
      });
      return;
    }
    m.frustum(0,.011,0,.197,.208,.098,brass,16);
    m.frustum(0,.028,0,.198,.205,.059,gold,16);
    for(let j=0;j<7;j++){
      m.group(0,0,0,j*tau/7,()=>{
        m.ellipsoid(0,.035,.201,.021,.024,.021,gleam,8,5);
        m.curve([[0,.043,.153,.04,brass],[0,.08,.147,.067,gold],
          [0,.127,.157,.048,gold],[0,.173,.167,.002,gleam]],8);
      });
    }
    m.ellipsoid(0,.093,0,.097,.101,.097,gold,9,7);
  },.907,.153,.031);
}
function cheeks(m,sun,star){
  const c=star?ivory:sun?blond:body;
  m.lathe([[-.224,0,0,c,.113],[-.2,.179,.14,c,.094],[-.147,.26,.194,c,.091],
    [-.06,.299,.222,c,.081],[.039,.281,.231,c,.062],[.147,.237,.181,c,.047],
    [.193,.176,.119,c,.043],[.222,.081,.078,c,.033],[.235,0,0,c]],21,true);
  for(const d of sides){
    m.group(d*.197,.153,.11,d*.471,()=>{
      pinna(m,d,.093,.091,c,sun?0xf8a851:0xe99684);
      if(star)m.curve([[0,-.012,0,.075,ivory],[d*.072,.042,-.017,.069,ivory],
        [d*.119,.119,-.031,.003,ice]],8);
    });
    if(star)for(let j=0;j<3;j++){
      const y=.073-j*.066;
      m.curve([[.191*d,y,.118,.068,ivory],[.243*d,y-.036,.107,.055,cream],
        [.327*d,y-.074,.058,.017,ivory],[.361*d,y-.08,.021,.002,ivory]],7);
    }
    gaze(m,d*.111,.021,.268,.043,star?1.091:1.218,star?0x61abca:0xbb682b,.438,.941);
    blush(m,d*.193,-.061,.246,sun?.047:.062,.696,sun?0xf69067:0xf88583);
  }
  if(!sun){
    const lip=star?dark:0x5a2f33;
    surface(m,finish.wet,()=>{
      m.lathe([[-.061,0,0,lip,.33],[-.04,.031,.022,lip,.333],
        [-.02,.052,.025,lip,.331],[-.008,.061,.021,0x9a5142,.329],
        [.004,.035,.022,lip,.324],[.005,0,0]],14,true,true);
      if(!m.coarse)for(const d of sides){
        m.ellipsoid(d*.027,-.028,.352,.014,.007,.007,0x2c1720,8,5);
        m.ellipsoid(d*.019,-.011,.351,.007,.003,.002,cream,7,4);
      }
    });
  }
  if(star){
    m.group(0,.133,.258,0,()=>badge(m,0,0,.025,.095,gold,4),1,-.206);
    m.curve([[.012,.147,.26,.021,lake],[.044,.232,.209,.049,lapis],
      [.001,.283,.09,.073,lake],[-.081,.306,-.032,.064,0x1479cf],
      [-.181,.341,-.237,.015,ice],[-.198,.388,-.335,.001,ice]],9);
  }
}
function head(m,p,sun,star){
  const open=p.drive*(p.spent?.236:1);
  joint(m,p,0,star?-.242:.267,.189,.047,.191,chip=>{
    if(!chip&&!sun)for(const d of sides)for(let j=0;j<4;j++){
      const r=(star?.967:.62)-j*.024;
      scroll(m,d*.235,.227-.108*j,.049,d,r,star?lapis:poppy,star?0x739cf7:0xff8032,d*(.219-.219*j),d*.56);
    }
    sculpture(m,p.key+'/locks/'+chip,q=>mane(q,sun,star,chip));
  });
  if(sun&&!p.arm){
    m.group(0,.535+.024*p.beat,-.033,0,()=>{
      loop(m,0,0,0,.187,.187,.029,brass,22);
      loop(m,0,0,-.014,.186,.186,.025,gold,24);
      if(!m.coarse)loop(m,0,0,-.029,.187,.187,.011,gleam,24);
    },1,1.571,.092*p.beat);
  }
  sculpture(m,p.key+'/cheeks',q=>cheeks(q,sun,star));
  const mouth=chipped=>{
    if(open>.081){
      m.ellipsoid(0,-.103,.293,.119,.051+open*.071,.059,dark,15,8);
      m.ellipsoid(0,-.122-open*.028,.323,.075,.023+.022*open,.031,0xf8736b,11,7);
      for(const d of sides)if(!chipped||d<0)m.frustum(.077*d,-.079,.339,.002,.021,.061*open+.016,cream,7);
    } else frown(m,0,-.083,.303,.092);
  };
  if(sun)joint(m,p,1,.087,-.091,.328,.108,mouth);
  else mouth(false);
  if(!sun){
    m.ellipsoid(0,-.177-.071*open,.213,.117,.057,.079,ivory,10,6);
    for(const d of sides){
      const y=-.049+.029*open;
      m.ellipsoid(d*.072,y,.284,.083,.05,.052,ivory,14,8);
      if(!m.coarse)for(let j=0;j<3;j++){
        const q=y+.014-.014*j;
        m.ellipsoid(d*(.091+.009*j),q,.334-.004*j,.005,.005,.003,0x9d593d,6,3);
        piping(m,t=>[d*(.108+.164*t+.039*Math.sin(2.231*t)),q+t*(.051-.038*j)-.037*t*t,
          .328-.018*t-.061*t*t],7,t=>.0028*(1-.931*t),ivory,5);
      }
    }
  }
}

// Singa carries a wavy keris. All sections share the animated right grip,
// including the pommel on the palm side of the guard.
function keris(m,lost) {
  m.frustum(0,0,0,.032,.031,.224,0x85411e,8);
  m.ellipsoid(0,-.111,0,.042,.034,.043,gold,10,6);
  for(let i=-2;i<=2;i++)m.frustum(0,i*.032,0,.035,.035,.011,gold,9);
  m.ellipsoid(0,.139,0,.137,.042,.045,brass,11,6);
  m.ellipsoid(0,.151,.011,.138,.029,.044,gold,11,6);
  gem(m,0,.143,.046,.039,red);
  const n=lost?4:16;
  const at=(i,d)=>{
    const u=i/16,r=.056*(1-u**1.31);
    return [r*d+.019*Math.sin(17*u),.158+.432*u,d===0?.029*(1-u):0];
  };
  for(let i=0;i<n;i++)for(const d of sides) {
    m.quad(at(i,d),at(i,0),at(i+1,0),at(i+1,d),d===1?0xe99019:0xffdb50);
    const a=at(i,0),b=at(i+1,0);
    a[2]*=-1;b[2]*=-1;
    m.quad(at(i,d),a,b,at(i+1,d),d===1?gold:brass);
    if(!m.coarse)m.rod(...at(i,d),...at(i+1,d),.004,gleam,4);
  }
}
function lion(m,p){
  const sun=p.key==='lion_of_light',star=p.key==='starfall_lion';
  const royal=!sun&&!star;
  const skin=star?ivory:sun?blond:body;
  const lean=.106*p.drive-.081*p.prep,h=.367+.011*p.beat+.044*Math.abs(p.step);
  const fur=sun?dawn:star?lapis:poppy;
  const sway=Math.sin(p.t*3.03)*.057;
  // Back legs are tucked under the haunches while resting. The entire
  // chest rolls over the leading paw when it comes down.
  m.ellipsoid(0,h-.046,-.046,.299,.301,.333,skin,14,9);
  m.ellipsoid(0,h+.124,.046+lean,.244,.283,.263,skin,13,8);
  if(!m.coarse)surface(m,finish.fur,()=>m.group(0,h+.124,.046+lean,0,()=>{
    pelage(m,[.244,.283,.263],-1.883,1.883,.318,.748,.058,skin,ivory,14);
  }));
  for(const d of sides){
    const foot=Math.max(0,p.step*d);
    m.ellipsoid(d*.224,.207+.041*foot,-.15,.167,.198,.21,skin,12,7);
    pad(m,d*.277,.078+.062*foot,-.039-.092*p.step*d,.101,skin,null);
    if(star)for(let i=0;i<2;i++)m.curve([[.331*d,.217+.064*i,-.241,.022,brass],
      [.405*d,.255+.061*i,-.156,.021,gold],[.351*d,.201+.042*i,-.062,.012,gleam]],6);
    const strike=d>0;
    const z=.224+.087*p.step*d+(strike?.208*p.drive-.066*p.prep:0);
    const y=.096+(strike?(royal?.235:.011)+.132*p.prep+.113*p.drive:0)+.081*Math.max(0,-p.step*d);
    const x=d*(royal&&strike?.382:.149)+p.drive*.039;
    m.curve([[d*.189,h+.113,.061+lean,.104,skin],[d*.193,h-.012,.081+lean,.112,skin],
      [x,y+.088,z-.064,.091,skin],[x,y,z,.101,skin]],11);
    const paw=broken=>{
      if(royal&&strike){
        m.group(x,y,z+.091,.111,()=>keris(m,broken),1,.173+p.drive*1.021-p.prep*.917,-.27+p.drive*.857);
        m.ellipsoid(x,y,z+.062,.094,.106,.102,skin,11,6);
        for(let j=-1;j<=1;j++)m.ellipsoid(x+.026,y+.052*j,z+.136,.066,.039,.061,skin,10,6);
      }else {
        pad(m,x,y,z,star?.137:.118,skin,star?gold:null,broken);
        if(star&&!broken)for(const side of sides){
          m.curve([[x,y+.15,z+.019,.015,gold],[x+side*.062,y+.101,z+.069,.021,gold],
            [x+side*.117,y+.069,z-.003,.007,gleam]],6);
          m.curve([[x,y+.215,z-.021,.016,gold],[x+side*.054,y+.164,z+.003,.015,gold],
            [x+side*.079,y+.133,z-.016,.004,gleam]],6);
        }
      }
    };
    if(!sun&&strike)joint(m,p,1,x,y,z+.108,.151,paw);
    else paw(false);
  }
  const tip=[-.488+sway*.632,.422+.04*p.beat,star?-.512:-.197];
  m.curve([[0,h-.085,-.239,.069,skin],[-.17,.206,-.401,.049,skin],
    [-.36,.182,-.416,.043,skin],[-.479,.232,-.371,.039,skin],[...tip,.031,skin]],9);
  tuft(m,...tip,star?.962:.818,-1,fur,sun?gold:star?ice:0xff7443,.031+sway,.103);
  if(star)for(const i of sides)tuft(m,tip[0]+i*.036,tip[1]-.012,tip[2]+.014,.687,i,lake,ice,-i*.324+sway,.099);
  joint(m,p,2,0,h+.084,.316+lean,.103,broke=>{
    if(!broke){
      m.curve([[-.221,h+.181,.127+lean,.017,brass],[-.161,h+.136,.247+lean,.019,gold],[0,h+.087,.314+lean,.016,gold],[.161,h+.136,.247+lean,.019,gold],[.221,h+.181,.127+lean,.016,brass]],7);
      gem(m,0,h+.067,.331+lean,.063,star?ice:sun?0x3abf69:gold);
    }else m.ellipsoid(0,h+.15,.307+lean,.091,.069,.059,skin,8,5);
  });
  m.group(.034*p.step,h+(star?.414:.42)+.012*p.beat-.043*p.prep-.085*p.drive,.093+lean,
    .069*p.step-.109*p.drive,()=>head(m,p,sun,star),1,-.021-.221*p.drive+.133*p.prep,.027*p.beat);
}
export const royalLions={
  lion_of_light:rig(lion,1.119,1.409,blond,dawn,gold),
  starfall_lion:rig(lion,1.186,1.293,ivory,lapis,ice),
  singa_of_temasek:rig(lion,1.173,1.392,body,poppy,gold),
};
