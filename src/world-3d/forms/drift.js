import {sides,gold,pearl,dark,shade} from '../creatures/shapes.js';
import {vane} from '../creatures/vanes.js';
import {deathMask} from '../creatures/bone.js';
import {bead,badge,loop,rigid} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {foot,digits,phase} from './smallFolk.js';
import {undyed} from '../paint/palette.js';

const navy=0x274d75,ink=0x242b47,bone=0x96d6c9,red=0xf65237,rope=0xb58547,
  weed=0x517c42,tip=0x94a941,bronze=0x9b622f,sea=0x477e7f;

// Current and footfall act on the strips separately. Keep the tabs
// pinned to the cloth, helmet and elbows as the sailor lurches forward.
function wrack(m,p,x,y,z,d,len,i){
  const rows=[];
  const n=m.coarse?4:8;
  for(let j=0;j<=n;j++){
    const f=j/n;
    const t=f*7.186+p.t*3.629+i;
    const u=x+d*f*(.046+.043*Math.sin(t*.838));
    const v=z+f*(.061*Math.cos(t*.516)-.191*p.hit);
    const h=y-len*f+.059*f*f*Math.cos(t);
    const w=.047*(1-.931*f*f);
    const a=t*.637,s=w*Math.sin(a),c=w*Math.cos(a);
    rows.push([[u-c,h-.013,v-s],[u+c,h+.013,v+s]]);
  }
  vane(m,rows,i%2?weed:tip,0x336347,{axis:[d,0,0],camber:.025,vein:tip});
}

function brassHat(m,old){
  surface(m,finish.bronze,()=>{
    const c=old?bronze:sea;
    m.lathe([[-.109,.226,.181,bronze,-.109],[-.031,.289,.175,c,-.122],
      [.091,.317,.223,bronze,-.109],[.207,.324,.292,c,-.037],
      [.264,.301,.26,bronze,-.017],[.356,.203,.164,c],[.394,0,0,gold]],16,true,true);
    m.rod(0,.024,.024,0,.024,.185,.284,ink,18);
    loop(m,0,.023,.202,.284,.267,.029,gold,18);
    loop(m,0,.023,.196,.319,.301,.021,bronze,18);
    for(let j=0;j<8;j++){
      const a=j*.785;
      bead(m,.317*Math.cos(a),.023+.303*Math.sin(a),.204,.023,gold);
    }
    for(const d of sides){
      m.rod(.257*d,.064,-.069,.354*d,.064,-.069,.144,bronze,13);
      m.rod(.354*d,.064,-.069,.379*d,.064,-.069,.11,sea,13);
      for(let j=-1;j<=1;j++)m.rod(d*.379,.061+.051*j,-.149,d*.379,.061+.051*j,.011,.012,gold,5);
      if(old)m.frustum(.137*d,.363,-.038,.059,.046,.119,bronze,8);
    }
    m.frustum(0,.4,-.021,.098,.081,.089,bronze,12);
    if(!old){
      m.frustum(0,.472,-.021,.069,.087,.088,gold,12);
      m.curve([[0,.487,-.021,.047,bronze],[0,.543,-.028,.048,bronze],
        [.081,.579,-.028,.044,gold],[.149,.57,-.026,.044,bronze]],8);
      m.rod(.133,.57,-.026,.184,.57,-.026,.059,dark,10);
    }
  });
}

function cap(m,i){
  if(i===3){
    m.lathe([[.109,.243,.236,red,-.015],[.187,.238,.229,red,-.017],
      [.246,.183,.183,rope,-.022],[.295,.109,.105,red,-.024],[.319,0,0,red,-.025]],13,true,true);
    for(const d of sides)badge(m,.099*d,.182,.206,.032,pearl,5);
    m.ellipsoid(0,.157,-.234,.062,.067,.063,red,9,6);
    for(const d of sides)m.curve([[0,.17,-.239,.036,red],[.081*d,.201,-.279,.029,red],
      [.182*d,.106,-.332,.048,red],[.199*d,.044,-.357,.006,rope]],6);
    return;
  }
  const c=i===4?navy:pearl;
  m.lathe([[.105,.237,.231,navy],[.142,.248,.246,navy],[.155,.264,.253,rope],
    [.173,.264,.256,c],[.254,.307,.27,c],[.284,.308,.276,shade(c,.803)],
    [.291,.269,.237,pearl],[.259,.222,.193,shade(c,.74)],
    [.297,.148,.134,c],[.314,.074,.063,c],[.318,0,0,c]],16,true,true);
  if(i===1||i===4){
    m.ellipsoid(0,.124,.201,.241,.029,.193,navy,12,5);
    m.ellipsoid(0,.142,.196,.234,.03,.19,ink,12,5);
  }
  if(i===4){
    for(const d of sides){
      m.curve([[0,.215,-.226,.031,navy],[.202*d,.142,-.259,.037,navy],
        [.371*d,.237,-.306,.021,gold],[.423*d,.389,-.326,.006,gold]],7);
      bead(m,d*.246,.191,.037,.046,gold);
    }
  }
  m.rod(0,.147,.263,0,.251,.277,.013,gold,6);
  loop(m,0,.242,.281,.029,.024,.008,bronze,8);
  m.curve([[-.069,.212,.265,.012,gold],[0,.17,.27,.015,gold],[.066,.212,.267,.011,gold]],6);
}

function ballast(m,p,i){
  if(i===0)return;
  if(i===1){
    for(const d of sides){
      m.curve([[.071*d,.192,-.069,.029,navy],[.148*d,.096,-.151,.027,navy],
        [.258*d,.037,-.162,.041,gold],[.281*d,-.019,-.156,.017,rope]],6);
    }
    for(let j=0;j<8;j++)m.group(0,-.066,0,j*.785398,()=>{
      m.sweep([-.393,-.219,0,.212,.393].map(a=>[.226*Math.sin(a),0,.218*Math.cos(a),.064,j%2?red:pearl]),8);
    });
    return;
  }
  if(i===4){
    m.group(-.239,-.101,.214,0,()=>{
      m.lathe([[-.099,.143,.136,gold],[-.079,.146,.139,bronze],[-.014,.091,.093,rope],
        [.083,.086,.081,bronze],[.118,.032,.031,gold],[.129,0,0,bronze]],12,true,true);
      bead(m,0,-.126,0,.039,dark);
    },1,.184+.393*p.hit,.243*p.step);
    for(const d of sides)m.curve([[d*.173,.162,.037,.011,rope],[-.127,.092,.186,.015,rope],
      [-.186,.038,.239,.019,gold],[-.229,-.024,.217,.017,bronze]],6);
    return;
  }
  if(i===3){
    m.group(0,.101,-.197,0,()=>{
      m.ellipsoid(0,0,0,.247,.233,.137,rope,12,7);
      for(let j=-2;j<=2;j++)for(const d of sides){
        const u=j*.065;
        m.curve([[u,-.21,0,.009,navy],[u+d*.051,-.119,-.133,.009,ink],
          [u+d*.079,.021,-.126,.012,navy],[u+.079*d,.148,-.117,.009,navy],
          [u*.79,.246,.004,.009,ink]],5);
      }
      badge(m,-.162,.027,-.142,.076,red,5);
    },1,.452);
    return;
  }
  for(const d of sides){
    if(i===5){
      m.group(.103*d,.087,-.208,0,()=>{
        m.lathe([[-.253,0,0,bronze],[-.221,.078,.078,bronze],[-.124,.093,.091,sea],
          [.201,.093,.091,sea],[.236,.079,.081,bronze],[.264,.023,.023,gold]],12,true,true);
        for(const s of sides)m.frustum(0,.147*s,0,.096,.097,.039,rope,10);
      });
    }
    m.curve([[.117*d,.238,-.168,.036,ink],[.321*d,.219,-.156,.034,sea],
      [.397*d,.34,-.137,.032,ink],[.311*d,.413,.052,.039,bronze]],8);
  }
}

export function sailor(m,p){
  const i=phase(p),{hit,step}=p,diving=i===2||i===5;
  const height=.51-.027*Math.abs(step)-.083*hit;
  const drag=i<3?1:-1;
  for(const d of sides){
    const catching=d===drag;
    const stride=d*step,up=Math.max(0,stride);
    const z=(catching?-.093:.058)+stride*(catching?.127:.214);
    const v=.064+up*(catching?.036:.109);
    const knee=[.163*d,.241+up*.052,z*.648+.078+.126*hit];
    m.curve([[.107*d,height,0,.094,navy],[.151*d,height-.162,.047+z*.381,.08,navy],
      [...knee,.077,navy],[d*.169,v+.067,z,.049,bone],[d*.17,v,z,.047,bone]],10);
    m.group(.17*d,v,z,.211*d+(catching?.364*d:0),()=>foot(m,diving?bronze:bone,!diving),
      1,.101*up);
    wrack(m,p,...knee,d,.156,3);
    if(!m.coarse)for(let k=0;k<3;k++)bead(m,.185*d,.153+.028*k,z+.033,.02,k%2?weed:tip);
  }
  m.group(0,height,.168*hit,.161*step,()=>{
    const bands=[[-.137,.171,.139,navy],[-.079,.18,.134,red]];
    for(let j=0;j<6;j++){
      const h=-.052+.037*j,r=.156+.007*j,c=j%2?navy:pearl;
      bands.push([h,r,r*.836,c],[h+.036,r+.007,.836*(r+.007),c]);
    }
    m.lathe([...bands,[.181,.179,.138,navy],[.22,.102,.093,navy],[.285,.078,.071,bone],
      [.35,.079,.063,bone]],14,true,true);
    for(const d of sides){
      m.curve([[d*.159,.179,.024,.027,red],[d*.104,.146,.149,.022,red],
        [0,.064,.166,.027,red],[d*.047,-.042,.18,.016,red]],7);
    }
    bead(m,0,.066,.171,.033,red);
    undyed(m,()=>ballast(m,p,i));
    m.group(0,diving?.453:.394,.11,-.082*step,()=>{
      if(diving){
        rigid(m,'diver shell '+i,q=>brassHat(q,i===5),m.coarse);
        m.group(0,.01,.126,0,()=>deathMask(m,p,bone,0x21faff,.079+.396*hit),.896);
      }else{
        deathMask(m,p,bone,0x35fff1,.231+.519*hit,.932);
        rigid(m,'deck cap '+i,q=>cap(q,i),m.coarse);
      }
      for(const d of sides)for(let j=0;j<(i===3?6:3);j++){
        wrack(m,p,d*(diving?.31:.225),.159+.027*j,.082-.068*j,d,(i===3?.562:.338)+.071*Math.cos(j*7.3+d),j);
      }
      if(i===3||i===4)badge(m,.18,.184,.174,.092,red,5);
    },1,diving?-.239:-.131,.152*drag+.06*step);
    for(const d of sides){
      const reaching=drag===d;
      const y=reaching?.071+hit*.116:-.184+hit*.187;
      const hand=[d*(.347-.061*hit),y-.056*step*d,(reaching?.396:.203)+.173*hit];
      const elbow=[.319*d,y*.493-.039,hand[2]*.386];
      m.curve([[.123*d,.119,0,.079,navy],[.237*d,.092,.046,.079,pearl],
        [...elbow,.061,navy],[...hand,.046,bone]],9);
      m.group(...hand,d*.164,()=>digits(m,d,bone,.968,false,.04),
        1,.397-.493*hit,.139*d);
      wrack(m,p,...elbow,d,.173+.036*d,2);
      m.rod(...elbow,...elbow.map((e,j)=>e*.794+hand[j]*.206),.063,pearl,9);
    }
  },1,.207+.197*hit,.077*drag);
}
