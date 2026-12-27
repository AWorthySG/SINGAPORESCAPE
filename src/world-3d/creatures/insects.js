import { eye, cheek, dark, gold, shade, sides, swoop, pearl } from './shapes.js';
import { bead, stroke, badge } from '../../preview-3d/models/figure.js';

function limb(m,d,x,y,z,a,b,c,r,tone,delta) {
  const knee=[d*a,b+delta*.074,c];
  m.rod(d*x,y,z,...knee,r,tone,6);
  m.rod(...knee,d*(a+.087),.031+Math.max(0,.12*delta),c+.131*delta,r*.799,tone,6);
}
function antenna(m,c,x,y,z,dx,h,bend) {
  for (const d of sides) {
    const tip=[dx*d,y+h,z+bend];
    swoop(m,[[d*x,y,z],[(x*.572+dx*.428)*d,y+h*.809,z+bend*.244],tip],.019,c);
    bead(m,...tip,.023,c);
  }
}
function face(m,x,y,z,r,c,bite=false) {
  for (const d of sides) {
    eye(m,d*x,y,z,r,bite);
    if (!bite) cheek(m,d*x*1.371,y-r,z-r*.34,r*.79);
    m.rod(0,y-.068,z+.047,d*.033,y-.049,z+.042,.009,dark,5);
  }
  if (bite) for (const d of sides) m.frustum(.041*d,y-.083,z+.038,0,.027,.096,c,6);
}

export function mantis(m,p) {
  const {key,c,t,hit,step}=p;
  const petal=key!=='praying_mantis'&&!/locust|leaf_insect/.test(key);
  const y=.312+.041*Math.sin(t*4);
  const limbC=shade(c,.768),pale=shade(c,1.557);
  m.ellipsoid(0,y,-.176,.201,.137,.332,c,10,6);
  m.rod(0,y,-.063,0,.596-.103*hit,.152+hit*.183,.092,limbC,8);
  for (const d of sides) {
    for (let i=-1;i<=1;i+=2) {
      limb(m,d,.138,y,-.199+i*.122,.287,y+.026,-.2+i*.195,.039,limbC,step*i*d);
      m.group(.078*d,y+.079,-.202,-d*.172,()=>{
        m.ellipsoid(0,.043,i*.077,.122,.052,.246,i===1?shade(c,1.372):c,8,5);
      },1,.133);
    }
    const ready=p.windup?.182:0;
    const claw=[(.222+ready)*d,.486+ready-.138*hit,.394+hit*.232];
    const tip=[.217*d,.259+ready+.086*hit,.463+hit*.36];
    m.rod(.026*d,y+.105,.081,...claw,.046,c,7);
    m.rod(...claw,...tip,.048,limbC,7);
    m.rod(...tip,d*.169,.296+ready,.415+hit*.291,.019,pale,5);
    for (let j=0;j<3;j++) m.rod(.213*d,claw[1]-.039*j,claw[2]+.012*j,.143*d,claw[1]-.051*j,claw[2],.012,pale,5);
    if (petal) {
      m.ellipsoid(.154*d,.578,.129,.131,.168,.068,pale,8,5);
      m.ellipsoid(.138*d,.706,.13,.101,.098,.081,c,8,4);
    }
  }
  m.group(0,.627-.134*hit,.163+.228*hit,.148*Math.sin(t*3.31),()=>{
    m.ellipsoid(0,0,0,.228,.168,.162,c,11,6);
    face(m,.122,.024,.133,.043,pearl,petal);
    antenna(m,limbC,.049,.127,0,.186,.161,.018);
  },1,.154*hit);
}

export function chitin(m,p) {
  const {key,c,step,t,hit}=p;
  const ant=key.includes('ant'),beetle=/beetle|weevil|chafer|borer|shield/.test(key);
  const pale=shade(c,1.43),shell=shade(c,.731);
  const h=.245+.025*Math.sin(t*5)-hit*.062;
  m.ellipsoid(0,h,-.199,ant?.172:.246,ant?.158:.208,.259,shell,11,6);
  m.ellipsoid(0,h,.045,.17,.141,.14,c,8,5);
  const y=h+.084;
  const reach=.248+hit*.193;
  m.ellipsoid(0,y,reach,.18,.167,.162,c,11,6);
  for (const d of sides) {
    for (let i=-1;i<=1;i++) limb(m,d,.091,h,-.103+i*.11,.292,h-.01,-.107+i*.241,.038,shell,(i?-1:1)*step*d);
    if (!ant) m.group(d*.114,h+.109,-.164,0,()=>{
      const open=hit*.561+(p.windup?.429:.071);
      m.group(0,0,0,0,()=>{
        m.ellipsoid(0,0,0,.161,.159,.316,c,10,6);
        m.ellipsoid(.036*d,.105,.008,.098,.064,.257,beetle?gold:pale,8,4);
        m.ellipsoid(.061*d,.136,.019,.072,.065,.156,shade(c,1.178),8,4);
        if (beetle) for (let i=0;i<3;i++) bead(m,.138*d,.031,-.151+.122*i,.031,gold);
      },1,.08,-d*open);
    });
  }
  face(m,.091,y+.033,reach+.146,.039,gold,!ant);
  antenna(m,shell,.064,y+.112,reach,.242,.171+hit*.039,beetle?-.17:.116);
  if (key.includes('weevil')) m.rod(0,y,reach+.126,0,y-.216,reach+.342,.026,shell,6);
  if (key.includes('lantern')) {
    bead(m,0,h+.271,-.188,.085,gold);
    badge(m,0,h+.271,-.111,.056,pearl,6);
  }
}
export function moth(m,p) {
  const {key,c,t,hit}=p;
  const wing=key==='common_birdwing'?0x332434:c,tip=key==='id_ore_butterfly'?p.k:/lantern|ember|batik|birdwing/.test(key)?gold:shade(wing,1.492);
  const h=.667+.114*Math.sin(t*6.46)-hit*.233;
  const fast=/darter|hornet/.test(key);
  const power=Math.sin(t*(fast?29:14))*.747;
  const width=fast?.083:.178;
  const wings=fast?0xb2dfed:wing;
  const darken=shade(wings,.67);
  m.group(0,h,.169*hit,0,()=>{
    for (let i=0;i<(fast?5:3);i++) {
      const r=fast?.094-.009*i:.126-.017*i;
      m.ellipsoid(0,-.056*i,-.09*i,r,r,.123,i%2?(fast?dark:tip):c,8,4);
    }
    m.ellipsoid(0,.096,.123,.169,.151,.149,shade(c,1.178),10,6);
    if (!fast) {
      for (let i=-2;i<=2;i++) bead(m,i*.048,-.012,.199-Math.abs(i)*.012,.056,pearl);
    }
    face(m,.076,.112,.26,.039,pearl,fast);
    antenna(m,dark,.051,.195,.092,.141,.186,-.076);
    for (const d of sides) {
      m.group(.067*d,.088,.006,0,()=>{
        for (const j of sides) {
          const long=j>0?.321:.269;
          m.group(d*long*.724,.138*j,-.079,-d*.19,()=>{
            m.ellipsoid(0,0,0,long,width,.047,darken,11,5);
            m.ellipsoid(.017*d,0,0,long*.887,width*.816,.057,wings,9,5);
            if (key==='id_ore_butterfly') for(let n=-1;n<=1;n++)
              m.ellipsoid(d*(.219-.023*n*n),n*.079,.041,.043,.036,.019,n?gold:0x55ffff,6,4);
            if (!fast) {
              m.ellipsoid(d*.087,0,0,.122,.096,.067,tip,8,5);
              m.ellipsoid(d*.091,0,0,.062,.057,.072,darken,8,4);
              bead(m,d*.113,.021,.059,.023,pearl);
              for (const k of sides) bead(m,-.014*d,.119*k,.035,.032,tip);
            } else m.rod(-long*.7*d,0,.049,long*.878*d,0,.038,.009,pearl,4);
          },1,0,j*d*(fast?.316:.688));
        }
      },1,fast?-1.071:-.363,d*(.198+power));
    }
    if (fast) for (let j=0;j<3;j++) for (const d of sides) {
      m.rod(.064*d,0,-.077*j,.148*d,-.163-.046*j,.097-.091*j,.017,dark,6);
    }
  },1,hit*.787);
}
export function segmented(m,p) {
  const {key,t,c,hit}=p;
  const many=key.includes('centipede'),head=.418+hit*.204;
  const h=.254+.228*hit,y=many?h:.261;
  const pos=i=>[.113*Math.sin(i*.946+t*5),.109+.151*Math.max(0,1-i*.353),head-i*.114];
  for (let i=0;i<9;i++) {
    const a=pos(i);
    m.ellipsoid(...a,.141,.112,.133,i%2?shade(c,.818):c,8,5);
    if (many) for (const d of sides) {
      m.rod(...a,a[0]+d*.182,.044+.03*Math.sin(t*8+i),a[2]+.08,.022,gold,5);
    }
  }
  if (!many&&!key.includes('slug')) {
    m.ellipsoid(0,.379,-.213,.239,.312,.307,0xe07532,11,6);
    for (const d of sides) for (let j=0;j<13;j++) {
      const a=j*.673,r=.021+j*.016;
      bead(m,.221*d,.389+Math.sin(a)*r,-.169+Math.cos(a)*r,.031,gold);
    }
    bead(m,0,.684,-.213,.048,gold);
  }
  m.group(pos(0)[0],y,head,0,()=>{
    m.ellipsoid(0,0,0,.162,.152,.159,c,9,6);
    if (many) {
      face(m,.093,.019,.128,.039,pearl,true);
      antenna(m,dark,.06,.121,.04,.244,.153,.089);
    } else for (const d of sides) {
      stroke(m,[[.067*d,.04,.046],[.1*d,.199,.078],[.153*d,.289,.13]],.029,c);
      eye(m,.153*d,.29,.143,.061);
      cheek(m,d*.101,.03,.132,.039);
    }
  });
}
