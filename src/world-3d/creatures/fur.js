import { gold, pearl, sides, lock} from './shapes.js';
import { badge } from '../../preview-3d/models/figure.js';
import { blossom, leaf } from '../field/details.js';

export function pastureTrim(m,p,h,d,c) {
  const {key,art,t}=p;
  if(art==='wildform_thunder_tapir'){
    for(let i=0;i<4;i++){
      const x=d*(.101+.017*Math.sin(i*3.14)),y=h+.199+.011*Math.sin(i*2.05),z=-.187+i*.123;
      m.ellipsoid(x,y,z,.108,.079,.112,i%2?0x544255:0x726276,10,6);
      if(i===2)m.curve([[x,y+.074,z,.012,0xffc641],[x+.07*d,y+.089,z+.048,.034],[x+.14*d,y+.059,z-.012,.001]],6);
    }
  }
  if(key!=='celestial_qilin'&&key!=='aurora_hart'&&key!=='glasshorn_stag')return;
  const flame=key==='celestial_qilin',frost=key==='glasshorn_stag';
  const high=flame?0xfff1be:frost?0xf3fcff:0x9bffe1;
  const shadeRoot=flame?0xd77116:frost?0x9688b9:0x1a7093;
  const mid=flame?gold:frost?0xd3c4f4:0x54a6cb;
  // Stagger the locks along the spine. Each bows away from its neighbour
  // then curls back into the silhouette just above the shoulders.
  const count=m.coarse?4:flame?10:frost?6:8;
  for(let i=0;i<count;i++){
    const u=i/(count-1),v=Math.sin(u*3.142),s=Math.sin(i*3.71+.826*t+d);
    const z=.302-.417*u,y=h+.414-.253*u+.042*s;
    const x=(.066+.081*u)*d,width=.048+.026*v;
    const curl=frost?.035:flame?.083:.051;
    const len=(flame?.231:frost?.162:.234)+.071*s;
    m.curve([[x*.721,y-.067,z,width*.61,shadeRoot],
      [x,y,z-.028,width,i%2?c:mid],[(.141+u*.051)*d,y+.022,z-.083,width*.893,i%2?high:mid],
      [(.167+.037*v)*d,y+.016+curl*s,z-len*.808,width*.562,high],
      [(.172+.025*v)*d,y+.065+curl*s,z-len,.016,mid],
      [(.154+.044*v)*d,y+.092+curl*s,z-len+.033,.001,high]],m.coarse?5:8);
  }
  if(!flame&&d>0){
    m.curve([[0,h+.107,-.339,.074,c],[.078,h+.194,-.423,.09,mid],
      [.177,h+.166,-.56,.084,high],[.268,h+.062,-.587,.056,mid],
      [.366,h+.088+.053*Math.sin(t*5),-.639,.003,high]],9);
  }
}
export function earsAndHorns(m,p,d) {
  const {key,art}=p;
  if(art==='wildform_ginger_mouse_deer'&&d===1){
    leaf(m,.091,.11,.004,1.206,.136,0x4f9b32,.318);
    blossom(m,.111,.144,.039,.073,0xeb5881);
  }
  if(key==='celestial_qilin') {
    for(let j=0;j<3;j++)lock(m,.023*d,.173,.097-.082*j,.09*d,.123,-.232,.086,0xffedb3,0xffb334);
  }
  if(key==='dairy_goat') {
    for(let j=0;j<3;j++)lock(m,d*(.021+.027*j),.116,.004,.021*d,.051-.012*j,.094,.029,pearl,0xfff7d7);
    if(d===1)m.group(.08,-.14,.305,-.42,()=>{
      m.block(0,0,0,.229,.174,.039,0xfacd73,.02);
      for(const q of sides)m.rod(q*.122,-.106,0,q*.122,.108,0,.026,0xc37f36,7);
      badge(m,0,0,.026,.074,0xce4c31,5);
    },1,.084,-.28);
  }
  if(key==='coney_island_cow'&&d===1)leaf(m,0,-.138,.303,1.24,.297,0x66af38,-.327);
}
export function treeTrim(m,p,h,c,coat) {
  const {key,art}=p;
  const snow=key==='cloud_dome_bunny',mochi=key==='dawn_mochi_hare';
  if(snow||mochi){
    const white=mochi?0xffedf4:0xf4fcff,shadow=mochi?0xfda4bc:0xb0cefa;
    m.group(0,h-.04,-.139,0,()=>{
      m.lathe([[-.155,0,0,shadow],[-.119,.217,.211,shadow],[-.041,.26,.259,white],
        [.047,.248,.274,white],[.106,.214,.236,white],[.139,.138,.19,shadow],[.139,0,0,shadow]],18,true,true);
      for(let i=0;i<12;i++){
        m.group(0,0,0,i*Math.PI/6,()=>{
          lock(m,0,.069,.213,.052,-.123+.018*Math.sin(4.22*i),.078,.078,white,shadow);
        });
      }
    });
  }
  if(art==='wildform_nutmeg_treeshrew'||key==='plantain_squirrel'){
    for(const d of sides)m.sweep(Array.from({length:13},(_,j)=>{
      const z=-.324+.026*j,a=.978-.442*Math.sin(j*.195);
      return [...coat(z,a*d,.005).slice(0,3),.001+.011*Math.sin(j*.2618),pearl];
    }),5,true);
    if(art==='wildform_plantain_squirrel')leaf(m,.06,h+.101,.324,1,.196,0x5c9a25,.112);
  }
  if(key==='fernfoot_hare')for(const d of sides){
    leaf(m,d*.143,.045,.064,d*.857,.227,0x7ca634,.357,.393);
    m.curve([[.127*d,.069,.103,.016,0x90c12a],[.217*d,.121,.147,.022],
      [.239*d,.068,.211,.014],[.203*d,.054,.189,.006]],6);
  }
  if(key==='sun_bear')m.curve([[-.114,h+.176,.191,.002,gold],[-.081,h+.119,.206,.024,gold],
    [0,h+.089,.212,.039,gold],[.081,h+.119,.206,.024,gold],[.114,h+.176,.191,.002,gold]],8);
}
