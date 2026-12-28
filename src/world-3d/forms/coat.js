// Follow the mobile shoulder blade rather than the outer bounding box.
// The undercoat of a cub is short and soft, a heavy winter ruff lies
// across the neck, and a raised set of guard hairs breaks the back line.
import {sides,shade} from '../creatures/shapes.js';
import {marking} from '../creatures/contour.js';

export function guardHair(m,p,skin,c,trim,{z=.154,width=1,bristle=false}={}){
  if(!p.form)return;
  const {mane,fan,reach,rays,stage,habitat}=p.form;
  const young=stage==='young',raised=bristle||stage==='dire'||stage==='feral';
  const white=stage==='elder'||stage==='ancient'||habitat==='pale';
  const back=shade(c,habitat==='dusky'?.653:.822),tip=white?trim:shade(c,1.237);
  const qty=m.coarse===2?2:Math.min(8,rays+1);
  const thick=width*(young?.72:1),L=(raised?.133:.101)*reach*thick;
  const root=bristle?.13:raised?.393:young?.857:.734;
  for(const d of sides){
    for(let i=0;i<qty;i++){
      const u=i/qty,t=z-.246*u;
      const a=d*(root+.204*Math.sin(5.13*u)+.159*u);
      const [x,y,b,nx,ny]=skin(t,a,-.019);
      const height=(.032+.028*Math.cos(2.864*i)**2)*thick*mane;
      const r=.038*thick;
      const fall=raised?.022:-.039*fan;
      const lead=(.057+.053*u)*reach;
      m.sweep([[x,y,b,r*.63,back],[x+nx*.027,y+ny*.023,b-lead*.442,r,c],
        [x+nx*height,y+ny*height*.933,b-L*.618,r*.637,c],
        [x+nx*height*1.137,y+ny*height+fall,b-L,.001,i%2?tip:c]],m.coarse?4:6,true);
    }
    if(!m.coarse&&white)for(let i=0;i<3;i++){
      const q=z-.092*i;
      marking(m,skin,[[q+.016,.759*d,.003],[q,1.216*d,.008],[q-.053,1.408*d,.002]],trim);
    }
  }
}
