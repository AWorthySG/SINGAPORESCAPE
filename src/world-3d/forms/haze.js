import {portrait} from '../creatures/drapery.js';
import {sides,cheek,smile,pearl,gold,dark} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {bead,loop,badge} from '../../preview-3d/models/figure.js';
import {phase} from './smallFolk.js';
import {crownHair,fingers} from './nightSpirits.js';
import {vapour} from './wraiths.js';

const purple=0x9359ba,ink=0x33205b,glow=0xc582ed,ruby=0xe84165,brass=0xc88132;

function jewellery(m,y,z,r){
  loop(m,0,y,z,r,r,.016,gold,9);
  bead(m,0,y,z,r*.812,ruby);
  bead(m,-.011,y+.014,z+r*.743,.009,pearl);
}

function genieHead(m,p,i,sign){
  const len=[.49,.64,.533,.311,.698,.57][i];
  const high=[.059,.16,.206,.022,.118,.056][i];
  const sway=.057*Math.cos(4.265*p.t);
  portrait(m,purple,-.014);
  crownHair(m,ink,sign);
  for(const d of sides){
    m.group(d*.092,.018,.197,d*.414,()=>{
      m.ellipsoid(0,0,.003,.061,.034,.014,ink,10,6);
      m.ellipsoid(0,.003,.013,.043,.027,.012,0xffcc35,9,5);
      m.ellipsoid(-d*.007,.007,.024,.019,.019,.005,pearl,7,4);
      m.curve([[-.062*d,.047,.007,.006,ink],[0,.071,.005,.017,ink],
        [.067*d,.063,-.027,.013,ink],[.083*d,.042,-.051,0,ink]],7);
    },1,0,.279*d);
    const x=d*.189;
    vaneTip(m,[x,.017,.016],[x*1.239,.061,.027],[x*1.614,.137,-.041],
      [.011,.064,.007],glow,purple);
    loop(m,.234*d,-.016,.034,.039,.064,.012,gold,11);
    if(i>=2)bead(m,.234*d,-.077,.039,.021,ruby);
  }
  smile(m,0,-.074,.214,.036,.008);
  m.curve([[.145*sign,.163,.164,.029,ink],[.104*sign,.199,.189,.038,ink],
    [.035*sign,.158,.231,.029,0x623886],[.063*sign,.107,.215,.017,ink],
    [.091*sign,.128,.197,0,purple]],7);
  // The tie moves with the head. Beyond it each lock has independent
  // lag and a different curl, including through the attack pose.
  for(let j=0;j<(m.coarse?4:6);j++){
    const a=j*1.0472,u=Math.sin(a),v=Math.cos(a);
    const x=.104*u-.412*sign,y=.217+high+.096*v;
    const tail=len+.097*u+.064*v;
    vapour(m,p,[[0,.186,-.059,.074,ink],[-.064*sign,.237,-.169,.072,ink],
      [x*.607,y+.086,-.236,.087,0x592b85],[x*.86,y+.05,-.319,.089,ink],
      [x+sway,y-.096,-.315-tail*.21,.073,0x7548b7],
      [x-.072*sign,y-.145+.041*u,-.293-tail*.366,.068,ink],
      [x-.127*sign,y-.12+.036*u,-.266-tail*.59,.054,0x693d99],
      [x-.186*sign,y-.032,-.228-tail*.767,.045,0x563493],
      [x-.231*sign,y-.088,-.257-tail*.822,.037,0x784ab2],
      [x-.153*sign,y-.158,-.261-tail*.846,.022,0x5820a1],
      [x-.103*sign,y-.097,-.263-tail*.769,0,glow]],a,.644);
  }
  m.rod(-.056*sign,.227,-.104,-.099*sign,.27,-.176,.117,brass,12);
  m.rod(-.069*sign,.24,-.128,-.085*sign,.255,-.152,.126,gold,12);
  if(i===2||i===4||i===5){
    for(let j=-2;j<=2;j++){
      const x=.089*j,y=.149-.008*j*j;
      vaneTip(m,[x,y,.161],[x*1.24,y+.084,.139],
        [x*1.227,.376-.037*j*j,.036],[.043,.022,.009],brass,gold);
    }
    jewellery(m,.163,.198,.042);
  }
}

export function jinn(m,p){
  const {hit,t}=p,i=phase(p);
  const d=i===1||i===3||i===4?-1:1;
  const y=.627+.046*Math.sin(t*4.213)-.051*hit;
  m.group(0,y,.253*hit,0,()=>{
    // A narrowing waist flares into smoke that curls away from the
    // open hand. Both plumes stay anchored to the moving belt.
    const wide=[.531,.549,.594,.443,.602,.81][i];
    for(let j=0;j<(m.coarse===2?2:4);j++){
      const h=.08*Math.sin(j*1.571),z=.103*Math.cos(j*1.571);
      const x=d*wide*(1+.137*Math.sin(4*j));
      vapour(m,p,[[0,-.073,z,.105,purple],[.092*d,-.19+h*.5,z,.113,0x8047c1],
        [0,-.317+h,z,.112,0x5c37a1],[-.437*x,-.388+h,z-.051,.11,0x965aca],
        [-.71*x,-.301+h,z-.096,.076,0x6a47b6],[-.849*x,-.156+h,z-.129,.074,purple],
        [-1.04*x,-.135+h,z-.167,.064,0x7047ab],[-1.173*x,-.237+h,z-.239,.051,0x995dbf],
        [-1.109*x,-.352+h,z-.278,.038,glow],[-.971*x,-.326+h,z-.287,.024,glow],[-.977*x,-.244+h,z-.246,0,ink]],j,.53);
    }
    m.lathe([[-.153,.133,.11,purple],[-.083,.144,.127,ink],[-.018,.126,.106,purple],
      [.076,.179,.136,purple],[.17,.228,.14,glow],[.226,.129,.1,purple],[.276,.075,.078,purple]],14,true,true);
    for(const k of sides){
      const palm=d===k;
      const shoulder=[k*.176,.153,0],elbow=[k*(palm?.303:.327),.021,.063];
      const at=[k*(palm?.433-hit*.213:i===5?.429:.34),palm?[.14,.169,.069,.24,.003,.341][i]+.076*hit:(i===5?.079:-.121)+.05*hit,
        palm?.156+.314*hit:.127];
      m.curve([[...shoulder,.083,purple],[k*.238,.124,.017,.091,purple],
        [...elbow,.059,purple],[(elbow[0]+at[0])*.5,(elbow[1]+at[1])*.5,(elbow[2]+at[2])*.5,.064,glow],
        [...at,.036,purple]],9);
      const along=f=>elbow.map((v,n)=>v+f*(at[n]-v));
      m.rod(...along(.287),...along(.696),.077,brass,9);
      m.rod(...along(.541),...along(.719),.081,gold,9);
      m.rod(k*.226,.111,.031,k*.26,.075,.043,.093,gold,10);
      if(palm){
        m.ellipsoid(...at,.068,.031,.058,purple,10,6);
        for(let j=-1;j<=1;j++){
          const [x,y,z]=at;
          m.curve([[x+.019*k,y,z+.029*j,.019,purple],[x+.088*k,y+.022,z+.032*j,.017,glow],
            [x+.121*k,y+.064,z+.036*j,.009,purple]],7);
        }
        if(i>0)m.group(at[0],at[1]+.165,at[2],p.t*2,()=>{
          badge(m,0,0,0,.099+.037*hit,glow,i===2?5:4);
          bead(m,0,0,0,.037+.01*hit,gold);
        });
      }else fingers(m,p,k,at,purple);
    }
    m.frustum(0,-.089,0,.182,.166,.069,brass,13);
    m.frustum(0,-.059,0,.173,.171,.022,gold,13);
    jewellery(m,-.084,.17,.05);
    for(let j=-3;j<=3;j++){
      const a=j*.436;
      if(j)bead(m,.178*Math.sin(a),-.132,.161*Math.cos(a),.022,gold);
      bead(m,.146*Math.sin(a),.165-.035*Math.cos(a),.145*Math.cos(a),.021,gold);
    }
    m.group(.021*d,.381,.036,.173*d,()=>genieHead(m,p,i,d),.927,.139*hit,-.112*d);
  },1,.157*hit);
}

const citrus=0xffbb23,ember=0xd8420b;
function wick(m,t,wave){
  const dx=.039*Math.sin(t*5.24+wave);
  m.lathe([[-.13,0,0,ember],[-.106,.081,.066,ember],[-.036,.118,.091,0xf86211],
    [.037,.104,.086,citrus],[.114,.061,.056,0xff7218,0,0,-.039],
    [.183,.041,.042,0xff9215,0,0,-.013+dx],[.256,0,0,gold,0,0,.065+dx]],11,true,true);
  vaneTip(m,[0,-.111,.061],[-.007,.016,.102],[-.049,.111,.06],[.053,.019,.004],gold,0xff9f18);
}

export function kuning(m,p){
  const {t,hit}=p,i=phase(p);
  const y=.416+.027*Math.abs(p.step)-.043*hit;
  for(const d of sides){
    const z=d*.127*p.step;
    m.curve([[d*.081,y-.097,0,.072,citrus],[d*.099,.16,z,.052,citrus],
      [d*.124,.071,z,.049,citrus],[d*.141,.052,z+.077,.046,gold]],8);
  }
  m.group(0,y,.132*hit,0,()=>{
    m.lathe([[-.221,.124,.098,ember],[-.196,.21,.184,0xee5614],[-.049,.183,.151,0xfa841a],
      [.059,.133,.127,citrus],[.08,0,0,citrus]],14,true,true);
    for(let j=0;j<3;j++)m.group(0,-.096+.043*j,0,0,()=>{
      m.lathe([[-.059,.167,.146,ember],[-.024,.221,.194,0xeb5818],
        [.006,.221,.2,0xff9617],[.049,.161,.14,gold]],14,true,true);
    },1,.126,.451);
    for(const d of sides){
      const reach=[.221,.32,.361,.276,.263,.376][i];
      const up=[0,.071,-.073,.087,-.107,.136][i]*(1-hit)*d;
      const x=(reach*(1-hit)+.217*hit)*d,z=.089+hit*(d>0?.24:.103);
      m.curve([[d*.133,.035,0,.064,citrus],[.207*d,-.041,.011,.069,gold],
        [x,up+.013+.043*hit,z,.067,citrus]],9);
      bead(m,x,up+.019+.047*hit,z,.07,citrus);
    }
    for(const d of sides)vaneTip(m,[.117,.024,.144],[.157+.047*d,-.098,.207],
      [.232+.085*d,-.222,.208],[.053,.027,.012],0xf68c17,ember);
    bead(m,.147,.017,.163,.04,gold);
    m.group(0,.236,.028,0,()=>{
      portrait(m,citrus);
      for(const d of sides){
        m.group(d*.082,.014,.199,.386*d,()=>{
          m.curve([[-.046,-.007,.01,.011,dark],[0,.029,.022,.014,dark],[.046,-.006,.009,.01,dark]],7);
          m.curve([[-.052,.069,-.008,.004,ember],[0,.089,-.005,.013,ember],[.049,.063,-.011,.006,ember]],6);
          cheek(m,d*.041,-.056,.003,.048);
        });
      }
      smile(m,0,-.051,.212,.047,.011);
      for(let j=-1;j<=1;j++){
        const side=j!==0;
        m.group(j*.073,.218-.059*j*j,-.026,0,()=>wick(m,t,j),
          side?[.619,.821,.68,.436,1.286,.977][i]:[.967,1.123,1.224,.754,1.048,1.216][i],.1,-j*.603);
      }
    },1.23,.063*hit,.039*p.step);
    if(i===2||i===5){
      for(let j=-3;j<=3;j++){
        const a=j*.427;
        bead(m,.229*Math.sin(a),.364-.04*Math.cos(a),.224*Math.cos(a),.023,
          j%2?pearl:gold);
      }
      badge(m,0,.342,.232,.048,brass);
    }
    if(i===2){
      // A radial train of flames fans open during the wind-up. Its
      // longer central flame stays behind the face in the leap.
      for(let j=-4;j<=4;j++){
        const a=j*.394,x=Math.sin(a),v=Math.cos(a),z=-.102-.026*(j%2);
        const r=(j%2?.529:.646)+.047*Math.cos(p.t*5.917-j*.721)+.066*Number(p.windup);
        const end=[x*r,.218+v*r,z-.159-.126*p.hit];
        const at=vaneTip(m,[x*.129,.209+v*.09,z],[x*.342,.238+v*.353,z-.109],
          end,[v*.126,-x*.117,.027],j%2?0xff6825:gold,0xb83c19);
        m.curve([[...at(.126,.5,.009),.021,ember],[...at(.513,.5,.018),.039,citrus],
          [...at(.919,.5,.017),.001,pearl]],7);
      }
    }
    const count=[2,3,4,2,3,4][i];
    const w=[.429,.521,.496,.377,.437,.594][i];
    for(const d of sides)for(let j=0;j<count;j++){
      const u=j/(count-1),a=t*4.881+u*2+d;
      const r=w+.073*Math.sin(u*3.14)-.024*u+.022*Math.cos(a);
      const rise=(i===4||i===5)?.182+.117*d*Math.cos(u*3.54+t*2.136):0;
      const y=.442-.481*u+.029*Math.sin(a)+.107*hit+rise;
      m.group(r*d,y,-.043-.122*Math.cos(u*3.14)+.237*hit,0,()=>wick(m,t,j),(count>3?.369:.489)+.061*Math.sin(a),.134,-d*.11);
    }
  },1,.109*hit);
}
