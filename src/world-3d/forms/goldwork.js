import {iris,cheek,sides,gold,dark,pearl} from '../creatures/shapes.js';
import {bead,loop,rigid} from '../../preview-3d/models/figure.js';
import {sheet} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const ruby=0xd42543,wine=0x79152f,light=0xffea8a,cream=0xffdd97,
  red=0xe14524,orange=0xfe812e,brass=0xae5f21,rose=0xff874e;

function holder(m){
  surface(m,finish.bronze,()=>{
    m.frustum(0,0,0,.1,.084,.076,gold,11);
    m.frustum(0,.036,0,.083,.057,.021,brass,12);
    for(let j=0;j<8;j++)m.group(0,-.019,0,j*.7854,()=>{
      m.ellipsoid(0,0,.081,.039,.047,.017,j%2?light:gold,8,4);
    });
    loop(m,0,.104,0,.074,.073,.018,gold,14);
  });
}

function star(m,size){
  const at=i=>{
    const r=(i%2?.514:1)*size;
    return [r*Math.sin(i*.628319),r*Math.cos(i*.628319),0];
  };
  for(let j=0;j<10;j++){
    m.tri(at(j+1),at(j),[0,0,size*.337],j%2?gold:light);
    m.rod(...at(j),...at(j+1),.007,gold,5);
  }
}

function bulb(m){
  surface(m,finish.glaze,()=>{
    m.lathe([[-.272,0,0,wine],[-.23,.226,.231,wine],[-.144,.318,.34,wine],
      [-.043,.376,.376,ruby],[.076,.374,.376,ruby],[.203,.303,.321,ruby],
      [.271,.243,.221,0xe9424f],[.323,.157,.149,ruby],[.352,.054,.063,wine],
      [.356,0,0,wine]],24,true,true);
    m.frustum(0,-.136,0,.336,.347,.029,brass,21);
  });
  for(let j=0;j<7;j++){
    m.group(0,0,0,j*.897598,()=>{
      m.group(0,.104,.367,0,()=>star(m,j%2?.069:.099),1,-.374,.179*j);
      m.group(0,-.013,.382,.0,()=>bead(m,.119,0,-.019,.021,gold));
      m.group(.117,.223,.236,.498,()=>star(m,.044),1,-.614,-.327);
    });
  }
  holderAt(m,.352);
  m.ellipsoid(-.097,.23,.276,.056,.022,.021,pearl,8,5);
}
function holderAt(m,y){m.group(0,y,0,0,()=>holder(m));}

function laugh(m,z){
  m.ellipsoid(0,-.017,z,.057,.062,.022,dark,11,6);
  m.ellipsoid(.003,-.043,z+.016,.039,.029,.009,0xf37875,9,6);
  m.curve([[-.059,.023,z,.004,cream],[0,.022,z+.009,.012,cream],[.059,.023,z,.004,cream]],6);
}

function claw(m,p,d){
  const x=d*.294;
  m.curve([[d*.154,.003,0,.062,orange],[x,-.062,.138,.071,red],
    [d*.246,-.046,.264,.047,orange]],9);
  m.group(d*.232,-.067,.272,d*.183,()=>{
    m.curve([[0,0,0,.079,red],[.037*d,.019,.094,.097,orange],
      [.046*d,-.053,.186,.073,red],[.027*d,-.146,.236,.027,orange],
      [0,-.173,.243,0,red]],11);
    m.group(0,.006,.031,0,()=>{
      m.curve([[0,.006,0,.049,orange],[-.047*d,.021,.101,.047,rose],
        [-.051*d,-.021,.17,.033,orange],[-.031*d,-.067,.203,0,red]],8);
    },1,.261+.048*Math.cos(p.t*5+d),d*(.228-.611*p.hit));
  },1,-.476*p.hit,d*.537);
}

export function bauble(m,p){
  const {t,step,hit}=p;
  const y=.281+.049*Math.abs(step);
  m.group(0,y,0,.176*step,()=>{
    m.group(0,.284,-.064,.151*step,()=>{
      rigid(m,'sleigh bauble',bulb,m.coarse);
    },1,-.213-.146*hit,.077*Math.sin(t*4));
    for(const d of sides)for(let j=0;j<3;j++){
      const a=d*(j%2?step:-step),x=.491-.047*j,z=.134-.187*j;
      m.curve([[.203*d,.027,z*.894,.062,red],[.34*d,.036,z,.067,orange],
        [x*d,-.061+.053*a,z+.062*a,.05,red],[(x+.037)*d,-y+.028+.087*Math.max(0,a),z+.112*a,.019,orange],
        [(x+.014)*d,-y+.007+.089*Math.max(0,a),z+.12*a,0,red]],8);
    }
    m.curve([[0,.081,-.073,.182,wine],[0,.034,.103,.144,red],
      [0,.011,.237+.163*hit,.12,orange]],12);
    m.group(0,0,.186+.168*hit,0,()=>{
      m.lathe([[-.146,0,0,cream],[-.103,.169,.161,cream],[-.024,.218,.231,cream],
        [.056,.209,.197,orange],[.091,.144,.131,red],[.102,0,0,red]],16,true,true);
      for(const d of sides){
        const x=d*(.163+.016*Math.cos(t*4.648+d));
        const h=.213+.023*Math.cos(t*4+d);
        m.curve([[d*.096,.041,.129,.034,red],[d*.152,.099,.207,.028,orange],
          [x,h,.225,.026,gold]],8);
        m.group(x,h,.229,.311*d,()=>{
          m.ellipsoid(0,0,0,.078,.088,.058,orange,12,7);
          iris(m,0,.003,.037,.064,wine,pearl,.851);
        });
        cheek(m,.103*d,-.019,.206,.033);
        claw(m,p,d);
      }
      m.group(0,.039,.01,0,()=>laugh(m,.213),1,.264);
    },1,-.091*hit);
  });
}

// Sample the scalloped skirt, trim and raised scrollwork from one
// surface so that the gold doesn't float away at the sides.
function canopy(m){
  const at=(a,u,g=0)=>{
    const v=u*1.579,r=.363*Math.sin(v)+g;
    const y=.358*Math.cos(v)-.043*u**4*(1+Math.cos(8*a));
    return [Math.sin(a)*r,y,Math.cos(a)*r];
  };
  const n=m.coarse?24:48,rows=m.coarse?5:9;
  surface(m,finish.paper,()=>{
    sheet(m,(u,v)=>at(u*6.2831853,Math.max(v,.007)),n,rows,
      (_,v)=>v>.821?orange:v>.647?0xfc6924:v>.398?red:0xd63826,true);
    m.lathe([[-.073,0,0,orange],[-.064,.193,.213,orange],[-.044,.294,.279,orange],
      [.023,.354,.354,orange],[.052,.325,.333,orange],[.081,0,0,red]],22,true,true);
  });
  for(const t of [1,.296]){
    m.sweep(Array.from({length:n+1},(_,j)=>[...at(j*6.2831853/n,t,.003),.012,gold]),6);
  }
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    if(j!==0){
      const arc=[];
      for(let k=0;k<=18;k++){
        const f=k/18,r=.267*(1-f*.87);
        arc.push([...at(a+r*Math.sin(f*9.264),.762-r*Math.cos(f*9.264),.006),.016-.006*f,light]);
      }
      m.sweep(arc,6);
    }
    const path=[];
    for(let k=0;k<=8;k++){
      const f=k/8;
      path.push([...at(a+.393+.305*Math.sin(3.142*f),.233+f*.351,.006),.012,gold]);
    }
    m.sweep(path,6);
    m.group(...at(a,.254,.018),a,()=>star(m,j===0?.064:.047),1,-1.142);
  }
  holderAt(m,.351);
  for(const d of sides){
    m.group(...at(.293*d,.682,.004),d*.293,()=>{
      iris(m,0,0,.002,.051,wine,pearl,.861);
      m.curve([[-.059*d,.016,.029,.004,dark],[0,.054,.014,.014,dark],
        [.072*d,.073,-.011,.002,dark]],6);
      cheek(m,.049*d,-.057,.018,.034);
    },1,-.398);
  }
  m.group(0,.09,0,0,()=>laugh(m,.355));
}

export function lanternJelly(m,p){
  const {t,step,hit}=p;
  m.group(0,.651+.076*Math.cos(t*4.493)-.109*hit,.293*hit,0,()=>{
    rigid(m,'festival light',canopy,m.coarse);
    for(let j=0;j<9;j++){
      const a=j*6.2831853/9,w=Math.cos(t*4.493+j*.241);
      const h=.367+.094*Math.cos(j*1.67);
      m.group(0,.047,0,a,()=>{
        const u=.104*w;
        const path=[[0,0,.193,.052,wine],[.041,-.123,.199,.06,red],
          [-.072+u,-h*.679,.297+.039*w,.043,orange],[-.063+u,-h,.363,.039,red],
          [.048+u,-h-.063,.398,.029,gold],[.091+u,-h+.006,.421,.024,red],
          [.029+u,-h+.044,.413,.013,orange],[u,-h+.022,.413,0,gold]];
        m.curve(path,8);
        if(!m.coarse)m.curve(path.map(([x,y,z,r])=>[x+r*.32,y,z+r*.898,r*.169,gold]),4);
      },1,.111*step-.357*hit*Math.cos(a));
    }
  },1,.237*hit,.103*step);
}
