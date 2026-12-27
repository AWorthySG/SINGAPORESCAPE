// Tableware for the hawker centre. All plates sit on y=0, rim radius .7.
// Food is positioned relative to the flat centre of each dish.
export { rigid, sides, bead, badge, stroke, loop, ink, pearl, gold, silver, brass, tau } from '../../preview-3d/models/figure.js';
export { shade } from '../creatures/shapes.js';
import { sides, pearl, gold, bead, tau } from '../../preview-3d/models/figure.js';
export const porcelain=0xfbf3de,celadon=0x5eaa95,border=0x20718b,blue=0x3e5a85,red=0xc43743,coffee=0x622f24;
export const toast=0xe8a356,coconut=0xfffada,leaf=0x579343,mint=0xb8de64,pea=0x388043,sambal=0xcc3922,calamansi=0xfadb38;
export const rice=0xffefbf,soy=0x8e361d,orange=0xf66637,prawn=0xf58a6b,fish=0xffd4a3,mango=0xffc43c;

export function plate(m,c=border,pattern=true){
  m.lathe([[0,0,0,c],[.024,.376,.376],[.053,.398,.398,porcelain],[.097,.581,.581],[.164,.679,.679,c],
    [.196,.695,.695,porcelain],[.209,.68,.68],[.195,.631,.631,c],[.169,.588,.588,porcelain],[.128,.507,.507],[.115,0,0]],28,true);
  if(pattern)for(let i=0;i<12;i++){
    m.group(0,0,0,tau*i/12,()=>{
      for(const d of sides)m.sweep([[0,.169,.575,.004,c],[.036*d,.16,.549,.013],[.047*d,.158,.53,.004]],5);
      bead(m,0,.183,.595,.014,gold);
    });
  }
}
export function bowl(m,c,liquid,clay=false) {
  const rim=clay?coffee:porcelain,fill=clay?0x84452d:porcelain;
  m.lathe([[0,0,0,c],[.021,.324,.324],[.088,.343,.343,fill],[.144,.459,.459],[.264,.54,.54,c],
    [.397,.601,.601,rim],[.443,.632,.632,c],[.474,.625,.625,rim],[.473,.577,.577],[.341,.53,.53],[.098,.18,.18],[.098,0,0]],30,true);
  if(liquid)m.frustum(0,.388,0,.559,.562,.071,liquid,32);
  if(clay) {
    for(const d of sides)m.rod(d*.529,.357,0,d*.729,.402,0,.074,c,10);
  }else for(let i=0;i<11;i++){
    m.group(0,0,0,tau*i/11,()=>{
      m.ellipsoid(0,.335,.579,.058,.05,.017,rim,8,5);
      bead(m,0,.33,.591,.024,c);
    });
  }
}
export function mat(m) {
  // Woven pandan centre, with a slightly curled edge on each side.
  for(let i=-5;i<=5;i++) {
    const x=.092*i,w=Math.sqrt(.304-x*x),c=[0x3a8c52,0x479c58,0x52ac59][(i+6)%3];
    m.group(x,.138+.041*(i*i/25),0,0,()=>m.box(0,0,0,.095,.021,w*2,c),1,0,i*.033);
  }
  m.rod(0,.15,-.551,0,.153,.551,.019,mint,6);
  for(const d of sides)for(let i=-2;i<=2;i++)m.rod(0,.149,i*.151,d*.423,.179,i*.151-.093,.006,leaf,4);
}
export function dip(m,x,z,c,y=.163) {
  m.group(x,y,z,0,()=>{
    m.frustum(0,.042,0,.108,.151,.102,porcelain,13);
    m.frustum(0,.093,0,.14,.137,.017,c,13);
    for(let i=0;i<4;i++)bead(m,.067*Math.sin(i*1.57),.106,.067*Math.cos(i*1.57),.009,gold);
  });
}
export function egg(m,x,y,z,fried=false) {
  m.group(x,y,z,-.25,()=>{
    m.ellipsoid(0,0,0,.151,.069,.115,coconut,14,7);
    if(fried)for(let i=0;i<6;i++)m.ellipsoid(.132*Math.sin(i*.945),.003,.103*Math.cos(i*.945),.075,.026,.069,pearl,7,4);
    m.ellipsoid(.015,.061,0,.074,fried?.071:.027,.069,0xffa227,11,5);
  });
}
export function lime(m,x,y,z,r=.116){
  m.group(x,y,z,.234,()=>{
    m.frustum(0,0,0,r*.76,r,.714*r,pea,11);
    m.frustum(0,.376*r,0,r*.93,r*.928,.048*r,calamansi,12);
    for(let i=0;i<6;i++)m.rod(0,.409*r,0,Math.cos(1.047*i)*r*.907,.409*r,Math.sin(1.047*i)*r*.907,.049*r,coconut,4);
  },1,.481,.255);
}
export function cucumber(m,x,z,n=3,y=.208){
  for(let i=0;i<n;i++)m.group(x+.076*i,y+.008*i,z+.031*i,-.32,()=>{
    m.frustum(0,0,0,.119,.119,.064,pea,13);
    m.frustum(0,.032,0,.108,.107,.012,0xddeaa2,13);
    for(const d of sides)m.ellipsoid(.036*d,.041,0,.012,.006,.057,mint,6,3);
  },1,.307,-.553);
}
export function chilli(m,x,y,z,angle=0){
  m.group(x,y,z,angle,()=>{
    m.curve([[-.093,0,0,.016,pea],[-.063,0,0,.027],[-.027,.004,0,.038,sambal],[.079,.01,.017,.028],[.173,.057,-.017,.002]],7);
    m.rod(-.027,.032,.014,.04,.035,.014,.005,prawn,4);
  });
}
export function herbs(m,x,y,z,c=pea) {
  for(let i=0;i<5;i++){
    m.group(x,y,z,i*1.257,()=>{
      m.sweep([[0,0,0,.012,c],[0,.034,.066,.036],[0,.052,.124,.002]],6);
      m.rod(0,.008,0,0,.068,.092,.005,mint,4);
    },.997-.113*(i%3));
  }
}
export function mound(m,x,y,z,c=rice,r=.246,h=.235){
  m.group(x,y,z,0,()=>{
    m.lathe([[0,r,r,c],[h*.69,r*.904,r*.904],[h*.946,r*.675,r*.675],[h,0,0]],17,true);
    for(let i=0;i<21;i++){
      const a=i*2.39996,f=Math.sqrt((i+.4)/21);
      const u=f*r*.91;
      m.group(Math.cos(a)*u,h*(1-.332*f**4),Math.sin(a)*u,a,()=>m.ellipsoid(0,0,0,.013,.012,.037,i%4?c:pearl,6,3));
    }
  });
}
export function prawnCurl(m,x,y,z,angle){
  m.group(x,y,z,angle,()=>{
    const pts=[];
    for(let i=0;i<11;i++){
      const a=.468*i;
      pts.push([.095*Math.cos(a),.016*Math.sin(a),.091*Math.sin(a),.062-i*.0041,i%3?orange:fish]);
    }
    m.sweep(pts,8);
    for(const d of sides)m.sweep([[0,-.016,-.093,.024,prawn],[.057,.008,-.124+d*.022,.024,orange],[.092,.019,-.136+d*.046,.006]],6);
    bead(m,.101,.047,0,.011,coffee);
  },1,.15,.224);
}
