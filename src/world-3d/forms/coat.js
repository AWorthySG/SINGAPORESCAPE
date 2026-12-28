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
export function winterCoat(m,p,c,k){
  const {stage,habitat,mane,fan,rays,reach}=p.form||{};
  if(!stage&&!habitat)return;
  const bear=p.key==='sun_bear',loris=p.key==='slow_loris',cat=p.key==='binturong';
  const otter=p.key.endsWith('otter'),rat=p.key.endsWith('rat'),hare=p.key==='jade_hare';
  const old=stage==='elder'||stage==='ancient',sharp=stage==='dire'||stage==='feral';
  const fringe=old?0xefe2cb:habitat?shade(k,1.117):c;
  const n=stage==='young'?1:Math.min(rays,m.coarse?3:hare||cat?5:4);
  const depth=hare?.079:cat?.086:otter?.038:rat?.036:bear?.101:loris?.063:.067;
  for(const d of sides){
    // Padded cheeks grow outward, then turn towards the neck. Each lock
    // is seated below the jaw line. The eye and nose stay clear on a turn.
    for(let j=0;j<n;j++){
      const u=j/n,y=.019-.111*u;
      const x=d*(.164-.048*u*u),v=.073-.087*u;
      const dx=x+depth*d*fan*(.441+.26*Math.cos(u*4.21));
      const dy=sharp?y+.037:y-depth*reach*(1.166+.477*u);
      const accent=old&&j===n-1?shade(c,1.427):shade(c,1.102);
      m.sweep([[x*.872,y,v,.036,c],[x,y-.034,v+.006,.039,c],
        [(x+dx)*.541,dy*.723,v-.034,.026,accent],[dx,dy,v-.051*mane-.051*u,.002,accent]],
        m.coarse?4:7,true);
    }
    if((otter||rat)&&old)for(let i=0;i<2;i++){
      const x=otter?.076:.084,z=otter?.178:.194;
      const y=-.038-.021*i;
      m.curve([[x*d,y,z,.005,k],[.126*d,y+.012,z+.027,.004,fringe],
        [.171*d*fan,y+.041-.035*i,z+.043,.003,fringe],[d*.218*reach,y+.046-.056*i,z+.022,.001,k]],5);
    }
    if(cat||old&&!bear&&!rat&&!otter&&!loris){
      const R=cat?.096:.021;
      const count=stage==='ancient'?4:2;
      for(let i=0;i<count;i++){
        const h=.113+.019*i;
        m.curve([[d*.134,h-.044,-.103,.029,c],[.187*d,h,-.084,.024,c],
          [d*(.233-i*.014),h+R*fan,-.126,.002,cat?k:shade(c,1.319)]],6);
      }
    }
    if(bear||loris||otter){
      // Grow contour-breaking guard hairs down the rear of the neck.
      for(let j=0;j<n;j++){
        const x=(.082+.026*j)*d,y=.123-.041*j;
        const z=otter?-.071:-.079;
        const v=(bear?.163:.087)*reach;
        m.sweep([[x*.96,y,z+.025,.031,c],[x,y+.034,z,.034,c],
          [x+.028*d,y+.043-j*.021,z-.057,.026,c],[x-.031*d,y-j*.041,z-v,.001,shade(c,1.193)]],6,true);
      }
    }
  }
}
