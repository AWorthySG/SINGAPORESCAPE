import {sides,gold,leather,pearl,ink,skin,bead,rigid} from './figure.js';
import {finish,surface} from '../surfaces.js';
import {sheet,piping} from '../modelling.js';

const summer=0xffedc4,tan=0xf6c993;
function cover(m,d,c){
  m.ellipsoid(0,-.042,-.053,.093,.117,.186,tan,10,6);
  for(let j=0;j<5;j++){
    const y=.052-j*.042,z=.014-j*.012,x=.043*d,w=.278-j*.012;
    m.curve([[x*.41,y,.022,.045,tan],[x,y+.008,z-.047,.056,c],
      [x*1.264,y+.026,-w*.596,.044,c],[x*1.19,y+.039,-w*.812,.032,summer],
      [x,y+.086,-w,.004,tan]],8);
  }
  for(let j=0;j<(m.coarse?2:4);j++){
    m.curve([[d*.071,.025-.018*j,.034,.035,c],[.091*d,.019-.036*j,-.019,.039,pearl],
      [d*.101,.013-.034*j,-.053,.034,c],[.086*d,.029-.033*j,-.126,.003,tan]],7);
  }
}
export function henWing(m,d,c){
  if(m.coarse)cover(m,d,c);else rigid(m,'hen/wing/'+d+'/'+c,q=>cover(q,d,c));
}
export function fan(m,c){
  for(let i=-2;i<=2;i++){
    const h=.357-.027*i*i;
    m.curve([[0,.003,-.161,.044,tan],[i*.036,.081,-.239,.066,tan],
      [.057*i,h*.604,-.324,.061,c],[i*.069,.806*h,-.348,.047,pearl],
      [i*.077,h,-.371,.007,c]],8);
    if(!m.coarse)m.curve([[.047*i,.092,-.193,.009,tan],[.058*i,.15,-.246,.013,c],
      [.07*i,h*.816,-.285,.002,tan]],6);
  }
}
export function ruff(m,c){
  for(let j=-2;j<=2;j++){
    const x=.066*j,z=.242-.016*j*j;
    m.curve([[x*.66,.162,.144,.041,c],[x*.915,.127,z-.039,.044,summer],
      [x,.069,z,.037,c],[x,.041,z+.019,.003,tan]],7);
  }
}
export function beak(m){
  m.ellipsoid(0,.203,.267,.076,.019,.083,0xb65626,10,5);
  m.curve([[0,.229,.207,.064,gold],[0,.232,.282,.051,0xffb931],
    [0,.219,.336,.026,0xf69516],[0,.192,.361,.003,leather]],8);
  m.curve([[0,.191,.233,.047,0xf29b24],[0,.177,.296,.033,gold],[0,.196,.35,.004,leather]],7);
  bead(m,-.017,.274,.296,.011,summer);
}
export function bristles(m,c,mane,natural){
  const body=natural?0xb86737:c;
  for(let j=0;j<5;j++){
    const z=.202-j*.136,y=.279-(j-2)**2*.013;
    m.curve([[0,y-.066,z,.066,mane],[0,y+.042,z-.09,.092,mane],
      [0,y+.084,z-.173,.049,body],[0,y+.061,z-.267,.001,mane]],8);
    if(!natural&&m.coarse)continue;
    for(const d of sides) {
      const x=(.307-.016*(j-2)**2)*d;
      m.curve([[x*.841,.189,z,.039,mane],[x,.128,z-.019,.082,c],
        [x*1.154,.056,z-.107,.058,body],[x*1.22,-.059,z-.176,.002,mane]],8);
    }
  }
}
export function snout(m,fur,mane,natural){
  for(let j=-1;j<=1;j++){
    m.curve([[j*.091,.251,.104,.054,mane],[j*.109,.34,.051,.071,fur],
      [j*.119,.405-.021*j*j,-.021,.046,natural?0xe59244:fur],
      [j*.128,.446-.032*j*j,-.147,.002,mane]],8);
  }
  for(const d of sides){
    for(let j=0;j<3;j++){
      const y=.121-.121*j;
      m.curve([[.243*d,y,.148,.067,mane],[d*.319,y,.062,.087,fur],
        [d*.393,y-.033,.009,.061,natural?0xcf783b:fur],
        [d*(.458-.021*j),y-.121,-.067,.002,mane]],8);
    }
    m.ellipsoid(d*.241,-.019,.296,.064,.046,.028,0xff8478,10,5);
    if(!m.coarse)for(let j=-1;j<=1;j++)m.rod(d*.241+.018*j-.008,-.042,.317,d*.241+.018*j+.011,.002,.321,.005,0xffbc99,4);
    m.curve([[d*.137,-.178,.287,.038,leather],[d*.189,-.191,.377,.059,skin],
      [d*.267,-.141,.426,.048,0xffe4a4],[d*.283,-.071,.421,.028,pearl],
      [d*.267,-.016,.398,.001,pearl]],10);
    m.curve([[d*.083,.109,.361,.016,ink],[d*.139,.139,.337,.029,ink],
      [d*.195,.179,.287,.017,mane],[d*.21,.182,.261,.003,mane]],7);
  }
  m.ellipsoid(0,-.104,.374,.195,.141,.084,0xbf5d47,14,8);
  surface(m,finish.skin,()=>m.ellipsoid(0,-.079,.414,.178,.13,.097,0xf68a72,18,9));
  surface(m,finish.wet,()=>{
    for(const d of sides){
      if(m.coarse){m.ellipsoid(.069*d,-.087,.499,.031,.052,.017,0x672436,9,6);continue;}
      const nostril=(u,v)=>{
        const a=u*Math.PI*2,r=.57+.57*v;
        const x=d*(.067+.033*r*Math.cos(a)+.006*Math.sin(a)),y=-.087+.052*r*Math.sin(a);
        return [x,y,.516-.017*v+.014*Math.sin(v*Math.PI)-.21*x*x-1.37*(y+.083)**2];
      };
      sheet(m,nostril,16,5,(_,v)=>v<.37?0x86332d:v<.7?0xffb388:0xe66a59,d>0);
      m.ellipsoid(.067*d,-.087,.508,.027,.048,.009,0x4a1921,14,7);
      for(let j=0;j<3;j++){
        const h=-.126-.019*j;
        piping(m,u=>[d*(.118+.067*u),h+.014*u,.479-.071*u-.012*j],5,
          u=>.0027*(1-u*.951),0xffd8b0,5);
      }
    }
  });
}
