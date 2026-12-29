// Local food carried by the thieves. Each root is the grip point, so the
// food travels with the forepaws or the jaw when the creature strikes.
import {rigid} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sides,shade} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {contour,marking} from '../creatures/contour.js';

function loaf(m){
  m.group(0,0,0,Math.PI*.5,()=>{
    const skin=contour(m,[[-.237,0,.005,.005],[-.211,.061,-.049,.083],
      [-.129,.107,-.083,.121],[-.01,.12,-.086,.133],[.122,.106,-.08,.121],
      [.199,.074,-.05,.086],[.239,0,0,0]],0xcf601e,{belly:0x923317,back:0xee9236,n:16});
    for(let i=-1;i<=1;i++){
      const z=i*.107;
      for(const d of sides)marking(m,skin,[
        [z,0,.022],[z-.019*d,.734*d,.019],[z-.025*d,1.409*d,.009],
        [z-.026*d,1.556*d,.002]],0xffdf82);
    }
  });
}
function kaya(m){
  m.group(0,0,0,.051,()=>{
    for(const d of sides){
      m.block(0,d*.046,0,.367,.059,.252,d>0?0xbb5420:0x934522,.019);
      m.block(0,.077*d,0,.331,.019,.21,0xffc361,.012);
      for(let i=-1;i<=1;i++)m.rod(.071*i-.036,.088*d,-.087,.071*i+.036,.088*d,.086,
        .006,0xd98139,5);
    }
    m.block(.003,0,0,.357,.041,.246,0x7db236,.013);
    m.block(.032,.095,-.003,.082,.026,.079,0xffec8f,.007);
    for(const [x,r] of [[-.079,.011],[.013,.019],[.086,.008]]){
      m.curve([[x,.005,.114,r,0x7ba325],[x,-.021,.131,r,0xb1cc2e],
        [x,-r*4.2,.128,r*.742,0xd9dc54],[x,-r*4.3,.123,.001,0xd9dc54]],6);
    }
  });
}
function mace(m){
  const c=0x8f3521;
  m.ellipsoid(0,-.132,.014,.119,.134,.111,c,14,9);
  for(let j=0;j<9;j++){
    const a=j*.6981;
    const path=[];
    for(let i=0;i<=8;i++){
      const h=(i+.056*Math.sin(2.59*j))*Math.PI/8;
      const z=a+.363*Math.sin(i*.839+j);
      path.push([.115*Math.sin(h)*Math.sin(z),-.131+.126*Math.cos(h),
        .015+.114*Math.sin(h)*Math.cos(z),.009+.009*Math.sin(h),i<3?0xee7142:0xe63d19]);
    }
    m.sweep(path,6);
  }
  m.curve([[0,-.021,.012,.012,c],[.141,.009,-.013,.013,0x8fac24],[.299,.036,.003,.003,0x71a127]],6);
  for(let j=0;j<3;j++)
    vaneTip(m,[.101,-.011,-.013],[.223,.114-.099*j,.032],
      [.297+.051*j,.093-.143*j,0],[.019,.041+.011*j,.021],0x4d9420,0xb5cd39);
}
function durian(m){
  const c=0x749122;
  surface(m,finish.wood,()=>{
    m.lathe([[-.194,0,0,c],[-.17,.088,.091,c],[-.112,.131,.134,c],
      [-.023,.151,.148,c],[.069,.126,.129,c],[.12,.063,.06,c],[.13,0,0,c]],15,true);
    for(let i=0;i<7;i++){
      const theta=(i+.624)*Math.PI/7.25;
      const n=Math.round((m.coarse?9:15)*Math.sin(theta))+2;
      const y=.157*Math.cos(theta),r=.144*Math.sin(theta);
      for(let j=0;j<n;j++){
        const a=(j+.5*(i%2))*2*Math.PI/n;
        const dot=(s,w,c)=>[r*Math.sin(a)*s,y*s-.032,r*Math.cos(a)*s,w,c];
        m.sweep([dot(.857,.014,c),dot(.989,.032,shade(c,1.06)),
          dot(1.171,.018,0xa7bb32),dot(1.309+.044*Math.sin(a*3),.001,0xf1e370)],5,true);
      }
    }
    m.curve([[0,.016,0,.027,c],[0,.137,0,.021,0x58431d],[.054,.214,0,.013,0xbd852e]],6);
  });
}

const gifts={my_bakery_binturong:loaf,my_kaya_otter:kaya,my_nutmeg_glider:mace,id_durian_bat:durian};
export function snack(m,key){
  rigid(m,'forage/'+key,gifts[key],m.coarse);
}
