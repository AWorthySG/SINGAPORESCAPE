import {bead,brass,gold,ink,leather,pearl,rigid,sides,stroke} from './figure.js';
import {inlay,petal} from './etching.js';
import {stitch} from './apparel.js';

const leaf=0xfcebbb;
function binding(m,p,d){
  m.block(.159,0,.063*d,.334,.431,.031,p.c,.013);
  for(const y of sides){
    m.block(.299,.182*y,.078*d,.061,.063,.018,p.edge,.009);
    bead(m,.301,.184*y,.088*d,.011,p.shadow);
    m.rod(.028,.184*y,.081*d,.287,.184*y,.081*d,.007,p.edge);
    m.rod(.292,.166*y,.081*d,.292,.129*y,.081*d,.008,p.edge);
  }
  m.block(.15,0,.026*d,.294,.397,.045,leaf,.009);
  for(let i=0;i<3;i++)m.box(.15,0,(.009+i*.012)*d,.296,.399,.003,i===1?0xe4ba67:pearl);
  m.block(.019,0,.048*d,.051,.431,.062,p.shadow,.012);
  if(d>0){
    m.ellipsoid(.17,0,.085,.111,.135,.012,p.shadow,11,5);
    for(const j of sides){
      petal(m,.17,j*.041,.099,.031,.118,p.edge,j>0?0:Math.PI);
      if(p.rank>=2)for(const f of sides)petal(m,.17+f*.033,j*.044,.098,.022,.115,p.gem,
        (j>0?0:Math.PI)-f*j*.69);
    }
    stitch(m,p,.17,0,.105,.082);
  }
  // The written face is hidden by the facing page at rest.
  for(let j=0;j<8;j++){
    const w=.133+((j*3+p.seed)%5)*.017;
    m.box(.061+w*.5,.071-j*.03,-.005*d,w,.009,.004,j===0?p.gem:p.shadow);
  }
  for(const k of sides)inlay(m,.149+.046*k,.129,-.005*d,.027,p);
}
export function grimoire(m,p,open=0,turn=0){
  m.group(-.154*(1-open),0,0,0,()=>{
    m.frustum(0,0,0,.048,.048,.413,p.shadow,10);
    for(const i of [-3,-2,2,3])m.frustum(0,.061*i,0,.051,.051,.022,p.edge,11);
    for(const d of sides)m.group(0,0,0,d>0?-2.764*open:0,()=>{
      rigid(m,'codex/'+p.id+'/'+d,part=>binding(part,p,d));
    });
    if(open>.077){
      const t=.5-.5*Math.cos(Math.PI*turn);
      m.group(0,0,.002,-2.764*open*(.057+.878*t),()=>{
        const arc=Math.sin(Math.PI*t)*open*.063;
        const q=(j,d)=>[.056*j,d*.192+.004*j,.009+arc*Math.sin(.6*j)];
        for(let j=0;j<5;j++)m.quad(q(j,-1),q(j+1,-1),q(j+1,1),q(j,1),pearl);
        stroke(m,[q(1,1),q(3,1),q(5,1)],.005,gold,5);
      });
    }
    m.rod(.063,-.179,-.052,.067,-.267,-.031,.013,p.gem,6);
    inlay(m,.067,-.264,-.022,.026,p);
  });
}
// Lift and open about the binding, then turn one leaf as the spell releases.
// The outward idle cover turns into a reading surface on the raised palm.
export function spellPages(m,kit,hand,time,t,active){
  const p=kit?.guardPattern;
  if(!p?.tome)return false;
  const rise=Math.min(1,Math.max(0,active));
  m.group(hand[0]+.117*rise,hand[1]+.046+.051*rise+.016*Math.sin(4*time),
    hand[2]+.119+.061*rise,.426-.559*rise,()=>{
      grimoire(m,p,rise,Math.min(1,Math.max(0,(t-.216)/.596)));
      if(rise>.31)for(let j=0;j<3;j++){
        const a=(time*1.79+j*2.096);
        inlay(m,.223*Math.cos(a),.097*Math.sin(a),.109+.064*j,.033*rise,p,a);
      }
    },.744,-.19-1.13*rise,.125*(1-rise));
  return true;
}

export function creel(m,p){
  rigid(m,'tackle/'+p.id,part=>{
    part.block(0,-.041,0,.53,.243,.297,p.c,.029);
    part.block(0,-.142,0,.533,.056,.303,p.shadow,.014);
    part.block(0,.062,0,.549,.061,.306,p.shadow,.017);
    part.block(0,.116,0,.558,.107,.315,p.edge,.022);
    part.block(0,.16,0,.515,.039,.279,p.c,.019);
    for(const d of sides) {
      part.block(.193*d,.052,.164,.059,.117,.026,p.shadow,.008);
      part.block(.193*d,.085,.18,.048,.064,.02,gold,.006);
      bead(part,.194*d,.02,.184,.012,brass);
      part.rod(.219*d,.057,-.148,.108*d,.057,-.148,.026,leather,7);
      part.rod(d*.129,.143,.009,d*.119,.266,.009,.019,p.shadow,7);
      for(const j of sides)part.rod(.278*d,-.124,.083*j,.278*d,.031,.083*j,.012,p.edge,6);
    }
    part.rod(-.134,.266,.009,.134,.266,.009,.028,leather,9);
    part.rod(-.081,.266,.009,.081,.266,.009,.032,ink,8);
    // Spare bobber, spoons and trailing hook on the front rail.
    part.rod(-.22,-.01,.156,.22,-.01,.156,.009,p.edge);
    part.ellipsoid(-.134,-.066,.168,.026,.054,.024,pearl,8,5);
    part.frustum(-.134,-.043,.168,.03,.023,.043,0xe53b2b,9);
    part.rod(-.134,-.027,.168,-.134,.032,.168,.007,ink);
    for(const x of [.114,.164]){
      part.ellipsoid(x,-.051,.166,.017,.036,.011,x>.12?p.edge:p.gem,7,4);
      part.curve([[x,-.071,.166,.004,ink],[x,-.11,.167,.004],[x-.021,-.119,.167,.004],[x-.022,-.101,.167,.001]],5);
    }
    part.ellipsoid(0,-.026,.17,.081,.082,.016,p.shadow,11,5);
    stitch(part,p,0,-.025,.193,.067);
  });
}
export function fishingPack(m,p,sway,overCape=false){
  m.group(0,.518,overCape?-.647:-.516,Math.PI,()=>{
    for(const d of sides)m.rod(.179*d,.223,-.13,.217*d,.114,0,.022,leather,6);
    creel(m,p);
  },.826,.089+.052*sway,-.044*sway);
}
