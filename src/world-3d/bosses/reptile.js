import {frill,spinal} from './mudflat.js';
import {contour,plate} from '../creatures/contour.js';
import {skull,lowerJaw} from '../creatures/saurian.js';
import {toadFace} from '../creatures/amphibian.js';
import {joint,sides,shade,gold,brass,gleam,cream,leaf,rosette} from './forms.js';
import {sculpture,tau} from './finish.js';

const yolk=0xffc340,honey=0xe6a240,cocoa=0x774731,reed=0x799938,flax=0xfee199;
function spots(m,x,y,z,d,size){
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    m.ellipsoid(x+Math.cos(a)*size*.43*d,y+.1*size*Math.cos(a),z+Math.sin(a)*size*.628,.023,.022,.022,yolk,7,4);
  }
}
function back(m,p,white,chip){
  const {c,k}=p;
  const width=white?.317:.302;
  const hide=contour(m,[[-.532,0,-.023,-.023],[-.451,width*.464,-.131,.101],
    [-.292,width*.827,-.188,.181],[-.171,width*.976,-.213,.229],
    [.004,width,-.226,.226],[.149,width*.814,-.193,.184],
    [.247,width*.654,-.141,.162],[.327,width*.517,-.114,.221],
    [.433,0,.084,.084]],c,{n:18,belly:white?0xffebc9:0xffc739});
  if(!chip)for(const d of sides)for(let j=0;j<8;j++){
    const z=-.367+.083*j;
    const length=white?.068:.052;
    for(let i=0;i<2;i++)plate(m,hide,z,d*(.309+i*.591),length,.346,
      white?shade(c,j%2?.878:.95):j%3===1?honey:reed,i?.033:.057);
  }
  if(white) {
    for(let i=-2;i<=2;i++){
      if(chip&&i>0)continue;
      m.group(0,.207-.016*i*i,.121*i-.034,0,()=>{
        m.sweep([[0,-.041,0,.094,c],[0,.014,-.017,.081,cream],[0,.074,-.047,.051,c],[0,.133,-.066,.003,gleam]],8);
      },1,.11*i);
    }
    for(const d of sides){
      if(chip&&d>0)continue;
      for(let j=-1;j<=1;j++){
        const z=.059*j-.044;
        m.curve([[.041*d,.237,z,.016,cocoa],[.144*d,.206,z-.039,.035,brass],
          [.231*d,.137,z+.031,.031,cocoa],[.289*d,.064,z+.071*j,.021,brass],[.302*d,-.103,z+.19*j,.006,cocoa]],7);
        if(j!==0)leaf(m,.184*d,.204,z,d*1.096+j*.713,.178,reed,.348);
      }
    }
  }else{
    if(!chip)for(const d of sides)for(let i=0;i<4;i++)spots(m,d*.214,.139-.016*i,.137*i-.26,d,.094);
    if(chip)return;
    rosette(m,.02,.186,-.121,.312,reed,9,.078,.256);
    // The frog rides in a pocket of leaves between the shoulders.
    m.group(.017,.279,-.119,0,()=>{
      toadFace(m,0xa9c93a,flax);
      for(const d of sides)m.curve([[d*.219,.019,-.066,.043,reed],
        [d*.307,-.054,.063,.066,reed],[d*.221,-.106,.137,.027,flax]],7);
    },.491,.014,.049);
    for(const d of sides)for(let i=0;i<5;i++) {
      const z=.124*i-.31,x=d*(.266-.018*Math.abs(i-2));
      for(let j=0;j<2;j++)m.ellipsoid(x-.011*d*j,.041+j*.056,z,.042,.034,.039,
        (i+j)%2?0x6a942b:0xe9c246,7,5);
    }
  }
}
function tail(m,p,white,chip,y) {
  const c=p.c;
  const edge=white?cream:honey;
  const rows=[[0,y,-.242,.16,c],[-.124,.19,-.409,.144,c],[-.298,.24,-.483,.105,edge]];
  const n=chip?3:10;
  const lash=p.drive*(chip?.49:1);
  for(let i=0;i<n;i++){
    const u=i/9,a=(white?1.87:2.863)*u;
    const x=p.form?.lair?(white?-.391-.212*Math.sin(a)+.679*u*u:
      -.39-.242*Math.sin(a+.24)+.106*u):white?-.387-.193*Math.sin(a+.39)+.292*u*u:
        -.345-.314*Math.sin(a-.016)+.208*u*u;
    const z=-.429+.136*u+.254*lash+.046*p.beat*u;
    const h=.382+(p.form?.lair?(white?.266:.441):white?.177:.438)*Math.sin(a*.837)+.064*u-.149*u*lash;
    const r=.096-.09*u;
    rows.push([x,h,z,r,white||i%2?c:edge]);
    if(!m.coarse&&i%2===0&&!white)m.ellipsoid(x+r*.054,h,z+r*.841,r*.316,r*.156,r*.17,gleam,6,4);
    if(white&&i%2===0&&i<8)m.frustum(x-r*.342,h+r*.713,z-.013,r*.619,0,r*1.494,cream,7);
  }
  m.curve(rows,11);
}
function mask(m,p,white){
  const c=p.c;
  skull(m,white?'crocodile':'monitor',c,white?brass:honey,white?cream:flax);
  if(!white&&!m.coarse)for(const d of sides)spots(m,.091*d,.061,-.041,d,.069);
  if(p.form?.lair)for(const d of sides){
    m.sweep([[d*.061,.033,.126,.024,c],[d*.108,.071,.043,.026,white?gleam:honey],
      [d*.167,.093,-.081,.015,brass],[d*.204,.137,-.131,0,gold]],7,true);
  }
  if(white)m.group(0,-.118,0,0,()=>{
    m.frustum(0,.192,-.021,.081,.082,.045,brass,10);
    m.curve([[0,.211,-.021,.06,gold],[.024,.259,-.011,.057,yolk],[-.016,.312,-.038,.031,gold],
      [.006,.363,-.071,.008,gleam]],9);
    m.frustum(0,.21,-.021,.089,.087,.014,gleam,11);
  },.931);
}
export function monitor(m,p){
  const white=p.key==='buaya_putih';
  const y=.294+.041*Math.abs(p.step)-.067*p.prep+.016*p.beat;
  joint(m,p,2,-.438,.499,-.316+.24*p.drive,.131,hurt=>tail(m,p,white,hurt,y));
  m.group(0,y,.064*p.drive,0,()=>{
    if(p.form?.lair&&!p.arm)spinal(m,p,white);
    else if(!p.arm){
      for(const d of sides)for(let i=0;i<5;i++){
        const x=(.121+i*.011)*d,z=.121-i*.118;
        if(white){
          const h=.319+.07*Math.sin(i*.96);
          m.sweep([[x,.134,z,.064,0xcfbda6],[x+.023*d,.23,z-.016,.067,cream],
            [x+.06*d,h,z-.046,.032,0xffd991],[x+.083*d,h+.067,z-.111,.002,cream]],6);
        }else{
          const length=.214-.014*i;
          leaf(m,x,.173,z,d*(.865+.208*i),length+.112,0x43a046,.442);
          m.curve([[x,.102,z,.036,reed],[x*1.349,.237,z-.069,.029,0x2c782b],
            [x*1.541,.24,z-.126,.016,reed]],6);
          if(i%2)rosette(m,x*1.563,.261,z-.116,.129,honey,5);
        }
      }
    }
    joint(m,p,0,.184,.144,-.131,.181,hurt=>sculpture(m,p.key+'/ridge/'+p.c+'/'+hurt,q=>back(q,p,white,hurt)));
  });
  for(const d of sides)for(const k of sides) {
    const foot=p.step*d*k;
    const x=d*.278,z=k*.206+foot*.125-.013;
    const h=.073+.049*Math.max(0,foot);
    m.curve([[d*.171,y+.019,k*.151,.109,p.c],[d*.302,h+.089,z-.096,.109,p.c],
      [x,h+.059,z-.027,.086,p.c],[x,h,z,.074,p.c]],10);
    if(!white&&!m.coarse)spots(m,x,h+.171,z-.061,d,.091);
    m.group(x,h,z,d*(k>0?.491:1.018),()=>{
      contour(m,[[-.103,0,0,0],[-.067,.061,-.041,.058],
        [.009,.103,-.049,.044],[.081,.086,-.043,.023],[.126,0,-.014,-.014]],
        p.c,{n:10,belly:flax});
      for(let j=-2;j<=2;j++){
        const end=.214-.021*j*j;
        m.sweep([[j*.032,0,.041,.027,p.c],[j*.049,-.027,.071,.024,white?cream:honey],
          [j*.067,-.039,end-.043,.018,p.c],[j*.073,-.033,end,.013,brass],
          [j*.077,-.059,end+.036,0,gleam]],6,true);
      }
    });
  }
  const pitch=white?-.068:-.059,h=y+.107+.067*p.prep;
  m.group(.033*p.step,h,.361+.21*p.drive,-.039*p.step,()=>{
    if(p.form?.lair&&!p.arm)frill(m,p,white);
    sculpture(m,(p.form?.id??p.key)+'/head/'+p.c,q=>mask(q,p,white));
    joint(m,p,1,0,-.043,white?.391:.271,.104,broken=>{
      const fork=white?0:.127+.083*Math.sin(9*p.t)+.264*p.drive;
      lowerJaw(m,white?'crocodile':'monitor',p.c,white?cream:flax,p.drive,{fork,broken});
    });
  },white?1.284:1.347,pitch-.134*p.prep+.077*p.drive);
}
