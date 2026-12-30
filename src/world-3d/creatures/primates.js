import {simianTail,simianProfile,forage} from '../forms/arboreal.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {contour,marking} from './contour.js';
import {iris,shade,sides,pearl,rose,dark} from './shapes.js';
import {ruff} from './detail.js';
import {tuft} from './tufts.js';
import {vane} from './vanes.js';

// Each finger bends at the knuckle and the first joint. The thumb is
// opposed to the other digits, including when holding a brush or fruit.
export function grasp(m,d,c,closed=false,nail=0xfddaba){
  const base=shade(c,.629),tip=shade(c,1.22);
  const clenched=closed?1:0;
  surface(m,finish.skin,()=>{
    contour(m,[[-.092,0,.01,.01],[-.063,.049,-.037,.044],
      [.007,.084,-.048,.062],[.053,.079,-.044,.047],[.078,0,.01,.01]],c,{belly:base,n:10});
    for(let i=0;i<4;i++){
      const x=d*(.04*i-.057),z=.109-.013*(i-1.25)**2;
      const s=closed?.052:z+.031;
      const v=closed?-.072:-.037;
      const r=.021-.003*Math.abs(i-1);
      m.sweep([[x,.026,.018,r,c],[x,.022,z*.687,r*1.24,tip],
        [x*1.072,.009,z,r,c],[x*1.182,-.021-clenched*.01,z+.014,r*.91,c],
        [x*1.183,v,s,r*.671,base],[x*1.19,v,s+.006,.002,base]],6,true);
      if(!m.coarse)m.ellipsoid(x*1.155,-.008,z+.014,.011,.014,.005,nail,6,4);
    }
    m.curve([[-.042*d,.017,-.042,.023,c],[-.084*d,.042,-.006,.028,c],
      [-.098*d,.042,.044,.023,tip],[d*(closed?-.055:-.113),closed?.009:-.005,.082,.012,c]],7);
  });
}

export function simianFace(m,p,{ape=false,leaf=false,chief=false,c,fur,skin,paw}){
  const {reach=1,mane=1,fan=1,stage,habitat,rays=3}=p.form||{};
  const white=stage==='elder'||stage==='ancient'||habitat==='pale';
  const mask=ape?0x613429:leaf?0x3e3446:skin;
  const tip=white?0xf7dbac:shade(fur,1.176),edge=shade(c,.553);
  const attack=chief?p.drive:p.hit;
  const w=ape?.273:chief?.237:.248;
  const macaque=!ape&&!leaf&&!chief;
  const skull=contour(m,[[-.241,0,-.016,-.016],[-.201,w*.497,-.103,.116],
    [-.127,w*.881,-.163,.187,.147],[-.056,w,-.193,.226,.08],
    [.048,w*.97,-.207,.211,.029],[.112,w*.861,-.184,.174,.072],
    [.179,w*.596,-.161,.132,-.11,mask],[.219,.079,-.11,.092,0,mask],[.238,0,-.014,-.014]],
  c,{belly:shade(c,.813),back:fur,n:20});
  for(const d of sides){
    const ear=ape?.068:leaf?.059:chief?.083:.107;
    m.group(d*(w-.011),.026,.103,d*.464,()=>pinna(m,d,ear*(.639+.361*fan),ear*1.078,c,leaf?paw:0xe8856c));
    for(let i=0;i<(leaf?4:3);i++){
      const [x,y,z]=skull(-.059,d*(.947+i*.405),-.018);
      const v=.089*mane+.017*i;
      if(macaque){
        tuft(m,x,y+.016,z,(.067+i*.016)*d,-.039-i*.016,-.212*reach,.062,c,fur,[d,.55,0],.421);
        continue;
      }
      m.curve([[x,y,z,.054,edge],[x+.056*d,y-v*.134,z-.031,.049,fur],
        [x+.107*d,y+(ape?-v:leaf?.056:-.046)-.017*i,z-.077,.028,i===2&&leaf?pearl:tip],
        [x+(.124+.021*i)*d,y+(ape?-v*1.781:leaf?.073:-.096),z-.154*reach,.001,tip]],6);
    }
    if(!ape&&!leaf){
      // Soft golden guard hairs fan across the cheek and turn into
      // the beard. Their roots follow the jaw at every reach.
      const count=m.coarse?3:6;
      for(let i=0;i<count;i++){
        const u=i/(count-1);
        tuft(m,d*(.158-.076*u*u),.008-.143*u,.169+.032*u,
          d*(.113+.035*Math.cos(12*u)),-.034-.068*u,-.077,
          m.coarse?.063:.041,chief?fur:c,tip,[d*.782,-.211,1],.493);
      }
    }
    if(!m.coarse){
      ruff(m,w*d*.737,-.103,.076,d*1.099,-.12,.079,(ape?.216:.111)*mane,c,tip);
      marking(m,skull,[[-.158,.219*d,.002],[-.04,.374*d,.017],[.109,.631*d,.021],
        [.157,.887*d,.005]],edge);
    }
  }
  const crest=chief?3:Math.min(7,rays+2);
  for(let i=0;i<crest;i++){
    const u=i/(crest-1)*2-1,x=u*.125;
    const h=(chief?.005:ape?.018:leaf?.028:.013)*fan+.012*Math.sin(i*3.18+.73);
    if(macaque){
      tuft(m,x*.92,.144-.033*u*u,.103,.071+.051*u,
        .084+.021*(1-u*u)+h,-.277*reach,.064,fur,tip,[0,1,.126],.916);
      continue;
    }
    m.curve([[x*.657,.129,.126,.037,c],[x*.847,.171+h,.097,.052,fur],
      [x+.023,.196+h-.044*u*u,.041,.042,c],
      [x+.054,.214+h*1.38-.051*u*u,-.054,.022,tip],
      [x+.084,.223+h*2.074-.074*u*u,-.16*reach,.001,fur]],7);
  }
  // Continuous cheek and muzzle, with a low bridge below the brow.
  surface(m,finish.skin,()=>{
    contour(m,[[.041,0,-.032,-.032],[.122,.192,-.177,.127,-.048],
      [.183,.193,-.181,.118,.043],[.219,.153,-.158,.089,.094],
      [.244,.107,-.162,.019,-.11],[.284,.106,-.156,-.021,-.172],
      [.321,.081,-.117,-.044],[.344,0,-.086,-.086]],mask,{n:18,belly:shade(mask,.845),back:shade(mask,1.142)});
  });
  for(const d of sides){
    const x=d*.098;
    m.group(x,.028,.215,d*.314,()=>{
      const r=chief?.039:leaf?.055:.046;
      m.ellipsoid(0,.01,-.009,r*1.547,r*1.417,.027,leaf?pearl:shade(mask,.785),11,6);
      iris(m,0,.003,.012,r,ape?0x733e24:0x8f5428,0xfffdf5,.974);
      m.curve([[-r*.989*d,-.011,.022,.004,edge],[d*.013,-r,.024,.007,shade(skin,.671)],
        [d*r*1.156,-.021,.009,.002,mask]],6);
    });
    const lift=(chief?.039:-.014)+.019*attack;
    m.curve([[d*.019,.087-lift,.224,.011,edge],[d*.081,.118,.218,chief?.025:.014,edge],
      [d*.142,(chief?.137:.106)+.008*attack,.198,chief?.021:.01,fur],[d*.203,.083,.126,.006,tip]],8);
    if(!ape&&!leaf){
      m.group(.141*d,-.047,.223,d*.61,()=>{
        m.ellipsoid(0,0,.004,.05,.033,.012,rose,9,5);
        for(let i=-1;i<2;i++)m.rod(d*.014*i,-.013,.018,d*(.012+.014*i),.009,.018,.0025,0x9c4433,4);
      });
    }
    surface(m,finish.skin,()=>{
      m.ellipsoid(.027*d,-.028,.291,.035,.029,.026,paw,9,5);
      m.ellipsoid(.024*d,-.031,.311,.012,.009,.007,0x522521,7,4);
    });
    if(!m.coarse&&!ape)for(let i=0;i<3;i++)m.sweep([[d*(.117+i*.014),-.066-i*.019,.205,.002,fur],
      [d*(.207+.017*i),-.102-i*.01,.222,.001,tip]],4,true);
  }
  const open=chief?attack:(ape||leaf?.088:.544)+.431*attack;
  const lip=ape?0x985038:leaf?0x77544e:0x643027;
  m.group(0,-.123,.191,0,()=>{
    contour(m,[[-.092,0,0,0],[.007,.108,-.061,.032],[.078,.099,-.054,.038],
      [.121,.061,-.026,.027],[.138,0,.008,.008]],skin,{belly:shade(skin,.851),back:lip,n:12});
    if(ape||white)ruff(m,0,-.048,.071,0,.032,.093,.106*mane,ape?fur:tip,white?pearl:tip,6);
  },1,.448*open);
  if(open>.171){
    m.ellipsoid(0,-.125,.319,.074,.007+open*.047,.022,dark,11,6);
    for(const d of sides)m.sweep([[d*.054,-.101,.322,.013,pearl],[d*.049,-.155,.334,.001]],6);
    m.ellipsoid(0,-.127-.026*open,.331,.041,.011,.011,rose,9,5);
  }
  const dip=chief?-.034:.032;
  m.curve([[-.099,-.109+dip,.276,.003,lip],[-.069,-.112,.32,.009,lip],
    [0,-.103-dip*.14,.342,.007,lip],[.069,-.112,.32,.009,lip],[.099,-.109+dip,.276,.003,lip]],6);
}

// Scapula to wrist. Let the elbow flex between the two controls and
// comb the upper coat towards the moving elbow.
export function forearm(m,d,shoulder,elbow,wrist,r,c,tip){
  const at=(a,b,u,v,col)=>[...a.map((x,i)=>x*(1-u)+b[i]*u),r*v,col];
  const shadeC=shade(c,.683);
  m.sweep([at(shoulder,elbow,-.36,.693,shadeC),at(shoulder,elbow,-.016,.986,c),
    at(shoulder,elbow,.382,1.13,c),at(shoulder,elbow,.686,.931,tip),[...elbow,r*.735,c],
    at(elbow,wrist,.275,.92,c),at(elbow,wrist,.66,.784,c),
    at(elbow,wrist,.94,.546,tip),at(elbow,wrist,1.05,.46,shadeC)],m.coarse?7:12,true);
  if(!m.coarse){
    for(let i=0;i<3;i++){
      const [x,y,z]=at(shoulder,elbow,(i+.1)*.307,1,tip);
      m.curve([[x+.59*d*r,y,z,r*.31,shadeC],[x+d*r,y-r*.32,z-r*.18,r*.382,c],
        [x+d*r*1.34,y-r*.767,z-r*.372,r*.178,tip],
        [x+d*r*1.464,y-r*1.12,z-r*.73,.001,c]],6);
    }
  }
}
export function simianChest(m,p,c,k,ape=false){
  const {mane=1}=p.form||{};
  m.lathe([[-.318,0,0,c,-.128],[-.269,.134,.149,c,-.111],[-.164,.203,.196,c,-.092],
    [-.04,.205,.192,c,-.061],[.114,ape?.291:.234,.191,c,-.017],
    [.186,ape?.277:.218,.166,shade(c,1.143),.009],[.237,.136,.108,c,.032],[.282,0,0,c,.046]],18,true,true);
  m.lathe([[-.268,0,0,c,.031],[-.203,.106,.053,k,.068],[-.084,.137,.066,k,.086],
    [.089,.153,.072,k,.119],[.167,.104,.057,k,.141],[.231,0,0,k,.102]],14,true,true);
  for(const d of sides){
    ruff(m,d*.104,.103,.129,d*.505,.087,.102,.136*mane,k,shade(k,1.128));
    ruff(m,d*.169,.064,-.071,d*1.526,.064,.126,.174*mane,c,shade(c,1.126));
  }
}
function parasol(m,p,hand,reach,fan){
  const {stage,habitat}=p.form||{};
  const old=stage==='elder',high=stage==='ancient';
  const [x,y,z]=hand,h=(high?1.374:old?1.306:1.113)+.036*p.step-.054*p.hit;
  const pivot=old&&habitat?.137:old?.777:x*.679;
  const roll=old?(habitat?.594:-.621):habitat?.244:-.176;
  m.curve([[x,y-.092,z,.021,0x716019],[x+.021,y+.166,z,.019,0x557226],
    [(x+pivot)*.511,h-.137,.051,.022],[pivot,h,.052,.015]],7);
  m.group(pivot,h,.052,0,()=>{
    const count=high?11:old?5:8;
    for(let j=0;j<count;j++){
      m.group(0,0,0,j*2*Math.PI/count,()=>{
        const length=.389*reach*.36+(high?.364:old?.292:.237)+.043*Math.sin(j*2.21);
        const rows=[];
        for(let i=0;i<=8;i++){
          const u=i/8,z=u*length,r=(.053*Math.sin(u*Math.PI)+(old?.164:.106)*u)*(i===8?.141:1);
          const h=(old?-.213:high?-.086:-.127)*u*u+.057*Math.sin(u*3.141);
          rows.push([[-r,h-.018,z],[r,h-.016,z]]);
        }
        const at=vane(m,rows,j%2?0x638824:0x769d1c,0x355724,{axis:[0,1,0],camber:.047,vein:0xb5d151});
        const rib=rows.map((r,i)=>[...at(i/8,.496,.006),.012-i*.001,0xb7d858]);
        m.sweep(rib,5);
      });
      if(habitat||high)for(let i=0;i<2;i++){
        const a=j*2*Math.PI/count;
        m.curve([[0,0,0,.014,0x568a27],[.12*Math.cos(a),.061,.117*Math.sin(a),.037,0x82b632],
          [.27*Math.cos(a),.183-.093*i,.179*Math.sin(a),.001,0xf5be43]],6);
      }
    }
  },.811+.189*fan,old?.167:-.097,roll);
}
export function monkey(m,p){
  const {t,step,hit,key}=p,{fan=1,mane=1,reach=1,habitat}=p.form||{};
  const ape=key==='orangutan',leaf=key==='banded_leaf_monkey';
  const c=ape?0xc9551c:leaf?0x544d64:0x985124;
  const skin=leaf?0xb8a2a3:ape?0xb47855:0xffc48e;
  const fur=ape?0xf38628:leaf?0x8e87a2:0xcc772a;
  const paw=ape?0x8c4935:leaf?0x342a3b:0xd78952;
  const {stage}=p.form||{};
  const pick=leaf||stage==='elder'||stage==='young'||stage==='wild'||habitat&&stage!=='feral'&&stage!=='dire';
  const rise=leaf?.109:stage==='young'?-.021:stage==='elder'?(ape?.144:.097):stage==='dire'?.054:0;
  const rest=!ape&&!leaf&&!stage&&!habitat?(1-(p.walk||0))*(1-hit):0;
  const y=.407-.057*rest+rise+.021*Math.sin(4*t)+.034*Math.abs(step)-hit*.072;
  m.group(0,y,-.039,.102*step,()=>simianChest(m,p,c,leaf?pearl:ape?fur:skin,ape),1,.174+.21*hit);
  if(!ape)simianTail(m,p,leaf,y,c,fur);
  for(const d of sides){
    const foot=[d*(ape?.221:.182)+.055*d*rest,.05+.054*Math.max(0,d*step),-.061-.088*d*step+.085*rest];
    const knee=[d*(ape?.232:.203)+.066*d*rest,y-.173,.011+.038*rest];
    m.curve([[d*.113,y-.094,-.179,.103,c],[d*.181,y-.13,-.119,.129,fur],
      [...knee,.104,c],[foot[0],foot[1]+.044,foot[2]-.051,.061,c],[...foot,.036,paw]],10);
    m.group(...foot,d*.203,()=>grasp(m,d,paw),.883);
    const carry=pick&&!ape&&d===(habitat?-1:1);
    const pose=carry?(stage==='young'?.133:stage==='elder'?(habitat?.247:.359):.212)+.027*Math.sin(5*t):ape&&d>0?(stage==='elder'?.367:.191):.064;
    const hand=[d*((ape&&stage==='elder'?.453:ape?.394:carry?.289:leaf?.223:stage==='feral'?.313:.171)+.069*hit),pose+.061*Math.max(0,-d*step)+(carry?.133:.216)*hit,
        .208+.076*step*d+.32*hit+(carry?.079:0)+.057*rest];
    const elbow=[d*(ape?.39:carry?.311:.247),y-.073+.07*hit,.088+.071*hit];
    forearm(m,d,[d*.179,y+.124,.014],elbow,hand,(ape?.109:leaf?.058:.072)*(.839+.161*mane),c,fur);
    if(ape)ruff(m,elbow[0],elbow[1]+.013,elbow[2],d*1.112,.111,.114,.188,c,fur,6);
    if(leaf)m.sweep([[...hand,.044,pearl],[hand[0],hand[1]+.06,hand[2]-.039,.053,pearl]],8);
    m.group(...hand,d*.147,()=>grasp(m,d,paw,carry||ape&&d>0||hit>.3),ape?1.073:.832,hit*.696);
    if(ape&&d===1)parasol(m,p,hand,.726+.274*reach,fan);
    if(carry)m.group(...hand,.147*d,()=>forage(m,p,d,leaf),leaf?1:.852,hit*.696);
  }
  m.group(0,y+.274,.121+.095*hit,.079*step+(stage==='elder'?(habitat?-.231:.184):0)*(1-hit),()=>{
    simianFace(m,p,{ape,leaf,c,fur,skin,paw});
    simianProfile(m,p,c,fur,leaf,ape);
    if(!ape&&habitat&&stage==='dire')for(const d of sides)
      ruff(m,.179*d,-.09,.077,d*.973,.109,.132,.239,c,fur,6);
    if(habitat==='russet'||habitat==='local')for(const d of sides)
      ruff(m,d*.173,-.021,.142,d*.67,.161,.064,.152*mane,c,fur,4);
  },ape?1.087:leaf?.918:1.084,-.024+.165*hit-.103*rest,-.051*step);
}
