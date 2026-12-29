import {vane,vaneTip} from '../creatures/vanes.js';
import {contour,marking} from '../creatures/contour.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sides,shade,cream,gold,gleam,ice,red,gem} from './forms.js';
import {coronet} from './finish.js';

// A cut stone runs from a narrow keel to a ridge between the eyes.
// Large diamond scales replace the river fish's rounded overlapping ones.
export function lapidary(m,p,chip){
  const c=p.c;
  const skin=contour(m,[[-.497,0,.063,.063],[-.429,.067,-.012,.131],
    [-.338,.118,-.072,.202],[-.202,.166,-.129,.266,-.136],
    [-.034,.203,-.203,.297,-.063],[.116,.234,-.242,.274,.079],
    [.237,.228,-.214,.228,.129],[.351,.19,-.129,.18,.082],
    [.429,.113,-.079,.117],[.506,.057,-.043,.009],[.537,0,-.021,-.021]],
    c,{n:16,bib:-.396,belly:0xa4deff,side:0x496bd3,back:0x183775});
  if(!chip)for(const d of sides){
    // Cut facets grow from the cheek onto both flanks.
    surface(m,finish.crystal,()=>{
      for(let i=0;i<6;i++)for(let j=0;j<(m.coarse?2:4);j++){
        const z=.142-.093*i+.046*(j%2),a=d*(.426+j*.465);
        const centre=skin(z,a,.031).slice(0,3);
        const corners=[[.073,0],[0,.39],[-.078,0],[0,-.384]].map(([q,s])=>skin(z+q,a+s,.006).slice(0,3));
        for(let k=0;k<4;k++){
          const v=(k+(i%2))%4;
          m.tri(corners[k],corners[(k+1)%4],centre,[0x4358b3,0x568fea,0x1c408e,0x2952aa][v]);
        }
      }
    });
    for(let j=0;j<3;j++){
      const z=-.045-.118*j;
      vaneTip(m,[0,.239,z],[d*.036,.345,z-.069],[d*.012,.403-.035*j,z-.146],
        [.031,.046,.077],j===2?gold:ice,0x234793,[1,0,0]);
    }
    const z=.016;
    m.curve([[.153*d,-.116,z,.032,ice],[d*.181,-.201,z-.113,.028,0x62a8ed],
      [d*.212,-.291,z-.13,.001,cream]],7);
    marking(m,skin,[[.281,2*d,.001],[.23,2.196*d,.014],[.16,1.76*d,.01],
      [.154,1.27*d,.001]],gold,.018);
  }
  m.group(0,.251,.113,.013,()=>coronet(m,.146,ice,gold,0x915422,4),1,.107,-.142);
}
export function sapphireTail(m,p){
  // Split lapis fins, with an amber facet set into each outer lobe.
  for(const d of sides)for(let j=0;j<2;j++){
    const sign=j?-1:1;
    const h=(d>0?.154:.334)*(j?.739:1);
    const z=(j?.317:.457)+(d>0?.047:0);
    const w=.091*sign+.023*p.beat;
    const rows=[[[0,0,.034],[0,0,-.018]],[[0,.048*d,-.028],[w*.366,.046*d,-z*.452]],
      [[w*.621,d*h*.77,-z*.336],[w*.736,d*h*.148,-z*.709]],
      [[w,d*h*1.03,-z*.601],[w,d*h*.39,-z*.883]],
      [[w*.846,d*h*.971,-z*.872],[w*.883,d*h*.638,-z*.957]],
      [[w*.81,d*h*.851,-z*.995],[w*.811,d*h*.847,-z]]];
    const axis=[sign,0,0];
    // Adjacent sections meet on the same ray so the orange tips read
    // on both faces without a second skin flickering over the first.
    const root=vane(m,rows.slice(0,4),j?0x1e5fc1:0x16509d,0x205498,
      {axis,camber:.018,vein:0x419bef});
    const tip=vane(m,rows.slice(3),0xff8b32,0xe9621c,
      {axis,camber:.009,vein:0xffc13c});
    const rim=[.003,.011,.013,.01,.006,.002];
    m.curve(rows.map(([a],i)=>[...a,rim[i],i<4?0x285597:gold]),6);
    for(const side of sides){
      const line=[];
      for(let i=0;i<6;i++){
        const pt=i<4?root(i/3,.449,.006*side):tip((i-3)/2,.449,.005*side);
        line.push([...pt,rim[i]*.63,i>2?cream:ice]);
      }
      m.sweep(line,5);
    }
  }
}
function blossom(m){
  for(let i=0;i<5;i++)m.group(0,0,0,0,()=>{
    m.ellipsoid(0,.052,0,.036,.049,.021,i%2?0xeb4038:red,9,5);
  },1,0,1.257*i);
  gem(m,0,0,.022,.041,gold);
}
export function knots(m,p,d){
  const r=.019*Math.sin(p.t*4.716);
  m.group(d*.206,-.163,.187,d*.631,()=>{
    blossom(m);
    for(const i of sides){
      m.sweep([[0,0,0,.026,red],[i*.028,-.081,.009,.019,gold],
        [.052*i,-.123+r,.035,.021,red],[i*.09,-.184+.031*i,-.037,.001,red]],7);
    }
  },.9);
}
export function silkTail(m,p){
  // Three flowing fins on the emperor. Carry the return fold back toward
  // the body so the trailing edges keep their thickness as the fish turns.
  for(let j=-1;j<=1;j++){
    const rows=[];
    for(let i=0;i<=9;i++){
      const u=i/9,a=j*.928+(u-.5)*1.204,v=Math.sin(u*Math.PI);
      const z=-Math.cos(a)*(.293+.178*v)-.043;
      const x=.067*Math.sin(u*2.003+4.227*p.t+1.4*j)+.095*j;
      rows.push([[0,(.047*j+.032*(u-.5)),.022],
        [x,Math.sin(a)*(.256+.111*v)+.042*v,z]]);
    }
    const at=vane(m,rows,0xe3421a,gold,{axis:[1,0,0],camber:.046,vein:0xfc7e2b,band:.145});
    m.curve(rows.map(([,b],i)=>[...b,i%3?.009:.016,gleam]),6);
    if(!m.coarse)for(let i=1;i<=4;i++)for(const d of sides){
      m.sweep([.107,.342,.648,.834,.984].map((v,q)=>[...at(i/5,v,.004*d),q%4?.005:.001,i%2?gold:cream]),5);
    }
  }
}
export function cheekFolds(m,p,d){
  m.group(d*.186,.081,.114,-d*(.146+.112*p.beat),()=>{
    const rows=[];
    for(let j=0;j<9;j++){
      const u=j/8,h=Math.sin(u*Math.PI),z=-.253-.223*h;
      rows.push([[.021*d,-.021-.079*u,.015-.113*u],
        [d*(.124+.082*h),-.046-.281*u+.048*p.beat*h,z]]);
    }
    const at=vane(m,rows,0xf58630,0xffd853,{axis:[d,0,.38],camber:.037,vein:0xffde72});
    for(let j=0;j<5;j++)m.curve([[...at(j/4,.05),.012,0xdf5b1c],[...at(j/4,.573,.007),.008,gold],
      [...at(j/4,1.112,.003),.003,cream]],6);
  },1,.19*p.drive,-d*.19);
}
