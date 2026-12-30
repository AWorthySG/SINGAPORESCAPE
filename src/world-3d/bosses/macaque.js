import {rig,joint,sides,dark,cream,brass,gold,gleam,red,loop} from './forms.js';
import {tuft} from '../creatures/tufts.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {piping} from '../../preview-3d/modelling.js';
import {sculpture,coronet} from './finish.js';
import {grasp,forearm,simianChest,simianFace} from '../creatures/primates.js';
import {ruff} from '../creatures/detail.js';
import {vaneTip} from '../creatures/vanes.js';

const fur=0xa8582a,tan=0xcf7531,tip=0xe59a45,chin=0xffdda3;
const paw=0xf9b17f,fold=0x81412b,cut=0xf69381;
const straps=0x273150,canvas=0x374f5e,buckle=0x6c4537;
function satchel(m,bare) {
  // Staggered pockets of scavenged supplies are tucked inside a rounded
  // canvas holdall, with the flask and fruit hanging from its handles.
  surface(m,finish.cloth,()=>{
    m.lathe([[-.157,0,0,straps],[-.142,.147,.099,straps],[-.106,.223,.136,canvas],
      [-.034,.246,.142,canvas],[.049,.237,.134,canvas],[.086,.214,.126,canvas],
      [.101,.24,.143,straps],[.126,.238,.14,canvas],[.136,.227,.126,canvas],
      [.127,.201,.11,straps],[.059,.181,.08,straps],[.038,0,0,straps]],m.coarse?10:20,true,true);
    if(!m.coarse)for(const y of [-.096,.092])piping(m,t=>[
      .22*Math.sin(5.71*t-2.855),y-.013*Math.cos(t*6.28),
      .14*Math.cos(5.71*t-2.855)],20,.006,y>0?tan:buckle,5);
  });
  if(!bare){
    m.group(-.06,.175,.016,.313,()=>{
      m.ellipsoid(-.063,.039,0,.087,.079,.081,red,11,6);
      m.ellipsoid(-.082,.074,.052,.021,.017,.01,0xf58168,6,4);
      m.rod(-.064,.084,0,-.036,.144,0,.01,buckle,6);
      m.ellipsoid(0,.105,.007,.053,.017,.031,0x6ca938,8,5);
    },1,0,.19);
    for(let j=0;j<3;j++)m.group(.035+j*.044,.182,.037-j*.057,0,()=>{
      m.curve([[-.009,-.032,.024,.026,brass],[.018,.007,.012,.034,gold],
        [.098,.033,.011,.028,gleam],[.124,.075,.008,.014,0xd3812e]],8);
    },1,.157*j,.132*j);
  }
  for(const d of sides){
    surface(m,finish.leather,()=>{
      m.block(d*.089,-.031,.133,.145,.143,.062,buckle,.023);
      m.block(d*.089,.014,.157,.158,.064,.043,fur,.017);
    });
    m.block(d*.089,-.015,.194,.046,.061,.018,gold,.006);
    m.block(d*.089,-.008,.209,.019,.024,.008,brass,.002);
    m.curve([[.173*d,.122,-.113,.018,brass],[.164*d,.211,-.011,.023,tan],
      [.149*d,.146,.088,.021,brass],[.16*d,.113,.139,.019,tan]],8);
    if(!m.coarse)for(let i=-3;i<=3;i++) m.rod(.054*i,.093,.138,.054*i+.023,.093,.138,.004,gold,4);
  }
  m.group(-.211,-.008,.052,.1,()=>{
    m.lathe([[-.104,.031,.031,straps],[-.087,.046,.046,0x3975ae],[.047,.047,.047,0x82dafa],
      [.064,.032,.032,straps],[.084,.032,.032,gold],[.094,.036,.036,gold],[.117,.033,.033,gold],[.119,0,0]],10);
    m.frustum(0,-.014,0,.048,.048,.046,cream,10);
  },1,.33,-.258);
  loop(m,0,.133,.141,.167,.036,.013,buckle,14);
}
function head(m,p){
  simianFace(m,p,{chief:true,c:fur,fur:tan,skin:chin,paw});
  m.group(0,.228,.022,0,()=>coronet(m,.106,0x47c6a1,gold,brass,6),1,-.053,-.158);
  joint(m,p,2,.164,-.083,.167,.098,chipped=>{
    for(const d of sides){
      ruff(m,d*.166,-.061,.116,d*.819,.01,.075,chipped?.056:.142,tan,tip,5);
      if(!chipped){
        for(let i=0;i<3;i++)tuft(m,d*(.101+.029*i),-.126+i*.048,.171,
          d*(.121+.018*i),-.095-.032*(i%2),-.103,.061,tip,chin,[d*.81,-.25,1],.433);
        m.curve([[d*.092,-.123,.161,.039,chin],[d*.171,-.111,.166,.047,paw],
          [d*.196,-.066,.132,.028,tan],[d*.239,-.064,.085,.002,tip]],7);
        m.sweep([[d*.073,-.087,.313,.016,cream],[d*.077,-.154,.349,.009,cream],
          [d*.058,-.193,.342,.001,chin]],7);
      }
    }
  });
}
function arm(m,p,d,y){
  const forward=d===1;
  const jab=forward?p.drive:0,brace=forward?p.prep:0;
  const px=d*(.164+brace*.167+jab*.066),py=y-.087+.037*d+.128*jab+.172*brace;
  const pz=.389+(forward?.065:0)+.332*jab-brace*.261;
  const ox=d*(.282+.044*brace),oy=y+.059;
  joint(m,p,0,ox,oy,.061,.166,hurt=>{
    for(let j=0;j<(hurt?2:4);j++){
      const a=.067-j*.043;
      tuft(m,d*.218,oy+a+.025,-.021,d*(hurt?.142:.217),-.144-j*.014,
        -.127+.019*j,.076,fur,j%2?tan:tip,[d,.6,.62],.927);
    }
    if(!hurt&&p.form?.lair){
      for(let i=0;i<3;i++)vaneTip(m,[ox,oy-.046,0],[ox+.068*d,oy+.046,.067-i*.055],
        [ox+(.093+.037*i)*d,oy+.119,-.112*i],[d*.039,-.036,.031],i%2?0x688240:0x999944,0x384737);
    }
  });
  const ex=d*(.321+.051*brace-.033*jab),ey=y-.097+.075*jab;
  forearm(m,d,[ox,oy,.054],[ex,ey,.157+.176*jab],[px,py,pz],.117,fur,tan);
  m.sweep([[px+.038*d,py,pz-.088,.09,buckle],[px+.019*d,py,pz-.057,.098,brass],
    [px+.009*d,py,pz-.03,.09,buckle]],9,true);
  joint(m,p,1,px,py,pz,.112,broken=>{
    m.group(px,py,pz,.489*d,()=>grasp(m,d,paw,true,chin),broken?.842:1.19,.041-jab*.409,.625*d);
  });
}
function orchardTail(m,p,y){
  const f=.064*p.beat+.097*p.drive;
  const x=.562+f,h=y+.323;
  m.curve([[0,y-.133,-.202,.083,fold],[.163,.223,-.416,.082,fur],
    [.434,.164,-.307,.077,tip],[.577,.196,-.127,.071,fur],
    [.664+f,.398,-.172,.066,tan],[x+.174,h-.144,-.212,.062,tip],
    [x+.096,h+.013,-.159,.05,fur],[x-.011,h,-.084,.044,tan],
    [x-.019,h-.067,-.049,.034,tip],[x+.042,h-.064,-.043,.011,tan]],10);
  if(p.spent)return;
  m.group(x,h-.034,-.042,0,()=>{
    m.curve([[.016,.032,-.041,.011,buckle],[0,-.009,.027,.018,fold],
      [.031,-.094,.074,.012,0x609440],[.01,-.162,.098,.007,0x76ae44]],6);
    for(let j=-1;j<=1;j++){
      const a=j*2.12;
      m.group(.033*Math.sin(a),-.132+.052*j,.074+.064*Math.cos(a),a,()=>{
        m.lathe([[-.082,0,0,0x8f2128],[-.045,.066,.066,0xd12a2a],[.026,.075,.069,red],
          [.063,.047,.051,0xf99245],[.067,0,0,red]],9,true,true);
        vaneTip(m,[0,.046,0],[.051,.089,.054],[.119,.046,.114],
          [.041,0,-.034],0x397233,0x98c842);
      });
    }
  },1,.091+.223*p.prep-.189*p.drive,-.133*p.beat);
}
function tail(m,p,sway){
  // The weight leaves the rump almost horizontally, follows the ground
  // and narrows into a hooked tip. Delay the tip on each forward jab.
  const bend=.091*p.drive,flip=.042*Math.sin(p.t*3-.81);
  const x=-.571+sway*.485;
  m.curve([[0,.342,-.206,.098,fold],[-.184,.196,-.393,.091,fur],
    [-.39,.143,-.392,.076,0xb75924],[x,.201,-.301,.068,tan],
    [x-.084,.358,-.227,.063,tip],[x-.014,.598,-.206,.062,fur],
    [x+.033,.794,-.18+bend,.054,tan],[x-.023,.877+flip,-.107+bend,.042,tip],
    [x-.123,.889+flip,-.09+bend,.035,fur],[x-.17,.817+flip,-.061+bend,.026,tan],
    [x-.149,.761+flip,-.035+bend,.006,tip]],11);
  if(!m.coarse)for(let i=0;i<3;i++)tuft(m,x-.117-.023*i,.87+flip-.031*i,-.09+bend,
    -.036+.017*i,-.081,.061,.024,fur,tip,[-1,0,.691]);
}

function monkey(m,p){
  const {beat,drive,step,t,prep}=p;
  const y=.488+.016*beat-.071*prep+.039*Math.abs(step);
  const sway=.103*Math.sin(2.93*t);
  if(p.form?.lair)orchardTail(m,p,y);
  else tail(m,p,sway);
  m.group(0,y-.037,-.006,.088*step,()=>simianChest(m,p,fur,chin,true),1.226,.151+.109*prep);
  // A pair of shoulder straps meet at the rucksack's padded back.
  surface(m,finish.leather,()=>{
    for(const d of sides){
      m.curve([[d*.172,y+.147,-.064,.038,buckle],[d*.211,y+.116,-.211,.028,tan],
        [d*.048,y-.016,-.305,.026,buckle],[d*.117,y-.103,-.271,.021,tan],
        [d*.177,y-.172,-.213,.021,tan]],7);
    }
    m.block(0,y-.014,-.285,.137,.137,.036,buckle,.022);
    m.group(0,y-.014,-.312,Math.PI,()=>{
      m.ellipsoid(0,0,0,.046,.048,.017,gold,8,4);
      if(!m.coarse)m.ellipsoid(0,0,.008,.03,.032,.021,red,8,4);
    });
  });
  for(const d of sides){
    m.curve([[d*.174,y-.16,.262,.027,buckle],[d*.194,y+.074,.214,.033,buckle],
      [d*.176,y+.22,.089,.032,brass],[d*.18,y+.172,-.131,.032,buckle],
      [d*.192,y-.049,-.251,.017,buckle]],8);
  }
  for(const d of sides){
    const stepY=.086*Math.max(0,d*step);
    const x=.247*d,z=.019+.104*d*step-.073*d*drive;
    m.curve([[.162*d,y-.103,-.128,.107,tan],[.206*d,y-.176,-.089,.139,fur],
      [.233*d,y-.241,z+.045,.11,tan],[x,.137+stepY,z-.067,.08,fur],[x,.061+stepY,z,.061,paw]],11);
    ruff(m,.27*d,y-.167,-.081,d*1.347,.03,.12,.101,fur,tip);
    m.group(x,.055+stepY,z,.168*d,()=>grasp(m,d,paw,false,chin),1.068);
  }
  m.group(-.057*drive,y-.126+.035*drive,.281,p.step*.12-.174*drive,()=>{
    sculpture(m,'macaque/bag/'+p.spent,q=>satchel(q,p.spent));
    if(p.form?.lair&&!p.spent)for(let i=0;i<3;i++){
      m.group(-.247,.066-.062*i,.102,.296*i,()=>{
        m.lathe([[-.093,0,0,0x37496a],[-.061,.035,.039,0x9abaa3],[.001,.046,.058,0x4a9591],
          [.077,.012,.013,0x677b53],[.101,0,0]],8,true);
        m.sweep([[0,.067,0,.013,0x46634d],[.053,.114,0,.027,0x508288],[.074,.139,0,.001,0x32716e]],6);
      },.77,.17+i*.49,.81-i*.319);
    }
  },1,-.051-.208*prep,-.068-.225*drive);
  arm(m,p,-1,y);arm(m,p,1,y);
  m.group(.038*drive,y+.283+.014*beat+.044*prep,.07+.131*drive,.09*step-.172*drive,
    ()=>head(m,p),1,-.099-.063*drive+.219*prep,-.056*beat);
}
export const alpha=rig(monkey,1.213,1.12,fur,tan,gold);
