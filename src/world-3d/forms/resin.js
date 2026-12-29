import {rigid} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {contour,marking,rosette} from '../creatures/contour.js';
import {limb} from '../creatures/detail.js';
import {iris,gold,pearl,sides,dark} from '../creatures/shapes.js';

const wine=0x811a33,rose=0xd3473b,amber=0xfb8324,honey=0xffc949;

function dome(m){
  const skin=contour(m,[[-.541,0,-.018,-.018],[-.466,.134,-.089,.114],
    [-.327,.211,-.117,.216],[-.163,.237,-.126,.218],
    [-.081,.225,-.101,.157],[.021,.157,-.09,.099],[.067,0,.032,.032]],
    0xb9460a,{n:24,belly:0x511e2a,bib:-.19,side:wine,back:amber});
  const scar=[];
  for(let i=0;i<=12;i++)scar.push([...skin(-.511+.043*i,0,.002).slice(0,3),.008,wine]);
  m.sweep(scar,m.coarse?4:7);
  for(const d of sides){
    marking(m,skin,[[-.523,.036,.011],[-.413,d*.161,.017],[-.289,d*.143,.021],
      [-.143,d*.174,.016],[-.034,d*.106,.006]],honey);
    const rim=[];
    for(let j=0;j<=11;j++){
      const z=-.521+.047*j;
      const a=1.739-.076*Math.sin(j*2.263);
      rim.push([...skin(z,d*a,.004).slice(0,3),.016,honey]);
      if(j%3===2){
        const [x,y,b]=skin(z,d*a);
        const len=j===8?.098:.062;
        m.curve([[x,y+.054,b,.026,amber],[x*1.05,y-.008,b,.018,honey],
          [x*1.03,y-len*.791,b,.014,amber],[x*1.01,y-len,b,.019,honey],
          [x*1.01,y-len-.024,b,.002,pearl]],7);
      }
      if(j<2||j>9)continue;
      rosette(m,skin,z,d*(.614+.437*Math.sin(1.934*j)),.017,.086,honey);
      if(!m.coarse)rosette(m,skin,z+.024,d*1.216,.008,.049,pearl);
    }
    m.sweep(rim,7);
    marking(m,skin,[[-.424,d*1.36,.004],[-.334,d*.817,.021],
      [-.256,d*.598,.027],[-.154,d*.478,.005]],0xffdd7f);
  }
}

function pincer(m,d){
  const row=(x,y,z,w,c)=>[x*d,y,z,w,c];
  m.curve([row(0,0,0,.061,0x5e1e29),row(.076,.061,.056,.077,wine),
    row(.145,.154,.141,.065,wine),row(.14,.264,.204,.047,rose),
    row(.061,.361,.216,.034,wine),row(-.022,.391,.202,.019,wine),
    row(-.106,.394,.168,.002,gold)],11);
  for(const [x,y,z] of [[.116,.129,.101],[.138,.238,.177]]){
    m.curve([row(x+.011,y-.037,z,.035,wine),row(x-.04,y,z+.023,.035,rose),
      row(x-.102,y+.039,z+.011,.001,honey)],7);
  }
  m.curve([row(.104,.071,.113,.003,amber),row(.161,.146,.209,.009,rose),
    row(.167,.247,.242,.006,honey),row(.079,.334,.244,.001,rose)],6);
}

export function resinStag(m,p){
  const {step,t,drive,prep}=p;
  const y=.227+.031*Math.abs(step)-.052*prep;
  const z=.197*drive-.028*prep;
  m.group(0,y,z,0,()=>{
    surface(m,finish.crystal,()=>rigid(m,'resin/hood',dome,m.coarse));
    contour(m,[[-.128,0,-.011,-.011],[-.052,.156,-.102,.136],[.006,.191,-.093,.151],
      [.113,.171,-.096,.113],[.164,.084,-.066,.061],[.223,0,.006,.006]],
      wine,{n:18,belly:dark,back:rose});
    m.group(0,.016,.179,0,()=>{
      contour(m,[[-.171,0,.022,.022],[-.066,.189,-.096,.079],[.021,.202,-.11,.077],
        [.117,.138,-.106,.022],[.158,0,-.044,-.044]],0x51202f,{n:16,back:wine});
      for(const d of sides){
        m.group(.169*d,-.018,.075,.662*d,()=>{
          m.ellipsoid(0,0,0,.042,.045,.022,dark,10,6);
          iris(m,0,.003,.011,.037,gold,pearl,.726);
          m.rod(-.046*d,.019,.016,.042*d,.051,.011,.013,wine,7);
        });
        m.curve([[.173*d,.006,-.027,.012,wine],[.244*d,.071,-.008,.011,0x3e1a2c],
          [.314*d,.054,.034,.008,dark],[.353*d,.136+.029*Math.sin(4*t),.029,.018,dark]],6);
        m.group(d*.096,.026,.054,d*(.263+.321*prep-.396*drive),()=>{
          rigid(m,'resin/antler/'+d,q=>pincer(q,d),m.coarse);
        },1,.054+.187*prep-.197*drive);
        m.curve([[.091*d,-.051,.079,.028,dark],[.061*d,-.097,.161,.021,wine],
          [.014*d,-.066,.194,.001,0xdf7352]],6);
      }
    },1,.082*prep-.163*drive);
  },1,.127*prep-.119*drive);
  for(const d of sides)for(let i=-1;i<=1;i++){
    const v=step*d*(i?-1:1),j=.137*i;
    const k=.329-.067*i*i;
    const pen=i===1?0x8f332e:0x651a1d;
    limb(m,.117*d,y-.024,-.066+j+z,[(k+.024)*d,y+.029+.061*Math.max(0,v),j*1.741+z],
      d*(k+.117),.023+.081*Math.max(0,v),j*2.691+.083*v+z*.417,.043,pen);
  }
}
