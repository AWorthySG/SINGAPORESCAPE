import {scroll} from './brush.js';
import {joint,gem,badge,loop,bead,shade,sides,gold,brass,gleam,cream,ice,red,teal,pink,slate} from './forms.js';
import {pad,tuft,ink,sculpture} from './finish.js';
import {catFace,catKind} from './pelt.js';
import {pageant} from './pageant.js';
import {plume} from './flight.js';

function fit(m,p,s,chip) {
  const {c,k,accent}=p;
  const r=s.hunter?.249:s.cat?.298:.277;
  m.ellipsoid(0,0,0,r,.256,.429,c,16,10);
  m.ellipsoid(0,-.059,.151,r*.834,.203,.316,s.hunter&&!s.ash?k:s.clock?gold:s.royal?c:cream,14,9);
  if(chip)return;
  if(s.tiger||s.cloud||s.matron){
    for(const d of sides)for(let i=0;i<5;i++) {
      const z=.183-i*.114;
      const width=r*Math.sqrt(1-(z/.43)**2);
      const h=width*.934;
      if(s.cloud){
        m.ellipsoid(d*width*.866,h*.381,z,.051,.087,.052,k,9,6);
        m.ellipsoid(d*width*.923,h*.396,z,.043,.054,.032,0xcd7425,8,5);
        bead(m,d*width*.471,h*.827,z,.037,k);
      } else {
        m.curve([[0,h*.939,z,.031,k],[d*width*.54,h*.798,z-.034,.035,k],
          [d*width*.844,h*.525,z+.019,.027,k],[d*width*1.01,h*.103,z-.013,.007,k]],8);
      }
    }
  }
  if(s.cloud)for(const d of sides){
    m.curve([[d*.083,.198,-.311,.012,ice],[d*.179,.236,-.276,.029,cream],
      [d*.288,.183,-.213,.041,0xc4cde7],[d*.361,.258,-.297,.019,cream],
      [d*.371,.303,-.301,.009,cream],[d*.303,.286,-.241,.001,cream]],7);
    for(let i=0;i<4;i++){
      m.group(d*.267,-.021,.136-.109*i,d*1.571,()=>{
        loop(m,0,0,0,.042,.062,.011,k,9);
        bead(m,0,0,0,.014,brass);
      });
    }
  }
  if(s.hunter){
    const hue=s.ash?accent:k,light=s.ash?0xd68bf5:s.storm?0x6e8abd:0xc06af2;
    for(const d of sides)for(let i=0;i<5;i++){
      const z=.189-i*.116;
      m.group(d*(.144+.033*Math.sin(i)),.142,z,0,()=>{
        tuft(m,0,0,0,.822,d,hue,light,-d*(.417+i*.128),.074);
      },1,-.759-.11*i);
    }
    for(const d of sides)for(let i=0;i<3;i++){
      const tint=s.storm?0x334062:s.ash?0x874996:0x794399;
      scroll(m,d*.181,.173-.029*i,.171-.156*i,d,.851,tint,light,-.193*d,d*1.217);
    }
    if(s.storm)for(const d of sides)m.sweep([[.156*d,.186,-.257,.009,ice],[.227*d,.103,-.13,.014,ice],
      [.242*d,.078,-.15,.015,ice],[.246*d,.029,-.003,.003,ice]],5);
  }
  if(s.jackal||s.matron||s.jasper||s.clock){
    for(let i=0;i<5;i++) {
      const hue=s.jasper?gold:s.jackal?slate:s.matron?0xd98125:teal;
      const z=.114-i*.086;
      for(const d of sides){
        m.group(d*.181,.096,z,0,()=>{
          m.ellipsoid(0,0,0,.111,.167,.064,hue,9,6);
          if(!m.coarse)m.curve([[-.027*d,.12,.044,.006,brass],[d*.091,0,.047,.01,gold],[d*.044,-.15,.009,.003,gleam]],6);
          if(i%2===0)bead(m,d*.103,0,.017,.024,s.clock?gold:s.jasper?red:gleam);
        },1,-.351,-d*.416);
      }
    }
  }
}

function train(m,p,s,y){
  const {t,c,k,accent,drive,prep,beat}=p;
  const rise=.084*Math.sin(t*3.021),wave=.078*Math.sin(3.021*t-.476);
  const end=[.426+wave,.661+rise-.094*drive,-.397+.094*prep];
  if(s.moon){
    m.curve([[0,y,-.138,.259,teal],[.057,.231,-.332,.202,0x237fbb],[.267,.163,-.419,.156,0x64c3ed],
      [.431,.263,-.401,.128,0x4373b6],[.47,.46,-.387,.101,0x53bfdc],[...end,.067,ice]],12);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)m.ellipsoid(.349+i*.035,.201+j*.052,-.293-.003*j,.028,.039,.023,
      (i+j)%2?0xaaeaff:0x517ec6,8,5);
    joint(m,p,2,...end,.124,chip=>{
      if(!chip)for(const d of sides)plume(m,...end,.104,.289,0x6078ba,-d*.821,.149+wave,ice);
    });
    return;
  }
  const path=[[0,y,-.321,.081,c],[.118,.256,-.548,.06,c],[.289,.271,-.661,.059,k],
    [.401,.361,-.584,.05,c],[.459,.441,-.507,.055,k],[.479,.554+rise*.471,-.442,.057,c],
    [...end,.062,k],[end[0]-.096,end[1]-.018,end[2]+.033,.049,c]];
  if(s.jackal) {
    for(let i=-1;i<=1;i++){
      const x=.37+.126*i,h=.559+rise-.067*i;
      m.curve([[0,y,-.282,.091,c],[.166,.249,-.429,.104,c],[x*.886,.24,-.473,.117,k],
        [x,.41,-.458,.112,c],[x+.061,h,-.431,.077,cream],[x-.021,h+.163,-.383,.002,cream]],10);
    }
    return;
  }
  m.curve(path,9);
  if(s.cat||s.tiger)for(let i=2;i<=5;i++) {
    const [x,y,z]=path[i];
    bead(m,x,y,z,.061,i%2?c:k);
  }
  if(s.matron)joint(m,p,2,...end,.099,chip=>{
    if(!chip) {
      for(const d of sides)loop(m,end[0]+.045*d,end[1],end[2]+.042,.043,.059,.017,gold,9);
      gem(m,end[0],end[1],end[2]+.069,.042,ice);
    }
  });
  if(s.clock) {
    m.group(...end,0,()=>{
      m.rod(0,-.124,0,0,.129,0,.027,gold,8);
      for(const d of sides)loop(m,d*.063,.131,0,.062,.071,.022,gold,14);
      bead(m,0,.021,0,.046,red);
    },1,0,beat*.227);
  }else if(s.hunter||s.jasper||s.nian) {
    for(let j=-1;j<=1;j++)m.group(...end,.463,()=>{
      const tint=s.ash?accent:s.jasper||s.nian?red:k;
      tuft(m,j*.029,0,0,.662,j||1,tint,s.jasper?gold:s.nian?cream:s.ash?pink:accent,.719+j*.561,.084);
    },1,-.397+.27*beat);
  }
}
function claw(m,p,s,y,d,b){
  const {c,drive,step,prep}=p;
  const leading=d<0&&b>0;
  const reach=leading?drive:b>0&&s.hunter?.741*drive:0;
  const z=(s.hunter?.331:.228)*b-.063+.083*d*step*b+reach*.307;
  const h=.093+.064*Math.max(0,d*step*b)+reach*.108+(leading?.117*prep:0);
  const x=(s.hunter?.247:.219)*d;
  const draw=chip=>{
    m.curve([[.176*d,y-.018,b*.192-.077,.118,c],[.219*d,y-.078,b*.149-.089,.112,c],
      [x,h+.064,z-.046,.089,c],[x,h,z,.068,c]],9);
    const polish=s.jasper||s.nian||s.clock;
    const nail=polish?gold:s.storm?ice:s.shadow?0xde9cff:s.ash?ink:cream;
    pad(m,x,h,z,.122,s.nian||s.moon?cream:c,nail,chip);
    if(s.jackal||polish||s.harimau){
      const ring=s.jackal?slate:s.clock?teal:s.harimau?red:gold;
      m.frustum(x,h+.093,z-.057,.115,.102,.072,ring,11);
      m.frustum(x,h+.061,z-.057,.121,.12,.019,gold,11);
      gem(m,x,h+.101,z+.061,.036,s.jasper?teal:s.clock?red:gold);
    }
    if(s.jasper&&leading&&!chip){
      m.ellipsoid(x,h+.031,z+.133,.128,.128,.128,gold,13,8);
      badge(m,x,h+.036,z+.261,.077,brass,8);
      for(let i=0;i<5;i++)m.group(x,h+.031,z+.133,0,()=>{
        loop(m,0,0,0,.127,.127,.006,brass,13);
      },1,i*.627,i*.261);
      gem(m,x,h+.038,z+.263,.043,red);
    }
  };
  if(!s.bite&&leading)joint(m,p,1,x,h,z+.109,.118,draw);
  else if(s.shadow&&b<0&&d>0)joint(m,p,2,x,h,z+.064,.114,draw);
  else draw(false);
}
function neck(m,p,s,y){
  const {c,beat,drive,prep}=p;
  if(s.shadow||s.storm)for(const d of sides){
    const wet=s.storm?0x627da4:0x9654c8;
    scroll(m,d*.178,y+.211,-.232,d,1.04,wet,s.storm?ice:p.accent,d*(.073+.152*p.beat),d*.936);
    if(s.storm&&!m.coarse)for(let j=0;j<3;j++)
      m.ellipsoid(d*.339,y+.146+.094*j,-.213-.092*j,.02,.038,.022,ice,7,5);
  }
  if(s.harimau||s.nian){
    m.frustum(0,y-.029,-.189,.334,.301,.071,red,14);
    m.frustum(0,y-.004,-.189,.339,.332,.017,gold,14);
    for(let j=-1;j<=1;j++)plume(m,.31,y-.033,-.218,.065,.221,red,2.277+j*.416,-.157,0x952443);
    if(s.harimau)m.group(.326,y+.083,-.061,.721,()=>{
      m.rod(0,-.176,0,0,.053,0,.028,brass,8);
      m.frustum(0,.031,0,.053,.046,.027,gold,9);
      gem(m,0,.064,.014,.033,cream);
    },1,.214,-.474);
  }
  if(s.jasper&&!p.spent){
    m.group(-.244,y-.048,.367+.087*drive,.161,()=>{
      m.ellipsoid(0,0,0,.166,.16,.162,0xf38d13,14,8);
      for(let j=0;j<6;j++)m.group(0,0,0,j*1.047,()=>{
        m.curve([[0,-.149,.014,.012,brass],[.052,-.047,.151,.014,gold],
          [.031,.086,.139,.013,gleam],[0,.153,.009,.009,brass]],6);
      });
    },1.03,.62*drive,p.step*.357);
  }
  if(s.band||s.clock||s.nian||s.jasper){
    const tint=s.clock?teal:s.harimau?red:s.jasper?brass:gold;
    m.group(0,y+.059,.103,0,()=>m.frustum(0,0,0,.235,.227,.047,tint,14),1,.282);
    const charm=chip=>{
      if(chip)return;
      m.group(0,y-.008,.359+.064*drive,0,()=>{
        if(s.clock){
          for(const d of sides){
            const x=d*(.163+.047*prep-.11*drive);
            m.group(x,-.047,0,-d*(.354+drive),()=>{
              m.ellipsoid(0,0,0,.114,.114,.031,gold,12,8);
              loop(m,0,0,.024,.09,.09,.009,brass,13);
              gem(m,0,0,.041,.037,red);
            });
          }
        }else if(s.nian) {
          for(const d of sides)for(let j=0;j<2;j++){
            m.group(d*(.051+.053*j),-.031*j,0,0,()=>{
              m.frustum(0,-.041,0,.032,.032,.151,red,9);
              for(const h of [-.101,.017])m.frustum(0,h,0,.033,.033,.021,gold,8);
              m.rod(0,.029,0,0,.081,0,.008,ink,5);
            },1,.126,d*.381);
          }
        }else {
          gem(m,0,0,0,s.jasper?.093:.067,s.harimau?cream:s.jasper?teal:ice);
        }
      },1,.117*beat,-.264*drive);
    };
    if(s.clock||s.harimau||s.jackal||s.nian)joint(m,p,2,0,y-.027,.362,.119,charm);
    else charm(false);
  }
}
export function cat(m,p){
  const s=catKind(p.key);
  const {drive,step,beat,prep}=p;
  const pounce=s.hunter?Math.sin(Math.PI*drive)*.069:0;
  const y=(s.hunter?.301:s.cat?.258:.366)+.044*Math.abs(step)-.056*prep+pounce;
  const h=y+(s.royal?.411:s.hunter?.181:s.cat?.249:.28)+.039*beat-(s.hunter?.048:.029)*drive-.036*prep;
  train(m,p,s,y);
  const body=chip=>m.group(0,y,-.104,0,()=>sculpture(m,'flanks/'+p.key+'/'+p.c+'/'+chip,q=>fit(q,p,s,chip)),
    1,s.hunter?.169+.16*prep-.131*drive:.057);
  if(s.royal)body(false);
  else joint(m,p,0,.144,y+.179,-.119,.157,body);
  for(const d of sides)for(const b of sides)if(b>0||!s.moon)claw(m,p,s,y,d,b);
  neck(m,p,s,y);
  m.group(0,h,(s.hunter?.294:.196)+drive*.191-.046*prep,step*.113+beat*.053,()=>{
    if(s.royal)pageant(m,p,s);
    else catFace(m,p,s);
  },s.cat?1.21:s.hunter?.996:1.035,.199*drive-.152*prep,s.clock?.107*beat:.033*step);
}
