import {sides,shade,pearl,gold} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {plate,marking} from '../creatures/contour.js';
import {ruff} from '../creatures/detail.js';

// Local stances are released on the run. Offset the eye line, gaze and
// raised forehoof independently from the stance of the other three legs.
//                          body, nose y, nose z, turn, pitch, lift, stride, ear spread
const grazing={
  malayan_tapir:              [-.041,.059,.014,.157,-.127,.016,.041,.567],
  elder_malayan_tapir:        [-.009,.194,-.005,.291,-.272,.092,.069,.944],
  wildform_elder_malayan_tapir:[ .04,-.047,.094,-.266,.116,.012,.119,1.185],
  wildform_elder_coney_island_cow:[.034,.119,.009,.297,-.261,.113,.087,1.64],
  ginger_mouse_deer:          [-.106,.041,.073,.409,.077,.009,.109,.77],
  wildform_ginger_mouse_deer: [-.034,.087,-.036,-.196,-.284,.119,.037,.971],
  pine_shadow_hind:           [ .028,.022,-.029,.667,-.073,.067,.11,.762],
  kancil:                     [-.096,.046,.037,.171,-.014,.089,.094,1.041],
  elder_kancil:               [ .043,.107,-.036,-.332,-.217,.03,.054,.63],
  ancient_kancil:             [-.019,-.133,.107,.224,.259,.072,.134,1.17],
  wildform_kancil:            [-.047,-.092,.043,.237,.133,.036,.047,.609],
  wildform_elder_kancil:      [ .006,.131,-.014,.149,-.085,.135,.069,.939],
  wildform_ancient_kancil:    [-.061,-.037,.078,-.224,.041,.051,.122,.786],
};
export function graze(p){
  return grazing[p.form?.id||p.key];
}

// Keep horn roots on the frontal bone. The curve after the first node
// is species-specific. Age affects the sweep as well as the tip length.
export function hornProfile(m,d,form){
  const {stock,stage,habitat}=form||{};
  if(!stage&&!habitat)return false;
  const old=stage==='elder',senior=stage==='ancient';
  const w=habitat?.086:0;
  const bone=0xb08961,honey=0xdeba86;
  if(stock==='water_buffalo'){
    const s=(senior?.611:old?.498:.406)+w,h=senior?.283:old?.467:.339;
    const curve=[[.094,.057,-.044,.074,0x3b3234],[.176,.129,-.116,.087,0x6b5d56],
      [s*.66,old?.073:.174,-.221,.071,0x796655],[s,.087+h*.387,-.196,.056,bone],
      [s+.019,h*.899,-.114,.043,honey],[s-(old?.048:.113),h+.066,.002,.023,honey],
      [s-(old?.156:.146),h+.068+(habitat?.146:.014),.081,.002,pearl]];
    m.curve(curve.map(([x,y,z,r,c])=>[d*x,y,z,r,c]),11);
    return true;
  }
  if(stock==='dairy_goat'){
    const scale=senior?.174:old?.146:.117;
    // A spiral widening away from the temples with a distinct keratin
    // ring at each growth interval. The tips turn away from the cheeks.
    const curve=[];
    for(let i=0;i<=18;i++){
      const u=i/18,t=u*(senior?5.861:old?4.597:3.189);
      const x=(.078+(old?.203:.116)*u+w*u+(old?.104:.164)*Math.sin(u*3.26)-.031*Math.sin(u*6.34))*d;
      const r=.047*(1-.951*u*u);
      curve.push([x,.104+scale*(Math.sin(t)+.319*u),-.017-scale*.89*(1-Math.cos(t))+.18*u*u*u,
        r*(i%2?1:1.133),i%2?honey:bone]);
    }
    m.sweep(curve,m.coarse?6:10,true);
    return true;
  }
  if(stock==='coney_island_cow'){
    if(old&&habitat){
      m.curve([[.099*d,.078,-.03,.043,bone],[.247*d,.143,-.107,.069,bone],
        [.362*d,.207,-.146,.053,honey],[.4*d,.339,-.089,.041,0xffe9bd],
        [.311*d,.464,.029,.029,honey],[.243*d,.456,.11,.014,honey],
        [.211*d,.399,.137,.001,pearl]],10);
      return true;
    }
    const s=old?.366:senior?.287:.226;
    m.curve([[.096*d,.092,-.051,.043,bone],[.191*d,.148,-.083,.052,honey],
      [d*(s+w),.205,-.093,.034,0xffecb7],[d*(s+.047),senior?.368:.27,-.041,.019,honey],
      [d*(s-.012),senior?.494:.344,.056,.002,pearl]],9);
    return true;
  }
  if(stock==='sambar_deer'){
    if(stage==='wild'&&!habitat){
      // The broad beam bends back on itself before it forks. The brow
      // tine reaches forward, clear of the ear throughout the head turn.
      m.curve([[d*.079,.081,0,.043,bone],[d*.144,.206,-.045,.041,bone],
        [d*.371,.27,-.186,.037,0x845734],[d*.47,.425,-.311,.027,bone],
        [d*.386,.577,-.405,.021,honey],[d*.239,.673,-.418,.002,pearl]],9);
      m.curve([[d*.151,.208,-.051,.033,bone],[d*.252,.295,.058,.031,bone],
        [d*.231,.414,.124,.015,honey],[d*.184,.465,.15,.002,pearl]],7);
      m.curve([[d*.437,.369,-.286,.032,bone],[d*.579,.469,-.199,.021,honey],
        [d*.606,.573,-.126,.003,pearl]],8);
      return true;
    }
    const young=stage==='young',n=young?0:stage==='feral'?1:stage==='wild'?2:old?4:3;
    const s=(young?.149:old?.419:.284)+w,h=(young?.213:old?.417:stage==='feral'?.605:.496)+w;
    const rows=[[.081*d,.081,0,.031,bone]];
    for(let i=0;i<=6;i++){
      const u=i/6,x=d*(.091+(s-.091)*Math.sin(1.789*u)),y=.138+h*u,z=-.243*u;
      rows.push([x,y,z,.036*(1-.946*u),i>4?honey:bone]);
      if(i>0&&i<=n){
        const sign=i%2===1?-1:1,tip=x+(.057+.013*i)*sign*d;
        m.curve([[x,y,z,.025,bone],[tip,y+.059,z+.064,.018,bone],
          [tip+.049*sign*d,y+.117+.009*i,z+.113,.004,honey]],7);
      }
    }
    m.curve(rows,8);
    return true;
  }
  return false;
}

export function poll(m,p,d,c){
  const {stage,habitat}=p.form||{};
  const id=p.key,old=stage==='elder',elder=stage==='ancient';
  const blaze=id==='thunder_tapir',qilin=id==='celestial_qilin';
  if(blaze){
    const x=d*(habitat?.269:.223);
    m.sweep([[d*.083,.077,-.002,.031,c],[d*.157,.187,-.051,.053,0x205e96],
      [x,.236,-.017,.034,0x73c3ff],[x*.944,.317,-.098,.027,0x37adf3],
      [x*1.266,habitat?.47:.401,-.138,.001,pearl]],5,true);
  }else if((qilin||id==='sambar_deer')&&habitat){
    for(let j=0;j<3;j++){
      const y=.041-.056*j;
      vaneTip(m,[.092*d,y,-.018],[.189*d,y+.041,-.038],
        [.283*d,y+.049,-.223],[.018*d,.043,0],qilin?gold:0xb87629,pearl);
    }
  }else if(id==='kancil'){
    m.sweep([[d*.043,-.121,.191,.014,0xd8b674],
      [d*.054,-.152,.209,.012,0xfce8be],[d*.062,elder?-.307:old?-.261:-.218,.236,.001,pearl]],6,true);
    if(old||elder)ruff(m,.067*d,-.117,-.023,d*.542,.096,.082,elder?.173:.104,c,pearl,5);
  }else if(id==='malayan_tapir'){
    if(elder||habitat)for(let i=0;i<3;i++){
      const z=.016-i*.037;
      m.curve([[d*.04,.09,z,.027,c],[d*.061,.166,z-.026,.028,shade(c,1.33)],
        [d*.074,elder?.249:.19,z-.094,.002,pearl]],6);
    }
  }else if(habitat&&!qilin){
    for(let i=0;i<3;i++){
      const z=.043-.041*i;
      m.sweep([[d*.038,.089,z,.038,c],[d*.041,.163,z-.02,.026,0xe9c889],
        [d*.087,.19+.021*i,z-.047,.001,pearl]],6,true);
    }
  }
}
export function withers(m,p,skin,c){
  const {stage,habitat}=p.form||{};
  const id=p.key,storm=id==='thunder_tapir',qilin=id==='celestial_qilin';
  if(storm||qilin&&(stage||habitat)){
    const n=storm?5:stage==='ancient'?7:4;
    for(const d of sides)for(let i=0;i<n;i++){
      const z=.213-i*(.611/n),a=.333+.107*(i%2);
      const [x,y]=skin(z,d*a);
      const l=(1-.561*i/n)*(storm?.217:habitat?.337:.27);
      const ink=storm?0x3073b7:gold;
      const pale=storm?0x9feeff:0xffdda2;
      if(storm){
        m.sweep([[x*.918,y-.043,z,.052,c],[x+.042*d,y+.32*l,z-.031,.048,ink],
          [x+.096*d,y+.664*l,z-.119,.019,pale],[x+.083*d,y+.73*l,z-.084,.021,ink],
          [x+d*(habitat?.219:.133),y+l,z-.19,.002,pale]],5,true);
      }else vaneTip(m,[x,y-.049,z],[x+.117*d,y+.616*l,z-.144],
        [x+.226*d,y+l,z-.272],[.048,.033,.046],pale,ink);
    }
  }else if(id==='malayan_tapir'&&(stage||habitat)){
    for(const d of sides)for(let j=0;j<3;j++){
      const z=-.263+.116*j;
      marking(m,skin,[[z-.009,d*.076,.002],[z+.041,d*.83,.016],
        [z+.023,d*1.417,.011],[z-.039,d*1.823,.002]],shade(c,1.511));
    }
  }else if(id==='water_buffalo'&&habitat){
    for(const d of sides)for(let i=0;i<5;i++){
      plate(m,skin,.182-.116*i,d*.511,.088,.522,shade(c,1.138),.053);
    }
  }
}
