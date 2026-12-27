import {finish,surface} from '../surfaces.js';
import {ink,pearl,sides} from './figure.js';

// A rolled lip with an actual return and recessed lining. The same curve
// works on a worn shoe and on an empty pair in the backpack turntable.
export function welt(m,y,z,r,p){
  m.group(0,y,z,0,()=>{
    m.lathe([[-.121,.947,.929,p.shadow],[-.102,1,.99,p.edge],
      [-.061,1.018,1,p.edge],[-.039,1.011,.996,p.shine],
      [-.004,.979,.961,p.edge],[0,.922,.914,p.c],[0,.838,.819,p.shadow],
      [-.007,.789,.77,ink],[-.11,.761,.742,ink],[-.32,.742,.724,ink],
      [-.345,0,0,ink]],20,true);
  },r);
}

export function laces(m,p,d,runner){
  const thread=runner?pearl:p.edge;
  const quarter=j=>.155-.023*j;
  m.curve([[d*.133,-.026,-.04,.004,p.shadow],[d*.125,.027,-.045,.006,p.shadow],
    [d*.104,.072,-.049,.003,p.shadow],[d*.101,.124,-.047,.002,p.shadow]],6);
  for(const sign of sides){
    const a=.057*sign;
    m.curve([[.08*sign,.014,.146,.005,p.shadow],[a,.042,.133,.011,p.shadow],
      [a*.863,.063,.086,.008,p.shadow],[a*.713,.097,.053,.005,p.shadow]],7);
    for(let j=0;j<4;j++){
      const x=a*(1-.061*j),y=.034+j*.015,z=quarter(j)-.016;
      m.ellipsoid(x,y,z,.014,.012,.013,p.edge,8,5);
      m.ellipsoid(x,y+.004,z+.006,.009,.009,.009,ink,7,4);
      if(j===3)continue;
      surface(m,finish.cloth,()=>m.curve([[x,y+.004,z+.003,.004,thread],
        [x*.5,y+.012,z+.004,.006,thread],[0,y+.019,z+.008*sign,.006,thread],
        [-x*.58,y+.024,z-.004,.006,thread],[-x*.934,y+.019,z-.018,.004,thread]],6));
    }
  }
}

export function treads(m,p,runner){
  m.group(0,-.058,.014,0,()=>{
    m.lathe([[-.036,0,0,ink],[-.033,.119,.171,ink],[-.026,.13,.18,p.shadow],
      [-.017,.14,.186,runner?pearl:p.shadow],[.005,.144,.189,runner?pearl:p.edge],
      [.009,.143,.188,p.shadow],[.014,.138,.181,p.shadow]],22,true);
    for(let j=-2;j<=2;j++){
      const w=.109-.011*j*j;
      m.curve([[-w,-.033,.059*j,.004,ink],[0,-.033,.059*j-.022,.007,ink],[w,-.033,.059*j,.004,ink]],5);
    }
    if(!m.coarse)for(let j=-6;j<=6;j++){
      const a=.224*j;
      m.group(Math.sin(a)*.138,-.011,Math.cos(a)*.189,a,()=>{
        m.ellipsoid(0,0,0,.009,.003,.004,runner?ink:p.shine,6,4);
      });
    }
  });
}

export function fingers(m,d,p,c,plate,polar){
  m.lathe([[-.093,0,0,c],[-.069,.084,.078,c],[-.038,.112,.092,c],
    [.009,.109,.103,c],[.054,.09,.079,c],[.095,.086,.081,c],[.1,0,0,c]],16,true);
  m.curve([[-.052*d,.027,0,.042,c],[-.098*d,-.006,.019,.043,c],
    [-.117*d,-.051,.064,.032,c],[-.084*d,-.09,.077,.019,p.shine],
    [-.066*d,-.087,.073,.002,c]],9);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.047*d;
    const r=.028-.003*(j===3);
    const down=.184-(j===3?.038:j===1?0:.014);
    const tip=-down;
    m.curve([[x*.816,-.031,.008,r,c],[x,-.078,.019,r*1.083,c],
      [x*1.039,tip+.059,.026,r,c],[x*1.044,tip+.021,.009,r*.956,c],
      [x*.949,tip,-.021,r*.62,c],[x*.92,tip+.003,-.036,.002,c]],8);
    if(plate||polar){
      m.ellipsoid(x,-.076,.049,.021,.031,.014,polar?0xf0a280:p.c,9,5);
      if(plate)m.ellipsoid(x,tip+.047,.052,.018,.022,.009,p.shine,7,5);
    }
    if(!m.coarse)m.curve([[x,-.009,.102,.002,p.shadow],[x,-.034,.081,.004,p.shadow],
      [x,-.053,.072,.001,p.shadow]],5);
  }
}
