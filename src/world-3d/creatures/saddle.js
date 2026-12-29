import {shade,pearl,dark,sides} from './shapes.js';
import {rosette,marking} from './contour.js';

// The nasal bones end behind the eyes. The projecting nose and upper lip
// bend together. Angle the nostril pad into the end of the last segment.
export function proboscis(m,p,c){
  const {stage,habitat}=p.form||{};
  const elder=stage==='elder',old=stage==='ancient';
  const dusky=habitat==='dusky',russet=habitat==='russet',pale=habitat==='pale';
  const inhale=Math.sin(3.18*p.t),sense=.5+.5*Math.sin(1.8*p.t);
  const up=(dusky?.061:pale?.072:elder?-.054:old?.032:russet?-.014:0)+.053*p.hit;
  const z=(russet?.303:dusky?.399:pale?.391:elder?.368:old?.347:.328)+.012*sense;
  const y=(russet?-.177:dusky?-.213:pale?-.169:elder?-.214:old?-.249:-.214)+up+.021*inhale;
  const r=old?.054:russet?.038:elder?.049:.042;
  const x=(old?.031:elder?.048:.023)*Math.sin(2.45*p.t+.79);
  const lift=pale?.047:elder&&!habitat?.096:old||dusky?.041:0;
  const tip=shade(c,old?1.236:1.105);
  m.curve([[0,-.035,.146,.093,c],[0,-.053,.195,.093,c],
    [x*.073,-.081,.241,.089,c],[x*.166,-.107+.3*up,.269,.077,c],
    [x*.381,y*.457-.05,z*.692+.065,r+.018,c],
    [x*.619,y*.759-lift*.41,z*.851+.034,r+.009,c],
    [x*.848,y*.921-lift*.481,z-.014,r,c],[x,y,z,r,tip]],12);
  const incline=-Math.atan2(y*.241+lift*.41,z*.149-.034);
  m.group(x,y,z,0,()=>{
    m.lathe([[-.038,.052,.048,c],[-.021,.062,.056,tip],
      [.002,.064,.049,tip],[.021,.053,.043,tip],[.027,0,0,tip]],12,true,true);
    for(const d of sides){
      m.ellipsoid(d*.026,.018,.002,.014,.011,.022,dark,9,5);
      if(!m.coarse)m.curve([[.017*d,.027,-.017,.002,c],
        [.034*d,.026,-.011,.006,shade(c,1.608)],[.041*d,.019,.011,.002,c]],5);
    }
  },r/.05,1.571+incline);
  m.group(0,-.139,.162,0,()=>{
    m.curve([[0,.016,-.079,.056,c],[0,-.025,-.029,.049,c],
      [0,-.036,.047,.041,shade(c,1.112)],[0,-.019,.085,.008,dark]],9);
    if(!old&&!elder||p.hit) m.ellipsoid(0,-.016,.072,.033,.016,.042,0xe68481,9,5);
  },1,.146+.26*p.hit);
  // Grey folds across the upper surface are raised only at close range.
  if(!m.coarse&&(old||elder))for(let i=0;i<(old?4:2);i++){
    const a=.033*i,b=.193+.027*i;
    m.curve([[-.072,.006-a,b,.001,c],[-.041,.021-a,b,.006,shade(c,1.524)],
      [.021,.029-a,b,.008,shade(c,1.713)],[.061,.009-a,b,.002,c]],6);
  }
}

export function saddleMarkings(m,p,skin,c){
  const {stage,habitat}=p.form||{};
  if(!stage&&!habitat)return;
  const elder=stage==='elder',old=stage==='ancient',pale=habitat==='pale';
  const paleHair=pale?pearl:shade(c,1.839);
  for(const d of sides){
    if(old||elder){
      const n=old?7:4;
      for(let j=0;j<n;j++){
        const a=(.193+j*.132)*d;
        const [x,y,z]=skin(.104+.033*Math.cos(j*.764),a,-.01);
        const len=old?.079:habitat?.119:.075;
        m.curve([[x,y,z,.023,c],[x+.018*d,y+len*.398,z-.017,.024,c],
          [x+.021*d,y+len*.571,z-.044,.013,shade(c,1.298)],
          [x+.027*d,y+len*(.829+.139*Math.sin(2*j)),z-.093,.001,paleHair]],6);
      }
    }
    if(habitat==='russet'){
      for(let i=0;i<5;i++){
        const a=d*(.553+i*.241);
        rosette(m,skin,-.411+.016*Math.sin(i),a,.027,.066,0xedd3ae);
        rosette(m,skin,.123+.043*Math.sin(i*.967),a+.08*d,.022,.078,0xffdfa2);
      }
    }else if(pale||elder){
      const hair=pale?pearl:shade(c,1.439);
      marking(m,skin,[[.041,.053*d,.021],[.104,.578*d,.027],[.057,1.13*d,.027],
        [.068,1.694*d,.032],[.042,2.149*d,.001]],hair);
    }
  }
}
