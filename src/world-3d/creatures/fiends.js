import {shade,sides,pearl,rose,dark,gold,iris} from './shapes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vane,vaneTip} from './vanes.js';
import {contour,marking} from './contour.js';
import {horns} from '../forms/imps.js';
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

export function mischief(m,p,c,imp){
  const {fan=1,reach=1}=p.form||{};
  const bone=0xffebbe;
  const w=imp?.208:.258;
  const muzzle=imp?.287:.264;
  const lower=shade(c,.878);
  const head=contour(m,[[-.261,0,.021,.021],[-.212,.149,-.104,.143],
    [-.102,w*.914,-.156,.216],[-.006,w,-.207,.233,-.123],
    [.113,w*.957,-.221,.201,-.139],[.188,w*.795,-.192,.113,.093],
    [.241,w*.467,-.154,.039],[muzzle,0,-.062,-.062]],
    c,{belly:lower,n:16,back:shade(c,1.079)});
  for(const d of sides){
    m.group(d*w*.832,.017,.002,d*.222,()=>{
      ear(m,d,(imp?.194:.288)*(.513+.487*fan),c,imp?0x832847:0xab6b37,imp?.181:-.057);
      if(d>0)loop(m,.087,-.082,.018,.025,.042,.009,gold,9);
    });
    if(imp)horns(m,p,d);
    const x=w*.433,r=imp?.044:.051;
    m.group(d*x,.033,imp?.19:.203,d*.376,()=>{
      m.ellipsoid(0,0,-.011,r*1.717,r*1.278,.041,shade(c,.493),11,6);
      iris(m,0,.003,.023,r,imp?0xffd128:0xda6e20,pearl,imp?.662:.878);
      m.curve([[-.078*d,.027,.014,.007,lower],[-.037*d,.03,.031,.027,lower],
        [.041*d,.073,.025,.032,c],[.117*d,.084,-.021,.018,lower],
        [.141*d,.144,-.099,.001,dark]],7);
      m.sweep([[-.041*d,-.027,.014,.006,lower],[.024*d,-.051,.014,.014,shade(c,1.233)],
        [.081*d,-.016,-.006,.009,c],[.104*d,.029,-.041,.001,c]],6,true);
    });
    if(!m.coarse)marking(m,head,[[-.103,1.771*d,.001],[.018,d*1.879,.022],
      [.127,d*1.837,.013],[.159,d*1.928,.002]],shade(c,.793));
  }
  m.group(0,.029,.161,0,()=>{
    const l=(imp?.133:.156)*(.859+.141*reach);
    contour(m,[[-.077,0,.014,.014],[-.012,.046,-.042,.079],
      [.093,.071,-.068,.021],[l*.811,.059,-.081,.001],[l,0,-.069,-.069]],
      c,{n:11,belly:shade(c,.708)});
    for(const d of sides)m.ellipsoid(d*.046,-.056,l*.809,.013,.011,.013,lower,7,4);
  });
  const gape=.031+.041*p.hit;
  // Wrap the grin around the muzzle. The lower lip trails the upper
  // canines as the jaw hinges open.
  const lips=[];
  for(let i=-5;i<=5;i++){
    const f=i/5,x=f*.151,a=f*f,h=-.096+.046*a,z=.289-.097*a;
    lips.push([[x,h-.003-gape*(1-a),z-.011],[x,h,z]]);
  }
  m.group(0,-.089,.119,0,()=>{
    contour(m,[[-.144,0,-.033,-.033],[-.054,.169,-.093,.027],[.067,.169,-.117,.009],
      [.143,.1,-.087,-.019],[.164,0,-.047,-.047]],lower,{n:12,back:dark});
  },1,.111+.23*p.hit);
  vane(m,lips,dark,shade(c,.374),{camber:.003,vein:dark});
  m.sweep(lips.map(([a],i)=>[...a,.002+.011*Math.sin(i*.314),c]),6);
  for(const d of sides){
    for(let j=0;j<2;j++){
      const x=.024+j*.038;
      m.sweep([[x*d,-.084,.286-.014*j,.018,bone],[x*d,-.118-.009*j,.292-.018*j,.002,pearl]],6);
    }
    m.sweep([[d*.104,-.145,.223,.026,bone],[d*.112,-.108,.254,.023,pearl],
      [d*.125,-.06,.269,.013,bone],[d*.122,-.026,.245,.001,pearl]],7,true);
  }
  if(p.hit>.22)m.ellipsoid(0,-.149,.272,.044,.012,.017,rose,8,4);
}

export function browLocks(m,c,k,n,lean=0){
  // Hair rises from a single ridge and sweeps back into fine tips.
  // Each lock has a sunlit outside and a recessed parting at the root.
  surface(m,finish.hair,()=>{
    for(let i=-n;i<=n;i++){
      const t=i/n,edge=t*t;
      const x=.151*t,y=.171-.047*edge,z=.134-.098*edge-.022*Math.abs(i%2);
      const h=.153-.076*edge+.039*Math.sin(3.93*i+1.54);
      const w=.067-.007*edge;
      const dye=i%2?k:0xb85822;
      const tip=[x+.024*t+lean,y+h,z-.272+.066*Math.sin(2.4*i)];
      m.sweep([[x,y-.049,z-.048,w*.66,c],[x-.022,y+.017,z,w,k],
        [x-.022,y+h*.596,z-.042,w*1.097,dye],
        [x+.014,y+h*.896,z-.152,w*.616,shade(dye,1.29)],
        [...tip,.001,0xde8437]],m.coarse?6:9,true);
      if(!m.coarse){
        vaneTip(m,[x-.038,y+.067,z+.047],[x-.049,y+h*.997,z-.069],
          tip,[.022,.003,.009],0xdb7932,k);
        m.sweep([[x+.018,y+.043,z+.032,.009,c],[x+.004,y+h*.639,z+.004,.011,k],
          [x+.052,y+h*.958,z-.076,.003,0xffae54]],4,true);
      }
    }
  });
}
