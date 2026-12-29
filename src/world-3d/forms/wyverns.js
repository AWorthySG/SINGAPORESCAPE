import {sides,gold,shade,pearl} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {bead} from '../../preview-3d/models/figure.js';

// Wing bones, brow and skull are authored together. The fold is an
// angle at the shoulder, not a world-axis stretch of the animal.
const green=[
  // skull • span • fold • billow • fingers • tine height/width • branches • neck • tail
  ['Briar',1.14,.39,.323,4,.174,.202,1,.023,.497],
  ['Pup',.86,.83,.426,3,.062,.089,0,-.103,.256],
  ['Lance',1.02,.14,.476,5,.241,.123,2,.053,.687],
  ['Oak',.87,.67,.162,4,.126,.266,3,-.094,.392],
  ['Oak',1.18,.24,.319,5,.271,.334,3,.114,.519],
  ['Briar',1.31,.059,.503,6,.332,.164,2,.028,.916],
  null,
  ['Sky',1.241,.737,.397,5,.314,.185,4,.164,.635],
  ['Oak',.936,.294,.24,6,.186,.353,3,-.037,.412],
  ['Lance',1.152,.608,.53,4,.339,.169,1,.106,.687],
  ['Briar',1.387,.163,.236,7,.157,.359,4,.055,.836],
  ['Thunder',1.221,.742,.349,6,.354,.324,5,.134,.914]
];
const coastal=[
  ['Lance',1.034,.327,.417,5,.152,.189,2,.036,.647],
  ['Thunder',1.19,.112,.467,6,.221,.248,3,.019,.567],
  ['Sky',.943,.849,.481,5,.31,.138,3,.141,.781]
];
const fissure=[
  ['Rift',1.187,.152,.317,5,.244,.217,0,.014,.48],
  ['Oak',1.041,.641,.241,5,.198,.292,1,-.059,.37],
  ['Briar',1.436,.267,.516,6,.324,.153,2,.132,.67]
];
const special={
  chimney_wyrm:['Coal',0,0,0,0,.149,.411,0,.078,.431],
  kiln_dragonet:['Pup',.978,.496,.421,3,.147,.153,0,-.036,.297],
  moonwake_drake:['Pearl',1.246,.24,.23,4,.244,.157,0,.083,.702],
  squall_drake:['Sky',1.23,.354,.236,4,.141,.328,3,.084,.609],
  comet_mane_drake:['Pearl',1.077,.588,.437,5,.218,.331,2,.057,.683],
};
export function wyvern(p){
  const {rank=0,habitat,stage}=p.form||{};
  const {key}=p;
  const field=!!habitat,storm=key==='storm_drake',rift=key==='rift_wyvern',forest=key==='forest_drake';
  const row=stage==='elder'?1:stage==='ancient'?2:0;
  const preset=special[key]||(storm?coastal[row]:rift?fissure[row]:green[rank])||green[0];
  const [skull,length,fold,camber,n,h,w,branches,neck,tail]=preset;
  const phase=rank*2.108+(field?2.681:0)+(rift?1.284:storm?-.56:0);
  const beat=p.t*(6.218-.582*length)+phase;
  return {skull:'drake'+skull,rank,field,storm,rift,forest,phase,beat,
    length:length*(field?(rank%2?.971:1.151):1),
    fold:field?.676-.762*fold:fold,camber:field?.766-camber:camber,
    n:n+(field?1:0),branches:branches+(field?1:0),
    h:field?w*.841+.032:h,w:field?h*.959+.076:w,
    neck:neck+(field?.051*Math.cos(phase):0),tail,turn:(field?-1:1)*Math.cos(phase*1.213)};
}
export function crown(m,p,plan,c,k,d){
  const {field,rift,storm,forest,h,w,branches,rank}=plan;
  const tooth=rift?0xf18ed5:storm?0xbbe9ff:forest?0xc1d553:gold;
  // Growing from paired sockets, with the side branches attached at
  // the same parameter on the horn instead of at a fixed head offset.
  const antler=t=>[d*(.079+w*t*(1-.171*t)),.091+h*(t+.117*Math.sin(t*3.141)),
    -.021-t*t*(field?.326:.274)+.044*Math.sin(t*5.422)];
  m.curve([...[0,.19,.391,.661,.878].map((t,i)=>[...antler(t),
    .051-.041*t,i===0?c:i===1?k:tooth]),[...antler(1),.002,pearl]],8);
  for(let j=0;j<branches;j++){
    const t=.243+.597*j/branches,[x,y,z]=antler(t);
    const l=(.166-.053*t)*(j%2?.781:1);
    const tip=[x+d*l*(j%2?-.236:.663),y+l,z+.066-j*.025];
    m.curve([[x,y,z,.023,shade(tooth,.826)],[x+.031*d,y+.086,z+.046,.017,tooth],[...tip,.002,pearl]],6);
    if(forest&&rank>=4&&j%2===0){
      vaneTip(m,[x,y,z],[x+.087*d,y+.062,z+.016],[x+.132*d,y+.113,z-.029],
        [.019*d,-.029,.027],c,k);
    }
  }
  const n=storm?4:rift?3:rank===1?2:3+branches%3;
  for(let j=0;j<n;j++){
    const u=j/(n-1);
    const len=(rift?.213:storm?.187:.149)*(.769+.584*Math.sin(Math.PI*u));
    const fall=.219-.416*u;
    const bend=field?.038*Math.sin(u*4.178):0;
    const start=[.101*d,.091-u*.149,-.009],mid=[d*(.179+len*.109),.039+fall*.377,-.124];
    const tip=[d*(.122+len+fall*.149),fall+bend,-.132-len];
    m.curve([[...start,.042,shade(c,.814)],[...mid,.044,c],
      [(mid[0]+tip[0])*.5,(mid[1]+tip[1])*.5,tip[2]+.07,.027,c],[...tip,.001,k]],7);
    if(rift||storm||field){
      vaneTip(m,start,mid,tip,[.026*d,.053,.02],k,tooth,[d*.731,.11,.669]);
    }
  }
  if(forest&&rank>=7){
    const x=.237*d,z=-.084;
    m.curve([[d*.112,-.048,.038,.028,k],[x,-.124,z,.019,tooth],
      [.263*d,-.178,z+.053,.012,k],[.207*d,-.231,z+.077,.001,tooth]],6);
    if(rank===11)bead(m,.248*d,-.189,z+.059,.026,gold);
  }
}
export function flank(m,p,plan,hip,c,k){
  const {turn,tail,phase,forest,rift,field,rank}=plan;
  const swish=Math.sin(p.t*3.621+phase),d=turn>0?-1:1;
  const tx=d*(tail+.109*swish);
  const end=[tx,.287+.261*tail+swish*.118,-.316+.117*turn];
  const shape=[[0,hip-.021,-.228,.126,c],[d*.041,hip-.031,-.382,.121,c],
    [tx*.246,.262,-.597,.084,c],[tx*.511,.193,-.679,.066,c],
    [tx*.743,.211,-.616,.054,c],[tx*.883,.27,-.53,.031,c],[...end,.012,k]];
  m.curve(shape,11);
  if(forest||rift){
    const [x,y,z]=end;
    const n=field?3:rank<3?1:2;
    for(let i=0;i<n;i++){
      const a=i-(n-1)/2;
      const l=.116+tail*.163;
      vaneTip(m,[x,y-.018,z],[x+d*l*.513,y+l*.452,z+.062*a],
        [x+d*l*(.729+a*.541),y+l*(1-.341*a),z+.104*a],
        [.073*d,-.039,.032],i%2?c:k,shade(k,.649));
    }
    for(let i=2;i<6;i++){
      const [x,y,z,r]=shape[i];
      m.sweep([[x,y,z,r*.619,c],[x+.023*d,y+r*1.193,z-.038,r*.412,k],
        [x+.071*d,y+r*2.393,z-.089,.002,k]],6,true);
    }
  }
  return end;
}
