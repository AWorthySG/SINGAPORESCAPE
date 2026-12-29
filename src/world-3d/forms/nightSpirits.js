import {shade,iris,dark,rose,sides,pearl,cheek,smile,gold} from '../creatures/shapes.js';
import {portrait,robe} from '../creatures/drapery.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {leaf} from '../field/details.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {phase} from './smallFolk.js';
import {sheet} from '../../preview-3d/modelling.js';

const hair=0x2c1a37,berry=0x905277,linen=0xf9edf6,pale=0xe7cfe7;

// All of these are centred on the cheek line. The brow follows the
// upper lid, including on the smaller, hooded apparitions.
export function guise(m,skin,accent,closed=false,tilt=0){
  portrait(m,skin);
  for(const d of sides){
    m.group(d*.094,.002,.196,d*.439,()=>{
      if(closed){
        m.curve([[-.049,-.007,-.001,.009,dark],[0,.032,.014,.014,dark],
          [.046,-.004,-.001,.011,dark]],7);
      }else{
        m.ellipsoid(0,0,.001,.052,.061,.017,dark,12,7);
        iris(m,-.004*d,.003,.009,.042,accent,pearl,.84);
        m.curve([[-.046*d,.024,.012,.006,dark],[0,.059,.006,.011,dark],
          [.047*d,.031,.001,.009,dark],[.067*d,.049,-.014,.001,dark]],6);
        m.curve([[-.041*d,.063,-.009,.002,hair],[.003,.088,-.011,.009,accent],
          [.054*d,.076,-.043,.003,accent]],6);
      }
      cheek(m,.036*d,-.052,-.003,.035);
    },1,0,tilt*d);
  }
  smile(m,0,-.073,.214,.039,.009);
}

export function blossomClip(m,x,y,z,c,r,rotation=0){
  m.group(x,y,z,0,()=>{
    for(let i=0;i<5;i++){
      const a=i*1.257,s=Math.sin(a),k=Math.cos(a);
      vaneTip(m,[0,0,0],[s*.66,k*.66,.164],[s,k,.343],
        [k*.329,-s*.329,.038],c,shade(c,.861));
    }
    bead(m,0,0,.2,.254,gold);
  },r,0,rotation);
}

export function fingers(m,p,d,at,c,claw=false){
  const [x,y,z]=at;
  m.ellipsoid(x,y,z,.049,.037,.054,c,8,5);
  for(let i=-1;i<=1;i++){
    const length=(claw?.131:.076)-.022*i*i;
    m.curve([[x+i*.021,y,z+.021,.018,c],[x+i*.037,y+.021,z+length*.669,.016,c],
      [x+i*.044,y-.012,z+length,.012,claw?berry:c],
      [x+i*.047,y-(claw?.064:.028),z+length-.006,claw?.001:.009,claw?hair:c]],6);
  }
  m.rod(x-.031*d,y,z+.004,x-.068*d,y-.016,z+.043,.014,c,6);
}

// Strands turn away from the parting under their own weight. The tips
// inherit the previous, delayed pose, while the hairline stays attached.
export function crownHair(m,c,side=-1){
  m.lathe([[-.142,0,0,c,-.123],[-.088,.221,.137,c,-.114],
    [.031,.246,.176,c,-.103],[.151,.222,.163,c,-.077],[.223,.169,.131,c,-.045],
    [.259,.091,.074,shade(c,1.373),-.041,0,.041*side],[.269,0,0,c,-.044,0,.066*side]],17,true,true);
  for(const d of sides){
    const q=side===d;
    const w=q?.174:.209;
    const line=[[.058*side,.219,.041,.046,c],[w*d*.58,.196,.106,.064,shade(c,1.247)],
      [w*d,.117,.112,.059,c],[d*.211,.011,.088,.052,c],
      [.193*d,q?-.163:-.089,.052,.034,shade(c,1.28)],[d*.247,q?-.212:-.146,.021,.002,c]];
    m.curve(line,9);
    if(!m.coarse)m.curve(line.slice(0,5).map(([x,y,z,r])=>
      [x+.007*d,y+.013,z+r*.944,.007,shade(c,1.71)]),5);
  }
}

function hairFall(m,p,bride,len,fan,curl){
  const n=m.coarse===2?6:11;
  for(let i=0;i<n;i++){
    const q=i/(n-1),a=1.172+3.94*q,d=q>.5?-1:1;
    const x=.232*Math.sin(a),z=.208*Math.cos(a),offset=Math.sin(i*4.475);
    const h=len*(.771+.11*offset+.123*Math.sin(q*3.14));
    const k=x*fan+.017*offset;
    const phase=p.t*3.971-i*.813;
    const flare=bride?Math.abs(curl)*(.233+.767*Math.sin(a)**2):0;
    const back=bride?.369+.043*offset+flare:len+.138+.081*offset;
    const w=Math.sin(phase)*.079;
    const tip=bride?Math.max(-.682,-.839*h-.084+flare*(d===Math.sign(curl)?.914:.586)):curl*.54-.138*h+.623*w+.065*offset;
    const tone=i%3?hair:0x412648;
    const z0=z-p.hit*(bride?.165:.234);
    const mid=bride?tip*.49:tip*.434-.061;
    const rows=[[x*.563,.142,z*.578,.091,tone],[x,.086,z,.082,tone],
      [x*1.101,-.024,z-.061,.078,0x512e57],[x*1.143+w*.139,-.127,z-(bride?.109:.166),.076,tone],
      [k*.919+w*.32,mid-.032,z0-back*.473,.069,0x38243f],
      [k+d*.039+w*.62,bride?tip*.713:mid-.103,z0-back*.709,.065,tone],
      [k+.03*d+w,bride?tip*.91:tip-.061,z0-back*.871,.057,0x593458],
      [k-.025*d+w,tip,z0-back,.049,tone],
      [k-.086*d+w,tip+(bride?-.023:.024),z0-back-.086,.036,0x553151],
      [k-.119*d+w,tip-(bride?.032:.027),z0-back-.134,.022,tone],
      [k-.098*d+w,tip-.083,z0-back-.118,.012,berry],
      [k-.061*d+w,tip-.074,z0-back-.075,0,berry]];
    m.curve(rows,9);
    if(!m.coarse){
      m.curve(rows.slice(0,8).map(([x,y,z,r],j)=>[x+d*r*.821,y+r*.266,
        z-.388*r,j===0?.001:.008,0x674062]),5);
    }
  }
}

function drape(m,p,bride,d,root,end,hem){
  const [x,y,z]=end;
  const rows=[[root,[root[0],root[1]-.13,root[2]-.031]],
    [[x*.882,y+.022,z*.486],[x*1.173,y-.128,z*.462]],
    [[x,y+.027,z-.067],[x*1.304,y-hem*.58,z-.093]],
    [[x+d*.046,y-.034,z-.047],[x*1.279,y-hem,z-.224]],
    [[x+d*.042,y-.108,z-.111],[x*1.224,y-hem-.022,z-.341-.158*p.hit]]];
  vane(m,rows,linen,pale,{camber:.036,axis:[d,0,0]});
  m.curve([[...root,.057,pale],[x*1.167,y-.087,.039,.069,linen],
    [x+.021*d,y-.023,z-.11,.081,linen],[x,y,z-.04,.063,bride?0xefdbaf:pale]],8);
}

export function pontianak(m,p){
  const {rank=0,habitat,fan=1}=p.form||{};
  const spread=[1.13,.704,1.55,1.46,1.26,1.83][rank];
  const curl=[-.031,-.419,.163,.519,-.138,.357][rank];
  const drift=habitat?-1:1;
  const length=[.586,.437,.464,.632,.837,.714][rank];
  const h=.785+.037*Math.sin(p.t*4.471)-.064*p.hit;
  m.group(0,h,.271*p.hit,.051*drift,()=>{
    // A billowing, tapering shroud, with the open end pointing back.
    const train=(u,v)=>{
      const a=u*Math.PI*2,k=v*v;
      const pleat=.021*Math.cos(8*a+2*v);
      const r=.125+.019*Math.sin(v*9.13)+.056*v+pleat;
      const wave=.051*Math.sin(4.162*p.t-6.71*v+2*a);
      // The last fold streams back into the slipstream instead of
      // hanging vertically when she accelerates.
      const y=-.111-.413*v+(rank===1?.251:.192)*k+(wave+.041*p.hit)*k;
      return [r*Math.sin(a)+drift*.108*k,y+r*Math.cos(a)*v,
        r*Math.cos(a)*(1-v)-k*(length+.246*p.hit)+.029*v+.032*k*Math.sin(a*6)];
    };
    const n=m.coarse?14:32;
    sheet(m,train,n,11,(u,v)=>v>.956?pale:linen);
    sheet(m,(u,v)=>{const [x,y,z]=train(u,v);return [x*.992,y+.006,z];},n,11,pale,true);
    for(let i=0;i<5;i++){
      const u=i*.2;
      const [x,y,z]=train(u,1);
      m.curve([[...train(u,.692),.036,linen],[x,y,z,.031,linen],
        [x-.046*drift,y-.069,z-.099,.029,pale],[x+.018,y-.077,z-.193,.016,linen],
        [x+.048,y+.003,z-.166,0,pearl]],7);
    }
    for(const d of sides){
      const y=-.221+.124*p.hit+[.059,.205,.124,.158,.01,.107][rank]*d*drift;
      const hand=[(.229+.043*fan+(rank===1?.096:0))*d,y,(rank===4?.279:.187)+.267*p.hit];
      drape(m,p,false,d,[d*.107,-.128,.008],hand,.167);
      fingers(m,p,d,hand,pearl,true);
    }
    guise(m,pearl,0x9c437d,false,.144);
    crownHair(m,hair,drift);
    hairFall(m,p,false,length,spread,curl);
    if(rank===1&&!habitat){
      m.curve([[.132,.137,.151,.021,berry],[.203,.159,.088,.019,rose],
        [.273,.239,.041,.033,rose],[.32,.328,.013,.007,berry]],7);
      blossomClip(m,.211,.178,.13,rose,.088);
    }
    if(habitat||rank===4){
      const n=rank===1||rank===5?2:1;
      for(let i=0;i<n;i++){
        const x=n===1?.067:.137*(i?1:-1);
        m.ellipsoid(x,.203,-.092,.124,.141,.119,hair,12,7);
        const h=rank===2?.117:.094;
        m.curve([[x-.117,.194,-.041,.014,gold],[x,.26,-.001,.014,berry],
          [x+.133,.29,.007,.011,gold],[x+.192,.292,.026,.005,gold]],6);
        blossomClip(m,x+.167,.294,.032,rose,h*.69);
      }
    }
    if(rank===4||habitat)for(const d of sides){
      const x=.139*d;
      for(let j=0;j<(rank===4?3:1);j++)blossomClip(m,x+.026*d*j,.159-.049*j,.178,j%2?linen:rose,.063,j);
    }
  },1,-.066+.12*p.hit,.066*drift);
}

export function langsuir(m,p){
  const index=phase(p);
  const side=index>=3?1:-1;
  const width=[.257,.321,.384,.235,.326,.363][index];
  const fall=[.691,.773,.848,.786,.619,.936][index];
  const sway=Math.sin(3.319*p.t);
  const spread=[.244,.44,.241,.318,.424,.491][index];
  const yaw=[.083,.287,-.188,-.161,-.242,.206][index]*(1-p.hit);
  m.group(0,.852+.031*sway-.016*p.hit,.204*p.hit,yaw,()=>{
    robe(m,p,linen,index===1||index===5?gold:pale,{length:.73,width,pleats:11,wind:.167,flare:.093});
    for(const d of sides){
      const raised=side===d;
      const hand=[d*(spread*(raised?1:.784)*(1-p.hit)+.233*p.hit),
        -.218+[.074,.138,.038,.14,.016,.099][index]*d*side+.162*p.hit,.251+.25*p.hit];
      drape(m,p,true,d,[.126*d,-.153,0],hand,raised?.339:.264);
      fingers(m,p,d,hand,pearl,true);
      m.curve([[0,-.26,.125,.014,gold],[d*.107,-.188,.137,.011,gold],
        [d*.141,-.131,.077,.009,pearl]],6);
      loop(m,d*.209,-.097,.091,.023,.051,.007,gold,10);
    }
    bead(m,0,-.261,.139,.027,0xcb345d);
    guise(m,linen,0x863e52,false,-.106);
    crownHair(m,hair,side);
    hairFall(m,p,true,fall,[1.28,1.619,2.23,1.037,1.42,1.922][index],
      [0,-.316,.086,.144,-.111,.331][index]);
    if(index===2||index===5)for(const d of sides){
      // Gold combs grip both temples. The hanging beads track the head.
      const root=[d*.155,.141,.062];
      for(let i=0;i<4;i++){
        const tip=[d*(.136+.079*i),.392-.063*i,.003-.029*i];
        m.curve([[...root,.021,gold],[d*(.172+.03*i),.218-.034*i,.051,.017,gold],
          [...tip,.008,0xffe48b]],6);
        bead(m,...tip,.019,i===0?berry:pearl);
        if(i===3)for(let j=1;j<=4;j++)bead(m,tip[0]+.009*j*sway,tip[1]-.037*j,tip[2],.018,j%2?gold:pearl);
      }
    }
    const n=[1,3,5,2,3,5][index];
    for(let i=0;i<n;i++){
      const x=(.147-.076*i)*side,y=.162+.044*Math.sin(1.12*i);
      blossomClip(m,x,y,.158,i%2?0xf9ddbd:pearl,i===0?.099:.067,i*.461);
      if(!i||i===n-1)leaf(m,x,y,.08,(i?-1:1)*side*1.469,.157,0x588038,.684,.376);
    }
    if(index===2||index===4||index===5)for(const d of sides){
      for(let i=0;i<4;i++)bead(m,.214*d,-.038-i*.048,.123,.016,i%2?pearl:gold);
    }
  },1,-.028+.224*p.hit,.057*side);
}
