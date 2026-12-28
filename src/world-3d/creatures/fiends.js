import {shade,sides,pearl,rose,dark,gold,iris,lock} from './shapes.js';
import {vane,vaneTip} from './vanes.js';
import {contour,marking} from './contour.js';
import {loop} from '../../preview-3d/models/figure.js';

export function ear(m,d,length,c,inner,fold=0){
  const a=length;
  const edge=shade(c,1.204);
  const skin=vane(m,[[[0,-.064,0],[0,.073,0]],
    [[a*.281,-.097,.019],[a*.314,.119,.011]],
    [[a*.634,-.043,.004],[a*.591,.128,.024]],
    [[a*.874,.061,-.032],[a*.823,.143,-.021]],
    [[a,.194,-.083],[a,.195,-.083]]].map(row=>row.map(([x,y,z])=>[x*d,y+fold*x,z])),
    inner,c,{camber:-.031,vein:shade(inner,.753)});
  for(const f of [.03,.962]){
    m.curve([0,.27,.52,.74,1].map(t=>[...skin(t,f,.006),.023*(1-t*.794),t<.33?c:edge]),7);
  }
  m.curve([[0,-.019,.022,.009,inner],[a*.282,.013,.011,.013,c],
    [a*.663,.074,-.01,.002,c]],6);
}

export function mischief(m,p,c,toy,imp){
  const {fan=1,reach=1,mane=1}=p.form||{};
  const bone=0xffebbe;
  const w=toy?.241:imp?.208:.258;
  const muzzle=toy?.269:imp?.315:.348;
  const lower=shade(c,.878);
  const head=contour(m,[[-.261,0,.021,.021],[-.212,.149,-.104,.143],
    [-.102,w*.914,-.156,.216],[-.006,w,-.207,.233,-.123],
    [.113,w*.957,-.221,.201,-.139],[.188,w*.795,-.192,.113,.093],
    [.241,w*.467,-.154,.039],[muzzle,0,-.062,-.062]],
    c,{belly:lower,n:16,back:shade(c,1.079)});
  for(const d of sides){
    m.group(d*w*.832,.017,.002,d*.222,()=>{
      ear(m,d,(toy?.34:imp?.194:.288)*(.513+.487*fan),c,toy?0xe48f55:imp?0x832847:0xab6b37,toy?-.31:imp?.181:-.057);
      if(!toy&&d>0)loop(m,.087,-.082,.018,.025,.042,.009,gold,9);
    });
    if(imp)m.curve([[d*.117,.123,-.009,.073,0x63283c],[d*.151,.247,-.025,.064,0x4d2030],
      [d*.194,.326,-.103,.034,0x995448],[d*.149,.389*mane,-.196,0,0xf9c373]],9);
    const x=w*.443,r=toy?.05:imp?.038:.042;
    m.group(d*x,.036,.19,d*.343,()=>{
      m.ellipsoid(0,0,-.011,r*1.717,r*1.278,.041,shade(c,.493),11,6);
      iris(m,0,.003,.012,r,imp?0xffd128:toy?0x804830:0xda6e20,pearl,imp?.662:.878);
      const b=toy?.032:-.009;
      m.curve([[-.078*d,.036+b,.014,.007,lower],[-.037*d,.039+b,.031,.027,lower],
        [.041*d,.082,.018,.034,c],[.117*d,.084,-.021,.018,lower],
        [.141*d,.144,-.099,.001,dark]],7);
      m.sweep([[-.041*d,-.027,.014,.006,lower],[.024*d,-.051,.014,.014,shade(c,1.233)],
        [.081*d,-.016,-.006,.009,c],[.104*d,.029,-.041,.001,c]],6,true);
    });
    if(!m.coarse)marking(m,head,[[-.103,1.771*d,.001],[.018,d*1.879,.022],
      [.127,d*1.837,.013],[.159,d*1.928,.002]],shade(c,.793));
    if(!toy)m.sweep([[d*.106,-.136,.218,.019,bone],[d*.119,-.108,.257,.022,pearl],
      [d*.131,-.059,.267,.013,bone],[d*.122,-.024,.249,.001,pearl]],7,true);
  }
  m.group(0,.001,.161,0,()=>{
    const l=(toy?.131:.207)*(.741+.259*reach);
    contour(m,[[-.077,0,.014,.014],[-.012,.046,-.042,.079],
      [.093,.071,-.068,.021],[l*.811,.059,-.081,.001],[l,0,-.069,-.069]],
      c,{n:11,belly:shade(c,.708)});
    for(const d of sides)m.ellipsoid(d*.046,-.056,l*.809,.013,.011,.013,lower,7,4);
  });
  m.group(0,-.104,.097,0,()=>{
    contour(m,[[-.156,0,-.027,-.027],[-.056,.165,-.084,.018],[.071,.162,-.103,.018],
      [.139,.105,-.079,.007],[.181,0,-.011,-.011]],lower,{n:12,back:dark});
    if(toy||p.hit>.213)m.ellipsoid(0,.013,.096,.076,.014,.061,rose,9,6);
  },1,.041+.273*p.hit);
  m.curve([[-.135,-.063,.199,.003,dark],[-.073,-.108,.247,.011,dark],
    [.026,-.108,.277,.01,dark],[.147,-.046,.183,.003,dark]],6);
}

export function browLocks(m,c,k,n,lean=0){
  for(let i=-n;i<=n;i++){
    const u=i/n,x=u*.174,twist=Math.sin(i*13.05+.914);
    const len=.102+.081*(1-u*u)+.03*twist;
    const z=.051+.059*Math.cos(2.197*i);
    lock(m,x,.163-.044*u*u,z,lean+x*.233,len,-.124+.071*twist,
      .057+.014*Math.cos(i),i%2?c:k,shade(k,1.069));
    if(!m.coarse)vaneTip(m,[x,.161,z],[x-lean*.5,.212+.019*twist,z+.059],
      [x+.016,.126+u*u*.04,z+.092],[.042,.009,.012],k,c);
  }
}
