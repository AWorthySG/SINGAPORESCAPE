import { scaledHead } from './saurian.js';
import { predatorFace } from './masks.js';
import { lock, pearl, dark, gold, sides, shade } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';
import {drakeFlight,mantleScales} from './dragons.js';
import {vaneTip} from './vanes.js';
import {trunk,talonLeg} from './hide.js';

function muzzle(m,p,c,k,mer){
  const {hit,t,key}=p;
  const beard=key==='chimney_wyrm',comet=key==='comet_mane_drake',ink=key==='inkpool_dragon';
  const forest=key==='forest_drake',storm=key==='storm_drake',rift=key==='rift_wyvern';
  if(mer||comet||beard)for(let j=0;j<14;j++){
    const a=j*Math.PI/7,x=Math.sin(a),y=Math.cos(a);
    const tone=mer?j%2?0xf6992b:0xffbd52:comet?0xd63d73:0x472832;
    lock(m,x*.128,y*.102,-.046,x*(.173+.021*(j%2)),.178*y+.017,-.202,.073,tone,
      mer?0xffd871:comet?0xff9d67:0xb84d28);
  }
  if(mer){
    predatorFace(m,{...p,key:'tiger_cub'},c,k,0xaf5c24);
    const r=.032+.009*Math.sin(t*7);
    m.curve([[0,-.095,.219,.013,0x4faad8],[0,-.061,.283,r,0x85ecff],
      [0,-.043,.37+.037*hit,r*.77,0x77dfff],[0,-.13,.512+.224*hit,.012,0x49b7e3]],8);
    bead(m,0,-.16,.538+.226*hit,.021,0x4bbcda);
    return;
  }
  scaledHead(m,'drake',c,k,k,hit);
  for(const d of sides){
    const horn=rift?0xfc8bdd:ink?0xccb6fe:storm?0xc2e7ff:forest?0xadcd53:0xffdd83;
    const length=(rift?.337:comet?.211:.286)*(p.form?.reach??1);
    m.curve([[.084*d,.075,-.022,.05,c],[.113*d,.127,-.054,.048,k],
      [.164*d,.184,-.156,.031,horn],[.183*d,.211,-.23,.014,horn],
      [.164*d,rift?.317:.239,-length,.001,pearl]],8);
    if(forest||storm)for(let j=0;j<2;j++){
      m.sweep([[.139*d,.154,-.116,.023,horn],[d*(.177+.017*j),.206,-.103-j*.06,.017,horn],
        [d*(.16+j*.071),.294-.043*j,-.151-j*.077,.001,pearl]],6,true);
    }
    if(forest||storm||rift)for(let j=0;j<4;j++){
      const u=j*.037;
      m.sweep([[d*.107,.084-u,-.008,.042,shade(c,.774)],
        [d*.174,.079-u,-.071,.038,c],[d*.231,.101-u*1.352,-.148,.022,c],
        [d*(.257-.013*j),.161-u*1.672,-.264,.001,k]],7,true);
    }
    if(ink||comet||key==='squall_drake'){
      // Bifurcate each antler and carry the ridgeline into the temple.
      for(let j=0;j<2;j++){
        m.curve([[d*(.127+j*.031),.154+j*.044,-.095-j*.068,.026,horn],
          [d*(.166+j*.027),.203+j*.062,-.08-j*.073,.02,k],
          [d*(.218+j*.04),.217+j*.073,-.133-j*.104,.001,pearl]],7);
      }
    }
    if(beard||ink||comet){
      for(let i=0;i<3;i++)lock(m,d*(.046+i*.036),-.043,.101,
        d*(.035+.029*i),-.193+.032*i,-.074,.042,k,pearl);
      if(beard||ink)m.curve([[d*.074,-.023,.269,.011,k],[d*.153,-.059,.333,.01,pearl],
        [d*.254,-.026+.051*Math.sin(t*5),.251,.006,pearl],[d*.293,.029,.222,0,pearl]],6);
    }
    if(beard)m.curve([[d*.099,.075,-.067,.049,0x674032],[d*.207,.098,-.134,.036,dark],
      [d*.262,.176,-.132,.024,dark],[d*.192,.219,-.211,.001,pearl]],8);
  }
}
function inkDragon(m,p,c) {
  const {t,hit}=p,x=.061*Math.sin(t*3),z=.238+.26*hit;
  const path=[[-.19,.249,.081,.004,c],[-.338,.303,.174,.044],[-.422,.172,.048,.072],
    [-.326,.118,-.213,.093],[-.127,.284,-.319,.126],[.142,.343,-.231,.157],
    [.237,.571,-.133,.129],[.131,.678,-.087,.141],[-.109,.731,-.014,.113],
    [-.116,.882-.154*hit,z*.591,.148],[x,.919-.167*hit,z,.133]];
  m.curve(path,11);
  for(let i=3;i<9;i++){
    const [u,h,b,r]=path[i];
    for(const d of sides){
      const a=i%2?.024:-.03;
      vaneTip(m,[u,h,b],[u+d*r*.66,h+r*.369,b+a-.071],
        [u+d*r*1.282,h+r*1.129,b+a-.152],[.009*d,.049,.043],0x6346bc,0xbfb7fa,[d*.707,.717,0]);
    }
  }
  for(const d of sides){
    const x=.177*d,h=.497+.034*d*Math.sin(t*3.4),z=.152+.24*hit;
    m.curve([[-.093,.711,-.053,.068,c],[.143*d,.631,-.061,.053,c],
      [x,h+.047,z-.094,.042,c],[x,h,z,.052,0xb296e4]],9);
    for(let i=-1;i<=1;i++)m.curve([[x+.02*i,h,z,.021,0xffc165],
      [x+.043*i,h+.016,z+.06,.018],[x+.054*i,h-.062,z+.081,.002,pearl]],6);
  }
  m.curve(path.slice(2).map(([x,y,z,r],i)=>[x,y-.022,z+r*.753,r*.371,i%2?pearl:0xcab9fd]),8);
  for(let i=2;i<9;i++){
    const [a,b,f]=path[i];
    m.curve([[a,b,f-.073,.082,0x9889e5],[a-.1,b+.095,f-.114,.059],
      [a-.159,b+.108,f-.221,.002]],6);
  }
  m.group(x,.918-.167*hit,z,.144*Math.sin(t*2.81),()=>{
    for(const d of sides)for(let j=0;j<4;j++)m.curve([[d*.118,.151,-.053,.073,0x372671],
      [d*(.228+.011*j),.21-j*.074,-.253,.071,0x6352b6],
      [d*.354,.211-j*.087+x,-.303,.037],[d*.424,.259-j*.084,-.431,.002]],7);
    muzzle(m,p,c,0xdfceff,false);
  },1.201,.137*hit-.059);
}
export function drake(m,p) {
  const {key,hit,t,step}=p,mer=key==='merlion_whelp',ash=key==='chimney_wyrm';
  const cloud=key==='squall_drake',ink=key==='inkpool_dragon',kiln=key==='kiln_dragonet';
  const comet=key==='comet_mane_drake', airborne=cloud||comet||ink||key==='moonwake_drake';
  const forest=key==='forest_drake',storm=key==='storm_drake',rift=key==='rift_wyvern';
  const c=forest?0x438d2d:storm?0x1f74cc:rift?0x914699:mer?0xffc56b:ash?0x924026:kiln?0xd24a28:ink?0x433977:cloud?0x2474a2:comet?0xeb4c79:p.c;
  const k=forest?0xb4d644:storm?0xc7eaff:rift?0xf79adc:mer?0xffe6a8:ash?0xe4af6e:kiln?0xffc352:airborne?0xffe9b0:shade(c,1.49);
  if(ink)return inkDragon(m,p,c);
  const lift=Math.sin(t*6.2),swish=Math.sin(t*3);
  const {mane=1,reach=1}=p.form||{};
  const bulk=kiln||ash,w=mer?.219:bulk?.252:rift?.208:airborne?.169:storm?.186:.218;
  const hip=bulk?.288:forest?.386:storm?.397:airborne?.337:.341;
  const y=airborne?.203-.069*lift:.024*Math.abs(step);
  m.group(0,y,hit*.169,0,()=>{
    const tx=-.386+swish*.097,tail=mer?0x28afa5:c;
    const tip=[tx-.156,.381+swish*.094,-.416];
    m.curve([[0,.374,-.21,.116,tail],[.028,.317,-.417,.12,tail],
      [-.047,.226,-.592,.085,tail],[-.246,.187,-.712,.073,tail],
      [tx,.214,-.651,.062,tail],[tx-.087,.27,-.53,.043,tail],[...tip,mer?.024:.003,k]],11);
    if(!mer&&!ash)drakeFlight(m,p,c,k);
    if(mer||comet||cloud||storm)for(const d of sides)for(let i=0;i<3;i++){
      const colour=mer?0x66e8c8:comet?i%2?0xffcf66:0xf25488:i%2?0xa5eeff:0x6b97de;
      lock(m,...tip,d*(.071+i*.042),.254-i*.032+lift*.039,-.052+i*.028,.038,colour,k);
    }
    if(rift||key==='moonwake_drake'){
      const [x,y,z]=tip;
      for(const d of sides)vaneTip(m,[x,y-.03,z],[x+d*.061,y+.074,z-.021],
        [x+d*.081,y+.152*reach,z+.047],[.04,.011,.012],k,shade(c,.51));
    }
    if(mer){
      for(const d of sides)vaneTip(m,tip,[tx+d*.037,.455,-.503],
        [tx+d*.176,.622,-.464],[.061,.011,.051],0x68d4aa,0x268286);
    }
    m.group(0,hip,0,0,()=>{
      const skin=trunk(m,c,k,w,bulk?.219:storm?.164:airborne?.158:.186);
      mantleScales(m,p,skin,c,k);
    });
    for(const d of sides)for(const v of sides){
      if(mer&&v<0||rift&&v>0)continue;
      const q=d*v*step,z=v*.269+q*.115-.035+(airborne?-.172:0);
      const up=.059+.078*Math.max(0,q)+(airborne?.074+.033*v:0);
      talonLeg(m,d,v>0,(w+.007)*d,up,z,hip,c,k);
    }
    if(kiln||ash||storm||forest||rift) for(let i=0;i<6;i++) {
      const r=i*.117;
      const plate=ash?0x342538:kiln?i%2?0x893133:gold:k;
      const root=hip+.16-.051*r-.554*r*r;
      if(m.coarse)m.frustum(0,hip+.276-r*.454,.016-r,.114,.015,.223,plate,6);
      else m.curve([[0,root-.061,.016-r,.091,shade(plate,.721)],[0,root+.037,-.001-r,.077,plate],
        [0,root+.118,-.069-r,.033,shade(plate,1.224)],[0,root+.166*mane,-.131-r,.001,pearl]],9);
    }

    const h=(bulk?.576:storm?.734:forest?.78:mer?.622:.668)+.029*swish-hit*.152,z=.322+.204*hit;
    if(ash)for(let j=-3;j<=3;j++){
      vaneTip(m,[.011*j,h-.039,z+.047],[.053*j,h-.17+.008*j*j,z+.121],
        [.065*j,h-.297+.013*j*j,z+.103],[.061,.012,.023],0xf2c381,0x944522);
    }
    m.curve([[0,.357,.093,.142,c],[0,.447,.18,.158,c],
      [0,h-.102,z-.098,.112,c],[0,h,z,.098,c]],12);
    m.curve([[0,.268,.249,.085,k],[0,.381,.308,.104,k],
      [0,h-.093,z+.008,.079,k],[0,h,z+.032,.063,k]],10);
    m.group(0,h,z,swish*.127,()=>{
      muzzle(m,p,c,k,mer);
      if(key==='moonwake_drake')badge(m,0,.092,.109,.047,0x69fff5,5);
    },mer?1.148:1.119,hit*.133-.046);
  });
}
