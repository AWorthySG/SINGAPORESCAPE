import {vane} from '../creatures/vanes.js';
import {gold,sides,shade} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {leaf} from '../field/details.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const red=0xe82e48,pine=0x136441,icing=0xfff8ea;

// Fold a single ribbon around both lobes. The pinched tails emerge
// behind the knot and the rear of the loops stays visible in orbit.
export function bow(m,x,y,z,c=red,size=1){
  surface(m,finish.cloth,()=>m.group(x,y,z,0,()=>{
    for(const d of sides){
      const rows=[];
      for(let k=0;k<=10;k++){
        const a=k*.62831853,s=(1-Math.cos(a))*.5;
        const u=d*(.023+.147*s),h=.034*s+.027*Math.sin(a),w=.017+.069*s;
        const v=.027+(.029+.021*s)*Math.sin(a);
        rows.push([[u+.017*d,h-w,v],[u-.014*d,h+w,v]]);
      }
      vane(m,rows,c,gold,{camber:.024,vein:shade(c,1.231),band:.061});
      vane(m,[[[0,0,0],[.04*d,-.016,0]],[[.022*d,-.09,.014],[.093*d,-.063,.003]],
        [[.043*d,-.159,.037],[.139*d,-.124,.011]]],c,shade(c,.73),{camber:.018,vein:c});
    }
    m.ellipsoid(0,0,.056,.053,.053,.039,shade(c,.734),11,5);
    m.ellipsoid(0,0,.076,.031,.041,.039,gold,9,5);
  },size));
}

export function santa(m,y,z,size){
  surface(m,finish.cloth,()=>m.group(0,y,z,0,()=>{
    m.lathe([[0,.241,.226,red],[.147,.192,.162,red,-.058,0,-.029],
      [.207,.13,.106,0x9c1436,-.066,0,-.101],[.224,.092,.072,red,-.056,0,-.139],
      [.246,0,0,red,-.046,0,-.188]],16,true,true);
    m.curve([[-.108,.173,-.059,.073,red],[-.223,.186,-.057,.074,red],
      [-.301,.132,-.047,.051,red],[-.337,.083,-.023,.023,red]],9);
    for(let j=0;j<14;j++)bead(m,.226*Math.sin(j*.4488),0,.221*Math.cos(j*.4488),.066,icing);
    m.ellipsoid(-.342,.067,-.022,.089,.089,.089,icing,10,6);
  },size));
}

export function berries(m,x,y,z,size=1){
  m.group(x,y,z,0,()=>{
    for(const d of sides){
      leaf(m,0,0,0,d*1.481,.184,pine,.51,.412);
      leaf(m,0,0,0,d*1.749,.159,0x369746,.104,.327);
    }
    for(let k=-1;k<2;k++){
      const h=.043*(1-k*k);
      m.ellipsoid(.063*k,h,.034,.047,.048,.046,k===0?0xbd202f:red,9,5);
      bead(m,.063*k-.018,h+.021,.072,.009,icing);
    }
  },size);
}
