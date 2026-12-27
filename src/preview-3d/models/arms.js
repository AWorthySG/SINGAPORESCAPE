import {edge} from './edge.js';
import {carryGuard} from './shields.js';
import {blade,heavyWeapon} from './blades.js';
import {fan,shuriken,gauntlet} from './handwear.js';
export {shuriken};
import { arm, ease } from './joints.js';
import { badge, bead, gold, ink, leather, pearl, sides } from './figure.js';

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
function motion(p) {
  const {id,ready:r,release:k,t,hit,stride,tuck}=p;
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
  // Keep a heavy weapon chambered across the joins in a multi-swing
  // motion. Leave the first wind-up and the final return to rest intact.
  const linked=p.total>1&&(p.hit>0&&t<.28||p.hit+1<p.total&&t>.58);
  const rest=(1-p.active)*(linked?.27:1);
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
  return {hand:[x,y,z],yaw,pitch,roll,shift:two?.213:0,action,two,active,restore,swing,drive};
}
function hew(m,p){
  const {id,trim,release:k}=p;
  const {hand:[x,y,z],yaw,pitch,roll,two,action,active,restore,swing,drive}=motion(p);
  if(drive||swing)edge(m,p,motion);
  arm(m,two?1:-1,[x,y,z],trim);
  if (two) {
    const grip=.242, h=Math.cos(roll)*grip, l=-Math.sin(roll)*grip;
    arm(m,-1,[x+Math.cos(yaw)*l+Math.sin(yaw)*Math.sin(pitch)*h,
      y+Math.cos(pitch)*h,z-Math.sin(yaw)*l+Math.cos(yaw)*Math.sin(pitch)*h],trim);
  } else {
    const wall=action==='wall'?k:0;
    const hand=[.52-.366*active-.337*(restore?k:0),.591+.199*active+.191*wall,.238+.374*active+.169*(restore?k:0)];
    arm(m,1,hand,trim);
    if (p.kit?.shield!==false&&!carryGuard(m,p.kit,hand,.441*(1-active),-.11*wall)) m.group(...hand,.441*(1-active),()=>{
      m.ellipsoid(0,0,.096,.254,.314,.087,gold,11,6);
      m.ellipsoid(0,0,.126,.217,.271,.081,p.kit?.guard||(id==='knight'?0x2e5caa:pearl),11,6);
      badge(m,0,0,.212,.123,gold,6);
    },1,-.11*wall);
  }
  // Move the guard up the handle so the forward hand remains on the grip.
  m.group(x,y,z,yaw,()=>m.group(0,two?.213:0,0,0,()=>heavyWeapon(m,id,p.kit?.pattern)),1,pitch,roll);
  if (id==='samurai'&&!m.rack) {
    m.rod(.335,.579,.304,.678,.356,-.657,.051,ink,9);
    m.rod(.333,.581,.311,.38,.556,.22,.06,gold,9);
  }
}

function pairedMotion(p,d) {
  const {id,t,side,slot:key,ready:r,release:k,stride,active}=p;
  const corsair=id==='corsair', ninja=id==='ninja', claws=id==='brawler';
  const open=key==='X', drink=corsair&&key==='C', palm=id==='monk'&&key==='C';
  const guard=key==='T'||(!corsair&&key==='C'&&!palm);
  const follow=ease(t,.53,.68)-ease(t,.68,1);
  const primary=p.both||side===d;
  const push=(primary||palm||key==='Z'&&claws&&p.total===1)&&!drink&&!guard&&!open?k:0;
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
  const across=primary?follow:0;
  return {hand,primary,push,wide,block,high,wind,
    yaw:d*(.336+.959*wind-.277*push-1.3*across),scale:.924,
    pitch:.803-.501*wind+.761*push+.288*across-.67*wide,roll:d*(.66*block-.133)};
}

function paired(m,p) {
  const {id,t,release:k,slot:key,trim}=p;
  const corsair=id==='corsair',ninja=id==='ninja',claws=id==='brawler';
  const drink=corsair&&key==='C',palm=id==='monk'&&key==='C';
  for(const d of sides){
    const {hand,primary,push,block,high,yaw,pitch,roll,scale}=pairedMotion(p,d);
    arm(m,d,hand,trim);
    if (d===1 && p.kit?.dual===false) {
      carryGuard(m,p.kit,hand,.553-.453*block);
      continue;
    }
    const pat=d===1?p.kit?.otherPattern:p.kit?.pattern;
    if (ninja) {
      if (!(primary&&t>=.53&&t<.897&&key!=='X'&&key!=='C')) {
        m.group(...hand,0,()=>shuriken(m,.226,pat),1,.633-.396*push,d*.71);
      }
    } else if (drink&&d===1) {
      m.group(...hand,0,()=>{
        m.frustum(0,.021,0,.098,.117,.22,leather,10);
        m.frustum(0,.114,0,.126,.127,.037,gold,10);
        m.ellipsoid(0,.151,0,.124,.052,.117,pearl);
      },1,-.696*high,.413*high);
    } else if (corsair) {
      if(primary&&key!=='C'&&key!=='X'&&key!=='T')edge(m,p,pairedMotion,d,pat);
      m.group(...hand,yaw,()=>blade(m,id,d,pat),scale,pitch,roll);
    } else {
      m.group(...hand,d*(.239*(1-push)-(claws?.487:.236)*push),()=>{
        const type=(d===1?p.kit?.offType:p.kit?.weaponType)||(claws?'claws':'knuckles');
        gauntlet(m,d,type,palm,pat);
      },1,.219-.238*push,d*(claws?-.67*k:.175));
    }
  }
}
function ribbon(m,p) {
  const {trim,t,ready:r,release:k,slot,side,active}=p;
  const folding=slot==='C',high=slot==='X'||slot==='T';
  const angle=(slot==='B'?Math.PI*2:slot==='Z'?4.61:3.2);
  const u=ease(t,.26,.755), v=Math.sin(Math.PI*u);
  const hand=[-.498-.194*r+.246*k,.594+.299*r+(high?.558:.238)*k,.283+.283*k];
  arm(m,-1,hand,trim);
  const spare=[.484+.211*k,.646+.332*k,.21+.357*r];
  arm(m,1,spare,trim);
  carryGuard(m,p.kit,spare,.597-.211*k);
  if(p.kit?.weaponType==='fan'){
    const spread=1.092-.844*r+.367*k-(folding?.681*v:0);
    m.group(...hand,.453-r*.81+v*1.167,()=>fan(m,Math.max(.141,spread),p.kit.pattern),
      1,.421-.21*r+.883*k,.63-u*1.67);
    return;
  }
  m.group(...hand,0,()=>{
    const leatherwork=p.kit?.pattern;
    const primary=leatherwork?.c||0xe72f71,edge=leatherwork?.edge||gold;
    m.rod(0,0,0,0,.202,.142,.048,leather);
    bead(m,0,.202,.142,.069,edge);
    const lash=[[0,.202,.142,.042,primary]];
    // A wave unrolls from the grip. At contact the tip meets the actual
    // reach, with slack in the middle for close targets. Alternate the
    // lead on each lash of the finale instead of teleporting the rope.
    const range=Math.min(3.29,Math.max(1.113,p.reach??2.276));
    const strike=!folding&&slot!=='T';
    const snap=strike?ease(t,.344,.529)-ease(t,.542,.737):0;
    const lead=slot==='B'&&p.hit%2?-1:1;
    const slack=Math.max(.05,2.3-range)*.284;
    for (let i=1;i<=25;i++) {
      const f=i/25,a=side*(angle*(u-.48)-f*.898);
      const w=folding?.132:high?.76:Math.min(2.285,range*.791);
      const release=f*w*v;
      const curve=5.92*f;
      const wave=Math.sin(f*Math.PI),pull=snap*f;
      const left=lead*Math.sin(a)*release;
      const x=(-.157+.158*Math.cos(curve)+left)*(1-pull)
        +(-hand[0]+lead*slack*wave)*pull;
      const raw=.202+.271*Math.sin(curve)-.366*f+.187*r+(high?.921:.277)*v*wave;
      const y=raw*(1-pull)+(.871-hand[1]+wave*(slack+.143))*pull;
      const z=.142+.206*wave+.24*f+Math.cos(a)*release*(1-snap)
        +f*(range-hand[2]-.382)*snap;
      lash.push([x,y,z,.043-.03*f,i%5===0?edge:primary]);
      if(leatherwork?.rank>=2&&i%5===0)bead(m,x,y,z,.048-.031*f,leatherwork.gem);
    }
    m.sweep(lash,7);
    const [x,y,z]=lash.at(-1);
    bead(m,x,y,z,.045,edge);
  },1,0,.245*(1-active));
}

export function martial(m,p) {
  if (swings[p.id]) hew(m,p);
  else if (p.id==='dancer') ribbon(m,p);
  else paired(m,p);
}
