// Removable parade fittings on worn equipment. The stand-alone item,
// seasonal hats, named trophies and uniforms retain their own designs.
import {vane,stud} from './pinions.js';
import {badge,bead,brass,gleam,gold,pearl,sides,silver} from '../figure.js';
import {finish,surface} from '../../surfaces.js';
import {sheet,piping,tint} from '../../modelling.js';
import {plume} from './bases.js';

function horsehair(m,p){
  // Front-to-back arc of a Roman comb. Each tuft spreads
  // from a narrow saddle. Keep it clear of the forehead at full tilt.
  const arc=(a,u)=>{
    const r=.284+.174*u;
    return [0,.117+r*Math.cos(a),-.039+r*Math.sin(a)];
  };
  for(const c of [-1,1]){
    const lip=t=>[.064*c,...arc(1.12-2.31*t,0).slice(1)];
    piping(m,lip,12,.014,p.edge,6);
  }
  const count=m.coarse?10:18;
  surface(m,finish.feather,()=>{
    for(let j=0;j<count;j++){
      const a=1.12-2.31*(j+.5)/count,angle=t=>a+(.5-t)*2.476/count;
      const lift=1+.063*Math.sin(j*4.165);
      for(const d of sides){
        const tuft=(u,v)=>{
          const [,y,z]=arc(angle(u),lift*v);
          return [d*(.056+.028*Math.sin(v*2.51)+.016*v),y,z];
        };
        sheet(m,tuft,2,3,(u,v)=>tint(0xd5272c,.57+.435*v+.144*u),d<0);
        const fold=t=>tuft(t,1);
        sheet(m,(t,f)=>{
          const [x,y,z]=fold(t);
          return [f*x,y+.014*f,z];
        },2,1,j%2?0xf64233:0xff7541,d>0);
      }
    }
  });
  m.curve([[0,.038,-.306,.05,p.shadow],[0,.209,-.227,.064,p.c],
    [0,.368,-.033,.071,p.edge],[0,.319,.141,.068,p.c],[0,.052,.253,.043,p.edge]],9);
  for(const a of [-1.194,1.123])m.rod(...arc(a,0),...arc(a,1),.056,0x9d162c,6);
}

function sunWings(m,p,knight){
  for(const d of sides){
    const root=[d*.369,.022,.089],count=knight?3:4;
    for(let i=count-1;i>=0;i--){
      const up=knight?.462-.133*i:.527-.103*i;
      const tip=[d*(.552+.045*i),up,-.144-.058*i];
      const light=knight?i===1?silver:0x6bb0ea:i%2?pearl:gleam;
      vane(m,root,tip,.068-i*.005,d*(.043+i*.008),
        knight?0x143773:0xc89645,light,p.shine,d,true);
    }
    stud(m,d*.429,.006,.106,d*1.262,.081,knight?p.edge:gold,knight?0x2964ce:p.gem);
  }
  if(!knight){
    m.group(0,.196,.291,0,()=>{
      badge(m,0,0,0,.123,gold,8);
      m.ellipsoid(0,0,.01,.064,.064,.027,pearl,9,6);
      m.rod(0,-.044,.043,0,.059,.043,.009,brass,5);
      m.rod(-.036,.016,.043,.036,.016,.043,.009,brass,5);
    },1,-.619);
  }
}
function crestHorn(m,p){
  for(const d of sides){
    m.curve([[d*.223,.044,.025,.077,p.shadow],[d*.341,.069,.031,.094,brass],
      [d*.443,.108,.056,.084,0x6d412a],[d*.517,.184,.046,.063,0xd7a063],
      [d*.531,.307,.017,.04,0xffdb9c],[d*.481,.437,.068,.002,pearl]],10);
    m.rod(d*.327,.059,.026,d*.381,.091,.047,.103,p.edge,10);
  }
}

// Return true if a class mount replaces the item's standard comb.
export function helmMount(m,p,id,light){
  if(!id||p.boss||p.kind==='monsoon'||!p.base.endsWith('helm'))return false;
  switch(id){
    case 'gladiator':horsehair(m,p);break;
    case 'knight':case 'paladin':sunWings(m,p,id==='knight');break;
    case 'berserker':crestHorn(m,p);break;
    case 'halberdier':{
      const root=[.233,.151,.144];
      for(let j=0;j<3;j++)vane(m,root,[.563+.053*j,.589-.142*j,-.328-.102*j],
        .084,.073,0x641611,j===1?0xe98927:0x9d2819,p.shine);
      stud(m,...root,1.382,.071,p.edge,p.gem);
      break;
    }
    case 'juggernaut':
      for(const d of sides){
        const path=t=>[d*(.073+.067*Math.sin(Math.PI*t)),.068+.283*Math.sin(Math.PI*t),.338-.681*t];
        piping(m,path,14,.039,p.shadow);
        piping(m,t=>{const [x,y,z]=path(t);return [x,y+.027,z];},14,.016,p.edge,5);
      }
      break;
    case 'swordsman':case 'lancer':
      if(!light)plume(m,p,.181,id==='lancer'?0x2f94ba:0xdb2841);
      else return false;
      break;
    default:return false;
  }
  return true;
}

// Link the cap jewel to the two catches on the actual coif. The
// shingled hood sits lower on the brow than the lined scout hood.
function purseCord(m,hood){
  const clasp=hood(.5,.116,.048);
  for(const d of sides){
    const path=t=>hood(.5+d*.291*t,.116+.065*Math.sin(t*3.14),.047);
    piping(m,path,14,.011,gold,5);
    if(!m.coarse)for(let i=1;i<9;i++)bead(m,...path(i/9),.018,i%2?gold:gleam);
    const pivot=path(1);
    stud(m,...pivot,1.07*d,.056,gold,0x129580);
    const [x,y,z]=pivot;
    m.curve([[x,y,z,.014,brass],[x+.039*d,y-.055,z+.019,.018,gold],
      [x+.069*d,y-.104,z+.037,.025,0x991e4e],[x+.084*d,y-.159,z+.054,.044,0xe42059],
      [x+.08*d,y-.163,z+.048,.01,0x731438]],7);
  }
  m.group(...clasp,0,()=>{
    badge(m,0,0,0,.095,brass,8);
    stud(m,0,0,.009,0,.068,gold,0xce174c);
  },1,-.909);
}

// A camouflage veil follows the scale rings. Keep the face open.
function scrim(m,hood){
  const rim=(u,v)=>hood(.071+.858*u,.059+.174*v,.05+.009*Math.sin(v*3.14));
  surface(m,finish.cloth,()=>{
    sheet(m,rim,28,5,(u,v)=>tint(0x5c6338,.823+.21*Math.sin(44*u+6*v)));
    for(const r of [0,1])piping(m,t=>rim(t,r),26,.008,0x383827,4);
    const n=m.coarse?10:16;
    for(let j=0;j<n;j++){
      const root=rim((j+.41)/n,.542);
      const [x,y,z]=root,d=x<0?-1:1;
      const l=.046+.041*Math.cos(3.61*j);
      vane(m,root,[1.129*x+d*l,1.11*y+.043+.059*Math.sin(2*j),z-.305],
        .047,d*.033,0x313725,[0xb0bb57,0x697828,0xc99c4e][j%3],0xb8b064,d);
    }
  });
}

// These fasten to the side of an adventure hood or to the band of a
// pointed hat. They replace neither the lining nor a boss imprint.
export function pins(m,p,id,hood){
  if(!id||p.boss||p.kind==='monsoon')return;
  const side=id==='ranger'||id==='sniper'||id==='zealot'?-1:1;
  if(hood){
    if(id==='merchant')return purseCord(m,hood);
    if(id==='sniper')return scrim(m,hood);
    const long=id==='ranger',gun=id==='pistoler';
    if(!['archer','ranger','pistoler','ninja'].includes(id))return;
    const root=hood(.5+side*.307,.154,.035);
    const n=long?3:2;
    for(let i=0;i<n;i++){
      const aim=long?[-.72-.037*i,.369-.091*i,-.586-.046*i]:
          gun?[.522+.037*i,.349-.149*i,-.133-i*.11]:
            id==='ninja'?[.476+.086*i,-.071+.094*i,-.511]:
              [.59+.044*i,.379-.119*i,-.144-i*.143];
      const dye=long?0x167a72:gun?0xa83324:id==='ninja'?0x682491:0x9bba30;
      vane(m,root,aim,.081,side*.039,tint(dye,.524),i===1?gleam:dye,
        p.edge,side,id==='ninja');
    }
    stud(m,...root,side*1.211,.071,p.edge,p.gem);
    return;
  }
  if(!['wizard','sorcerer','priest','zealot'].includes(id))return;
  const s=side;
  surface(m,finish.metal,()=>{
    if(id==='priest'){
      for(const d of sides)vane(m,[d*.31,.094,.085],[d*.52,.411,-.096],
        .085,.037*d,brass,pearl,gold,d,true);
      m.group(0,.177,.316,0,()=>{
        m.rod(0,-.051,0,0,.142,0,.021,gold,6);
        m.rod(-.073,.072,0,.073,.072,0,.018,gold,6);
      },1,-.52);
    }else{
      const c=id==='wizard'?0x3d9cd5:id==='zealot'?0xe63223:0x7c3de3;
      const root=[.291*s,.141,.127];
      for(let i=0;i<2;i++)vane(m,root,[s*(.535-.071*i),.364+.109*i,-.127+.154*i],
        .067,s*.072,tint(c,.643),i?c:p.gem,gleam,s,true);
      stud(m,...root,s*1.264,.067,gold,c);
    }
  });
}
