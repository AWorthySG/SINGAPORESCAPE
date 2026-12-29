import {hoist,mudSapling,seaGate,plantain} from './keep.js';
import {loop,bead} from '../../preview-3d/models/figure.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,dark,pearl,gold} from '../creatures/shapes.js';

const brick=0xad5433,steel=0x644f59,pitch=0x40343d,hot=0xff7829;
function watch(m,x,h,z,c,trim){
  m.group(x,0,z,0,()=>{
    m.lathe([[.101,.126,.138,c],[h*.76,.096,.103,trim],[h-.062,.097,.104,c],
      [h-.048,.123,.130,trim],[h,.131,.131,c],[h+.001,0,0,c]],10,true);
    for(let j=0;j<6;j++){
      m.group(0,h,0,j*Math.PI/3,()=>{
        m.block(0,.021,.091,.051,.056,.065,trim,.004);
        m.ellipsoid(0,-.126,.103,.024,.057,.013,pitch,7,4);
      });
    }
  });
}
function pennant(m,d,h,x,z,phase){
  m.rod(x,h,z,x,h+.287,z,.012,brick,6);
  bead(m,x,h+.297,z,.019,gold);
  const rows=Array.from({length:7},(_,i)=>{
    const t=i/6,f=.071*t*Math.sin(phase-5.042*t);
    return [[x+d*t*.219,h+.117+.136*t,z+f],[x+d*t*.219,h+.262,z+f]];
  });
  vane(m,rows,0xbe2037,gold,{camber:.017});
}
function coral(m,d,c){
  m.group(.337*d,.342,-.102,0,()=>{
    m.curve([[0,-.112,0,.063,c],[.026*d,.083,0,.057,c],
      [.124*d,.227,.018,.042,c],[.087*d,.326,.016,.022,pearl]],8);
    for(let j=0;j<4;j++){
      const a=.086+.038*j,x=(j%2?1:-1)*d;
      const e=.113+.021*(j%3);
      m.curve([[d*.053,a,0,.028,c],[x*.127+.063*d,a+.062,.031*j,.023,c],
        [x*.147+.068*d,a+e,.018*j,.016,pearl]],7);
      bead(m,x*.147+.068*d,a+e,.018*j,.019,pearl);
    }
  });
}
function tideFort(m,p,d,c,trim){
  const {stage,habitat}=p.form;
  if(habitat==='russet'){
    // A two-masted wreck still visible above the sand.
    const x=d*.371;
    m.group(x,.298,-.106,0,()=>{
      m.rod(0,0,0,0,.491,0,.019,brick,7);
      m.rod(-.16,.381,0,.16,.381,0,.014,brick,6);
      const sail=[];
      for(let i=0;i<=7;i++){
        const r=i/7,v=.136-.043*r*r;
        sail.push(sides.map(a=>[a*v,.375-.28*r,.102*Math.sin(r*2.946)]));
      }
      vane(m,sail,pearl,0xbd3c29,{camber:.019,vein:0xcb3a24});
    },d<0?1:.769,-.157,-d*.314);
    return;
  }
  if(habitat==='dusky'){coral(m,d,0xe17952);return;}
  const x=(stage==='ancient'&&!habitat?.448:.352)*d,h=habitat?.467:stage==='elder'?.632:.579;
  watch(m,x,h,-.063,c,trim);
  if(habitat){
    // White coral turrets on a low, wide sandbar.
    watch(m,.523*d,.319,-.079,c,trim);
    for(let j=-1;j<=1;j++){
      m.group(.47*d,.293,j*.096,-d*.248,()=>{
        m.lathe([[0,.07,.07,c],[.135,.064,.073,pearl],[.321,0,0,gold]],7);
      },1,-.283*j,-d*(.968-.12*j));
    }
  }else if(stage==='elder'){
    pennant(m,d,h,x,-.063,p.t*5+d*.987);
  }else{
    m.frustum(x,h+.096,-.063,.139,.021,.192,brick,10);
    bead(m,x,h+.207,-.063,.024,gold);
  }
}
function exhaust(m,d,c,high){
  const h=high?.719:.61;
  const x=d*.328;
  for(let j=0;j<3;j++){
    const r=h-.073*j;
    m.group(x+.081*j*d,.149,-.159,0,()=>{
      m.rod(0,0,0,0,r-.112,0,.052,c,9);
      for(let i=0;i<=3;i++)
        m.frustum(0,(r-.149)*(.21+.257*i),0,.064,.065,.023,i===3?hot:steel,9);
      m.frustum(0,r-.114,0,.067,.084,.066,steel,10);
      m.frustum(0,r-.078,0,.071,.069,.009,dark,10);
    },1,.114*j-.218,-d*(.099+.139*j));
  }
}
function flywheel(m,d,c,p){
  m.group(.383*d,.293,-.162,-.184*d,()=>{
    m.rod(0,0,-.087,0,0,.074,.119,pitch,11);
    loop(m,0,0,0,.238,.238,.041,c,18);
    loop(m,0,0,.031,.222,.222,.019,hot,18);
    for(let j=0;j<10;j++)m.group(0,0,0,0,()=>{
      if(j%2===0)m.rod(0,0,0,0,.226,0,.023,steel,5);
      m.block(0,.274,0,.066,.084,.114,c,.014);
      bead(m,0,.259,.057,.014,gold);
    },1,0,j*.628318);
    m.frustum(0,0,0,.089,.089,.112,brick,8);
  },1,0,d*(p.t*1.337+p.hit));
}

function rebar(m,p,d,c){
  const {habitat,stage}=p.form;
  const h=stage==='ancient'?.689:stage==='elder'?.562:.443;
  if(habitat==='dusky'){
    // A bent cage encircles the hardhat, leaving the face exposed.
    for(let i=0;i<3;i++){
      const z=.069-.109*i;
      m.curve([[.323*d,.158,z,.03,c],[d*.361,.573,z,.026,steel],
        [d*.251,.829,z,.027,c],[d*.102,.871,z,.024,c],[0,.874,z,.029,steel]],7);
      if(i===0&&d<0)m.rod(0,.873,-.214,0,.873,.126,.031,gold,7);
    }
    for(let j=0;j<4;j++){
      const x=(.349-.023*j)*d;
      m.rod(x,.509+j*.087,-.217,x,.509+j*.087,.123,.019,hot,7);
    }
  }else if(habitat==='russet'||stage==='elder'&&!habitat){
    m.group(.29*d,.148,-.161,0,()=>{
      for(const a of sides)m.rod(.071*a,0,0,.071*a,h+.134,0,.023,steel,6);
      for(let j=0;j<5;j++){
        const y=.115*j;
        m.rod(-.091,y,0,.092,y,0,.016,c,6);
        m.rod(-.074,y,0,.074,y+.113,0,.008,gold,5);
      }
      m.block(0,h+.114,0,.197,.054,.099,steel,.019);
    },habitat?(d<0?1.079:.81):.869,-.236,-d*(habitat?.722:.233));
  }else if(habitat==='pale'){
    const z=-.077;
    m.curve([[.312*d,.143,z,.073,c],[.481*d,.264,z,.083,steel],
      [.518*d,.48,z,.069,c],[.566*d,.638,z,.049,steel],[.627*d,.797,z,.013,hot]],7);
    for(let j=0;j<3;j++)m.group(d*(.604+.03*j),.511+.052*j,z,0,()=>{
      vaneTip(m,[-.097*d,0,0],[.044*d,.056,0],[d*.201,.044+.101*j,0],
        [.027,.047,.014],c,gold);
    });
  }
}

export function superstructure(m,p,c,detail){
  const {habitat,stage}=p.form||{};
  if(!habitat&&!stage)return;
  if(!habitat&&stage==='ancient'&&p.key==='rebar_golem')hoist(m,p);
  if(!habitat&&stage==='ancient'&&p.key==='sandcastle_golem')seaGate(m,p,c,detail);
  if(stage==='elder'&&p.key==='mud_golem')(habitat?mudSapling:plantain)(m,p);
  for(const d of sides){
    if(p.key==='sandcastle_golem')tideFort(m,p,d,c,detail);
    if(p.key==='rebar_golem')rebar(m,p,d,c);
    if(p.key==='rust_golem'){
      if(habitat==='dusky'||habitat==='pale'&&d<0)flywheel(m,d,c,p);
      else if(habitat)exhaust(m,d,c,d>0);
    }
    if(p.key==='concrete_golem'&&habitat){
      const z=-.163,x=.298*d;
      if(habitat==='russet'){
        m.group(x,.239,z,0,()=>{
          m.lathe([[0,.063,.063,steel],[.093,.096,.096,brick],[.222,.139,.139,c],
            [.267,.156,.156,c],[.277,.143,.143,gold],[.221,.127,.127,dark],[.207,0,0,dark]],10);
          loop(m,0,.236,0,.161,.2,.011,steel,12);
        },1,-.109,-.587*d);
        continue;
      }
      if(habitat==='pale'){
        m.block(.478*d,.264,-.068,.252,.127,.226,steel,.023);
        for(let j=0;j<5;j++)m.block(d*(.268+j*.066),.222-.067*j,-.191,.232,.073,.137,
          j%2?c:steel,.011);
        continue;
      }
      m.rod(x,.173,z,x,.628,z,.063,steel,8);
      m.rod(x,.628,z,0,.794,z,.058,c,8);
      m.rod(x,.472,z,x+.284*d,.614,z,.052,c,8);
      for(let i=0;i<3;i++)m.frustum(.314*d,.372+i*.061,z,.082,.09,.026,i%2?dark:gold,8);
    }
  }
}
