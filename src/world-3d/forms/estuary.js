// Fish in the straits have different modes of propulsion. The mudskipper
// plants a wrist under the gills. The catfish sculls on rounded fins and
// the puffer rows with broad, flexible fans as it inflates.
import {vane} from '../creatures/vanes.js';
import {iris,pearl,shade,sides,dark} from '../creatures/shapes.js';
import {marking,rosette} from '../creatures/contour.js';

function rayFan(m,base,tip,cols,n,axis,camber=.011){
  const web=vane(m,Array.from({length:n+1},(_,i)=>[base(i/n),tip(i/n)]),
    cols[0],cols[1],{axis,camber,band:.071});
  for(let i=1;i<n;i+=m.coarse?2:1){
    m.sweep([.04,.31,.683,1].map(q=>[
      ...web(i/n,q,.002),.007-.004*q,q>.89?cols[2]:i%2?cols[1]:cols[2]]),5);
  }
  return web;
}

export function caudal(m,p,z,skip,puff){
  const {t,c,k,drive}=p;
  const sway=(skip?.86:puff?.454:.699)*Math.sin(t*(puff?8.171:6.236)+drive);
  m.group(0,.013,z,sway,()=>{
    const w=puff?.052:skip?.07:.053;
    m.curve([[0,0,.133,.098,c],[0,.003,-.02,w,c],[0,.003,-.128,w*.737,c]],9);
    if(skip||puff){
      const web=puff?0x154f9c:0x198f95,rim=puff?0x09284c:0xc7502d;
      const mid=puff?0x6dcaff:0xfd9828;
      const h=puff?.171:.134;
      rayFan(m,u=>[0,(u-.5)*.067,-.079],u=>{
        const a=(u-.5)*(puff?2.469:3.017);
        return [.039*Math.sin(t*7+.17*u),h*Math.sin(a),-.199-(puff?.103:.136)*Math.cos(a)];
      },[web,rim,mid],10,[1,0,0],.032);
    }else for(const d of sides){
      rayFan(m,u=>[0,d*.054*u,-.087],u=>{
        return [.026*Math.sin(t*6+u),d*(.012+.171*Math.sin(u*2.243)),
          -.263-.122*Math.sin(u*3.72)+.051*u];
      },[k,0xa3551f,0xffeda2],8,[1,0,0]);
    }
  });
}

export function flipper(m,p,d,r,skip,puff){
  const {beat,drive,step,t}=p;
  if(skip){
    const move=d*step;
    const elbow=[d*.246,-.105,.096-.064*move];
    const pad=[d*(.317-.022*drive),-.18+.091*Math.max(0,move),.131+.092*move-.18*drive];
    m.curve([[d*.173,-.024,.163,.041,0x196f77],[...elbow,.07,0x279498],
      [...pad,.046,0x57baa9]],8);
    m.group(...pad,.971*d,()=>{
      const tip=u=>[(u-.5)*.274,-.006+.018*drive,.089+.043*Math.sin(Math.PI*u)];
      rayFan(m,u=>[(u-.5)*.057,0,-.023],tip,
        [0x58adb1,0x145b66,0xff9d36],8,[0,1,0],.016);
      for(let j=0;j<5;j++){
        const [x,y,z]=tip(j/4);
        m.curve([[x*.19,.017,0,.018,0x58adb1],[x*.829,y+.016,z*.659,.021,0x98dcad],
          [x,y,z,.013,0xe49240],[x,y,z+.019,.002,0xffc856]],6);
      }
    },1,-.671*drive-.128*move);
    return;
  }
  const lift=.19*Math.sin(t*6+.271*d)+.16*drive;
  if(puff){
    m.group(d*r*.951,-.015,.003,.218*d,()=>{
      m.ellipsoid(0,0,0,.043,.079,.081,0xd33a23,10,6);
      rayFan(m,u=>[d*.008,.091*(u-.5),.008],u=>{
        const a=2.871*(u-.5);
        return [d*(.132+.061*Math.cos(a)),.139*Math.sin(a),.044*Math.sin(4*t-u)-.057];
      },[0x245f9e,0x103672,0x6dccff],9,[0,0,1],.032);
    },1,-.27,d*(.14+lift+beat*.312));
  }else{
    m.group(.126*d,-.031,.159,.432*d,()=>{
      rayFan(m,u=>[d*.03,.023*u,-.073*u],u=>[
        d*(.139+.109*Math.sin(u*2.926)),.027*Math.sin(u*3.143),.003-.268*u],
      [0xffc949,0xa06133,0xfff4ae],8,[0,1,0],.037);
    },1,.744,d*(-.341+lift-.152*beat));
  }
}

export function whiskered(m,p,d,skin){
  const {beat,t,c,drive}=p;
  const [x,y,z]=skin(.289,d*1.196);
  m.group(x,y,z,.857*d,()=>{
    m.ellipsoid(0,0,0,.064,.051,.023,dark,11,6);
    iris(m,0,.003,.014,.041,0xeb991e,pearl,.829);
    m.curve([[-.054*d,.016,.031,.008,0x32405a],[.014*d,.044,.039,.019,0x43577f],
      [.086*d,.036,-.034,.001,c]],6);
  });
  for(let j=0;j<3;j++){
    const wave=.074*Math.sin(3.47*t+1.155*j+.97*d);
    const u=j===0?.488:j===1?.352:.207,v=j===0?.127:j===1?-.089:-.231;
    const a=j===0?.126:j===1?.107:.064;
    // The bottom barbels trail outwards as the fish noses down.
    const lift=j===0?0:Math.max(0,(j===2?.074:-.063)-.061*beat-wave+.081*drive-.061*p.prep);
    m.curve([[a*d,.004-.032*j,.39,.016,pearl],[a*d*1.71,v*.761,.467,.012,0xffedd8],
      [u*d*.794,v+.017*beat+.251*lift,.523,.009,0xf5e8d1],
      [(u+.22*lift)*d,v+wave-.126+.693*lift,.463+.061*drive-.17*lift,.006,0xe7dac9],
      [(u+.021+.51*lift)*d,v+wave-.205+lift,.364+.061*drive-.56*lift,.001,pearl]],6);
  }
  marking(m,skin,[[-.432,1.421*d,.004],[-.214,1.414*d,.014],
    [.053,1.576*d,.019],[.163,1.476*d,.003]],pearl);
  for(let j=0;j<4;j++)
    rosette(m,skin,-.306+.147*j,.701*d,.047,.16,shade(c,.739));
}
export function sail(m,p,skin,skip){
  const {k,prep,beat,drive}=p;
  const height=skip?.298+.092*prep:.179;
  const root=u=>skip?.146-.523*u:.054-.377*u;
  rayFan(m,u=>[0,skin(root(u),0,-.012)[1],root(u)],u=>{
    const arch=skip?.11+.912*Math.sin(Math.PI*Math.pow(u,.702)):
      Math.sin(Math.PI*Math.pow(u,.48));
    const h=height*arch;
    return [.022*Math.sin(beat+u*3),skin(root(u),0,-.004)[1]+h,
      root(u)-h*(.249+.412*drive-.151*prep)];
  },[k,skip?0x9f3224:0xb06b38,skip?0xffb130:0xffec9c],11,[1,0,0],.022);
  if(!skip)m.curve([[0,.172,.018,.019,0xb06b38],[0,.262,.011,.011,k],
    [0,.313,-.026,.002,pearl]],6);
}
