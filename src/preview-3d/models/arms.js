import { metal } from './finish.js';
import { arm, ease } from './joints.js';
import { badge, bead, brass, gleam, gold, ink, leather, pearl, sides, silver, steel, stroke } from './figure.js';

const steelBlue=0x6ca3cb;
function edge(m,length,width,curve,tip,ridge) {
  const row=i=>{
    const f=i/5, w=width*(1-.176*f);
    const y=.176+length*f,x=curve*f*f;
    return [[x-w,y,0],[x,y,w*.34],[x+w,y,0],[x,y,-w*.34]];
  };
  let prev=row(0);
  for (let i=1;i<=5;i++) {
    const points=row(i);
    for (let j=0;j<4;j++) m.quad(prev[j],prev[(j+1)%4],points[(j+1)%4],points[j],j%2?ridge:silver);
    prev=points;
  }
  for (let j=0;j<4;j++) m.tri(prev[j],prev[(j+1)%4],[curve*1.4,tip,0],j%2?silver:pearl);
}
function sword(m,id,d) {
  const katana=id==='samurai',cutlass=id==='corsair',big=id==='gladiator';
  m.frustum(0,-.056,0,.039,.042,.456,katana?ink:leather,9);
  for (let i=-3;i<=1;i++) m.frustum(0,i*.069,0,.043,.046,.021,katana?0xff4643:brass,8);
  bead(m,0,-.285,0,.056,gold);
  if (katana) {
    m.frustum(0,.158,0,.124,.117,.043,gold,10);
    edge(m,1.01,.047,-.145,1.29,steelBlue);
    return;
  }
  m.block(0,.154,0,.394,.069,.114,gold,.021);
  bead(m,0,.166,.064,.057,big?0x9e2452:0x16bad5);
  if (cutlass) {
    stroke(m,[[0,-.144,0],[d*.117,-.146,0],[d*.183,-.061,0],[d*.164,.136,0]],.031,gold);
    edge(m,.532,.069,.129*d,.857,steelBlue);
  } else edge(m,big?1.114:.924,big?.132:.092,0,big?1.54:1.307,steel);
}
function axe(m,d) {
  for (const f of sides) {
    const a=[f*.061,.736,.014], b=[f*.061,.961,.014];
    const h=[f*.041,1.086,d*.267], l=[f*.041,.592,d*.267];
    m.quad(a,b,h,l,steel);
    m.quad(h,l,[0,.566,d*.34],[0,1.131,d*.34],silver);
    m.quad(a,b,[0,.962,0],[0,.717,0],ink);
  }
  for (const f of sides) {
    const y=f>0?.961:.736,tip=f>0?1.086:.592;
    m.quad([-.061,y,.014],[.061,y,.014],[.041,tip,d*.267],[-.041,tip,d*.267],0x496a95);
    m.tri([-.041,tip,d*.267],[.041,tip,d*.267],[0,f>0?1.131:.566,d*.34],pearl);
  }
}
function weapon(m,id) {
  if (id==='samurai'||id==='knight'||id==='gladiator') return sword(m,id);
  const pole=id==='lancer'||id==='halberdier';
  const tail=pole?-.589:-.255, top=pole?1.37:.937;
  m.frustum(0,(tail+top)*.5,0,.043,.036,top-tail,leather,9);
  for (const y of [tail,top-.24,top-.203,top]) m.frustum(0,y,0,.059,.057,.041,gold,10);
  if (pole) {
    m.frustum(0,1.388,0,.059,.123,.141,steelBlue,6);
    m.frustum(0,1.604,0,.123,0,.291,silver,6);
    if (id==='halberdier') m.group(0,.481,0,0,()=>axe(m,1),.866);
    else {
      for (const d of sides) m.tri([0,1.27,0],[.257*d,1.157,0],[.064*d,1.304,0],gold);
      m.quad([0,1.18,0],[.284,1.019,0],[.317,1.107,0],[0,1.301,0],0x2c9de2);
    }
  } else if (id==='berserker') {
    for (const d of sides) axe(m,d);
    m.frustum(0,.854,0,.107,.101,.268,0x24324e,8);
    bead(m,0,.856,.042,.107,0xff942d);
  } else if (id==='juggernaut') {
    m.block(0,.838,0,.338,.323,.478,steel,.044);
    for (const d of sides) {
      m.block(0,.838,d*.259,.374,.351,.092,silver,.026);
      m.block(0,.838,d*.316,.279,.253,.029,ink,.013);
      badge(m,0,.838,d*.333,.102,gold);
    }
    m.frustum(0,1.011,0,.138,.098,.073,gold,8);
  } else {
    m.ellipsoid(0,.799,0,.157,.194,.156,gold,10,6);
    for (let i=0;i<6;i++) m.group(0,.794,0,i*Math.PI/3,()=>{
      m.ellipsoid(0,0,.122,.051,.203,.092,pearl,7,5);
    });
    badge(m,0,.81,.21,.071,gold);
    m.frustum(0,.986,0,.078,0,.184,gold,7);
  }
}

// Z X C B and the alternate technique each have a different point of
// leverage. Even the very heavy grips follow the exact shaft between palms.
const swings={
  paladin:['chop','smite','salute','prayer','skyfall','guard'],
  knight:['cut','thrust','wall','guard','skyfall','prayer'],
  berserker:['chop','wide','rage','drain','alternate','guard'],
  juggernaut:['smite','crush','brace','guard','skyfall','swing'],
  gladiator:['cut','wide','salute','drain','skyfall','swing'],
  lancer:['thrust','pierce','salute','set','volley','wall'],
  samurai:['cut','draw','salute','prayer','alternate','sheath'],
  halberdier:['swing','wide','set','brace','alternate','thrust'],
};
const slot={Z:1,X:2,C:3,B:4,T:5};
function hew(m,p) {
  const {id,ready:r,release:k,t,trim,hit,stride,tuck}=p;
  const action=swings[id][slot[p.slot]||0];
  const two=id!=='paladin'&&id!=='knight';
  const sign=hit%2?1:-1;
  const high=['skyfall','crush','smite','chop'].includes(action);
  const drive=['thrust','pierce','volley'].includes(action);
  const anchor=['set','wall','guard','sheath','brace'].includes(action);
  const restore=['prayer','drain'].includes(action);
  const roar=action==='salute'||action==='rage';
  const draw=action==='draw'||action==='sheath';
  const wide=action==='wide'||action==='swing';
  const u=ease(t,.53,.726)-ease(t,.726,1);
  const swing=!drive&&!anchor&&!roar&&!restore;
  const over=action==='skyfall'?1.45:action==='smite'?1.18:1;
  const strokeX=drive?.115:wide?.33:.224;
  const sweep=swing&&!high?u:0;
  const push=action==='pierce'?.235:action==='volley'?.115:0;
  const active=anchor?r+k:0;
  const lift=(high?.393*over:drive?-.085:draw?-.079:.163)*r;
  const rest=1-p.active;
  const x=(two?-.222+.254*rest:-.492)+r*(draw?.488:high?.039:sign*strokeX)
    +k*(roar?-.144:drive?.221:restore?.165:draw?-.089:two?.134:.266)-sign*sweep*.269;
  const y=.596-(two?.165:0)*rest+lift+(roar?(action==='rage'?.617:.473):restore?.117:anchor?.176:.084)*k
    +.025*stride*(1-p.active)-(high?.182:0)*u;
  const z=(two?.523:.301)+(drive?.367+push:roar?.097:restore?.049:.247)*k
    -.093*r+.063*stride*(1-p.active);
  const pitch=.569+(two?(id==='lancer'||id==='halberdier'?.591:.445):0)*rest+(drive?.491:high?-.819*over:draw?.812:roar?-.642:.24)*r
    +(drive?1.006:roar?-.613:anchor?-.391:restore?-.526:.95)*k
    +u*(action==='crush'?.625:high?.43:0)+tuck*.387;
  const yaw=(two?-.23:-.29)*rest+(drive||high?0:draw?1.097:sign*(wide?1.513:1.26))*r
    +(drive?0:draw?-.29:anchor?.615:high?0:sign*.136)*k-sign*sweep*(wide?1.48:.941);
  const roll=two?.578*rest-(action==='set'?.392:anchor?1.19:.054)*active:-.164*active;
  arm(m,two?1:-1,[x,y,z],trim);
  if (two) {
    const grip=.242, h=Math.cos(roll)*grip, l=-Math.sin(roll)*grip;
    arm(m,-1,[x+Math.cos(yaw)*l+Math.sin(yaw)*Math.sin(pitch)*h,
      y+Math.cos(pitch)*h,z-Math.sin(yaw)*l+Math.cos(yaw)*Math.sin(pitch)*h],trim);
  } else {
    const wall=action==='wall'?k:0;
    const hand=[.52-.366*active-.337*(restore?k:0),.591+.199*active+.191*wall,.238+.374*active+.169*(restore?k:0)];
    arm(m,1,hand,trim);
    if (p.kit?.shield!==false) m.group(...hand,.441*(1-active),()=>{
      m.ellipsoid(0,0,.096,.254,.314,.087,gold,11,6);
      m.ellipsoid(0,0,.126,.217,.271,.081,p.kit?.guard||(id==='knight'?0x2e5caa:pearl),11,6);
      badge(m,0,0,.212,.123,gold,6);
    },1,-.11*wall);
  }
  // Move the guard up the handle so the forward hand remains on the grip.
  m.group(x,y,z,yaw,()=>m.group(0,two?.213:0,0,0,()=>weapon(m,id)),1,pitch,roll);
  if (id==='samurai'&&!m.rack) {
    m.rod(.335,.579,.304,.678,.356,-.657,.051,ink,9);
    m.rod(.333,.581,.311,.38,.556,.22,.06,gold,9);
  }
}

export function shuriken(m,size=.145) {
  m.group(0,0,0,0,()=>{
    for (let i=0;i<4;i++) m.group(0,0,0,i*Math.PI/2,()=>{
      for (const d of sides) {
        m.tri([-.071,0,.027],[0,d*.027,.049],[.063,0,.18],steel);
        m.tri([0,d*.027,.049],[.082,0,.036],[.063,0,.18],silver);
      }
    });
    m.frustum(0,0,0,.047,.047,.061,ink,9);
    m.frustum(0,0,0,.025,.025,.063,gold,9);
  },size/.18);
}
function paired(m,p) {
  const {id,t,side,slot:key,ready:r,release:k,stride,trim,active}=p;
  const corsair=id==='corsair', ninja=id==='ninja', claws=id==='brawler';
  const open=key==='X', drink=corsair&&key==='C', palm=id==='monk'&&key==='C';
  const guard=key==='T'||(!corsair&&key==='C'&&!palm);
  const follow=ease(t,.53,.68)-ease(t,.68,1);
  for (const d of sides) {
    const primary=p.both||side===d;
    const push=(primary||palm||key==='Z'&&claws)&&!drink&&!guard&&!open?k:0;
    const wind=primary?r:0;
    const high=drink&&d===1?k:0,block=guard?active:0;
    const wide=open&&id!=='monk'?k:0;
    const x=d*(.487-(key==='B'?.295:.226)*push-(drink?.359:0)*high-.37*block+.141*wide+
      (corsair?.188:claws?.121:.036)*wind-(open&&id==='monk'?.406*k:0));
    const y=(corsair?.556:.688)+.035*d*stride+.229*wind+(ninja?.145:claws?.219:0)*block+
      (open&&ninja?.383:.154)*wide+.294*high+.109*push+(primary&&claws?.101*follow:0);
    const z=.271+.057*d*stride*(1-active)+.213*block+.186*high+.169*wide+(ninja?.434:.55)*push-.115*wind
      +(open&&id==='monk'?.238*k:0);
    const hand=[x,y,z];
    arm(m,d,hand,trim);
    if (d===1 && p.kit?.dual===false) continue;
    const start=m.count;
    if (ninja) {
      if (!(primary&&t>=.53&&t<.897&&key!=='X'&&key!=='C')) {
        m.group(...hand,0,()=>shuriken(m,.226),1,.633-.396*push,d*.71);
      }
    } else if (drink&&d===1) {
      m.group(...hand,0,()=>{
        m.frustum(0,.021,0,.098,.117,.22,leather,10);
        m.frustum(0,.114,0,.126,.127,.037,gold,10);
        m.ellipsoid(0,.151,0,.124,.052,.117,pearl);
      },1,-.696*high,.413*high);
    } else if (corsair) {
      const across=primary?follow:0;
      m.group(...hand,d*(.336+.959*wind-.277*push-1.3*across),()=>sword(m,id,d),.924,
        .803-.501*wind+.761*push+.288*across-.67*wide,d*(.66*block-.133));
    } else {
      m.group(...hand,d*(.239*(1-push)-(claws?.487:.236)*push),()=>{
        const glove=(d===1?p.kit?.offType:p.kit?.weaponType)==='monk_gloves';
        if(glove){
          const colour=(d===1?p.kit.second:p.kit.main)||0xc54333;
          m.ellipsoid(0,.028,.082,.143,.139,.135,colour,12,7);
          m.ellipsoid(-.116*d,-.027,.053,.061,.089,.098,colour,9,5);
          m.rod(0,0,-.038,0,0,-.117,.116,leather,9);
          m.rod(0,0,-.062,0,0,-.074,.124,gold,9);
          badge(m,0,.046,.211,.052,pearl);
          return;
        }
        m.ellipsoid(0,0,.026,.123,.126,.121,claws?0x983721:0xbd7224,10,5);
        if (palm) m.ellipsoid(0,.071,.102,.101,.156,.057,pearl);
        for (let i=-1;i<=1;i++) {
          if (claws) {
            m.rod(i*.071,.087,.061,i*.083,.089,.221,.022,silver,5);
            m.tri([i*.083-.027,.09,.212],[i*.083+.027,.11,.212],[i*.101,.044,.313],pearl);
          } else bead(m,.069*i,.018,.131,.036,gold);
        }
      },1,.219-.238*push,d*(claws?-.67*k:.175));
    }
    metal(m,start,d===1?p.kit?.second:p.kit?.main);
  }
}
function fan(m,spread,col) {
  const at=(angle,r,depth)=>[r*Math.sin(angle),r*Math.cos(angle),depth];
  const accent=col||0xc12864;
  for(let i=0;i<12;i++) {
    const a=(i/6-1)*spread,b=((i+1)/6-1)*spread,z=i%2?.034:0;
    m.quad(at(a,.155,z),at(a,.538,z),at(b,.538,.034-z),at(b,.155,.034-z),i%2?accent:0xff7e9c);
    m.rod(0,-.062,0,...at(a,.583,z),.013,leather,5);
    m.rod(...at(a,.538,z),...at(b,.538,.034-z),.011,gold,6);
    if(i%3===0)bead(m,...at(a,.442,z),.025,pearl);
  }
  m.rod(0,-.063,0,...at(spread,.586,.034),.014,leather,5);
  bead(m,0,0,0,.054,gold);
}
function ribbon(m,p) {
  const {trim,t,ready:r,release:k,slot,side,active}=p;
  const folding=slot==='C',high=slot==='X'||slot==='T';
  const angle=(slot==='B'?Math.PI*2:slot==='Z'?4.61:3.2);
  const u=ease(t,.26,.755), v=Math.sin(Math.PI*u);
  const hand=[-.498-.194*r+.246*k,.594+.299*r+(high?.558:.238)*k,.283+.283*k];
  arm(m,-1,hand,trim);
  arm(m,1,[.484+.211*k,.646+.332*k,.21+.357*r],trim);
  if(p.kit?.weaponType==='fan'){
    const spread=1.092-.844*r+.367*k-(folding?.681*v:0);
    m.group(...hand,.453-r*.81+v*1.167,()=>fan(m,Math.max(.141,spread),p.kit.main),
      1,.421-.21*r+.883*k,.63-u*1.67);
    return;
  }
  m.group(...hand,0,()=>{
    m.rod(0,0,0,0,.202,.142,.048,leather);
    bead(m,0,.202,.142,.069,gold);
    let last=[0,.202,.142];
    for (let i=1;i<=25;i++) {
      const f=i/25,a=side*(angle*(u-.48)-f*.898);
      const w=folding?.132:high?.76:2.285;
      const release=f*w*v;
      const curve=5.92*f;
      const x=-.157+.158*Math.cos(curve)+Math.sin(a)*release;
      const y=.202+.271*Math.sin(curve)-.366*f+.187*r+(high?.921:.277)*v*Math.sin(3.14*f);
      const z=.142+.206*Math.sin(f*Math.PI)+.24*f+Math.cos(a)*release;
      const next=[x,y,z];
      m.rod(...last,...next,.043-.03*f,i%5===0?gold:0xe72f71,6);
      last=next;
    }
    bead(m,...last,.045,gold);
  },1,0,.245*(1-active));
}

export function martial(m,p) {
  if (swings[p.id]) hew(m,p);
  else if (p.id==='dancer') ribbon(m,p);
  else paired(m,p);
}
