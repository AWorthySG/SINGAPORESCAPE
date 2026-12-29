import {finish,surface} from '../../preview-3d/surfaces.js';
import {vane} from '../creatures/vanes.js';
import {scroll} from './brush.js';
import {loop,gem,badge,sides,gold,brass,cream,red,teal,gleam} from './forms.js';
import {sculpture} from './finish.js';

export function burningTail(m,p,y,wave){
  const x=.522+wave*.917,h=.858+.056*p.beat-.079*p.drive,z=-.521+.083*p.prep;
  m.curve([[0,y-.013,-.287,.097,p.c],[x*.529,y-.043,-.522,.089,red],
    [x*.988,h-.356,z,.078,0xe54e18],[x+.071,h-.211,z+.064,.073,red],
    [x,h-.094,z+.116,.081,0xfb8d18],[x-.021,h,z+.096,.044,gold]],10);
  m.group(x,h,z,.38,()=>{
    for(let j=0;j<3;j++){
      const dx=.091*(j-1);
      m.curve([[0,-.139,.064,.064,0xf36320],[dx,-.054,.043,.083,red],
        [dx+.087,.062,.023+j*.024,.071,0xe96619],[dx+.103,.164,.067,.038,0xfba829],
        [dx+.036,.219+.047*j,.042,.001,gleam]],9);
      m.curve([[dx-.029,-.08,.137,.024,gold],[dx+.045,.031,.147,.031,0xffbc2b],
        [dx+.094,.092,.149,.019,gleam],[dx+.116,.17,.099,.001,cream]],6);
    }
    scroll(m,.012,-.062,.139,-1,.806,red,gold,.251);
  },1,.36*p.drive,-.149*p.beat);
}

// Keep the carved ball and the pierced wheel planted as the paw rises.
// The two relics share only the mounting point at the lower toe.
export function relic(m,p){
  const lair=p.form?.lair;
  m.group(-.241,.167,.378,-.066,()=>surface(m,finish.metal,()=>{
    sculpture(m,lair?'dharma/wheel':'dharma/orb',q=>{
      if(lair){
        loop(q,0,0,0,.148,.148,.035,brass,18);
        loop(q,0,0,.027,.121,.121,.012,gleam,18);
        for(let i=0;i<8;i++)q.group(0,0,0,0,()=>{
          q.rod(0,.029,0,0,.137,0,.015,gold,6);
          q.ellipsoid(0,.143,.038,.019,.019,.015,teal,7,5);
        },1,0,i*.7854);
        gem(q,0,0,.023,.071,teal);
        gem(q,0,0,-.038,.066,teal);
        return;
      }
      q.ellipsoid(0,0,0,.169,.163,.167,0xef9114,16,10);
      for(let j=0;j<8;j++)q.group(0,0,0,j*Math.PI*.25,()=>{
        q.curve([[0,-.156,0,.008,brass],[.021,-.113,.126,.01,gold],
          [.029,-.056,.162,.008,gleam],[.011,.034,.167,.009,gold],
          [-.029,.102,.131,.013,gold],[0,.161,.017,.009,brass]],6);
      });
      loop(q,0,0,.149,.087,.087,.013,brass,12);
      badge(q,0,0,.164,.088,gold,8);
      gem(q,0,0,.18,.046,red);
    });
  }),1,.231*p.drive,.119*p.step+.237*p.drive);
}
export function mantle(m,p,h){
  const sway=.062*p.beat-.193*p.drive;
  for(const d of sides){
    const rows=[];
    for(let j=0;j<8;j++){
      const u=j/7,a=u*2.117-.567,lobe=Math.sin(u*3.14159);
      rows.push([[d*.211*Math.cos(a),h+.293,.038-.198*Math.sin(a)],
        [d*(.417+.192*lobe)*Math.cos(a),.182+.117*Math.cos(2.99*u)+.082*lobe+.031*Math.cos(j*2),
          .034-(.606+.147*lobe)*Math.sin(a)+sway]]);
    }
    surface(m,finish.cloth,()=>{
      const at=vane(m,rows,0xac1f25,brass,{camber:.094,axis:[d*.719,.313,-.61],vein:0xf34e31,band:.071});
      const trim=rows.map(([,point])=>[...point,.017,gold]);
      m.sweep(trim,6);
      m.sweep(rows.map((_,i)=>[...at(i/7,.9,.006),.012,cream]),6);
      for(let i=1;i<7;i++){
        const u=i/7;
        m.curve([[...at(u,.113,.006),.006,gold],[...at(u,.526,.009),.013,brass],
          [...at(u,.896,.008),.008,gold]],6);
      }
    });
    m.group(d*.249,h+.094,.178,d*.842,()=>{
      m.ellipsoid(0,0,0,.11,.107,.034,brass,10,6);
      badge(m,0,0,.032,.093,gold,8);
      gem(m,0,0,.046,.039,teal);
    });
  }
}
