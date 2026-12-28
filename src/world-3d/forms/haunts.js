import {sides,shade,pearl,gold} from '../creatures/shapes.js';
import {streamer} from '../creatures/vapours.js';
import {vaneTip} from '../creatures/vanes.js';
import {blade} from '../creatures/foliage.js';
import {bead} from '../../preview-3d/models/figure.js';

const violet=0x523060,indigo=0x393069,grass=0x4d7b46,ice=0xb2ecff;
export function ghostLight(m,p,c,k){
  const {rays=3,mane=1,reach=1,fan=1,habitat,stage}=p.form||{};
  const high=stage==='elder'||stage==='ancient';
  const flame=stage==='dire'||stage==='feral';
  // Slightly pinched base. The rising fork is part of the skin, with the
  // other flames pulling off parallel to it in the direction of flight.
  const wave=.049*Math.sin(4*p.t);
  m.lathe([[-.358,0,0,c,-.267,0,.061],[-.283,.082,.087,0x267ac6,-.196,0,.041],
    [-.232,.093,.127,0x317aca,-.102],[-.169,.193,.173,0x238cc6,-.065,-.021],
    [-.083,.249,.213,c,-.018,.024],[.041,.281,.236,c],[.111,.244,.196,c,.007,.013],
    [.178,.187,.16,0x45c8f2,-.013,.021,-.019],[.253,.136,.097,k,-.046,.01,-.038],
    [.318,.096,.084,k,-.068,0,-.088],[.396,.048,.056,ice,-.103,0,-.091+wave],
    [.423+wave,0,0,pearl,-.174,0,.051+wave]],18,true,true);
  const n=stage==='young'?1:m.coarse?2:Math.min(4,Math.ceil(rays/2));
  for(const d of sides)for(let i=0;i<n;i++){
    const u=i/n,h=(flame?.463:high?.31:.206)*mane*(1-u);
    const a=(.204+u*.221)*d*fan;
    const hue=habitat?shade(k,.78):i%2?k:c;
    streamer(m,p,[[.109*d,.083-.152*u,-.031,.092],[.231*d,.115-.121*u,-.066,.065],
      [a+.102*d,.166+h*.17,-.128*reach,.069],[a,.164+h*.72,-.224,.036],
      [a+.063*d,.17+h,-.256,.001]],hue,ice,d+i);
  }
}

export function remnants(m,p,c,k){
  const {stage,habitat,rays=3,fan=1,reach=1,mane=1,rank}=p.form||{};
  if(!stage&&!habitat)return;
  const forest=p.key==='jungle_wraith';
  const hungry=stage==='feral'||stage==='dire',ancient=stage==='primordial'||stage==='elder';
  const bright=stage==='celestial'||stage==='divine';
  const fade=bright?gold:ancient?pearl:shade(k,1.167);
  const n=stage==='young'?1:Math.min(m.coarse?3:6,rays-1);
  for(const d of sides){
    if(forest){
      if(stage==='young')continue;
      const x=.23*fan*d,y=.291*mane;
      m.curve([[d*.071,.219,.084,.042,0x354835],[x*.87,y,.014,.028,grass],
        [x,y+.121,-.084,.013,grass],[x+.076*d,y+.147,-.146,.004,grass]],7);
      for(let j=0;j<n;j++)m.group(x*.927,y+.069,-.05,2.4*j,()=>{
        blade(m,.136*reach,.053,.188,j%2?grass:0x92b956,.016,true);
      },1,-.107-.167*(j%3));
    }else if(hungry||rank>=6){
      const h=(hungry?.367:.274)*mane;
      m.curve([[.131*d,.159,-.026,.058,indigo],[.204*d,.226,-.047,.063,c],
        [.282*d,.211+.433*h,-.008,.038,k],[.334*d*fan,.163+h,.133,.008,fade]],8);
      if(ancient||bright)for(let j=0;j<3;j++)
        m.curve([[.218*d,.224+.057*j,-.052,.036,c],[.31*d,.227+.064*j,.008,.027,k],
          [.342*d*fan,.262+.074*j,.12,.001,fade]],6);
    }
    for(let i=0;i<n;i++){
      const u=i/n;
      const x=(.318+.112*u)*fan*d;
      const hem=(hungry?.319:ancient?-.257:.14)*reach;
      const up=rank>=6&&i%2;
      const a=up?.513:.133;
      const hue=bright?shade(k,1.15):habitat?violet:c;
      streamer(m,p,[[d*.154,.022-.209*u,.028,.039],[.264*d,.022-.234*u,-.046,.073],
        [x,.039+u*hem,-.201,.085],[x+d*.061,a+u*hem,-.369*reach,.049],
        [x+.142*d,a+u*hem+.097,-.537*reach,.002]],i%2?hue:k,fade,d+i*.594);
    }
  }
}

export function ribbons(m,p,c,hair){
  const {stage,habitat,rays,fan,mane,reach}=p.form||{};
  if(!stage&&!habitat)return;
  const {key}=p,wrapped=key==='pocong',water=key==='duyung'||key==='blackwater_ghoul';
  const long=key==='langsuir'||key==='pontianak',floral=key==='bunian'||key==='hantu_kum_kum';
  const ancient=stage==='ancient',elder=stage==='elder',raw=stage==='feral'||stage==='dire';
  const n=stage==='young'?1:Math.min(m.coarse?2:4,Math.ceil(rays/2));
  for(const d of sides){
    if(wrapped){
      const count=stage==='young'?1:elder?3:2;
      for(let j=0;j<count;j++){
        const y=.284-.014*j,l=(.154+.074*j)*reach;
        streamer(m,p,[[0,y,0,.036],[d*.121,y+.029,-.025,.053],
          [l*d,y+.033+.091*j,-.091,.062],[d*(l+.078),y+.228-.067*j,-.168,.027],
          [d*(l+.124),y+.128-.056*j,-.246,.002]],j%2?0xb59468:c,pearl,j+d);
      }
      if(habitat||raw)streamer(m,p,[[.096*d,-.168,.143,.033],[.226*d,-.192,.116,.041],
        [.284*d,-.366,.026,.044],[.325*d,-.41,-.129,.016],[.438*d,-.322,-.247,.003]],c,pearl,d);
      continue;
    }
    if(floral||long&&elder){
      for(let i=0;i<n;i++)m.group(.111*d,.23,-.034,d*(.264+i*.67),
        ()=>blade(m,.141*reach+.021*i,.064,.407,i%2?0xdca56e:0xf9d0ad,.006,true),1,-.426);
    }
    if(!long&&!water&&(ancient||habitat)){
      for(let i=0;i<3;i++)m.curve([[.132*d,.117,-.064,.043,c],[.186*d,.228,.049,.039,hair],
        [.219*d,.293,.113,.021,c],[d*(.164+i*.036),.327+.066*i,.02,.002,gold]],7);
    }
    for(let i=0;i<n;i++){
      const u=i/n,x=d*(.196+u*.123),a=long?.244:.143;
      const l=(water?.297:.338)*reach+.146*u;
      const b=raw?.156:ancient&&long?.095:ancient?-.074:long?-.429:-.197;
      const mid=(long?.364:.29)*fan*d;
      const hue=long?hair:water?shade(c,.757):i%2?hair:c;
      if(water){
        vaneTip(m,[.131*d,.043,-.041],[mid,.184-.094*i,-.082],
          [x*1.481,.323-.184*i,-.244],[.013,.079*d,.021],c,pearl);
      }else streamer(m,p,[[.111*d,a,-.013,.044],[x,.139-.08*u,-.058,.086],
        [mid,.081-.179*u,-.138,.079],[mid+.072*d,b*.721+(ancient?.127:0),-l,.051],
        [mid+d*.116,b*mane-.179*u,-l-.146,.024],[x,b*mane-.119*u,-l-.33,.001]],
        hue,elder?pearl:shade(hue,1.393),i+.721*d);
    }
  }
}
