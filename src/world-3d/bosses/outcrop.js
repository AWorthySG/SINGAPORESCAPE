import {column,seam} from './basalt.js';
import {vaneTip} from '../creatures/vanes.js';
import {crag} from '../creatures/masonry.js';
import {sides,gold,shade,brass,cream,slate,ice,wood} from './forms.js';

// The great seams and deposits remain attached to the moving shoulder
// girdle and fall away when its breakable plate is removed.
export function deposit(m,p,s){
  if(!p.form?.lair||p.arm)return;
  for(const d of sides){
    if(s.rune){
      for(let j=0;j<4;j++){
        const a=.191+.104*j;
        column(m,d*.193,.114-.036*j,-.171-.057*j,.094,.479-j*.053,p.c,ice,-d*1.227,a);
      }
      m.curve([[d*.146,.124,-.076,.047,brass],[d*.242,.311,-.184,.022,gold],
        [d*.396,.356,-.281,.006,cream]],6);
    }else if(s.slag){
      // The twin furnaces draw from a pair of side-mounted manifolds.
      for(let i=0;i<3;i++){
        const x=d*(.249+i*.066);
        m.curve([[x,-.107,-.017,.047,wood],[x,.047,-.181,.041,p.k],
          [x,.29-.046*i,-.146,.036,brass],[d*.15,.299-.043*i,-.108,.029,slate]],9);
      }
      m.frustum(d*.163,.512,-.126,.122,.072,.091,p.c,8);
      m.frustum(d*.163,.562,-.126,.092,.131,.036,gold,8);
    }else if(s.molten){
      for(let i=0;i<3;i++){
        const x=d*(.227+.083*i);
        m.group(x,.184-.061*i,-.124,0,()=>{
          crag(m,0,.082,0,.082,.193,.124,shade(p.c,1+i*.14),.294*d*i);
          seam(m,[[-.066,-.016,.088],[-.032,.012,.116],[-.006,.089,.12],[.044,.127,.082],
            [.029,.188,.072]],p.c,p.k,0xffd249);
        },1,-.323,-d*.752);
      }
    }
  }
}
export function relic(m,p){
  if(!p.form?.lair||p.arm)return;
  const {key,c,beat}=p;
  for(const d of sides){
    if(key==='bone_colossus'){
      for(let j=0;j<4;j++){
        const x=(.221+.061*j)*d;
        m.curve([[.108*d,.101-j*.052,-.031,.017,brass],[x,.201-j*.066,-.089,.044,c],
          [x+.071*d,.294-j*.073,-.147,.027,cream],
          [x+.021*d,.381-j*.066,-.204,.003,cream]],9);
      }
    }else if(key==='bukit_brown_revenant'){
      m.curve([[d*.087,.027,-.094,.073,wood],[d*.243,.212,-.165,.059,wood],
        [d*.277,.396,-.166,.036,brass],[d*.344,.527,-.118,.016,wood],[d*.296,.683,-.123,.001,wood]],8);
      for(let j=0;j<4;j++)vaneTip(m,[.28*d,.299+.051*j,-.157],
        [d*(.387-.047*j),.414+.051*j,-.196],[d*(.482-.064*j),.383+.074*j,-.159],
        [.038,.061,.012],j%2?0x77b538:0xa1b74e,0x485527);
      m.curve([[.326*d,.49,-.145,.024,wood],[.412*d,.546,-.169,.018,wood],
        [.425*d,.651,-.06,.003,wood]],6);
    }else if(key==='spirit_of_badang'){
      // The Old Walls bearer wears a wrapped belt with knotted ends.
      for(let j=0;j<3;j++){
        const x=d*(.181-.032*j);
        vaneTip(m,[d*.042,-.117,.141],[x,-.166,.178],
          [x+d*(.199-.038*j),-.226-.076*j+.059*beat,-.094],[.014,.069,.036],j%2?0xe85722:brass,gold);
      }
      for(let i=0;i<3;i++){
        m.curve([[.141*d,.263+.03*i,.011,.024,slate],[.264*d,.231+.074*i,-.03,.019,wood],
          [.342*d,.239+.082*i+.018*beat,-.044,.004,cream]],6);
      }
    }
  }
}
