import {phase} from './smallFolk.js';
import {sides,shade,gold,dark} from '../creatures/shapes.js';
import {expression} from './tideSpirits.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {bead,rigid,loop} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {closedHand} from '../../preview-3d/models/hands.js';

const clay=0xc49162,stone=0x99674f,sand=0xfac885,umber=0x854622,brass=0xca772b,
  ochre=0xe69734,light=0xffde83,jade=0x288676,aqua=0xa4dfb0;

function boss(m,x,y,z,r,c,edge){
  m.rod(x,y,z-.012,x,y,z+.009,r,edge,8);
  m.rod(x,y,z+.009,x,y,z+.021,r*.75,c,8);
  m.ellipsoid(x,y,z+.023,r*.483,r*.483,.018,shade(c,1.243),8,5);
}

function spiral(m,x,y,z,d,r,c){
  const path=[];
  for(let i=0;i<=15;i++){
    const k=i/15,a=k*8.927,s=r*(1-k*.93);
    path.push([x+d*Math.sin(a)*s,y-Math.cos(a)*s,z,r*(.159-.097*k),c]);
  }
  m.sweep(path,6);
}

// The scribe stays seated with the tablet tipped against the knees.
// Rotate the point of the stylus and its grip together in tablet space.
function diadem(m){
  m.lathe([[.101,.251,.231,stone],[.121,.278,.238,clay],
    [.154,.279,.231,light],[.182,.232,.214,jade],[.233,.149,.103,jade],
    [.26,.092,.082,brass],[.281,0,0,ochre]],17,true,true);
  for(let j=-3;j<=3;j++){
    const t=j*.417,d=Math.sin(t),z=Math.cos(t),h=.451-.063*Math.abs(j);
    m.group(.239*d,.134,.213*z,t,()=>{
      m.sweep([[0,0,0,.082,jade],[0,.11,-.034,.086,j?gold:jade],
        [0,h-.132,-.115,.057,brass],[0,h-.072,-.136,.007,light]],7,true);
      boss(m,0,.042,.056,.053,jade,gold);
    });
  }
  for(const d of sides){
    m.curve([[0,.073,.237,.022,ochre],[d*.086,.117,.22,.031,light],
      [d*.201,.123,.154,.027,gold],[d*.292,.061,.049,.024,clay]],8);
  }
  boss(m,0,.188,.276,.078,jade,light);
}

function slab(m){
  m.block(0,0,0,.528,.333,.092,clay,.035);
  m.block(0,0,.042,.474,.282,.036,sand,.016);
  for(const d of sides){
    m.block(0,.131*d,.061,.469,.021,.015,stone,.006);
    m.block(.224*d,0,.061,.021,.26,.015,stone,.006);
    spiral(m,.163*d,.009,.064,d,.047,stone);
  }
  for(let j=0;j<8;j++){
    const a=j*.7854;
    m.group(0,0,.068,0,()=>{
      m.ellipsoid(0,.079,0,.021,.046,.016,clay,7,5);
    },1,0,a);
  }
  boss(m,0,0,.067,.044,stone,clay);
}

export function scribe(m,p){
  const {t,hit,step}=p;
  surface(m,finish.stone,()=>{
    const y=.345+.019*Math.sin(4*t);
    m.lathe([[.037,0,0,stone],[.041,.234,.211,stone],[.124,.269,.198,clay],
      [.241,.212,.193,stone],[.374,.214,.178,clay],[.439,.132,.129,clay],
      [.5,.097,.087,sand],[.514,0,0,sand]],17,true,true);
    m.curve([[0,.154,-.116,.071,stone],[.146,.141,-.274,.073,clay],
      [.351,.184,-.229,.057,sand],[.394,.149,-.068,.062,clay],
      [.419,.076,.038,.037,stone],[.471,.106,.083,.009,sand]],10);
    for(const d of sides){
      m.ellipsoid(d*.217,.129,.066,.143,.13,.186,clay,12,7);
      m.ellipsoid(d*.208,.078,.237,.124,.077,.109,sand,11,6);
      for(let j=-1;j<=1;j++)m.ellipsoid(d*(.208+j*.064),.054,.324,.041,.052,.053,clay,8,5);
    }
    const a=.714-.719*hit,h=.207+.083*hit,v=.347+.19*hit;
    const u=-.126+.076*Math.sin(3.821*t),k=.051+.029*Math.cos(7.642*t);
    const lift=.086+.164*hit,tilt=.142-.352*hit,roll=.979;
    m.group(.034,h,v,0,()=>{
      rigid(m,'inscribed stone',slab,m.coarse);
      // Keep the nib just proud of the carving, and lift it in the strike.
      m.group(u,k,lift,0,()=>{
        m.rod(0,.044,0,0,.402,0,.023,gold,7);
        m.frustum(0,.023,0,.003,.027,.067,umber,8);
        m.frustum(0,.364,0,.029,.034,.036,stone,8);
        m.group(0,.206,0,0,()=>closedHand(m,-1,clay,sand),.907);
      },1,tilt,roll);
    },1,-a);
    const b=tilt-a;
    const hand=[u+.034-.206*Math.sin(roll),
      h+k*Math.cos(a)+lift*Math.sin(a)+.206*Math.cos(roll)*Math.cos(b),
      v-k*Math.sin(a)+lift*Math.cos(a)+.206*Math.cos(roll)*Math.sin(b)];
    m.curve([[-.166,.359,0,.087,stone],[-.323,.321,.186,.083,clay],[...hand,.071,sand]],10);
    m.curve([[.153,.342,.031,.086,clay],[.336,.304,.184,.081,stone],
      [.311,h+.036,v,.059,clay]],9);
    m.group(.307,h+.036,v,0,()=>closedHand(m,1,clay,sand),.693);
    m.group(0,y+.269,.029,.197*step,()=>{
      m.lathe([[-.188,0,0,stone],[-.169,.157,.149,stone,.046],
        [-.067,.24,.217,sand,.029],[.022,.258,.246,sand],[.112,.237,.207,clay],
        [.159,.186,.162,stone],[.172,0,0,stone]],18,true,true);
      for(const d of sides){
        m.group(.257*d,.017,.028,d*.658,()=>{
          m.ellipsoid(0,0,0,.104,.109,.069,clay,11,6);
          spiral(m,0,0,.061,d,.078,stone);
        });
      }
      expression(m,stone,false,false,true);
      rigid(m,'mortar diadem',diadem,m.coarse);
    },1,.236-.257*hit+.034*Math.sin(3.9*t),.059*step);
  });
}

function meander(m,x,y,z,span,s){
  const path=[[-.5,-.36],[.5,-.36],[.5,.36],[-.5,.36],[-.5,-.089],[.17,-.089],[.17,.097]];
  m.sweep(path.map(([a,b])=>[x+s*a*span,y+b*span,z,.057*span,umber]),5,true);
}

function sentinel(m,i){
  const size=[.206,.133,.293,.171,.236,.33][i];
  m.lathe([[-.239,0,0,umber],[-.211,.161,.216,brass,.021],[-.163,.224,.209,ochre,.039],
    [-.074,.238,.237,gold,.017],[.009,.247,.233,brass],[.132,.242,.206,ochre],
    [.187,.197,.173,umber],[.2,0,0,umber]],10,true,true);
  for(const d of sides){
    m.group(.109*d,.014,.204,d*.476,()=>{
      m.ellipsoid(0,0,.008,.106,.053,.021,umber,11,5);
      m.ellipsoid(0,0,.022,.063,.034,.017,light,10,5);
      bead(m,0,0,.032,.027,dark);
      m.curve([[-.097*d,.019,.023,.031,ochre],[0,.063,.039,.038,gold],
        [.061*d,.078,.036,.04,gold],[.103*d,.056,.024,.021,brass]],7);
    });
    m.group(.231*d,-.067,.051,d*1.098,()=>{
      m.ellipsoid(0,0,0,.098,.096,.041,gold,9,6);
      spiral(m,.003,0,.037,d,.079,brass);
    });
  }
  m.block(0,-.133,.248,.277,.056,.039,brass,.019);
  m.block(0,-.14,.273,.216,.021,.009,umber,.006);
  m.sweep([[0,.089,.227,.036,gold],[0,-.037,.261,.069,ochre],
    [0,-.069,.294,.052,brass],[0,-.101,.251,.023,umber]],7,true);
  m.frustum(0,.139,0,.274,.28,.039,brass,13);
  m.frustum(0,.176,0,.278,.265,.049,light,13);
  const n=[7,5,9,4,3,11][i];
  for(let j=0;j<n;j++){
    const u=j/(n-1),a=(u-.5)*(i===5?5.917:3.501),b=1-Math.abs((u-.5)*2);
    m.group(0,.183,0,a,()=>{
      const h=size*(.519+.481*b);
      if(i===3||i===4) {
        m.sweep([[0,-.047,.22,.079,brass],[0,.048,.248,.063,ochre],
          [0,h*.791,.271,.041,gold],[0,h,.254,.004,light]],7,true);
      }else{
        m.block(0,h*.401,.193,i===1?.107:.077,h,.113,ochre,.018);
        m.block(0,h*.836,.194,.079,.032,.126,gold,.009);
      }
    });
  }
  m.frustum(0,.194,0,.202,.133,.127,brass,10);
  if(i===4||i===5)m.frustum(0,.257,0,.154,.147,.141,gold,9);
  if(i===5)m.frustum(0,.399,0,.186,.17,.172,ochre,10);
  m.group(0,i===5?.485:i===4?.328:.258,0,0,()=>{
    m.frustum(0,0,0,.127,.103,.028,gold,10);
    m.frustum(0,.024,0,.073,.04,.041,brass,9);
  });
  for(const d of sides){
    m.group(d*.167,.048,-.173,.946*d,()=>{
      m.block(0,0,-.056,.144,.213,.064,brass,.021);
      m.block(0,.011,-.038,.151,.043,.093,ochre,.011);
    });
  }
  boss(m,0,.155,.29,.076,i===0?brass:jade,ochre);
}

function staff(m,i){
  const top=[.631,.532,.754,.584,.496,.791][i];
  m.rod(0,-.427,0,0,top,0,.043,brass,9);
  for(const y of [-.391,-.314,top-.134,top-.064,top]){
    m.frustum(0,y,0,.058,.059,.033,gold,11);
  }
  if(i===1||i===4){
    m.frustum(0,top+.093,0,.131,.148,.166,ochre,8);
    for(const h of [.028,.142])m.frustum(0,top+h,0,.158,.161,.031,gold,8);
    m.frustum(0,top+.206,0,.133,.031,.118,brass,8);
    boss(m,0,top+.081,.143,.053,jade,brass);
    if(i===1)return;
  }else if(i===2||i===5){
    for(const d of sides){
      m.curve([[0,top-.061,0,.032,brass],[.118*d,top-.009,0,.039,gold],
        [.131*d,top+.142,0,.024,ochre],[.176*d,top+.218,0,.002,light]],8);
    }
    if(i===5)loop(m,0,top+.103,0,.187,.194,.018,brass,18);
  }
  const r=i===4?.23:0;
  for(const d of sides)vane(m,[
    [[-.042,top+r,0],[.042,top+r,0]],[[-.133,top+r+.108,0],[.133,top+r+.108,0]],
    [[-.001,top+r+.361,0],[.001,top+r+.361,0]]],gold,brass,{axis:[0,0,d],camber:.067,vein:light});
  if(i===3)for(const d of sides){
    vaneTip(m,[0,top+.104,.021],[.194*d,top+.126,0],[.273*d,top-.041,.019],
      [.021,.119,.017],ochre,light);
  }
}

function paradeShield(m){
  // Convex bronze boss, radial fluting and a turned rim around a jade
  // inset. The hand closes around the same central grip in all poses.
  m.group(0,0,.213,0,()=>m.lathe([
    [-.082,0,0,umber],[-.078,.216,.218,ochre],[-.087,.271,.272,brass],
    [-.063,.294,.295,gold],[-.033,.281,.282,light],[-.037,.259,.26,brass],
    [-.046,.239,.24,umber],[.021,.128,.127,jade],[.036,.085,.084,ochre],[.039,0,0,brass]
  ],20,true,true),1,1.571);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
    m.sweep([[.077*x,.077*y,.237,.027,brass],[.159*x,.159*y,.22,.034,gold],
      [.229*x,.229*y,.174,.003,light]],6,true);
    bead(m,.264*x,.264*y,.189,.017,umber);
  }
  boss(m,0,0,.247,.104,jade,gold);
}
export function guardian(m,p){
  const {step,hit}=p,i=phase(p);
  const y=.576+Math.abs(step)*.042-.077*hit;
  const s=i<3?1:-1;
  surface(m,finish.bronze,()=>{
    for(const d of sides){
      const f=d*step,q=.104*Math.max(0,f),z=f*.143-.062*s*d;
      m.curve([[.119*d,y-.086,0,.103,brass],[.161*d,.291+q,.112+z*.648,.106,gold],
        [.184*d,.131+q,z,.096,ochre]],8);
      m.group(.186*d,q,z,d*.171,()=>{
        m.block(0,.067,.046,.231,.121,.298,ochre,.041);
        for(let j=-1;j<=1;j++)m.block(.079*j,.061,.186,.076,.109,.096,gold,.021);
        m.block(0,.154,0,.213,.133,.217,brass,.027);
        meander(m,0,.164,.115,.139,d);
        m.frustum(0,.222,.013,.114,.123,.038,gold,9);
      });
    }
    m.group(0,y,.117*hit,-s*.163*hit,()=>{
      m.lathe([[-.231,0,0,umber],[-.212,.247,.196,brass],[-.127,.257,.186,ochre],
        [-.119,.244,.208,gold],[-.046,.241,.211,brass],[.019,.238,.204,ochre],
        [.114,.267,.202,gold],[.189,.211,.154,brass],[.223,.133,.131,brass],
        [.301,.102,.098,ochre]],12,true,true);
      m.block(0,-.189,.216,.146,.251,.069,gold,.018);
      meander(m,0,-.219,.258,.116,s);
      boss(m,0,-.079,.247,.081,brass,gold);
      for(const d of sides){
        m.curve([[.183*d,.164,.011,.052,brass],[.143*d,.109,.142,.034,ochre],
          [0,.017,.209,.044,gold]],7);
        const reach=d===s;
        const grip=[(reach?.481:i===2?.453:.434)*d,reach?-.037+.112*hit:-.174+.071*hit,
          reach?.242+hit*.25:(i===2?.193:.072)+step*d*.11];
        m.curve([[.196*d,.079,0,.123,ochre],[.343*d,.007,.043,.099,brass],
          [...grip,.083,ochre]],9);
        m.group(d*.277,.116,.024,d*.338,()=>{
          m.block(0,0,0,.256,.196,.263,gold,.048);
          m.block(0,-.019,.021,.232,.119,.251,ochre,.029);
          meander(m,0,-.006,.156,.146,d);
          if(i===2||i===4||i===5){
            for(let j=-1;j<=1;j++)m.frustum(d*.069,.133,j*.079,.043,.004,.144,brass,6);
          }
        },1,0,-d*.388);
        m.group((.343*d+grip[0])*.5,grip[1]*.538,.023+grip[2]*.51,d*.596,()=>{
          m.block(0,0,0,.189,.159,.19,brass,.037);
          meander(m,0,0,.099,.116,d);
        },1,.177,-.146*d);
        m.group(...grip,reach?.367*d:.31*d,()=>{
          if(reach)rigid(m,'temasek pole '+i,q=>staff(q,i),m.coarse);
          else if(i===2)rigid(m,'temasek shield',paradeShield,m.coarse);
          m.block(0,0,0,.176,.19,.154,brass,.034);
          for(let j=-1;j<=1;j++)m.block(.017*d,j*.056,.061,.153,.054,.097,ochre,.021);
          m.block(-d*.069,.064,.069,.067,.133,.069,gold,.026);
          m.block(0,.007,-.109,.216,.214,.109,ochre,.028);
        },1,reach?.037+1.151*hit:0,reach?-.133*d:.116*d);
      }
      m.group(0,.387,.012,.119*step,()=>rigid(m,'temasek mask '+i,q=>sentinel(q,i),m.coarse),1,-.117*hit);
    },1,.144*hit);
  });
}
