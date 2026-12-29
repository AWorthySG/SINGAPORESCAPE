// Keep each local detail inside its own destructible part.
import {surface,finish} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,cream,red,gold,brass,pearl,bead,ice} from './forms.js';
import {fin} from './fins.js';

export function wreck(m){
  const tar=0x38253a,teak=0x995023,cloth=0xf4d99c,navy=0x215263;
  undyed(m,()=>m.group(0,.038,-.02,.483,()=>{
    // Copper-bottomed hull with the gunwale raised at each end.
    surface(m,finish.timber,()=>{
      m.lathe([[-.117,0,0,tar],[-.092,.217,.091,tar],[-.042,.284,.145,teak],
        [-.003,.328,.154,brass],[.028,.356,.155,tar],[.044,.371,.155,teak],
        [.058,.371,.156,gold],[.059,.314,.129,tar],[.039,0,0,teak]],14);
      for(const d of sides){
        m.curve([[d*.174,.02,0,.051,teak],[d*.313,.038,0,.065,tar],
          [d*.391,.099,0,.042,brass],[d*.435,.133,0,.017,gold]],8);
        for(let j=-2;j<=2;j++){
          const x=.101*j,z=d*(.152-.009*j*j);
          bead(m,x,-.014,z,.024,tar);
          bead(m,x,-.014,z+.011*d,.019,gold);
        }
        m.rod(d*.317,.066,0,-.066,.454,0,.005,tar,5);
      }
      m.rod(.017,.033,0,-.092,.592,0,.018,teak,9);
      m.rod(-.311,.444,.033,.226,.444,.032,.014,teak,8);
    });
    surface(m,finish.cloth,()=>{
      for(let i=0;i<5;i++){
        const panel=[];
        for(let j=0;j<=6;j++){
          const t=j/6,w=.232-.059*t*t,x=-.045+.076*t;
          panel.push([i,i+1].map(k=>[x+(k-2.5)*w*.4,
            .445-.309*t-.038*Math.sin(k*.63)*t+.022*(k%2)*t**4,
            .041+.146*Math.sin(2.765*t)+.013*(k%2)]));
        }
        vane(m,panel,i%2?cloth:navy,i%2?cream:0x193749,{camber:.009});
      }
      vaneTip(m,[-.081,.54,0],[-.163,.552,-.011],[-.416,.521,-.079],[0,.052,.006],red,0xb53132);
      bead(m,-.09,.59,0,.024,gold);
    });
  },1,.023,-.1));
}

export function fruitCrown(m,p){
  const rust=0x75402a,sap=0xb4c92c;
  undyed(m,()=>{
    for(const d of sides){
      const lift=.028*p.beat-.106*p.drive;
      m.curve([[.037*d,.146,0,.044,rust],[.027*d,.366,-.053,.032,rust],
        [.201*d,.51+lift,-.062,.023,0xa36236],[.398*d,.541+lift,-.086,.01,brass]],8);
      for(let j=0;j<5;j++){
        const a=-.259+j*.499,x=Math.sin(a)*d,y=Math.cos(a),b=.177*d,h=.497+lift;
        const at=vaneTip(m,[b,h,-.056],[b+.139*x,h+.151*y,-.097],
          [b+.287*x,h+.212*y,-.154+.141*(j%2)],[d*.087*y,-.059*x*d,.009],
          j%2?0x4b8a1f:sap,0x286a38);
        if(!m.coarse)m.sweep([[...at(0,.5),.013,rust],[...at(.497,.5,.006),.007,0xffcb53],
          [...at(.923,.5,.002),.001,sap]],6);
      }
      for(let i=0;i<3;i++){
        const x=d*(.163+.083*i),h=.487+lift-.048*(i%2),z=.013-.047*(i%2);
        m.rod(.26*d,.51+lift,-.062,x,h,z,.013,rust,5);
        m.group(x,h,z,0,()=>{
          m.lathe([[-.192,0,0,0xa43249],[-.16,.073,.071,0xca2b52],
            [-.114,.086,.083,0xed6172],[-.071,.067,.061,0xe38c4a],
            [-.016,.023,.02,0x99a338],[.009,0,0,sap]],10,true,true);
          bead(m,-.037,-.092,.066,.017,0xffae75);
        },i===1?1:.789,-.144-.34*p.drive,.113*d);
      }
    }
  });
}

export function courtSail(m,p){
  // The long first ray sweeps back as the emperor charges.
  const rows=[],lean=.172*p.drive+.04*p.beat;
  for(let i=0;i<=10;i++){
    const u=i/10,t=Math.sin(u*3.1416),x=.064*Math.sin(p.t*4.131+u*3.688)*t;
    const z=.128-.438*u;
    const height=(.561-.296*u)*Math.pow(t,.54)+.192-.042*(i%2);
    rows.push([[0,.196-.061*u,z],[x,height-lean*t,-.013-.627*u-.143*t-lean]]);
  }
  undyed(m,()=>{
    fin(m,rows,0xee4d27,0xb14117,.016,0xffae33);
    for(let j=2;j<=8;j+=2){
      const [a,b]=rows[j];
      const [x,y,z]=a.map((n,k)=>n+.717*(b[k]-n));
      m.ellipsoid(x,y,z,.021,.066,.052,gold,10,6);
      for(const d of sides)bead(m,x+.013*d,y,z,.033,0x541f37);
    }
  });
}

// Pear-shaped cocoons hung directly from the two outer cables.
export function brood(m,p,d){
  const lean=.066*Math.sin(3.791*p.t+d)+.156*p.drive;
  const x=d*.656,y=.726,z=-.123;
  m.curve([[d*.369,.339,-.12,.042,p.c],[d*.482,.464,-.091,.041,p.k],
    [d*.494,.682,-.124,.032,p.c],[d*.581,.783,-.192,.027,p.k],
    [x,y,z,.016,cream]],9);
  for(let i=1;i<4;i++){
    const u=i/4;
    m.curve([[d*.31,.565,-.141,.006,ice],[d*.419,.533+.138*u,-.152,.007,ice],
      [d*(.47+.092*u),.524+.23*u,-.127,.004,cream]],5);
  }
  m.group(x,y,z,0,()=>{
    m.rod(0,.011,0,0,-.193,0,.009,ice,5);
    bead(m,0,-.054,0,.022,pearl);
    m.lathe([[-.399,0,0,0x7e448b],[-.368,.074,.067,0xbf80b5],
      [-.299,.095,.091,pearl],[-.234,.073,.066,0xb4b3da],
      [-.212,.046,.047,cream],[-.145,.012,.011,0xe4e9fb],[-.119,0,0,ice]],11,true,true);
    if(!m.coarse)for(const d of sides){
      const path=[];
      for(let i=0;i<=16;i++){
        const u=i/16,r=.061+.036*Math.sin(u*3.142);
        path.push([r*Math.sin(9.482*u)*d,-.361+.133*u,r*Math.cos(9.482*u),.005,cream]);
      }
      m.sweep(path,5);
    }
  },1,lean,d*(.149+.111*p.beat));
}
