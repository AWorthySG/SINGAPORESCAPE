import {joint,eye,bead,sides,shade,gold,brass,gleam,cream,red,dark,leaf,rosette} from './forms.js';
import {sculpture,pad,blush,gaze,rouge,tau} from './finish.js';

const yolk=0xffc340,honey=0xe6a240,cocoa=0x774731,reed=0x799938,flax=0xfee199;
function spots(m,x,y,z,d,size){
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    m.ellipsoid(x+Math.cos(a)*size*.43*d,y+.1*size*Math.cos(a),z+Math.sin(a)*size*.628,.023,.022,.022,yolk,7,4);
  }
}
function back(m,p,white,chip){
  const {c,k}=p;
  m.ellipsoid(0,0,-.063,.298,.223,.407,c,15,8);
  m.ellipsoid(0,-.071,.044,.286,.193,.309,white?0xffebc9:0xffc739,13,8);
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
      m.ellipsoid(0,0,0,.128,.079,.126,0xa9c93a,11,7);
      m.ellipsoid(0,-.003,.044,.107,.052,.101,flax,10,7);
      for(const d of sides){
        m.ellipsoid(.082*d,-.019,-.043,.066,.049,.094,reed,9,5);
        m.ellipsoid(.054*d,.063,.044,.054,.051,.054,0xb7da45,9,6);
        eye(m,.051*d,.069,.089,.023);
        bead(m,.091*d,-.054,.077,.027,0xd3e76d);
      }
    },1.09,.014,.049);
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
    const x=-.387-.111*Math.sin(a+.39)+.461*u*u;
    const z=-.429+.136*u+.254*lash+.046*p.beat*u;
    const h=.382+.329*Math.sin(a*.837)+.064*u-.149*u*lash;
    const r=.096-.09*u;
    rows.push([x,h,z,r,white||i%2?c:edge]);
    if(!m.coarse&&i%2===0&&!white)m.ellipsoid(x+r*.054,h,z+r*.841,r*.316,r*.156,r*.17,gleam,6,4);
    if(white&&i%2===0&&i<8)m.frustum(x-r*.342,h+r*.713,z-.013,r*.619,0,r*1.494,cream,7);
  }
  m.curve(rows,11);
}
function mask(m,p,white){
  const c=p.c;
  m.ellipsoid(0,.022,.002,.213,.177,.221,c,15,8);
  for(const d of sides){
    m.ellipsoid(.129*d,.088,.058,.076,.081,.099,c,12,7);
    gaze(m,.129*d,.073,.151,.036,white?.766:.553,white?dark:0x732e2d,.684);
    blush(m,.181*d,-.026,.089,.045,1.084);
    if(!white)spots(m,.131*d,.112,-.053,d,.069);
  }
  if(white){
    m.frustum(0,.192,-.021,.081,.082,.045,brass,10);
    m.curve([[0,.211,-.021,.06,gold],[.024,.259,-.011,.057,yolk],[-.016,.312,-.038,.031,gold],
      [.006,.363,-.071,.008,gleam]],9);
    m.frustum(0,.21,-.021,.089,.087,.014,gleam,11);
  }
}
function jaws(m,p,white,chip) {
  const gap=p.drive*.581;
  const reach=white?.236:.17;
  const w=white?.159:.146;
  const upper=white?cream:p.c;
  const lower=white?0xffdeb0:yolk;
  m.group(0,-.034,.091,0,()=>{
    m.ellipsoid(0,-.023,reach*.611,w,.057,reach,lower,13,8);
    m.ellipsoid(0,.007,reach*.664,w,.026,reach*.979,dark,12,7);
    if(gap>.081)m.ellipsoid(0,.023,reach*.731,.081,.018,.127,rouge,11,6);
  },1,gap+.042);
  m.ellipsoid(0,.014,.086+reach*.643,w+.009,.081,reach,upper,14,8);
  for(const d of sides) {
    m.ellipsoid(.062*d,.078,.089+reach*1.229,.017,.013,.024,brass,7,5);
    if(!chip&&white)for(let j=0;j<3;j++){
      const a=.606+j*.431;
      m.frustum(w*d*Math.sin(a),-.039,.086+reach*(.663+Math.cos(a)),.001,.023,.048+.029*(j%2),cream,7);
    }
    if(!white&&!chip) {
      const u=.144+.173*p.drive+.026*p.beat;
      m.curve([[0,-.016,.277,.019,rouge],[0,-.027,.311,.022,rouge],[0,-.049,.289+u*.693,.014,red],
        [d*.037,-.103,.293+u,.001,rouge]],6);
    }
  }
}
export function monitor(m,p){
  const white=p.key==='buaya_putih';
  const y=.294+.041*Math.abs(p.step)-.067*p.prep+.016*p.beat;
  joint(m,p,2,-.438,.499,-.316+.24*p.drive,.131,hurt=>tail(m,p,white,hurt,y));
  m.group(0,y,.064*p.drive,0,()=>{
    joint(m,p,0,.184,.144,-.131,.181,hurt=>sculpture(m,p.key+'/ridge/'+p.c+'/'+hurt,q=>back(q,p,white,hurt)));
  });
  for(const d of sides)for(const k of sides) {
    const foot=p.step*d*k;
    const x=d*.278,z=k*.206+foot*.125-.013;
    const h=.073+.049*Math.max(0,foot);
    m.curve([[d*.171,y+.019,k*.151,.109,p.c],[d*.302,h+.089,z-.096,.109,p.c],
      [x,h+.059,z-.027,.086,p.c],[x,h,z,.074,p.c]],10);
    if(!white&&!m.coarse)spots(m,x,h+.171,z-.061,d,.091);
    pad(m,x,h,z,.113,white?cream:honey,white?gold:flax);
  }
  const pitch=white?-.212:-.059,h=y+.107+.067*p.prep;
  m.group(.033*p.step,h,.361+.21*p.drive,-.039*p.step,()=>{
    sculpture(m,p.key+'/head/'+p.c,q=>mask(q,p,white));
    joint(m,p,1,0,.007,.341,.136,hurt=>jaws(m,p,white,hurt));
  },1,pitch-.134*p.prep+.077*p.drive);
}
