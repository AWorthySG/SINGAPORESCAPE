import {surface,finish,gel} from '../../preview-3d/surfaces.js';
import {contour,rosette} from '../creatures/contour.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {iris,cheek,sides,gold,pearl,dark} from '../creatures/shapes.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {bead,loop,rigid} from '../../preview-3d/models/figure.js';
import {berries,bow} from './trimmings.js';

const butter=0xffdd9b,sugar=0xfffbeb,biscuit=0xc2712b,fawn=0xe28a36,rose=0xffa4ae,
  pink=0xfa6c97,scarlet=0xd61746,berry=0x902534,cocoa=0x592628;

function eyes(m,d,x,y,z,c,tilt=.442,size=.053){
  m.group(d*x,y,z-.005,d*tilt,()=>{
    m.ellipsoid(0,0,0,size*1.136,size*1.264,.021,dark,10,6);
    iris(m,-.002*d,.001,.003,size*.937,c,sugar,.819);
    cheek(m,.026*d,-size*1.387,.002,.033);
  });
}

function laugh(m,y,z,red=false){
  m.group(0,y,z,0,()=>{
    m.ellipsoid(0,0,.007,.046,.053,.027,0x471836,11,6);
    m.ellipsoid(0,-.023,.027,.037,.024,.016,pink,10,5);
    m.ellipsoid(0,.06,.024,.04,.028,.026,red?scarlet:dark,12,7);
    bead(m,-.013,.073,.048,.008,sugar);
  },1,.173);
}

function icing(m,r,h){
  const path=[];
  for(let j=0;j<=18;j++){
    const a=6.283185*j/18;
    path.push([r*Math.sin(a),h+.013*Math.cos(5*a),r*Math.cos(a),.017,sugar]);
  }
  m.sweep(path,6);
}

function ginger(m){
  m.lathe([[-.191,0,0,cocoa],[-.153,.163,.176,biscuit,.013],
    [-.079,.211,.218,butter,.036],[.016,.233,.246,fawn],[.123,.201,.18,biscuit],
    [.173,.128,.116,fawn],[.191,0,0,biscuit]],18,true,true);
  for(const d of sides){
    m.group(.199*d,.169,-.041,d*.394,()=>{
      pinna(m,d,.161,.151,biscuit,0xed9d4d);
      loop(m,0,0,.037,.099,.094,.013,sugar,14);
    });
    m.ellipsoid(.063*d,-.043,.213,.096,.064,.052,butter,11,6);
    eyes(m,d,.106,.036,.212,cocoa,.476);
    for(let k=0;k<3;k++)bead(m,d*(.191+.029*k),-.076+.014*k,.144-.058*k,.023,sugar);
  }
  laugh(m,-.079,.241,true);
  for(let j=-2;j<=2;j++){
    m.ellipsoid(j*.046,.157-j*j*.01,.118,.037,.043,.034,sugar,8,5);
  }
}
export function crumb(m,p){
  const {step,hit,t}=p;
  const y=.262+.048*Math.abs(step);
  m.group(0,y,0,-.091*step,()=>{
    const skin=contour(m,[[-.393,0,-.011,-.011],[-.347,.164,-.122,.123],[-.207,.216,-.159,.211],
      [-.046,.218,-.17,.193],[.073,.154,-.159,.134],[.179,.119,-.119,.096],[.224,0,0,0]],biscuit,
      {belly:butter,back:fawn,n:16});
    for(const d of sides){
      const line=[];
      for(let j=0;j<=19;j++){
        const z=-.371+.024*j;
        line.push([...skin(z,d*(1.046+.163*Math.cos(j*1.31)),.011).slice(0,3),.021,sugar]);
      }
      m.curve(line,6);
      for(const s of sides){
        const u=d*s*step,z=s>0?.134:-.267;
        const h=.068-y+.103*Math.max(0,u);
        const x=d*(s>0?.132:.186);
        m.curve([[x*.706,-.003,z,.078,biscuit],[x,-.117,z+.046*u,.087,fawn],
          [x,h,z+.114*u,.063,biscuit]],9);
        m.group(x,h,z+.114*u,.193*d,()=>{
          m.ellipsoid(0,-.017,.031,.087,.053,.096,biscuit,11,6);
          icing(m,.073,.017);
        });
      }
    }
    for(let j=0;j<3;j++)bead(m,0,-.119+.053*j,.188+.014*j,.03,j%2?sugar:scarlet);
    m.group(0,.178,.174+.137*hit,-.183*step,()=>{
      rigid(m,'shortbread crumb',ginger,m.coarse);
    },1,-.138+.214*hit,.113*step);
    // The hooked tail is a peppermint rod with a stripe wound around
    // its centreline. The bend derives from the tangent of each arc.
    m.group(0,.03,-.29,0,()=>{
      const cane=[[-.023,-.03,0],[-.134,.04,-.164],[-.261,.172,-.194],[-.247,.372,-.179],
        [-.263,.548,-.178],[-.284,.613,-.157],[-.366,.616,-.119],[-.417,.553,-.089],
        [-.411,.464,-.082]];
      m.curve(cane.map(a=>[...a,.041,sugar]),10);
      const twist=[];
      for(let j=0;j<cane.length-1;j++){
        const a=cane[j],b=cane[j+1],dx=b[0]-a[0],dy=b[1]-a[1],r=Math.hypot(dx,dy)||1;
        const turns=Math.hypot(dx,dy,b[2]-a[2])/.129;
        const n=Math.ceil(7*turns);
        for(let k=0;k<n;k++){
          const f=k/n,u=twist.length*.797;
          const [x,y,z]=a.map((v,i)=>v+f*(b[i]-v));
          twist.push([x+.036*dy/r*Math.cos(u),y-.036*dx/r*Math.cos(u),z+.036*Math.sin(u),.023,scarlet]);
        }
      }
      m.sweep(twist,m.coarse?4:6);
      bead(m,...cane.at(-1),.043,scarlet);
    },1,.137*hit,.126*Math.sin(t*5));
  });
}

function squirrelHead(m){
  m.lathe([[-.186,0,0,cocoa],[-.151,.16,.177,butter],
    [-.057,.233,.231,butter],[.043,.222,.223,fawn],[.144,.169,.173,biscuit],
    [.169,.134,.112,fawn],[.191,0,0,biscuit]],17,true,true);
  for(const d of sides){
    m.group(.193*d,.116,.003,d*.671,()=>pinna(m,d,.082,.089,fawn,rose));
    eyes(m,d,.102,.038,.192,cocoa,.537);
    m.curve([[d*.133,.066,.182,.004,cocoa],[d*.172,.079,.157,.009,cocoa],
      [d*.191,.108,.162,0,cocoa]],5);
  }
  laugh(m,-.034,.222);
  bow(m,-.106,.182,.042,pink,.697);
}

export function dancer(m,p){
  const {step,t,hit}=p;
  const rise=.087*Math.abs(step)+.154*hit;
  const angle=.368*Math.sin(t*3.074)+hit*1.141+step*.127;
  m.group(0,.439+rise,0,angle,()=>{
    for(const d of sides){
      const up=d<0;
      const v=up?.174+.136*hit:0;
      const x=up?-.167:.063,z=up?-.152:.039;
      m.curve([[d*.048,-.023,0,.067,biscuit],[d*.093,-.168+.041*step,.063,.06,fawn],
        [x,-.317+v,z,.042,rose]],9);
      m.group(x,-.311+v,z,.26*d,()=>{
        m.lathe([[-.124,0,0,berry],[-.113,.041,.052,pink],[-.064,.056,.073,rose],
          [-.023,.047,.037,pink],[.011,.049,.044,berry],[.052,0,0,butter]],10,true,true);
        m.frustum(0,.037,0,.056,.054,.027,rose,9);
      },1,up?.781:-.106);
    }
    const tail=.061*Math.cos(3.437*t);
    m.curve([[.027,.021,-.086,.071,biscuit],[.096,.067,-.339,.104,fawn],
      [.161,.238,-.473,.138,rose],[.177,.463+tail,-.453,.141,fawn],
      [.163,.581+tail,-.337,.123,butter],[.11,.494+tail,-.227,.073,fawn],
      [.091,.413+tail,-.292,.061,biscuit],[.111,.439+tail,-.361,.029,rose]],13);
    m.lathe([[-.104,0,0,berry],[-.051,.153,.133,rose],[.047,.122,.118,pink],
      [.111,.144,.127,rose],[.163,.111,.093,fawn],[.209,.081,.071,fawn]],16,true,true);
    const n=m.coarse?9:15;
    for(let j=0;j<n;j++)m.group(0,0,0,6.283*j/n,()=>{
      const r=.316+.038*hit,a=.044*Math.sin(4.881*t+5.012*j);
      const b=.116*hit,w=1.043/n;
      const rows=[[[-.033,.044,.098],[.033,.044,.098]],
        [[-w,.037,.197],[w,.037,.197]],[[-w*1.28,-.006+b*.33,.257],[w*1.28,-.006+b*.33,.257]],
        [[-w*1.3,-.068+a+b,r],[w*1.3,-.068+a+b,r]]];
      vane(m,rows,j%2?pink:rose,butter,{axis:[0,1,0],camber:.027,band:.113});
      m.curve([[-w*1.3,-.068+a+b,r,.013,sugar],[0,-.094+a+b,r+.006,.024,butter],
        [w*1.3,-.068+a+b,r,.013,sugar]],6);
    });
    m.group(0,.323,.046,-angle*.516,()=>rigid(m,'carillon head',squirrelHead,m.coarse),
      1,-.193-.031*step,.137*step);
    for(const d of sides){
      const v=.071*Math.sin(4.433*t+d)+.173*hit;
      m.curve([[d*.086,.099,.031,.062,fawn],[d*.214,.163+v*.413,.088,.053,biscuit],
        [d*.314,.197+v,.127,.043,fawn],[d*.38,.246+v,.141,.027,butter]],10);
    }
    m.rod(-.086,.101,-.017,-.412,.267,-.193,.023,gold,8);
    for(const d of sides)loop(m,-.412+.051*d,.267+.061*d,-.193,.059,.063,.017,gold,11);
    bow(m,0,.036,.141,pink,.497);
  },1,.064*hit,.071*step);
}

function foxHead(m){
  m.lathe([[-.171,0,0,butter],[-.137,.162,.165,butter,.026],
    [-.079,.251,.208,pearl,.048],[.029,.238,.228,fawn],[.113,.193,.179,fawn],
    [.172,.092,.101,biscuit],[.183,0,0,fawn]],16,true,true);
  for(const d of sides){
    m.group(.186*d,.132,-.013,d*.619,()=>{
      pinna(m,d,.111,.15,cocoa,rose,.91);
    },1,-.201,-.249*d);
    for(let j=0;j<3;j++)vaneTip(m,[.081*d,-.092,.206],[d*.218,-.068+j*.026,.119],
      [d*(.298-.013*j),-.093+.054*j,.052],[0,.053,.023],sugar,butter);
    eyes(m,d,.113,.036,.194,cocoa,.647,.055);
    m.curve([[d*.131,.084,.168,.014,biscuit],[d*.179,.096,.118,.023,pearl],
      [d*.201,.109,.069,.002,butter]],6);
  }
  laugh(m,-.064,.238);
}

function jumper(m,p,d,s,y,red){
  const stride=d*s*p.step,high=s>0?p.hit:0;
  const x=d*(red?.118:.132);
  const z=(s<0?-.223:.166)+stride*(red?.196:.123);
  const h=.071+.113*Math.max(0,stride)+.157*high;
  if(red){
    const hoof=[x,h,z+.093*high];
    const joint=[x*.966,.144+h-.029*p.hit,z+(s>0?.021:-.078)+.047*stride];
    const knee=[x*1.157,.317+.061*stride,z*.778+(s>0?.086:.081)-.052*high];
    m.curve([[x*.787,y+.009,s<0?-.209:.163,.077,scarlet],
      [...knee,.059,scarlet],[...joint,.042,berry],[...hoof,.031,scarlet]],8);
    m.group(...hoof,.127*d,()=>{
      m.lathe([[-.057,0,0,berry,.046],[-.055,.042,.058,berry,.046],
        [-.009,.039,.053,berry,.034],[.027,.029,.042,scarlet],[.036,0,0,berry]],9,true,true);
    },1,.402*Math.max(0,stride)-.437*high);
  }else{
    const low=s<0?.108:.077,reach=.081*p.hit;
    m.curve([[x*.741,y-.006,s<0?-.204:.107,low,fawn],[x*1.137,.144+.034*stride,z-.094*s,.069,fawn],
      [x,h+.059,z+.074+reach,.051,cocoa],[x,h,z+.123+reach,.051,pearl]],9);
    m.group(x,h,z+.157+reach,.171*d,()=>{
      m.ellipsoid(0,-.014,.006,.064,.052,.094,butter,9,6);
      for(let j=-1;j<=1;j++)m.ellipsoid(j*.035,-.031,.074,.021,.034,.041,pearl,7,4);
    });
  }
}

export function hollyFox(m,p){
  const {step,hit,t}=p;
  const height=.217+.063*Math.abs(step),swing=.207*Math.sin(t*3.122);
  const arch=.071*step;
  surface(m,finish.fur,()=>{
    m.group(0,height,.078*hit,-arch,()=>{
      contour(m,[[-.388,0,.014,.014],[-.279,.161,-.083,.164],
        [-.183,.18,-.109,.215],[-.079,.15,-.082,.157],[.049,.154,-.091,.123],
        [.168,.157,-.099,.131],[.243,.111,-.057,.044],[.311,0,0,0]],fawn,{belly:butter,n:17});
      m.curve([[0,.046,-.241,.073,biscuit],[.033,.064,-.397,.129,fawn],
        [.141+swing*.363,.167,-.516,.154,fawn],[.244+swing,.392,-.554,.141,pearl],
        [.221+swing,.601,-.417,.094,sugar],[.077+swing,.66,-.319,.047,butter],
        [-.036+swing,.617,-.23,.005,sugar]],15);
      for(let j=0;j<4;j++){
        const y=.219+.059*j,x=.14+.047*Math.sin(j*1.34);
        vaneTip(m,[.098+swing*.461,.166,-.458],[x+.13+swing*.9,y,-.539],
          [x+.209+swing,y+.173,-.532],[.039,.024,.054],j<2?fawn:pearl,j<2?biscuit:butter);
      }
    });
    for(const d of sides)for(const s of sides)jumper(m,p,d,s,height,false);
    m.group(0,height+.203-.049*hit,.229+.157*hit,.216*step,()=>{
      rigid(m,'holly kit',foxHead,m.coarse);
      m.group(0,-.191,-.004,0,()=>{
        m.frustum(0,0,0,.171,.189,.061,0x527130,12);
        for(let j=0;j<8;j++)m.group(0,0,0,j*.785,()=>{
          berries(m,0,-.003,.181,j===0?.891:.516);
        });
      });
    },1,-.157+.299*hit,-.039+.09*step);
  });
}

function stagHead(m){
  m.lathe([[-.146,0,0,butter],[-.136,.119,.166,rose,.048],
    [-.063,.178,.219,butter,.059],[.026,.178,.193,scarlet,.017],
    [.106,.133,.122,scarlet],[.15,.066,.079,scarlet],[.156,0,0,scarlet]],16,true,true);
  for(const d of sides){
    eyes(m,d,.103,.007,.169,berry,.717,.048);
    m.group(.18*d,.044,-.04,d*.673,()=>pinna(m,d,.067,.117,scarlet,rose,.388),
      1,-.321,-.977*d);
    const x=.106*d;
    m.curve([[x,.103,-.036,.036,berry],[x*1.271,.211,-.084,.037,scarlet],
      [x*1.961,.286,-.13,.041,scarlet],[x*2.258,.399,-.136,.03,scarlet]],9);
    m.curve([[x*1.347,.217,-.101,.032,scarlet],[.099*d,.298,-.076,.032,scarlet],
      [.106*d,.356,-.046,.023,scarlet]],8);
    m.curve([[x*1.823,.26,-.117,.029,berry],[d*.274,.276,-.098,.037,scarlet],
      [d*.341,.333,-.054,.026,scarlet]],8);
    for(const tip of [[x*2.258,.399,-.136],[.106*d,.356,-.046],[d*.341,.333,-.054]]){
      bead(m,...tip,.028,scarlet);
      bead(m,tip[0]-.009,tip[1]+.013,tip[2]+.019,.008,sugar);
    }
  }
  m.group(0,-.059,.251,0,()=>{
    m.ellipsoid(0,.019,.009,.049,.036,.032,berry,11,6);
    bead(m,-.013,.041,.034,.009,sugar);
    m.curve([[-.059,-.027,.007,.007,dark],[0,-.039,.011,.008,dark],[.057,-.022,.006,.006,dark]],6);
  });
}

export function redDeer(m,p){
  const {step,hit,t}=p;
  const h=.447+.046*Math.abs(step)+.056*hit;
  surface(m,gel,()=>{
    m.group(0,h,0,.067*step,()=>{
      const skin=contour(m,[[-.401,0,.026,.026],[-.329,.101,-.052,.129],[-.211,.163,-.103,.164],
        [-.031,.144,-.107,.133],[.093,.136,-.131,.108],[.169,.137,-.137,.127],
        [.232,.116,-.107,.096],[.306,0,.034,.034]],scarlet,{belly:rose,back:0xf45667,n:17});
      for(const d of sides)for(let j=0;j<5;j++){
        rosette(m,skin,-.289+.081*j,d*(.791+.239*(j%2)),j%2?.021:.031,.168,sugar);
      }
      m.curve([[0,.039,-.311,.038,berry],[.021,.098,-.414,.071,scarlet],
        [.017+.026*Math.cos(7*t),.197,-.441,.052,rose],[0,.25,-.431,.006,sugar]],9);
      m.curve([[0,0,.135,.107,scarlet],[0,.114,.217,.111,scarlet],
        [0,.233-.101*hit,.263+.161*hit,.089,rose]],12);
      m.group(0,.279-.113*hit,.289+.224*hit,.269*step,()=>{
        rigid(m,'winter jelly deer',stagHead,m.coarse);
      },1,-.256+.657*hit,.071*step);
    },1,.094*hit);
    for(const d of sides)for(const s of sides)jumper(m,p,d,s,h,true);
  });
}
