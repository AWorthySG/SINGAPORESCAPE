import {sides,shade,pearl,gold} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {vane} from '../creatures/vanes.js';
import {phase} from './smallFolk.js';
import {guise,blossomClip,crownHair} from './nightSpirits.js';

const deep=0x315332,leaf=0x618529,light=0xa0c533,sun=0xe3d545,dew=0x9ae262,skin=0xffdda2;

// From the leaf axil to the drip tip, the outside edge hangs lower
// than the midrib. Wind acts more strongly on the free end.
function frond(m,p,x,y,z,a,r,drop,w,c,twist=0){
  const wind=.061*Math.sin(p.t*3.966+a)-.105*p.hit;
  m.group(x,y,z,a,()=>{
    const curl=.09*r+.033;
    const span=(u,v)=>{
      const b=Math.sin(u*Math.PI);
      const l=w*v;
      const centre=[twist*u*u,drop*u+curl*b+wind*.711*u*u,r*u];
      return [centre.map((q,i)=>q+(i===0?-l:i===1?-l*.273:l*.108)),
        centre.map((q,i)=>q+(i===0?l:i===1?-l*.273:l*.108))];
    };
    const rows=[span(0,.078),span(.206,.662),span(.469,1),span(.761,.699),
      span(.907,.286),span(1,0)];
    const at=vane(m,rows,c,shade(c,.716),{axis:[0,.73,.68],band:.093,camber:.022,vein:shade(c,1.418)});
    if(!m.coarse){
      m.curve([0,.25,.5,.75,1].map(u=>[...at(u,.473,.005),.008-.006*u,sun]),5);
      if(w>.135)for(const d of sides)for(const f of [.271,.464]){
        m.curve([[...at(f,.473,.006),.004,sun],[...at(f+.059,.5+d*.184,.004),.003,light],
          [...at(f+.189,.5+d*.32,.005),.001,light]],5);
      }
    }
  });
}

export function bunian(m,p){
  const i=phase(p),{hit,step,t}=p;
  const count=[7,8,9,6,7,9][i],spread=[.299,.429,.354,.245,.371,.489][i];
  const right=i>=3?-1:1;
  const wind=.113*Math.sin(4*t);
  for(const d of sides){
    const z=.099*d*step-.04*d;
    m.curve([[.059*d,.427-.046*hit,.093*hit,.067,leaf],[d*.086,.246,z+.031,.052,skin],
      [d*.123,.089,z,.031,skin],[d*.126,.044,z+.021,.032,skin],
      [d*.159,.036,z+.11,.023,skin]],7);
    m.rod(d*.118,.077,z,d*.118,.099,z,.041,gold,8);
  }
  m.group(0,.782+.019*Math.abs(step)+hit*.063,hit*.122,[0,.227,-.174,.147,-.311,.276][i]*(1-hit),()=>{
    m.lathe([[-.53,0,0,deep],[-.472,.193,.188,deep],[-.316,.13,.114,leaf],
      [-.184,.147,.131,light],[-.128,.087,.091,skin],[-.09,0,0,skin]],12,true,true);
    for(let layer=0;layer<2;layer++){
      for(let j=0;j<count;j++){
        const a=(j+layer*.5)*6.283185/count;
        const c=layer?j%2?light:leaf:j%2?leaf:deep;
        const drop=(layer?-.287:-.373)+.049*Math.sin(j*4.62);
        frond(m,p,0,layer?-.192:-.274,0,a,spread+(layer?.054:.029)+.036*Math.cos(j*5),
          drop,.148-layer*.016,c,.07*Math.sin(2*a+.52));
      }
    }
    for(const d of sides){
      const open=d===right;
      const elbow=[d*.253,open?-.241:-.331,.073];
      const extension=open?[.411,.459,.39,.307,.476,.524][i]:[.359,.269,.426,.486,.434,.38][i];
      const lift=open?[-.076,-.221,.032,.063,-.117,-.164][i]:-.37+wind;
      const hand=[d*(extension*(1-hit)+.335*hit),lift*(1-hit)-(open?.17:.192)*hit,.135+.214*hit];
      m.curve([[.126*d,-.171,.014,.051,skin],[...elbow,.041,skin],[...hand,.031,skin]],7);
      m.ellipsoid(...hand,.064,.029,.046,skin,9,5);
      for(let j=-1;j<=1;j++){
        const [x,y,z]=hand;
        m.curve([[x,y,z+j*.023,.016,skin],[x+.051*d,y+.014,z+j*.024,.016,skin],
          [x+d*(.096-.013*j*j),y+.053,z+.028*j,.008,skin]],6);
      }
      for(let j=0;j<3;j++)frond(m,p,.048*d,-.137,.007,d*(.887+.56*j),open?.307:.299,
        (open?-.097:-.192)-.038*j,.091,j===1?sun:light,.01);
      if(open&&i>0){
        const [x,y,z]=hand;
        m.curve([[x,y,z,.011,leaf],[x-.026*d,y+.104,z,.008,deep],
          [x,y+.159,z,.004,leaf]],6);
        blossomClip(m,x,y+.157,z,pearl,.074,t*.567);
      }
    }
    bead(m,0,-.201,.15,.037,gold);
    m.group(0,.01,.041,.097*right,()=>{
      guise(m,skin,deep);
      crownHair(m,deep,right);
      for(let j=0;j<4;j++){
        const a=2.075+.704*j;
        frond(m,p,0,.238,-.079,a,.251,-.247+.063*Math.cos(j*3),.109,j%2?leaf:deep,-.083);
      }
      for(let j=0;j<7;j++){
        const a=1.27+j*.624;
        frond(m,p,0,.207,-.049,a,j===0||j===6?.266:spread+.031,
          -.364+.11*Math.sin(j+.632),.121,j%2?deep:leaf,-.039*right);
      }
      const summit=[.09,.183,.223,.067,.181,.273][i];
      for(let j=0;j<count-2;j++){
        const a=-1.821+j*3.622/(count-3);
        frond(m,p,.036*right,.232,0,a,.232-.069*Math.cos(a),summit-.102*Math.cos(3*a),
          .076,j%2?leaf:light,-.041*right);
      }
      for(const d of sides)frond(m,p,.081*right,.232,.127,d*.969,.165,-.146,.083,
        d===right?light:leaf,-.086*right);
      if(i===1||i===4){
        for(const d of sides)for(let j=0;j<3;j++){
          const a=d*(1.017+.297*j);
          frond(m,p,.138*d,.164,.026,a,.247+.055*j,.083+.122*j,.081,light,-.074*d);
        }
      }
      if(i===2||i===5){
        for(const d of sides)for(let j=0;j<3;j++){
          const x=.11*d,y=(i===2?.533:.447)-.041*j;
          m.curve([[x,.179,0,.014,deep],[d*(.151+.051*j),y-.021,-.041,.009,leaf],
            [d*(.20+.049*j),y,-.03,.002,leaf]],6);
          bead(m,d*(.199+.049*j),y,-.03,.028,gold);
          if(i===5&&j>0)blossomClip(m,d*(.199+.049*j),y,-.012,dew,.074,j*.712);
        }
      }
      const n=[1,3,4,2,3,5][i];
      for(let j=0;j<n;j++){
        const a=.726-j*.413;
        blossomClip(m,.198*Math.sin(a)*right,.193+.054*Math.cos(a),.161,
          j%2?dew:pearl,j===0?.11:.07,j*1.233);
      }
    },1,-.062+.166*hit,.089*right);
  },1,.086*p.hit);
}
