import {blade} from '../creatures/foliage.js';
import {vaneTip} from '../creatures/vanes.js';
import {streamer} from '../creatures/vapours.js';
import {shade,brass,cream,gold,sides,bead,gem,loop,wood} from './forms.js';

// Bromeliads, aerial roots, hive tiers and seed pods hang from the
// canopy's local frame. None of these sit at fixed map coordinates.
export function canopyLife(m,p,s){
  if((s.pink?p.spent:p.arm)||!p.form?.lair)return;
  const {beat,c}=p;
  for(const d of sides){
    if(s.pink){
      m.curve([[d*.093,.01,0,.037,brass],[d*.294,.103,-.089,.026,0xb65491],
        [d*.451,.14,-.118,.019,0xdd68af],[d*.536,.247,-.148,.013,gold]],7);
      for(let i=-1;i<=1;i++)m.group(d*.512,.221,-.148,1.37*d+.547*i,()=>{
        blade(m,.233,.081,-.016,0xbf3f86,.017*i,true,0x75ffff);
        gem(m,0,.07,.147,.036,0x61eeeb);
      },1,-.316);
    }else if(s.hive){
      m.curve([[0,.061,.061,.054,c],[.187*d,.085,.083,.033,c],[.386*d,.055,.197,.019,wood]],7);
      m.group(.378*d,.05,.177,0,()=>{
        const r=d>0?.098:.067;
        for(let j=0;j<5;j++){
          const a=r*(.718+.366*Math.sin(1.047*j));
          m.frustum(0,-.042*j,0,a,a*.961,.046,j%2?0xda7a20:0xebb73e,9);
        }
        bead(m,0,-.112,r,.029,0x733f28);
      },1,.139*beat,.056*d);
    }else if(s.fig||s.tembusu){
      for(let j=0;j<3;j++){
        const x=(.297+j*.064)*d,z=.14-.073*j;
        m.curve([[.153*d,.154,.031,.037,c],[x*.814,.231,z,.043,c],
          [x,.169,z,.025,c],[x+.066*d,.084,z+.038,.016,wood]],7);
        if(s.fig){
          const end=-.283+.088*j;
          m.curve([[x,.147,z,.024,c],[x+.071*d,.071,z+.059,.019,brass],
            [x+.023*d,end*.31,z+.048,.024,c],[x+.085*d,end,z-.074,.009,wood],
            [x+.117*d,end-.096,z-.027*beat,.001,wood]],6);
          for(let i=0;i<3;i++)bead(m,x+.046*d,-.016*j-.042*i,z+.055,.039-i*.004,i%2?0xb9365a:0xe25d36);
        }else m.group(x,.168,z,d*1.99,()=>{
          for(let i=-2;i<=2;i++)m.group(0,0,0,i*.643,()=>blade(m,.159+.072*(j%2),.056,.48,i%2?0x499c65:0x83ad36,.037*i),1,-1.14+i*i*.313);
        });
      }
    }else if(s.bell)for(let j=0;j<3;j++){
      const x=d*(.199+j*.094),z=-.249+.095*j;
      m.curve([[x*.716,.06,-.016,.034,c],[x,-.107,z+.041,.043,c],
        [x+.091*d,-.214,z,.031,brass],[x+.144*d,-.286,z,.017,wood],
        [x+.163*d,-.407,z+.053,.003,c]],8);
      m.group(x,-.156,z+.08,0,()=>{
        m.frustum(0,0,0,.046,.021,.101,brass,8);
        m.frustum(0,-.057,0,.057,.052,.022,gold,9);
        bead(m,0,-.079,.026,.023,gold);
      },1,.24*beat);
    }
  }
}

export function shoreside(m,p,y,otter){
  if(!p.form?.lair||p.arm)return;
  for(const d of sides){
    if(otter){
      // Water rolls out from the paddle of the tail in a thin crest.
      const w=.039*Math.sin(p.t*4+d);
      const r=d>0?1:.71;
      for(let i=-1;i<=1;i++){
        const x=(.43+.087*i)*d,h=r*(.318+w-.075*i*i);
        const u=-.153*i;
        m.curve([[.17*d,.021,.58*u,.028,0x238fa8],[x*.872,.041,u,.06,0x31a4bd],
          [x,.104,u,.048,0x41bbdc],[x+.041*d,h*.768,u+.035,.032,0x67ddea],
          [x+.031*d,h*.936,u+.012,.024,0xd8fffa],[x,h*.916,u-.015,.006,0xeffefe]],8);
        m.ellipsoid(x+.04*d,h+.039,u-.018,.019,.033,.024,0xd8fffa,8,5);
      }
      // Reeds tied across the fishing basket.
      m.group(.19*d,y+.013,-.239,d*.648,()=>{
        m.lathe([[-.23,0,0,wood],[-.169,.098,.104,brass],[.01,.113,.116,wood],
          [.031,.134,.136,brass],[.041,.092,.094,cream],[.019,0,0,wood]],11,true);
        for(let i=0;i<4;i++)m.frustum(0,-.009-.039*i,0,.121-.003*i,.118-.003*i,.012,gold,11);
        for(let j=-1;j<=1;j++)vaneTip(m,[.023*j,-.03,0],[.072*j,.13,.012],
          [.166*j,.268-.091*j*j,-.12],[.029,.023,0],j?0x86a640:0xb6b930,0x5e6829);
      },1,-.11,-.348*d);
    }else for(let j=0;j<2;j++){
      const h=y+.062+j*.103;
      streamer(m,p,[[.144*d,h,.06,.037],[.292*d,h-.067,.021,.073],
        [.352*d,h-.134,-.121,.056],[.343*d,h-.062,-.26,.039],
        [.438*d,h+.129,-.301,.024],[.501*d,h+.201,-.231,.002]],
        j?0x619755:0xbde7b4,j?0xa9e770:0xecfff9,d+j);
    }
  }
}
