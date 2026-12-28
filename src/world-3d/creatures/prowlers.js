import {guardHair} from '../forms/coat.js';
import {contour,marking,rosette} from './contour.js';
import {haunch,claw} from './detail.js';
import {predatorFace} from './masks.js';
import {dark,pearl,gold,shade,sides,lock} from './shapes.js';
import {badge} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {thicket} from './thicket.js';

const coats={mirror_fox:0x9566cf,kelong_mouser:0x746783,clouded_leopard:0xe5a94c,
  black_panther:0x453857,tiger_cub:0xff982d,sundrop_leopard:0xfeb632,
  nebula_sunda_cat:0x984e94,tail_light_fox:0xd42e39,onyx_stalker:0x482960,void_deck_tabby:0xde8747};

export function paddedFoot(m,x,y,z,r,c,extend=0){
  m.group(x,y,z,0,()=>{
    const sole=shade(c,.61);
    contour(m,[[-.91,0,.01,.01],[-.66,.73,-.43,.61],[-.09,.94,-.63,.84],
      [.59,.996,-.61,.543],[1.09,.899,-.574,.323],[1.39,0,-.16,-.16]],
      c,{belly:sole,n:10});
    if(m.coarse===2)return;
    for(let i=-1;i<=1;i++){
      const t=i*i,a=t*.14;
      m.group(i*.581,-.185,1.137-a,.109*i,()=>{
        contour(m,[[-.62,0,0,0],[-.356,.366,-.377,.402],[.113,.397,-.449,.47],
          [.488,.3,-.394,.289],[.637,0,-.13,-.13]],c,{belly:sole,n:8});
        if(extend>.02)claw(m,0,.013,.39,.134,.177+extend*.577,pearl,i*.079);
      });
    }
  },r);
}

export function flankMarks(m,skin,c,ink,stripes,spots){
  for(const d of sides)for(let i=0;i<6;i++){
    const z=-.397+i*.112;
    if(stripes){
      const deep=.86+.61*(i%2),s=.014*Math.cos(i*2.13);
      marking(m,skin,[[z,0,.017],[z-.019,.44*d,.034],[z+s,.776*d,.027],
        [z+.027,1.104*d,.018],[z+.019,(.69+deep)*d,.001]],ink);
      if(i%2&&!m.coarse)marking(m,skin,[[z-.018,.453*d,.001],[z-.044,.893*d,.016],
        [z-.063,1.42*d,.001]],ink);
    }
    if(spots){
      const size=.038+.009*(i%2);
      rosette(m,skin,z,d*(.627+.086*Math.sin(i*3)),size,.224,ink,shade(c,.79));
      if(i&&i<5)rosette(m,skin,z-.039,d*(1.313+.143*(i%2)),size,.333,ink,shade(c,.71));
      if(!m.coarse)rosette(m,skin,z-.016,.18*d,.016,.098,ink);
    }
  }
}

function tail(m,p,y,c,trim,ink,fox){
  const mirror=p.key==='mirror_fox',tip=p.key==='tail_light_fox'?0xff4a43:trim;
  const sway=.091*Math.sin(3*p.t),lynx=p.key.includes('lynx');
  if(lynx)return m.curve([[0,y,-.413,.048,c],[.015,y+.117,-.58,.065,c],
    [.046,y+.168,-.621,.032,ink],[.059,y+.2,-.613,0,ink]],8);
  if(fox){
    if(p.form?.stock==='riverbend_fox'){
      const path=[[0,y,-.386,.043,c],[.081,y-.069,-.552,.064,ink],
        [.229,y-.132,-.629,.087,c],[.372+sway*.192,y-.117,-.467,.106,c],
        [.469+sway*.437,y+.019,-.256,.123,trim],[.451+sway*.531,y+.179,-.161,.097,trim],
        [.36+sway*.496,y+.248,-.173,.051,trim],[.272+sway*.419,y+.241,-.231,.002,trim]];
      m.curve(path,12);
      if(!m.coarse)for(let i=2;i<7;i++){
        const [x,h,z,r,tone]=path[i];
        for(let j=-1;j<=1;j++)lock(m,x+r*.646,h+.055*j,z,.071,-.047,.09,r*.273,tone,trim);
      }
      return;
    }
    const brush=d=>{
      const x=(.345+.051*p.hit)*d+sway;
      const h=y+.471+.043*Math.sin(3.6*p.t+d);
      m.curve([[0,y,-.382,.038,c],[d*.073,y-.071,-.549,.054,ink],
        [d*.199,y-.045,-.673,.082,c],[x*.863,y+.019,-.741,.126,c],
        [x*1.168,y+.149,-.778,.142,c],[x*1.197,h-.215,-.794,.116,tip],
        [x*1.132,h-.094,-.802,.091,tip],[x*.928,h-.027,-.785,.044,tip],
        [x*.821,h+.056,-.773,.001,tip]],13);
      if(mirror||p.key==='tail_light_fox')badge(m,x*1.152,h-.177,-.679,.049,mirror?pearl:gold);
      if(!m.coarse)for(let j=0;j<9;j++){
        const a=j*.698,dx=.077*Math.sin(a),dz=.077*Math.cos(a);
        lock(m,x*1.177+dx,h-.179,-.788+dz,.438*dx+.026*d,-.146+.033*Math.sin(j*2.207),
          .503*dz,.032,tip,c);
      }
    };
    brush(1);
    if(mirror)brush(-1);
    return;
  }
  const pale=p.art==='wildform_nebula_sunda_cat'?pearl:c;
  const banded=/cub|tabby|mouser|leopard|sunda/.test(p.key);
  const down=/panther|stalker|leopard/.test(p.key);
  const end=y+(down?.063:.28)+.05*Math.sin(p.t*2.9);
  const rows=[];
  for(let i=0;i<=30;i++){
    const u=i/30,t=u*Math.PI;
    const x=.211*(1-Math.cos(1.53*t))+.039*u+sway*u;
    const z=-.408-.436*Math.sin(.948*t);
    const lift=(end-y)*(u*u*(3-2*u))-.159*Math.sin(t*1.94)-.083*Math.pow(u,14);
    const r=(.055-.016*u)*(i===30?.021:i===29?.973:1);
    const colour=banded?i>25?trim:(i>>1)%2?pale:ink:i>25?ink:c;
    if(i===30){
      const last=rows.at(-1);
      rows.push([.35*last[0]+.65*x,.35*last[1]+.65*(y+lift),.35*last[2]+.65*z,.028,colour]);
    }
    rows.push([x,y+lift,z,r,colour]);
  }
  m.sweep(rows,m.coarse?7:11);
}

function insignia(m,p,skin,y){
  const {key,t}=p;
  if(/onyx|mirror|nebula/.test(key))for(const d of sides)for(let i=0;i<4;i++){
    const z=-.328+i*.139,a=d*(.774+.206*Math.sin(i*3.2));
    const [x,u,v,nx,,nz]=skin(z,a,.006);
    m.group(x,u,v,Math.atan2(nx,nz),()=>{
      badge(m,0,0,0,.028+.006*Math.sin(t*2+i),key==='onyx_stalker'?0xba7bff:0xcbf5ff);
    },1,-.58);
  }
  if(/tabby|mouser/.test(key))m.group(0,y+.061,.281,0,()=>{
    m.lathe([[-.02,.159,.151,0xba2348],[.018,.158,.149,0xe04551]],13,true);
    surface(m,finish.metal,()=>{
      m.ellipsoid(0,-.055,.159,.04,.047,.04,gold,10,6);
      m.rod(-.023,-.064,.191,.023,-.064,.191,.005,dark,5);
    });
  },1,-.311);
}

export function prowler(m,p){
  const {key,step,windup,hit}=p;
  if(key==='ashpit_jackal')return thicket(m,p,true);
  const fox=key.includes('fox'),young=key==='tiger_cub',long=/panther|stalker|leopard/.test(key);
  const spots=/leopard|lynx|sunda|mouser/.test(key),stripes=/tiger|tabby/.test(key);
  const c=p.art==='wildform_nebula_sunda_cat'?0x3b376b:coats[key]??p.c;
  const trim=key==='black_panther'?0x9b86b3:pearl,ink=shade(c,.425);
  const y=(young?.394:long?.423:.442)+.029*Math.abs(step)-.041*Number(windup);
  const arch=.014*Math.sin(p.t*3.1),b=fox?.824:1;
  const skin=contour(m,[[-.527,0,y,y],[-.481,.118*b,y-.099,y+.118],
    [-.38,.178*b,y-.133,y+.171,.074],[-.254,.164*b,y-.119,y+.154,.12],
    [-.133,.157*b,y-.108,y+.146,.164],[.018,.174*b,y-.151,y+.159+arch,.133],
    [.137,.184*b,y-.183,y+.189+arch],[.233,.163*b,y-.164,y+.201],
    [.304,.13*b,y-.119,y+.194],[.37,0,y+.077,y+.077]],c,
    {back:shade(c,.92),belly:trim,n:16,bib:fox?-.49:-.687});
  flankMarks(m,skin,c,ink,stripes,spots);
  guardHair(m,p,skin,c,trim,{width:long?.801:fox?.962:.857,bristle:key==='onyx_stalker'});
  tail(m,p,y+.043,c,trim,ink,fox);
  for(const d of sides)for(const a of sides){
    const front=a>0,k=d*step*a;
    const x=d*(fox?.108:.129),z=front?.184:-.347;
    const reach=z+.137*k+(front?.092*hit:-.063*hit)+(front?.021:-.028)*d;
    const lift=.046+.119*Math.max(0,k)+(front&&d===1?.082*hit:0);
    const r=fox?.051:young?.074:.067;
    const sock=fox?ink:/panther|onyx/.test(key)?shade(c,.779):trim;
    haunch(m,x,y+.006,z,x,lift,reach,r,c,front,d);
    paddedFoot(m,x,lift,reach,r*1.027,sock,long&&front?.319+hit*.578:0);
  }
  const h=y+(long?.146:.202)+.047*Number(windup)-.082*hit+.009*step;
  const reach=.383+.126*hit;
  m.curve([[0,y-.007,.161,.129,c],[0,y+.053,.218,.155,c],
    [0,h-.049,reach-.099,.137,c],[0,h,reach,.099,c]],12);
  if(fox||young){
    m.group(0,y,.27,0,()=>{
      m.lathe([[-.179,0,0,trim,-.037],[-.126,.081,.068,trim,-.014],
        [-.051,.116,.088,trim,.037],[.068,.138,.09,trim,.078],
        [.124,.118,.083,trim,.101],[.158,0,0,trim,.105]],14,true,true);
      if(!m.coarse)for(let i=-3;i<=3;i++){
        const u=i*.033;
        lock(m,u,.085,.145-u*u*4,u*.447,-.202+.012*i*i,
          -.044,.027,trim,shade(trim,1.183));
      }
    });
  }
  insignia(m,p,skin,y);
  m.group(.016*step,h,reach,.086*Math.sin(p.t*2.24),()=>{
    predatorFace(m,p,c,trim,ink,{fox,spots,stripes});
  },young?1.139:fox?.923:long?1.019:.993,.112*hit-.041,.047*step);
}
