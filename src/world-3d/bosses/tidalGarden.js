import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,brass,gold,gleam,cream,red,bead} from './forms.js';
import {undyed} from '../paint/palette.js';

// The sheltered island has two curved landings and a small jetty between
// the palms. Build the rail on the same curve as the parapet and steps.
export function landings(m){
  for(const d of sides){
    const rail=[];
    for(let j=0;j<9;j++){
      const a=(j-4)*.255,x=.441*d*Math.cos(a),z=-.034+.478*Math.sin(a);
      const y=.154-.005*(j-4)**2;
      m.group(x,y,z,Math.PI*.5*d-a*d,()=>{
        m.block(0,0,-.017,.127,.067,.099,0xb87347,.007);
        m.block(0,.038,-.014,.131,.021,.103,0xffdf91,.005);
        if(j%2===0){
          m.rod(0,.021,.022,0,.114,.022,.014,red,6);
          bead(m,0,.126,.022,.019,gold);
        }
      });
      rail.push([x*1.049,y+.103,z*1.04,.013,red]);
    }
    m.curve(rail,7);
  }
  for(let j=0;j<5;j++){
    const z=-.223-.063*j,h=.295-.039*j;
    m.block(0,h,z,.152+.014*j,.041,.077,0xd9be85,.003);
    for(const d of sides)m.rod(d*(.084+.006*j),h,z,d*(.084+.006*j),h+.073,z,.012,brass,6);
  }
  for(const d of sides)m.rod(d*.084,.369,-.225,d*.11,.208,-.478,.016,red,7);
}

// A fluted blade with a thick leading edge. Flex the wrist separately
// from the shoulder so the trailing web stays clear of the sand.
export function paddle(m,p,d,lift) {
  const h=-.162+lift;
  m.sweep([[0,.004,-.068,.061,p.c],[0,0,.041,.07,p.c],
    [0,-.006,.129,.059,p.c],[.034*d,h*.684,.312,.021,p.c]],10,true);
  const web=vane(m,[
    [[-.055*d,-.018,0],[.061*d,.019,0]],
    [[-.105*d,.009,.134],[.128*d,-.057,.134]],
    [[-.119*d,h*.681,.283],[.178*d,h*.604,.251]],
    [[-.069*d,h,.421],[.209*d,h+.049,.328]],
    [[.063*d,h+.026,.491],[.277*d,h+.095,.435]],
    [[.265*d,h+.094,.537],[.288*d,h+.12,.506]]
  ],p.c,0xe0c069,{camber:.049,axis:[0,1,0],band:.101});
  for(const f of [0,.27,.57,.84]){
    m.curve([.056,.192,.417,.591,.814,.997].map(u=>
      [...web(u,f),(.01+.032*(1-u))*(f?.451:1),f?0x73c391:0x227f74]),7);
  }
  if(!m.coarse)for(let j=1;j<5;j++){
    const [x,y,z]=web(j*.137+.151,.173,.009);
    m.ellipsoid(x,y,z,.031,.008,.022,j%2?0xebecaa:0x2c706a,7,4);
  }
}

function bloom(m){
  for(let j=0;j<2;j++){
    const count=j?7:11;
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count+.268*j;
      const r=j?.191:.341;
      const h=.169+.035*Math.sin(3*a)+(j?.132:0);
      m.group(0,.141,0,a,()=>{
        const at=vane(m,[
          [[-.026,0,.019],[.026,0,.019]],
          [[-.086,.017,r*.293],[.086,.017,r*.293]],
          [[-.119,h*.327,r*.624],[.119,h*.327,r*.624]],
          [[-.068,h*.684,r*.847],[.068,h*.684,r*.847]],
          [[-.002,h,r],[.002,h,r]]
        ],j?0xff819f:0xc8366c,j?0xffefce:0xffbecd,{camber:.047,axis:[0,-.771,.636],band:.177});
        if(!m.coarse)m.curve([.187,.426,.612,.818,.972].map(t=>[...at(t,.51),.005,0xffdae0]),4);
      });
    }
  }
  m.lathe([[.195,.034,.034,brass],[.288,.079,.079,0xe59924],
    [.341,.109,.109,gold],[.356,.079,.079,gleam],[.36,0,0,cream]],10);
  for(let j=0;j<8;j++){
    const a=.786*j;
    bead(m,.076*Math.sin(a),.359,.076*Math.cos(a),.016,0xd27b2e);
  }
}
export function waterCrown(m,hurt){
  for(const d of sides){
    for(let j=0;j<3;j++){
      vaneTip(m,[d*.093,.033,-.041],[d*.294,.147-.088*j,-.121],
        [d*(.483-.039*j),.294-.207*j,-.223],[0,.109,.014],0x438259,0xc5e785);
    }
  }
  if(!hurt)undyed(m,()=>bloom(m));
}
