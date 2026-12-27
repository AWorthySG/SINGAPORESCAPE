import {joint,shade,gem,bead,sides,gold,brass,gleam,cream,red,pink,teal,ice,blossom} from './forms.js';
import {crown,lance,frill} from '../../preview-3d/models/groves/foliage.js';
import {tau,sculpture,ink} from './finish.js';
const lime=[0x334814,0x426617,0x6d9220,0xaac926,0xe6ee4a];
const summer=[0x1a4622,0x287033,0x528929,0x8db929,0xd6d936];
const deep=[0x153636,0x174b36,0x376626,0x64942e,0x95c83a];
const fall=[0x374126,0x537622,0x93b337,0xcbd64c,0xfbd644];

function clump(m,p,s,x,y,z,w,j){
  const g=s.hive||s.fig?lime:s.oak?deep:s.banyan?fall:summer;
  m.group(x,y,z,0,()=>{
    crown(m,g,w,.644*w,j,!!m.coarse);
    if(!m.coarse){
      for(let i=0;i<5;i++){
        const a=i*1.256+j;
        m.group(.617*w*Math.sin(a),.028*w,.634*w*Math.cos(a),a,()=>{
          crown(m,g,w*.481,w*.413,j+i,true);
          lance(m,w*.262,w*.267,w*.699,-w*.136,g[2],g[3]);
        });
      }
      m.group(0,w*.414,0,0,()=>frill(m,g,.788*w,7,.081,j*.149,true));
    }
    if(s.tembusu){
      blossom(m,-w*.283,.076*w,w*.956,.467*w,cream,gold);
      if(j%2===0)blossom(m,.48*w,.387*w,.711*w,.331*w,cream,gold);
    }
    if(s.fig)for(let i=-1;i<=1;i++) {
      const Y=-.112+.024*i*i,X=i*.051,Z=w*.723;
      m.rod(.02,.043,Z*.876,X,Y,Z,.007,0x834e23,5);
      m.ellipsoid(X,Y,Z,.031,.046,.036,i===0?0xe92736:0xb31a44,9,5);
      if(!m.coarse)bead(m,X-.005,Y+.014,Z+.032,.009,pink);
    }
  });
}
function lattice(m,chip){
  const plum=0x942f68;
  m.lathe([[-.073,.161,.161,plum],[.065,.212,.212,0xc53b7c],[.158,.283,.283,pink],[.231,.379,.379,0xf69ac1],
    [.33,.489,.489,plum],[.344,.481,.481,0xf281aa],[.208,.267,.267,plum],[.156,0,0]],20,true);
  for(let j=0;j<18;j++){
    const a=j*tau/18;
    if(chip&&j%3===1)continue;
    m.group(0,0,0,a,()=>{
      m.curve([[0,-.036,.153,.019,plum],[0,.117,.26,.022,plum],[0,.231,.397,.014,plum],[0,.327,.482,.011,plum]],6);
      m.curve([[-.081,.316,.47,.022,plum],[0,.366,.497,.024,0xd93a89],[.081,.316,.47,.018,plum]],7);
      m.ellipsoid(0,.306,.468,.081,.082,.048,j%2?pink:0xf997d0,9,6);
      m.ellipsoid(0,.229,.386,.066,.061,.047,j%2?0xc73d84:0xe56199,8,5);
      if(!m.coarse)m.ellipsoid(0,.323,.499,.025,.017,.006,cream,7,4);
      if(j%2===0)m.curve([[0,.171,.156,.022,plum],[0,.317,.262,.021,pink],[0,.394,.308,.019,0xd03579]],6);
    });
  }
  m.frustum(0,.247,0,.218,.198,.021,0x783a79,14);
  gem(m,0,.251,.067,.068,ice);
}
function antlers(m,p,s){
  const {c}=p;
  for(const d of sides)for(let j=0;j<3;j++){
    const x=d*(.104+j*.102),h=.343-.061*j;
    const b=s.ghost?0x562248:0xae5523;
    m.curve([[0,-.117,0,.091,c],[d*.113,.033,-.019,.076,c],[x,.128,-.067,.049,b],
      [x-.061*d,.211,-.093,.042,b],[x+.044*d,h,-.061,.021,b]],9);
    m.curve([[x,.114,-.071,.041,c],[x+.076*d,.162,-.06,.029,b],[x+.166*d,.169,-.086,.021,b],
      [x+.203*d,.247,.034,.014,c]],7);
    for(const i of [0,1]){
      const X=i?x+.19*d:x+.041*d,y=i?.239:h;
      m.group(X,y,i?.018:-.061,0,()=>frill(m,s.ghost?deep:lime,i?.137:.154,5,.246,d*j+i,true));
    }
  }
}
function canopy(m,p,s,chip){
  const {c}=p;
  if(s.pink)return lattice(m,chip);
  if(s.ghost||s.bell)return antlers(m,p,s);
  const big=s.oak||s.banyan, n=big?9:6;
  for(let i=0;i<n;i++){
    if(chip&&i%3===0)continue;
    const a=tau*(i+.5)/n, r=big?.394:s.tembusu&&i===1?.491:.277;
    const x=r*Math.sin(a),z=r*Math.cos(a)-.054,y=(s.oak?.266:.149)+.059*Math.sin(i*5.021);
    m.curve([[0,-.111,0,.064,c],[x*.466,-.034,z*.39,.076,c],[x*.797,.046,z*.71,.049,shade(c,1.321)],
      [x,y,z,.029,c]],7);
    if(s.oak) {
      for(const d of sides)m.curve([[x*.721,.013,z*.672,.031,c],
        [x+.122*d,.106,z,.019,0xcb8a31],[x+.159*d,y+.013,z,.003,c]],7);
    }
    clump(m,p,s,x,y,z,s.tembusu&&i===1?.129:big?.214:.186,i);
  }
  if(s.oak&&!chip)for(let i=0;i<7;i++){
    const a=i*tau/7,r=.514;
    m.curve([[0,-.081,.071,.053,c],[.327*Math.sin(a),-.011,.327*Math.cos(a),.045,brass],
      [r*Math.sin(a),.056,r*Math.cos(a),.017,c]],7);
    clump(m,p,s,r*Math.sin(a),.079,r*Math.cos(a),.151,i);
  }
  if(!chip)for(let i=0;i<4;i++)clump(m,p,s,(i%2?.124:-.139),(s.oak?.364:.267)+.025*i,i>1?.121:-.119,big?.233:.179,i+1);
}

export function crownOfTree(m,p,s,y) {
  m.group(0,y,.018,.049*p.beat,()=>{
    const grow=chip=>sculpture(m,'crown/'+p.key+'/'+p.c+'/'+chip,q=>canopy(q,p,s,chip));
    if(s.oak||s.pink)joint(m,p,2,.066,.213,.178,.197,grow);else grow(false);
  },1,.143*p.drive,.048*p.beat);
}
