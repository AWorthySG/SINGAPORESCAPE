import {sides,gold,cream,teal,ice,pink} from './forms.js';
import {vaneTip} from '../creatures/vanes.js';
import {crag} from '../creatures/masonry.js';
import {blade} from '../creatures/foliage.js';

// The old lairs are different habitats. Rainwood drakes carry epiphytes,
// young rift dragons have crystal cheek blades, kiln dragons spread paired
// horns, and the long wyrm trails gill silks along the moving coil.
export function riftMantle(m,p,s){
  if(!p.form?.lair||p.arm)return;
  for(const d of sides){
    if(s.stone){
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
