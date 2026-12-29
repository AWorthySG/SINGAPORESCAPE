import {contour} from '../creatures/contour.js';
import {iris,cheek,sides,dark,gold,pearl} from '../creatures/shapes.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';
import {sheet} from '../../preview-3d/modelling.js';
import {surface,finish,illuminated,gel} from '../../preview-3d/surfaces.js';

const pink=0xfb88a6,brown=0x623129,caramel=0xb56541,red=0xe43444,frost=0xfff8df,
  matcha=0xa5cf34,layer=0x73a722,tea=0x48681b,choc=0x893f26,cup=0x175b5d;

function flake(m){
  for(let i=0;i<6;i++)m.group(0,0,0,0,()=>{
    m.rod(0,0,0,0,.122,-.013,.011,gold,6);
    for(const d of sides)m.rod(0,.063,-.006,.035*d,.099,-.011,.01,gold,5);
  },1,0,i*1.0472);
}

function china(m){
  surface(m,finish.glaze,()=>{
    m.lathe([[0,0,0,cup],[.016,.214,.211,cup],[.037,.246,.239,gold],
      [.056,.26,.26,cup],[.143,.34,.332,cup],[.289,.39,.382,cup],
      [.397,.398,.397,cup],[.409,.401,.399,gold],[.432,.395,.394,gold],
      [.436,.364,.364,gold],[.389,.338,.338,cup],[.284,.281,.28,cup]],22,true,true);
    m.sweep(Array.from({length:24},(_,j)=>{
      const a=j*6.283/23;
      return [-.393+.159*Math.cos(a),.251+.133*Math.sin(a),0,.036,gold];
    }),9);
    for(const d of [0,1])m.group(0,.236,0,d*Math.PI,()=>{
      m.group(0,0,.377,0,()=>flake(m),1,.233);
    });
  });
  surface(m,finish.wet,()=>{
    m.frustum(0,.382,0,.341,.37,.054,brown,26);
    for(let j=0;j<5;j++){
      const a=2.939*j;
      m.group(.298*Math.sin(a),.421,.293*Math.cos(a),a,()=>{
        m.block(0,0,0,.061,.049,.067,frost,.021);
      },1,.19,.33);
    }
  });
}

export function cocoa(m,p){
  const {hit,t,step}=p;
  rigid(m,'hot chocolate',china,m.coarse);
  const h=.694+.047*Math.sin(t*4),z=.031+.143*hit;
  m.group(0,.414,0,0,()=>{
    m.lathe([[-.093,0,0,brown],[-.04,.136,.131,choc],[.041,.154,.139,choc,.023],
      [.126,.146,.141,choc,z*.531],[h-.389,.111,.108,choc,z],[h-.334,0,0,choc,z]],15,true,true);
    m.ellipsoid(0,.059,.144,.094,.084,.041,pearl,10,6);
  });
  m.group(0,h,z,.164*step,()=>{
    contour(m,[[-.203,0,0,0],[-.153,.151,-.116,.153],[-.043,.217,-.148,.174],
      [.044,.213,-.149,.161],[.106,.186,-.132,.103],[.176,.13,-.101,.053],
      [.224,.081,-.079,.011],[.243,0,-.031,-.031]],0x904a31,{n:18,belly:pearl});
    for(const d of sides){
      m.group(.115*d,.024,.167,.669*d,()=>{
        iris(m,0,0,.004,.041,brown,pearl,.823);
        cheek(m,.049*d,-.051,.002,.033);
      });
      m.group(.171*d,.121,-.042,d*.38,()=>{
        m.ellipsoid(0,0,0,.063,.069,.041,choc,10,5);
        m.ellipsoid(0,0,.023,.043,.046,.023,caramel,8,5);
      });
      m.ellipsoid(.064*d,-.054,.199,.098,.067,.058,pearl,10,6);
      for(let j=0;j<3;j++)m.curve([[d*.063,-.051,.237,.005,dark],
        [d*.167,-.051-j*.009,.233,.006,dark],[d*.249,-.026-j*.041,.208,0,dark]],5);
    }
    m.ellipsoid(0,-.021,.239,.044,.029,.023,dark,9,6);
    m.ellipsoid(0,-.098,.233,.048,.047,.018,dark,9,6);
    m.ellipsoid(0,-.121,.243,.037,.027,.016,pink,8,5);
  },1,-.219+.161*hit,.071*Math.sin(t*3.14));
  const y=h-.207+.092*hit,v=.238+.117*hit;
  m.group(0,y,v,0,()=>m.block(0,0,0,.18,.147,.126,frost,.044),1,.199*hit,.136*step);
  for(const d of sides){
    m.curve([[d*.074,h-.141,z,.061,choc],[d*.173,h-.179,z+.047,.062,caramel],
      [d*.112,y,v,.049,choc]],9);
    for(let j=-1;j<=1;j++)m.ellipsoid(.094*d,y+j*.026,v+.028,.034,.019,.017,caramel,7,4);
  }
}

// A peppermint is one wrapped surface. Specify the spiral in turns,
// then rotate the bands continuously from one side to the other.
function mint(m){
  const n=m.coarse?4:8;
  surface(m,gel,()=>{
    for(let j=0;j<12;j++){
      sheet(m,(u,v)=>{
        const b=(v-.5)*Math.PI,r=.341*Math.cos(b);
        const a=(j+u)*.523599+1.513*Math.sin(b)-.633*b;
        const indent=.009*Math.sin(u*Math.PI);
        const x=(.196+indent)*Math.sin(b);
        return [x,(r+indent*Math.cos(b))*Math.sin(a),(r+indent*Math.cos(b))*Math.cos(a)];
      },n,n*3,j%2?red:frost,true);
    }
  });
}

export function peppermint(m,p){
  const {t,hit}=p;
  const y=.423+.046*Math.sin(t*5),z=.39+.207*hit;
  const body=contour(m,[[-.616,0,.051,.051],[-.478,.116,.029,.138],
    [-.297,.198,.017,.226],[-.013,.221,.017,.244],[.187,.16,.036,.257,-.19],
    [z-.072,.142,.099,y+.064],[z,.176,y-.18,y+.109],
    [z+.083,.119,y-.117,y+.076],[z+.147,0,y-.021,y-.021]],0xbfea8d,
    {n:18,back:0x63c88d,belly:frost,bib:-.301});
  for(const d of sides){
    const x=.147*d+.013*Math.sin(4.137*t+d);
    const tip=[x,y+.239,z+.042];
    m.curve([[.071*d,y+.046,z,.052,0x75bf73],[.134*d,y+.171,z+.028,.031,0x73bf7b],
      [...tip,.063,0x9bdc7d]],9);
    m.group(...tip,d*.361,()=>{
      m.ellipsoid(0,0,0,.066,.077,.066,0xcdea9a,10,6);
      iris(m,0,0,.038,.049,tea,frost,.883);
    });
    cheek(m,d*.109,y-.041,z+.101,.042);
    const edge=[];
    for(let j=0;j<=20;j++){
      const [x,h,v]=body(-.548+.041*j,d*2.142);
      edge.push([x+.013*d,h+.013*Math.cos(2.137*j+4.135*t),v,.022,0x76b962]);
    }
    m.curve(edge,6);
  }
  m.ellipsoid(0,y-.03,z+.132,.044,.048,.018,dark,9,6);
  m.ellipsoid(0,y-.054,z+.146,.029,.024,.008,pink,8,5);
  m.group(0,.489,-.148,-.169,()=>rigid(m,'peppermint shell',mint,m.coarse),1,
    -.084-.071*Math.sin(t*3.125),.031*p.step);
}

function cake(m){
  for(let j=0;j<5;j++){
    const y=.049+.099*j,w=(j%2?.413:.427);
    const c=j%2?frost:matcha;
    m.lathe([[y,0,0,c],[y+.007,w-.021,.359,j%2?pearl:layer],
      [y+.022,w,.377,c],[y+.083,w,.373,c],
      [y+.101,w-.009,.368,c],[y+.109,0,0,c]],22,true,true);
  }
  m.lathe([[.509,.404,.353,pearl],[.542,.446,.387,frost],[.603,.403,.367,frost],
    [.627,.27,.259,frost],[.637,0,0,pearl]],22,true,true);
  for(let j=0;j<18;j++)m.group(0,0,0,.349066*j,()=>{
    const d=.387+.049*Math.sin(.349066*j)**2;
    const len=.074+.041*Math.sin(7.471*j)+.006*Math.cos(j*4.416);
    m.curve([[0,.573,d-.033,.056,frost],[0,.526,d-.011,.044,frost],
      [0,.534-len*.571,d-.009,.032,frost],[0,.534-len,d-.002,.024,pearl]],8);
    bead(m,0,.537-len,d,.029,frost);
    if(j%2===0)m.ellipsoid(0,.607,d-.051,.053,.04,.049,frost,9,6);
  });
}

export function pandan(m,p){
  const {hit,step,t}=p;
  const h=.046*Math.abs(step);
  m.group(0,h,.137*hit,0,()=>{
    rigid(m,'pandan cake',cake,m.coarse);
    for(let j=-1;j<=1;j++){
      const x=j*.201,y=.853+.107*(1-Math.abs(j));
      m.frustum(x,(.623+y)/2,0,.046,.044,y-.619,red,11);
      for(let i=0;i<3;i++)m.group(x,.684+i*(y-.622)*.31,0,0,()=>{
        m.frustum(0,0,0,.049,.049,.024,frost,11);
      },1,.14,.373);
      m.frustum(x,y,0,.008,.007,.061,brown,6);
      surface(m,illuminated.lamp,()=>{
        m.curve([[x,y+.034,0,.019,red],[x,y+.063,0,.046,0xf67315],
          [x,y+.114,-.02,.029,gold],[x+.031*Math.cos(7*t+j),y+.173,-.056*hit,0,frost]],8);
      });
    }
    for(const d of sides){
      m.group(.129*d,.348,.365,d*.319,()=>{
        m.ellipsoid(0,0,.001,.061,.063,.019,dark,11,6);
        iris(m,0,.001,.013,.048,tea,frost,.819);
        m.curve([[-.063*d,.043,.023,.004,dark],[0,.061,.011,.014,dark],[.078*d,.081,0,.006,dark]],6);
        cheek(m,.063*d,-.064,-.009,.051);
      });
      m.curve([[d*.361,.269,.054,.073,layer],[d*.443,.196,.114,.066,matcha],
        [.467*d,.23+.089*hit,.199+.149*hit,.063,matcha]],9);
      m.ellipsoid(d*.277,.077+.084*Math.max(0,d*step),.183+.159*d*step,.124,.083,.137,layer,11,6);
    }
    m.ellipsoid(0,.297,.379,.059,.061,.021,dark,10,6);
    m.ellipsoid(0,.273,.394,.041,.029,.013,pink,9,6);
  },1,.041*hit,.043*step);
}
