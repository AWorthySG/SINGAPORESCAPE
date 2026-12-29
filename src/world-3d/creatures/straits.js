// Residents of the two straits. Keep what they carry attached to the wrists,
// even during a pounce. Their local produce is also drawn on the field plots.
import {gold,dark,bell,pearl,rig,sides} from '../bosses/forms.js';
import {peatBed,sagoBoar} from '../forms/palmGrove.js';
import {barrel,weightLeg,elephantHead,serowHead} from './heavy.js';
import {cacheRaid} from './caches.js';
import {artist} from '../forms/atelier.js';
import {resinStag} from '../forms/resin.js';

import {snack} from '../forms/pantry.js';
function thieves(m,p) {
  cacheRaid(m,p,snack,bell);
}

function cloudFleece(m,p,skin){
  for(const d of sides){
    for(let j=0;j<6;j++)for(let i=0;i<3;i++){
      const z=.205-.106*j+(i%2?.079:0),a=d*(.19+.676*i+.093*Math.sin(5*i+j*3));
      const [x,y,b]=skin(z,a);
      const h=.064*Math.sin(j*3.822+i*2.17)+.018*p.beat-.052*i+.103*Math.max(0,1-j*.466);
      const lift=Math.sin(5.219*i+j*3.19);
      const col=i===0?0xf4f1e7:i===1?0xc2c0ce:0x948da8;
      m.curve([[x*.761,y-.043,b+.041,.038,0x666175],
        [x+.028*d,y+.066-.034*i,b-.015,.086,col],
        [x+.071*d,y+.091+h,b-.078,.068,col],
        [x+.081*d,y+.052+h,b-.164,.044,0xf6f3ef],
        [x+.099*d,y+.083+h-i*.024,b-.236,.022,0xf7f6fc],
        [x+(.091+.048*lift)*d,y+.148+h-i*.026+.057*lift,b-.261+.049*lift,.001,col]],m.coarse?5:7);
    }
    for(let i=0;i<5;i++){
      const y=.243-.061*i;
      m.curve([[d*.038,y,.179,.051,0xadaac5],[d*.152,y+.068,.237,.059,0xe1e0f1],
        [d*.261,y+.016,.221,.052,0xd9d5eb],[d*.256,y-.066,.203,.044,0xf8f7ff],
        [d*.241,y-.112,.242,.012,pearl],[d*.299,y-.147,.269,.001,pearl]],7);
    }
  }
}

function grove(m,p) {
  const {key,t,drive,c,step,prep}=p;
  const elephant=key==='id_peat_elephant';
  const y=(elephant?.454:.509)+.047*Math.abs(step)-prep*.064;
  const s={elephant,serow:!elephant};
  m.group(0,y,0,0,()=>{
    const skin=barrel(m,p,s);
    if(elephant)peatBed(m);
    else cloudFleece(m,p,skin);
    m.curve([[0,.033,.121,.177,c],[0,.174,.221,.169,c],
      [0,.197,.307+.149*drive,.126,c]],12);
    const flick=.112*Math.sin(t*4);
    m.curve([[0,.071,-.458,.039,c],[.024,-.06,-.593,.024,c],
      [flick,-.21,-.586,.015,c],[.094+flick,-.252,-.581,.031,dark],
      [.117+flick,-.287,-.539,.002,c]],6);
  });
  for(const d of sides)for(const a of sides) {
    const v=step*a*d,u=(elephant?.208:.168)*d,z=a*.251-.046+v*.094;
    const foot=.094+Math.max(0,v)*.088;
    weightLeg(m,p,s,d,a>0,u,foot,z,y);
  }
  m.group(0,y+(elephant?.157:.211)+.051*prep,.338+.149*drive,.11*Math.sin(t*3.1),()=>{
    if(elephant)elephantHead(m,p);
    else serowHead(m,p);
  },1,.09*drive);
}
export const islandGrove={
  my_bakery_binturong:rig(thieves,1.09,1.01,0x48374e,0xab8e81),
  my_kaya_otter:rig(thieves,.989,.942,0x84482f,0xffce8f),
  my_bell_civet:rig(thieves,1.02,.977,0xdfac85,pearl),
  my_paint_langur:rig(artist,1.18,1.15,0x3b3147,0x958081),
  my_nutmeg_glider:rig(thieves,1.446,1.147,0xc86930,pearl),
  id_durian_bat:rig(thieves,1.464,1.218,0x693848,0xfab15e),
  id_sago_boar:rig(sagoBoar,1.213,1.288,0x48343a,0xfeb376),
  my_cloud_serow:rig(grove,1.027,1.29,0x647090,pearl),
  my_resin_stag:rig(resinStag,.982,.921,0xb54c19,gold),
  id_peat_elephant:rig(grove,1.165,1.109,0x7b5d55,0xd6b69b),
};
