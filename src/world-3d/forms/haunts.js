import {sides,shade,pearl,gold} from '../creatures/shapes.js';
import {streamer} from '../creatures/vapours.js';
import {vaneTip} from '../creatures/vanes.js';
import {blade} from '../creatures/foliage.js';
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
