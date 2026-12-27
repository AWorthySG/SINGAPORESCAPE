import {sides,pearl,gold,tau} from '../../preview-3d/models/figure.js';
import {workboat} from './boat.js';

const red=0xff532d,ice=0xd2ffff,navy=0x214464,yellow=0xffdc11;
function marker(m,x,z,hue,tall,t){
  m.group(x,.041+.034*Math.sin(t*4.07),z,0,()=>{
    m.frustum(0,.086,0,.249,.194,.189,hue,12);
    m.frustum(0,.207,0,.178,.215,.078,navy,12);
    m.frustum(0,.276,0,.212,.134,.126,hue,12);
    m.frustum(0,.467+tall*.5,0,.047,.034,.349+tall,navy,8);
    m.frustum(0,.583+tall,0,.106,.106,.094,hue,9);
    m.ellipsoid(0,.691+tall,0,.079,.091,.079,Math.cos(t*4.56)>.15?hue:pearl,8,5);
    m.frustum(0,.891+tall,0,.195,.009,.336,hue,4);
  },1,.051*Math.cos(t*3.8));
}
function arrows(m,side,h,strong,c,t){
  const count=strong?3:1;
  for(let j=0;j<count;j++){
    const a=(j*.333+t*.686)%1;
    const x=side*(1.413*a-.639),z=(h>1?-1.419:-.814)+(j-(count-1)/2)*.359;
    const y=h+.052*Math.sin(a*Math.PI*2);
    m.group(x,y,z,0,()=>{
      const w=strong?.637:.526;
      m.block(0,0,0,w,.059,.111,c,.016);
      for(const d of sides)m.rod(side*w*.48,0,0,side*.051,0,d*.222,.058,c,6);
    });
  }
}
function wind(m,d,t,strong){
  const x=-2.473*d,z=-.494;
  m.frustum(x,.129,z,.217,.166,.289,navy,10);
  m.frustum(x,.986,z,.042,.032,1.711,pearl,7);
  const r=strong?1.147:.759;
  for(let i=0;i<5;i++){
    const at=k=>[x+d*(.087+r*k/5),1.791-k*(strong?.033:.147)+.058*Math.sin(t*7-k*.745),z+.094*Math.sin(t*4-k*.594)];
    m.rod(...at(i),...at(i+1),.145-i*.019,i%2?pearl:red,9);
  }
  arrows(m,d,1.18,strong,gold,t);
}
function shoals(m,x,t){
  m.ellipsoid(x,.018,-1.033,1.042,.037,.859,0x88dada,15,4);
  m.ellipsoid(x,.048,-.982,.826,.05,.611,0xb5ead6,13,5);
  for(let i=0;i<6;i++){
    const a=tau*i/6,xx=x+.505*Math.cos(a),z=-1.021+.397*Math.sin(a);
    m.ellipsoid(xx,.077,z,.209,.106+.139*(i%3),.183,i%2?0x486777:0x71949d,9,4);
    for(const d of sides)m.rod(xx,.112,z,xx+.127*d,.339+.121*Math.sin(2.3+i),z+.066,.044,0xf3765f,6);
    m.ellipsoid(xx,.07,z+.215+.052*Math.cos(2*t+a),.149,.024,.057,pearl,7,3);
  }
}
function wave(m,x,t,d,length){
  for(let i=0;i<4;i++){
    const a=(t*.627+i*.25)%1;
    const b=x-d*.313*a,z=-1.682+a*length,r=.193+.581*a;
    const y=.081+.212*Math.sin(Math.PI*a);
    m.sweep([[b-r,y*.43,z-.149,.016,ice],[b-r*.22,y,z,.071,ice],
      [b+r*.41,y*.927,z+.111,.089,pearl],[b+r,y*.621,z+.196,.009,ice]],6);
  }
}
export function signals(m,leg,t,night){
  const d=leg.side?1:-1;
  switch(leg.kind){
    case 'leading':
      marker(m,1.131*d,-.726,pearl,0,t);
      marker(m,1.131*d,-2.046,pearl,.315,t);
      break;
    case 'wind':wind(m,d,t,true);break;
    case 'current':arrows(m,d,.136,true,ice,t);break;
    case 'set':
      wind(m,d,t,leg.windStrong);
      arrows(m,-d,.143,!leg.windStrong,ice,t);break;
    case 'wash':
      wave(m,1.207*d,t,d,2.682);
      m.group(2.214*d,.043,-1.806,.376*d,()=>workboat(m,night),.462);
      break;
    case 'traffic':
      wave(m,1.882*d,t,d,1.112);
      m.group(d*(1.467+.601*Math.sin(t*1.392)),.041,-.794+.327*Math.cos(t*1.392),d*Math.atan2(-.601*Math.cos(t*1.392),.327*Math.sin(t*1.392)),()=>workboat(m,night),.737);
      break;
    case 'reef':shoals(m,d*1.297,t);break;
    default:marker(m,d*1.154,-.987,yellow,.136,t);
  }
}
