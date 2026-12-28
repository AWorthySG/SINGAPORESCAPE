// Garments are cut around the same pear-shaped body as the class costumes.
// In a display case their sleeves and cuffs sit on an invisible form.
import {fingers,welt,treads,laces} from './cobbler.js';
import {fluted,pauldron} from './forge.js';
import {faulds} from './armourDetail.js';
import {drape} from './drape.js';
import {closedHand} from './hands.js';
import {finish,piece,garment} from '../surfaces.js';
import {bead,badge,pearl,ink,gold,leather,sides,tau,stroke,rigid} from './figure.js';
import {inlay,crest,petal} from './etching.js';
import {imprint} from '../../world-3d/items/imprints.js';
import {holly,bell,snowCrystal,bow} from '../../world-3d/winter/figures.js';

export function stitch(m,p,x,y,z,r){
  if(p.season||p.theme||p.kind==='monsoon'){
    m.ellipsoid(x,y,z,r,r,.119*r,pearl,10,4);
    imprint(m,{motif:p.mark,c:p.c,accent:p.gem},x,y,z+.12*r,.864*r);
  }else if(p.field)inlay(m,x,y,z,r,p);
  else crest(m,x,y,z,r,p);
}
const shape=(a,y,r,z=0)=>[r*Math.sin(a),y,.91*r*Math.cos(a)+z];
function collar(m,p){
  m.lathe([[.704,.479,.432,p.shadow,0,.047],[.737,.491,.447,p.edge,0,.069],
    [.766,.491,.447,p.c,0,.079],[.797,.478,.43,p.c,0,.07],[.811,.448,.398,p.shadow,0,.072],
    [.815,.413,.371,p.shadow,0,.072]],32,true);
}
function buckle(m,p){
  piece(m,p,finish.leather,()=>{
    m.lathe([[.327,.398,.366,p.shadow,0,.019],[.34,.422,.386,leather,0,.013],
      [.359,.434,.399,leather,0,.014],[.396,.443,.411,p.edge,0,.014],
      [.41,.444,.41,p.shadow,0,.014],[.415,.412,.38]],32,true);
    for(const d of sides)for(let i=0;i<5;i++){
      const a=d*(.29+i*.144);
      m.group(.438*Math.sin(a),.359,.407*Math.cos(a),a,()=>{
        m.ellipsoid(0,0,0,.012,.009,.006,i%2?p.edge:p.shadow,6,4);
      });
    }
  });
  m.block(0,.372,.411,.154,.102,.042,p.edge,.017);
  m.block(0,.373,.433,.103,.061,.021,p.shadow,.008);
  inlay(m,0,.373,.447,.028,p);
}
function cuirass(m,p,chain){
  if(chain){
    for(let j=0;j<4;j++){
      const h=.448+.066*j,r=.45+.009*j;
      for(let i=0;i<16;i++)m.group(0,h,0,(i+j*.5)*tau/16,()=>{
        const u=Math.sin((i+j*.5)*tau/16);
        const z=r*(.91+.09*u*u);
        m.ellipsoid(0,0,z,.083,.048,.009,p.shadow,7,4);
        m.ellipsoid(0,.011,z+.004,.075,.043,.014,(i+j)%2?p.shine:p.c,8,4);
      });
    }
  }else{
    fluted(m,p);
    if(!m.coarse)m.group(0,-.029,0,0,()=>faulds(m,p.c,p.shadow,p.edge),1.047);
  }
  buckle(m,p);collar(m,p);
  const z=chain?.452:.506;
  m.ellipsoid(0,.596,z,.093,.096,.024,p.shadow,18,7);
  m.ellipsoid(0,.596,z+.013,.086,.089,.022,p.edge,18,7);
  m.ellipsoid(0,.596,z+.029,.074,.078,.017,p.shadow,18,7);
  stitch(m,p,0,.599,z+.046,.068);
}
function wrap(m,p,leatherwear,hide){
  for(const d of sides){
    if(leatherwear||hide){
      m.group(d*.257,.466,.338,d*.622,()=>{
        m.block(0,0,0,.136,.17,.071,p.shadow,.019);
        m.block(0,.024,.037,.14,.077,.036,p.c,.016);
        bead(m,0,.006,.062,.017,p.edge);
      });
      m.curve([[.327*d,.761,.32,.021,p.edge],[.133*d,.636,.424,.024],[0,.558,.439,.024],
        [-.101*d,.459,.415,.022],[-.179*d,.389,.364,.021]],6);
    }else{
      m.group(0,.559,0,0,()=>m.lathe([[-.071,.451,.407,p.shadow],
        [-.048,.461,.417,d<0?p.edge:p.c],[.048,.468,.431,p.shadow],[.069,.475,.43]],22,true),1,0,d*.252);
      for(let j=0;j<3;j++)petal(m,d*.022,.554,.442,.036,.142-.026*j,
        j%2?p.gem:p.edge,-d*(.659+.531*j));
    }
  }
  if(hide||leatherwear)buckle(m,p);
  else m.lathe([[.27,.347,.328,p.shadow],[.309,.389,.344,p.gem],[.329,.386,.341]],21);
  collar(m,p);
  stitch(m,p,0,.578,.459,.081);
}
function robe(m,p){
  for(const d of sides){
    const q=side=>[[d*.334,.734,.323+side],[d*.177,.594,.418+side],[d*.104,.459,.402+side],[d*.228,.261,.29+side]];
    m.curve(q(0).map(a=>[...a,.049,p.shadow]),11);
    m.curve(q(.043).map(a=>[...a,.012,p.edge]),7);
    for(let i=0;i<3;i++)bead(m,d*(.173-.019*i),.598-i*.053,.464,.012,p.gem);
  }
  collar(m,p);
  m.lathe([[.228,.385,.347,p.shadow],[.237,.404,.361,p.edge],
    [.26,.408,.365,p.c],[.274,.405,.362,p.shadow],[.295,.396,.354]],32,true);
  m.ellipsoid(0,.589,.45,.077,.081,.019,p.shadow,14,6);
  stitch(m,p,0,.59,.474,.069);
}
function christmasCoat(m,p){
  switch(p.season){
    case 'santa':
      m.lathe([[.696,.472,.426,pearl,0,.068],[.765,.499,.453,pearl,0,.108],[.808,.468,.435,pearl,0,.078],
        [.811,.418,.384]],22,true);
      for(let i=0;i<14;i++){
        const a=tau*i/14;
        bead(m,...shape(a,.753-.071*Math.max(0,Math.cos(a)),.459),.065,pearl);
      }
      m.box(0,.514,.407,.067,.241,.046,pearl);
      for(const h of [.474,.562])bead(m,0,h,.443,.025,gold);
      buckle(m,p);
      holly(m,.166,.685,.431,.236);
      break;
    case 'nutcracker':
      collar(m,p);buckle(m,p);
      for(let j=0;j<3;j++){
        const y=.461+.076*j;
        m.curve([[-.168,y,.399,.013,p.edge],[0,y-.019,.444,.013],[.168,y,.399,.013]],6);
        for(const d of sides)bead(m,d*.166,y,.411,.024,p.edge);
      }
      break;
    case 'poinsettia':
      cuirass(m,p,false);
      for(let j=0;j<10;j++)petal(m,0,.573,.473+.003*j,.026,j%2?.127:.089,j%2?p.c:p.gem,j*tau/10);
      bead(m,0,.572,.508,.037,p.edge);break;
    case 'choir':
      robe(m,p);
      for(let i=-3;i<=3;i++)bead(m,i*.061,.659+.071*Math.abs(i)/3,.437-.007*i*i,.048,pearl);
      bow(m,0,.581,.458,.343,gold);break;
  }
}
export function shoulder(m,d,p){
  const plate=p.family==='plate'||p.season==='poinsettia';
  if(plate){
    pauldron(m,p,d);
    m.group(.472*d,.771,.23,.225*d,()=>inlay(m,0,0,0,.041,p));
    if(p.rank>=3)for(let i=0;i<2;i++)petal(m,d*(.469+i*.048),.759,.089,.032,.112-i*.018,
      i?p.gem:p.edge,-d*.711);
  }else{
    m.ellipsoid(d*.442,.706,.039,.146,.138,.171,p.c,16,8);
    if(p.season==='nutcracker'){
      m.ellipsoid(d*.441,.785,.042,.164,.056,.176,p.edge,10,4);
      for(let i=0;i<5;i++)m.group(.441*d,.755,.042,d*i*.471,()=>m.frustum(0,-.048,.141,.014,.011,.106,p.edge,6));
    }else if(p.season==='santa'){
      m.frustum(d*.441,.697,.036,.147,.151,.066,pearl,10);
    }else{
      for(let i=0;i<2;i++)bead(m,d*.442,.684+i*.067,.194,.017,p.edge);
    }
  }
}
export function jacketShape(m,p,rack=false){
  const start=m.count;
  piece(m,p,garment(p),()=>garmentShape(m,p,rack));
  drape(m,start,rack?(p.family==='plate'?'plate':'gown'):p.family==='plate'?'mail':'hero',rack);
}
function garmentShape(m,p,rack){
  const family=p.family,long=family==='robes'||p.season==='choir';
  m.lathe([[.228,long?.384:.304,long?.346:.277,p.shadow],[.27,long?.395:.351,long?.351:.313,p.c],
    [.38,.41,.371,p.c],[.541,.456,.41,p.c],[.664,.479,.426,p.c],[.743,.474,.427,p.shadow,0,.062],
    [.776,.451,.41,p.shadow,0,.081],[.782,.413,.369,p.shadow,0,.082]],32,true);
  if(p.season)christmasCoat(m,p);
  else if(family==='plate')cuirass(m,p,p.base.includes('chainbody'));
  else if(long)robe(m,p);
  else wrap(m,p,family==='leather',family==='hide');
  if(p.kind==='lantern'||p.kind==='monsoon'){
    // On a coat the larger second copy sits between the shoulder blades.
    m.group(0,.584,-.428,Math.PI,()=>stitch(m,p,0,0,0,.108));
  }
  if(rack){
    for(const d of sides){
      m.group(.468*d,.597,.048,0,()=>{
        const armoured=family==='plate';
        m.lathe([[-.229,.077,.088,ink,-.017],[-.249,.113,.129,p.shadow,-.016],
          [-.247,.134,.138,p.edge,-.012],[-.231,.136,.139,p.edge,-.012],
          [-.209,.133,.138,p.c,-.012],[-.156,.122,.129,p.shadow,-.019],
          [-.133,.14,.143,p.c,-.022],[-.109,.139,.144,p.c,-.021],
          [-.076,.126,.133,p.shadow,-.016],[-.059,.146,.15,p.c,-.012],
          [.03,.142,.15,p.c],[.104,.133,.14]],18,true);
        if(!armoured)for(let i=-2;i<=2;i++){
          const a=i*.471;
          m.sweep([[.128*Math.sin(a),-.219,.125*Math.cos(a)-.011,.006,p.edge],
            [.119*Math.sin(a+.056),-.157,.122*Math.cos(a)-.01,.005,p.shadow],
            [.143*Math.sin(a+.132),-.112,.139*Math.cos(a)-.012,.002]],6);
        }
      },1,0,.312*d);
      shoulder(m,d,p);
    }
    m.lathe([[.801,.454,.405,p.shadow,0,.071],[.834,.431,.389,p.edge,0,.067],
      [.843,.394,.365,p.shine,0,.069],[.833,.368,.341,p.shadow,0,.072],
      [.773,.351,.318,ink,0,.055],[.53,.215,.191,ink],[.526,0,0]],32,true);
  }
}
export function hem(m,p,rack=false){
  const skirt=p.family==='robes'||p.family==='dancewear';
  const plate=p.family==='plate';
  const bottom=skirt?.119:.183;
  const w=skirt?.455:.402;
  m.lathe([[bottom,w,.918*w,p.shadow],[bottom+.022,w+.005,.918*w,p.edge],
    [bottom+.047,w,.911*w,p.c],[.318,.394,.367,p.shadow],[.342,.407,.375,p.edge],
    [.379,.416,.39,p.c],[.397,.382,.339]],18);
  if(skirt||plate||p.season==='holly'){
    for(let j=0;j<12;j++){
      const a=j*tau/12,u=shape(a-.24,.336,.409),v=shape(a+.24,.336,.409);
      const l=shape(a-.225,bottom+.024,w+.011),r=shape(a+.225,bottom+.024,w+.011);
      const pt=shape(a,bottom-(j%2?.007:.023),w+.008);
      m.quad(u,l,r,v,j%2?p.shadow:p.c);
      m.tri(l,pt,r,p.edge);
      m.rod(...v,...r,.009,p.edge,5);
      if(plate||p.season==='holly')bead(m,...shape(a,.289,.414),.016,p.gem);
    }
  }
  if(p.season==='elf')for(let j=0;j<3;j++)m.frustum(0,.211+.046*j,0,.406,.399,.021,j%2?p.gem:pearl,16);
  if(p.season==='holly')holly(m,0,.271,.389,.276);
  if(p.season==='pudding')for(let j=-4;j<=4;j++)bead(m,...shape(.173*j,.28,.419),.043,pearl);
  m.block(0,.363,.381,.124,.091,.034,p.shadow,.009);
  inlay(m,0,.359,.404,.047,p);
  if(!rack)return;
  m.lathe([[.395,.382,.339,p.c],[.423,.387,.348,p.edge],[.431,.37,.333,p.shadow],
    [.419,.352,.307,ink],[.233,.24,.218,ink],[.23,0,0]],26,true);
  if(!skirt)for(const d of sides){
    m.group(d*.174,0,0,.057*d,()=>m.lathe([[-.153,.134,.129,p.shadow],
      [-.105,.149,.143,p.c],[-.061,.146,.14,p.c,.014],[.018,.142,.158,p.c,.019],
      [.066,.154,.148,p.shadow,.012],[.11,.166,.139,p.c],
      [.162,.156,.16,p.c,-.023],[.239,.179,.172]],18,true));
    m.ellipsoid(d*.176,.02,.131,.113,.116,.049,p.shadow,9,6);
    inlay(m,d*.176,.021,.181,.077,p);
    m.group(.175*d,0,0,.057*d,()=>{
      m.lathe([[-.36,.083,.091,ink,-.021],[-.357,.113,.111,p.edge,-.021],
        [-.327,.126,.119,p.c,-.018],[-.273,.117,.122,p.c,-.016],
        [-.217,.139,.141,p.shadow,-.02],[-.144,.145,.15,p.edge,-.009],
        [-.118,.149,.151,p.c],[-.09,.141,.146]],16,true);
      if(plate)for(const side of sides)m.curve([[.071*side,-.105,.139,.013,p.edge],
        [.056*side,-.208,.122,.012],[.022*side,-.329,.108,.005]],6);
    });
  }
}

function fringe(m,p,y,r){
  for(let i=0;i<9;i++)bead(m,r*Math.sin(i*tau/9),y,r*Math.cos(i*tau/9),.024,pearl);
}
function knits(m,p,d,rack){
  const polar=p.season==='polar',snow=p.season==='snowman';
  const plate=p.family==='plate',silk=p.family==='dancewear';
  const wrap=['gladiator','monk','brawler'].includes(p.job);
  const fur=polar||snow;
  if(wrap){
    // Rolled boxing wraps overlap, but leave the wrist opening clear.
    m.lathe([[.087,.064,.068,ink],[.139,.087,.091,p.shadow],[.193,.095,.096,p.c],
      [.224,.107,.108,p.edge],[.228,.109,.109,p.edge],[.226,.094,.094,p.shadow],
      [.188,.088,.089,ink],[.106,.076,.076,ink],[.101,0,0,ink]],16,true);
    for(let i=0;i<6;i++)m.group(0,.038*i+.004,0,0,()=>{
      const c=i%2?p.c:p.shadow;
      m.lathe([[-.026,.103,.103,p.shadow],[-.021,.111,.111,c],[.021,.11,.11,c],
        [.024,.098,.098,p.shadow]],16,true);
    },1,0,d*(i%2?.186:-.13));
  }else{
    m.lathe([[.041,.093,.093,p.c],[.098,.103,.103,p.c],[.129,.108,.108,p.shadow],
      [.153,.117,.117,p.shadow],[.164,.111,.111,p.c]],16,true);
    m.lathe([[.108,.092,.092,p.c],[.139,.111,.111,p.shadow],[.177,.118,.118,p.c],
      [.212,.118,.118,p.edge],[.227,.116,.116,p.edge],[.223,.103,.103,p.shadow],
      [.197,.087,.087,ink],[.124,.081,.081,ink],[.123,0,0,ink]],16,true);
    if(plate)for(let i=0;i<2;i++)m.frustum(0,.039+i*.054,0,.109,.101,.047,i?p.c:p.shine,9);
    if(silk)for(let j=0;j<3;j++)m.frustum(0,.083+.025*j,0,.114,.114,.012,j%2?p.c:p.edge,10);
  }
  welt(m,.231,0,.126,p);
  if(fur)fringe(m,p,.206,.11);
  if(p.season==='cracker')for(let j=0;j<9;j++)m.group(0,0,0,j*tau/9,()=>{
    m.tri([-.036,.201,.113],[.036,.201,.113],[0,.286,.158],j%2?p.gem:p.c);
  });
  const main=polar?pearl:plate?p.shadow:p.c;
  if(rack||polar){
    fingers(m,d,p,main,plate,polar);
  }else closedHand(m,d,main,p.c,true);
  if(p.base==='raid_forge_grips'){
    for(let i=0;i<3;i++){
      const y=.136-i*.061;
      m.block(0,y,.081,.159,.063,.053,i===1?0xa45727:p.edge,.009);
      for(const f of sides)bead(m,f*.059,y,.112,.011,p.gem);
    }
    for(let i=-1;i<=1;i++)m.ellipsoid(i*.055,-.064,.068,.033,.041,.033,p.edge,7,4);
  }else if(polar)m.ellipsoid(0,-.019,.095,.051,.041,.012,0xef9d77,8,5);
  else if(snow)snowCrystal(m,0,-.011,.104,.119,pearl);
  else if(p.season==='bauble'){
    bead(m,0,.116,.104,.058,p.gem);
    badge(m,0,.12,.162,.026,pearl);
  }else if(p.theme==='phoenix')for(let i=-1;i<=1;i++){
    m.sweep([[.053*i,-.036,.072,.021,p.edge],[.055*i,-.106,.098,.022],[.067*i,-.212,.059,0]],6);
  }else if(p.job==='pistoler'||p.job==='archer'){
    for(const f of sides)m.rod(.047*f,.016,.096,.068*f,.153,.098,.014,p.edge,5);
    inlay(m,0,.082,.103,.029,p);
  }else if(p.job==='durian_seller') {
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)bead(m,i*.046,j*.046,.092,.017,p.gem);
  }else if(p.job==='estate_technician')m.box(0,.081,.104,.139,.041,.017,p.edge);
  else{
    m.ellipsoid(0,.109,.101,.067,.063,.015,p.shadow,8,4);
    stitch(m,p,0,.109,.116,.043);
  }
}
export function handGear(m,d,p,rack=false){
  rigid(m,'wrist:'+p.id+':'+d+':'+rack,b=>piece(b,p,garment(p),()=>knits(b,p,d,rack)));
}
export function pairOfGloves(m,p){
  for(const d of sides)m.group(d*.166,-.006,0,.206*d,()=>handGear(m,d,p,true),1,.193,-d*.119);
}

function footwear(m,d,p){
  const {season:k,theme:t,job:id}=p;
  const plate=p.family==='plate'||id==='juggernaut',soft=p.family==='dancewear'||p.family==='robes'||id==='dancer'||id==='ninja';
  const runner=id==='delivery_rider'||id==='unemployed',hoof=k==='reindeer'||k==='carousel';
  const main=hoof?p.shadow:t==='rabbit'?pearl:p.c;
  m.lathe([[-.086,.106,.139,ink,.004],[-.066,.131,.178,runner?pearl:p.shadow,.011],
    [-.038,.14,.183,main,.012],[-.011,.132,.178,main,.011],[.039,.121,.147,main,-.011],
    [.068,.108,.11,main,-.038],[.117,.106,.101,main,-.038],[.139,.117,.114,p.edge,-.038],
    [.156,.114,.109,p.edge,-.038],[.158,.088,.084,p.shadow,-.038],[.074,.078,.067,ink,-.038],
    [.053,0,0,ink]],19,true);
  treads(m,p,runner);
  welt(m,.163,-.038,.119,p);
  if(hoof){
    for(const f of sides)m.ellipsoid(.053*f,-.022,.101,.074,.051,.09,p.c,9,5);
    if(k==='carousel'){
      for(const f of sides)petal(m,f*.074,.05,.081,.028,.094,p.gem,-f*.336);
      m.rod(-.086,.01,.133,.086,.01,.133,.016,gold,7);
    }else{
      m.group(0,.112,-.042,0,()=>fringe(m,p,0,.098));
      holly(m,0,.069,.099,.152);
    }
  }else if(k==='sleigh'){
    for(const f of sides)m.curve([[.106*f,-.057,-.178,.013,gold],[.106*f,-.065,.133,.013],
      [.097*f,-.037,.207,.011],[.092*f,-.006,.201,.007]],6);
    inlay(m,0,.071,.093,.036,p);
  }else if(k==='bells'){
    m.curve([[0,0,.071,.062,p.c],[0,.001,.172,.036],[0,.041,.214,.016]],7);
    bell(m,0,.037,.203,.166,p.edge);
  }else if(t==='rabbit'){
    for(const f of sides)m.group(.038*f,.067,.079,0,()=>{
      m.ellipsoid(0,0,0,.022,.069,.022,pearl,7,5);
      m.ellipsoid(0,0,.017,.013,.046,.009,p.gem,7,4);
    },1,0,-f*.227);
    bead(m,0,.057,-.151,.042,pearl);
  }else if(p.base==='raid_tempest_treads'){
    m.group(d*.104,.041,-.018,d*Math.PI/2,()=>{
      for(let j=0;j<4;j++)petal(m,0,0,.023,.029,.193-.023*j,j%2?p.gem:p.edge,-d*(.464+j*.379));
      inlay(m,0,0,.041,.047,p);
    });
    stroke(m,[[.031,.138,.067],[-.033,.084,.091],[.019,.076,.111],[-.025,.021,.167]],.014,p.gem);
  }else if(plate){
    for(let i=0;i<3;i++){
      const z=.137-i*.037,h=.028+.021*i;
      const c=i===1?p.shine:p.c;
      m.ellipsoid(0,h-.017,z-.013,.123-.005*i,.041,.067,c,14,7);
      m.curve([[-.111,h-.022,z,.004,p.shadow],[-.083,h+.011,z+.004,.005,p.shadow],
        [0,h+.024,z+.012,.004,p.shadow],[.083,h+.011,z+.004,.005,p.shadow],[.111,h-.022,z,.004,p.shadow]],7);
      for(const sign of sides)bead(m,sign*.096,h+.002,z,.008,p.edge);
    }
    if(id==='juggernaut')for(let i=-1;i<=1;i++)m.box(.086*i,-.066,.174,.065,.043,.05,p.edge);
    inlay(m,0,.081,.089,.043,p);
  }else if(soft){
    for(const f of sides)m.rod(-f*.099,.025,.081,f*.074,.076,.027,.013,p.edge,5);
    if(id==='dancer')bow(m,.102*d,.124,.007,.142,p.gem);
    else inlay(m,0,.066,.092,.031,p);
  }else{
    laces(m,p,d,runner);
    if(t==='kingfisher')for(let i=0;i<3;i++)petal(m,d*.094,.031,.061,.021,.117-.021*i,p.gem,-d*(.361+.328*i));
    m.group(d*.113,.074,-.022,d*Math.PI/2,()=>stitch(m,p,0,0,0,.043));
  }
}
export function bootShape(m,d,p){
  rigid(m,'soles:'+p.id+':'+d,b=>piece(b,p,p.family==='plate'?finish.metal:finish.leather,()=>footwear(b,d,p)));
}
export function pairOfBoots(m,p){
  for(const d of sides)m.group(.169*d,0,0,d*.283,()=>bootShape(m,d,p),1,-.109);
}
