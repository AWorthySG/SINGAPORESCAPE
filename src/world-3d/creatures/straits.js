// Residents of the two straits. Keep what they carry attached to the wrists,
// even during a pounce. Their local produce is also drawn on the field plots.
import { gold, dark, bead, bell, sides, cream, brass, ice, pearl, slate, moss,
  spike, gem, leaf, rosette, rig, blossom } from '../bosses/forms.js';
import {barrel,weightLeg,elephantHead,serowHead} from './heavy.js';
import {cacheRaid} from './caches.js';
import { monkey } from './mammals.js';
import { hog, stagBeetle } from './rooters.js';

import {snack} from '../forms/pantry.js';
function thieves(m,p) {
  cacheRaid(m,p,snack,bell);
}

function artist(m,p) {
  const {step,hit,t}=p;
  monkey(m,p);
  const y=.67+.034*Math.sin(t*4)-.046*hit,colors=[0xe53594,ice,gold];
  for(let j=-1;j<=1;j++) bead(m,.107*j,y+.211,.146+.052*(1-j*j),.051,colors[j+1]);
  m.group(.27+.15*hit,.269+.13*step+.23*hit,.22+.281*hit,.051,()=>{
    m.rod(0,-.179,0,0,.249,0,.033,0xb16633,7);
    m.frustum(0,.23,0,.046,.061,.089,gold,7);
    m.sweep([[0,.252,0,.055,pearl],[0,.33,0,.077,ice],[.026,.434,0,.012,0x2453cf]],8);
    if (hit>.43) for(let j=0;j<3;j++) bead(m,.066*j,.483+.077*hit,.066*j,.026,colors[j]);
  },1,.34+1.32*hit,-.36);
}
function grove(m,p) {
  const {key,t,drive,c,step,prep}=p;
  if(key==='id_sago_boar') {
    hog(m,p);
    for(let i=-1;i<=1;i++) {
      const x=.187*i,y=1.16-.133*i*i;
      m.rod(x*.7,.68,-.223,x,y,-.222-.117*i*i,.037,brass,7);
      rosette(m,x,y,-.222-.117*i*i,i?.26:.343,moss,7,-.151);
    }
    return;
  }
  if(key==='my_resin_stag') {
    stagBeetle(m,p);
    m.ellipsoid(0,.398,-.109,.232,.194,.251,0xac4124,10,5);
    for(let i=-1;i<=1;i++) gem(m,.122*i,.48-.011*i*i,.045,.071,i?gold:0xff8f18);
    return;
  }
  const elephant=key==='id_peat_elephant';
  const y=.438+.047*Math.abs(step)-prep*.064;
  const s={elephant,serow:!elephant};
  m.group(0,y,0,0,()=>{
    barrel(m,p,s);
    m.curve([[0,.033,.121,.177,c],[0,.174,.221,.169,c],
      [0,.197,.307+.149*drive,.126,c]],12);
    const flick=.112*Math.sin(t*4);
    m.curve([[0,.071,-.458,.039,c],[.024,-.06,-.593,.024,c],
      [flick,-.21,-.586,.015,c],[.094+flick,-.252,-.581,.031,dark],
      [.117+flick,-.287,-.539,.002,c]],6);
  });
  if(elephant){
    for(let j=-1;j<=1;j++) {
      const z=-.139+j*.149;
      for(const d of sides) {
        m.curve([[d*.037,y+.264,z,.035,0x658d28],[d*.196,y+.381,z-.013,.057,0x90bb38],
          [d*.394,y+.326,z-.019,.028],[d*.466,y+.217,z-.041,.002]],7);
        for(let i=0;i<4;i++)leaf(m,d*(.109+.069*i),y+.343,z,d*(.793+.214*i),.187,0x609539,-.21,.248);
      }
    }
  }else for(const d of sides)for(let i=0;i<5;i++){
    const z=-.361+.136*i;
    m.curve([[.073*d,y+.21,z,.079,slate],[.207*d,y+.336,z,.093,0xa6adc1],
      [.306*d,y+.265,z-.084,.082,pearl],[.362*d,y+.15,z-.176,.036],
      [.303*d,y+.173,z-.212,.006]],8);
  }
  for(const d of sides)for(const a of sides) {
    const v=step*a*d,u=.224*d,z=a*.251-.046+v*.094;
    const foot=.094+Math.max(0,v)*.088;
    weightLeg(m,p,s,d,a>0,u,foot,z,y);
  }
  m.group(0,y+.182+.051*prep,.279+.149*drive,.11*Math.sin(t*3.1),()=>{
    if(elephant){
      elephantHead(m,p);
      rosette(m,0,.214,-.016,.261,moss,8,.291);
      blossom(m,-.111,.249,.091,.089,0xff867d);
    }else serowHead(m,p);
  },1,.09*drive);
}
export const islandGrove={
  my_bakery_binturong:rig(thieves,1.09,1.01,0x48374e,0xab8e81),
  my_kaya_otter:rig(thieves,.989,.942,0x84482f,0xffce8f),
  my_bell_civet:rig(thieves,1.02,.977,0xdfac85,pearl),
  my_paint_langur:rig(artist,1.18,1.15,0x3b3147,0x958081),
  my_nutmeg_glider:rig(thieves,1.446,1.147,0xc86930,pearl),
  id_durian_bat:rig(thieves,1.464,1.218,0x693848,0xfab15e),
  id_sago_boar:rig(grove,1.213,1.324,0x48343a,0xfeb376),
  my_cloud_serow:rig(grove,1.027,1.29,0x647090,pearl),
  my_resin_stag:rig(grove,.982,.921,0xb54c19,gold),
  id_peat_elephant:rig(grove,1.165,1.109,0x7b5d55,0xd6b69b),
};
