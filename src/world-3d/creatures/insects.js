import {limb as jointed} from './detail.js';
import {hornet} from './hornet.js';
import { wingPrint, tuft } from './wingPrints.js';
import { leaf, blossom } from '../field/details.js';
import { eye, cheek, dark, gold, shade, sides, swoop, pearl } from './shapes.js';
import { bead, stroke, badge } from '../../preview-3d/models/figure.js';

function limb(m,d,x,y,z,a,b,c,r,tone,delta) {
  const knee=[d*a,b+delta*.074,c];
  jointed(m,d*x,y,z,knee,d*(a+.087),.031+Math.max(0,.12*delta),c+.131*delta,r,tone);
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
  const {key,t,hit,step}=p;
  const c=p.art==='wildform_jade_leaf_insect'?0xe28b29:key==='orchid_mantis'?0xf28fb4:p.c;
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
    if(key==='jade_leaf_insect'||key==='paddy_locust'){
      m.group(.045*d,y+.107,-.07,Math.PI+.37*d,()=>{
        leaf(m,0,0,0,0,.577,c,.611,.355);
        m.curve([[0,0,0,.021,pale],[0,.228,.234,.015],[0,.349,.494,.005]],5);
        if(!m.coarse)for(let i=0;i<4;i++)for(const s of sides)
          m.rod(0,.117+.054*i,.088+.077*i,.123*s,.132+.061*i,.17+.077*i,.007,pale,5);
      });
    }
    const ready=p.windup?.182:0;
    const claw=[(.222+ready)*d,.486+ready-.138*hit,.394+hit*.232];
    const tip=[.217*d,.259+ready+.086*hit,.463+hit*.36];
    m.curve([[.026*d,y+.105,.081,.039,limbC],[.152*d,y+.111,.209,.057,c],
      [claw[0]*.884,claw[1],claw[2]-.064,.048,c],[...claw,.029,pale]],9);
    m.ellipsoid(...claw,.047,.042,.045,c,8,5);
    const at=(s,r,tone)=>[d*(.222+.043*Math.sin(s*3.14)+ready*(1-s)),
      claw[1]+(tip[1]-claw[1])*s,claw[2]+(tip[2]-claw[2])*s,r,tone];
    m.curve([at(0,.023,pale),at(.37,.055,c),at(.72,.034,limbC),at(1,.016,pale),
      [d*.155,tip[1]+.02,tip[2]-.021,0,pale]],8);
    for(let j=0;j<3;j++){
      const [x,v,z]=at(.29+j*.201);
      m.sweep([[x,v,z,.019,limbC],[x-.073*d,v-.018,z-.019,.001,pale]],6,true);
    }
    if (petal) {
      blossom(m,claw[0],claw[1],claw[2],.105,c,pearl,4);
      m.ellipsoid(.154*d,.578,.129,.131,.168,.068,pale,8,5);
      m.ellipsoid(.138*d,.706,.13,.101,.098,.081,c,8,4);
    }
  }
  m.group(0,.627-.134*hit,.163+.228*hit,.148*Math.sin(t*3.31),()=>{
    m.ellipsoid(0,0,0,.228,.168,.162,c,11,6);
    face(m,.122,.024,.133,.043,pearl,petal);
    antenna(m,limbC,.049,.127,0,.186,.161,.018);
    if(petal)blossom(m,-.124,.114,.065,.131,pale,c,5);
  },1,.154*hit);
}

export function chitin(m,p) {
  const {key,step,t,hit}=p;
  const gilt=p.art==='goldshell_lantern_beetle',weevil=key==='blueglass_weevil';
  const c=gilt?0xf1970e:weevil?0x127cae:p.art==='orchard_stinkguard'?0x93b619:p.c;
  const ant=key==='weaver_ant',beetle=/beetle|weevil|chafer|borer|shield/.test(key);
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
        m.ellipsoid(.036*d,.105,.008,.098,.064,.257,weevil?0x53e2ec:beetle?gold:pale,8,4);
        if(key==='mosaic_shield_bug') for(let j=-1;j<=1;j++)m.ellipsoid(d*.089,.121,.142*j,.057,.029,.061,j?0xef7724:0x9f318f,7,4);
        if(gilt||key==='canopy_lantern_beetle') m.curve([[0,.097,.205,.024,0xffe89a],
          [.117*d,.16,.05,.026],[.105*d,.116,-.205,.01]],6);
        m.ellipsoid(.061*d,.136,.019,.072,.065,.156,shade(c,1.178),8,4);
        if (beetle) for (let i=0;i<3;i++) bead(m,.138*d,.031,-.151+.122*i,.031,gold);
      },1,.08,-d*open);
    });
  }
  face(m,.091,y+.033,reach+.146,.039,gold,!ant);
  antenna(m,shell,.064,y+.112,reach,.242,.171+hit*.039,beetle?-.17:.116);
  if(weevil) m.curve([[0,y,reach+.101,.07,c],[0,y-.036,reach+.259,.051],
    [0,y-.153,reach+.314,.037,shell],[0,y-.237,reach+.286,.027]],8);
  if (ant) {
    m.rod(-.17,y-.086,reach+.154,.171,y-.105,reach+.166,.077,0x6bb416,9);
    leaf(m,.056,y-.064,reach+.166,-1.64,.283,0x8aac15,.211);
  }
  if(key==='gong_shell_beetle')for(const d of sides)m.curve([[d*.083,y,reach+.049,.072,shell],
    [d*.211,y+.127,reach+.18,.092,0x9a4f21],[d*.181,y+.256,reach+.21,.054],
    [d*.059,y+.341,reach+.114,.001]],9);
  if(key==='kopitiam_cockroach') {
    m.block(0,y-.14,reach+.219,.169,.168,.131,pearl);
    m.frustum(0,y-.051,reach+.219,.066,.066,.015,0x64341d,8);
    for(const d of sides)m.rod(d*.135,y-.062,reach,d*.093,y-.086,reach+.203,.035,shell,7);
  }
  if (key.includes('lantern')) {
    bead(m,0,h+.271,-.188,.085,gold);
    badge(m,0,h+.271,-.111,.056,pearl,6);
  }
}
export function moth(m,p) {
  const {key,c,t,hit}=p;
  const tip=/lantern|ember|batik|birdwing/.test(key)?gold:shade(c,1.492);
  const h=.667+.114*Math.sin(t*6.46)-hit*.233;
  if(key==='wild_hornet')return hornet(m,p);
  const fast=key.endsWith('darter');
  const power=Math.sin(t*(fast?29:14))*.747;
  const width=fast?.083:.178;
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
    if (fast) antenna(m,dark,.051,.195,.092,.141,.146,-.076);
    else for(const d of sides)tuft(m,p,d);
    for (const d of sides) {
      m.group(.067*d,.088,.006,0,()=>{
        for (const j of sides) {
          const long=j>0?.321:.269;
          m.group(d*long*.724,.138*j,-.079,-d*.19,()=>{
            wingPrint(m,p,d,j,long,width,fast);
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
    const jade=p.art==='wildform_lantern_snail';
    m.ellipsoid(0,.391,-.213,.257,.336,.337,jade?0x168577:0xe07532,14,9);
    for(const d of sides) {
      const spiral=[];
      for(let j=0;j<25;j++) {
        const a=j*.497,r=.025+j*.011;
        spiral.push([d*.261*Math.sqrt(1-(r/.339)**2),.398+Math.sin(a)*r,-.209+Math.cos(a)*r,.019,jade?0x98ef85:0xffbe33]);
      }
      m.curve(spiral,6);
    }
    for (const d of sides) for (let j=0;j<13;j++) {
      const a=j*.673,r=.021+j*.016;
      bead(m,.221*d,.389+Math.sin(a)*r,-.169+Math.cos(a)*r,.031,gold);
    }
    m.frustum(0,.721,-.208,.092,.051,.064,gold,9);
    m.frustum(0,.768,-.208,.036,.003,.078,pearl,7);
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
