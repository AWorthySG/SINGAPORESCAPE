import {sides,gold,cream,teal,ice,pink} from './forms.js';
import {vaneTip} from '../creatures/vanes.js';
import {crag} from '../creatures/masonry.js';
import {blade} from '../creatures/foliage.js';
import {sculpture} from './finish.js';
import {fin} from './fins.js';
import {blossom} from './forms.js';

function terraces(m){
  for(let j=0;j<3;j++){
    const h=.215+.101*j,z=-.321+.093*j;
    crag(m,0,h,z,.224-.035*j,.151,.196,0x80704b,.101*j);
    for(const d of sides){
      m.group(.142*d,h,z,d*1.764,()=>{
        const w=.287-.038*j;
        crag(m,0,-.037,.012,w*.573,.103,.163,0x7c664e,.134);
        for(let k=-2;k<=2;k++){
          m.group(0,.031,.074,k*.393,()=>{
            blade(m,w,.046,.04,k%2?0x2e6f27:0x589432,.022,false,0xc9e871);
          },1,k%2?.193:-.211);
        }
        if(j===1)blossom(m,0,.093,.053,.094,0xf08e57);
      });
    }
  }
}
function geodes(m){
  for(const d of sides){
    for(let j=0;j<5;j++){
      m.group(.129*d,.132,-.083-.073*j,0,()=>{
        const h=.541-j*.052;
        m.lathe([[0,.061,.068,0x4e2660],[.078,.097,.11,0x6e226a],
          [h*.754,.084,.073,0xa04ab5],[h,.002,.003,ice,-.092]],5);
      },1,-.699-j*.14,-d*(.891-.172*j));
    }
  }
}
export function gardenBack(m,p,s,y,tail){
  if(s.stone)m.group(0,y,0,0,()=>sculpture(m,'timah/terraces',terraces));
  if(!s.round)return;
  m.group(0,y,0,0,()=>sculpture(m,'rift/spokes',geodes),1,-.174*p.prep);
  // The crystal cleaver is carried at the swivelling tail tip.
  m.group(...tail,0,()=>{
    for(const d of sides)fin(m,[
      [[0,-.091,0],[0,-.082,.031]],
      [[0,.021,0],[d*.121,.116,-.026]],
      [[0,.114,0],[d*.136,.307,-.041]],
      [[0,.19,0],[d*.088,.218,-.033]],
      [[0,.344,0],[.011*d,.362,.006]]
    ],0x511451,ice,.01,0xc761e2);
  },1,-.217,-.287+.334*p.beat);
}
export function flare(m,d,wrist){
  for(let i=0;i<4;i++){
    const [x,y,z]=wrist;
    const dx=d*i*.079;
    vaneTip(m,[x+dx,y-.036,z-.021*i],[x+dx+.109*d,y+.138-.034*i,z-.071],
      [x+dx+.241*d,y+.344-.064*i,z-.114],[d*.049,-.023,.017],0xd22516,0xffd353);
  }
}

// The old lairs are different habitats. Rainwood drakes carry epiphytes,
// young rift dragons have crystal cheek blades, kiln dragons spread paired
// horns, and the long wyrm trails gill silks along the moving coil.
export function riftMantle(m,p,s){
  if(!(p.form?.lair||s.mist)||p.arm)return;
  for(const d of sides){
    if(s.mist){
      for(let i=0;i<2;i++){
        m.curve([[d*.09,.122,-.064,.035,teal],[d*(.173+.039*i),.244,-.141,.044,gold],
          [d*(.293+.047*i),.34-i*.079,-.216,.027,cream],
          [d*(.428+.073*i),.402-i*.043,-.226,.018,gold],[d*(.44+.085*i),.539-i*.028,-.254,.002,cream]],8);
      }
    }else if(s.stone){
      m.group(d*.146,.118,-.154,.837*d,()=>{
        crag(m,0,0,-.034,.11,.101,.146,0x696655);
        for(let i=0;i<7;i++){
          const a=(i-3)*.667;
          m.group(0,.066,-.051,a,()=>blade(m,.251+.122*(i%3),.047,.174,
            i%2?0x3e912c:0x739c16,.026,false,0xa6ba3c),1,-1.015+(i%2)*.423);
        }
      });
    }else if(s.round){
      for(let i=0;i<4;i++){
        const x=.179+.021*i,y=-.128+i*.064;
        m.group(x*d,y,-.051,.223*d,()=>{
          m.lathe([[-.075,0,0,0x532776],[.042,.066,.062,0x8c3284],[.104,.057,.048,pink,-.023],
            [.197+.031*i,0,0,ice,-.112]],6);
        },1,-.26,-d*(1.683-.271*i));
      }
    }else if(s.fire){
      m.curve([[d*.182,.033,-.087,.063,p.c],[d*.309,.111,-.127,.074,0x842521],
        [d*.417,.253,-.182,.049,0xb13a16],[d*.431,.381,-.181,.023,gold],
        [d*.381,.493,-.137,.002,cream]],10);
      for(let j=0;j<2;j++)m.sweep([[d*.378,.192+j*.09,-.172,.039,0x7b2c15],
        [d*.492,.226+j*.11,-.243,.027,0xe16a17],[d*.558,.341+j*.142,-.262,.002,gold]],7);
    }else if(s.eternal){
      for(let i=0;i<3;i++){
        const x=d*(.301-i*.041),h=.133*i;
        vaneTip(m,[.145*d,-.023,.037],[x,-.296+.089*p.beat,-.041-h],
          [x+d*.059,-.424+.058*p.beat+h*.782,-.148-h*1.535],[.042,.034,-.053],
          i%2?teal:0x40bdab,gold,[.5,.7,.2]);
      }
    }
  }
}
