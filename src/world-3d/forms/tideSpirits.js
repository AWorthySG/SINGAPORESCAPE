import {sides,gold,pearl,dark,iris,cheek,smile,shade} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {bead,badge,loop} from '../../preview-3d/models/figure.js';
import {phase} from './smallFolk.js';
import {vapour} from './wraiths.js';

const brass=0xc99856,ice=0xa8f3fc,brook=0x21b7a7,foam=0xb4f5e7,sea=0x2667ac,reef=0x245289,aqua=0x58d4e1,rope=0xba783c;

// Place both eyes around the front section, rather than projecting a
// flat face through the water. This also sets the roll of angry lids.
export function expression(m,c,angry=false,closed=false,laugh=false){
  for(const d of sides){
    m.group(.109*d,0,.232,d*.461,()=>{
      if(closed)m.curve([[-.049*d,-.011,.006,.009,dark],[0,.028,.008,.014,dark],
        [.049*d,-.017,.001,.009,dark]],6);
      else{
        m.ellipsoid(0,0,.003,.048,.058,.018,dark,11,6);
        iris(m,.002*d,.001,.012,.04,c,pearl,.863);
      }
      if(angry)m.curve([[-.066*d,.021,.017,.006,dark],[-.009*d,.049,.02,.016,dark],
        [.059*d,.071,-.009,.009,dark],[.086*d,.117,-.041,0,dark]],6);
      else cheek(m,d*.046,-.053,-.007,.044);
    },1,0,angry?d*.36:.146*d);
  }
  if(laugh){
    // The mouth sits below the widest ring. Angle its lower edge back
    // into the chin so the tongue stays inside even from above.
    m.group(0,-.077,.229,0,()=>{
      m.ellipsoid(0,0,0,.062,.062,.022,dark,12,7);
      m.ellipsoid(.002,-.029,.018,.039,.023,.008,0xec6161,10,5);
      m.curve([[-.062,.027,-.003,.003,c],[0,.034,.016,.01,c],[.062,.027,-.003,.003,c]],6);
    },1,.283);
  }else smile(m,0,-.068,.251,.039,.011);
}

function waterlily(m,r,bloom,c){
  m.group(0,0,0,.566,()=>{
    const n=14;
    for(let j=0;j<n;j++){
      const petal=(a,k,y)=>[Math.sin(a)*k,y,Math.cos(a)*k];
      const a=.216+5.861*j/n,b=.216+5.861*(j+1)/n;
      const u=petal(a,1,.032+.061*Math.cos(4*a)),v=petal(b,1,.032+.061*Math.cos(4*b));
      m.tri([0,-.058,0],u,v,j%4===0?0x9dac30:0x6c9e24);
      m.tri([0,-.062,0],v,u,0x3b6f2e);
      m.rod(...u,...v,.024,0x316e22,5);
    }
    if(!bloom)return;
    for(let i=0;i<8;i++){
      m.group(0,0,0,i*.785,()=>vaneTip(m,[0,0,0],[0,.182,.341],
        [0,i%2?.471:.691,i%2?.613:.521],[.218,.06,0],i%2?c:shade(c,1.429),c));
    }
    bead(m,0,.357,0,.19,gold);
  },r);
}

function pond(m,p,i){
  const {t,hit}=p;
  const sign=i<3?-1:1;
  const n=[2,3,4,2,3,5][i],reach=[.383,.519,.443,.614,.312,.571][i];
  // Wingless pond spirit. The pads ride the downward spiral of water
  // as a single jet curls back toward the surface.
  m.lathe([[-.416,0,0,brook,-.226],[-.329,.092,.079,aqua,-.132],
    [-.242,.144,.12,brook,-.083],[-.166,.192,.172,aqua,-.026],[-.092,.238,.223,brook],
    [.011,.261,.251,aqua],[.094,.24,.216,aqua,-.012],[.189,.189,.167,brook,-.029],
    [.222,.103,.103,aqua,-.053],[.241,0,0,brook,-.06]],19,true,true);
  expression(m,0x366f97);
  for(const d of sides){
    const x=.291*d,z=.136+.265*hit;
    m.curve([[d*.126,-.123,-.036,.061,brook],[.214*d,-.219,.043,.07,brook],
      [x,-.178,z-.04,.059,aqua],[x,-.153,z,.038,foam]],8);
    for(let j=-1;j<=1;j++)
      m.curve([[x,-.161,z,.024,brook],[x+.031*j,-.127,z+.052,.022,aqua],
        [x+.058*j,-.168,z+.116,.016,foam],[x+.041*j,-.207,z+.084,0,foam]],7);
    for(let j=0;j<n;j++){
      const f=j/n,x=d*(.184+.204*f);
      const y=.133-.419*f,z=-reach*(.781+.282*Math.sin(j*2.6));
      vapour(m,p,[[.077*d,y*.761,-.027,.083,brook],[x*.631,y+.056,-.154,.081,aqua],
        [x,y+.031,z*.64,.061,brook],[x+d*.076,y-.017,z*.842,.047,aqua],
        [x+d*.143,y+.003,z-.012,.04,aqua],[x+d*.148,y+.071,z-.064,.029,foam],
        [x+d*.078,y+.123,z-.093,.018,foam],[x+d*.044,y+.106,z-.091,.012,brook],
        [x+.061*d,y+.06,z-.119,0,foam]],j+d);
    }
  }
  m.group(.031*sign,.248,-.047,0,()=>waterlily(m,.232,true,0xf577a6),1,.103,.084*sign);
  if(i===2||i===3||i===5){
    const n=i===2?5:i===3?2:4;
    for(let j=0;j<n;j++){
      const x=(j/(n-1)-.5)*.457;
      const h=i===3?.306:.412-.24*Math.abs(x);
      m.curve([[0,.201,-.091,.016,0x668030],[x*.681,.249,-.116,.014,0x6e9221],
        [x,h,-.137,.009,0x85ad35]],6);
      m.group(x,h,-.134,.163,()=>waterlily(m,i===3?.108:.07,!(j%2),i===2?pearl:0xff84b6),1,.043,-.123*j);
    }
  }
  const k=i===2||i===5?3:i?2:1;
  for(let j=0;j<k;j++){
    const a=t*.948+3.14+2.37*j;
    const x=.204*sign*Math.sin(a),z=.204*Math.cos(a)-.123;
    m.group(x,-.263-.049*j,z,a,()=>waterlily(m,j===0?.141:.114,j>0,0xff859b),1,.127,-.283*sign);
    if(j===0&&(i===1||i===4))m.group(.129*sign,.218,-.101,.34,()=>{
      m.curve([[0,0,0,.018,0x609d32],[.106,.154,-.063,.012,0x649234]],6);
      m.group(.106,.147,-.061,0,()=>waterlily(m,.093,true,pearl));
    });
  }
  vapour(m,p,[[0,-.226,-.054,.081,aqua],[0,-.309,-.141,.114,brook],
    [sign*.11,-.371,-.223,.102,aqua],[.329*sign,-.349,-.274,.073,brook],
    [sign*.418,-.271,-.346,.053,aqua],[.331*sign,-.184,-.341,.041,foam],
    [.278*sign,-.219,-.303,.021,brook],[sign*.305,-.263,-.274,0,foam]],1);
}

// The net is fitted to the mantle. Both families of cords run through
// the same points, so pearls and floats move with the crossings.
function net(m,p,i){
  const n=14,r=5;
  const grid=[];
  for(let j=0;j<=r;j++){
    const u=j/r,line=[];
    for(let k=0;k<n;k++){
      const a=6.283185*(k+.5*(j%2))/n;
      const w=.198+u*.176;
      const y=-.093-.258*u+.019*Math.cos(3*a+p.t*4)*u;
      const x=w*Math.sin(a),z=.83*w*Math.cos(a)-.046-.104*u;
      line.push([x,y,z]);
      if(j===r&&k%2===0)bead(m,x,y,z,.026,k%4?pearl:gold);
      if(!j&&k%2)bead(m,x,y,z,.033,i%2?0xd75826:0xeda646);
    }
    grid.push(line);
  }
  for(let j=0;j<r;j++)for(let k=0;k<n;k++){
    const a=grid[j][k],b=grid[j+1][k],c=grid[j+1][(k+n+(j%2?1:-1))%n];
    m.rod(...a,...b,.009,rope,5);
    m.rod(...a,...c,.009,0xf2b766,5);
  }
  for(const j of [0,r])m.sweep([...grid[j],grid[j][0]].map(v=>[...v,.018,rope]),6);
  const point=grid[3][1];
  m.group(...point,.41,()=>{
    badge(m,0,0,.013,.107,i>2?gold:0xff7e64,5);
    bead(m,0,.001,.057,.014,pearl);
  },1,.461);
  for(let j=0;j<(i===1||i===4?4:2);j++){
    m.group(...grid[4][(n-2-j*4+n)%n],-.83-j*1.792,()=>{
      m.ellipsoid(0,.004,.019,.048,.052,.018,0xf5a684,10,6);
      for(const d of sides)m.rod(0,-.033,.044,.031*d,.029,.034,.008,pearl,6);
    });
  }
}

function surf(m,p,i){
  const {hit}=p;
  const swept=i>=3?1:-1;
  const width=[.342,.419,.359,.289,.41,.566][i];
  const h=[.104,.182,.391,.231,.247,.137][i];
  m.lathe([[-.499,0,0,sea,-.177],[-.411,.241,.162,aqua,-.092],[-.337,.198,.166,sea,-.061],
    [-.191,.132,.139,reef,-.02],[-.124,.213,.209,sea],[.003,.276,.249,sea],
    [.101,.242,.232,aqua],[.2,.213,.201,sea,-.016],[.244,.103,.14,aqua,-.081],
    [.27,0,0,foam,-.091]],17,true,true);
  expression(m,aqua,true);
  for(let j=0;j<5;j++){
    const z=.087-.073*j;
    const k=.113*Math.cos(j*1.411),x=swept*width;
    vapour(m,p,[[-.093*swept,.069,z,.107,sea],[-.132*swept,.152,z,.086,aqua],
      [.011,.234+k*.41,z-.017,.093,sea],[x*.558,.178+h*.471,z-.058,.091,foam],
      [x,.223+h*.689+k*.23,z-.092,.069,aqua],[x*1.141,.306+h*.671+k*.313,z-.146,.049,foam],
      [x,.359+h*.603,z-.158,.031,ice],[x*.733,.309+h*.581,z-.083,0,pearl]],j,.433);
  }
  // Spindrift rolls over the brow. Each wave has a recessed blue
  // centre, then a line of foam peels away from its lower edge.
  for(let j=0;j<3;j++){
    const x=swept*(.019+.115*j),z=.137-.064*j,y=.124+.034*j+.058*h;
    m.curve([[x-swept*.2,y+.061,z-.058,.027,aqua],[x-swept*.137,y+.104,z+.002,.042,foam],
      [x-swept*.056,y+.118,z+.023,.056,pearl],[x+swept*.013,y+.087,z+.055,.049,foam],
      [x+swept*.036,y+.023,z+.063,.038,aqua],[x,y-.021,z+.074,.028,foam],
      [x-swept*.061,y,z+.112,.016,pearl],[x-swept*.037,y+.041,z+.117,0,foam]],8);
  }
  for(let j=0;j<5;j++){
    const z=.074-j*.074,x=width*swept,y=.256+h*.684+.029*Math.cos(j*1.43);
    m.curve([[x*.256,y-.07,z-.067,.071,aqua],[x*.719,y-.011,z-.084,.079,foam],
      [x*.982,y+.081,z-.129,.066,pearl],[x*1.236,y+.051,z-.143,.052,foam],
      [x*1.237,y-.024,z-.136,.031,pearl],[x*1.107,y-.046,z-.129,0,foam]],9);
    if(j%2===0)bead(m,x*1.367,y-.023,z-.141,.021,foam);
  }
  net(m,p,i);
  if(i===1||i===2||i===5){
    // An old mooring hook twists in the cord as the breaker tips.
    m.group(-.225*swept,-.034,-.157,-.261*swept,()=>{
      const iron=0x4a6071;
      m.rod(0,-.223,0,0,.341,0,.027,iron,9);
      loop(m,0,.395,0,.073,.074,.023,brass,11);
      m.rod(-.133,.233,0,.151,.233,0,.023,iron,8);
      for(const sign of sides){
        m.curve([[0,-.221,0,.029,iron],[.112*sign,-.187,0,.026,iron],
          [.18*sign,-.071,.012,.013,iron]],7);
        vaneTip(m,[.133*sign,-.186,0],[.163*sign,-.103,.003],[.168*sign,-.031,.01],
          [.052,.029,.005],iron,brass);
      }
    },i===2?1.106:.936,.067,swept*.719);
  }
  for(const d of sides){
    const x=d*(.352+.074*hit),z=.194+.194*hit;
    m.curve([[d*.121,-.131,0,.074,sea],[d*.283,-.131,.01,.055,reef],
      [x,-.056,z-.111,.071,aqua],[x,-.048,z,.058,sea]],8);
    for(let j=-1;j<=1;j++)m.curve([[x,-.047,z,.034,sea],[x+.054*j,-.023,z+.064,.026,aqua],
      [x+.058*j,-.089,z+.106,.017,foam],[x+.053*j,-.148,z+.078,0,pearl]],6);
    const n=i===1||i===5?4:3;
    for(let j=0;j<n;j++){
      const u=j/(n-1),x=(.289+.09*Math.sin(j*3))*d;
      const z=.187-.517*u;
      vapour(m,p,[[0,-.338,-.037,.071,sea],[.19*d,-.387,z*.751,.081,sea],
        [x,-.421,z,.058,aqua],[x+.091*d,-.339,z-.027,.046,foam],
        [x+.133*d,-.326,z-.042,.024,foam],[x+.142*d,-.369,z-.056,0,pearl]],j,.44);
    }
  }
}

export function tide(m,p){
  const i=phase(p),pondSpirit=p.key==='hantu_air';
  m.group(0,.624+.059*Math.sin(p.t*3.94)-.089*p.hit,.291*p.hit,0,()=>{
    if(pondSpirit)pond(m,p,i);
    else surf(m,p,i);
  },1,.214*p.hit,.041*p.step);
}
