import {burningTail,relic} from './guardians.js';
import {newMane,runner} from './mantles.js';
import {whiskers} from './maneForms.js';
import {contour,marking,rosette} from '../creatures/contour.js';
import {haunch,ruff} from '../creatures/detail.js';
import {cloudCoat,spottedPaw} from './leopard.js';
import {flukes} from './flukes.js';
import {stormTrain,stormCoat,stormPaw} from './squall.js';
import {scroll} from './brush.js';
import {joint,gem,loop,bead,shade,sides,gold,brass,gleam,cream,ice,red,teal,slate} from './forms.js';
import {lionPaw} from './lionpaw.js';
import {tuft,ink,sculpture} from './finish.js';
import {catFace,catKind} from './pelt.js';
import {pageant} from './pageant.js';
import {plume} from './flight.js';

// The panther's violet crest flows from the shoulder towards the hip.
// Carry a narrow pink edge round the bend to separate overlapping locks.
function plumeLock(m,x,y,z,d,lift,length){
  m.group(x,y,z,0,()=>{
    const arc=[[0,0,0,.037,0x4a245a],[.031*d,.063,.004,.059,0x773398],
      [.049*d,.122,-.059,.051,0xae4cdc],[.058*d,.107,-.133,.043,0x9d34ca],
      [.059*d,.084,-.193,.028,0x8e25bc],[.076*d,.101,-.243,.021,0xc45bf0],
      [.088*d,.154,-.266,.012,0xf185fb],[.083*d,.186,-.233,.001,0xffc3ff]];
    m.curve(arc,9);
    if(!m.coarse)for(const k of [-1,1]){
      const ridge=arc.slice(1).map(([a,b,c,r],j)=>[a+d*r*.83,b+k*r*.54,c,
        j===6?.001:r*.13,k<0?0x692785:j<2?0xfdb6ff:0xf97df6]);
      m.curve(ridge,5);
    }
  },length,lift,-.32*d);
}
function fit(m,p,s,chip) {
  const {c,k,accent}=p;
  const r=s.ash?.279:s.shadow?.226:s.hunter?.249:s.cat?.298:.277;
  const bib=s.storm?0x333345:s.hunter&&!s.ash&&!s.cloud?k:s.clock?gold:s.royal?c:cream;
  const b=s.moon?.696:s.royal?.94:1.111;
  const flank=contour(m,[[-.498*b,0,.018,.018],[-.424*b,r*.612,-.121,.142],
    [-.318*b,r*.891,-.139,.209,.111],[-.181*b,r*.859,s.hunter?-.084:-.122,.19,.147],
    [-.019*b,r*.964,s.hunter?-.122:-.161,.215,.129],[.111*b,r,-.196,.233,.144],
    [.228*b,r*.904,-.205,.237],[.328*b,r*.711,-.168,.202],
    [.398*b,r*.454,-.088,.147],[.444*b,0,.054,.054]],
    c,{n:20,belly:bib,bib:-.561,back:shade(c,.933)});
  if(chip)return;
  if(!s.royal)for(const d of sides){
    ruff(m,r*.92*d,.074,.074,1.339*d,.174*d,.127,.114,c,shade(c,1.143),6);
    ruff(m,r*.787*d,.054,-.179,1.923*d,.274*d,.086,.12,c,shade(c,1.089),4);
  }
  if(s.tiger||s.matron){
    for(const d of sides)for(let i=0;i<6;i++){
      const z=.258-i*.134;
      marking(m,flank,[[z,0,.023],[z-.027,.49*d,.034],[z+.011,.851*d,.029],
        [z+.029,d*1.187,.017],[z-.014,d*(1.51+.319*(i%2)),.002]],k);
      if(i%2&&!m.coarse)marking(m,flank,[[z-.021,.517*d,.001],
        [z-.049,.962*d,.014],[z-.034,1.458*d,.001]],k);
    }
  }
  if(s.cloud)cloudCoat(m,flank);
  if(s.storm)return stormCoat(m);
  if(s.shadow){
    for(const d of sides){
      for(let j=0;j<3;j++){
        plumeLock(m,(.118+.039*j)*d,.152-.052*j,.183-.108*j,d,.233-j*.171,1.08-j*.123);
        if(m.coarse)continue;
        for(let i=0;i<3;i++)rosette(m,flank,.161-.155*j-.028*(i%2),d*(1.225+.289*i),
          .035,.112,0x322341,0x493254);
      }
    }
  }else if(s.ash){
    // Broken charcoal stripes continue around the back, becoming wider
    // where they cross the haunch. Leave the white bib untouched.
    for(const d of sides)for(let i=0;i<6;i++){
      const z=.235-i*.121;
      marking(m,flank,[[z,.053*d,.011],[z+.026,.576*d,.039],
        [z-.011,.917*d,.026],[z-.069,1.423*d,.042],
        [z-.038,1.742*d,.026],[z-.013,2.008*d,.001]],i%2?k:0x54285e,.009);
      if(i%2===1)marking(m,flank,[[z-.041,1.163*d,.014],
        [z-.111,1.292*d,.011],[z-.133,1.434*d,.001]],0x5c3666,.01);
    }
    const hue=accent,light=0xd68bf5;
    for(const d of sides)for(let i=0;i<5;i++){
      const z=.189-i*.116;
      m.group(d*(.144+.033*Math.sin(i)),.142,z,0,()=>{
        tuft(m,0,0,0,.822,d,hue,light,-d*(.417+i*.128),.074);
      },1,-.759-.11*i);
    }
    for(const d of sides)for(let i=0;i<3;i++){
      const tint=0x874996;
      scroll(m,d*.181,.173-.029*i,.171-.156*i,d,.851,tint,light,-.193*d,d*1.217);
    }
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
  const end=[(s.clock?.553:s.nian?.37:.426)+wave,
    (s.clock?.754:s.jasper?.88:s.matron?.588:.661)+rise-.094*drive,-.397+.094*prep];
  if(s.jasper&&!p.form?.lair)return burningTail(m,p,y,wave);
  if(s.storm)return stormTrain(m,p,y,wave);
  if(s.moon)return flukes(m,p,true);
  // The tail balances the shoulders during a rake. The leopard's
  // longer tail sinks behind the haunch before the tip rises.
  if(s.shadow&&p.form?.lair){
    // One root parts into a long balancing plume and a second, shorter
    // counterweight. They trail the paw at different points in the stride.
    for(const d of sides){
      const h=(d<0?.81:.971)+d*.073*Math.sin(3*t+.61*d)-.132*drive;
      const x=.589+d*wave-.094*prep;
      const tip=[d*(x-.152),h-.017,-.525+.105*drive];
      const path=[[0,y+.035,-.348,.078,c],[.052*d,y-.006,-.481,.072,c],
        [.127*d,y-.061,-.628,.066,c],[.269*d,.284,-.759,.061,k],[d*.381,.315,-.781,.055,c]];
      for(let i=0;i<8;i++){
        const a=-1.24+.393*i,u=i/7;
        path.push([d*(x-.094+.158*Math.cos(a)),.328+(h-.328)*(.481+.519*Math.sin(a)),
          -.757+.149*u+.074*u*u+.08*u*drive,.056-.022*u,i<3?k:c]);
      }
      path.push([...tip,.017,accent]);
      m.curve(path,9);
      m.group(...tip,.71*d,()=>{
        for(let j=-1;j<2;j++)plumeLock(m,.028*d*j,.017*j,0,d,.523*d-.83*j,.911+.032*j);
      },1,.342,.215*beat*d);
    }
    return;
  }
  if(s.hunter){
    const a=s.cloud?.128:s.shadow?.169:.248,q=s.shadow?.174:s.cloud?.108:.162;
    const b=s.shadow?.207:.046,bend=wave+.072*drive-.091*prep;
    const tail=[[0,y+.058,-.407,.071,c],[.049,y+.077,-.536,.069,c],
      [.12,y-.013,-.657,.059,k],[.188,a+.038,-.749,.056,c],
      [.281,a,-.826,.053,k],[.339,a+.018,-.881,.048,c],
      [.393+bend*.27,a+.124,-.941,.045,k],
      [.391+bend*.67,a+.237,-.895,.042,c],
      [.357+bend,a+.252+q*.57+rise*.59,-.817,.038,k],
      [.279+bend,a+.264+q*.71+rise,-.806,.035,c],
      [.238+bend,a+.217+q*.78+rise,-.87,.019,k],
      [.236+bend,a+.201+q*.78+rise,-.883,.002,k]];
    if(s.ash){
      const arch=.139*prep-.094*drive;
      for(let i=2;i<tail.length;i++){
        const u=(i-1)*.1;
        tail[i][0]=-(.104+u*.473+.197*Math.sin(u*4.213)+bend*u);
        tail[i][1]+=.267*Math.sin(2.364*u)+u*arch;
        tail[i][2]+=.183*u;
        tail[i][3]*=1.412;
      }
    }
    if(s.shadow)for(let j=4;j<tail.length;j++){
      const u=(j-3)/8;
      tail[j][1]+=.247*u+.082*Math.sin(Math.PI*u);
      tail[j][0]+=.145*Math.sin(Math.PI*u);
    }
    m.curve(tail,10);
    if(s.shadow){
      const [x,h,z]=tail[8];
      m.group(x,h,z,-.34,()=>{
        plumeLock(m,-.019,0,0,-1,.274,1.046);
        plumeLock(m,-.014,-.047,0,1,-.339,.774);
      },1,0,.392-.151*beat);
    }else if(s.ash){
      const [x,h,z]=tail[9];
      for(let j=-1;j<=1;j++)m.curve([[x+.016,h-.066,z-.018,.031,k],
        [x-.013,h+.016+j*.029,z+.008,.038,k],
        [x-.052-b*.25,h+.014+j*.048,z+.011,.032,s.ash?0xa663de:k],
        [x-.101-b*.36,h-.042+j*.047,z-.047,.024,accent],
        [x-.166-b*.48,h-.01+j*.052,z-.076,.012,accent],
        [x-.153-b*.52,h+.048+j*.055,z-.072,.002,accent]],7);
    }
    return;
  }
  const path=[[0,y,-.321,.076,c],[.101,.301,-.543,.055,c],[.244,.258,-.663,.049,k],
    [.369,.282,-.642,.046,c],[.461,.364,-.571,.045,k],
    [.502+wave*.26,.471+rise*.192,-.488,.044,c],
    [.496+wave*.624,.584+rise*.672-.051*drive,-.426,.043,k],
    [...end,.042,c],[end[0]-.066,end[1]+.018,end[2]+.027,.039,k],
    [end[0]-.103,end[1]+.01,end[2]+.029,.028,k],
    [end[0]-.122,end[1]-.004,end[2]+.025,.002,k]];
  if(s.jackal) {
    for(let i=-1;i<=1;i++){
      const x=.37+.126*i,h=.559+rise-.067*i;
      m.curve([[0,y,-.282,.091,c],[.166,.249,-.429,.104,c],[x*.886,.24,-.473,.117,k],
        [x,.41,-.458,.112,c],[x+.061,h,-.431,.077,cream],[x-.021,h+.163,-.383,.002,cream]],10);
    }
    return;
  }
  if(s.sultan||s.harimau){
    const side=s.sultan?1:-1;
    for(let i=1;i<path.length;i++){
      const u=i/(path.length-1);
      path[i][0]*=side*(s.sultan?.976:1.153);
      path[i][1]+=u*(s.sultan?.238:-.104);
      path[i][2]+=u*.146;
      path[i][3]*=s.sultan?1.216:1.114;
    }
  }
  m.curve(path,9);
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
  }else if(s.jasper||s.nian) {
    for(let j=-1;j<=1;j++)m.group(...end,.463,()=>{
      const tint=red;
      tuft(m,j*.029,0,0,.662,j||1,tint,s.jasper?gold:cream,.719+j*.561,.084);
    },1,-.397+.27*beat);
  }
}
function claw(m,p,s,y,d,b){
  const {c,drive,step,prep}=p;
  const leading=d<0&&b>0;
  const reach=leading?drive:b>0&&s.hunter?.741*drive:0;
  const rest=(1-drive)*(1-prep)*(1-(p.walk||0));
  const stride=s.ash?.103:s.shadow?-.078:s.jasper?.133:s.nian?.081:s.clock?.041:s.harimau?.136:s.sultan?-.083:s.moon?.049:0;
  const perched=s.jasper&&leading&&!p.spent&&!p.maim;
  const z=(s.hunter?.331:.228)*b-.063+.083*d*step*b+reach*.307+rest*stride*b*d+
    (perched?.271:s.jasper&&leading?.119:s.harimau&&b>0?.103:s.clock&&leading?.147:0)*rest;
  // The guardian strikes over the relic. The full length of the toes
  // must clear its rim on both the forward stroke and the recovery.
  const h=perched?.393+.081*prep+.037*reach+.062*Math.max(0,-step):
    .093+.064*Math.max(0,d*step*b)+reach*.108+(leading?.117*prep+(s.clock?.137:s.jasper?.097:0)*rest:0);
  const x=(s.ash?.218:s.shadow?.184:s.hunter?.199:perched?.244+.067*reach:.204)*d;
  const draw=chip=>{
    const shoulderZ=b*.257-.086+(s.ash&&b>0?.057*reach:0);
    haunch(m,.163*d,y+(b>0?.032:.026),shoulderZ,x,h,z,b>0?.087:.092,c,b>0,d,s.royal||s.ash);
    const polish=s.jasper||s.nian||s.clock;
    const nail=polish?gold:s.storm?ice:s.shadow?0xde9cff:s.ash?ink:cream;
    const coat=s.nian||s.moon?cream:c;
    const width=s.cloud?.11:s.jackal?.103:s.storm?.126:s.matron?.111:.118;
    lionPaw(m,x,h,z,d,b>0?width:width*.922,coat,chip?null:nail,chip?0:reach,
      (s.sultan||s.cloud)&&!chip?cream:coat,s.shadow||s.cloud||s.tiger);
    if(s.sultan&&!chip){
      for(let i=0;i<2;i++)m.curve([[x+.04*d,h+.143-.036*i,z-.137,.008,p.k],
        [x+.09*d,h+.128-.037*i,z-.062,.017,p.k],[x+.033*d,h+.126-.031*i,z+.034,.002,p.k]],6);
    }
    if(s.cloud&&!chip)spottedPaw(m,x,h,z,d,b);
    if(s.storm&&!chip)stormPaw(m,x,h,z,d);
    if(s.jackal||polish||s.harimau){
      const ring=s.jackal?slate:s.clock?teal:s.harimau?red:gold;
      m.frustum(x,h+.093,z-.057,.115,.102,.072,ring,11);
      m.frustum(x,h+.061,z-.057,.121,.12,.019,gold,11);
      gem(m,x,h+.101,z+.061,.036,s.jasper?teal:s.clock?red:gold);
    }

  };
  if(!s.bite&&leading)joint(m,p,1,x,h,z+.109,.118,draw);
  else if(s.shadow&&b<0&&d>0)joint(m,p,2,x,h,z+.064,.114,draw);
  else draw(false);
}
function neck(m,p,s,y){
  const {c,beat,drive,prep}=p;
  if(s.shadow)for(const d of sides){
    scroll(m,d*.178,y+.211,-.232,d,1.04,0x9654c8,p.accent,d*(.073+.152*p.beat),d*.936);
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
  if(s.jasper&&!p.spent&&!p.maim)relic(m,p);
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
  if(s.jasper&&!p.form?.lair)p={...p,c:p.hurt>.32?0xff8134:0xca3720};
  const {drive,step,beat,prep}=p;
  const pounce=s.hunter?Math.sin(Math.PI*drive)*.069:0;
  const y=(s.storm?.328:s.shadow?.38:s.hunter?.362:s.matron?.332:s.jackal?.39:s.jasper?.445:s.clock?.376:s.harimau?.343:s.sultan?.422:.391)+.044*Math.abs(step)-.056*prep+pounce;
  const rest=(1-drive)*(1-prep)*(1-.79*(p.walk||0));
  const reach=s.ash?.078:s.shadow?.059:s.moon?.037:s.clock?-.059:s.jasper?.037:s.nian?.122:s.harimau?.143:s.sultan?.027:0;
  const rise=s.ash?-.115:s.shadow?.054:s.moon?.056:s.clock?.026:s.nian?-.101:s.harimau?-.059:s.sultan?.096:0;
  const h=y+rise*rest+(s.royal?.411:s.storm?.119:s.hunter?.181:s.cat?.249:.28)+.039*beat-(s.hunter?.048:.029)*drive-.036*prep;
  train(m,p,s,y);
  m.group(0,y,-.064,0,()=>runner(m,p,s));
  const body=chip=>m.group(0,y,-.104,0,()=>sculpture(m,'flanks/'+p.key+'/'+p.c+'/'+chip,q=>fit(q,p,s,chip)),
    1,s.hunter?(s.storm?.226:.151)+.16*prep-.131*drive:.057);
  if(s.royal)body(false);
  else joint(m,p,0,.144,y+.179,-.119,.157,body);
  for(const d of sides)for(const b of sides)if(b>0||!s.moon)claw(m,p,s,y,d,b);
  const headZ=(s.storm?.354:s.ash?.337:s.hunter?.311:s.jackal?.283:.224)+drive*.191-.046*prep+rest*reach;
  m.curve([[0,y+.044,.057,.156,p.c],[0,y+.082,.124,.197,p.c],
    [0,h-.046,headZ-.094,.174,p.c],[0,h,headZ,.105,p.c]],12);
  neck(m,p,s,y);
  const turn=s.ash?.141:s.shadow?-.117:s.clock?-.174:s.harimau?.149:s.sultan?.118:s.jasper?.204:s.moon?-.181:s.nian?.185:0;
  const pitch=s.ash?-.122:s.shadow?.123:s.moon?-.178:s.clock?-.087:s.nian?.138:s.jasper?.071:s.sultan?-.111:0;
  m.group(0,h,headZ,step*.113+beat*.053+turn*rest,()=>{
    newMane(m,p,s);
    whiskers(m,p);
    if(s.royal)pageant(m,p,s);
    else catFace(m,p,s);
  },s.cat?1.09:s.hunter?.926:s.clock?1.135:s.jasper?1.102:s.royal?1.035:.97,
    .199*drive-.152*prep+pitch*rest,s.clock?.159*beat+.116*rest:.033*step);
}
