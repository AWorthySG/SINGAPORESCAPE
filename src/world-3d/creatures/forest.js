import {haunch,hoof,ruff,claw} from './detail.js';
import {thicket} from './thicket.js';
import { bib, pastureTrim, treeTrim, earsAndHorns } from './fur.js';
import {brushTail,prowlerMarks,antlerOrnament,flank,groveHead,snack} from './forestTrim.js';
import { eye, dark, rose, pearl, gold, sides, cheek, shade, swoop } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';

function toes(m,p,h,span,x,r,sock,fur,cloven=false) {
  for (const d of sides) for (const a of sides) {
    const u=d*x,z=a*span-.059,k=p.step*a*d;
    const reach=z+k*.134+(a>0?p.hit*.139:0);
    const y=.055+Math.max(0,k)*.104+(p.windup&&a===1?.076:0);
    haunch(m,u,h,z,u,y,reach,r,fur,a>0,d);
    if(cloven)hoof(m,u,y-.049,reach,r,sock);
    else{
      m.ellipsoid(u,y-.005,reach+.032,r*1.225,.062,r*1.47,sock,10,6);
      if(!m.coarse)for(let j=-1;j<2;j++){
        const x=u+j*.687*r,v=reach+.021+(1-.1*j*j)*r;
        m.ellipsoid(x,y-.012,v,r*.505,.045,r*.746,sock,7,4);
        if(/tiger|leopard|panther|lynx/.test(p.key))claw(m,x,y-.021,v+r*.399,r*.169,r*.613,pearl,j*.097*r);
      }
    }
  }
}
function ear(m,x,y,z,tilt,base,a,b,c,inside=rose) {
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,base,a,b,c,8,5);
    m.ellipsoid(0,.001,.021,base*.64,a*.727,b*.87,inside,8,5);
  },1,-.08,tilt);
}
function muzzle(m,y,z,c,eyeY,angry=false) {
  for (const d of sides) {
    m.ellipsoid(.056*d,y-.064,z,.097,.076,.061,c,8,5);
    eye(m,.119*d,y+.019+eyeY,z-.015,.041,angry);
  }
  m.ellipsoid(0,y-.024,z+.055,.043,.026,.029,dark,7,4);
}
function bell(m,y,z,c) {
  m.frustum(0,y,z,.188,.202,.061,c,12);
  m.ellipsoid(0,y-.064,z+.217,.069,.081,.067,gold,9,6);
  m.rod(-.043,y-.077,z+.273,.043,y-.077,z+.273,.011,dark,5);
}

// Lift the front paws while stalking, compress the haunches and reach
// through the actual contact before settling back over the planted feet.
export function prowler(m,p) {
  const {t,key,step,hit,windup}=p;
  if(key==='ashpit_jackal')return thicket(m,p,true);
  const fox=key.includes('fox');
  const wild=/panther|tiger|leopard|lynx|stalker|sunda/.test(key);
  const spots=/leopard|lynx|sunda|mouser/.test(key),stripes=/tiger|tabby/.test(key);
  const h=.356+.026*Math.abs(step)-.051*Number(windup)+hit*.046;
  const c=p.art==='wildform_nebula_sunda_cat'?0x3b376b:key==='mirror_fox'?0x9566cf:key==='kelong_mouser'?0x746783:key==='clouded_leopard'?0xe5a94c:key==='black_panther'?0x453857:key==='tiger_cub'?0xff982d:
    key==='sundrop_leopard'?0xfeb632:key==='nebula_sunda_cat'?0x984e94:key==='tail_light_fox'?0xd42e39:
    key==='onyx_stalker'?0x482960:key==='void_deck_tabby'?0xde8747:p.c;
  const trim=key==='black_panther'?0x9b86b3:pearl;
  const back=shade(c,.472);
  m.ellipsoid(0,h,-.077,.251,.241,.419,c,12,7);
  m.ellipsoid(0,h-.049,.122,.207,.213,.254,trim,10,6);
  toes(m,p,h,.226,.161,.081,trim,c);
  if(!m.coarse)for(const d of sides)ruff(m,.201*d,h-.045,.177,1.037*d,.227*d,.09,.098,trim,pearl,4);
  brushTail(m,p,h,c,trim,fox);
  prowlerMarks(m,p,h);
  if (spots||stripes) for (const d of sides) for (let i=0;i<4;i++) {
    const z=-.327+i*.128;
    if (spots) {
      // Follow the barrel of the cat. The rosettes sit in the fur.
      const t=.98-.156*(i%2),a=.28+(i%2)*.238;
      const f=Math.sqrt(1-((z+.077)/.419)**2);
      m.group(.25*d*f*Math.cos(a),h+.241*f*Math.sin(a),z,d*Math.atan2(Math.cos(a)*f,(z+.077)*1.438),()=>{
        m.ellipsoid(0,0,-.016,.064,.058,.023,back,9,6);
        if(!m.coarse)m.ellipsoid(.005,-.001,-.003,.042,.037,.012,shade(c,.868),8,5);
      },t,-a,-.47*i);
      if(!m.coarse)m.ellipsoid(d*.113*f,h+.208*f,z+.024,.034,.013,.022,back,8,5);
    } else {
      const f=Math.sqrt(Math.max(.05,1-((z+.077)/.422)**2));
      m.curve([[0,h+.231*f,z,.019,back],[.136*d*f,h+.196*f,z-.012,.024],
        [.212*d*f,h+.117*f,z-.017,.022],[.246*d*f,h+.013,z+.011,.007]],6);
    }
  }
  const head=h+.19+.093*(windup?1:0)-.076*hit;
  m.group(0,head,.319+.132*hit,.071*Math.sin(t*2.2),()=>{
    m.ellipsoid(0,0,0,.293,.241,.232,c,13,8);
    for (const d of sides) {
      bib(m,p,d,c,trim);
      if (wild&&!/lynx/.test(key)) ear(m,.211*d,.173,-.051,-d*.3,.1,.099,.051,c);
      else m.group(d*.199,.218,-.036,0,()=>{
        m.frustum(0,.012,0,.124,.009,fox?.333:.289,c,5);
        m.tri([-.077,-.061,.084],[.069,-.057,.084],[0,.111,.033],rose);
        if (key.includes('lynx')) m.rod(0,.091,0,.023*d,.218,-.027,.026,dark,5);
      },1,.14,-d*.34);
      if (spots||stripes) for (let i=0;i<2;i++){
        const y=.083-i*.079;
        m.curve([[.274*d,y+.034,.028,.004,back],[.257*d,y+.011,.107,.024,back],
          [.227*d,y-.018,.142,.017,back],[.192*d,y-.039,.18,.001,back]],7);
      }
      if(wild)ruff(m,d*.232,-.052,.107,d*.988,d*.479,.074,.104,c,trim,4);
      if (fox) m.ellipsoid(.153*d,-.074,.122,.144,.111,.085,trim,8,5);
      else for (const q of sides)m.curve([[.093*d,-.063,.264,.005,dark],
        [.167*d,-.051+q*.016,.282,.005,dark],[.267*d,-.056+.051*q,.264,.003,dark],
        [.357*d,-.078+.078*q,.228,.0003,dark]],5);
      if (wild&&key!=='tiger_cub')m.curve([[.076*d,-.078,.255,.026,pearl],
        [.074*d,-.128,.269,.018,pearl],[.064*d,-.171,.266,0,0xfff9db]],7);
      else cheek(m,d*.176,-.026,.191,.046);
    }
    if (stripes) for (let i=-1;i<=1;i++) m.rod(i*.076,.215,.076,i*.052,.122,.194,.019,back,5);
    m.ellipsoid(0,-.112-.029*hit,.208,.083,.028+.039*hit,.046,dark,8,5);
    muzzle(m,0,.235,trim,.023,wild&&!/tiger_cub|sundrop_leopard|sunda/.test(key));
    if (key.includes("mirror")) badge(m,0,.112,.217,.059,0x73dbed);
    if(key==='kelong_mouser'){
      m.ellipsoid(0,-.142,.304,.147,.043,.032,0x4c9bcc,9,5);
      m.tri([-.108,-.142,.304],[-.177,-.074,.304],[-.177,-.21,.304],0x29769a);
      bead(m,.092,-.134,.336,.008,dark);
    }
    if (key.includes('tail_light')) bead(m,.012,.2,.112,.032,0xff5749);
  },1,.092*hit,.073*step);
  if (key.includes('tabby')||key.includes('mouser')) bell(m,h+.048,.234,0xda3755);
}
export function pasture(m,p) {
  const {key,t,step,hit}=p;
  const tapir=key.includes('tapir'),goat=/goat|sheep/.test(key),wool=key==='sheep',cattle=/cow|buffalo/.test(key);
  const little=/kancil|mouse_deer|brocket|fawn|hind/.test(key),rare=/qilin|aurora|glasshorn/.test(key);
  const bull=key.includes('buffalo'),antler=!little&&!goat&&!cattle&&!tapir;
  const c=key==='ginger_mouse_deer'?0xb35b27:key==='aurora_hart'?0x378c91:tapir?0x403751:key==='rainforest_brocket'?0xce7437:key==='ginger_grove_stag'?0xbb692a:key==='peppercorn_fawn'?0x935732:key==='pine_shadow_hind'?0x987355:goat||key.includes('cow')?0xffedcf:key==='celestial_qilin'?0xffbd38:p.c;
  const sock=rare?gold:0x433040;
  const h=(tapir?.398:cattle?.492:.448)+.031*Math.abs(step);
  const r=cattle||tapir?.316:.246;
  const hip=shade(c,.84);
  m.ellipsoid(0,h,-.054,r,.261,.432,c,12,7);
  m.ellipsoid(0,h-.062,.031,r*.844,.218,.337,shade(c,1.413),11,5);
  toes(m,p,h,.25,r*.637,cattle?.087:little?.051:.067,sock,c,true);
  m.rod(0,h+.109,-.35,Math.sin(t*5)*.076,h+(cattle?-.12:.219),-.538,cattle?.029:.054,hip,7);
  bead(m,Math.sin(t*5)*.076,h+(cattle?-.147:.221),-.54,.064,cattle?hip:pearl);
  if (tapir) m.ellipsoid(0,h+.018,-.119,.329,.264,.257,pearl,12,7);
  for (const d of sides) {
    if (wool) for (let i=0;i<7;i++) m.ellipsoid(.186*d,h+.119*Math.sin(i*.75),-.314+i*.09,.133,.154,.126,c,8,5);
    if (!bull&&cattle) for (let i=0;i<3;i++) m.ellipsoid(.274*d,h+.094*Math.sin(i*3.6),-.243+.179*i,.061,i?.129:.159,.101,0x965537,8,5);
    flank(m,p,d,h);
    pastureTrim(m,p,h,d,c);
    if ((little||rare)&&!/kancil|mouse_deer|hind|brocket/.test(key)) for (let i=0;i<4;i++) {
      m.ellipsoid(.225*d,h+.065,-.211+.112*i,.026,.031,.057,rare?gold:pearl,6,4);
      bead(m,.186*d,h+.151,-.142+.119*i,.026,pearl);
    }
  }
  const neck=tapir?.086:cattle||goat?.224:little?.273:.418;
  const dz=hit*.139,head=h+neck-.226*hit+(p.windup?.081:0);
  m.rod(0,h,.132,0,head,.342+dz,cattle?.198:.151,c,9);
  if (rare) for (let i=0;i<4;i++) {
    const y=h+neck*i*.313;
    m.ellipsoid(0,y,.056+i*.062,.146,.103,.139,shade(c,1.259),8,5);
  }
  m.group(0,head,.362+dz,.064*Math.sin(t*2.71),()=>{
    m.ellipsoid(0,0,0,.253,.224,.264,c,12,7);
    for (const d of sides) {
      ear(m,.211*d,cattle?.061:.161,-.048,-d*(cattle?1.16:.73),.081,little?.172:.121,.066,c,tapir?0xff7598:rose);
      antlerOrnament(m,key,d,t);
      earsAndHorns(m,p,d);
      if (antler) {
        const bone=key==='celestial_qilin'?0xf6a431:rare?0x79e3e4:0xad662d;
        swoop(m,[[.111*d,.16,0],[.143*d,.321,-.036],[.288*d,.401,-.09],[.288*d,.504,-.154]],.043,bone);
        m.rod(.14*d,.31,-.026,.094*d,.456,.041,.027,bone,5);
        m.rod(.262*d,.383,-.069,.368*d,.419,-.019,.02,bone,5);
        if (rare&&key!=='celestial_qilin') bead(m,.288*d,.509,-.15,.046,0xe793ed);
      }
      if ((cattle||goat)&&!wool) {
        const wide=bull?.445:goat?.172:.249;
        swoop(m,[[.132*d,.162,-.013],[wide*.748*d,.267,-.059],[wide*d,.318,-.132],
          [(wide-.029)*d,bull?.453:goat?.255:.369,goat?-.242:-.165]],bull?.076:.051,gold);
      }
      if (tapir) m.ellipsoid(.128*d,.051,.22,.063,.063,.021,0x8f7380,8,4);
      eye(m,.127*d,.052,.238,.045,bull||key==='thunder_tapir');
      cheek(m,.184*d,-.011,.176,.048);
    }
    if (tapir) {
      swoop(m,[[0,0,.19],[0,-.03,.321],[0,-.114,.401],[0,-.174,.399]],.116,c);
      m.ellipsoid(0,-.176,.413,.076,.051,.029,shade(c,1.348),8,4);
    } else if (cattle) {
      m.ellipsoid(0,-.081,.232,.166,.114,.103,bull?0x96655d:0xffaa9a,10,6);
      for (const d of sides) bead(m,.066*d,-.061,.322,.02,dark);
    } else {
      m.ellipsoid(0,-.062,.224,.122,.094,.116,pearl,9,5);
      m.ellipsoid(0,-.024,.331,.054,.031,.026,dark,8,5);
      if (goat&&!wool) m.frustum(0,-.171,.239,.006,.067,.178,c,7);
      if (rare) badge(m,0,.138,.212,.081,gold);
    }
    if (goat||cattle) bell(m,-.185,-.04,0xdf333c);
  },1,hit*.369,.074*step);
}

export function burrower(m,p) {
  const {t,step,hit,key}=p;
  const spines=/quill|porcupine/.test(key);
  const c=p.art==='ironroot_pangolin'?0x9c5246:key==='drumroot_pangolin'?0xb4591e:spines?0x794534:key==='pangolin'?0xc66c31:p.c;
  const h=.292+.042*Math.abs(step);
  const up=(p.windup?.24:0)-hit*.079;
  m.ellipsoid(0,h,-.102,.284,.263,.392,c,12,6);
  toes(m,p,h,.218,.153,.061,0x503039,c);
  const tail=[[0,h,-.261],[.036,.153,-.503],[.207,.11,-.564],[.426,.098+.05*Math.sin(t*3),-.431]];
  swoop(m,tail,spines?.041:.139,c);
  for (let i=0;i<5;i++) {
    const u=(i-2)/2.56,z=.219-i*.159,r=Math.sqrt(1-u*u);
    for (let j=-3;j<=3;j++) {
      const a=(j+.3*(i%2))*.493;
      const col=(i+j)%2?shade(c,1.178):c;
      m.group(Math.sin(a)*r*.276,h+Math.cos(a)*r*.239,z,0,()=>{
        if (!spines) {
          m.ellipsoid(0,.011,0,.111,.061,.139,shade(c,.589),8,5);
          m.ellipsoid(0,.026,.013,.103,.063,.121,col,8,5);
          if(!m.coarse)m.ellipsoid(0,.078,-.012,.061,.016,.064,shade(c,1.39),7,4);
        }
        else {
          m.frustum(0,.114,0,.048,.023,.234,dark,5);
          m.frustum(0,.251,0,.026,.005,.081,pearl,5);
        }
      },1,u*.747-(spines?.363:.142)+up,-a);
    }
  }
  m.group(0,h+.032+.059*hit,.295+hit*.136,0,()=>{
    m.ellipsoid(0,0,0,.206,.18,.222,spines?c:0xffc580,11,7);
    for (const d of sides) {
      ear(m,.165*d,.117,0,-d*.25,.062,.074,.052,c);
      eye(m,d*.107,.021,.184,.039);
      cheek(m,.135*d,-.04,.159,.041);
    }
    m.ellipsoid(0,-.059,.196,.115,.081,.112,shade(c,1.551),8,6);
    bead(m,0,-.052,.308,.038,spines?rose:dark);
  },1,-up);
}

export function groveMammal(m,p) {
  const {key,t,step,hit}=p;
  if(key==='binturong')return thicket(m,p,false);
  const glide=/colugo|glider/.test(key),bear=key==='sun_bear';
  const hare=/hare|bunny|cottontail|rabbit/.test(key),loris=key==='slow_loris';
  const tail=!bear&&!hare&&!loris&&!glide;
  const c=p.art==='wildform_rainveil_colugo'?0xb98162:key==='dawn_mochi_hare'?0xff9abb:bear?0x483134:key==='plantain_squirrel'?0xc77632:key==='nutmeg_treeshrew'?0xad5026:
    key==='lychee_glider'?0xec7475:key==='colugo'?0xb47043:key==='rainveil_colugo'?0xc36535:loris?0xb06e39:key==='jade_hare'?0xfff4ec:p.c;
  const h=.294+Math.abs(step)*.061+(glide?.25+.117*Math.sin(t*4):0)+(bear?.139:0);
  const y=h+.211+(bear?.143:0)-.105*hit;
  const rear=shade(c,.804);
  const trim=bear?gold:pearl;
  const z=.16+.217*hit;
  const w=glide?.432+.061*Math.sin(t*5):.195;
  if (tail) {
    const dx=.046*Math.sin(t*3);
    const r=key==='nutmeg_treeshrew'?.124:.164;
    m.curve([[0,.147,-.174,.116,c],[.179,.172,-.352,r,shade(c,.737)],[.346,.329,-.413,r,c],
      [.391,.562,-.41,r*1.116,shade(c,1.144)],[.303+dx,.741,-.333,r*.899,c],
      [.138+dx,.833,-.213,r*.584,shade(c,1.319)],[.081+dx,.766,-.149,.013]],10);
  }
  treeTrim(m,p,h,c);
  if (hare) bead(m,0,.266,-.33,.126,pearl);
  snack(m,p,h);
  m.ellipsoid(0,h,-.081,.269,bear?.387:.247,.266,c,12,7);
  m.ellipsoid(0,h+.005,bear?.124:.072,.167,bear?.136:.19,.131,trim,9,6);
  if(hare&&key!=='fernfoot_hare'){
    for(let i=0;i<5;i++)bead(m,.116*Math.sin(i*1.26),.25+.081*Math.cos(i*1.26),-.311,.098,pearl);
    if(key==='cloud_dome_bunny')for(let i=0;i<8;i++)bead(m,.206*Math.sin(i*.785),h-.019,.193*Math.cos(i*.785),.091,pearl);
  }
  const food=/squirrel|treeshrew|mochi|jade_hare/.test(key);
  for (const d of sides) {
    const reach=d*step*.119;
    const arm=food?[.123*d,h-.041,.251+hit*.182]:[w*d,h+.052+(glide?.106:.1*hit)-reach*.3,.144+hit*.22-reach];
    const ankle=[(glide?.338:.138)*d,glide?h-.19:.064+.106*Math.max(0,d*step),glide?-.246:reach-.013];
    if (glide) {
      const corner=[.571*d,h-.059,-.047],middle=[.318*d,h-.163,.061];
      const front=[0,h,.144],rear=[0,h-.121,-.217];
      const feather=shade(c,1.491);
      m.tri(arm,corner,middle,feather);
      m.tri(ankle,corner,middle,shade(c,1.318));
      m.quad(arm,middle,rear,front,shade(c,1.208));
      m.tri(ankle,middle,rear,feather);
      m.curve([[...arm,.047,c],[...corner,.041],[...ankle,.036]],7);
      if(key==='rainveil_colugo')for(let i=0;i<3;i++)bead(m,d*(.387+i*.054),h-.063,-.064+i*.049,.023,pearl);
    }
    m.rod(0,h+.127,.039,...arm,bear?.113:.079,c);
    m.ellipsoid(...arm,.088,.091,.081,rear,8,5);
    m.rod(.103*d,h,-.101,...ankle,bear?.115:.086,c);
    m.ellipsoid(...ankle,.106,.065,hare?.168:.112,glide?c:rear,8,4);
  }
  m.group(0,y,z,.133*Math.sin(t*2.59),()=>{
    m.ellipsoid(0,0,0,.268,.235,.214,c,12,7);
    for (const d of sides) {
      ear(m,d*.157,hare?.318:.162,-.029,-d*((key==='dawn_mochi_hare'?1.24:key==='coastal_cottontail'?.913:.394)+step*.117),.084,hare?.236:.09,.062,c);
      if(key==='jade_hare'&&d>0)badge(m,0,.136,.181,.05,gold,5);
      if (loris) {
        m.ellipsoid(d*.109,.012,.151,.123,.141,.071,pearl,8,6);
        m.ellipsoid(d*.108,.012,.162,.092,.116,.077,rear,8,6);
      }
      cheek(m,d*.16,-.064,.17,.049);
      eye(m,.106*d,.012,loris?.232:.193,loris?.063:.046,bear);
    }
    const nose=key==='nutmeg_treeshrew'?.089:0;
    m.ellipsoid(0,-.069,.199,.108,.09,.074+nose,bear?0xfdb972:trim,10,5);
    bead(m,0,-.03,.269+nose,.033,hare?rose:dark);
    for(const d of sides)m.rod(0,-.099,.269+nose,d*.043,-.076,.267+nose,.009,dark,5);
    groveHead(m,p,c);
    if (key==='jade_hare'||key==='comet_hare') m.group(0,.136,.176,0,()=>badge(m,0,0,0,.072,gold,5),1,-.412);
  },1,.011,.05*step);
}
