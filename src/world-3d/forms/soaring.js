import {vane,vaneTip} from '../creatures/vanes.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';
import {dark,gold,pearl,shade,sides} from '../creatures/shapes.js';

// Position of the wing tip at the wrist, sweep of the trailing edge,
// chord, spread, primary count, beat rate, stroke and minimum dihedral.
// The small aerial insectivores have a pointed blade, the eagles a broad
// fan of separated primary 'fingers', and the petrel a long bent elbow.
const flight={
  hornbill:[.497,.14,.568,.153,9,8.13,.521,.352],
  kingfisher:[.363,-.037,.347,.149,8,13.74,.471,.413],
  dawncarver:[.629,-.159,.498,.057,8,7.062,.367,.326],
  white_bellied_sea_eagle:[.557,.172,.578,.193,9,6.08,.327,.243],
  garuda_fledgling:[.582,.138,.648,.374,10,8.41,.454,.622],
  copper_kite:[.517,.009,.453,.128,7,7.52,.413,.13],
  saltglass_tern:[.53,-.187,.183,.033,7,8.621,.526,.687],
  galecrest_tern:[.421,.017,.461,.142,8,8.627,.442,.261],
  nightferry_petrel:[.629,-.253,.327,.019,8,6.67,.341,.094],
  kingcup_sunbird:[.406,.134,.365,.143,8,14.07,.342,.526],
  crimson_sunbird:[.375,.085,.323,.091,7,16.917,.391,.642],
  zenith_firebird:[.654,.126,.697,.386,10,6.907,.497,.457],
};
const variations=[
  // wrist bend, tilt, breadth, streamer splay, tip droop
  [.09,0,1,.194,-.068],[-.21,.268,1.126,.326,.118],[.226,-.281,1.07,.212,-.196],
  [-.253,-.047,.961,.43,.037],[.221,.132,1.21,.113,-.267],[.083,-.164,1.141,.347,.228]
];
function primaries(m,d,key,f,coat,tip){
  const [span,back,chord,splay,qty]=flight[key];
  const night=key==='nightferry_petrel',flame=key==='zenith_firebird';
  const kite=key==='copper_kite',garuda=key==='garuda_fledgling';
  const sun=key.includes('sunbird'),blade=key==='saltglass_tern'||night||kite;
  const count=qty+(f.extra?2:0)-(m.coarse===2?2:0);
  const edge=night?0x656c9c:kite?0xd46534:flame?0xff5e12:tip;
  const ripple=variations[f.profile][2];
  for(let i=0;i<count;i++){
    const u=i/(count-1),bow=Math.sin(Math.PI*u);
    const reach=(span*(1-u*(blade?.93:.718))+.047*bow)*(.603+.397*f.wing);
    const fall=back-u*chord*ripple+.019*bow;
    const end=(splay+.12*f.train)*(.9-u)-.131*u;
    const r=(blade?.077:.095)*(sun?.919:1.17);
    const rows=[];
    for(const [v,a] of [[0,.856],[.251,1],[.583,.927],[.796,.732],[.931,blade?.281:.47],[1,.016]]){
      const sin=Math.sin(v*Math.PI);
      const z=fall*v+(.117-.278*u)*(1-v)+sin*.048;
      const y=.047*sin+v*end+.011*u+.014*u**2;
      const x=reach*v-.049-.021*sin;
      const dz=r*a*(1-u*.574),dx=r*a*(u*.831+Math.max(0,-back));
      rows.push([[(x-dx)*d,y,z-dz],[(x+dx)*d,y,z+dz]]);
    }
    const hue=flame?i%2?0xf49c19:0xb83c37:i%2?coat:shade(coat,1.273);
    const at=vane(m,rows,hue,edge,{axis:[0,1,0],camber:.023,band:.136});
    if(!m.coarse){
      m.sweep([.04,.29,.51,.783,.967].map(t=>[...at(t,.5,.002),.0055-.0034*t,i%2?edge:hue]),4);
      if(garuda||sun||kite||night){
        const a=night?.814:.618;
        m.sweep([[...at(a,.051,.007),.007,tip],[...at(a+.043,.48,.009),.011,pearl],
          [...at(a,.891,.008),.006,edge]],5);
      }
    }
    if(night&&(i===2||i===4))bead(m,...at(.531,.5,.019),.021,pearl);
  }
}
function shoulder(m,d,key,len,base,tip){
  const fire=key==='zenith_firebird',petrel=key==='nightferry_petrel';
  const spread=fire?.364:.254;
  const top=shade(base,1.073);
  m.curve([[0,0,0,.084,base],[d*len*.381,.063,.066,.061,top],
    [d*len*.881,.074,.059,.048,base],[d*len,.05,.028,.041,base]],9);
  for(let j=0;j<(m.coarse?1:2);j++){
    for(let i=0;i<6;i++){
      const u=i/5;
      const dx=(.011+u*len)*d;
      const y=j*.041;
      const end=-spread-.079*Math.sin(2.61*u)+.14*j;
      const feather=vane(m,[[.027,.39],[.281,.866],[.595,1],[.804,.893],[.941,.641],[1,.071]].map(([t,width])=>{
        const x=dx+.041*t*d,w=width*.058;
        const h=y+.027+Math.sin(t*3.013)*.036;
        const z=.094+(end-.094)*t;
        return [[x-w,h,z],[x+w,h,z]];
      }),i%2?base:top,j===1?tip:base,{axis:[0,1,0],camber:.013});
      if(!m.coarse&&petrel&&j===1&&i<5){
        const a=(i-2)*.657;
        bead(m,...feather(.467+.309*Math.cos(a),.38,.013),i===0||i===4?.011:.025,pearl);
      }
    }
  }
}

export function soaring(m,p,h,f,coat,tip){
  const key=p.form?.stock||p.key;
  const spec=flight[key]||flight[p.key];
  if(!spec)return false;
  const [bend,tilt]=variations[f.profile];
  const family=flight[key]?key:p.key;
  const length=(.167+.118*spec[0]+(spec[2]>.52?.041:0))*(.63+.37*f.wing);
  const phase=p.t*spec[5]+1.392*p.hit+(f.beat||0);
  const glide=family==='crimson_sunbird'?.144:family==='zenith_firebird'?.212:0;
  const sweep=spec[7]+tilt+spec[6]*Math.sin(phase)-p.hit*.304+glide+(f.incline||0);
  const lag=bend-.301*Math.cos(phase)+.126*p.hit;
  const bank=.086*Math.cos(3.414*p.t+.476*f.profile);
  const name='flight/'+(p.form?.id||key);
  for(const d of sides){
    m.group(d*.115,h+.04,-.016,.082*d,()=>{
      rigid(m,name+'/arm/'+d,q=>shoulder(q,d,family,length,coat,tip),m.coarse);
      m.group(length*d,.049,.01,(family==='nightferry_petrel'?.212:.056)*d,()=>{
        rigid(m,name+'/fan/'+d,q=>{
          primaries(q,d,family,f,coat,tip);
          // The wrist bends under an overlapping row of small coverts.
          for(let i=0;i<6;i++){
            const z=.104-.045*i;
            vaneTip(q,[-.095*d,.013,z],[.047*d,.064,z-.012],
              [(.184-.016*i)*d,.058-.011*i,z-.014*i],
              [.011,.009,.051],i%2?shade(coat,1.107):coat,tip,[0,1,0]);
          }
        },m.coarse);
      },1,-.073,lag*d);
    },1,.017+sweep*.049,sweep*d+bank);
  }
  return true;
}

export function rudder(m,p,h,f,c,k){
  const key=p.form?.stock||p.key;
  if(!flight[key])return false;
  const fire=key==='zenith_firebird',tern=key.includes('tern'),sun=key.includes('sunbird');
  const kite=key==='copper_kite',eagle=key==='white_bellied_sea_eagle';
  const garuda=key==='garuda_fledgling';
  const fork=tern||sun||kite||fire;
  const n=tern?2:garuda||eagle?4:3;
  const [, , ,flare,drop]=variations[f.profile];
  for(let j=-n;j<=n;j++){
    const u=j/n,v=Math.abs(u),outer=v===1&&fork;
    const span=(outer?fire?.962:kite?.854:tern?.752:.711:(fork?.371:.602)-.119*v)*f.tail;
    const dx=u*(flare+.071*Number(tern))*(outer?1:.673);
    const dy=(outer?fire?.22:drop-.156:drop*.756)+.047*p.hit;
    const hue=eagle?pearl:fire?j%2?0xd84139:gold:sun?0xd52d4a:j%2?shade(c,1.153):c;
    const wave=.049*Math.sin(p.t*5.164+1.89*j);
    const w=outer?.047:.073;
    const rows=[];
    for(let i=0;i<=7;i++){
      const t=i/7,s=Math.sin(t*Math.PI);
      const y=h+dy*t+wave*t*t+.047*s-.016*j*j/n;
      const width=w*(.843*s+.223)*(i===7?.06:1);
      const x=dx*t*(key==='galecrest_tern'?1+.452*s:1);
      rows.push([[x-width,y,-.141-span*t],[x+width,y,-.141-span*t]]);
    }
    const at=vane(m,rows,hue,outer?fire?gold:k:shade(hue,.839),{axis:[0,1,0],camber:.021});
    if(!m.coarse||outer)m.sweep([.062,.341,.654,.938].map(t=>[...at(t,.51,.004),.006-.003*t,k]),5);
  }
  return true;
}
