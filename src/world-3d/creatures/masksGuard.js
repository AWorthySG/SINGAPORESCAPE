import {deathMask} from './bone.js';
import {simianFace} from './primates.js';
import {vaneTip} from './vanes.js';
import {contour,marking} from './contour.js';
import {gold,pearl,shade,dark,sides,iris,eye} from './shapes.js';
import {bead,badge,loop} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const jade=0x468b82,wine=0x952b37,bronze=0x93502b,blue=0x475472;

export function runner(m){
  const fur=0x414051,tip=0x8f8ba0;
  const face=contour(m,[[-.249,0,0,0],[-.167,.162,-.139,.154],[-.049,.214,-.191,.198],
    [.079,.206,-.171,.169],[.166,.169,-.141,.096],[.241,.096,-.11,.023],
    [.334,.051,-.092,-.047],[.349,0,-.057,-.057]],fur,{n:16,belly:tip});
  for(const d of sides){
    marking(m,face,[[-.084,1.138*d,.001],[.054,d*1.051,.024],
      [.168,1.033*d,.043],[.24,1.193*d,.001]],dark);
    m.group(.119*d,.013,.179,.571*d,()=>{
      m.ellipsoid(0,0,-.011,.061,.048,.024,dark,10,6);
      iris(m,-.008*d,0,.007,.044,gold,pearl,.776);
      m.curve([[-.061*d,.044,.018,.003,tip],[0,.052,.024,.013,fur],
        [.064*d,.078,-.013,.006,tip]],6);
    });
    for(let i=0;i<3;i++)vaneTip(m,[d*.129,-.073,.154],[d*.204,-.069-.031*i,.073],
      [d*(.312-.021*i),-.038-i*.059,-.099],[.031*d,.042,.012],fur,i%2?tip:blue);
    for(let j=0;j<3;j++)m.sweep([[d*.037,-.087,.311,.004,pearl],
      [d*.116,-.086-.014*j,.339-j*.019,.003,tip],[d*.224,-.057-.041*j,.363-j*.038,0,tip]],4,true);
  }
  m.ellipsoid(0,-.052,.323,.063,.038,.044,dark,9,6);
}

export function burlap(m){
  surface(m,finish.cloth,()=>{
    m.lathe([[-.201,0,0,0xbb7634],[-.167,.146,.143,0xc38040,.029],
      [-.089,.223,.204,0xebae59,.023],[.076,.236,.219,0xeeb666],
      [.184,.179,.147,0xd69447],[.201,0,0,0xfacd79]],12,true,true);
    for(const d of sides){
      m.group(.091*d,.014,.206,.376*d,()=>{
        m.ellipsoid(0,0,0,.046,.044,.018,dark,10,6);
        for(const i of sides)m.rod(.019*i,-.019,.016,-.019*i,.019,.017,.005,pearl,4);
      });
      const seam=Array.from({length:6},(_,j)=>{
        const x=j*.034;
        return [x*d,-.078+.002*j*j,.023+.206*Math.sqrt(1-(x/.225)**2),.007,dark];
      });
      m.sweep(seam,6);
      for(const [x,y,z] of seam.slice(1)){
        m.rod(x-.003,y+.014,z-.002,x+.004,y-.015,z+.003,.006,dark,5);
      }
      for(let j=0;j<6;j++){
        const f=j/5;
        m.sweep([[.102*d,.046,.095,.023,0xae743c],[.224*d,.024,.114-.044*j,.027,0xc88c3d],
          [d*(.314-.031*f),-.158+.048*(j%2),.164-.047*j,.001,0xffe59c]],5,true);
      }
    }
  });
}
export function guardFace(m,p,c){
  const {key}=p;
  m.group(0,.354,.037,0,()=>{
    if(key==='smuggler')return runner(m);
    if(key==='scarecrow')return burlap(m);
    if(key==='mortar_scribe')return simianFace(m,p,{c:0x875334,skin:0xffd287,fur:0xc98c47,paw:0xffc897});
    const wet=key==='drowned_sailor',oath=key==='bronze_oath';
    if(wet||oath||key==='cursed_pirate'||key==='majapahit_revenant'){
      const glow=wet||oath?0x2bfaed:key==='cursed_pirate'?0xffc13a:0xff3423;
      deathMask(m,p,wet?0x94d2c6:0xffe2ac,glow,.176+p.hit*.741,oath?.907:1);
      if(wet)for(const d of sides)for(let i=0;i<4;i++)vaneTip(m,[.139*d,.093,.02],
        [.231*d,-.046,.08-.039*i],[.286*d,-.269-.036*i,.221-.091*i],[.021*d,0,.058],i%2?0x54843b:jade,0x416742);
      return;
    }
    const temple=key==='temasek_guardian',low=shade(c,.39);
    m.lathe([[-.229,0,0,bronze],[-.197,.112,.158,bronze,.061],
      [-.104,.189,.194,c,.046],[.083,.229,.228,c],[.161,.202,.177,c],[.239,0,0,low]],11,true,true);
    for(const d of sides){
      m.group(.094*d,.001,.209,d*.393,()=>{
        m.ellipsoid(0,0,0,.078,.047,.016,low,10,5);
        eye(m,-.008*d,0,.007,.032,true,temple?gold:jade);
        m.curve([[-.071*d,.014,.023,.009,bronze],[-.021*d,.033,.026,.027,gold],
          [.084*d,.076,-.009,.014,bronze],[.11*d,.115,-.012,0,gold]],5);
      });
      if(temple)for(let j=0;j<3;j++)m.curve([[.076*d,-.066,.231,.022,c],
        [.161*d,-.121-.023*j,.199,.031,gold],[.173*d,-.182-.041*j,.097,.003,bronze]],6);
    }
    m.sweep([[0,.064,.221,.018,gold],[0,-.053,.273,.048,c],[0,-.091,.236,.032,bronze]],5,true);
    m.curve([[-.081,-.124,.222,.006,low],[0,-.117,.246,.011,low],[.081,-.124,.222,.006,low]],5);
  });
}

export function boundShield(m,p,c){
  const oath=p.key==='bronze_oath',king=p.key==='majapahit_revenant';
  const trim=oath?jade:king?wine:c;
  surface(m,finish.metal,()=>{
    m.group(0,0,.017,0,()=>{
      const r=oath?.279:king?.234:.216;
      m.lathe([[-.055,0,0,bronze],[-.024,r*.918,r*.918,c],[0,r,r,bronze],
        [.028,r,r,gold],[.043,r*.879,r*.879,c],[.051,r*.761,r*.761,trim],
        [.069,r*.386,r*.386,trim],[.091,.083,.083,gold],[.123,0,0,bronze]],oath?8:18,true,true);
    },1,1.571);
    if(oath)for(const d of sides)m.curve([[0,.158,.083,.017,pearl],
      [.107*d,.039,.091,.013,jade],[0,-.169,.086,.012,gold]],5);
    if(king)loop(m,0,0,.078,.171,.171,.013,gold,16);
    const n=oath?8:king?9:6;
    for(let i=0;i<n;i++)m.group(0,0,0,0,()=>bead(m,0,oath?.228:.19,.069,.018,gold),1,0,i*6.28318/n);
    badge(m,0,0,.139,.067,oath?pearl:gold,king?7:4);
  });
}

export function tabard(m,p,c,metal){
  const {key,t,hit}=p;
  const wet=key==='drowned_sailor',pirate=key==='cursed_pirate';
  const oath=key==='bronze_oath',king=key==='majapahit_revenant';
  const grain=key==='scarecrow',scribe=key==='mortar_scribe';
  const trim=grain?0xffdd92:wet?jade:oath?0x205e65:king||pirate?wine:c;
  if(!scribe&&metal){
    for(let j=0;j<3;j++){
      const y=.043+j*.057,w=.219-.009*j;
      m.lathe([[y-.073,.167,.109,c],[y-.057,w,.173,gold,.012],
        [y-.046,w,.176,c,.014],[y-.017,w*.826,.162,c,.016],
        [y+.036,0,0,bronze]],11,true,true);
    }
    badge(m,0,.072,.216,.069,oath?jade:gold,king?7:5);
  }
  const n=grain?16:wet?10:metal?11:8;
  for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,f=Math.cos(a);
    const flared=f<-.211;
    const l=grain?.296:flared&&king?.41:flared&&pirate?.34:.268;
    const h=l+Math.sin(5.338*j)*.046+.031*f*p.step;
    m.group(0,0,0,a,()=>{
      const z=flared?.031*Math.sin(t*4+j)+hit*.097:0;
      const shadeC=shade(trim,j%2?1.089:.819);
      if(grain||wet||pirate||(flared&&(king||oath))){
        vaneTip(m,[0,-.029,.121],[0,-.187-.065*Number(flared),.243+z],
          [0,-h-.079,.279+z],[grain?.037:.102,0,0],
          shadeC,grain?bronze:metal?gold:shade(c,1.216));
      }else if(metal){
        m.group(0,-.158,.205,0,()=>{
          m.block(0,0,0,.112,.141,.055,c,.016);
          m.block(0,-.052,.026,.099,.017,.014,gold,.005);
          if(!m.coarse)bead(m,0,.033,.027,.014,bronze);
        },1,-.241);
      }
    });
  }
  if(pirate||king||wet||oath)for(const d of sides){
    const l=(king?.591:wet?.316:.459)*(.761+.239*(p.form?.mane??1));
    vaneTip(m,[d*.085,.167,-.096],[d*.229,-.011,-.216],
      [d*.316,-l+.073*p.step*d,-.319-.062*Math.sin(t*4+d)-hit*.087],[.188,.029,0],trim,wet?0x28585b:bronze);
  }
}
