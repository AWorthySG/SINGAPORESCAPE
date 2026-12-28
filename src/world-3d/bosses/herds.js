import { pelage,pinna } from '../../preview-3d/models/pelage.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {haunch,hoof as splitHoof,ruff} from '../creatures/detail.js';
import {joint,sides,shade,gold,gleam,gem,badge,brass,cream,red,teal,ice,slate,dark,pearl,bell,bead,blossom} from './forms.js';
import {antlers,bullHorns} from './antlers.js';
import {earOfCorn} from './hare.js';
import {kingFace,kingHide,kingTusks} from './boarKing.js';
import {sculpture,coronet,gaze,blush,tuft,tau,ink,rouge} from './finish.js';
const amber=0xe8933c,straw=0xfbc049,honey=0xda8532,mahogany=0x632e24,acorn=0x8f502c;
const mineral=0x4b3c52,horn=0xffeab8,forest=0x5e8c30,flax=0xf3e49a;
const groups={
  boar_king:{boar:1,king:1},granite_tusker:{boar:1,rock:1},sorghum_tusk:{boar:1,wheat:1},
  coney_behemoth:{bull:1,grass:1},kranji_buffalo_king:{bull:1},
  sunwheel_stag:{deer:1,sun:1},meranti_monarch:{deer:1,tree:1},
  parade_aurora:{deer:1,festival:1},rain_tree_stag:{deer:1,rain:1},
};

function hoofLeg(m,p,s,d,k,hip,y,chip){
  const front=k>0;
  const w=s.deer?.072:s.bull?.113:.102;
  const index=p.step*k*d;
  const rear=s.rain&&d===-1&&front;
  const lift=Math.max(0,index)*.118+(front&&d<0?p.prep*.126:0)+(rear?.113:0);
  const x=hip+d*.047;
  const z=k*.25+.138*index+(front?p.drive*.192:0)+(rear?.084:0);
  haunch(m,hip,y,.208*k-.05,x,lift+.34*w,z,w,p.c,front,d,!s.deer);
  m.group(x,lift,z,.084*d,()=>{
    const c=chip?ink:s.festival?0x222149:s.deer?mahogany:dark;
    splitHoof(m,0,0,0,w,c);
    if(s.festival||s.sun) {
      m.frustum(0,.091,0,w*1.074,w*1.058,.041,s.festival?teal:brass,10);
      m.frustum(0,.116,0,w*1.118,w*1.107,.014,gold,10);
    }
  },chip?.819:1,front?-.194*p.prep:.054*index);
}
function quartz(m,x,y,z,r,tilt){
  m.group(x,y,z,0,()=>{
    m.frustum(0,.079,0,.1,.067,.158,0x587992,6);
    m.frustum(0,.138,0,.082,.074,.13,0x20b3cd,6);
    m.frustum(0,.239,0,.075,0,.072,ice,6);
    m.rod(.059,.118,.026,.043,.198,.059,.008,cream,4);
  },r,-.511,tilt);
}
function hide(m,p,s,chip){
  if(s.king)return kingHide(m,p,chip);
  const {c,k}=p;
  const w=s.deer?.283:s.bull?.339:.321;
  const h=s.deer?.257:s.bull?.331:.298;
  m.ellipsoid(0,0,-.044,w,h,.424,chip?shade(c,.821):c,16,9);
  m.ellipsoid(0,.025,.081,w*1.035,h*1.014,.302,c,13,8);
  if(!s.rock)for(const d of sides){
    m.group(0,0,-.044,0,()=>{
      pelage(m,[w,h,.424],1.06*d,2.861*d,.648,.633,.183*d,c,shade(c,1.142),12);
      if(!chip)pelage(m,[w,h,.424],1.445*d,2.964*d,.188,.583,.169*d,shade(c,.876),c,12);
    });
  }
  if(!s.rock&&!s.deer)for(const d of sides){
    ruff(m,w*.917*d,.102,.016,1.471*d,-d*.372,.153,.165,c,shade(c,1.088),6);
    ruff(m,w*.828*d,.073,-.235,1.961*d,-d*.343,.106,.161,c,shade(c,1.094),4);
  }
  if(s.rock) {
    for(let i=-1;i<=1;i++)for(let j=-2;j<=1;j++){
      if(chip&&i===1)continue;
      const z=.139*j-.026,x=.219*i,y=.189-.092*Math.abs(i)-.018*j*j;
      m.ellipsoid(x,y,z,.153,.17,.139,j%2?slate:mineral,8,4);
      if(!i)quartz(m,x,y+.133,z,1.206-.138*Math.abs(j),.28*Math.sin(3*j));
      else if(!m.coarse)m.rod(x+.104*i,y-.112,z+.118,x+.148*i,y+.017,z+.031,.01,ice,5);
    }
  }
  if(!chip&&s.festival)for(const d of sides)for(let i=0;i<4;i++){
    const hue=[0x5d52b1,0x4390d7,0x229fbb,0x59d699][i];
    m.curve([[d*.167,.197-i*.011,.079,.042,hue],[d*(.279-.031*i),.128-.023*i,-.139,.059,hue],
      [d*(.326-.037*i),.095-.039*i,-.319,.045,hue],[d*.282,.188-i*.036,-.574,.014,hue],
      [d*.217,.254-i*.047,-.621,.002,cream]],8);
  }
  if(s.wheat||s.grass){
    for(let i=-3;i<=2;i++){
      const z=.131*i,h=.242-.01*i*i;
      if(chip&&i>0)continue;
      m.curve([[0,h-.11,z,.137,c],[0,h+.029,z-.041,.116,s.grass?acorn:k],
        [.02,h+.098,z-.079,.078,s.grass?amber:k],[.014,h+.1,z-.189,.017,s.wheat?straw:mahogany],
        [.021,h+.071,z-.22,.001,s.wheat?gleam:mahogany]],9);
    }
  }
  for(const d of sides){
    if(s.bull&&!chip)for(let j=0;j<4;j++){
      m.curve([[.182*d,.216,.129-.087*j,.042,c],[.291*d,.176,.14-.087*j,.06,s.grass?acorn:0x443537],
        [.337*d,.097,.131-.087*j,.029,s.grass?amber:0x765445],[.369*d,.044,.061-.087*j,.003,straw]],7);
    }
    if(s.bull)for(let i=0;i<3;i++)for(let j=-1;j<2;j++){
      const x=d*(.264-.051*i+.066*(j===0)),y=.073*i-.031,z=.16*j-.068;
      if(s.grass){
        if(chip&&i>0&&d===1)continue;
        m.curve([[x*.8,y+.119,z,.078,c],[x,y+.041,z,.072,k],
          [x*1.063,y-.059,z-.036,.051,amber],[x,y-.119,z-.116,.003,acorn]],7);
      }else m.ellipsoid(x,y,z,.037,.052,.079,i%2?brass:k,7,4);
    }
    if(s.deer){
      const spot=s.rain?flax:s.festival?ice:horn;
      for(let i=-1;i<=2;i++){
        const y=.053+.051*(i%2);
        m.ellipsoid(d*(.246-.019*Math.abs(i)),y,-.107*i,.017,.041,.031,spot,7,4);
      }
      if(s.rain&&!chip)for(let j=0;j<3;j++) {
        const z=.11-j*.153;
        m.curve([[.196*d,-.113,z,.018,flax],[.249*d,-.034,z-.021,.016,flax],
          [.226*d,.078,z,.013,cream],[.164*d,.176,z+.044,.008,cream]],6);
      }
    }
  }
}
function tail(m,p,s,y){
  const sweep=.126*Math.sin(p.t*3.36);
  if(s.festival){
    for(let i=0;i<4;i++){
      const z=-.387-i*.025;
      m.curve([[0,y+.069,z,.082,0x4c46b3],[-.071,y+.133-i*.034,-.492,.094,[teal,ice,0x6345bb,0xe580e9][i]],
        [-.173+sweep,y+.138-i*.044,-.632,.062,0x495bb5],[-.242+sweep,y+.211-i*.061,-.777,.009,ice]],9);
    }
    badge(m,-.19+sweep,y+.15,-.566,.071,gleam);
  }else if(s.bull){
    m.curve([[0,y+.14,-.349,.037,p.c],[-.108,y-.056,-.443,.029,acorn],[-.254,y-.074,-.515,.025,mahogany],
      [-.346,y+.024,-.541,.023,mahogany],[-.311+sweep,y+.104,-.467,.022,brass]],8);
    tuft(m,-.311+sweep,y+.104,-.467,.571,1,s.grass?acorn:mahogany,s.grass?amber:honey,.678);
  }else if(s.deer)m.curve([[0,y+.007,-.394,.071,p.c],[0,y+.076,-.461,.061,cream],
    [.031+sweep*.317,y+.184,-.473,.001,p.c]],9);
  else m.curve([[0,y,-.395,.042,p.c],[-.049,y+.069,-.523,.036,p.c],
    [-.063,y+.136,-.564,.031,p.k],[sweep*.34,y+.199,-.55,.006,mahogany]],8);
}

function cheeks(m,p,s){
  if(s.king)return kingFace(m,p);
  const {c,k}=p;
  const w=s.deer?.253:.302;
  const under=s.deer?cream:s.rock?slate:s.grass?acorn:c;
  m.lathe([[-.239,0,0,under,.086],[-.218,.15,.128,under,.069],[-.147,w*.92,.213,under,.051],
    [-.022,w,.263,c,.031],[.098,w*.892,.22,c,.018],[.18,w*.583,.151,c,.017],
    [.229,.086,.081,c],[.243,0,0]],17,true);
  for(const d of sides){
    if(!m.coarse)m.group(d*w*.769,.143,-.035,.399*d,()=>{
      pinna(m,d,s.deer?.062:.086,s.deer?.116:.091,k,0xf49482,s.deer?.949:.738);
    },1,-.22,-d*(s.deer?.892:s.bull?1.392:.741));
    else m.group(d*(w*.713),.099,-.032,.36*d,()=>{
      const ear=s.deer?.168:.139;
      m.sweep([[0,0,0,.044,c],[0,.069,.004,.086,k],[0,ear,-.021,.043,c],[.02*d,ear+.027,-.03,.003,horn]],9);
      m.ellipsoid(0,.086,.047,.051,.071,.024,0xf59383,9,5);
    },1,-.18,-d*(s.deer?.989:s.bull?1.974:.688));
    const x=d*(s.deer?.11:.137);
    gaze(m,x,s.rock?.021:.011,s.rock?.267:.251,s.deer?.039:.041,s.festival?0:1.133,s.festival?0x387190:s.rock?0x7d2734:ink,.519);
    if(!s.rock){
      ruff(m,w*.922*d,-.021,.114,d*1.223,.287*d,.092,s.deer?.102:.147,c,shade(c,1.158),5);
      if(!s.deer)ruff(m,w*.702*d,-.117,.174,d*.892,.417*d,.09,.096,c,k,4);
    }
    if(!s.grass&&!s.rock)blush(m,d*(w*.717),-.051,.217,.052,.734);
    if(s.rock){
      for(let i=0;i<3;i++)m.group(.082*d+i*.066*d,.183-.043*i,.116-i*.021,0,()=>{
        m.sweep([[0,-.083,0,.061,mineral],[0,.039,.019,.101,slate],[0,.133,0,.061,0x826f73],
          [d*.052,.169,-.033,.002,mineral]],6);
      },1,-.439,d*.276);
    }else if(s.grass){
      for(let i=0;i<4;i++){
        const x=d*(.063+i*.059);
        m.curve([[x,.141-i*.027,.074,.071,mahogany],[x+.027*d,.1-i*.036,.189,.073,acorn],
          [x+.036*d,.074-i*.046,.232-i*.022,.041,honey],[x+.017*d,.047-i*.056,.238-i*.026,.002,acorn]],8);
      }
    }else if(s.deer||s.wheat){
      m.curve([[d*.041,.194,.093,.036,s.festival?0x69c9fc:shade(c,.761)],
        [d*.081,.126,.187,.029,s.rain?flax:k],[d*.044,.074,.251,.002,s.festival?cream:shade(c,.673)]],7);
    }
  }
  if(s.rock)quartz(m,0,.191,0,.771,.066);
  if(s.wheat||s.bull)m.group(0,.233,.043,0,()=>coronet(m,s.bull?.109:.158,s.wheat?ice:red),1,.117);
}
function nose(m,p,s,chip){
  if(s.deer){
    m.ellipsoid(0,-.076,.21,.124,.091,.117,cream,12,7);
    m.ellipsoid(0,-.034,.316,.029,.024,.018,dark,10,6);
    for(const d of sides)m.curve([[0,-.054,.33,.006,dark],[d*.024,-.069,.328,.009,dark],[d*.049,-.052,.313,.004,dark]],6);
    return;
  }
  const skin=s.boar?(chip?acorn:s.rock?0xe58478:0xff8b9c):shade(p.c,1.291);
  if(s.bull&&p.drive>.02){
    m.ellipsoid(0,-.152,.284,.119,.039+.05*p.drive,.068,ink,11,7);
    m.ellipsoid(0,-.211,.279,.091,.032,.031,rouge,9,6);
  }
  m.ellipsoid(0,-.082,.236,.198,.139,.108,s.wheat?cream:shade(p.c,1.312),13,8);
  // Flared cartilage, recessed nostrils and a wet rim instead of a globe.
  surface(m,finish.skin,()=>m.group(0,-.071,.277,0,()=>{
    m.lathe([[-.069,0,0,shade(skin,.687)],[-.054,.114,.076,shade(skin,.827)],
      [.024,.151,.109,skin],[.077,.142,.105,skin],[.098,.139,.103,shade(skin,1.12)],
      [.113,.132,.094,skin],[.115,.099,.073,shade(skin,.873)],[.11,0,0]],24,true,true);
  },1,Math.PI*.5));
  for(const d of sides){
    m.group(.055*d,-.067,.391,.223*d,()=>{
      if(!m.coarse)surface(m,finish.wet,()=>m.group(0,0,0,0,()=>{
        m.lathe([[-.014,.038,.054,shade(skin,.86)],[.004,.036,.051,shade(skin,1.217)],
          [.013,.029,.044,shade(skin,.784)],[.006,.023,.039,ink],[.003,0,0]],14,true);
      },1,Math.PI*.5));
      m.ellipsoid(0,-.002,0,.031,.047,.013,shade(skin,.77),10,6);
      m.ellipsoid(0,.001,.007,.019,.036,.012,chip?mahogany:ink,10,6);
    },1,.028,-.244*d);
    m.ellipsoid(.052*d,-.031,.388 ,.012,.009,.004,cream,5,3);
    if(s.grass&&p.drive>.084&&!chip) {
      const u=p.drive;
      for(let j=0;j<4;j++){
        m.ellipsoid(d*(.043+u*.132+j*.036),-.081+j*.039*(j%2?1:-.311),.407+.206*u+.039*j,
          .073*u,.048*u,.077*u,cream,8,5);
      }
    }
  }
}
function horns(m,p,s,chip){
  if(s.king)return kingTusks(m,chip);
  for(const d of sides){
    const r=s.rock?ice:horn;
    const path=[[d*.121,-.146,.189,.076,brass],[d*.177,-.161,.28,.068,r],
      [d*.216,-.103,.332,.047,cream],[d*.214,.006,.361,.029,r],[d*.17,.049,.397,.002,cream]];
    if(chip&&d>0)path.splice(2);
    surface(m,finish.horn,()=>m.curve(path,s.rock?8:13));
    if(chip&&d>0)m.ellipsoid(...path[1].slice(0,3),.064,.062,.04,0x905740,8,5);
    else if(!m.coarse)m.curve([[.186*d,-.167,.339,.009,brass],[.221*d,-.127,.371,.012,horn],
      [.228*d,-.046,.381,.006,cream],[.207*d,.021,.388,.001,horn]],5);
  }
}
function collar(m,s,y,z){
  for(const d of sides){
    m.curve([[.209*d,y+.033,z-.132,.038,brass],[.19*d,y-.017,z+.024,.029,gold],
      [0,y-.082,z+.164,.024,gleam]],7);
    if(s.bull&&!s.grass)for(let i=0;i<5;i++){
      m.group(.188*d-i*.022*d,y+.028-i*.019,z-.047+i*.041,0,()=>{
        m.curve([[0,0,0,.013,brass],[d*.039,-.018,.017,.026,gold],[d*.046,-.062,.037,.003,straw]],6);
      });
    }
  }
  if(s.bull)bell(m,0,y-.183,z+.131,.078,gold);
  else gem(m,0,y-.093,z+.163,.077,s.rain?forest:ice);
}
export function hoof(m,p) {
  const s=groups[p.key],rhythm=p.step;
  const y=(s.deer?.432:s.rock?.375:s.king?.347:.39)+.04*Math.abs(rhythm)+.01*p.beat;
  const lean=p.drive*(s.bull?.174:.133)-.06*p.prep;
  const velocity=p.prep*.069+p.drive*.027;
  for(const d of sides)for(const k of sides){
    const x=d*(s.deer?.158:.174);
    const draw=chip=>hoofLeg(m,p,s,d,k,x,y,chip);
    if(s.deer&&k===1)joint(m,p,1,x,.119,.303,.098,draw);
    else if(s.bull&&k===-1)joint(m,p,2,x,.119,-.228,.109,draw);
    else draw(false);
  }
  tail(m,p,s,y);
  joint(m,p,0,.202,y+.149,-.089,.191,chip=>{
    m.group(0,y,lean*.49,0,()=>sculpture(m,p.key+'/body/'+p.c+'/'+chip,q=>hide(q,p,s,chip)),1,.063*velocity);
  });
  const high=y+(s.deer?.223:s.bull?.154:.117)-velocity;
  const front=.207+lean;
  m.curve([[0,y-.067,.038,.189,p.c],[0,y+.113,.159,.191,p.c],[0,high,front,.19,p.c]],11);
  if(p.art==='lair_kranji_buffalo_king'){
    for(const d of sides){
      for(let j=0;j<5;j++) {
        const u=j*.051;
        m.curve([[.206*d,high-.129,front-u,.044,brass],
          [.298*d,high-.164,front-u,.051,gold],[.324*d,high-.255-.037*p.beat,front-u,.003,gleam]],7);
      }
    }
    m.group(0,high-.278,front+.272,0,()=>bell(m,0,-.113,0,.084,gold),1,-.121,.234*p.step);
  }
  if(s.deer||s.bull||s.wheat)collar(m,s,high-.136,front);
  const tilt=p.prep*(s.deer?.149:.318)-p.drive*(s.bull?.166:.244);
  m.group(0,high,front,.088*rhythm-.091*p.drive,()=>{
    sculpture(m,p.key+'/face/'+p.c,q=>cheeks(q,p,s));
    const target=chip=>nose(m,p,s,chip);
    if(s.boar&&!s.wheat)joint(m,p,2,0,-.051,.35,.131,target);
    else if(s.grass)joint(m,p,1,0,-.104,.341,.134,target);
    else target(false);
    if(s.deer)joint(m,p,2,.228,.366,-.1,.233,chip=>antlers(m,p,s,chip));
    else if(s.bull){
      if(p.art==='lair_kranji_buffalo_king'&&!p.maim)for(const d of sides){
        m.curve([[.172*d,.109,.012,.072,0x996121],[.31*d,.131,.027,.083,0xf8b728],
          [.433*d,.249,.086,.064,gold],[.401*d,.376,.103,.019,gleam],
          [.312*d,.38,.141,.002,cream]],10);
      }
      const horns=chip=>sculpture(m,p.key+'/horns/'+chip,q=>bullHorns(q,p,s.grass,chip));
      if(s.grass)horns(p.arm);
      else joint(m,p,1,.433,.151,.024,.154,horns);
    }else{
      joint(m,p,1,.201,-.059,.341,.136,chip=>horns(m,p,s,chip));
      if(s.wheat)joint(m,p,2,.249,.133,0,.131,chip=>{
        for(const d of sides)for(let j=0;j<(chip?1:4);j++){
          earOfCorn(m,d*.248,.018,-.094+.032*j,-d*(.236+.188*j),.914+.076*j,d*.276);
        }
      });
    }
  },s.deer?1.147:1,tilt+.042*p.beat,-.039*rhythm);
}
