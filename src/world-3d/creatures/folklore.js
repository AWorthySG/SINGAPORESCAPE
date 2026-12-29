import {expression} from '../forms/tideSpirits.js';
import {vapour} from '../forms/wraiths.js';
import {bead,loop,rigid} from '../../preview-3d/models/figure.js';
import {surface,illuminated,finish,gel} from '../../preview-3d/surfaces.js';
import {sides,gold,dark,pearl} from './shapes.js';

const orange=0xff8821,honey=0xffdf67,red=0xd93731,brass=0xd89130,bronze=0x8e4b25;
const aqua=0x66dffb,sea=0x3897cf,snow=0xd8f8ff,pink=0xff819f,berry=0xd2336c;

// The seams describe the expanding paper envelope. Leave the panel
// between the cheeks uninterrupted and give the knot its own suspension.
function paper(m){
  const paperForm=[[-.202,.109,.083,red],[-.18,.196,.131,red],[-.126,.271,.22,orange],
    [-.053,.311,.242,honey],[.03,.316,.249,honey],[.11,.279,.218,orange],
    [.169,.217,.158,red],[.202,.119,.086,red]];
  surface(m,finish.paper,()=>{
    m.lathe(paperForm,24,true,true);
    for(let j=1;j<12;j++){
      if(j===1||j===11)continue;
      const a=j*Math.PI/6;
      m.sweep(paperForm.map(([y,w,d])=>[Math.sin(a)*w,y,Math.cos(a)*d,.009,honey]),5);
    }
  });
  surface(m,finish.bronze,()=>{
    for(const s of sides)m.lathe([[.187*s,.089,.081,bronze],[.201*s,.124,.107,gold],
      [.217*s,.125,.108,brass],[.241*s,.102,.089,bronze],[.247*s,0,0,gold]].sort((a,b)=>a[0]-b[0]),13,true,true);
    loop(m,0,.277,0,.044,.045,.014,brass,12);
  });
  m.group(0,.009,.004,0,()=>expression(m,red,false,false,true));
}

export function lantern(m,p){
  const {t,hit}=p,swing=.133*Math.sin(t*4.26);
  m.group(0,.829+.059*Math.sin(t*4.28)-.154*hit,.214*hit,swing*.591,()=>{
    rigid(m,'paper case',paper,m.coarse);
    for(const s of sides)m.group(s*.329,-.063,.032+.073*hit,0,()=>{
      const y=.162+.067*Math.sin(t*6.1+s);
      surface(m,illuminated.lamp,()=>m.lathe([[-.054,0,0,red],[0,.079,.071,orange],[.074,.061,.062,honey],
        [y*.81,.044,.038,orange,-.028,0,-s*.058],[y+.018,.023,.02,orange,-.067,0,-s*.049],
        [y+.067,0,0,red,-.076,0,.015*s]],11,true,true));
      m.ellipsoid(0,.011,.056,.042,.04,.021,honey,8,5);
    },1,-.117*hit,-s*.621);
    m.group(0,-.216,0,0,()=>{
      m.curve([[0,0,0,.016,bronze],[.011,-.079,0,.016,gold],[-.026,-.147,-.07,.011,red]],7);
      for(const s of sides)loop(m,s*.029,-.088,-.007,.028,.03,.013,red,8);
      bead(m,-.019,-.137,-.044,.038,gold);
      for(let j=-2;j<=2;j++){
        const z=j*.023,y=Math.abs(j)*.018;
        vapour(m,p,[[-.026,-.151,-.068,.016,red],[-.11,-.219+y,z-.094,.036,red],
          [-.198,-.241+y,z-.172,.039,j%2?red:0xa91c29],[-.284,-.263+y,z-.207,.022,red],
          [-.321,-.312+.016*j,z-.196,.002,bronze]],.12*j,.55);
      }
    },1,-.674*hit,-swing*1.633);
  },1,.091*hit,swing);
}

function shower(m){
  surface(m,finish.bronze,()=>{
    m.lathe([[-.041,.111,.111,bronze],[.009,.142,.142,gold],[.061,.12,.12,bronze],
      [.079,.077,.077,gold],[.091,.087,.087,brass],[.117,.073,.073,bronze],
      [.123,.058,.058,bronze],[.211,.064,.064,gold],[.264,.138,.138,brass],
      [.282,.149,.149,bronze],[.301,.151,.151,gold],[.311,.131,.131,brass],[.311,0,0,gold]],16,true,true);
    for(let j=0;j<9;j++){
      const a=j*Math.PI/4,r=j===8?0:.094;
      m.frustum(r*Math.cos(a),.314,r*Math.sin(a),.016,.021,.009,dark,6);
    }
  });
}
export function mist(m,p){
  const {t,hit}=p;
  m.group(0,.582+.064*Math.sin(4.83*t),.234*hit,0,()=>{
    surface(m,finish.wet,()=>m.lathe([[-.162,0,0,sea],[-.144,.186,.176,sea],
      [-.072,.262,.249,aqua],[.026,.274,.256,aqua],[.125,.226,.211,snow],
      [.181,.098,.131,aqua],[.188,0,0,aqua]],18,true,true));
    expression(m,aqua,false,true,true);
    m.group(-.029,.161,-.031,.214,()=>{
      rigid(m,'mist rose',shower,m.coarse);
      for(let k=0;k<6;k++){
        const u=(t*1.73+k*.421)%1,r=.086+u*.146;
        const a=k*2.106,y=.329+.374*u*(1-.96*u)+u*hit*.179;
        m.ellipsoid(Math.sin(a)*r,y,Math.cos(a)*r,.021,.034,.022,aqua,7,4);
      }
    },1,.645+.659*hit,.478-.236*hit);
    for(const s of sides)for(let i=0;i<2;i++){
      const h=i?-.198:-.111,x=i?.519:.387,z=i?-.526:-.19;
      vapour(m,p,[[.069*s,-.072,-.046,.126,aqua],[.182*s,h-.057,-.091,.103,sea],
        [s*x*.755,h-.108,z*.633,.081,aqua],[s*x,h-.026,z,.076,snow],
        [s*x*.989,h+.098,z+.029,.064,aqua],[s*x*.796,h+.138,z+.041,.046,sea],
        [s*x*.695,h+.059,z+.061,.026,aqua],[s*x*.799,h+.043,z+.078,.018,snow],
        [s*x*.843,h+.087,z+.086,0,snow]],s*i,.794);
    }
    vapour(m,p,[[0,-.087,-.051,.139,aqua],[.067,-.203,-.269,.109,sea],
      [-.091,-.309,-.511,.081,aqua],[-.155,-.271,-.701,.049,snow],[.021,-.108,-.769,0,aqua]],1.4);
  },1,-.07*hit,.059*p.step);
}

function switchbox(m){
  surface(m,finish.bronze,()=>{
    m.block(0,0,0,.531,.288,.319,brass,.046);
    for(const d of sides){
      m.block(0,d*.13,0,.552,.037,.336,bronze,.013);
      for(const j of sides)bead(m,.23*d,.088*j,.165,.021,gold);
      m.rod(d*.109,0,.149,d*.109,0,.199,.094,bronze,14);
      m.rod(d*.109,0,.198,d*.109,0,.206,.088,gold,14);
      for(let j=-1;j<2;j++)m.block(.257*d,.046*j,-.017,.034,.019,.141,bronze,.009);
    }
    for(let j=-3;j<=3;j++)m.block(.054*j,0,-.157,.023,.117,.014,bronze,.007);
  });
}

export function signal(m,p){
  const {hit,t}=p;
  m.group(0,.743+.048*Math.sin(t*4.34)-.08*hit,.363*hit,0,()=>{
    m.lathe([[-.191,.098,.112,red],[-.127,.201,.194,orange],
      [-.041,.249,.246,honey],[.058,.243,.241,orange],[.129,.189,.193,orange,-.043],
      [.193,.128,.139,red,-.097,0,-.074],[.206,0,0,red,-.196,0,-.125]],17,true,true);
    expression(m,orange,true,false,true);
    for(let i=0;i<4;i++){
      const x=-.504-.14*Math.cos(1.86*i),y=.163-.173*i;
      vapour(m,p,[[0,y-.036,-.059,.115,orange],[x*.413,y+.014,-.11,.097,orange],
        [x*.613,y+.014,-.232,.079,red],[x*.807,y-.026,-.34,.063,orange],
        [x,y+.023,-.396,.048,honey],[x+.023,y+.087,-.431,.029,orange],
        [x+.087,y+.079,-.442,.014,orange],[x+.067,y+.045,-.455,0,red]],i);
    }
    m.group(0,-.277,.013,0,()=>{
      rigid(m,'brass signal case',switchbox,m.coarse);
      for(const d of sides){
        const lit=d<0?hit>.33:hit<=.33;
        surface(m,lit?illuminated.lamp:finish.glazing,()=>{
          m.ellipsoid(.109*d,0,.208,.074,.074,.039,d<0?0xe33124:0x25dc77,12,7);
          bead(m,.109*d-.026,.029,.241,.013,pearl);
        });
      }
      m.rod(.244,-.039,0,.307,-.039,0,.059,bronze,9);
      m.group(.302,-.039,0,0,()=>{
        m.rod(0,0,0,0,.276,0,.021,dark,8);
        m.rod(0,.193,0,0,.258,0,.032,gold,9);
        m.ellipsoid(0,.285,0,.068,.068,.068,red,12,7);
        bead(m,-.029,.307,.059,.014,pearl);
      },1,-.569+hit*1.573,-.497);
    },1,-.246*hit,.052*Math.cos(t*4.1));
  },1,.184*hit,-.08);
}

// A padded five-pointed drop with a narrow bevel and matching back.
function star(m,x,y,z,size,tilt){
  m.group(x,y,z,0,()=>{
    const pts=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5,r=i%2?.555:1;
      return [r*Math.sin(a),r*Math.cos(a)];
    });
    for(const d of sides)for(let i=0;i<10;i++){
      const a=pts[i],b=pts[(i+1)%10];
      const u=[a[0]*.88,a[1]*.88,.119*d],v=[b[0]*.88,b[1]*.88,.119*d];
      m.tri([...a,0],[...b,0],v,brass);
      m.tri([...a,0],v,u,gold);
      m.tri(u,v,[0,0,.336*d],i%2?honey:gold);
    }
  },size,0,tilt);
}

export function syrup(m,p){
  const {t,hit}=p;
  m.group(0,.763+.039*Math.sin(t*4.371)-.106*hit,.281*hit,0,()=>{
    surface(m,gel,()=>{
      m.lathe([[-.197,.067,.081,berry,-.091],[-.141,.196,.176,berry,-.05],
        [-.083,.243,.231,pink],[.028,.267,.252,pink],[.11,.23,.205,pink],
        [.197,.116,.119,0xffabc2],[.214,0,0,pink]],19,true,true);
      vapour(m,p,[[0,-.094,-.071,.148,pink],[-.107,-.197,-.153,.129,pink],
        [-.316,-.241,-.283,.11,berry],[-.477,-.341,-.329,.095,pink],
        [-.464,-.471,-.312,.074,pink],[-.314,-.519,-.273,.054,berry],
        [-.235,-.437,-.251,.047,pink],[-.284,-.403,-.241,.019,0xffabc2],
        [-.313,-.449,-.218,0,pink]],.57,.637);
      for(const d of sides){
        m.curve([[d*.091,-.088,-.118,.097,berry],[d*.234,-.143,-.048,.072,pink],
          [d*.321,-.068,.048+hit*.134,.077,pink]],10);
        const r=d<0?.096:.071;
        m.ellipsoid(d*.325,-.064,.048+hit*.134,r,r,r,pink,10,6);
        bead(m,d*.301,-.03,.038+r+hit*.134,.016,pearl);
        for(let i=0;i<3;i++){
          const f=(i/3+t*.66)%1,h=d===1?-.189:.14;
          const pt=[-.167-.493*f,h+.111*Math.sin(3.9*f+d),-.011-.29*f];
          m.ellipsoid(...pt,.028,.028,.013+.051*Math.sin(f*Math.PI),pink,7,4);
        }
      }
    });
    expression(m,pink,false,false,true);
    star(m,-.131,.197,.107,.163,.431);
    star(m,.096,.099,-.204,.101,-.413);
    star(m,-.301,-.054,.142,.074,-.337);
    m.ellipsoid(.084,.113,.202,.038,.016,.015,pearl,8,4);
  },1,.163*hit,.084*Math.sin(t*4.07));
}
