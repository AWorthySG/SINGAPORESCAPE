import { finish, surface } from '../surfaces.js';
import { badge, gleam, gold, ink, sides } from './figure.js';

// Small locks rooted on the dome. The undersides of the tresses turn
// into the scalp, so a player can orbit behind them in the dressing room.
const blue=[0x121225,0x241f38,0x393151,0x695e81];
const chestnut=[0x401826,0x703220,0x934626,0xd7894e];
const copper=[0x6a2923,0x9d4521,0xd47c33,0xffcd75];

function part(m,id){
  const dir=id==='property_agent'?1:-1;
  const [root,main,high,glow]=blue;
  for(let i=-1;i<=1;i++){
    const x=.074*i,y=1.447-.01*Math.abs(i);
    m.curve([[x+.018*dir,y,-.066,.018,root],[x,y+.018,-.014,.055,main],
      [x,y+.017,.057,.061,i===0?high:main],[x-.008*dir,y-.013,.108,.049,main],
      [x-.024*dir,y-.054,.134,.017,root],[x-.039*dir,y-.062,.11,0]],10);
    m.curve([[x-.018,y+.065,.065,.001,glow],[x-.026,y+.055,.094,.005],
      [x-.03,y+.039,.119,.001]],5);
  }
}

function curl(m,small=false){
  const [root,main,high,glow]=copper;
  const knots=[];
  for(let j=0;j<=25;j++){
    const a=j*.295,r=.093-.00287*j;
    knots.push([Math.sin(a)*r,1.493-Math.cos(a)*r,.088+.0028*j,
      .034*(1-(j/25)**6),j<5?root:j<11?main:j<15?high:main]);
  }
  m.sweep(knots,10,true);
  m.curve([[-.03,1.573,.147,.001,glow],[-.06,1.552,.151,.009],
    [-.068,1.523,.157,.008],[-.061,1.499,.165,0]],5);
  if(small)m.curve([[.045,1.433,.062,.026,root],[.09,1.475,.112,.024,main],
    [.132,1.49,.12,.022,high],[.151,1.462,.128,.02,main],[.133,1.436,.138,.018],
    [.108,1.451,.144,.012],[.12,1.46,.148,0]],8);
}

function tuft(m,id){
  const [root,main,high,glow]=blue;
  const dir=id==='bus_captain'||id==='middle_manager'?-1:1;
  const flip=id==='personal_trainer'?.035:id==='kopitiam_barista'?-.026:0;
  for(let j=0;j<3;j++){
    const z=.093-.046*j,y=1.415+.022*j;
    m.curve([[.128*dir,y-.059,z,.01,root],[.088*dir,y+.016,z,.049,main],
      [.028*dir,y+.025,z+.012,.067,j===1?high:main],[-.04*dir,y+.031,z+.026,.051,main],
      [-.104*dir,y+.056+flip,z+.029,.03,main],[-.13*dir,y+.113+flip,z,0,high]],10);
  }
  m.curve([[-.11*dir,1.505+flip,.135,.001,glow],[-.073*dir,1.489,.16,.008],
    [-.035*dir,1.485,.167,.006],[.051*dir,1.483,.154,.001]],5);
}

function comb(m,id){
  const brown=id==='financial_advisor'||id==='karaoke_host';
  const [root,main,high,glow]=brown?chestnut:blue;
  const barber=id==='barber',emcee=id==='wedding_emcee';
  const d=emcee||id==='financial_advisor'?-1:1;
  m.ellipsoid(0,1.398,-.016,.254,.112,.212,root,16,9);
  // The part is low at one temple. Sweep each layer in a different
  // arc and taper it to the other temple, revealing the layer behind.
  for(let j=0;j<4;j++){
    const z=.176-.077*j,y=1.394+.019*j-.003*j*j;
    const tip=.251-.012*j;
    const roll=(barber?.052:emcee?.017:0)+.01*j;
    m.curve([[.235*d,1.21+roll,z*.54,.001,root],[.22*d,y-.08,z*.69,.039,main],
      [.145*d,y+.009,z*.86,.063,main],[.045*d,y+.051+roll,z,.071,high],
      [-.074*d,y+.036+roll,z,.078,main],[-.19*d,y+.006+roll,z*.92,.062,main],
      [-tip*d,y-.059+roll,z*.7,.044,root],[-(tip+.018)*d,1.217+.012*j,z*.49,0]],11);
  }
  m.curve([[.164*d,1.439,.202,0,glow],[.117*d,1.473,.218,.005],
    [.055*d,1.492,.232,.007],[-.022*d,1.481,.24,.006],[-.081*d,1.474,.245,.001]],6);
  if(emcee)m.curve([[-.252*d,1.36,.107,.012,root],[-.291*d,1.408,.105,.033,main],
    [-.291*d,1.467,.118,.027,main],[-.257*d,1.519,.139,0,high]],8);
}

function bun(m,accent){
  const [root,main,high]=blue;
  m.ellipsoid(0,1.511,-.042,.117,.102,.114,root,16,9);
  for(let i=-2;i<=2;i++){
    const x=i*.04,y=1.507-.007*i*i;
    m.curve([[x*.75,1.462,-.095,.034,main],[x,y+.039,-.112,.036],
      [x-.013,y+.077,-.051,.041,i?main:high],[x-.021,y+.064,.014,.041,main],
      [x-.017,y+.032,.041,.031],[x,1.45,.046,.019,root]],9);
  }
  m.frustum(0,1.464,-.038,.113,.122,.041,accent);
  badge(m,0,1.48,.086,.048,gold);
}

function headphones(m){
  const band=[];
  for(let i=0;i<=24;i++){
    const a=(i-12)*.126;
    band.push([.397*Math.sin(a),1.113+.461*Math.cos(a),-.094,.031,ink]);
  }
  m.sweep(band,9);
  for (const d of sides) {
    m.ellipsoid(d*.398,1.095,0,.089,.166,.134,ink,15,9);
    m.ellipsoid(d*.434,1.107,0,.094,.152,.117,0x13a49e,17,10);
    m.ellipsoid(d*.503,1.108,0,.032,.103,.081,0x68e4d6,12,8);
    m.group(d*.536,1.109,0,d*1.571,()=>badge(m,0,0,.002,.053,gleam));
  }
}

export function hairdo(m,id,hat,accent){
  surface(m,finish.hair,()=>{
    if(hat==='part')part(m,id);
    if(hat==='curl'||hat==='curls')curl(m,hat==='curls');
    if(hat==='tuft')tuft(m,id);
    if(hat==='comb'||hat==='quiff'||hat==='headphones')comb(m,id);
    if(hat==='bun')bun(m,accent);
  });
  if(hat==='headphones')headphones(m);
}
