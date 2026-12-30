import {throat} from '../bosses/belly.js';
import { scaledHead } from './saurian.js';
import {wyvern,flank,crown} from '../forms/wyverns.js';
import {undyed} from '../paint/palette.js';
import {whelp} from '../forms/waterCubs.js';
import { lock, pearl, dark, gold, sides, shade } from './shapes.js';
import { badge } from '../../preview-3d/models/figure.js';
import {drakeFlight,mantleScales} from './dragons.js';
import {vaneTip} from './vanes.js';
import {trunk,talonLeg} from './hide.js';

function muzzle(m,p,c,k,plan){
  const {hit,t,key}=p;
  const beard=key==='chimney_wyrm',comet=key==='comet_mane_drake',ink=key==='inkpool_dragon';
  const forest=key==='forest_drake',storm=key==='storm_drake',rift=key==='rift_wyvern';
  if(comet||beard)for(let j=0;j<14;j++){
    const a=j*Math.PI/7,x=Math.sin(a),y=Math.cos(a);
    const tone=comet?0xd63d73:0x472832;
    lock(m,x*.128,y*.102,-.046,x*(.173+.021*(j%2)),.178*y+.017,-.202,.073,tone,
      comet?0xff9d67:0xb84d28);
  }
  scaledHead(m,plan?.skull||(ink?'drakeLance':'drake'),c,k,k,hit);
  if(beard)m.group(0,-.034,.002,0,()=>{
    for(let j=-3;j<=3;j++)vaneTip(m,[.021*j,-.044,.081],[.049*j,-.139+.008*j*j,.106],
      [.063*j,-.274+.014*j*j,.087],[.054,.012,.023],0xf2c381,0x944522);
  },1,.029+.616*hit);
  for(const d of sides){
    if(forest||storm||rift){crown(m,p,plan,c,k,d);continue;}
    const horn=ink?0xccb6fe:0xffdd83;
    const length=(comet?.211:.286)*(p.form?.reach??1);
    m.curve([[.084*d,.075,-.022,.05,c],[.113*d,.127,-.054,.048,k],
      [.164*d,.184,-.156,.031,horn],[.183*d,.211,-.23,.014,horn],
      [.164*d,rift?.317:.239,-length,.001,pearl]],8);
    if(ink||comet||key==='squall_drake'){
      // Bifurcate each antler and carry the ridgeline into the temple.
      for(let j=0;j<2;j++){
        m.curve([[d*(.127+j*.031),.154+j*.044,-.095-j*.068,.026,horn],
          [d*(.166+j*.027),.203+j*.062,-.08-j*.073,.02,k],
          [d*(.218+j*.04),.217+j*.073,-.133-j*.104,.001,pearl]],7);
      }
    }
    if(key==='squall_drake'||key==='moonwake_drake'){
      const gale=key==='squall_drake',breeze=.041*Math.cos(p.t*4.612);
      const l=gale?.334:.219;
      for(let i=0;i<4;i++){
        const y=.114-i*.051;
        const x=l-.031*i;
        vaneTip(m,[d*.079,y,.013],[d*.198,y+.072,-.101],[d*x,y+.149+breeze-i*.047,-.317],
          [.021*d,.052,.036],gale?i%2?k:c:i%2?0xb0ecff:0x6dbbb6,gale?gold:pearl);
      }
      for(let j=0;j<3;j++)lock(m,d*(.087+j*.027),-.059,.037,
        d*(.069+.028*j),-.119+.03*j,-.179,.029,k,pearl);
    }
    if(beard||ink||comet){
      for(let i=0;i<3;i++)lock(m,d*(.046+i*.036),-.043,.101,
        d*(.035+.029*i),-.193+.032*i,-.074,.042,k,pearl);
      if(beard)m.curve([[d*.074,-.023,.269,.011,k],[d*.153,-.059,.333,.01,pearl],
        [d*.254,-.026+.051*Math.sin(t*5),.251,.006,pearl],[d*.293,.029,.222,0,pearl]],6);
    }
    if(beard)m.curve([[d*.099,.075,-.067,.049,0x674032],[d*.207,.098,-.134,.036,dark],
      [d*.262,.176,-.132,.024,dark],[d*.192,.219,-.211,.001,pearl]],8);
  }
}
function inkDragon(m,p,c) {
  const {t,hit}=p,x=.061*Math.sin(t*3),z=.238+.26*hit;
  const path=[[-.264,.233,.178,.009,c],[-.25,.284,.203,.034],[-.321,.329,.157,.051],[-.422,.172,.048,.072],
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
    muzzle(m,p,c,0xdfceff);
    undyed(m,()=>{
      for(const d of sides){
        const wave=.031*Math.sin(t*5.416+d);
        m.curve([[d*.081,.108,-.073,.047,0xcc7947],[d*.128,.201,-.119,.036,0xffac36],
          [d*.114,.287,-.221,.026,0xffca57],[d*.171,.316,-.348,.021,0xffe79a],
          [d*.191,.429,-.378,.002,pearl]],8);
        for(let j=0;j<2;j++)m.sweep([[d*.121,.239+.051*j,-.176-.056*j,.023,gold],
          [d*(.067+.109*j),.314+.043*j,-.203-.046*j,.019,0xffd257],
          [d*(.082+.161*j),.372+.048*j,-.242-.073*j,.002,pearl]],6,true);
        m.curve([[.073*d,-.027,.312,.012,pearl],[.197*d,-.077,.394,.011,0xc593e9],
          [.303*d,-.017+wave,.34,.008,pearl],[.391*d,-.062,.263,.007,0xbd73d9],
          [.428*d,-.189+wave,.367,.005,pearl],[.362*d,-.218+wave,.42,.001,pearl]],6);
      }
    });
  },1.201,.137*hit-.059);
}
export function drake(m,p) {
  const {key,hit,t,step}=p,ash=key==='chimney_wyrm';
  if(key==='merlion_whelp')return whelp(m,p);
  const cloud=key==='squall_drake',ink=key==='inkpool_dragon',kiln=key==='kiln_dragonet';
  const comet=key==='comet_mane_drake', airborne=cloud||comet||ink||key==='moonwake_drake';
  const forest=key==='forest_drake',storm=key==='storm_drake',rift=key==='rift_wyvern';
  const c=forest?0x438d2d:storm?0x1f74cc:rift?0x914699:ash?0x924026:kiln?0xd24a28:ink?0x433977:cloud?0x2474a2:comet?0xeb4c79:p.c;
  const k=forest?0xb4d644:storm?0xc7eaff:rift?0xf79adc:ash?0xe4af6e:kiln?0xffc352:airborne?0xffe9b0:shade(c,1.49);
  if(ink)return inkDragon(m,p,c);
  const plan=wyvern(p);
  const lift=Math.sin(plan.beat),swish=Math.sin(t*3+plan.phase);
  const {mane=1,reach=1}=p.form||{};
  const bulk=kiln||ash,w=bulk?.252:rift?.208:airborne?.169:storm?.186:.218;
  const hip=bulk?.288:forest?.386:storm?.397:airborne?.337:.341;
  const y=airborne?.203-.069*lift:.024*Math.abs(step);
  m.group(0,y,hit*.169,.26*plan.turn*(1-hit),()=>{
    const tip=flank(m,p,plan,hip,c,k);
    if(!ash)drakeFlight(m,p,c,k,plan);
    if(comet||cloud||storm)for(const d of sides)for(let i=0;i<3;i++){
      const colour=comet?i%2?0xffcf66:0xf25488:i%2?0xa5eeff:0x6b97de;
      lock(m,...tip,d*(.071+i*.042),.254-i*.032+lift*.039,-.052+i*.028,.038,colour,k);
    }
    if(key==='moonwake_drake'){
      const [x,y,z]=tip;
      for(const d of sides)vaneTip(m,[x,y-.03,z],[x+d*.061,y+.074,z-.021],
        [x+d*.081,y+.152*reach,z+.047],[.04,.011,.012],k,shade(c,.51));
    }
    m.group(0,hip,0,0,()=>{
      const skin=trunk(m,c,k,w,bulk?.219:storm?.164:airborne?.158:.186);
      mantleScales(m,p,skin,c,k);
    });
    for(const d of sides)for(const v of sides){
      if(rift&&v>0)continue;
      const q=d*v*step,z=v*.269+q*.115-.035+(airborne?-.172:rift?.207:0)+.052*d*plan.turn;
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

    const h=(bulk?.576:storm?.734:forest?.78:.668)+plan.neck+.039*swish-hit*.123,z=.356+.204*hit;
    // A single neck from the collar bones to the jaw. The breast
    // plates now follow the same bend as the scales during a lunge.
    const rise=h-.246;
    throat(m,[[0,.246,.15,.159,c],[0,.246+.193*rise,.186,.193,c],
      [0,.246+.403*rise,.213+.046*hit,.166,c],
      [0,.246+.663*rise,z-.116,.136,c],[0,.246+.857*rise,z-.069,.113,c],
      [0,h,z-.012,.124,c]],forest?0xf4d471:k);
    m.group(0,h,z,swish*.127,()=>{
      muzzle(m,p,c,k,plan);
      if(key==='moonwake_drake'){
        badge(m,0,.104,.109,.039,0x69fff5,5);
        for(const d of sides)m.curve([[.082*d,.096,-.006,.028,0xf9eaff],
          [.172*d,.24,-.045,.031,0xb5f8fa],[.143*d,.369,-.131,.018,0x75dbe4],
          [.074*d,.411,-.182,.002,pearl]],8);
      }
    },1.124-.085*plan.turn,hit*.133-.031-.063*plan.turn);
  });
}
