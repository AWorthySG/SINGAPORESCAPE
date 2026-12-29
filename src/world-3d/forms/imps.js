import {undyed} from '../paint/palette.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,gold,pearl,dark,shade} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';

const blood=0xbe2831,hide=0x74203a,web=0xe64530;

// Wrist height, extension, height of the last finger, membrane bays,
// and finger rake. The regional broods have a second set of low spurs,
// a tucked elbow, and a tail carried on the opposite side of the body.
const spreads=[
  [.48,.70,.003,3,.12], [.24,.43,-.085,2,.11], [.46,.82,.127,3,.253],
  [.60,.58,-.14,3,.11], [.409,.87,.287,4,.19], [.66,.71,.148,3,.052],
  [.52,.75,.126,4,.22], [.697,.68,.48,4,.28], [.452,.766,-.192,4,.08],
  [.69,.59,-.107,3,.314], [.474,.82,.373,4,.216], [.749,.77,.083,5,.24],
];

function flight(m,p,d){
  const {rank=0,habitat,fan=1}=p.form||{};
  const [lift,span,tip,n,rake]=habitat&&rank===5?[.92,.53,.533,4,.294]:
    habitat&&rank===4?[.361,.852,-.109,3,.143]:
    habitat&&rank===3?[.247,.881,-.015,4,.338]:
    habitat&&rank===8?[.873,.827,.236,4,.157]:spreads[rank]||spreads[0];
  const stride=Math.sin(p.t*4.745),accent=rank>=10?gold:rank>=5?pearl:0xf48b58;
  const tall=rank===7||rank===9;
  const reach=span*(.84+.16*fan)*(habitat?.913:1);
  const shoulder=[0,0,0],elbow=[d*reach*.28,.081,-.182];
  const wrist=[d*reach*(habitat?.66:.52),lift+(habitat?.143:0),-.203];
  const sway=.039*Math.cos(p.t*4.745);
  m.group(.09*d,.115,-.075,0,()=>{
    m.curve([[...shoulder,.049,blood],[...elbow,.035,hide],[...wrist,.032,web]],8);
    const ribs=[];
    for(let i=0;i<=n;i++){
      const f=i/n,a=Math.PI*f*.5;
      const x=d*reach*(.06+.94*Math.sin(a));
      const y=-.185+(tip+.185)*f*f+sway*f+.066*Math.sin(i*3.7)-(habitat?.114*f:0);
      const z=-.163-(.184+rake)*Math.sin((f+.036)*2.641)+.151*f;
      const end=[x,y,z],mid=[x*.554+wrist[0]*.446+d*.153*f*f,
        y*.513+wrist[1]*.487+.189*f*f,-.062+z*.5+wrist[2]*.5];
      ribs.push([wrist,mid,end]);
      m.sweep([[...wrist,i===n?.035:.016,hide],[...mid,i===n?.023:.014,blood],[...end,.01,hide]],6);
      if(i&&(habitat||rank>=4)){
        m.sweep([[x,y+.04,z,.01,blood],[x,y,z,.019,accent],
          [x+d*.024,y-.072,z+.031,.002,pearl]],6);
      }
    }
    // Extend the upper arm directly into the innermost panel.
    vane(m,[[shoulder,shoulder],[elbow,ribs[0][2]],[wrist,ribs[0][1]],[wrist,wrist]],blood,hide);
    for(let j=1;j<=n;j++){
      const left=ribs[j-1],right=ribs[j];
      const arch=(j===n?.125:.081)*(rank===1?.527:1);
      const segment=[0,.27,.5,.73,1].map(f=>{
        const curve=4*f*(1-f);
        return [1,2].map(k=>left[k].map((v,i)=>v+(right[k][i]-v)*f+
          (k===1?0:i===1?arch:i===2?-.028:0)*curve));
      });
      const half=[left,right].map(r=>r[1].map((v,i)=>(v+wrist[i])*.5));
      vane(m,[[wrist,wrist],half,[left[1],right[1]]],blood,hide,{camber:-.027});
      vane(m,segment,web,hide,{band:.119,camber:-.019,vein:0xf3784a});
    }
    const [x,y,z]=wrist;
    m.curve([[x-.08*d,y-.049,z-.009,.013,blood],[x,y,z,.038,accent],
      [x+d*.046,y+.071,z+.011,.021,accent],[x+d*.032,y+.087+(tall?.104:0),z+.05,.001,pearl]],7);
    if(habitat||rank===8||rank===11)for(let i=0;i<3;i++){
      const s=.045*i;
      vaneTip(m,elbow,[d*(.211+s),-.041,-.245],[d*(.248+s*2),-.346+s,-.407],
        [.049,.034,.009],i%2?blood:hide,accent);
    }
  },1,-.123+.106*stride-.123*p.hit,d*(.137*stride+.114*p.hit));
}

export function pinions(m,p) {
  const {rank,habitat,reach=1}=p.form||{};
  for(const d of sides)flight(m,p,d);
  const s=habitat?-1:1,k=Math.sin(p.t*3.5+.39),r=(.72+.28*reach);
  const x=s*(.598+.041*k)*r,y=-.084+.06*Math.cos(p.t*3.5)+.118*p.hit;
  const z=.068+.092*k-.136*p.hit;
  m.curve([[0,-.079,-.081,.054,blood],[.043*s,-.169,-.276,.042,blood],
    [s*.216,-.267,-.49,.033,hide],[x,-.293,-.389,.026,web],
    [x+.064*s,y-.132,z-.107,.02,blood],[x,y,z,.016,hide]],8);
  for(const d of sides)vane(m,[[[x,y,z],[x+.085*d,y-.022,z+.013]],
    [[x,y+.069,z+.028],[x+d*.046,y+.059,z+.031]],
    [[x-.023*s,y+.15,z+.067],[x-.023*s,y+.15,z+.067]]],rank>=10?gold:blood,hide);
}

// Each curl widens from the skull, then tightens into a forward hook.
function ram(m,d,high){
  const path=[];
  for(let j=0;j<=13;j++){
    const t=j/13,a=t*4.64-.516;
    const r=.182-.059*t;
    path.push([d*(.212+.088*t+r*Math.sin(a)),
      .147+(high?.334:.097)*t+r*Math.cos(a)-.029,-.072+.237*t,
      .096*(1-t**1.6)+.002,t<.12?hide:t>.852?pearl:j%2?0xe39a53:0xb06537]);
  }
  m.sweep([[.108*d,.124,-.009,.093,hide],...path],10,true);
  if(!m.coarse)for(const j of [2,4,6,8]){
    const [x,y,z,r]=path[j];
    m.ellipsoid(x,y,z,r*1.046,r*1.046,r*1.043,0x893c27,9,6);
  }
}

export function horns(m,p,d){
  const {rank=0,habitat,mane=1}=p.form||{};
  if(habitat&&rank===4){
    // Old furnace keepers have swept ivory horns and a plait under
    // each cheek. The braids follow the tilt of the jaw.
    undyed(m,()=>{
      m.curve([[d*.085,.144,-.029,.084,hide],[d*.204,.251,-.046,.081,0xbe8152],
        [d*.346,.308,-.129,.059,0xefd393],[d*.439,.437,-.181,.039,pearl],
        [d*.409,.52,-.109,.024,0xfff0cf],[d*.316,.471,-.031,.001,pearl]],9);
      for(let i=0;i<3;i++)m.curve([[d*.132,-.074,.143,.046,0x795633],
        [d*(.184-.035*i),-.181,.202,.041,0xffe0b6],
        [d*.133,-.249,.213,.03,0xeaa876],
        [d*(.15-.019*i),-.328,.228,.001,pearl]],7);
      m.frustum(d*.134,-.254,.214,.045,.054,.036,gold,8);
    });
    return;
  }
  if(habitat&&rank===5){
    undyed(m,()=>{
      for(let j=0;j<3;j++)m.curve([[.108*d,.141,-.037,.061,0x501938],
        [d*(.241+.019*j),.236-.052*j,-.046,.056,0x5c3859],
        [d*(.372+.049*j),.269-.082*j,.033,.042,0x903d64],
        [d*(.483+.029*j),.389-.156*j,.094,.003,0xffd362]],9);
    });
    return;
  }
  if(rank===8){
    undyed(m,()=>surface(m,finish.horn,()=>ram(m,d,!!habitat)));
    if(habitat)m.curve([[d*.072,.167,-.054,.074,blood],[d*.082,.289,-.088,.046,hide],
      [d*.041,.438,-.153,.021,gold],[d*.087,.521,-.21,.001,pearl]],8);
    return;
  }
  if(rank===3){
    const up=habitat?-.085:.341;
    undyed(m,()=>surface(m,finish.horn,()=>m.curve([
      [d*.094,.123,-.046,.081,0x2e1b34],[d*.181,.214,.014,.074,0x4d273a],
      [d*.329,.182+up*.432,-.039,.061,0x6f343a],[d*.427,.201+up,-.061,.042,0xc58441],
      [d*.481,.141+up,.004,.027,0xffc66d],[d*.513,.083+up,.104,.001,pearl]],10)));
    if(habitat)for(let j=0;j<3;j++)m.curve([[d*.107,.151,-.021-j*.057,.067,blood],
      [d*.119,.296-.053*j,-.103-j*.088,.044,hide],
      [d*(.159+.049*j),.378-.036*j,-.166-j*.087,.001,gold]],7);
    return;
  }
  const curled=[0,2,4,8,11].includes(rank),swept=rank===3||rank===7;
  const x=curled?.208:swept?.277:.153;
  const y=rank===1?.277:.255+.079*mane;
  const ivory=rank===4||rank>=9;
  m.curve([[.113*d,.126,0,.071,blood],[.159*d,.203,.014,.079,hide],
    [x*d,y-.037,swept?-.127:-.013,.052,ivory?0xd69254:0x532332],
    [d*(curled?x-.042:x+.008),y+.057,swept?-.216:-.036,.031,ivory?gold:0x9f4533],
    [d*(curled?.086:x+.042),y+(curled?.089:.144),swept?-.348:-.103,.001,pearl]],9);
  if(habitat||rank===5||rank===9){
    m.curve([[d*.132,.122,-.136,.051,hide],[d*.187,.216,-.239,.033,0x56223b],
      [d*.183,.249,-.343,.001,pearl]],7);
  }
  if(ivory)bead(m,d*.119,.217,.072,.023,gold);
}

export function ember(m,p){
  // The brazier is fixed to the fist. Taper each tongue independently
  // and trail it behind the bowl as the other arm lunges.
  undyed(m,()=>{
    surface(m,finish.bronze,()=>m.lathe([[.021,.021,.021,hide],[.084,.034,.034,gold],
      [.114,.122,.122,0x7c452b],[.151,.156,.156,0xf7b64f],[.17,.157,.157,0x442e29],
      [.198,.161,.161,gold],[.203,.147,.147,0x73241e],[.168,0,0,web]],11));
    for(let j=-1;j<=1;j++){
      const u=Math.sin(p.t*7.27+2.63*j);
      m.curve([[j*.042,.159,0,.046,blood],[j*.061,.23,.019,.067,0xf66015],
        [j*.078-.023*u,.31-.084*j*j,-.031,.053,0xffab1b],
        [j*.087+.024*u,.421-.104*j*j+.036*u,-.052-.086*p.hit,.001,gold]],8);
    }
    m.curve([[0,.19,.081,.038,0xf18a28],[.01,.243,.084,.051,gold],
      [-.041,.329,.044,.002,pearl]],7);
  });
}
export function coals(m,c){
  // Ridges narrow toward the belly and curl at the wrist end.
  for(const d of sides){
    m.group(d*.079,.102,.117,d*.237,()=>{
      m.lathe([[-.061,0,0,shade(c,.71)],[-.042,.071,.037,c],[.014,.089,.054,shade(c,1.17)],
        [.056,.062,.041,c],[.079,0,0,c]],10,true,true);
    });
    if(!m.coarse)for(let j=0;j<2;j++){
      const y=.022-j*.054;
      m.sweep([[d*.08,y+.026,.11,.004,dark],[d*.061,y,.136,.012,shade(c,.83)],
        [d*.007,y-.013,.149,.003,c]],5);
    }
  }
}
