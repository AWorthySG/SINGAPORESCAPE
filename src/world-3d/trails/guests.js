// Hidden Trails. Each visitor carries a prop from its two possible stories.
import {gold,brass,ink,pearl,bead,stroke,loop,badge,sides,tau,teak,red,pink,glass,
  jade,slate,grape} from '../field/details.js';

const tan=0xffcf88,rust=0xc86422,marine=0x194577,lagoon=0x25ccc9,cream=0xffebb3;
export function crown(m,x,y,z,r) {
  m.group(x,y,z,0,()=>{
    m.frustum(0,.043,0,.189,.212,.081,brass);
    for(let i=0;i<6;i++){
      const a=tau*i/6,c=Math.cos(a),s=Math.sin(a);
      m.rod(.162*s,.055,.162*c,.24*s,.196,.24*c,.035,gold);
      bead(m,.24*s,.196,.24*c,.037,i%2?gold:glass);
      m.tri([.249*s,.186,.249*c],[.2*Math.sin(a-.6),.08,.2*Math.cos(a-.6)],
        [.2*Math.sin(a+.6),.08,.2*Math.cos(a+.6)],gold);
    }
    badge(m,0,.08,.22,.072,lagoon);
  },r);
}
function eyes(m,x,y,z,r,c=marine){
  for(const d of sides) {
    m.ellipsoid(d*x,y,z,r,r*1.17,r*.507,ink,14,9);
    m.ellipsoid(d*x,y-r*.19,z+r*.241,r*.77,r*.811,r*.376,c,12,8);
    m.ellipsoid(d*x,y+r*.152,z+r*.344,r*.722,r*.85,r*.394,ink,11,7);
    bead(m,d*x-r*.285,y+r*.466,z+r*.682,r*.334,pearl);
    bead(m,d*x+r*.39,y-r*.56,z+r*.551,r*.148,pearl);
  }
}
export function mail(m,x,y,z,r) {
  m.group(x,y,z,.01,()=>{
    m.block(0,0,0,.325,.204,.053,cream,.018);
    stroke(m,[[-.145,.089,.028],[0,-.003,.029],[.145,.089,.028]],.009,brass);
    badge(m,0,-.005,.04,.043,red,6);
  },r,0,.163);
}
export function book(m,x,y,z,r) {
  m.group(x,y,z,0,()=>{
    for(const d of sides)m.group(0,0,0,-d*.383,()=>{
      m.block(.135*d,0,-.024,.29,.305,.064,teak);
      m.block(.132*d,0,.032,.257,.263,.086,cream,.016);
      for(let i=0;i<3;i++)m.box(.129*d,.064-i*.06,.078,.162-i*.017,.01,.009,brass);
    });
    m.rod(0,.145,.034,0,-.21,.034,.017,red);
  },r,-.148);
}
export function cap(m,x,y,z,r,blue) {
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,.232,.338,.112,blue?marine:pearl,18);
    m.ellipsoid(0,.06,0,.341,.068,.341,blue?0x286fc0:pearl,18,6);
    m.ellipsoid(0,-.054,.193,.256,.034,.183,ink,16,5);
    m.frustum(0,-.028,0,.268,.277,.028,gold,18);
    loop(m,0,.015,.309,.067,.069,.012,gold,12);
    badge(m,0,.015,.309,.062,blue?gold:marine);
  },r,0,-.085);
}
export function lantern(m,x,y,z,r,lit=true) {
  m.group(x,y,z,0,()=>{
    loop(m,0,.162,0,.046,.062,.009,brass,9);
    for(const d of sides)m.frustum(0,d*.118,0,.081,.069,.038,teak,9);
    m.ellipsoid(0,0,0,.117,.133,.117,lit?0xffeb70:slate,12,7);
    for(let i=0;i<5;i++){
      const a=tau*i/5,c=Math.cos(a),s=Math.sin(a);
      stroke(m,[[.066*s,.124,.066*c],[.118*s,.032,.118*c],[.109*s,-.062,.109*c],[.066*s,-.124,.066*c]],.009,gold);
    }
    m.rod(0,-.13,0,0,-.207,0,.026,red);
  },r);
}
function coat(m,id,t,done) {
  const cat=id==='cat',owl=id==='owl',mouse=id==='mouse',otter=id==='otter',keeper=id==='pangolin',courier=id==='squirrel';
  const fur=cat?rust:owl?0xa25125:mouse?0x998ba9:otter?0x32cbdd:keeper?tan:0xf18a32;
  const feet=otter?0x238fbc:mouse?pink:cat?ink:teak;
  const front=cat?marine:mouse?0x31789a:otter?lagoon:cream;
  const f=Math.sin(t*3.16),wave=Math.sin(t*4.72);
  if(courier){
    m.group(.064,.226,-.178,.24,()=>{
      m.curve([[0,0,0,.108,teak],[.274,.138,-.188,.166,rust],[.481,.448,-.252,.217,rust],[.613,.77,-.101,.189,0xf59d3c],[.48,.966,.011,.193],[.333,.808,.046,.101],[.385,.725,.057,.035]],12);
      m.curve([[.563,.382,-.105,.026,cream],[.673,.711,.067,.04],[.496,.97,.188,.039],[.336,.826,.15,.033],[.38,.749,.105,.022]],8);
    },1,0,.09*f);
  }
  if(otter||cat||mouse)m.curve([[0,.25,-.127,.125,feet],[-.407,.101,-.26,.077,fur],[-.611,.371,-.134,.06],
    [-.56,.602,-.05,.05,cream],[-.474,.699+.062*f,-.021,mouse?.022:.065]],8);
  if(keeper){
    m.curve([[0,.39,-.12,.205,teak],[.117,.163,-.39,.163],[.49,.143,-.273,.14,brass],[.613,.27,-.041,.059],[.637,.41,.028,.006]]);
    for(let i=0;i<4;i++) for(let j=-2;j<3;j++) {
      const a=j*.567+(i%2)*.148;
      m.group(Math.sin(a)*.288,.387+i*.139,-Math.cos(a)*.285,-a,()=>{
        m.ellipsoid(0,0,-.02,.159,.148,.086,(i+j)%2?teak:brass,9,5);
        badge(m,0,.051,-.11,.05,gold);
      });
    }
  }
  for(const d of sides){
    m.ellipsoid(d*.166,.092,.068,.143,.088,.184,feet);
    for(let i=-1;i<=1;i++)bead(m,d*.166+.05*i,.093,.221,.029,keeper?tan:fur);
  }
  m.ellipsoid(0,.405,0,.321,.35,.274,cat?marine:fur,18,10);
  m.ellipsoid(0,.389,.087,.249,.301,.212,front);
  if(cat||otter||mouse) {
    m.tri([-.192,.596,.248],[.192,.596,.248],[0,.422,.311],pearl);
    m.tri([-.055,.585,.267],[0,.396,.317],[.055,.585,.267],cat?red:grape);
    for(let i=0;i<2;i++)bead(m,.141,.315-i*.085,.26,.026,gold);
  }
  if(courier) {
    m.rod(-.259,.593,.16,.225,.268,.309,.033,teak);
    m.block(.258,.256,.214,.303,.229,.196,marine,.059);
    m.block(.265,.302,.301,.312,.103,.08,0x38a3c7);
    bead(m,.265,.257,.345,.032,gold);
  }
  for(const d of sides) {
    const high=otter&&d===1||cat&&d===-1||done&&d===1;
    const x=high?d*.475:d*(owl?.274:mouse?.229:.124),y=high?.697+.079*wave:.39;
    m.curve([[d*.232,.501,.021,.093,fur],[d*.353,.407,.181,.104],[x,y,.361,.07,feet]]);
    bead(m,x,y,.363,.083,feet);
    if(otter&&d===1)lantern(m,x+.044,y-.228,.407,1.091,done);
  }
  if(owl)book(m,0,.394,.342,1.126);
  if(mouse||courier)mail(m,0,.416,.418,mouse?1.154:.931);
  if(keeper){
    loop(m,0,.427,.42,.075,.07,.024,gold);
    m.rod(0,.368,.42,0,.181,.42,.022,gold);
    m.box(.028,.217,.42,.106,.03,.03,gold);
  }
  m.group(0,.863+.017*f,0,.139*Math.sin(t*1.46),()=>{
    m.ellipsoid(0,0,0,.411,.34,.337,fur,22,12);
    for(const d of sides) {
      if(cat||owl) {
        m.sweep([[d*.237,.155,0,.157,fur],[d*.314,.285,0,.108],[d*.412,.431,-.021,.012,teak]],8);
        m.tri([.205*d,.204,.123],[d*.361,.358,.071],[d*.37,.156,.081],cat?pink:tan);
      }else if(!keeper){
        const rr=mouse?.264:otter?.092:.145;
        m.ellipsoid(.325*d,.187,0,rr,rr,.114,fur);
        m.ellipsoid(.339*d,.198,.046,rr*.771,rr*.791,.082,mouse?0xff9a96:feet);
      }
      if(owl||cat||keeper)m.ellipsoid(d*.167,0,.229,.223,.238,.12,cream,13,8);
      if(cat||courier)for(let i=0;i<3;i++) m.ellipsoid(.089*(i-1),.217,.23,.022,.093,.035,teak,7,5);
      if(owl)loop(m,d*.162,.018,.353,.167,.173,.021,ink);
      if(mouse||otter||cat)for(let i=0;i<2;i++)m.rod(.241*d,-.086-i*.046,.29,.48*d,-.04-i*.108,.26,.008,ink);
      m.ellipsoid(d*.242,-.098,.278,.066,.032,.039,pink);
    }
    if(keeper) {
      for(let i=-2;i<=2;i++)m.ellipsoid(i*.127,.224-.027*i*i,.118,.097,.127,.17,i%2?brass:teak);
      m.sweep([[0,-.057,.221,.145,tan],[0,-.12,.373,.119],[0,-.172,.537,.057,cream]]);
      bead(m,0,-.169,.54,.054,ink);
      badge(m,0,.223,.301,.075,gold);
    }else if(owl){
      m.sweep([[0,.025,.323,.066,gold],[0,-.068,.418,.056],[0,-.155,.385,.009]]);
    }else{
      m.ellipsoid(0,-.119,.285,.172,.103,.082,cream);
      m.ellipsoid(0,-.079,.374,.047,.033,.026,mouse?pink:ink);
      stroke(m,[[-.06,-.125,.361],[0,-.152,.365],[.06,-.125,.361]],.012,ink);
    }
    eyes(m,.164,.027,cat||owl||keeper?.342:.303,owl?.102:.078,mouse?grape:marine);
    if(cat)cap(m,0,.309,0,1.108,true);
    if(mouse)m.curve([[0,.286,0,.102,slate],[.093,.347,.07,.08],[.036,.439,.162,.011]]);
  },1,-.025,done?.141*wave:.058*f);
}

function wings(m,id,t,done) {
  const moth=id==='moth',bird=id==='sunbird',f=Math.sin(t*4),flap=Math.sin(t*(done?12:9));
  m.group(0,.648+.077*f,0,0,()=>{
    m.ellipsoid(0,-.113,0,.233,.317,.206,bird?0xe78a1e:grape);
    m.ellipsoid(0,-.114,.065,.19,.279,.165,moth?pink:0xffdb46);
    if(!moth&&!bird)bead(m,0,-.309,0,.18,f>0?0xffee8b:gold);
    for(const d of sides) {
      if(bird){
        for(let i=0;i<3;i++)m.sweep([[d*.055,-.274,-.081,.076,jade],
          [d*(.107+.084*i),-.364,-.362,.092,i%2?glass:gold],[d*(.185+.1*i),-.474,-.713,.005,marine]]);
      }
      m.group(d*.167,-.051,-.05,d*flap*.46,()=>{
        if(bird) {
          for(let i=0;i<6;i++){
            const y=.52-i*.11,x=.476+.008*i;
            m.curve([[0,0,0,.078,jade],[d*x*.446,y*.446,-.032,.09,i%2?gold:glass],
              [d*x,y,-.116,.043,i%2?cream:marine],[d*(x+.08),y+.093,-.133,.009]]);
          }
        }else {
          for(const a of sides) {
            m.group(d*.32,a*.225,0,0,()=>{
              const h=a>0?.409:.331;
              m.ellipsoid(0,0,0,.211,h,.079,moth?grape:0x4bbdc9,14,8);
              m.ellipsoid(0,0,.031,.183,.884*h,.065,a>0?0x94f9ff:moth?0xfd8a85:0x35e2bc);
              for(let i=-1;i<2;i++)m.ellipsoid(.069*i,.021,.095,.024,h*(.489-.14*Math.abs(i)),.018,moth?gold:pearl,8,4);
              if(moth) {
                bead(m,0,h*.392*a,.093,.103,marine);
                badge(m,0,h*.392*a,.196,.085,gold,6);
              }
            },1,0,-d*a*(a>0?.654:1.2));
          }
          if(moth)m.curve([[d*.292,-.257,0,.111,grape],[d*.531,-.414,0,.075],[d*.454,-.617,.049,.056,gold],[d*.331,-.58,.063,.014]]);
        }
      },1,0,bird?d*flap*.627:0);
    }
    m.group(0,.181,.025,.186*Math.sin(t*1.83),()=>{
      m.ellipsoid(0,0,0,.291,.271,.258,bird?gold:moth?0xf8ad30:0x473884,18,10);
      m.ellipsoid(0,-.049,.128,.254,.208,.158,bird?lagoon:cream);
      eyes(m,.126,0,.262,.078);
      if(!bird){
        for(const d of sides){
          m.curve([[d*.067,.22,0,.023,ink],[d*.184,.327,-.034,.017],[d*.301,.394,.023,.011]]);
          bead(m,.308*d,.401,.023,.038,gold);
          if(moth)for(let i=0;i<5;i++)
            m.rod(d*(.147+i*.029),.291+i*.019,-.013,d*(.139+i*.03),.39+i*.017,.001,.014,gold);
        }
        m.ellipsoid(0,-.095,.289,.049,.044,.022,red);
        if(!moth)crown(m,0,.23,0,.897);
        badge(m,0,-.254,.195,.108,glass);
      }else{
        m.curve([[0,-.046,.243,.068,ink],[0,-.072,.466,.037],[0,-.132,.597,.01]]);
        m.curve([[0,-.096,.519,.03,red],[.102,-.309,.59,.041],[.046,-.49,.684,.042],
          [.132+.082*f,-.624,.726,.022]]);
        bead(m,0,-.076,.52,.039,red);
        for(const d of sides)m.curve([[0,.177,-.064,.087,marine],[.103*d,.259,-.111,.049],[.141*d,.339,-.22,.005]]);
      }
    });
  });
}

export function coral(m,x,y,z,r,c=0xff705a) {
  m.group(x,y,z,0,()=>{
    m.curve([[0,0,0,.046,c],[.012,.139,.027,.042],[0,.33,0,.029]]);
    for(const d of sides) {
      const h=d>0?.241:.165;
      m.curve([[0,h*.31,.017,.042,c],[d*.121,h*.612,0,.036],[d*.168,h,.026,.031],[d*.137,h+.073,.021,.021]]);
      m.rod(d*.077,h*.435,.01,d*.09,h+.018,-.06,.022,c);
      bead(m,.137*d,h+.074,.021,.025,cream);
    }
  },r);
}
function coast(m,id,t,done){
  const crab=id==='crab',turtle=id==='turtle';
  const f=Math.sin(t*3.72),wave=Math.sin(t*5.26);
  const shell=crab?0xe03c24:turtle?0x0d5a76:lagoon;
  if(crab){
    m.group(0,.48+.029*f,0,.053*f,()=>{
      m.ellipsoid(0,0,0,.459,.34,.35,shell,20,10);
      m.ellipsoid(0,-.093,.039,.41,.248,.328,tan,18,9);
      cap(m,0,.333,0,1.127,false);
      for(const d of sides){
        for(let k=0;k<3;k++)m.curve([[d*.248,-.126,-.188+k*.19,.079,shell],
          [d*(.653-k*.064),-.15-k*.062,-.191+k*.19,.056,0xff7252],
          [d*(.709-k*.069),-.45,-.291+k*.27,.014]]);
        const y=.285+.132*wave*d+(done?.151:0);
        m.curve([[d*.308,-.115,.137,.063,shell],[d*.503,.012,.26,.053],[d*.601,y-.131,.267,.053]]);
        m.group(d*.6,y,.267,0,()=>{
          bead(m,0,0,0,.152,shell);
          for(const a of sides)m.curve([[0,0,0,.092,shell],[.103*a,.131,0,.089,0xff6339],[.094*a,.22,.009,.045],
            [a*(.046+.021*wave),.289,.033,.008,cream]]);
          bead(m,.056,.05,.123,.031,cream);
        },1,0,-d*(.363+.132*wave));
      }
      eyes(m,.197,.103,.285,.094);
      m.ellipsoid(0,-.029,.369,.071,.049,.025,ink);
    });return;
  }
  m.group(0,(turtle?.459:.298)+.051*f,0,0,()=>{
    m.ellipsoid(0,0,-.029,.419,.276,.472,turtle?0x79cc67:shell,18,9);
    m.ellipsoid(0,-.1,.018,.367,.19,.431,cream);
    if(turtle) {
      m.ellipsoid(0,.069,-.093,.493,.312,.498,shell,18,10);
      m.ellipsoid(0,-.048,-.093,.512,.074,.511,tan,19,6);
      for(let i=0;i<7;i++){
        const a=tau*i/7;
        m.group(Math.sin(a)*.306,.259,Math.cos(a)*.306-.092,a,()=>{
          m.frustum(0,0,0,.203,.154,.115,i%2?jade:0x00aa9f,6);
          m.frustum(0,.059,0,.123,.068,.051,i%2?lagoon:0x96ef9e,6);
        },1,.573);
      }
      coral(m,0,.31,-.171,done?.812:1.45);
      coral(m,.236,.302,-.183,.957,gold);
    }else{
      m.curve([[0,0,-.267,.156,marine],[.422,.071,-.476,.144],[.676,.338,-.357,.11,lagoon],
        [.661+.081*f,.793,-.273,.087],[.416,.821,-.159,.061],[.433,.638,-.1,.031]]);
      for(let i=0;i<4;i++)bead(m,.643+.028*i,.361+i*.082,-.197,.029,cream);
    }
    for(const d of sides)for(const a of sides){
      const x=d*.285,z=a*.286;
      m.group(x,-.088,z,0,()=>{
        if(turtle)m.curve([[0,0,0,.103,jade],[d*.18,-.036,-.041,.105,0x7aea8b],[d*.343,-.066,-.201,.021]]);
        else{
          m.curve([[0,0,0,.084,marine],[d*.166,-.026,-.072,.063],[d*.158,-.163,.124,.054,lagoon]]);
          for(let j=-2;j<3;j++){
            const u=d*(.14+.068*j),v=.294-.033*Math.abs(j);
            m.rod(d*.158,-.163,.124,u,-.176,v,.017,lagoon);
            bead(m,u,-.176,v,.032,glass);
          }
        }
      },1,0,d*a*f*.414);
    }
    m.group(0,turtle?.067:.323,.341,Math.sin(t*1.55)*.22,()=>{
      const c=turtle?0x8fe365:0x2ceacf;
      m.ellipsoid(0,.032,0,.347,.298,.288,c,18,9);
      m.ellipsoid(0,-.068,.091,.294,.189,.213,cream,13,8);
      for(const d of sides) {
        bead(m,.179*d,.11,.118,.177,shell);
        bead(m,.187*d,.117,.148,.158,c);
        m.ellipsoid(.222*d,-.062,.221,.055,.026,.031,pink);
      }
      eyes(m,.178,.119,.289,.116,grape);
      if(!turtle)for(let i=-1;i<2;i++)badge(m,i*.093,.241-.04*Math.abs(i),.214,.047,glass);
      stroke(m,[[-.085,-.051,.292],[0,-.09,.312],[.088,-.052,.296]],.012,ink);
    });
  },turtle?.97:.921,-.1);
}
export function guest(m,id,t,done=false){
  if(id==='moth'||id==='sunbird'||id==='firefly')wings(m,id,t,done);
  else if(id==='gecko'||id==='turtle'||id==='crab')coast(m,id,t,done);
  else coat(m,id,t,done);
}
