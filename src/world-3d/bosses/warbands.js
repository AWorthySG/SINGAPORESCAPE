import {undyed} from '../paint/palette.js';
import {plume} from './flight.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,bead,cream,slate,brass,red,ice,gold,wood,gem} from './forms.js';
import {sculpture,ink} from './finish.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

// Equipment carried by the five lair captains. Local origins are the
// centre of the belt or the head joint so recoils never leave gear behind.
function drums(m){
  for(const d of sides){
    m.rod(0,-.067,-.183,d*.479,.339,-.227,.032,wood,8);
    m.group(.406*d,.298,-.208,d*.536,()=>{
      m.lathe([[-.196,0,0,cream],[-.186,.18,.18,cream],[-.167,.191,.191,brass],
        [-.143,.183,.183,gold],[-.122,.182,.182,red],[.005,.196,.196,0x98273d],
        [.123,.186,.186,red],[.147,.192,.192,gold],[.164,.182,.182,brass],
        [.171,.177,.177,cream],[.183,0,0,0xffdc93]],14,true);
      const at=(a,y)=>[.196*Math.sin(a),y,.196*Math.cos(a)];
      for(let i=0;i<10;i++){
        const a=.6283*i;
        m.rod(...at(a,-.151),...at(a+.314,.144),.009,cream,5);
        if(!m.coarse)m.rod(...at(a+.314,.144),...at(a+.628,-.151),.008,brass,5);
        bead(m,...at(a+.314,.147),.016,gold);
      }
      m.group(0,.184,0,0,()=>gem(m,0,0,0,.068,red),1,-1.571);
    },.921,1.424,-.337*d);
  }
}
function bearMantle(m){
  const fur=0x643c3b;
  for(let j=0;j<19;j++){
    const a=(j-9)*.273;
    m.group(0,.174,0,a+Math.PI,()=>{
      const n=j%2,w=.417-.078*n;
      vaneTip(m,[0,-.023,.131],[.032,.158,.29],[.046,.059*n,w],[.084,.042,0],
        n?fur:0xb97e62,n?0xbb7955:0xf7d596);
      vaneTip(m,[0,.036,.15],[-.042,.023,.302],[-.074,-.102-.038*n,w-.041],
        [.073,.011,.061],n?0x92533e:fur,0xb3876e);
    });
  }
  for(const d of sides){
    m.curve([[.291*d,.24,.039,.046,brass],[.351*d,.209,.101,.05,gold],
      [.329*d,.148,.24,.041,cream],[.236*d,.088,.29,.021,cream],
      [.149*d,.093,.268,.002,cream]],8);
    for(let i=0;i<3;i++)bead(m,d*(.047+.059*i),.03+.019*i,.217-.01*i,.031,brass);
  }
}
function flasks(m){
  for(let i=0;i<7;i++){
    const a=-.838+i*.242;
    m.group(0,-.037+.022*i,0,a,()=>{
      m.lathe([[-.061,0,0,brass],[-.052,.034,.033,red],[-.013,.041,.039,wood],
        [.02,.029,.029,gold],[.037,.021,.021,wood],[.052,.021,.02,ink],[.052,0,0]],8);
    },1,0,.595);
  }
}
function armour(m){
  for(const d of sides){
    m.group(d*.344,.174,-.008,d*.156,()=>{
      for(let i=0;i<3;i++){
        m.group(.133*i*d,-.069*i,0,0,()=>{
          m.lathe([[-.083,.17,.214,ink],[-.066,.179,.212,gold],[-.043,.175,.206,brass],
            [.017,.163,.189,slate],[.086,.122,.148,0x606276],[.101,0,0,ink]],11,true);
          m.curve([[0,.02,0,.071,brass],[d*.097,.129,-.008,.068,0xe3ac57],
            [.155*d,.264,-.011,.034,cream],[.163*d,.354,.039,.002,cream]],8);
          gem(m,0,-.023,.194,.043,red);
        },1-.13*i,0,-d*(.226+.373*i));
      }
    });
  }
}
function helm(m,broken){
  m.group(0,.238,-.31,0,()=>{
    const r=.445,at=a=>[r*Math.sin(a),r*Math.cos(a),0];
    for(let i=0;i<8;i++){
      if(broken&&i<4)continue;
      m.group(0,0,0,0,()=>{
        m.lathe([[0,.034,.034,brass],[.123,.03,.03,wood],[.233,.017,.017,0xad6c31],
          [.334,.032,.032,wood],[.455,.03,.03,wood],[.473,.027,.027,gold],
          [.54,.03,.03,wood],[.58,.021,.021,wood],[.586,0,0,gold]],8);
      },1,0,i*.7854);
      const arc=[];
      for(let j=0;j<=4;j++)arc.push([...at((i+j*.25)*.7854),.038,wood]);
      m.sweep(arc,7,true);
      if(i%2===0){
        const [x,y]=arc[0];
        for(let j=0;j<3;j++){
          const w=x+.051*j,h=y+.021*j;
          m.curve([[x,y,0,.019,0x297a6a],[w,h,.039,.016,0x33bbab],
            [w+.017,h-.043,.043,.003,ice]],5);
        }
      }
    }
    m.frustum(0,0,0,.083,.088,.122,brass,11);
    bead(m,0,0,-.052,.079,gold);
  },1,.163);
}
export function harness(m,p,s){
  if(s.admiral){
    m.group(0,0,0,0,()=>sculpture(m,'wreck/wheel/'+p.arm,q=>helm(q,p.arm)),1,0,p.beat*.133);
  }else if(s.war&&!p.arm)surface(m,finish.metal,()=>sculpture(m,'warlord/mantle',armour));
  else if(s.bear&&!p.arm)surface(m,finish.fur,()=>sculpture(m,'kingpin/furs',bearMantle));
  else if(s.goblin)sculpture(m,'goblin/drums',drums);
  else if(s.band&&!p.spent){
    m.group(0,0,.196,0,()=>sculpture(m,'bandit/cartridges',flasks));
    for(const d of sides)m.group(d*.149,-.048,.158,0,()=>{
      m.lathe([[-.151,0,0,brass],[-.119,.064,.061,0x8b3532],[-.058,.067,.066,red],
        [-.023,.031,.031,brass],[.021,.044,.044,wood],[.05,.025,.025,gold],[.051,0,0]],10);
    },1,.191,d*.226+.066*p.beat);
  }
}
export function outlawCap(m){
  // Dropped on the patched side, cocked on the other. The front band
  // sits proud of the brim so it reads even from the high play camera.
  const felt=0x214858,lining=0x112036,leather=0x753620;
  undyed(m,()=>{
    m.group(-.018,.197,-.017,0,()=>{
      surface(m,finish.cloth,()=>m.lathe([
        [-.018,.187,.167,lining],[-.049,.362,.305,lining],[-.033,.402,.349,lining],
        [-.012,.411,.356,brass],[.003,.411,.355,gold],[.009,.385,.343,felt],
        [.006,.288,.266,felt],[.021,.251,.221,felt],[.105,.252,.205,felt,-.015],
        [.179,.209,.172,felt,-.049],[.233,.152,.126,felt,-.115],
        [.254,.091,.097,felt,-.17],[.236,0,0,lining,-.215]],20,true,true));
      surface(m,finish.leather,()=>m.lathe([[.023,.257,.225,brass],
        [.035,.261,.227,leather],[.087,.258,.216,leather,-.01],
        [.099,.25,.21,brass,-.014]],18));
      surface(m,finish.metal,()=>{
        gem(m,.036,.065,.222,.063,gold);
        gem(m,.036,.065,.251,.039,red);
        for(const d of sides)bead(m,.119*d,.062,.193,.014,gold);
      });
      surface(m,finish.feather,()=>{
        plume(m,-.193,.038,.137,.071,.423,0xdf5d2c,.528,-.089,0xffcf4c,.271);
        plume(m,-.173,.034,.143,.059,.363,0xcd2d23,.961,-.044,0xfba62c,.216);
      });
    },1,-.071,.143);
    surface(m,finish.leather,()=>{
      m.curve([[-.248,.141,.064,.024,leather],[-.195,.102,.163,.019,lining],
        [-.103,.026,.228,.023,lining],[.001,.115,.211,.018,lining],[.088,.19,.141,.018,lining]],7);
      m.group(-.111,.024,.218,-.422,()=>{
        m.ellipsoid(0,0,0,.079,.069,.031,leather,11,6);
        m.ellipsoid(0,0,.006,.069,.063,.031,lining,11,6);
        for(const d of sides)bead(m,d*.06,.013,.027,.009,gold);
        gem(m,0,.008,.038,.022,gold);
      },1,0,-.147);
    });
  });
}
export function rushHat(m){
  m.lathe([[.126,0,0,ink],[.119,.399,.387,0x98632a],
    [.133,.434,.421,0x593723],[.154,.439,.427,gold],[.201,.341,.312,0xb47834],
    [.226,.269,.256,0xf0bd66],[.343,.091,.089,0xffd282],[.36,.056,.052,brass],
    [.389,0,0,0x6e4630]],24,true);
  for(let i=0;i<18;i++){
    const a=i*.34907,x=Math.sin(a),z=Math.cos(a);
    m.sweep([[x*.059,.361,z*.059,.005,gold],[x*.256,.24,z*.25,.008,wood],
      [x*.433,.151,z*.421,.007,brass]],4,true);
  }
  for(const d of sides){
    const x=d*.372;
    m.rod(x,.182,.143,x,-.003,.121,.008,gold,5);
    m.lathe([[-.111,.042,.024,red,.124,0,x],[-.044,.018,.017,red,.121,0,x],
      [-.024,.016,.014,gold,.121,0,x],[.011,0,0,brass,.123,0,x]],8);
    bead(m,x,-.011,.123,.023,gold);
  }
}
export function mane(m,p,s){
  const f=.038*p.beat-.154*p.drive;
  if(s.war&&!p.spent){
    m.lathe([[.211,.086,.108,brass],[.279,.082,.085,gold],[.315,.054,.048,red]],12);
    for(let i=-2;i<=2;i++){
      m.curve([[0,.262,0,.043,red],[i*.024,.407,-.046,.054,red],
        [i*.048,.49-.012*i*i,-.19,.046,0xe5451e],[i*.073,.401+f*.41,-.38,.034,0xd82424],
        [i*.089,.266+f-.015*i*i,-.473-.033*i,.003,0xf88238]],7);
    }
  }else if(s.goblin&&!p.arm){
    for(const d of sides){
      m.curve([[.102*d,.148,-.028,.047,brass],[.194*d,.319,-.016,.039,gold],
        [.312*d,.371,-.042,.031,cream],[.382*d,.518,-.098,.001,cream]],8);
      m.sweep([[.243*d,.351,-.02,.029,brass],[d*.21,.444,-.039,.017,cream],
        [.233*d,.487,-.073,.001,cream]],7);
    }
  }else if(s.admiral)for(let i=0;i<3;i++){
    plume(m,.19,.198,-.039,.061,.446-.069*i,0x179887,-.358-.389*i,-.177+f,ice,.214);
  }
}
