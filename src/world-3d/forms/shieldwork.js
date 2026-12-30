import {shade,gold,pearl,sides,dark} from '../creatures/shapes.js';
import {bead,badge,loop} from '../../preview-3d/models/figure.js';
import {vaneTip} from '../creatures/vanes.js';
import {sheet} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const brass=0xd3813b,ink=0x3f2c38,sea=0x1db5a6;
const faces=[
  ['round','bud','leaf','thorn','tower','fang'],
  ['round','kite','sail','axe','round','thorn'],
  ['leaf','sail','tower','bud','fang','axe'],
  ['tower','sail','thorn','fang','kite','axe']
];

function boards(m,w){
  // Arch each stave over the frame. The outer edges tuck behind the
  // brass rim while the inner ends disappear under the centre rivet.
  const r=.862*w,edges=[-1,-.637,-.213,.213,.637,1];
  const wave=a=>.045+.049*Math.max(0,1-a);
  const timber=[0x903e21,0xae5422,0x923717,0xbc642e,0x99401e];
  surface(m,finish.wood,()=>{
    for(let i=0;i<5;i++){
      const start=Math.asin(edges[i]),end=Math.asin(edges[i+1]);
      const stave=(u,v,lift=0)=>{
        const a=start+u*(end-start),x=Math.sin(a),y=Math.cos(a)*(2*v-1);
        return [r*x,r*y,wave(x*x+y*y)+.003*Math.sin(3.14*u)+lift];
      };
      sheet(m,stave,m.coarse?3:6,m.coarse?6:12,
        (u,v)=>u===0?0x522619:u===1?brass:shade(timber[i],.96+.096*Math.sin(37*u+5*v+i)));
      if(m.coarse)continue;
      for(let j=0;j<2;j++){
        const x=.269+.349*j,y=(i+j)%2?.147:.676;
        m.tri(stave(x-.029,y,.002),stave(x+.048,y,.002),stave(x+.099,y+.156,.002),j?0x713215:0xdc8448);
      }
    }
  });
}

// Rim, inlay, boss and lining share a domed section, including on
// the pointed and fluted outlines. The grip mounts to the shield arm.
export function buckler(m,p,skeleton){
  const {rank=0,habitat}=p.form||{};
  const shape=faces[(habitat?2:0)+(skeleton?1:0)][rank]||'round';
  const c=skeleton?(habitat?0x26617f:0x304b90):habitat?0x58683a:0x914326;
  const boss=skeleton?0xffb355:sea;
  const point=shape==='kite'||shape==='leaf',flare=shape==='thorn'||shape==='fang';
  const shapePoint=a=>{
    const u=Math.sin(a),v=Math.cos(a),abs=Math.abs;
    switch(shape){
      case 'bud':return [u*(.88-.142*Math.cos(a*5)),v*(.92-.156*Math.cos(a*5))];
      case 'leaf':return [u*(.96-.219*abs(v)),v*(1.04+.26*abs(v)**6)];
      case 'thorn':return [u*(.98+.21*Math.cos(a*8)),v*(.98+.23*Math.cos(a*8))];
      case 'kite':return [Math.sign(u)*abs(u)**.56*(.79+.22*v),v<0?-1.34*(1-abs(u)*.477)+.699*u**8:1.04*v**.341];
      case 'sail':return [u*(.89-.157*v),v*(1.14+.264*v**8)];
      case 'tower':return [Math.sign(u)*abs(u)**.49*.839,Math.sign(v)*abs(v)**.534*1.196];
      case 'fang':return [u*(1.078-.335*(1-Math.cos(a*4))),v*(1.079-.211*(1-Math.cos(a*4)))];
      case 'axe':return [u*(.72+.488*v*v),v*(1.111+.29*Math.cos(4*a))];
      default:return [u,v];
    }
  };
  const n=shape==='bud'?20:flare||point?32:16,w=rank===1?.214:.221;
  const rim=Array.from({length:n},(_,i)=>shapePoint(i*2*Math.PI/n));
  const pointAt=(i,r,h)=>[w*r*rim[i%n][0],w*r*rim[i%n][1],h];
  m.group(0,0,.031,.146-.23*p.hit,()=>{
    m.rod(-.082,-.012,-.018,.086,.012,-.018,.02,ink,6);
    for(const d of sides)m.rod(.079*d,.013*d,-.02,.083*d,.014*d,.031,.018,brass,6);
    const rings=[[0,.021],[1,.006],[1,.039],[.896,.063],[.836,.046],[.41,.078],[0,.093]];
    const wood=!skeleton&&shape==='round';
    if(wood)boards(m,w);
    for(let j=1;j<(wood?5:rings.length);j++){
      const previous=rings[j-1],next=rings[j];
      for(let i=0;i<n;i++){
        const a=pointAt(i,...previous),b=pointAt(i+1,...previous);
        const e=pointAt(i,...next),f=pointAt(i+1,...next);
        const panel=i%4===2?shade(c,1.148):c;
        const colour=j===1?ink:j===3?gold:j<5?brass:panel;
        if(j>1)m.tri(a,b,e,colour);
        if(j<rings.length-1)m.tri(b,f,e,colour);
      }
    }
    if(!m.coarse||skeleton)for(let i=0;i<n;i+=n===20?4:n/8){
      const a=pointAt(i,.801,.054),b=pointAt(i,.288,.091);
      if(m.coarse){
        const [u,v]=rim[i];
        m.tri([a[0]-.015*v,a[1]+.015*u,a[2]],[a[0]+.015*v,a[1]-.015*u,a[2]],b,gold);
      }else{
        bead(m,...a,.014,gold);
        if(skeleton||rank===4)m.rod(...a,...b,.008,gold,5);
      }
    }
    if(point||flare||rank>=4)for(const d of sides)
      vaneTip(m,[0,0,.092],[0,d*.082,.088],pointAt(d<0?n/2:0,.812,.062),
        [.031,.023,.009],brass,gold);
    if(!m.coarse)for(let i=0;i<n;i+=2){
      const d=i&2?1:-1;
      const a=pointAt(i,.921,.065),b=pointAt(i,.794,.06),c=pointAt(i+n+d,.908,.064);
      m.tri(a,b,[a[0]*.774+c[0]*.226,a[1]*.774+c[1]*.226,.066],brass);
      if(wood)bead(m,...pointAt(i,.902,.064),.008,pearl);
    }
    m.ellipsoid(0,0,.082,.082,.082,.042,brass,12,6);
    loop(m,0,0,.114,.067,.067,.012,gold,12);
    if(rank===3||rank===5)surface(m,finish.horn,()=>{
      m.sweep([[0,0,.088,.071,ink],[0,0,.119,.066,boss],[0,.009,.171,.039,brass],
        [0,.047,.228,.001,pearl]],8,true);
    });
    else{
      m.ellipsoid(0,0,.111,.06,.061,.032,boss,11,6);
      if(habitat)badge(m,0,0,.146,.034,pearl,5);
    }
  },1,-.094-.134*p.hit,.083*p.step);
}

export function crest(m,p){
  const {rank=0,habitat}=p.form||{};
  const bright=rank===1||rank===4;
  const h=rank===3?.213:rank===4?.231:rank===5?.147:.108;
  if(habitat||rank>=2)for(const d of sides){
    const n=rank===1?1:rank===5?4:3;
    for(let j=0;j<n;j++){
      const u=j/n;
      vaneTip(m,[.051*d,.144,-.056],[d*(.119+.081*u),.226-.063*u,-.104],
        [d*(.204+.095*u),.224+h-.207*u,-.246-.088*u],
        [.054,.032,.016],bright?0xffb54f:0x543127,habitat?0x428d52:0xd06c30);
    }
    if(rank===3||rank===5){
      m.curve([[d*.174,.124,.066,.057,0x87562a],[d*.224,.197,.057,.043,gold],
        [d*.235,.266,-.019,.023,pearl],[d*.204,.316,-.067,.001,pearl]],7);
    }
  }
  if(habitat&&rank>0){
    m.lathe([[.089,.23,.216,ink],[.116,.238,.218,brass],[.143,.228,.189,0x287656],
      [.177,.206,.169,ink],[.202,0,0,ink]],12,true);
    badge(m,0,.153,.208,.063,gold,4);
  }
}

export function visor(m,p){
  const {rank,habitat}=p.form||{};
  if(rank===1&&!habitat){
    // The unhelmed recruit has a broken jaw sling.
    m.curve([[-.209,.104,.083,.012,ink],[-.18,.028,.167,.023,ink],
      [-.058,-.067,.221,.014,ink],[.059,-.152,.241,.011,brass]],5);
    m.ellipsoid(-.102,.022,.23,.093,.071,.023,ink,10,6);
    return;
  }
  if(!rank&&!habitat)return;
  if(rank===2||rank===3||habitat){
    for(const d of sides){
      const h=rank===3?.138:rank===1?.056:.093;
      m.curve([[0,.167,.247,.011,brass],[.067*d,.124,.242,.019,gold],
        [.178*d,.141,.168,.02,brass],[.243*d,.079,.071,.016,gold]],6);
      if(habitat)for(let i=0;i<(rank===3?1:3);i++){
        const x=.213+.019*i;
        vaneTip(m,[d*x,.129,.027],[d*(x+.038),.172,-.018],
          [d*(x+h),.265+h-.073*i,-.05-.087*i],[.021,.025,.009],pearl,brass);
      }
    }
  }
  if(rank===5){
    for(const d of sides){
      m.curve([[d*.139,.18,.109,.043,ink],[d*.211,.283,.099,.047,brass],
        [d*.182,.423,.045,.019,pearl],[d*.124,.479,-.043,.001,gold]],7);
    }
  }
  if(rank===4||rank===5)badge(m,0,.168,.248,.057,brass,4);
}
