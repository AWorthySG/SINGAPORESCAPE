import { ink,steel,silver,pearl,gleam,gold,red,mint,teal,blue,bead,star,ripple,pos,sides,ease } from './shapes.js';

// The nose, windows, passenger doors and bogies face local +Z, like
// every other flying object. The four or five releases own one car each.
function train(m,colour){
  const glass=0x224060;
  m.block(0,0,-.442,.445,.393,.861,pearl,.052);
  m.block(0,.176,-.466,.387,.073,.778,silver,.024);
  m.block(0,.221,-.464,.229,.046,.423,steel,.012);
  for(let i=0;i<4;i++)m.box(0,.246,-.323-.084*i,.164,.012,.031,ink);
  m.block(0,.027,-.036,.394,.183,.097,glass,.036);
  m.box(-.087,.037,.013,.089,.131,.007,0x4884af);
  m.box(0,.12,.008,.166,.033,.021,ink);
  m.box(0,.12,.021,.132,.013,.008,gold);
  m.block(0,-.101,-.447,.461,.071,.887,colour,.027);
  m.block(0,-.194,-.457,.404,.041,.766,ink,.013);
  for(const d of sides){
    bead(m,d*.139,-.099,.001,.035,gleam);
    for(let j=0;j<5;j++){
      const z=-.142-j*.15;
      if(j%2){
        m.box(.223*d,-.004,z,.017,.307,.135,steel);
        m.box(.238*d,-.024,z,.014,.242,.113,silver);
        m.box(.246*d,.039,z,.009,.103,.086,glass);
        m.box(.249*d,-.101,z,.008,.048,.121,colour);
        m.box(.254*d,-.021,z,.007,.251,.009,ink);
      }else m.box(.221*d,.047,z,.024,.111,.128,glass);
    }
    for(const z of [-.161,-.731])m.rod(.103*d,-.194,z,.187*d,-.194,z,.074,ink,8);
  }
}

function rails(m,z,r,opacity){
  const width=.034*opacity;
  if(width<.001)return;
  for(const d of sides)m.box(.151*d,.019,z,width,.039,2*r,silver);
  for(let j=-3;j<=3;j++)m.box(0,-.007,z+j*r*.307,.464,.036,width*2.21,ink);
}
export function lastTrain(m,shot){
  const {from,to,t,hitIndex:i=0}=shot;
  const dx=to.x-from.x,dz=to.z-from.z,d=Math.max(.001,Math.hypot(dx,dz));
  const yaw=Math.atan2(dx,dz);
  const y=from.y||0,h=(to.floor??Math.max(0,(to.y||0)-.86))-y;
  const departure=shot.trackFlight?0:Math.min(.31,.747/d);
  const u=departure+(1-departure)*t;
  const c=[teal,red,blue,gold,mint][i%5]||teal;
  const k=.51+.58*ease(t,.016,.333);
  m.group(from.x+u*dx,y+.056+h*u,from.z+u*dz,yaw,()=>{
    rails(m,-.491,.871,1);
    m.group(0,.311,0,0,()=>train(m,c));
    for(const side of sides)for(let j=0;j<3;j++){
      const z=-.866-j*.172;
      m.rod(.184*side,.241+j*.093,z,.184*side,.241+j*.093,z-.246,.019,j%2?gleam:c,5);
    }
  },k,-Math.atan2(h,d));
  shot.lamps?.add(from.x+u*dx,y+.312+h*u,from.z+u*dz,1.18,gleam,.27,false);
}
export function signal(m,go){
  m.frustum(0,.256,0,.039,.033,.512,steel,7);
  m.frustum(0,.042,0,.114,.081,.085,ink,7);
  m.block(0,.578,0,.248,.464,.185,ink,.053);
  for(const s of sides){
    for(const top of [true,false]){
      const y=top?.686:.503,c=top?red:mint;
      m.rod(0,y,.08*s,0,y,.126*s,.087,top===go?steel:c,10);
      if(top!==go)bead(m,.024,y+.026,.128*s,.022,pearl);
    }
  }
}
export function mrt_controller(m,o){
  const {slot,v,hit,t,distance}=o;
  if(hit&&slot==='B'){
    for(let i=0;i<5;i++){
      const a=i*2.4,r=.318+.602*t;
      star(m,...pos(a,r,.513*v+.061),.151*v,i%2?gold:mint);
    }
    return;
  }
  if(slot==='T'||slot==='X'){
    const k=slot==='T'?1-ease(t,0,.41):ease(t,.24,.569);
    for(const d of sides){
      m.group(d*(.274+.446*k),.39,hit?.376:.684,0,()=>{
        m.block(0,0,0,.501,.741,.067,silver,.02);
        m.box(0,.126,0,.434,.368,.081,0x3b648d);
        m.box(0,-.126,0,.469,.063,.086,red);
        m.box(.173*d,.156,0,.026,.289,.091,0x75cde6);
        m.box(-.231*d,.004,0,.028,.707,.096,gold);
      },v);
    }
  }else{
    const go=slot==='C'||distance>2||slot==='B';
    if(slot==='C'||slot==='B')rails(m,.441+v*.527,.748*v,v);
    const d=go?1:-1;
    const r=hit?.576:.693;
    m.group(r*d,.021,.351,.34*d,()=>signal(m,go),v*1.247);
    if(slot==='Z')ripple(m,.381+.376*t,.012,.088*v,go?mint:red);
  }
}
